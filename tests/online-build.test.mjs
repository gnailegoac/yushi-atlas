import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { compileFunction, runInNewContext } from 'node:vm';
import { gzipSync } from 'node:zlib';
import { buildOnline } from '../tools/build-online.mjs';
import { measurePayload } from '../tools/measure-payload.mjs';
import stateTools from '../tools/atlas-year-states.cjs';

test('cold links request channel data only for enabled channels or after first use', async t=>{
  const dir=mkdtempSync(path.join(tmpdir(),'yushi-online-test-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  buildOnline(dir);
  const html=readFileSync(path.join(dir,'index.html'),'utf8');
  const cinema=readFileSync(path.join(dir,'experiences','index.html'),'utf8');
  assert.match(cinema,/reels\/theatre\.js\?v=[a-f0-9]+/);
  assert.equal((cinema.match(/\.mp3\?v=[a-f0-9]{12}/g)||[]).length,8);
  assert.equal((cinema.match(/-foley\.mp3\?v=[a-f0-9]{12}/g)||[]).length,2);
  assert.equal((cinema.match(/\.mp4\?v=[a-f0-9]{12}/g)||[]).length,4);
  assert.match(cinema,/reels\/stage\.js\?v=[a-f0-9]{12}/);
  assert.doesNotMatch(cinema,/actors\.js|journeys\.js|createFilmFinish|setupJourney|three\.min\.js/);
  const player=readFileSync(path.join(dir,'experiences','interactive.html'),'utf8');
  assert.equal((player.match(/\.mp3\?v=[a-f0-9]{12}/g)||[]).length,6);
  assert.doesNotMatch(html,/\.mp3|ATLAS_AUDIO/);
  assert.match(player,/src="\.\/score\.js\?v=[a-f0-9]+"/);
  assert.match(player,/href="\.\/style\.css\?v=[a-f0-9]+"/);
  const sets=JSON.parse(player.match(/const sets=(\{[^\n]+\});/)[1]);
  assert.deepEqual(Object.keys(sets).sort(),['chibi','galileo','zhang-qian']);
  assert.doesNotMatch(player,/<script defer src="\.\/(?:actors|world|planets|ships|player)\.js/);
  for(const [id,set] of Object.entries(sets)){
    assert.match(set,/^\.\/[a-z-]+-[a-f0-9]{16}\.js$/);
    const js=readFileSync(path.join(dir,'experiences',set),'utf8');
    assert.ok(gzipSync(js).length<95_000,id+' set size');
    assert.ok(js.includes('window.setupJourney=') && js.includes('window.createFilmFinish='));
    assert.equal(js.includes('window.createRiverJourney='),id==='chibi');
    assert.equal(js.includes('window.createSilkJourney='),id==='zhang-qian');
    assert.equal(js.includes('window.createStarJourney='),id==='galileo');
    compileFunction(js);
  }
  const readAsset=name=>readFileSync(path.join(dir,'boot',name));
  const payload=measurePayload(dir);
  assert.throws(()=>measurePayload(dir,[0]),/Unsupported year/);
  assert.match(html,/id="terrainPreview"[^>]+src="data:image\/webp;base64,/);
  assert.match(html,/window\.createAtlasGlobe=createAtlasGlobe/);
  assert.match(html,/id="channelFilms"[^>]*data-player="\.\/experiences\/index\.html"/);
  assert.doesNotMatch(html,/id="episodeList"|<button\b[^>]*data-episode=/);
  assert.match(html,/data-channel="event"/);
  assert.doesNotMatch(html,/(?:src=|href=|url\()["']?[^"'()\s]*experiences\/|window\.atlasEpisodes/);
  const head=html.match(/<script>(window\.ATLAS_ASSETS=[\s\S]*?)<\/script>/)[1];
  function open(search) {
    const requests=[], scripts=[], timers=new Map(), idle=[];
    const window={navigator:{connection:{}},requestIdleCallback:fn=>idle.push(fn)};
    let serial=0;
    runInNewContext(head,{window,URLSearchParams,location:{search},
      setTimeout:fn=>{timers.set(++serial,fn);return serial;},clearTimeout:id=>timers.delete(id),document:{
      createElement:()=>({remove(){}}),head:{append(el){
        assert.match(el.src || el.href,/^\.\/boot\/[^/]+\.js(?:\?.*)?$/);
        if(el.src) scripts.push(el);
        else requests.push(el.href.slice('./boot/'.length));
      }},
    }});
    function idleTime(){
      const due=[...timers.values()];timers.clear();
      due.forEach(fn=>fn());idle.splice(0).forEach(fn=>fn());
    }
    return {window,requests,scripts,idleTime};
  }
  for (const year of [-1700000,-104,250,1644]) {
    const {window,requests}=open('?year='+year);
    const manifest=window.ATLAS_ASSETS;
    const files=manifest.ranges.find(([from,to])=>from<=year && year<=to)?.[2]||[];
    assert.deepEqual(requests,[manifest.app,...files]);
    assert.equal(window.ATLAS_ONLINE.hasYear(year),year===-1700000);
    assert.ok(!Object.hasOwn(manifest, 'elevation'));
    assert.ok(!readAsset(manifest.app).includes('window.globeElevation'));
    assert.ok(!readAsset(manifest.app).includes('window.ATLAS_PERSON_TRACKS ='));
    assert.ok(!readAsset(manifest.app).includes('readHydroLine'));
    assert.ok(!requests.includes(manifest.physical));
    // A return to multi-megabyte first opens is a regression even if the
    // annual lookups and static-site build still pass their functional tests.
    const bytes=gzipSync(html).length+requests.reduce((n,file)=>n+gzipSync(readAsset(file)).length,0);
    assert.equal(payload.startup.find(row=>row.year===year).gzipBytes,bytes);
    assert.ok(bytes<500*1024,year+' requires '+bytes+' gzip bytes before a territory can be selected');
  }
  for (const year of [1645,1949,1999,2000]) {
    const {window,requests}=open('?year='+year);
    const {app,ranges,modernPlaces}=window.ATLAS_ASSETS;
    const files=ranges.find(([from,to])=>from<=year && year<=to)[2];
    assert.equal(window.ATLAS_ONLINE.year,year);
    assert.deepEqual(requests,[app,...files,modernPlaces]);
    assert.equal(new Set(requests).size,requests.length);
    const bytes=gzipSync(html).length+requests.reduce((n,file)=>n+gzipSync(readAsset(file)).length,0);
    assert.ok(bytes<620*1024,year+' requires '+bytes+' gzip bytes before a territory can be selected');
  }
  // Exercise the actual production bundle. A search for a different century
  // must be translated without loading its map, then land on the same site.
  const raw=stateTools.loadAtlas();
  const run=(scope,file)=>compileFunction(readAsset(file).toString(),['window'],{filename:file})(scope);
  {
    // A user can compare arbitrary dates in any order. All 356 year-end
    // lookups must include the same editorial and archival terms as offline.
    const {window:scope}=open('?year=1991');
    const assets=scope.ATLAS_ASSETS;
    run(scope,assets.app);run(scope,assets.modernPlaces);
    assert.ok(!scope.MODERN_FACTS_DATA.officeHistory);
    const loaded=new Set();
    for(let y=2000;y>=1645;y--){
      const [, , files]=assets.ranges.find(([from,to])=>from<=y && y<=to);
      for(const file of files)if(!loaded.has(file)){run(scope,file);loaded.add(file);}
      for(const region of scope.modernRegionsAt(y)) {
        assert.deepEqual(scope.modernOfficeFactsAt(region,y),raw.modernOfficeFactsAt(region,y),
          'modern office '+y+' '+region.name);
      }
    }
  }
  for (const [initial,target,name,owner] of [[1991,250,'泰西封','萨珊王朝'],[250,1991,'渥太华','加拿大']]){
    const {window:scope,requests}=open('?year='+initial);
    for (const file of requests) run(scope,file);
    const assets=scope.ATLAS_ASSETS;
    if (target>=1645) run(scope,assets.modernPlaces);
    const seat=scope.worldPlacesAt(target).find(p=>p.name===name);
    assert.equal(seat.capitalOf,owner);
    const files=assets.ranges.find(([from,to])=>from<=target && target<=to)[2];
    for (const file of [...files].reverse()) run(scope,file);
    const frame=scope.GLOBE_HISTORY.atYear(target);
    assert.ok(frame.places.some(p=>p.name===name && p.lon===seat.lon && p.lat===seat.lat));
    const reference=raw.GLOBE_HISTORY.atYear(target);
    assert.deepEqual(frame.places,reference.places);
    for(const [i,region] of frame.regions.entries()) {
      assert.deepEqual(scope.polityInfoAt(frame,region),raw.polityInfoAt(reference,reference.regions[i]));
    }
  }
  const invalid=open('?year=2001'), normal=open('?year=250');
  assert.equal(invalid.window.ATLAS_ONLINE.year,250);
  assert.deepEqual(invalid.requests,normal.requests);
  for (const file of [normal.window.ATLAS_ASSETS.app,normal.window.ATLAS_ASSETS.channels]) {
    const source=readAsset(file);
    assert.ok(!source.includes('window.atlasEpisodes') && !source.includes('./experiences/'),file);
  }
  for (const [year,kinds] of [[208,'war'],[250,'person'],[-138,'event'],[209,'war,person'],[250,'war,person,event'],[250,'other']]) {
    const base=open('?year='+year).requests;
    const {window,requests,scripts}=open('?year='+year+'&channels='+kinds);
    assert.deepEqual(requests,kinds==='other' ? base : [...base,window.ATLAS_ASSETS.channels]);
    assert.equal(scripts.length,0);
  }
  const {window,scripts}=open('');
  const load=window.ATLAS_ONLINE.loadChannels;
  const request=load();
  assert.equal(load(),request);
  assert.equal(scripts.length,1);
  assert.equal(scripts[0].src,'./boot/'+window.ATLAS_ASSETS.channels);
  scripts[0].onerror(); await Promise.resolve();
  assert.match(scripts[1].src,/\?retry=/);
  scripts[1].onerror(); await assert.rejects(request);
  const retry=load(); scripts[2].onload(); await retry;
  assert.equal(load(),retry);

  // Prefetch a single nearby boundary in the direction of travel. A later
  // foreground selection must reuse both the script and its retry handling.
  const adjacent=open('?year=249'), atlas=adjacent.window.ATLAS_ONLINE;
  const current=atlas.loadYear(249);
  adjacent.scripts.forEach(s=>s.onload());
  await current;
  const initial=adjacent.scripts.length;
  atlas.warmAdjacent(245,1);adjacent.idleTime();
  adjacent.window.navigator.connection.saveData=true;
  atlas.warmAdjacent(249,1);adjacent.idleTime();
  adjacent.window.navigator.connection.saveData=false;
  atlas.warmAdjacent(249,1);atlas.warmAdjacent(245,-1);adjacent.idleTime();
  assert.equal(adjacent.scripts.length,initial);
  atlas.warmAdjacent(249,1);adjacent.idleTime();
  const warm=adjacent.scripts.slice(initial);
  assert.ok(warm.length && warm.every(script=>script.fetchPriority==='low'));
  const next=atlas.loadYear(250);
  assert.equal(adjacent.scripts.length,initial+warm.length);
  assert.ok(warm.every(script=>script.fetchPriority==='auto'));
  warm[0].onerror();
  for (const script of warm.slice(1)) script.onload();
  await Promise.resolve();
  assert.match(adjacent.scripts.at(-1).src,/\?retry=/);
  adjacent.scripts.at(-1).onload();
  await next;
  assert.ok(atlas.hasYear(249) && atlas.hasYear(250));
});
