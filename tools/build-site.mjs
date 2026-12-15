import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildOnline } from './build-online.mjs';
import { attributions, buildOffline } from './build-offline.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

// Both preview and publication use this exact set of external map assets.
// Application sources are bundled into index.html and boot/ by buildOnline.
export function mapAssets() {
  const files = [
    'globe/orbit.svg',
    'assets/type/atlas-serif.woff2', 'assets/type/atlas-wordmark.woff2',
    'assets/geo/globe/earth-preview.webp',
    'assets/geo/globe/earth.webp', 'assets/geo/globe/earth-asia.webp',
    'assets/geo/globe/earth.avif', 'assets/geo/globe/earth-asia.avif',
    'assets/geo/water/index.json',
    ...attributions,
  ];
  for (const [dir, ext] of [['relief/1', 'webp'], ['relief/2', 'webp'], ['water', 'json']]) {
    const folder = 'assets/geo/' + dir;
    for (const f of readdirSync(join(dist, folder), {withFileTypes:true})) {
      if (f.isFile() && /^\d+-\d+\.(?:webp|json)$/.test(f.name) && f.name.endsWith('.' + ext)) {
        files.push(folder + '/' + f.name);
      }
    }
  }
  return new Map(files.map(name=>[name, join(dist, name)]));
}

export function buildSite(dir) {
  buildOnline(dir);
  writeFileSync(join(dir, 'offline.html'), buildOffline());
  for (const [name, source] of mapAssets()) {
    const dest = join(dir, name);
    mkdirSync(dirname(dest), {recursive:true});
    copyFileSync(source, dest);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Never merge a release into an older tree containing obsolete assets.
  const target = fileURLToPath(new URL('../_site/', import.meta.url));
  rmSync(target, {recursive:true, force:true});
  buildSite(target);
}
