import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildOffline } from '../tools/build-offline.mjs';

test('the standalone atlas contains its deployment scripts, textures, font and license texts', () => {
  const html = buildOffline();
  const entry = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const expected = [...entry.matchAll(/<script\b[^>]*\bsrc=["'][^"']+["'][^>]*>/gi)].length;
  assert.ok(expected > 0);
  assert.equal([...html.matchAll(/<script>/gi)].length, expected);
  assert.doesNotMatch(html, /<script\b[^>]*(?:\bsrc=|atlas-boot|application\/x-atlas-script)/i);
  assert.doesNotMatch(html, /<link\b[^>]*\brel="(?:stylesheet|preload)"/i);
  assert.match(entry, /<script\b[^>]*id="channelFilms"[^>]*data-player="\.\/experiences\/index\.html"/);
  // The standalone player has its own download. Keep its source tracks on the offline map.
  assert.doesNotMatch(html, /id="channelFilms"|id="episodeList"|<button\b[^>]*data-episode=|\.\/experiences\/|window\.atlasEpisodes/);
  assert.match(html, /<button\b[^>]*data-channel="event"[^>]*aria-label="事件频道"/);
  assert.match(html, /<button\b[^>]*data-index-kind="event"/);
  assert.match(html, /zhang-qian-wusun-return/);
  assert.match(html, /red-cliffs-campaign/);
  assert.doesNotMatch(html, /["']\.\/assets\/geo\/globe\/[^"']+\.webp["']/);
  assert.ok(html.includes('data:font/woff2;base64,'));
  assert.ok(!html.includes('window.globeElevation'), 'standalone map omits popup elevation grids');
  for (const name of ['earth-preview.webp', 'earth.webp', 'earth-asia.webp']) {
    const texture = readFileSync(new URL('../dist/assets/geo/globe/' + name, import.meta.url));
    assert.ok(html.includes('data:image/webp;base64,' + texture.toString('base64')), name);
  }
  assert.ok(html.includes('GNU GENERAL PUBLIC LICENSE') && html.includes('SIL OPEN FONT LICENSE'));
  assert.ok(html.includes('Pleiades: A Gazetteer of Past Places'));
  assert.ok(html.indexOf('id="earth"') < html.indexOf('<script>'));
});
