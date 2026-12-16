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
const { ATLAS_CHANNELS: catalog, atlasLegacyNode, ATLAS_PERSON_YEARS: notes } = loadAtlas();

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

test('legacy names and all 45 authored stop numbers resolve to the project and map year', () => {
  const aliases = [['chibi','red-cliffs-campaign'],['zhang-qian-mission','zhang-qian']];
  for (const [journey, id] of [...aliases,...Object.keys(routes).map(id=>[id,id])]) {
    for(const [i,s] of routes[id].steps.entries()){
      const bookmark=new URLSearchParams({journey,stop:i+1});
      const {track,node}=atlasLegacyNode(bookmark,catalog);
      assert.equal(track,catalog.trackById.get(id),journey);
      assert.ok(node.tracks.includes(track),s.title);
      assert.equal(node.year,s.year,s.title);
      if(s.node)assert.equal(node.id,s.node,s.title);
    }
  }
});

test('saved chapter names, annual estimates and campaign phases open static map nodes',()=>{
  for (const [query,expected] of [
    ['journey=galileo&chapter=venice','galileo-telescope'],
    ['journey=chibi&chapter=meeting','red-cliffs-alliance'],
    ['journey=zhang-qian-mission&chapter=wusun','position-zhang-qian--117'],
    ['journey=galileo&year=1605','position-galileo-1605'],
    ['journey=galileo&journeyNode=position-galileo-1605&year=1609','position-galileo-1605'],
    ['journey=galileo&journeyNode=galileo-trial&year=1605','galileo-trial'],
    ['journey=thirty-years-war&journeyNode=year-1625','position-thirty-years-war-1625'],
    ['journey=thirty-years-war&stop=3&year=1625','position-thirty-years-war-1625'],
    ['journey=hundred-years-war&stop=3','position-hundred-years-war-1348'],
    ['journey=second-world-war&journeyNode=tokyo-surrender','tokyo-surrender'],
    ['journey=second-world-war&stop=5&year=1943','stalingrad'],
    ['journey=galileo&mode=tour','galileo-birth'],
    ['track=galileo&mode=tour','galileo-birth'],
    ['journey=galileo&journeyNode=tokyo-surrender&year=1605','position-galileo-1605']
  ]) {
    const {track,node}=atlasLegacyNode(new URLSearchParams(query),catalog);
    assert.equal(node.id,expected,query);
    assert.ok(node.tracks.includes(track),query);
  }
  for (const query of ['','track=galileo','journey=unknown','journey=__proto__']){
    assert.equal(atlasLegacyNode(new URLSearchParams(query),catalog),null,query);
  }
});

test('old ordinals distinguish expanded biographies and preserve same-year visits by ID',()=>{
  for(const [journey,year,stop,expected] of [
    ['li-bai',757,3,'li-bai-xunyang'],
    ['li-bai',756,3,'li-bai-stop-756'],
    ['li-bai',742,1,'li-bai-changan'],
    ['du-fu',757,4,'du-fu-stop-757'],
    ['du-fu',undefined,2,'du-fu-qinzhou'],
    ['cao-cao',196,1,'cao-cao-xu'],
    ['cao-cao',208,4,'red-cliffs-alliance'],
    ['cao-cao',undefined,4,'red-cliffs-alliance']
  ]){
    const params=new URLSearchParams({journey,stop});
    if(year)params.set('year',year);
    assert.equal(atlasLegacyNode(params,catalog).node.id,expected,params.toString());
  }
  for(const journeyNode of ['cao-cao-life-196-1','cao-cao-life-196-2','cao-cao-xu']){
    const params=new URLSearchParams({journey:'cao-cao',year:196,journeyNode});
    assert.equal(atlasLegacyNode(params,catalog).node.id,journeyNode);
  }
});

test('all multi-stop projects still resolve every linked occurrence directly, including shared nodes',()=>{
  for(const track of catalog.tracks.filter(t=>t.nodes.length>1)){
    for(const node of track.nodes){
      const params=new URLSearchParams({journey:track.id,journeyNode:node.id});
      const target=atlasLegacyNode(params,catalog);
      assert.equal(target.track,track,track.id);
      assert.equal(target.node,node,node.id);
      assert.ok(node.title&&node.place&&node.detail&&node.location.every(Number.isFinite),node.id);
    }
  }
});

function verifyLocation(step){
  const {title,point:[x,y],place,story,date}=step;
  assert.ok(title&&place&&story&&date);
  assert.ok(Number.isFinite(x)&&Math.abs(x)<=180,title);
  assert.ok(Number.isFinite(y)&&Math.abs(y)<=90,title);
  assert.ok(!('path' in step)&&!('actor' in step),title);
}

