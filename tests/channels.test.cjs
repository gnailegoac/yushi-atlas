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

test('the two missions belong to a single Zhang Qian biography', () => {
  assert.ok(!trackById.has('zhang-qian-mission'));
  const person = trackById.get('zhang-qian');
  assert.equal(person.kind,'person');
  assert.equal(person.scope,'huaxia');
  assert.deepEqual(person.nodes.map(n=>[n.id,n.year]),[
    ['zhang-qian-departure',-138],['zhang-qian-yuezhi',-129],['zhang-qian-report',-126],
    ['zhang-qian-wusun-expedition',-119],['zhang-qian-wusun-return',-115],
  ]);
  for (const node of person.nodes) {
    assert.deepEqual(node.tracks,[person]);
    assert.equal(byYear.get(node.year).filter(n=>n.title===node.title).length,1);
  }
});

const html = readFileSync(require.resolve('../dist/index.html'),'utf8');
test('the main map owns three independent directories and no playback controls', () => {
  assert.doesNotMatch(html,/channelFilms|tripLaunch|tripChoose|data-episode|experiences\/|tripPanel|tripDialog|data-journey|playJourney|journeyHere/);
  assert.match(html,/globe\/routes\.js/);
  assert.match(html,/globe\/annual-people\.js/);
  assert.match(html,/id="yearChronicles"[^>]*aria-label="[^"]*文明纪事"/);
  assert.deepEqual([...html.matchAll(/data-channel="([^"]+)"/g)].map(m=>m[1]),kinds);
  const settings=html.match(/<dialog id="mapToolsDialog"[\s\S]*?<\/dialog>/)[0];
  const header=html.match(/<header[\s\S]*?<\/header>/)[0];
  assert.deepEqual([...settings.matchAll(/data-channel="([^"]+)"[^>]+aria-pressed="true"/g)].map(m=>m[1]),kinds);
  assert.deepEqual([...header.split('id="quickSearch"')[0].matchAll(/data-browse="([^"]+)"/g)].map(m=>m[1]),kinds);
  assert.doesNotMatch(header,/<button[^>]*hidden[^>]*data-browse|data-browse[^>]*hidden/);
  assert.doesNotMatch(html,/id="(?:playYears|interval|channelsOpen|regionList|quickLayers|viewMenu|shareView|shareDialog|searchOpen|toolsViewTitle)"|data-view=/);
  assert.doesNotMatch(html,/data-index-kind|channelIndexTabs|regionHeading|regionCount|regionsOpen|regionClose|timeHeading|id="eraName"/);
  assert.deepEqual([...html.matchAll(/data-index-scope="([^"]+)"/g)].map(m=>m[1]),['huaxia','world']);
  assert.match(html,/data-channel="event"[^>]*aria-label="事件频道"/);
});

function channelUI(search='',callbacks={},online) {
  const element = tag=>({
    tag,children:[],dataset:{},classList:{names:new Set(),add(name){this.names.add(name);},toggle(){}},attributes:{},
    setAttribute(k,v){this.attributes[k]=v;},focus(){},
    querySelector(sel){if(sel==='.channelScopeCount')return {};},
    append(...items){this.children.push(...items);},prepend(...items){this.children.unshift(...items);},
    replaceChildren(){this.children=[];},showModal(){this.open=true;},close(){this.open=false;},
  });
  const controls = (list,key)=>list.map(value=>({...element('button'),dataset:{[key]:value}}));
  const switches = {
    '.channelBar [data-channel]':controls(kinds,'channel'),
    '.masthead [data-browse]':controls(kinds,'browse'),
    '#channelIndexScopes [data-index-scope]':controls(['huaxia','world'],'indexScope'),
  };
  const ids = {};
  const document = {
    getElementById(id){if(!(id in ids))ids[id]=element('div');return ids[id];},
    querySelectorAll:selector=>switches[selector],createElement:element,
  };
  const window = {ATLAS_CHANNELS:online?undefined:atlas.ATLAS_CHANNELS,ATLAS_JOURNEYS:atlas.ATLAS_JOURNEYS,
    ATLAS_CAMPAIGN_CONTEXT:atlas.ATLAS_CAMPAIGN_CONTEXT};
  if(online)window.ATLAS_ONLINE={loadChannels:()=>Promise.resolve(typeof online==='function'?online():online)
    .then(()=>{window.ATLAS_CHANNELS=atlas.ATLAS_CHANNELS;})};
  for(const file of ['legacy-nodes','channels']){
    compileFunction(readFileSync(require.resolve('../dist/globe/'+file+'.js'),'utf8'),['window','document'])(window,document);
  }
  let markers=[];
  const channels = window.createAtlasChannels({
    params:new URLSearchParams(search),
    applyYear(year){channels.setYear(year);return true;},setMarkers(nodes){markers=nodes;},
    showPanel(){},refreshPanel(){},updateLink(){},focusLocation(){},...callbacks,
  });
  const browse=kind=>switches['.masthead [data-browse]'].find(b=>b.dataset.browse===kind);
  const setScope=scope=>{
    switches['#channelIndexScopes [data-index-scope]'].find(b=>b.dataset.indexScope===scope).onclick();
    return ids.channelIndexBody.children;
  };
  const openIndex = (kind,scope)=>{
    if(ids.channelDialog.open)ids.channelDialog.close();
    browse(kind).onclick();
    return setScope(scope);
  };
  const setting=kind=>switches['.channelBar [data-channel]'].find(b=>b.dataset.channel===kind);
  return {channels,ids,openIndex,browse,setScope,setting,get markers(){return markers;},
    toggle:kind=>setting(kind).onclick()};
}

test('every directory lists just its projects and opens the individual markers without a player', () => {
  const ui=channelUI();
  ui.channels.setYear(250);
  const offered=[];
  for(const kind of kinds)for(const scope of ['huaxia','world']){
    const rows=ui.openIndex(kind,scope);
    const expected=tracks.filter(t=>t.kind===kind && t.scope===scope);
    assert.deepEqual(rows.map(row=>row.dataset.node||row.children[0].dataset.track).sort(),
      expected.map(t=>kind==='event'&&t.nodes.length===1?t.nodes[0].id:t.id).sort());
    for(const row of rows){
      assert.ok(!row.children.some(e=>e.dataset.journey));
      if(row.dataset.node)continue;
      const name=row.children[0],id=name.dataset.track,track=trackById.get(id);
      assert.equal(row.tag,'div');
      assert.equal(name.tag,'button');
      assert.equal(row.children.filter(e=>e.tag==='button').length,1);
      assert.ok(name.attributes['aria-label'].includes(track.name));
      if(track.nodes.length>1)offered.push(id);
      name.onclick();
      const listing=ui.ids.channelIndexBody.children;
      assert.deepEqual(listing.filter(n=>n.dataset.node).map(n=>n.dataset.node),track.nodes.map(n=>n.id));
      if(kind==='person'&&track.nodes.length>1){
        const calendar=atlas.ATLAS_CHANNELS.personCalendar(track);
        const modes=listing[2];
        assert.equal(modes.className,'bioModes');
        assert.equal(listing.length-3,track.nodes.length);
        assert.equal(modes.children[0].attributes['aria-pressed'],'true');
        modes.children[1].onclick();
        const annual=ui.ids.channelIndexBody.children;
        assert.equal(annual.length-3,calendar.steps.length);
        assert.deepEqual(annual.filter(n=>n.dataset.node).map(n=>n.dataset.node),track.nodes.map(n=>n.id));
        assert.equal(annual[2].children[1].attributes['aria-pressed'],'true');
      }
      assert.equal(ui.ids.channelDialog.open,true);
    }
  }
  assert.deepEqual(offered.sort(),tracks.filter(t=>t.nodes.length>1).map(t=>t.id).sort());
  assert.ok(!ui.channels.selected);
});

test('featured stops show a static detail on the main map without playback or evidence links', () => {
  for(const id of Object.keys(atlas.ATLAS_JOURNEYS)){
    const track=trackById.get(id);
    const ui=channelUI('channels='+track.kind);
    for(const node of track.nodes){
      ui.channels.setYear(node.year);
      assert.equal(rowOf(ui,'channelTitle'),undefined);
      ui.channels.pick(ui.markers.find(m=>m.id===node.id));
      assert.equal(rowOf(ui,'channelTitle').textContent,node.title);
      assert.equal(savedLink(ui).node,node.id);
      assert.equal(savedLink(ui).track,id);
      assert.equal(rowOf(ui,'channelActions'),undefined);
      assert.ok(!ui.ids.channelContent.children.some(el=>el.tag==='a'||el.tag==='details'));
      rowOf(ui,'channelBack').onclick();
      assert.equal(rowOf(ui,'channelTitle'),undefined);
    }
  }
});

test('a former annual estimate opens the newly located event for that person',()=>{
  const ui=channelUI('channels=person&node=position-cao-cao-197&track=cao-cao');
  ui.channels.setYear(197);
  ui.channels.restore();
  assert.equal(ui.channels.selected.place,'宛城');
  assert.equal(ui.channels.selected.estimated,undefined);
});

test('old bookmarks resolve once to a static node and respect explicit camera settings',async()=>{
  for(const [query,kind,track,node] of [
    ['journey=second-world-war&stop=5&year=1943','war','second-world-war','stalingrad'],
    ['journey=galileo&journeyNode=galileo-trial','person','galileo','galileo-trial'],
    ['journey=galileo&year=1605','person','galileo','position-galileo-1605'],
    ['journey=zhang-qian-mission&chapter=departure','person','zhang-qian','zhang-qian-departure'],
    ['track=london-fire&mode=tour','event','london-fire','london-fire-oven'],
  ]){
    const located=[];
    const ui=channelUI(query,{focusLocation:n=>located.push(n.id)},Promise.resolve());
    ui.channels.setYear(250);
    ui.channels.restore(false);
    await new Promise(setImmediate);
    assert.deepEqual(savedLink(ui),{track,node});
    assert.equal(trackById.get(track).kind,kind);
    assert.ok(kinds.every(k=>!ui.browse(k).hidden));
    assert.deepEqual(located,[]);
    assert.equal(ui.markers.find(m=>m.selected).id,node);
    rowOf(ui,'channelBack').onclick();
    ui.channels.restore();
    assert.equal(ui.channels.selected,null);
  }
});

test('shared nodes use the current route on return and when advancing to 209', () => {
  const ui=channelUI('channels=person,war,event&node=red-cliffs-alliance&track=red-cliffs-campaign');
  ui.channels.setYear(208);
  ui.channels.restore();
  const rows=cls=>rowOf(ui,cls).children;
  const route=id=>rows('channelRoutes').find(b=>b.dataset.route===id).onclick();
  assert.equal(savedLink(ui).track,'red-cliffs-campaign');
  for(const id of ['cao-cao','liu-bei']){
    route(id);
    assert.equal(savedLink(ui).track,id);
    assert.equal(savedLink(ui).node,'red-cliffs-alliance');
  }
  route('red-cliffs-campaign');
  rows('channelStep').at(-1).onclick();
  assert.equal(ui.channels.selected.id,'zhou-yu-jiangling');
  assert.equal(ui.channels.selected.year,209);
  assert.equal(savedLink(ui).track,'red-cliffs-campaign');
  ui.channels.setYear(-138);
  const departure=ui.markers.filter(m=>m.id==='zhang-qian-departure');
  assert.equal(departure.length,1);
  assert.ok(departure[0].person && !departure[0].event);
});

test('changing year while inspecting a person retains that biography and clears it beyond its coverage', () => {
  const ui=channelUI('channels=person&node=galileo-trial&track=galileo');
  ui.channels.setYear(1633);
  ui.channels.restore();
  assert.equal(ui.channels.selected.id,'galileo-trial');
  ui.channels.setYear(1605);
  assert.equal(ui.channels.selected.id,'position-galileo-1605');
  assert.equal(savedLink(ui).track,'galileo');
  const rows=ui.openIndex('person','world');
  rows.find(row=>row.children.some(e=>e.dataset.track==='galileo')).children[0].onclick();
  ui.ids.channelIndexBody.children[2].children[1].onclick();
  ui.channels.setYear(1633);
  ui.ids.channelIndexBody.children.find(row=>row.dataset.year==='1605').onclick();
  assert.equal(ui.ids.channelDialog.open,false);
  assert.equal(ui.channels.selected.id,'position-galileo-1605');
  assert.equal(ui.channels.selected.year,1605);
  ui.channels.setYear(1643);
  assert.equal(rowOf(ui,'channelTitle'),undefined);
  assert.ok(!ui.channels.selected);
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

const {positionsAt} = atlas.ATLAS_CHANNELS;
const rowOf = (ui,cls) => ui.ids.channelContent.children.find(e=>e.className===cls);
function savedLink(ui) {
  const params = new URLSearchParams();
  ui.channels.writeParams(params);
  return Object.fromEntries(params);
}

test('a fresh map starts with every channel, but every explicit subset including none survives refresh',()=>{
  const links=[{}, {channels:'event,person,war'}, {channels:'person,war'}, {channels:'event'}, {channels:''}];
  for(const params of links){
    const enabled=params.channels===undefined?kinds:kinds.filter(k=>params.channels.split(',').includes(k));
    const ui=channelUI(new URLSearchParams(params));
    ui.channels.setYear(1942);
    ui.channels.restore();
    for(const kind of kinds){
      assert.equal(ui.setting(kind).attributes['aria-pressed'],String(enabled.includes(kind)));
      assert.equal(ui.browse(kind).hidden,!enabled.includes(kind));
      assert.equal(ui.markers.some(m=>m[kind]),enabled.includes(kind));
      assert.equal(ui.ids.channelContent.children.some(r=>r.dataset.kind===kind),enabled.includes(kind));
    }
    assert.equal(ui.ids.channelContent.hidden,!enabled.length);
    assert.deepEqual(savedLink(ui),enabled.length===kinds.length?{}:params);
  }
  const ui=channelUI();
  ui.channels.setYear(1942);
  for(const kind of kinds)ui.toggle(kind);
  assert.deepEqual(savedLink(ui),{channels:''});
  const restored=channelUI(new URLSearchParams(savedLink(ui)));
  restored.channels.setYear(1942);
  assert.equal(restored.channels.enabled,false);
  for(const kind of kinds)restored.toggle(kind);
  assert.deepEqual(savedLink(restored),{});
});

test('default channels tolerate slow and failed data and respect switches while loading',async()=>{
  let attempts=0,finish;
  const ui=channelUI('',{},()=>++attempts===1?Promise.reject(Error('offline')):
    new Promise(resolve=>{finish=resolve;}));
  ui.channels.setYear(250);
  ui.channels.restore();
  assert.ok(kinds.every(k=>!ui.browse(k).hidden));
  await new Promise(setImmediate);
  assert.match(rowOf(ui,'channelEmpty').textContent,/下载中断/);
  ui.channels.setYear(1942);
  rowOf(ui,'channelBack').onclick();
  ui.toggle('person');
  assert.equal(attempts,2);
  finish();
  await new Promise(setImmediate);
  assert.ok(ui.markers.some(m=>m.event)&&ui.markers.some(m=>m.war));
  assert.ok(!ui.markers.some(m=>m.person));
  assert.deepEqual(savedLink(ui),{channels:'event,war'});
  const off=channelUI('channels=',{},()=>assert.fail('empty channel selection should not request data'));
  off.channels.setYear(250);
  off.channels.restore();
  assert.deepEqual(off.markers,[]);
});

test('the annual panel groups shared and repeated stops by enabled project',()=>{
  const ui=channelUI('channels=');
  const rows=()=>ui.ids.channelContent.children.filter(e=>e.dataset.project);
  for(const year of [196,208,1404,1605,1610,1942,1998]){
    ui.channels.setYear(year);
    assert.equal(ui.channels.count,0);
    for(const kind of kinds){
      assert.equal(ui.browse(kind).hidden,true);
      ui.toggle(kind);
      assert.equal(ui.browse(kind).hidden,false);
      const enabled=kinds.slice(0,kinds.indexOf(kind)+1);
      const nodes=[...(byYear.get(year)||[]),...positionsAt(year)];
      const expected=new Set(nodes.flatMap(n=>n.tracks.filter(t=>enabled.includes(t.kind)).map(t=>t.id)));
      assert.deepEqual(rows().map(e=>e.dataset.project).sort(),[...expected].sort());
      assert.equal(ui.channels.count,expected.size);
      for(const row of rows()){
        const t=trackById.get(row.dataset.project);
        assert.equal(row.dataset.kind,t.kind);
        const records=nodes.filter(n=>n.tracks.includes(t));
        const chronicle=records.find(n=>n.chronicle);
        assert.equal(row.dataset.node,(chronicle||records[0]).id);
        assert.equal(row.classList.names.has('hasChronicle'),!!chronicle);
      }
    }
    for(const kind of kinds)ui.toggle(kind);
    assert.equal(rows().length,0);
    assert.equal(ui.ids.channelContent.hidden,true);
  }
});

test('the starred year leads to the exact chronicle, even when it is a later node in that year',()=>{
  const ui=channelUI('channels=person,war,event');
  for(const y of [-350,-340,196,1610]){
    ui.channels.setYear(y);
    const events=atlas.ATLAS_CIVILIZATION_EVENTS.atYear(y);
    const rows=ui.ids.channelContent.children.filter(row=>row.dataset.project);
    const starred=rows.filter(row=>row.classList.names.has('hasChronicle'));
    assert.ok(rows.length>0);
    assert.equal(!!starred.length,!!events.length,String(y));
    for(const row of starred){
      row.onclick();
      assert.ok(events.includes(ui.channels.selected.chronicle));
      const mark=rowOf(ui,'channelMeta').children.find(e=>e.className==='channelGold');
      assert.equal(mark.textContent,'★ 文明纪事');
      assert.equal(rowOf(ui,'channelTitle').textContent,ui.channels.selected.chronicle.title);
      rowOf(ui,'channelBack').onclick();
    }
    if(y===196)assert.equal(starred.find(row=>row.dataset.project==='cao-cao').dataset.node,'cao-cao-xu');
    if(y===-340)assert.equal(starred.length,0);
    if(y===-350)assert.match(byId.get(starred[0].dataset.node).title,/波你尼/);
  }
});

test('channel navigation wins over a selected project and survives delayed data arrival',async()=>{
  const ui=channelUI('channels=person,war',{},Promise.resolve());
  ui.channels.setYear(1605);
  ui.channels.restore();
  assert.equal(ui.channels.count,null);
  ui.browse('war').onclick();
  await new Promise(setImmediate);
  assert.equal(ui.ids.channelIndexBody.attributes['aria-label'],'华夏战争目录');
  ui.ids.channelDialog.close();
  ui.ids.channelContent.children.find(r=>r.dataset.project==='galileo').onclick();
  assert.equal(ui.channels.selected.id,'position-galileo-1605');
  ui.browse('war').onclick();
  assert.equal(ui.ids.channelIndexBody.attributes['aria-label'],'华夏战争目录');
  ui.ids.channelDialog.close();
  ui.toggle('person');
  assert.equal(ui.channels.selected,null);
  assert.equal(ui.browse('person').hidden,true);
  assert.deepEqual(savedLink(ui),{channels:'war'});
});

test('picking Galileo focuses Padua, stepping across years in either direction leaves the camera alone', () => {
  const focused=[];
  const ui=channelUI('channels=person',{focusLocation:node=>focused.push(node)});
  ui.channels.setYear(1605);
  const markers=ui.markers.filter(m=>m.label==='伽利略');
  assert.equal(markers.length,1);
  const [marker]=markers;
  assert.ok(marker.person && marker.featured && marker.estimated && !marker.selected);
  assert.deepEqual(marker.location,[11.877,45.407]);
  assert.ok(!byId.has(marker.id) && !byYear.get(1605).some(n=>n.id===marker.id));
  ui.channels.pick(marker);
  const selected=ui.channels.selected;
  assert.equal(focused[0],selected);
  assert.deepEqual([selected.id,selected.year,selected.place],[marker.id,1605,'帕多瓦']);
  assert.deepEqual(selected.location,marker.location);
  const annual=atlas.ATLAS_PERSON_YEARS.galileo[1605];
  assert.equal(rowOf(ui,'channelDetail').textContent,annual.text);
  assert.ok(!rowOf(ui,'channelMeta').children.some(e=>e.className==='positionNote'));
  assert.deepEqual(ui.markers.filter(m=>m.selected).map(m=>m.id),[marker.id]);
  const link=savedLink(ui);
  assert.deepEqual(link,{channels:'person',node:marker.id,track:'galileo'});
  const restored=channelUI(new URLSearchParams(link),{focusLocation:node=>focused.push(node)});
  restored.channels.setYear(1605);
  restored.channels.restore(false);
  assert.equal(restored.channels.selected.id,marker.id);
  rowOf(restored,'channelStep').children[0].onclick();
  rowOf(ui,'channelStep').children.at(-1).onclick();
  assert.equal(restored.channels.selected,byId.get('galileo-padua-chair'));
  assert.equal(ui.channels.selected,byId.get('galileo-telescope'));
  assert.deepEqual(ui.channels.selected.location,[12.338,45.434]);
  assert.deepEqual(focused.map(n=>n.id),[marker.id]);
  ui.channels.pick(marker);
  assert.equal(ui.channels.selected,byId.get('galileo-telescope'),'an obsolete estimate cannot change the current year');
});

test('biography markers respect life dates and estimates yield to all recorded stops of the same year', () => {
  const ui=channelUI('channels=person');
  assert.equal(atlas.ATLAS_CHANNELS.positionsAt(0).length,0);
  for(const year of [1563,1564,1574,1581,1585,1616,1642,1643]){
    ui.channels.setYear(year);
    const markers=ui.markers.filter(m=>m.label==='伽利略');
    assert.equal(markers.length,year<1564 || year>1642 ? 0 : 1,String(year));
    if(!markers.length)continue;
    ui.channels.pick(markers[0]);
    assert.equal(ui.channels.selected.year,year);
    assert.equal(savedLink(ui).track,'galileo');
    const steps=rowOf(ui,'channelStep').children;
    assert.equal(!!steps[0].disabled,year===1564);
    assert.equal(!!steps.at(-1).disabled,year===1642);
  }
  for(const id of ['galileo','zhang-qian','matteo-ricci']){
    const track=trackById.get(id);
    for(const year of new Set(track.nodes.map(n=>n.year))){
      assert.ok(!positionsAt(year).some(n=>n.tracks.includes(track)),id+' '+year);
      ui.channels.setYear(year);
      for(const n of track.nodes.filter(n=>n.year===year)){
        assert.equal(ui.markers.filter(m=>m.id===n.id && !m.estimated).length,1,n.id);
      }
    }
  }
});

test('campaign periods are inclusive, contiguous, geolocated and sourced without duplicating recorded years', () => {
  const periods=atlas.ATLAS_CAMPAIGN_CONTEXT;
  for(const [id,from,to] of [
    ['hundred-years-war',1337,1453],['thirty-years-war',1618,1648],['napoleonic-wars',1803,1815],
    ['world-war-one',1914,1918],['second-world-war',1939,1945],['chinese-resistance',1931,1945],
    ['korean-war',1950,1953],['vietnam-war',1955,1975],['taiping-rebellion',1851,1864],
    ['imjin-war',1592,1598],['dai-viet-mongol-wars',1258,1288],['goryeo-khitan-wars',993,1019],
    ['taiwan-strait-crises',1954,1979],
  ]){
    assert.ok(periods[id]?.length,id);
    assert.deepEqual([periods[id][0][0],periods[id].at(-1)[1]],[from,to],id);
  }
  for(const [id,rows] of Object.entries(periods)){
    const track=trackById.get(id);
    assert.equal(track?.kind,'war',id);
    const estimates=y=>positionsAt(y).filter(n=>n.tracks.includes(track));
    const first=rows[0][0], last=rows.at(-1)[1];
    assert.ok(first<=track.nodes[0].year && last>=track.nodes.at(-1).year,id);
    assert.equal(estimates(first-1).length+estimates(last+1).length,0,id);
    let start=first;
    for(const row of rows){
      const [from,to,place,lon,lat,area,detail,source,url]=row;
      const label=id+' '+from+'–'+to;
      assert.equal(row.length,9,label);
      assert.equal(from,start,label);
      assert.ok(Number.isInteger(from) && Number.isInteger(to) && from<=to && from*to>0,label);
      assert.ok(from>=atlas.GLOBE_HISTORY.firstYear && to<=atlas.GLOBE_HISTORY.lastYear,label);
      assert.ok(place && detail && source && new URL(url).protocol==='https:',label);
      assert.ok(Number.isFinite(lon) && Number.isFinite(lat) && Math.abs(lon)<=180 && Math.abs(lat)<=90,label);
      assert.ok(atlas.WORLD_NAVIGATION.areas[area] && atlas.WORLD_NAVIGATION.nearArea(area,lon,lat),label);
      for(let y=from;y<=to;y++){
        const points=estimates(y);
        const recorded=track.nodes.some(n=>n.year===y);
        assert.equal(points.length,recorded?0:1,id+' '+y);
        if(recorded)continue;
        const [point]=points;
        assert.ok(point.estimated && point.detail.includes(detail) && !byId.has(point.id),label);
        assert.deepEqual([point.year,point.place,point.location,point.area],
          [y,place,[lon,lat],area],label);
      }
      start=to+1;
    }
  }
});

test('picking a truce explains the interruption and steps to adjacent recorded dates', () => {
  const ui=channelUI('channels=war');
  for(const [id,year,note,prev,next] of [
    ['hundred-years-war',1363,/和约/,'crecy','agincourt'],
    ['hundred-years-war',1400,/休战/,'crecy','agincourt'],
    ['taiwan-strait-crises',1957,/间歇/,1955,1958],
    ['taiwan-strait-crises',1965,/对峙/,1958,1979],
    ['three-feudatories',1675,/不代表/,1674,1676],
  ]){
    for(const [step,destination] of [[0,prev],[-1,next]]){
      ui.channels.setYear(year);
      const marker=ui.markers.find(m=>m.label===trackById.get(id).name);
      assert.ok(marker?.war && marker.estimated,id+' '+year);
      ui.channels.pick(marker);
      assert.match(rowOf(ui,'channelDetail').textContent,note);
      assert.equal(savedLink(ui).track,id);
      const button=rowOf(ui,'channelStep').children.at(step);
      assert.equal(!!button.disabled,destination===null);
      if(destination===null)continue;
      button.onclick();
      const node=ui.channels.selected;
      assert.equal(typeof destination==='number'?node.year:node.id,destination);
      assert.equal(savedLink(ui).track,id);
      assert.ok(!node.estimated);
    }
  }
});

test('old Zhang Qian event links restore the biography and write a canonical person link', () => {
  for(const [query,channels] of [['channels=event','person'],['channels=war,event&track=zhang-qian-mission','person,war']]){
    for(const node of trackById.get('zhang-qian').nodes){
      const ui=channelUI(query+'&node='+node.id);
      ui.channels.setYear(node.year);
      ui.channels.restore();
      assert.equal(ui.channels.selected,node);
      assert.deepEqual(savedLink(ui),{channels,track:'zhang-qian',node:node.id});
      assert.equal(ui.markers.filter(m=>m.id===node.id && m.person && !m.event && m.selected).length,1);
      assert.equal(rowOf(ui,'channelTitle').textContent,node.title);
    }
  }
});

test('current Zhang Qian node links keep the event switch on when the biography was already enabled',()=>{
  const track='zhang-qian',node='zhang-qian-departure';
  for(const params of [{track,node},{channels:'event,person',track,node}]){
    const ui=channelUI(new URLSearchParams(params));
    ui.channels.setYear(-138);
    ui.channels.restore();
    assert.equal(ui.channels.selected.id,node);
    assert.equal(ui.browse('event').hidden,false);
    assert.deepEqual(savedLink(ui),params);
  }
});

test('collective events follow the flood, eruption and uprising across years and distinct same-year stops', () => {
  const ui=channelUI('channels=event');
  for(const [id,scope,years] of [
    ['zhengzhou-yellow-river-breach','huaxia',[1887,1888,1889]],
    ['tambora-eruption','world',[1815,1816,1816]],['india-uprising','world',[1857,1857,1858]],
  ]){
    const track=trackById.get(id);
    assert.deepEqual([track.kind,track.scope,track.nodes.map(n=>n.year)],['event',scope,years]);
    ui.channels.setYear(years[0]);
    const marker=ui.markers.find(m=>m.id===track.nodes[0].id);
    assert.ok(marker?.event && !marker.person && !marker.war && !marker.estimated,id);
    ui.channels.pick(marker);
    for(const [i,node] of track.nodes.entries()){
      assert.equal(ui.channels.selected,node);
      assert.equal(savedLink(ui).track,id);
      assert.ok(ui.markers.some(m=>m.id===node.id && m.selected && m.event && !m.estimated));
      const steps=rowOf(ui,'channelStep');
      if(i+1<years.length)steps.children.at(-1).onclick();
      else assert.ok(steps.children.at(-1).disabled);
    }
  }
});

test('the disaster filter spans both event sections and never filters people or wars',()=>{
  const ui=channelUI();
  ui.channels.setYear(1970);
  ui.openIndex('event','huaxia');
  const button=ui.ids.channelDisasters;
  assert.equal(button.hidden,false);
  assert.equal(button.attributes['aria-pressed'],'false');
  button.onclick();
  for(const scope of ['huaxia','world']){
    const rows=ui.setScope(scope);
    const filtered=tracks.filter(t=>t.disaster && t.scope===scope);
    assert.ok(filtered.length>=10);
    assert.equal(button.attributes['aria-pressed'],'true');
    assert.deepEqual(rows.map(r=>r.children[0].dataset.track),
      filtered.sort((a,b)=>a.nodes[0].year-b.nodes[0].year).map(t=>t.id));
    for(const track of filtered){
      assert.equal(track.kind,'event');
      assert.ok(track.nodes.length>=3,track.id);
      assert.ok(track.disaster.type && track.disaster.aliases.length);
    }
  }
  for(const kind of ['war','person']){
    assert.equal(ui.openIndex(kind,'world').length,tracks.filter(t=>t.kind===kind&&t.scope==='world').length);
    assert.equal(button.hidden,true);
  }
  ui.openIndex('event','world');
  assert.equal(button.attributes['aria-pressed'],'false');
  assert.equal(ui.ids.channelIndexBody.children.length,tracks.filter(t=>t.kind==='event'&&t.scope==='world').length);
});

test('disaster names, aliases and date queries lead to the original map stops',()=>{
  const ui=channelUI();
  ui.channels.setYear(250);
  for(const [q,id] of [['华县地震','huaxian-earthquake'],['九八洪水','china-floods-1998'],['无夏之年','tambora-eruption'],
                        ['自然灾害','tangshan-earthquake'],['自然灾害','pacific-tsunami-1960'],['地磁暴','carrington-storm']]){
    ui.channels.openDirectory(q);
    const rows=ui.ids.channelIndexBody.children;
    assert.ok(rows.some(r=>r.children.some(c=>c.dataset.track===id)),q);
    if(q==='自然灾害')assert.equal(rows.length-1,tracks.filter(t=>t.disaster).length);
  }
  ui.channels.openDirectory('自然灾害 1970');
  const rows=ui.ids.channelIndexBody.children.filter(r=>r.dataset.node);
  const expected=byYear.get(1970).filter(n=>n.tracks.some(t=>t.disaster));
  assert.deepEqual(rows.map(r=>r.dataset.node),expected.map(n=>n.id));
  const stop=trackById.get('bhola-cyclone-1970').nodes[1];
  rows.find(r=>r.dataset.node===stop.id).onclick();
  assert.equal(ui.channels.selected,stop);
  assert.ok(ui.markers.some(m=>m.id===stop.id && m.event && m.selected));
  assert.equal(savedLink(ui).track,'bhola-cyclone-1970');
});

test('opening a node in the directory or on the globe locates it, stepping never recentres the map', () => {
  for(const id of ['zheng-he','hundred-years-war','zhengzhou-yellow-river-breach','tambora-eruption','india-uprising']){
    const {kind,scope,nodes}=trackById.get(id);
    const located=[];
    const ui=channelUI('channels='+kind,{focusLocation:node=>located.push(node.id)});
    ui.channels.setYear(nodes[0].year);
    const row=ui.openIndex(kind,scope).find(e=>e.children.some(c=>c.dataset.track===id));
    row.children.find(e=>e.dataset.track===id).onclick();
    ui.ids.channelIndexBody.children.find(e=>e.dataset.node===nodes[0].id).onclick();
    assert.equal(ui.ids.channelDialog.open,false);
    assert.equal(ui.channels.selected,nodes[0]);
    rowOf(ui,'channelBack').onclick();
    ui.channels.pick(ui.markers.find(m=>m.id===nodes[0].id));
    assert.equal(ui.channels.selected,nodes[0]);
    for(const n of nodes.slice(1)){
      rowOf(ui,'channelStep').children.at(-1).onclick();
      assert.equal(ui.channels.selected,n);
      assert.equal(savedLink(ui).track,id);
      assert.equal(savedLink(ui).node,n.id);
    }
    rowOf(ui,'channelStep').children[0].onclick();
    assert.equal(ui.channels.selected,nodes.at(-2));
    assert.deepEqual(located,[nodes[0].id,nodes[0].id],id);
  }
});

test('a single chronicle still opens directly without node controls', () => {
  const event=atlas.ATLAS_CIVILIZATION_EVENTS.all.find(e=>e.title==='北非留下早期智人化石');
  const node=byChronicle.get(event);
  const ui=channelUI('channels=event');
  ui.channels.setYear(node.year);
  const row=ui.openIndex('event','world').find(r=>r.dataset.node===node.id);
  row.onclick();
  assert.equal(ui.channels.selected,node);
  assert.equal(rowOf(ui,'channelStep'),undefined);
  assert.equal(rowOf(ui,'channelTitle').textContent,node.title);
});

test('a channel filter is isolated, while global search crosses scopes and preserves a single marker',()=>{
  const ui=channelUI();
  ui.channels.setYear(250);
  ui.openIndex('war','world');
  const filter=ui.ids.channelFilter;
  const find=text=>{
    filter.value=text;filter.oninput();
    return ui.ids.channelIndexBody.children;
  };
  assert.equal(ui.ids.channelTitle.textContent,'战争目录');
  assert.equal(ui.ids.channelFilter.attributes['aria-label'],'搜索战争');
  for(const query of ['伽利略','伽利略 1605','故宫文物南迁','自然灾害']){
    assert.equal(find(query).length,1,query);
    assert.equal(ui.ids.channelIndexBody.children[0].textContent,'没有匹配的条目');
  }
  for(const kind of kinds){
    ui.openIndex(kind,'world');
    const results=find('1942').slice(1);
    assert.ok(results.length);
    const expected={war:'战争',person:'人物',event:'事件'}[kind];
    assert.ok(results.every(row=>row.children[0].textContent.startsWith(expected+' · ')));
  }
  ui.ids.channelDialog.close();
  ui.channels.openDirectory('韩信');
  assert.equal(ui.ids.channelTitle.textContent,'全部频道');
  const han=ui.ids.channelIndexBody.children;
  assert.ok(han.some(row=>row.children.some(c=>c.dataset.track==='han-xin')));
  const site=find('二战 中途岛');
  assert.equal(site[1].dataset.node,'second-world-war-visit-1942-2');
  const result=find('第二次世界大战 中途岛').find(row=>row.dataset.node);
  result.onclick();
  assert.equal(ui.channels.selected.year,1942);
  assert.equal(ui.channels.selected.place,'中途岛');
  assert.equal(savedLink(ui).track,'second-world-war');
  assert.equal(ui.markers.filter(m=>m.selected).length,1);
  assert.ok(find('梵高').some(row=>row.children.some(c=>c.dataset.track==='vincent-van-gogh')));
  assert.ok(find('故宫文物南迁').some(row=>row.children.some(c=>c.dataset.track==='palace-south')));
  assert.ok(find('').length>1);
});

test('former single events still resolve after moving into a campaign',()=>{
  const id='event-吴、楚等七国起兵后被汉廷平定';
  const ui=channelUI(new URLSearchParams({channels:'event',node:id,track:id}).toString());
  ui.channels.setYear(-154);ui.channels.restore();
  assert.equal(ui.channels.selected,byId.get(id));
  assert.equal(savedLink(ui).track,'seven-states');
});

test('newly dated campaign stops replace former interludes in the map and navigation',()=>{
  for(const [id,year,prev,next] of [['napoleonic-wars',1803,null,1804],['american-independence',1779,1778,1780]]){
    const t=trackById.get(id);
    const ui=channelUI('channels=war');ui.channels.setYear(year);
    const [marker]=ui.markers.filter(m=>m.label===t.name);
    assert.ok(marker?.war&&!marker.estimated);
    ui.channels.pick(marker);
    const nav=rowOf(ui,'channelStep').children;
    assert.equal(!!nav[0].disabled,prev===null);
    if(prev)assert.ok(nav[0].title.includes(String(prev)));
    nav.at(-1).onclick();
    assert.equal(ui.channels.selected.year,next);
  }
});

test('the annual list and the selected biography follow the same within-year order even across channels',()=>{
  for(const t of tracks){
    for(let i=1;i<t.nodes.length;i++){
      const node=t.nodes[i], prev=t.nodes[i-1];
      if(node.year!==prev.year)continue;
      const year=byYear.get(node.year);
      assert.ok(year.indexOf(prev)<year.indexOf(node),t.id+' '+node.year);
    }
  }
  for(const [id,y] of [['cao-cao',208],['liu-bei',223],['du-fu',744],['chen-sheng',-208]]){
    const t=trackById.get(id),stops=t.nodes.filter(n=>n.year===y);
    const previous=t.nodes[t.nodes.indexOf(stops[0])-1];
    const ui=channelUI('channels=person,war&track='+id+'&node='+previous.id);
    ui.channels.setYear(previous.year);
    ui.channels.restore();
    ui.channels.setYear(y);
    assert.equal(ui.channels.selected,stops[0]);
    assert.equal(savedLink(ui).track,id);
    assert.deepEqual(ui.markers.filter(m=>stops.some(n=>n.id===m.id)).map(m=>m.id),stops.map(n=>n.id));
    for(const next of stops.slice(1)){
      rowOf(ui,'channelStep').children.at(-1).onclick();
      assert.equal(ui.channels.selected,next);
      assert.equal(savedLink(ui).track,id);
    }
  }
});

test('the directory can receive a query during lazy loading and open the chosen exact node',async()=>{
  const focused=[];
  const ui=channelUI('',{focusLocation:node=>focused.push(node.id)},Promise.resolve());
  ui.channels.setYear(196);
  ui.channels.openDirectory('曹操 196年');
  assert.equal(ui.ids.channelDialog.dataset.searching,'true');
  assert.equal(ui.ids.channelIndexBody.children[0].attributes.role,'status');
  await new Promise(setImmediate);
  const choices=ui.ids.channelIndexBody.children.filter(e=>e.dataset.node);
  assert.deepEqual(choices.map(e=>e.dataset.node),trackById.get('cao-cao').nodes.filter(n=>n.year===196).map(n=>n.id));
  choices.at(-1).onclick();
  assert.deepEqual(focused,['cao-cao-xu']);
  assert.equal(ui.channels.selected.id,'cao-cao-xu');
  assert.equal(ui.ids.channelDialog.open,false);
  ui.browse('person').onclick();
  assert.equal(ui.ids.channelFilter.value,'');
  assert.equal(ui.ids.channelDialog.dataset.searching,'false');
});

test('search finds visible annual text, signed dates and interim markers without losing the intended route',()=>{
  const ui=channelUI('channels=event');
  ui.channels.setYear(196);
  for(const [query,id,track] of [
    ['子产 乡校','year-bio-子产--542','bio-子产'],
    ['张骞 公元前138年','zhang-qian-departure','zhang-qian'],
    ['伽利略 1605','position-galileo-1605','galileo'],
    ['百年战争 1400','position-hundred-years-war-1400','hundred-years-war'],
  ]){
    ui.channels.openDirectory(query);
    const rows=ui.ids.channelIndexBody.children.filter(r=>r.dataset.node);
    assert.deepEqual(rows.map(r=>r.dataset.node),[id],query);
    rows[0].onclick();
    assert.equal(ui.channels.selected.id,id);
    assert.equal(savedLink(ui).track,track);
    assert.equal(ui.markers.filter(m=>m.selected).length,1);
  }
});

test('obsolete map picks are ignored and old campaign estimates resolve to the replacement stop',()=>{
  const ui=channelUI('channels=war&node=position-napoleonic-wars-1803&track=napoleonic-wars');
  ui.channels.setYear(1803);
  ui.channels.restore();
  const marker=ui.markers.find(m=>m.selected);
  assert.equal(marker.id,trackById.get('napoleonic-wars').nodes[0].id);
  ui.channels.setYear(1804);
  ui.channels.pick(marker);
  assert.equal(ui.channels.selected,null);
  assert.deepEqual(savedLink(ui),{channels:'war'});
});
