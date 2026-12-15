import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const mimeTypes = {
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.woff2': 'font/woff2', '.woff': 'font/woff',
};
export const attributions = [
  'assets/licenses/Pleiades-attribution.txt',
  'assets/licenses/Jiangshan-GPL-3.0.txt',
  'assets/geo/globe/earth-attribution.txt',
  'assets/geo/water/attribution.txt',
  'assets/type/OFL.txt',
];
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
  return source.replace(/(["'])(\.\/assets\/[^"'\s]+\.(?:webp|png|svg))\1/g, (match, quote, resource) => {
    return JSON.stringify(dataUrl(fileFor(resource)));
  }).replace(/<\/script/gi, '<\\/script');
}

function inlineLicenses() {
  const texts = attributions.map(file =>
    '<pre data-source="' + file + '">' + escapeHtml(readFileSync(fileFor(file), 'utf8')) + '</pre>');
  return '<template id="atlas-attributions">\n' + texts.join('\n') + '\n</template>\n';
}

export function buildOffline() {
  let html = readFileSync(path.join(dist, 'index.html'), 'utf8');
  // Online, the bootstrap downloads the inert script tags with network retry handling.
  // Offline, the same tags supply the ordered list of scripts we embed below.
  html = html.replace(/<script\b[^>]*\bid=["']atlas-boot["'][^>]*>[\s\S]*?<\/script>/i, '');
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
  // Keep full source notices in the file without adding controls to the map.
  // Classic inline scripts ignore defer, so only execute them after the UI exists.
  return html.replace('</body>', () => inlineLicenses() + scripts.join('\n') + '\n</body>');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = process.argv[2];
  if (!output) throw Error('Usage: node tools/build-offline.mjs <output.html>');
  if (path.resolve(output) === path.join(dist, 'index.html')) throw Error('Choose an output other than dist/index.html');
  writeFileSync(output, buildOffline(), 'utf8');
  console.log(path.resolve(output));
}
