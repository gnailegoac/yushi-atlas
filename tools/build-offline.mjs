import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const mimeTypes = {
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.woff2': 'font/woff2', '.woff': 'font/woff',
};
const licenses = new Map([
  ['assets/licenses/Pleiades-attribution.txt', 'Pleiades 地名署名与许可'],
  ['assets/licenses/Jiangshan-GPL-3.0.txt', '江山疆域数据 · GNU GPL 3.0 全文'],
  ['assets/geo/globe/earth-attribution.txt', '全球与东亚地形署名'],
  ['assets/geo/water/attribution.txt', '在线地图水系资料与处理说明'],
  ['assets/type/OFL.txt', '地图字体 · SIL 开放字体许可全文'],
]);
const localUrl = /^(?![a-z][a-z\d+.-]*:|\/\/|#)/i;
const escapeHtml = text => text.replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);

function fileFor(url, relativeTo = dist) {
  if (!localUrl.test(url)) throw Error('Cannot package a nonlocal resource: ' + url);
  return path.resolve(relativeTo, decodeURIComponent(url.split(/[?#]/, 1)[0]));
}

function dataUrl(file) {
  const mime = mimeTypes[path.extname(file)];
  if (!mime) throw Error('Unsupported embedded resource: ' + file);
  return 'data:' + mime + ';base64,' + readFileSync(file).toString('base64');
}

function inlineStyle(url) {
  const file = fileFor(url);
  return readFileSync(file, 'utf8').replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (original, quote, resource) => {
    if (/^(data:|#)/i.test(resource)) return original;
    return 'url("' + dataUrl(fileFor(resource, path.dirname(file))) + '")';
  });
}

function inlineScript(url) {
  const source = readFileSync(fileFor(url), 'utf8');
  // Relative image strings in app code are resolved against index.html by the browser.
  return source.replace(/(["'])(\.\/assets\/[^"'\s]+\.(?:webp|png|svg|txt))\1/g, (match, quote, resource) => {
    if (resource.endsWith('.txt')) {
      const id = resource.slice(2);
      if (!licenses.has(id)) throw Error('Missing local attribution: ' + resource);
      return 'URL.createObjectURL(new Blob([document.getElementById(' + JSON.stringify(id) +
        ').textContent],{type:"text/plain;charset=utf-8"}))';
    }
    return JSON.stringify(dataUrl(fileFor(resource)));
  }).replace(/<\/script/gi, '<\\/script');
}

function inlineLicenses() {
  const texts = [...licenses].map(([file, title]) =>
    '<details><summary>' + title + '</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere" id="' +
    file + '">' + escapeHtml(readFileSync(fileFor(file), 'utf8')) + '</pre></details>');
  return '<details class="sources"><summary>离线版署名与许可</summary>' + texts.join('\n') + '</details>';
}

export function buildOffline() {
  let html = readFileSync(path.join(dist, 'index.html'), 'utf8');
  // Online, the bootstrap downloads the inert script tags with network retry handling.
  // Offline, the same tags supply the ordered list of scripts we embed below.
  html = html.replace(/<script\b[^>]*\bid=["']atlas-boot["'][^>]*>[\s\S]*?<\/script>/i, '');
  html = html.replace(/<p\b[^>]*\bid="offlineDownload"[^>]*>[\s\S]*?<\/p>/i, '');
  html = html.replace(/<script\b[^>]*\bid="channelFilms"[^>]*>[\s\S]*?<\/script>/i, '');
  html = html.replace(/<link\b[^>]*>/gi, tag => {
    const rel = tag.match(/\brel=["']([^"']+)["']/i)?.[1];
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (rel === 'stylesheet') return '<style>\n' + inlineStyle(href) + '\n</style>';
    if (rel === 'icon') return '<link rel="icon" href="' + dataUrl(fileFor(href)) + '">';
    if (rel === 'preload' || rel === 'prefetch' || rel === 'preconnect' || rel === 'dns-prefetch') return '';
    return tag;
  });
  const scripts = [];
  html = html.replace(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (tag, src) => {
    scripts.push('<script>\n' + inlineScript(src) + '\n</script>');
    return '';
  });
  if (!scripts.length || !html.includes('</body>')) throw Error('Atlas script list or document body missing');
  // A classic inline script ignores defer. Run scripts only after the UI and license texts exist.
  html = html.replace(/(<dialog\b[^>]*id="aboutDialog"[^>]*>[\s\S]*?)(<\/dialog>)/i,
    (original, body, close) => body + inlineLicenses() + close);
  return html.replace('</body>', () => scripts.join('\n') + '\n</body>');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = process.argv[2];
  if (!output) throw Error('Usage: node tools/build-offline.mjs <output.html>');
  if (path.resolve(output) === path.join(dist, 'index.html')) throw Error('Choose an output other than dist/index.html');
  writeFileSync(output, buildOffline(), 'utf8');
  console.log(path.resolve(output));
}
