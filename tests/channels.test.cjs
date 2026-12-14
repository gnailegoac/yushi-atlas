const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {compileFunction} = require('node:vm');
const {loadAtlas} = require('../tools/atlas-year-states.cjs');
const atlas = loadAtlas();
const {tracks,byYear,byId,byChronicle,trackById} = atlas.ATLAS_CHANNELS;
const kinds = ['war','person','event'];

test('each catalog entry has one editorial section, shared events retain all their routes', () => {
  for (const kind of kinds) {
    const entries = tracks.filter(t => t.kind === kind);
    const huaxia = entries.filter(t => t.scope === 'huaxia');
    const world = entries.filter(t => t.scope === 'world');
    assert.ok(huaxia.length && world.length);
    assert.equal(huaxia.length + world.length, entries.length);
  }
  for (const id of ['imjin-war','korean-war','zheng-he','xuanzang','sun-yat-sen','matteo-ricci']) {
    assert.equal(trackById.get(id).scope,'huaxia',id);
  }
  for (const id of ['genpei-war','second-world-war','kukai','chinggis-khan']) {
    assert.equal(trackById.get(id).scope,'world',id);
  }
  const audience = byId.get('chinggis-qiu-chuji');
  assert.deepEqual(new Set(audience.tracks.map(t=>t.scope)),new Set(['huaxia','world']));
  assert.equal(byYear.get(audience.year).filter(n=>n===audience).length,1);
});

test('channel series lead to dated, sourced locations throughout their stated sequence', () => {
  assert.equal(trackById.size,tracks.length);
  for (const track of tracks) {
    assert.ok(track.nodes.length && track.name);
    assert.ok(kinds.includes(track.kind));
    assert.equal(new Set(track.nodes).size,track.nodes.length,track.id);
    for (const [i,node] of track.nodes.entries()) {
      assert.ok(node.title && node.detail && node.place && node.source, node.id);
      assert.equal(new URL(node.sourceUrl).protocol,'https:',node.id);
      assert.ok(Number.isInteger(node.year) && node.year !== 0 && node.year >= atlas.GLOBE_HISTORY.firstYear && node.year <= atlas.GLOBE_HISTORY.lastYear,node.id);
      assert.ok(!i || node.year >= track.nodes[i-1].year,track.id);
      assert.equal(node.location.length,2);
      assert.ok(node.location.every(Number.isFinite));
      assert.ok(atlas.WORLD_NAVIGATION.areas[node.area] && atlas.WORLD_NAVIGATION.nearArea(node.area,...node.location),node.id);
      assert.ok(byYear.get(node.year).includes(node) && node.tracks.includes(track));
      if (node.chronicle) assert.ok(atlas.ATLAS_CIVILIZATION_EVENTS.atYear(node.year).includes(node.chronicle));
    }
  }
});

test('every chronicle has a single map node, including independent Huaxia and world events', () => {
  const events = atlas.ATLAS_CIVILIZATION_EVENTS.all;
  assert.equal(byChronicle.size,events.length);
  for (const event of events) {
    const nodes = byYear.get(event.year).filter(n=>n.chronicle===event);
    assert.equal(nodes.length,1,event.title);
    assert.equal(nodes[0],byChronicle.get(event),event.title);
  }
  for (const [title,scope] of [['仙人洞的采集狩猎者烧制陶器','huaxia'],['北非留下早期智人化石','world']]) {
    const node = byChronicle.get(events.find(e=>e.title===title));
    assert.deepEqual(node.tracks.map(t=>[t.kind,t.scope]),[['event',scope]]);
  }
});

test('the two Zhang Qian missions reuse all five biography nodes without duplicating markers', () => {
  const mission = trackById.get('zhang-qian-mission');
  const person = trackById.get('zhang-qian');
  assert.equal(mission.kind,'event');
  assert.equal(mission.scope,'huaxia');
  assert.deepEqual(mission.nodes.map(n=>[n.id,n.year]),[
    ['zhang-qian-departure',-138],['zhang-qian-yuezhi',-129],['zhang-qian-report',-126],
    ['zhang-qian-wusun-expedition',-119],['zhang-qian-wusun-return',-115],
  ]);
  for (const node of mission.nodes) {
    assert.ok(person.nodes.includes(node));
    assert.equal(byYear.get(node.year).filter(n=>n.title===node.title).length,1);
  }
});

