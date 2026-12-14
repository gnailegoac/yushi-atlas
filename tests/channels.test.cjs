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

test('the first Zhang Qian mission reuses just the first three biography nodes', () => {
  const mission = trackById.get('zhang-qian-mission');
  const person = trackById.get('zhang-qian');
  assert.equal(mission.kind,'event');
  assert.equal(mission.scope,'huaxia');
  assert.deepEqual(mission.nodes.map(n=>[n.id,n.year]),[
    ['zhang-qian-departure',-138],['zhang-qian-yuezhi',-129],['zhang-qian-report',-126],
  ]);
  for (const node of mission.nodes) {
    assert.ok(person.nodes.includes(node));
    assert.equal(byYear.get(node.year).filter(n=>n.title===node.title).length,1);
  }
});

test('sidebar films follow their channels across years and the Red Cliffs route continues in 209', () => {
  const html = readFileSync(require.resolve('../dist/index.html'),'utf8');
  const rail = html.match(/<aside\b[^>]*class="rail"[\s\S]*?<\/aside>/)[0];
  const list = rail.match(/<section id="episodeList"[\s\S]*?<\/section>/)[0];
  assert.doesNotMatch(html.match(/<dialog id="mapToolsDialog"[\s\S]*?<\/dialog>/)[0],/experienceOpen|data-episode/);
  assert.deepEqual([...rail.matchAll(/data-channel="([^"]+)"/g)].map(m=>m[1]),kinds);
  assert.deepEqual([...html.matchAll(/data-index-kind="([^"]+)"/g)].map(m=>m[1]),kinds);
  assert.deepEqual([...html.matchAll(/data-index-scope="([^"]+)"/g)].map(m=>m[1]),['huaxia','world']);
  assert.match(rail,/data-channel="event"[^>]*aria-label="事件频道"/);

  // Exercise the deployed channel controller with the cards from the actual sidebar.
  const element = ()=>({
    children:[],dataset:{},classList:{add(){},toggle(){}},setAttribute(){},querySelector(){},
    append(...items){this.children.push(...items);}, prepend(...items){this.children.unshift(...items);},
    replaceChildren(){this.children=[];}, addEventListener(name,fn){this[name]=fn;},
  });
  const films = element();
  const stories = {chibi:'red-cliffs-campaign',galileo:'galileo','zhang-qian':'zhang-qian-mission'};
  for (const [tag] of list.matchAll(/<button\b[^>]*data-episode="[^"]+"[^>]*>/g)) {
    const dataset = Object.fromEntries([...tag.matchAll(/data-(\w+)="([^"]+)"/g)].map(([,k,v])=>[k,v]));
    if (stories[dataset.episode]) assert.equal(dataset.story,stories[dataset.episode]);
    const track = trackById.get(dataset.story);
    assert.equal(dataset.kind,track.kind);
    assert.equal(dataset.scope,track.scope);
    if(dataset.nodes)assert.ok(dataset.nodes.split(' ').every(id=>track.nodes.some(n=>n.id===id)));
    else assert.ok(dataset.chronicle && track.nodes.some(n=>n.chronicle?.title===dataset.chronicle));
    films.append({dataset,closest(){return this;}});
  }
  films.querySelector = ()=>films.children.find(f=>!f.hidden);
  const visible = ()=>films.hidden ? [] : films.children.filter(f=>!f.hidden).map(f=>f.dataset.episode);
  const content = element();
  const toggles = kinds.map(channel=>({...element(),dataset:{channel}}));
  const document = {
    getElementById:id=>({episodeList:films,channelContent:content})[id] || element(),
    querySelectorAll:selector=>selector.includes('[data-channel]') ? toggles : [],
    createElement:element,
  };
  const window = {ATLAS_CHANNELS:atlas.ATLAS_CHANNELS};
  compileFunction(readFileSync(require.resolve('../dist/globe/channels.js'),'utf8'),['window','document'])(window,document);
  const played = [];
  let markers;
  const channels = window.createAtlasChannels({
    params:new URLSearchParams('channels=event'), openExperience:id=>played.push(id),
    applyYear(year){channels.setYear(year);return true;},setMarkers(nodes){markers=nodes;},
    showPanel(){},updateLink(){},focusLocation(){},
  });
  channels.setYear(250);
  assert.deepEqual(visible(),['zhang-qian']);
  films.click({target:films.querySelector()});
  const [war,person,event] = toggles;
  person.onclick();
  channels.setYear(-138);
  const departure = markers.filter(m=>m.id==='zhang-qian-departure');
  assert.equal(departure.length,1);
  assert.ok(departure[0].person && departure[0].event);
  event.onclick();
  assert.deepEqual(visible(),['galileo']);
  channels.setYear(1610);
  assert.ok(markers.some(m=>m.id==='galileo-jupiter'));
  films.click({target:films.querySelector()});
  person.onclick();
  assert.deepEqual(visible(),[]);
  war.onclick();
  assert.deepEqual(visible(),['chibi']);
  films.click({target:films.querySelector()});
  assert.deepEqual(played,['zhang-qian','galileo','chibi']);
  channels.setYear(208);
  channels.pick(markers.find(m=>m.id==='red-cliffs-alliance'));
  const next = content.children.find(e=>e.className==='channelStep').children.at(-1);
  assert.equal(next.disabled,false);
  next.onclick();
  assert.equal(channels.selected.id,'zhou-yu-jiangling');
  assert.equal(channels.selected.year,209);
  assert.deepEqual(visible(),['chibi']);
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
