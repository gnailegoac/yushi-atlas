import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {compileFunction} from 'node:vm';
import {buildBoundaryBuckets} from '../tools/build-boundary-buckets.mjs';
import stateTools from '../tools/atlas-year-states.cjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const rawFiles = new Set(['annual-boundaries', 'qin-boundaries', 'later-boundaries', 'dated-corrections', 'world-boundaries', 'modern-boundaries']
  .map(name => 'globe/' + name + '.js'));

// Intern the *complete* coordinate arrays on both sides so inequality in one
// point (or in winding, ring order, polygon type or holes) changes the result.
// Sharing this cache keeps the check linear in the number of distinct rings.
function canonicalRecords() {
  const knownRings = new WeakMap();
  const distinctRings = new Map();
  const knownRecords = new WeakMap();
  const distinctRecords = new Map();
  function intern(key, table) {
    if (!table.has(key)) table.set(key, table.size);
    return table.get(key);
  }
  function ringId(ring) {
    if (!knownRings.has(ring)) {
      const key = JSON.stringify(ring, (_, number) => Object.is(number, -0) ? '-0' : number);
      knownRings.set(ring, intern(key, distinctRings));
    }
    return knownRings.get(ring);
  }
  function recordId(record) {
    if (!knownRecords.has(record)) {
      const key = JSON.stringify(record, (k, value) => {
        if (k !== 'geometry' || !value) return value;
        const polys = value.type === 'Polygon' ? [value.coordinates] : value.coordinates;
        return [value.type, polys.map(poly => poly.map(ringId))];
      });
      knownRecords.set(record, intern(key, distinctRecords));
    }
    return knownRecords.get(record);
  }
  return recordId;
}

test('year buckets reproduce all dated raw boundary APIs and every mapped year exactly', t => {
  const target = mkdtempSync(path.join(tmpdir(), 'atlas-boundaries-'));
  t.after(() => rmSync(target, {recursive: true, force: true}));
  const {ranges} = buildBoundaryBuckets(target);
  const compile = file => compileFunction(readFileSync(file, 'utf8'), ['window'], {filename: file});
  const index = compile(path.join(target, 'boundary-index.js'));
  const original = stateTools.loadAtlas(dist);
  const packed = {};
  const html = readFileSync(path.join(dist, 'index.html'), 'utf8');
  for (const [, src] of html.matchAll(/<script\b[^>]*\bsrc=["']\.\/([^"'?]+)(?:\?[^"']*)?["'][^>]*>/g)) {
    if (src === 'globe/annual-boundaries.js') index(packed);
    if (!rawFiles.has(src)) compile(path.join(dist, src))(packed);
    if (src === 'globe/polity-info.js') break;
  }
  assert.deepEqual(packed.GLOBE_HISTORY.frames.map(f => [f.year, f.regions.map(r => r.name)]),
    original.GLOBE_HISTORY.frames.map(f => [f.year, f.regions.map(r => r.name)]));
  assert.deepEqual(packed.BOUNDARY_BUCKETS.forYear(-1700000), []);
  assert.deepEqual(packed.BOUNDARY_BUCKETS.forYear(0), []);
  assert.equal(ranges[0][0], Math.min(...original.worldRegionsAt.changeYears,
    ...original.ANNUAL_BOUNDARIES.map(r => r.from)));
  assert.equal(ranges.at(-1)[1], original.GLOBE_HISTORY.lastYear);
  for (let i = 1; i < ranges.length; i++) assert.equal(ranges[i][0], ranges[i-1][1] + 1);
  for (const api of ['annualControlAt', 'periodAtlasAt', 'laterAtlasAt', 'worldRegionsAt','modernRegionsAt']) {
    assert.deepEqual(packed[api].changeYears, original[api].changeYears);
  }
  assert.deepEqual(packed.ANNUAL_BOUNDARY_NOTES, original.ANNUAL_BOUNDARY_NOTES);
  const recordId = canonicalRecords();
  const worldKeys = new Set(), modernKeys = new Set();
  let firstModernWindow;
  for (const [from, to, names] of ranges) {
    // An independently booted window must work even if the preceding bucket
    // was never loaded. A warm browser alone would conceal missing shared rings.
    const cold = {};
    index(cold);
    for (const name of names) {
      const applyBucket = compile(path.join(target, name));
      applyBucket(cold);
      applyBucket(packed);
    }
    if (from===1645) firstModernWindow=cold;
    for (let year = from; year <= to; year++) {
      if (!year) continue;
      assert.deepEqual(packed.BOUNDARY_BUCKETS.forYear(year), names);
      for (const api of ['annualControlAt', 'periodAtlasAt', 'laterAtlasAt']) {
        const expected = original[api](year);
        const actual = cold[api](year);
        if (expected) {
          const {regions: a, ...metaA} = actual;
          const {regions: b, ...metaB} = expected;
          assert.deepEqual(metaA, metaB);
          assert.deepEqual(a.map(recordId), b.map(recordId), api + ' ' + year);
        } else assert.equal(actual, expected);
      }
      const annual = obj => obj.ANNUAL_BOUNDARIES.filter(r => r.from <= year && year <= r.to).map(recordId);
      assert.deepEqual(annual(cold), annual(original), 'annual ' + year);
      const world = original.worldRegionsAt(year);
      for (const r of world) worldKeys.add(r.originalName);
      assert.deepEqual(cold.worldRegionsAt(year).map(recordId), world.map(recordId), 'world ' + year);
      if (year>=1645) {
        const modern = original.modernRegionsAt(year);
        for (const r of modern) modernKeys.add(r.originalName);
        assert.ok(modern.length>0, 'modern polities '+year);
        assert.deepEqual(cold.modernRegionsAt(year).map(recordId), modern.map(recordId), 'modern '+year);
      }

      const {regions: a, places: ap, ...metaA} = packed.GLOBE_HISTORY.atYear(year);
      const {regions: b, places: bp, ...metaB} = original.GLOBE_HISTORY.atYear(year);
      assert.deepEqual(metaA, metaB);
      assert.deepEqual(a.map(recordId), b.map(recordId), 'merged regions ' + year);
      assert.deepEqual(ap.map(recordId), bp.map(recordId), 'places ' + year);
      if (year<=1644) for (const region of b) {
        const facts=atlas=>{
          const info={year,...atlas.datedRulerFacts(region,year)};
          atlas.addGoverningAuthorities(info,region);
          return info;
        };
        assert.deepEqual(facts(cold),facts(original),'dated offices '+region.name+' '+year);
      }
    }
  }
  for (const name of worldKeys) assert.equal(packed.worldRegionsAt.labelFor(name), original.worldRegionsAt.labelFor(name));
  for (const name of modernKeys) assert.equal(firstModernWindow.modernRegionsAt.labelFor(name), original.modernRegionsAt.labelFor(name));
});