const html = readFileSync(require.resolve('../dist/index.html'),'utf8');
const manifest = html.match(/<script id="channelFilms" type="application\/json" data-player="([^"]+)">([\s\S]*?)<\/script>/);
const expectedFilms = {
  galileo:['galileo','伽利略的星空'],
  'zhang-qian':['zhang-qian','张骞两使西域'],
  'zhang-qian-mission':['zhang-qian','张骞两使西域'],
  'red-cliffs-campaign':['chibi','赤壁之战'],
};

test('the map lists three channels and explicitly assigns each film to its supported tracks', () => {
  assert.doesNotMatch(html,/episodeList|experienceOpen|<button\b[^>]*data-episode=/);
  assert.deepEqual([...html.matchAll(/data-channel="([^"]+)"/g)].map(m=>m[1]),kinds);
  assert.deepEqual([...html.matchAll(/data-index-kind="([^"]+)"/g)].map(m=>m[1]),kinds);
  assert.deepEqual([...html.matchAll(/data-index-scope="([^"]+)"/g)].map(m=>m[1]),['huaxia','world']);
  assert.match(html,/data-channel="event"[^>]*aria-label="事件频道"/);
  assert.equal(manifest[1],'./experiences/index.html');
  const entries = JSON.parse(manifest[2]).flatMap(f=>f.tracks.map(id=>[id,[f.id,f.title]]));
  assert.equal(new Set(entries.map(([id])=>id)).size,entries.length);
  assert.deepEqual(Object.fromEntries(entries),expectedFilms);
});

function channelUI(search='',offline=false) {
  const element = tag=>({
    tag,children:[],dataset:{},classList:{add(){},toggle(){}},attributes:{},
    setAttribute(k,v){this.attributes[k]=v;},focus(){},
    querySelector(sel){if(sel==='.channelScopeCount')return {};},
    append(...items){this.children.push(...items);},prepend(...items){this.children.unshift(...items);},
    replaceChildren(){this.children=[];},showModal(){this.open=true;},close(){this.open=false;},
  });
  const controls = (list,key)=>list.map(value=>({...element('button'),dataset:{[key]:value}}));
  const switches = {
    '.channelBar [data-channel]':controls(kinds,'channel'),
    '#channelIndexTabs [data-index-kind]':controls(kinds,'indexKind'),
    '#channelIndexScopes [data-index-scope]':controls(['huaxia','world'],'indexScope'),
  };
  const ids = {channelFilms:offline ? null : {dataset:{player:manifest[1]},textContent:manifest[2]}};
  const document = {
    getElementById(id){if(!(id in ids))ids[id]=element('div');return ids[id];},
    querySelectorAll:selector=>switches[selector],createElement:element,
  };
  const window = {ATLAS_CHANNELS:atlas.ATLAS_CHANNELS};
  compileFunction(readFileSync(require.resolve('../dist/globe/channels.js'),'utf8'),['window','document'])(window,document);
  const played=[];
  let markers=[];
  const channels = window.createAtlasChannels({
    params:new URLSearchParams(search),openExperience:(id,path,node)=>played.push([id,path,node]),
    applyYear(year){channels.setYear(year);return true;},setMarkers(nodes){markers=nodes;},
    showPanel(){},updateLink(){},focusLocation(){},
  });
  const openIndex = (kind,scope)=>{
    if (!ids.channelDialog.open) ids.channelsOpen.onclick();
    switches['#channelIndexTabs [data-index-kind]'].find(b=>b.dataset.indexKind===kind).onclick();
    switches['#channelIndexScopes [data-index-scope]'].find(b=>b.dataset.indexScope===scope).onclick();
    return ids.channelIndexBody.children;
  };
  return {channels,ids,played,openIndex,get markers(){return markers;},
    detail:()=>ids.channelContent.children.find(e=>e.dataset.episode)};
}

test('only associated directory rows offer playback and name clicks still lead to the node list', () => {
  const ui=channelUI();
  ui.channels.setYear(250);
  const offered=[];
  for(const kind of kinds)for(const scope of ['huaxia','world']){
    const rows=ui.openIndex(kind,scope);
    assert.equal(rows.length,tracks.filter(t=>t.kind===kind && t.scope===scope).length);
    for(const row of rows){
      assert.ok(!row.dataset.episode);
      const film=row.children.find(e=>e.dataset.episode);
      if(!film)continue;
      const [name,play]=row.children;
      assert.equal(play,film);
      assert.equal(row.tag,'div');
      assert.equal(name.tag,'button');
      assert.equal(play.tag,'button');
      const [id,title]=expectedFilms[name.dataset.track];
      assert.equal(play.dataset.episode,id);
      assert.ok(play.attributes['aria-label'].includes(title));
      offered.push(name.dataset.track);
      name.onclick();
      assert.equal(ui.played.length,offered.length-1);
      assert.deepEqual(ui.ids.channelIndexBody.children.filter(n=>n.dataset.node).map(n=>n.dataset.node),
        trackById.get(name.dataset.track).nodes.map(n=>n.id));
      const current=ui.openIndex(kind,scope).find(item=>item.children[0].dataset.track===name.dataset.track);
      current.children[1].onclick();
      assert.equal(ui.ids.channelDialog.open,false);
      assert.deepEqual(ui.played.at(-1),[id,manifest[1],undefined]);
    }
  }
  assert.deepEqual(offered.sort(),Object.keys(expectedFilms).sort());
  assert.equal(ui.detail(),undefined);
});

test('a picked marker offers the selected track film across its full date range, never on an unselected year', () => {
  for(const [id,[film,title]] of Object.entries(expectedFilms)){
    const track=trackById.get(id);
    const ui=channelUI('channels='+track.kind);
    for(const node of track.nodes){
      ui.channels.setYear(node.year);
      assert.equal(ui.detail(),undefined);
      ui.channels.pick(ui.markers.find(m=>m.id===node.id));
      const play=ui.detail();
      assert.equal(play.dataset.episode,film,node.id);
      assert.ok(play.children.some(e=>e.textContent===title));
      const rows=ui.ids.channelContent.children;
      assert.equal(rows.indexOf(play),rows.findIndex(e=>e.className==='channelTitle')+1);
      play.onclick();
      assert.deepEqual(ui.played.at(-1),[film,manifest[1],node.id]);
      ui.channels.clearSelection();
      assert.equal(ui.detail(),undefined);
    }
  }
});

test('shared nodes use the current route on return and when advancing to 209', () => {
  const ui=channelUI('channels=person,war,event&node=red-cliffs-alliance&track=red-cliffs-campaign');
  ui.channels.setYear(208);
  ui.channels.restore();
  const rows=cls=>ui.ids.channelContent.children.find(e=>e.className===cls).children;
  const route=id=>rows('channelRoutes').find(b=>b.dataset.route===id).onclick();
  assert.equal(ui.detail().dataset.episode,'chibi');
  for(const id of ['cao-cao','liu-bei']){
    route(id);
    assert.equal(ui.detail(),undefined);
  }
  route('red-cliffs-campaign');
  rows('channelStep').at(-1).onclick();
  assert.equal(ui.channels.selected.id,'zhou-yu-jiangling');
  assert.equal(ui.channels.selected.year,209);
  assert.equal(ui.detail().dataset.episode,'chibi');
  ui.channels.setYear(-138);
  const departure=ui.markers.filter(m=>m.id==='zhang-qian-departure');
  assert.equal(departure.length,1);
  assert.ok(departure[0].person && departure[0].event);
});

test('offline catalog and detail remain navigable without the player manifest', () => {
  const ui=channelUI('channels=person&node=galileo-trial&track=galileo',true);
  ui.channels.setYear(1633);
  ui.channels.restore();
  assert.equal(ui.channels.selected.id,'galileo-trial');
  assert.equal(ui.detail(),undefined);
  const rows=ui.openIndex('person','world');
  assert.ok(rows.some(row=>row.children.some(e=>e.dataset.track==='galileo')));
  assert.ok(rows.every(row=>!row.children.some(e=>e.dataset.episode)));
});

test('Chen Sheng can advance to another place in the same year along either channel', () => {
  const first = byId.get('dazexiang-uprising'), second = byId.get('chen-sheng-king');
  const person = trackById.get('chen-sheng'), war = first.tracks.find(t=>t.kind==='war');
  assert.equal(first.year,-209);
  assert.equal(second.year,-209);
  for (const track of [person,war]) assert.equal(track.nodes[track.nodes.indexOf(first)+1],second);
  assert.notDeepEqual(first.location,second.location);
  assert.equal(byYear.get(-209).filter(node=>node===first).length,1);
  assert.equal(first.chronicle.scope,'华夏大事');
  assert.equal(second.chronicle,undefined);
});

test('the existing 628 gold site and the mathematician share a single event identity', () => {
  const [event] = atlas.ATLAS_CIVILIZATION_EVENTS.atYear(628);
  const node = byChronicle.get(event);
  assert.equal(node.chronicle.politySite.name,'瞿折罗国');
  assert.equal(node.tracks.find(t=>t.kind==='person').name,'婆罗摩笈多');
  assert.equal(byYear.get(628).filter(n=>n.chronicle===event).length,1);
  assert.deepEqual(node.location,event.location);
});

test('the 1532 meetings of Atahualpa stay in visit, capture and ransom order', () => {
  const events = trackById.get('atahualpa').nodes.filter(node=>node.year===1532);
  assert.deepEqual(events.map(node=>node.id),['atahualpa-hot-springs','atahualpa-capture','atahualpa-ransom']);
  assert.notDeepEqual(events[0].location,events[1].location);
});

test('the Indus battle and the following audience each link the people present', () => {
  const battle=byId.get('chinggis-indus'), audience=byId.get('chinggis-qiu-chuji');
  assert.deepEqual(battle.tracks.map(t=>t.id).sort(),['chinggis-khan','jalal-khwarazm','mongol-khwarazm']);
  assert.deepEqual(audience.tracks.map(t=>t.id).sort(),['chinggis-khan','qiu-chuji']);
  const path=trackById.get('chinggis-khan').nodes;
  assert.equal(path[path.indexOf(battle)+1],audience);
});

test('newer channel routes continue across the former cutoff and reach the final year', () => {
  const peace = trackById.get('thirty-years-war').nodes.at(-1);
  assert.equal(peace.year,1648);
  assert.equal(peace.chronicle.title,'威斯特伐利亚和约结束三十年战争');
  assert.deepEqual(byId.get('yorktown').tracks.map(t=>t.id).sort(),['american-independence','george-washington']);
  const genome = trackById.get('francis-collins').nodes.at(-1);
  assert.equal(genome.year,2000);
  assert.ok(byYear.get(2000).includes(genome));
  assert.deepEqual(genome.location,[-77.036,38.898]);
});

test('the new Huaxia routes share actual occurrences and retain their overseas stops', () => {
  for (const [nodeId,owners] of [
    ['kunyang-23',['xin-han-civil-wars','emperor-guangwu-liu-xiu']],
    ['taizong-xuanzang-luoyang',['tang-taizong','xuanzang']],
    ['fort-zeelandia-surrenders',['koxinga-taiwan-campaign','zheng-chenggong']],
  ]) {
    const event = byId.get(nodeId);
    assert.deepEqual(new Set(event.tracks.map(t=>t.id)),new Set(owners));
    assert.ok(event.tracks.every(t=>t.scope==='huaxia'));
    assert.equal(byYear.get(event.year).filter(n=>n===event).length,1);
  }
  const zhou = trackById.get('zhou-enlai');
  assert.equal(zhou.scope,'huaxia');
  assert.deepEqual(zhou.nodes.map(n=>n.year),[1936,1954,1955,1972]);
  assert.equal(zhou.nodes[1].area,'europe');
  assert.equal(zhou.nodes[2].chronicle.title,'亚非会议在万隆举行');
  assert.ok(trackById.get('yijing-buddhist-pilgrim').nodes.some(n=>n.area==='southasia'));
});
