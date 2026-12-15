import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { loadAtlas } from '../tools/atlas-year-states.cjs';

const read = file => readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8');
function loadScript(file) {
  const window = {};
  runInNewContext(read(file), { window }, { filename: file });
  return window;
}

// The main globe needs complete station metadata before it loads the player.
const { ATLAS_JOURNEYS: routes } = loadScript('experiences/voxel/routes.js');
const { atlasEpisodes: films } = loadScript('experiences/stories.js');
const { ATLAS_CHANNELS: catalog, atlasTripData: trip } = loadAtlas();
const manifest = JSON.parse(read('index.html').match(/<script id="channelFilms"[^>]*>([\s\S]*?)<\/script>/)[1]);

// Map years include the unlinked stops and repeats within a year. Neither
// the chapter list nor the dated map occurrences alone contain this sequence.
const years = {
  'zhang-qian': [-138,-138,-138,-130,-129,-129,-128,-127,-126,-126,-119,-117,-115,-115],
  chibi: [208,208,208,208,208,208,208,208,208,209,210,215,219],
  galileo: [1564,1574,1581,1585,1589,1592,1609,1609,1609,1610,1610,1610,1610,1616,1632,1633,1638,1642],
};

test('all 45 stations carry standalone titles, signed chronological years and explicit map links or null', () => {
  const ids = Object.keys(years).sort();
  assert.deepEqual(Object.keys(routes).sort(), ids);
  assert.deepEqual(manifest.map(f => f.id).sort(), ids);
  assert.deepEqual(Array.from(films, f => f.id).sort(), ids);
  for (const id of ids) {
    const { steps } = routes[id];
    assert.deepEqual(Array.from(steps, s => s.year), years[id], id);
    for (const [i, s] of steps.entries()) {
      const label = id + ' station ' + (i + 1);
      assert.match(s.title, /\S/, label);
      assert.ok(s.node === null || (typeof s.node === 'string' && s.node.trim()), label);
      assert.ok(Number.isInteger(s.year) && s.year !== 0, label);
      assert.ok(!i || steps[i - 1].year <= s.year, label);
      const date = /^(约)?(前)?\s*(\d+)\s*年/.exec(s.date);
      assert.ok(date, label + ' ' + s.date);
      assert.equal(s.approximate, Boolean(date[1]), label);
      assert.equal(s.year, Number(date[3]) * (date[2] ? -1 : 1), label);
    }
  }
});

test('the 33 playable stops match chapter order, titles and links without borrowing metadata from stories.js', () => {
  let count = 0;
  for (const { id, chapters } of films) {
    const animated = routes[id].steps.filter(s => s.id !== null);
    assert.deepEqual(Array.from(animated, s => s.id), Array.from(chapters, c => c.id), id);
    for (const [i, s] of animated.entries()) {
      const chapter = chapters[i];
      const label = id + '/' + chapter.id;
      assert.equal(s.title, chapter.title, label);
      assert.equal(s.node, chapter.node ?? null, label);
      if (chapter.year != null) assert.equal(s.year, chapter.year, label);
      count++;
    }
  }
  assert.equal(count, 33);
});

test('main globe track IDs and the legacy Zhang Qian link resolve to the same stops and path endpoints', () => {
  const aliases = manifest.flatMap(f => f.tracks.map(track => [track, f.id]));
  aliases.push(['zhang-qian-mission', 'zhang-qian']);
  for (const [track, id] of aliases) {
    const project = trip.projectFor(track);
    assert.equal(project.id, id, track);
    assert.ok(project.film, track);
    assert.deepEqual(project.steps, structuredClone(routes[id].steps), track);
  }
  for (const { steps } of Object.values(routes)) {
    for (const { title, path, point } of steps) {
      if (!path.length) continue;
      const sample = trip.interpolator(path);
      for (const [u, expected] of [[0, path[0]], [1, point]]) {
        const [lon, lat] = sample(u);
        assert.ok(Math.hypot(lon - expected[0], lat - expected[1]) < 1e-9, title);
      }
    }
  }
});

test('every linked globe occurrence appears once in track order, at the same year and within one kilometre', () => {
  let count = 0;
  for (const { id, tracks } of manifest) {
    const linked = routes[id].steps.filter(s => s.node !== null);
    const nodes = tracks.flatMap(track => catalog.trackById.get(track).nodes);
    assert.deepEqual(Array.from(linked, s => s.node), nodes.map(n => n.id), id);
    for (const [i, s] of linked.entries()) {
      const node = nodes[i];
      assert.equal(catalog.byId.get(s.node), node, s.node);
      assert.equal(s.year, node.year, s.node);
      assert.ok(catalog.byYear.get(s.year).includes(node), s.node);
      assert.equal(s.approximate, Boolean(node.approximate), s.node);
      // The Padua and Venice catalog coordinates round to two decimals.
      const [lon, lat] = node.location;
      const dx = (s.point[0] - lon) * Math.cos(lat * Math.PI / 180);
      const km = Math.hypot(dx, s.point[1] - lat) * 111.2;
      assert.ok(km <= 1, s.node + ' is displaced by ' + km + ' km');
      count++;
    }
  }
  assert.equal(count, 24);
});

test('estimated stops keep their bounds and the epilogue does not create another Zhang Qian departure', () => {
  const west = routes['zhang-qian'].steps;
  const biography = catalog.trackById.get('zhang-qian');
  assert.ok(west.every(s => s.year < 0));
  for (const s of west.filter(s => [-130,-128,-127,-117].includes(s.year))) {
    const estimate = catalog.positionsAt(s.year).find(n => n.tracks.includes(biography));
    assert.ok(estimate && s.approximate && s.node === null, s.title);
    assert.deepEqual(Array.from(s.point), estimate.location, s.title);
  }
  const epilogue = west.at(-1);
  assert.equal(epilogue.id, 'trade');
  assert.equal(epilogue.year, west.at(-2).year);
  assert.ok(epilogue.approximate && epilogue.node === null);
  const siege = routes.chibi.steps.find(s => s.id === 'siege');
  assert.match(siege.date, /208.*209/);
  assert.equal(siege.year, 208);
  assert.ok(routes.chibi.steps.find(s => s.id === 'divide').approximate);
});
