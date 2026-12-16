import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { attributions, buildOffline } from '../tools/build-offline.mjs';

test('the standalone atlas contains its deployment scripts, textures, font and license texts', () => {
  const html = buildOffline();
  const entry = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const expected = [...entry.matchAll(/<script\b[^>]*\bsrc=["'][^"']+["'][^>]*>/gi)].length;
  assert.ok(expected > 0);
  assert.equal([...html.matchAll(/<script>/gi)].length, expected);
  assert.doesNotMatch(html, /<script\b[^>]*(?:\bsrc=|atlas-boot|application\/x-atlas-script)/i);
  assert.doesNotMatch(html, /<link\b[^>]*\brel="(?:stylesheet|preload)"/i);
  assert.doesNotMatch(html, /channelFilms|aboutDialog|episodeList|tripLaunch|tripChoose|\.\/experiences\/|window\.atlasEpisodes|openAtlasScene|data:(?:audio|video)\//);
  assert.equal(html.match(/createAtlasTrip|atlasTripData|tripPanel|tripMarker|tripPlay|playJourney|journeyHere|从此站查看|播放完整轨迹/)?.[0],undefined);
  assert.match(html,/window\.atlasLegacyNode\s*=/);
  assert.match(html,/window\.ATLAS_JOURNEYS\s*=/);
  assert.match(html, /<button\b[^>]*data-channel="event"[^>]*aria-label="事件频道"/);
  assert.match(html, /<button\b[^>]*data-browse="event"/);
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
  const notices=html.match(/<template id="atlas-attributions">([\s\S]*?)<\/template>/)[1];
  for(const file of attributions){
    const text=readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
    const escaped=text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
    assert.ok(notices.includes('<pre data-source="'+file+'">'+escaped+'</pre>'),file);
  }
  assert.ok(html.indexOf('id="earth"') < html.indexOf('<script>'));
});
