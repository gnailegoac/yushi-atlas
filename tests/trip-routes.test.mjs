import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { loadAtlas } from '../tools/atlas-year-states.cjs';
import { compilePeople } from '../tools/build-annual-people.mjs';

const read = file => readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8');
function loadScript(file) {
  const window = {};
  runInNewContext(read(file), { window }, { filename: file });
  return window;
}

const { ATLAS_JOURNEYS: routes } = loadScript('globe/routes.js');
const { ATLAS_CHANNELS: catalog, atlasTripData: trip, ATLAS_PERSON_YEARS: notes } = loadAtlas();

// Independent map anchors include repeated visits and unlinked places.
const years = {
  'zhang-qian': [-138,-138,-138,-130,-129,-129,-128,-127,-126,-126,-119,-117,-115,-115],
  'red-cliffs-campaign': [208,208,208,208,208,208,208,208,208,209,210,215,219],
  galileo: [1564,1574,1581,1585,1589,1592,1609,1609,1609,1610,1610,1610,1610,1616,1632,1633,1638,1642],
};

test('all 45 stations carry standalone titles, signed chronological years and explicit map links or null', () => {
  const ids = Object.keys(years).sort();
  assert.deepEqual(Object.keys(routes).sort(), ids);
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

test('legacy names map to the same route, and all original map anchors remain reachable', () => {
  const aliases = [['chibi','red-cliffs-campaign'],['zhang-qian-mission','zhang-qian']];
  for (const [track, id] of [...aliases,...Object.keys(routes).map(id=>[id,id])]) {
    const project = trip.projectFor(track);
    assert.equal(project.id, id, track);
    const base=project.steps.filter(s=>!s.interim);
    assert.equal(base.length,routes[id].steps.length);
    for(const [i,s] of base.entries()){
      const raw=routes[id].steps[i];
      for(const key of ['title','node','date','year','place','story'])assert.equal(s[key],raw[key],track+' '+key);
      assert.deepEqual(s.point,Array.from(raw.point));
    }
  }
});

function verifyLeg({title,path,point}){
  for(const [x,y] of [...path,point]){
    assert.ok(Number.isFinite(x)&&Math.abs(x)<=180,title);
    assert.ok(Number.isFinite(y)&&Math.abs(y)<=90,title);
  }
  if (!path.length) return;
  assert.ok(path.length>1,title);
  const sample = trip.interpolator(path);
  for (const [u, expected] of [[0, path[0]], [1, point]]) {
    const [lon, lat] = sample(u);
    assert.ok(Math.hypot(lon - expected[0], lat - expected[1]) < 1e-9, title);
  }
}

test('all authored and automatic journeys have valid paths ending exactly at the destination', () => {
  for (const route of Object.values(routes)) route.steps.forEach(verifyLeg);
  for (const track of catalog.tracks.filter(t=>t.nodes.length>1)){
    const {steps}=trip.projectFor(track.id);
    for(const [i,s] of steps.entries()){
      verifyLeg(s);
      assert.ok(s.title && s.place && s.actor && s.story && s.date);
      assert.ok(!s.url&&!s.source&&!s.sourceUrl&&!s.shade);
      if(i&&track.kind==='person')assert.deepEqual(s.path[0]||s.point,steps[i-1].point,s.title);
    }
  }
  const cross=trip.interpolator([[179,0],[-179,0]]);
  assert.equal(Math.abs(cross(.5)[0]),180);
});

test('published annual data is current, geolocated when possible, and attached to a real biography',()=>{
  assert.equal(read('globe/annual-people.js').replaceAll('\r\n','\n'),compilePeople(),
    'Update the deployed notes with node tools/build-annual-people.mjs');
  for(const [id,annual] of Object.entries(notes)){
    const t=catalog.trackById.get(id);
    assert.equal(t?.kind,'person',id);
    const calendar=catalog.personCalendar(t);
    for(const [key,n] of Object.entries(annual)){
      const label=id+' '+key;
      assert.ok(calendar.byYear.has(+key),label);
      assert.doesNotMatch(n.text,/https?:|未收录单独记事|[<>]/,label);
      if(n.period)assert.ok(n.period[0]<=+key&&+key<=n.period[1],label);
      if(n.location)assert.ok(n.place&&n.location.every(Number.isFinite),label);
    }
  }
});

test('every biography covers each year once or more, keeping all nodes and skipping year zero', () => {
  for (const track of catalog.tracks.filter(t=>t.kind==='person'&&t.nodes.length>1)) {
    const {id,nodes}=track;
    const project=trip.projectFor(id),{steps,byYear}=project;
    const expected=[];
    for(let y=nodes[0].year;y<=nodes.at(-1).year;y++)if(y)expected.push(y);
    assert.equal(project.annual,true);
    assert.deepEqual(Array.from(byYear.keys()),expected,id);
    assert.deepEqual(steps.filter(s=>!s.interim&&s.node).map(s=>s.node),nodes.map(n=>n.id),id);
    for(const [i,s] of steps.entries()){
      assert.equal(steps[byYear.get(s.year)].year,s.year,id);
      assert.ok(s.year!==0&&(!i||steps[i-1].year<=s.year),id);
      if(!s.interim)continue;
      const note=notes?.[id]?.[s.year];
      assert.ok(note,'Missing year '+id+' '+s.year);
      assert.equal(s.story,note.text,id);
      if(note.location)assert.deepEqual(s.point,note.location,id);
      if(note.period)assert.match(s.title,/阶段概况/,id);
    }
  }
});

test('every linked globe occurrence appears once in track order, at the same year and within one kilometre', () => {
  let count = 0;
  for (const id of Object.keys(routes)) {
    const linked = routes[id].steps.filter(s => s.node !== null);
    const nodes = catalog.trackById.get(id).nodes;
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
  assert.equal(epilogue.title, '路上的相逢');
  assert.equal(epilogue.year, west.at(-2).year);
  assert.ok(epilogue.approximate && epilogue.node === null);
  const siege = routes['red-cliffs-campaign'].steps.find(s => s.title === '隔江相持');
  assert.match(siege.date, /208.*209/);
  assert.equal(siege.year, 208);
  assert.ok(routes['red-cliffs-campaign'].steps.find(s => s.title === '盟友之间').approximate);
});
