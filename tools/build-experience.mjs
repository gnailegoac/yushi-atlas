import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../dist/experiences/', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8').replace(/\r\n/g, '\n');

// Keep the film self-contained without putting Three.js or the models in the offline globe.
export function buildExperience() {
  const scripts = [];
  const audio = {};
  for (const film of ['chibi', 'zhang-qian', 'galileo']) {
    for (const track of ['voice', 'music']) {
      const key = film+'-'+track;
      audio[key] = 'data:audio/mpeg;base64,' + readFileSync(new URL('audio/'+key+'.mp3',root)).toString('base64');
    }
  }
  const html = read('interactive.html')
    .replace(/<a id="download"[^>]*>.*?<\/a>/, '')
    .replace(/<link rel="stylesheet" href="([^"]+)">/, (_, href) => {
      const css = read(href).replace(/url\("([^"]+\.woff2)"\)/g, (_, font) =>
        'url("data:font/woff2;base64,' + readFileSync(new URL(font,root)).toString('base64') + '")');
      return '<style>' + css + '</style>';
    })
    .replace(/<script defer src="([^"]+)"><\/script>/g, (_, src) => {
      const bundled = src === './score.js' ? 'window.ATLAS_AUDIO='+JSON.stringify(audio)+';\n' : '';
      scripts.push('<script>\n' + bundled + read(src).replace(/<\/script/gi,'<\\/script') + '\n</script>');
      return '';
    });
  if (!scripts.length || !html.includes('</body>')) throw Error('Missing film scripts or document body');
  const licenses = ['three-LICENSE.txt', '../assets/type/OFL.txt'].map(read).join('\n\n');
  return html.replace('</body>', () => '<!--\n'+licenses+'\n-->\n'+scripts.join('\n')+'\n</body>');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = process.argv[2];
  if (!output || ['index.html','interactive.html'].some(file=>resolve(output)===fileURLToPath(new URL(file,root)))) throw Error('Specify a separate output HTML file');
  writeFileSync(output,buildExperience());
  console.log(resolve(output));
}
