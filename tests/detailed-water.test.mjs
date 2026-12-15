import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { compileFunction } from 'node:vm';

const root = new URL('../dist/assets/geo/water/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const index = JSON.parse(read('index.json'));
const tiles = new Map(index.map(key => [key, JSON.parse(read(key + '.json'))]));
const rivers = [...tiles.values()].flatMap(t => t.r);
const lakes = [...tiles.values()].flatMap(t => t.l);

test('the water index covers exactly the nonempty 15° cells, with bounded coordinates and closed lakes', () => {
  const cells = readdirSync(root).filter(n => n.endsWith('.json') && n !== 'index.json');
  assert.deepEqual(index.map(k => k + '.json').sort(), cells.sort());
  assert.ok(index.length > 100);
  const edges = new Map();
  for (const [key, { r, l }] of tiles) {
    const [x, y] = key.split('-').map(Number);
    assert.ok(x >= 0 && x < 24 && y >= 0 && y < 12 && x + '-' + y === key);
    assert.ok(r.length + l.length > 0, key);
    const west = 15 * x - 180, north = 90 - 15 * y;
    const check = line => {
      for (const [lon, lat] of line) {
        if (!(Number.isFinite(lon) && Number.isFinite(lat) && lon >= west && lon <= west + 15 &&
            lat >= north - 15 && lat <= north)) assert.fail(key + ' contains point ' + [lon, lat]);
      }
    };
    for (const [level, name, line] of r) {
      assert.ok([1, 2, 3, 4].includes(level) && typeof name === 'string' && line.length >= 2, key);
      check(line);
      for (const p of [line[0], line.at(-1)]) {
        if (p.some(v => v % 15 === 0)) {
          const id = name + ' ' + p;
          if (!edges.has(id)) edges.set(id, new Set());
          edges.get(id).add(key);
        }
      }
    }
    for (const [name, rings] of l) {
      assert.ok(typeof name === 'string' && rings.length, key);
      for (const ring of rings) {
        assert.ok(ring.length >= 4, key);
        assert.deepEqual(ring[0], ring.at(-1), key);
        check(ring);
      }
    }
  }
  // Natural endpoints can coincide with a grid line after rounding.
  const shared = [...edges.values()].filter(s => s.size >= 2);
  assert.ok(shared.length > 900 && shared.length / edges.size > .99);
});

test('detailed rivers and lakes retain the overview labels and add real network and shoreline detail', () => {
  const overview = {};
  for (const script of ['../globe/hydro.js', '../../../globe/world-physical.js']) {
    compileFunction(read(script), ['window'])(overview);
  }
  for (const [features, entries] of [[overview.GLOBE_RIVERS.features, rivers], [overview.GLOBE_LAKES.features, lakes]]) {
    const names = new Set(entries.map(entry => entry.at(-2)));
    for (const { properties: { name } } of features) assert.ok(names.has(name), name);
  }
  const points = lines => lines.reduce((sum, line) => sum + line.length, 0);
  const river = name => rivers.filter(r => r[1] === name).map(r => r[2]);
  assert.ok(points(rivers.map(r => r[2])) > 500000);
  assert.ok(points(lakes.flatMap(l => l[1])) > 150000);
  assert.ok(points(river('长江')) >= 850 && points(river('黄河')) >= 1900);
  for (const name of ['湘江', '赣江', '沅水', '裕溪河', '汉水支流丹江']) assert.ok(river(name).length, name);
  for (const name of ['鄱阳湖', '洞庭湖', '东洞庭湖', '太湖', '阳澄湖', '长荡湖', '梁子湖']) {
    assert.ok(lakes.some(([label]) => label === name), name);
  }
  assert.deepEqual(river('吴淞江')[0][0], river('黄浦江')[0].at(-1));
  assert.ok(river('长江').some(line => line.at(-1).join() === '119.6063,32.1969'), 'NE estuary at Zhenjiang');
});

test('removed impoundments leave continuous rivers and do not add modern canals to the historic map', () => {
  const names = [...rivers, ...lakes].map(row => row.at(-2));
  for (const name of names) {
    if (name !== '加拉夫运河') assert.doesNotMatch(name, /[运運]河|水[库庫]|reservoir|canal|kanal/i);
  }
  for (const name of ['松花湖', '米德湖', '鲍威尔湖', '莫哈维湖', '格兰比湖', '哈瓦苏湖']) {
    assert.ok(!names.includes(name), name);
  }
  for (const name of ['汉水', '富春江', '科罗拉多河']) {
    const reaches = rivers.filter(([, label, line]) =>
      label === name && (name !== '科罗拉多河' || line[0][0] < -100));
    // Traverse by exact adjoining endpoints, independently of line direction.
    const visited = new Set([String(reaches[0][2][0])]);
    for (let pass = 0; pass < reaches.length; pass++) {
      for (const [, , line] of reaches) {
        const a = String(line[0]), b = String(line.at(-1));
        if (visited.has(a) || visited.has(b)) visited.add(a).add(b);
      }
    }
    assert.ok(reaches.every(([, , line]) => visited.has(String(line[0])) && visited.has(String(line.at(-1)))), name);
  }
});

test('canyon reaches pass through ETOPO valley cells and join the unchanged rivers without gaps', () => {
  // Each point was checked against the local floor in a four-pixel radius
  // in ETOPO 2022 15s. The full elevation comparison runs with --terrain.
  const data = [
    ['长江', [107.8462,30], [112.4135,30], [
      [108.4403,30.8362], [109.4463,30.9963], [110.2813,31.0122], [111.0258,30.8212],
    ]],
    ['科罗拉多河', [-111.4734,36.9321], [-113.6357,35.8308], [
      [-111.8692,36.4307], [-111.8944,36.0597], [-112.9789,36.2313],
    ]],
  ];
  for (const [name, from, to, checks] of data) {
    const reaches = rivers.filter(r => r[1] === name).map(r => r[2]);
    const main = reaches.find(g => String(g[0]) === String(from) && String(g.at(-1)) === String(to));
    assert.ok(main, name);
    for (const end of [from, to]) {
      assert.equal(reaches.filter(g => [g[0], g.at(-1)].some(p => String(p) === String(end))).length, 2);
    }
    for (const [lon, lat] of checks) {
      assert.ok(main.some(([x, y]) => Math.hypot(x - lon, y - lat) < .001), name + ' ' + [lon, lat]);
    }
    if (name === '科罗拉多河') {
      const mouth = rivers.find(r => r[1] === '小科罗拉多河')[2][0];
      assert.equal(main.filter(p => String(p) === String(mouth)).length, 1);
    }
  }
});