test('authored locations and biography calendars retain their text and map coordinates', () => {
  for (const route of Object.values(routes)) route.steps.forEach(verifyLocation);
  for (const track of catalog.tracks.filter(t=>t.kind==='person'&&t.nodes.length>1)){
    const {steps}=catalog.personCalendar(track);
    for(const s of steps){
      verifyLocation(s);
      assert.ok(!s.url&&!s.source&&!s.sourceUrl&&!s.shade);
    }
    if(routes[track.id]){
      const anchors=steps.filter(s=>!s.interim);
      assert.equal(anchors.length,routes[track.id].steps.length);
      for(const [i,s] of anchors.entries()){
        const raw=routes[track.id].steps[i];
        for(const key of ['title','node','date','year','place','story'])assert.equal(s[key],raw[key],track.id+' '+key);
        assert.deepEqual(s.point,Array.from(raw.point));
      }
    }
  }
});

test('every authored biography entry can open a pin, including narrative rows in a multi-visit year',()=>{
  for(const id of ['zhang-qian','galileo']){
    const track=catalog.trackById.get(id);
    for(const step of catalog.personCalendar(track).steps){
      const node=catalog.calendarNode(track,step);
      assert.equal(node.year,step.year,step.title);
      assert.ok(node.tracks.includes(track),step.title);
      if(step.node)assert.equal(node.id,step.node,step.title);
      if(step.title==='第四颗卫星')assert.equal(node.id,'galileo-jupiter');
      if(step.title==='金星也有圆缺')assert.equal(node.id,'event-伽利略发表《星际信使》');
    }
  }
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
    const {steps,byYear}=catalog.personCalendar(track);
    const expected=[];
    for(let y=nodes[0].year;y<=nodes.at(-1).year;y++)if(y)expected.push(y);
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

// Independent bounds catch a missing beginning or ending. Merely checking
// for holes between the first and last surviving stops cannot do this.
test('researched biographies include early life and late years',()=>{
  const bounds={
    'cao-cao':[155,220],'liu-bei':[161,223],'zhuge-liang':[181,234],'sun-quan':[182,252],'cao-zhi':[192,232],
    'jin-wen':[-697,-628],'qin-shi-huang':[-259,-210],'liu-bang':[-256,-195],'xiang-yu':[-232,-202],
    'han-xin':[-230,-196],'emperor-wen-of-han':[-202,-157],'han-wudi':[-156,-87],'huo-qubing':[-140,-117],
    'wang-xizhi':[303,361],'tao-yuanming':[365,427],'tang-taizong':[599,649],
    'li-bai':[701,762],'du-fu':[712,770],'su-shi':[1037,1101],'yue-fei':[1103,1142],
    'alexander-iii':[-356,-323],'julius-caesar':[-100,-44],'leonardo-da-vinci':[1452,1519],
    'isaac-newton':[1643,1727],'albert-einstein':[1879,1955]
  };
  for(const [id,[start,end]] of Object.entries(bounds)){
    const t=catalog.trackById.get(id),p=catalog.personCalendar(t);
    assert.equal(t.nodes[0].year,start,id);
    assert.equal(t.nodes.at(-1).year,end,id);
    assert.equal(p.byYear.size,end-start+1,id);
    assert.equal(p.steps.some(s=>s.story.includes('未收录单独记事')),false,id);
    for(const year of [start-1,end+1]){
      assert.equal(catalog.positionsAt(year).some(n=>n.tracks.includes(t)),false,id);
    }
  }
});

test('Cao Cao starts at Qiao and reaches Xu only after entering office and leading Yanzhou',()=>{
  const t=catalog.trackById.get('cao-cao'),p=catalog.personCalendar(t);
  assert.equal(p.steps[0].year,155);
  assert.match(p.steps[0].place,/谯县/);
  const at=y=>p.steps.filter(s=>s.year===y);
  for(const [year,topic] of [[174,/孝廉/],[175,/北部尉/],[177,/顿丘/],[184,/黄巾/],[184,/济南/],
      [188,/典军校尉/],[189,/陈留/],[190,/荥阳/],[192,/兖州牧/],[193,/徐州/],[194,/吕布/],[195,/收复兖州/]]){
    assert.ok(at(year).some(s=>!s.interim&&topic.test(s.title)),year+' '+topic);
  }
  assert.ok(at(160)[0].phase&&at(160)[0].interim);
  assert.ok(catalog.positionsAt(160).some(n=>n.tracks.includes(t)));
  assert.equal(t.nodes.filter(n=>n.year<196).length>=25,true);
  assert.deepEqual(Array.from(at(196),s=>s.place),['洛阳','许县','许县一带']);
  assert.equal(at(196).at(-1).node,'cao-cao-xu');
  assert.deepEqual(Array.from(at(208),s=>s.node).slice(-3),['changban-liu-bei','cao-cao-life-208-3','red-cliffs-alliance']);
  assert.equal(p.steps.at(-1).node,'cao-cao-luoyang');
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
