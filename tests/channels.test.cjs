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
const manifest = html.match(/<script id="channelFilms" type="application\/json" data-player="([^"]+)">([\s\S]*?)<\/script>/);
const expectedFilms = {
  galileo:['galileo','伽利略的星空'],
  'zhang-qian':['zhang-qian','张骞两使西域'],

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

function channelUI(search='',offline=false,callbacks={}) {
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
    showPanel(){},updateLink(){},focusLocation(){},...callbacks,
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
  assert.ok(departure[0].person && !departure[0].event);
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

const {positionsAt} = atlas.ATLAS_CHANNELS;
const rowOf = (ui,cls) => ui.ids.channelContent.children.find(e=>e.className===cls);
function savedLink(ui) {
  const params = new URLSearchParams();
  ui.channels.writeParams(params);
  return Object.fromEntries(params);
}

test('picking Galileo on the 1605 globe focuses Padua, restores the estimate and offers the full film', () => {
  const focused=[], played=[];
  const ui=channelUI('channels=person',false,{
    focusLocation:node=>focused.push(node),openExperience:(...args)=>played.push(args),
  });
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
  assert.ok(rowOf(ui,'channelMeta').children.some(e=>e.className==='positionNote'));
  assert.deepEqual(ui.markers.filter(m=>m.selected).map(m=>m.id),[marker.id]);
  ui.detail().onclick();
  assert.deepEqual(played, [['galileo',manifest[1],undefined,'tour']]);

  const link=savedLink(ui);
  assert.deepEqual(link,{channels:'person',node:marker.id,track:'galileo'});
  const restored=channelUI(new URLSearchParams(link));
  restored.channels.setYear(1605);
  restored.channels.restore();
  assert.equal(restored.channels.selected.id,marker.id);
  rowOf(restored,'channelStep').children[0].onclick();
  rowOf(ui,'channelStep').children.at(-1).onclick();
  assert.equal(restored.channels.selected,byId.get('galileo-padua-chair'));
  assert.equal(ui.channels.selected,byId.get('galileo-telescope'));
  assert.deepEqual(ui.channels.selected.location,[12.338,45.434]);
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
        assert.deepEqual([point.year,point.place,point.location,point.area,point.source,point.sourceUrl],
          [y,place,[lon,lat],area,source,url],label);
      }
      start=to+1;
    }
  }
});

test('picking a truce explains the interruption and steps to recorded dates, including a prelude before the first stop', () => {
  const ui=channelUI('channels=war');
  for(const [id,year,note,prev,next] of [
    ['hundred-years-war',1363,/和约/,'crecy','agincourt'],
    ['hundred-years-war',1400,/休战/,'crecy','agincourt'],
    ['taiwan-strait-crises',1957,/间歇/,1955,1958],
    ['taiwan-strait-crises',1965,/对峙/,1958,1979],
    ['napoleonic-wars',1803,/1803/,null,'austerlitz'],
    ['american-independence',1779,/不代表/,1777,1781],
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
      ui.detail().onclick();
      assert.deepEqual(ui.played,[['zhang-qian',manifest[1],node.id]]);
    }
  }
});

test('collective events follow the flood, eruption and uprising across years and distinct same-year stops', () => {
  const ui=channelUI('channels=event');
  for(const [id,scope,years] of [
    ['zhengzhou-yellow-river-breach','huaxia',[1887,1888,1889]],
    ['tambora-eruption','world',[1815,1816]],['india-uprising','world',[1857,1857,1858]],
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

test('ordinary journeys launch the correct route from the catalog and marker, and stay absent offline', () => {
  for(const id of ['zheng-he','hundred-years-war','zhengzhou-yellow-river-breach','tambora-eruption','india-uprising']){
    const {kind,scope,nodes}=trackById.get(id);
    for(const offline of [false,true]){
      const played=[];
      const ui=channelUI('channels='+kind,offline,{openExperience:(...args)=>played.push(args)});
      ui.channels.setYear(nodes[0].year);
      const row=ui.openIndex(kind,scope).find(e=>e.children.some(c=>c.dataset.track===id));
      assert.ok(row,'missing multi-stop directory row for '+id);
      const indexPlay=row.children.find(e=>e.dataset.journey===id);
      assert.equal(!!indexPlay,!offline,id);
      indexPlay?.onclick();
      if(offline)ui.ids.channelDialog.close();
      assert.equal(ui.ids.channelDialog.open,false);
      ui.channels.pick(ui.markers.find(m=>m.id===nodes[0].id));
      const detailPlay=ui.ids.channelContent.children.find(e=>e.dataset.journey===id);
      assert.equal(!!detailPlay,!offline,id);
      detailPlay?.onclick();
      const tour=[null,manifest[1],undefined,'tour',id];
      assert.deepEqual(played,offline?[]:[tour,tour],id);
    }
  }
});

test('a single chronicle still opens directly without a spurious full journey', () => {
  const event=atlas.ATLAS_CIVILIZATION_EVENTS.all.find(e=>e.title==='北非留下早期智人化石');
  const node=byChronicle.get(event);
  const ui=channelUI('channels=event');
  ui.channels.setYear(node.year);
  const row=ui.openIndex('event','world').find(r=>r.dataset.node===node.id);
  row.onclick();
  assert.equal(ui.channels.selected,node);
  assert.equal(rowOf(ui,'channelStep'),undefined);
  assert.ok(!ui.ids.channelContent.children.some(e=>e.dataset.journey || e.dataset.episode));
});
