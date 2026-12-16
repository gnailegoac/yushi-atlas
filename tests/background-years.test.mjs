import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate as settle } from 'node:timers/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const loader=readFileSync(new URL('../dist/globe/online-loader.js',import.meta.url),'utf8');
const manifest={
  app:'app.js', channels:'channels.js', modernPlaces:'places.js',warmup:'warmup.js',
  ranges:[
    [-1999,-1,['ancient.js']], [1,249,['early.js']], [250,399,['default.js']],
    [400,1644,['middle.js']], [1645,1990,['modern.js','shared.js']],
    [1991,1999,['late.js','shared.js']], [2000,2000,['last.js','shared.js']]
  ]
};
const plan=[
  ['late.js',[]],['shared.js',[]],['places.js',[]],
  ['early-pack.js',['ancient.js','early.js','default.js']],
  ['other-pack.js',['middle.js','modern.js','last.js']]
];

// Drive the normal bootstrap without network or wall-clock delays. Finishing a
// script is explicit so tests can switch tabs or select a year during a request.
function page({schedulePlan=plan,physical}={}){
  const window=new EventTarget(), document=new EventTarget(), connection=new EventTarget();
  const timers=new Map(), scripts=[], hints=[], preloads=new Map(), elements=new Map();
  let now=0,serial=0;
  function schedule(fn,delay=0){
    const id=++serial;
    timers.set(id,{fn,due:now+delay});
    return id;
  }
  async function advance(ms){
    const end=now+ms;
    for(let i=0;i<1000;i++){
      const next=[...timers.entries()].sort((a,b)=>a[1].due-b[1].due)[0];
      if(!next || next[1].due>end){now=end;return;}
      const [id,{fn,due}]=next;
      timers.delete(id);now=due;fn();await settle();
    }
    assert.fail('Scheduler kept polling without yielding');
  }
  function node(){
    return Object.assign(new EventTarget(),{dataset:{},style:{},remove(){},setAttribute(){}});
  }
  Object.assign(document,{
    hidden:false,visibilityState:'visible',createElement:node,querySelectorAll:()=>[],
    getElementById(id){
      if(!elements.has(id))elements.set(id,node());
      return elements.get(id);
    },
    head:{append(el){
      if(el.src) scripts.push({name:el.src.split('/').at(-1).split('?')[0],el,done:false});
      else {
        const name=el.href.split('/').at(-1);
        hints.push(name);
        preloads.set(name,el);
      }
    }}
  });
  const view={ready:true,textureQuality:'preview',textureError:''};
  let signalTerrainSettled,showGlobe;
  Object.assign(window,{
    navigator:{connection,onLine:true},ATLAS_ASSETS:{...manifest,physical},
    WORLD_NAVIGATION:{areas:{world:{camera:[0,0,1]}}},
    requestIdleCallback:fn=>schedule(()=>fn({didTimeout:false,timeRemaining:()=>50})),
    cancelIdleCallback:id=>timers.delete(id),
    createAtlasGlobe:options=>{
      signalTerrainSettled=options.onTerrainSettled;
      showGlobe=()=>options.onMove(view);
      return {startTextureUpgrades(){},getView:()=>view,updatePhysical(data){view.physical=data;}};
    }
  });
  const requestAnimationFrame=fn=>schedule(()=>fn(now),16);
  const performance={now:()=>now};
  const sandbox={window,document,navigator:window.navigator,location:{search:''},URLSearchParams,AbortController,
    setTimeout:schedule,clearTimeout:id=>timers.delete(id),requestAnimationFrame,performance,
    Date:class extends Date {static now(){return now;}},
    addEventListener:window.addEventListener.bind(window),
    removeEventListener:window.removeEventListener.bind(window)
  };
  Object.assign(window,sandbox);
  runInNewContext(loader,sandbox);
  const atlas=window.ATLAS_ONLINE;
  atlas.startInterface=()=>{};
  const pending=()=>scripts.filter(entry=>!entry.done);
  async function finish(entry,success=true){
    assert.ok(entry && !entry.done,'expected a pending script');
    entry.done=true;
    if(success){
      if(entry.name===manifest.warmup){
        const warmup=readFileSync(new URL('../dist/globe/year-warmup.js',import.meta.url),'utf8');
        runInNewContext(warmup+'\nwindow.startAtlasYearWarmup('+JSON.stringify(schedulePlan)+');',sandbox);
      }
      entry.el.onload();
    }else entry.el.onerror();
    await settle();
  }
  async function start(){
    atlas.start();
    await finish(pending().find(r=>r.name===manifest.app));
    await finish(pending().find(r=>r.name==='default.js'));
    assert.ok(atlas.hasYear(250));
  }
  function terrainSettled(failed=false){
    if(failed)view.textureError='upgrade';else view.textureQuality='full';
    signalTerrainSettled();
  }
  return {atlas,document,window,connection,hints,scripts,pending,advance,finish,start,terrainSettled,preloads,
    paint:()=>showGlobe()};
}

test('startup counts actual resources once and never advances on a failed download',async()=>{
  const p=page(), value=()=>p.document.getElementById('loadPercent').textContent;
  p.atlas.start();
  assert.equal(value(),'0%');
  p.paint();p.paint();
  assert.equal(value(),'25%');
  p.preloads.get('app.js').onload();
  assert.equal(value(),'50%');
  await p.finish(p.pending()[0]);
  assert.equal(value(),'50%');
  for(let i=0;i<2;i++)await p.finish(p.pending()[0],false);
  assert.equal(value(),'50%');
  const retry=p.document.getElementById('retryLoad');
  assert.equal(retry.hidden,false);
  retry.onclick();
  await settle();
  await p.finish(p.pending()[0]);
  // Only the running interface can announce completion.
  assert.equal(value(),'75%');
  assert.ok(p.atlas.hasYear(250));
});

test('shared rows missing after a failed batch cannot mark a dependent year ready',async()=>{
  const schedulePlan=[
    ['base-pack.js',['ancient.js']],
    ['later-pack.js',['early.js','middle.js'],['base-pack.js']],
  ];
  const p=page({schedulePlan});
  await p.start();p.terrainSettled();
  for (const [file,success] of [[manifest.warmup,true],['base-pack.js',false],['later-pack.js',true]]) {
    await p.advance(10000);
    const pending=p.pending();
    assert.equal(pending.length,1);assert.equal(pending[0].name,file);
    await p.finish(pending[0],success);
  }
  assert.ok(!p.atlas.hasYear(1) && !p.atlas.hasYear(400));
  const requested=p.atlas.loadYear(1);
  assert.equal(p.pending()[0].name,'early.js');
  await p.finish(p.pending()[0]);await requested;
  assert.ok(p.atlas.hasYear(1) && !p.atlas.hasYear(400));
  await p.advance(30000);
  assert.equal(p.pending()[0].name,'base-pack.js');
  await p.finish(p.pending()[0]);
  await p.advance(30000);
  assert.ok(p.atlas.hasYear(-1) && p.atlas.hasYear(400));
  assert.equal(p.scripts.filter(r=>r.name==='later-pack.js').length,1);
});

test('physical layers start after the map is interactive and survive an interrupted request',async()=>{
  const p=page({physical:'physical.js'});
  let retry;
  p.document.getElementById('layers').append=el=>{retry=el;};
  await p.start();
  assert.deepEqual(p.pending(),[]);
  assert.equal(p.atlas.hasYear(0),false);
  assert.equal(p.atlas.hasYear(-1700001),false);
  assert.equal(p.atlas.hasYear(2001),false);
  await p.advance(35);
  for(let i=0;i<2;i++){
    assert.equal(p.pending()[0].name,'physical.js');
    await p.finish(p.pending()[0],false);
  }
  assert.equal(p.atlas.globe.getView().physical,undefined);
  assert.equal(p.atlas.hasYear(250),true);
  assert.equal(retry.disabled,false);
  retry.onclick();
  p.window.GLOBE_RIVERS={features:[]};p.window.GLOBE_LAKES={features:[]};p.window.GLOBE_TERRAIN=[];
  await p.finish(p.pending()[0]);
  const loaded=p.atlas.globe.getView().physical;
  assert.equal(loaded.rivers,p.window.GLOBE_RIVERS);
  assert.equal(loaded.lakes,p.window.GLOBE_LAKES);
  assert.equal(loaded.terrainLabels,p.window.GLOBE_TERRAIN);
});

test('opening the map starts only the selected year; idle browsing eventually prepares every year', async()=>{
  const p=page();
  assert.deepEqual(p.hints,['app.js','default.js']);
  await p.advance(60000);
  assert.deepEqual(p.scripts,[]);
  await p.start();
  await p.advance(60000);
  assert.deepEqual(p.scripts.map(r=>r.name),['app.js','default.js']);
  p.terrainSettled();
  const years=manifest.ranges.map(([from])=>from);
  for(let n=0;n<20 && !years.every(y=>p.atlas.hasYear(y));n++){
    await p.advance(30000);
    const requests=p.pending();
    assert.equal(requests.length,1,'trickle in a single background request');
    assert.equal(requests[0].el.fetchPriority,'low');
    if(requests[0].name.endsWith('-pack.js'))assert.ok(p.atlas.hasYear(1991));
    await p.finish(requests[0]);
  }
  assert.ok(years.every(y=>p.atlas.hasYear(y)));
  assert.ok(!p.scripts.some(r=>r.name===manifest.channels),'channel requests belong to the interface, not the year warmup');
  assert.equal(new Set(p.scripts.map(r=>r.name)).size,p.scripts.length);
  const count=p.scripts.length;
  await p.atlas.loadYear(1991);
  await p.advance(60000);
  assert.equal(p.scripts.length,count,'jumping to 1991 after warmup needs no transfer');
});

test('speculation pauses while hidden, offline, or in data saver and resumes when permitted', async()=>{
  const p=page();
  delete p.window.requestIdleCallback;
  function visible(yes){
    p.document.hidden=!yes;
    p.document.visibilityState=yes?'visible':'hidden';
    p.document.dispatchEvent(new Event('visibilitychange'));
  }
  function connected(yes){
    p.window.navigator.onLine=yes;
    p.window.dispatchEvent(new Event(yes?'online':'offline'));
  }
  visible(false);
  await p.start();
  p.terrainSettled(true);
  await p.advance(60000);
  assert.deepEqual(p.pending(),[]);
  connected(false);visible(true);
  await p.advance(60000);
  assert.deepEqual(p.pending(),[]);
  p.connection.saveData=true;
  connected(true);
  await p.advance(60000);
  assert.deepEqual(p.pending(),[]);
  const foreground=p.atlas.loadYear(400);
  await p.finish(p.pending().find(r=>r.name==='middle.js'));
  await foreground;
  assert.ok(p.atlas.hasYear(400),'data saver still permits a user-selected year');
  p.connection.saveData=false;
  p.connection.dispatchEvent(new Event('change'));
  await p.advance(60000);
  assert.equal(p.pending().length,1);

  // Let an already-issued transfer finish in a background tab. No new one
  // should follow until the user comes back.
  visible(false);
  await p.finish(p.pending()[0]);
  await p.advance(60000);
  assert.deepEqual(p.pending(),[]);
  visible(true);
  await p.advance(60000);
  assert.equal(p.pending().length,1);
});

test('foreground requests overtake unrelated work and recover when a promoted pack fails', async()=>{
  const p=page();
  await p.start();p.terrainSettled();
  let pack;
  for(let n=0;n<=plan.length;n++){
    await p.advance(30000);
    const next=p.pending()[0];
    assert.ok(next);
    if(next.name==='early-pack.js'){pack=next;break;}
    await p.finish(next);
  }
  assert.ok(pack);
  const other=p.atlas.loadYear(2000);
  assert.ok(p.pending().some(r=>r.name==='last.js'),'an unrelated year starts immediately');
  const requested=p.atlas.loadYear(1);
  assert.equal(pack.el.fetchPriority,'auto');
  assert.ok(!p.pending().some(r=>r.name==='early.js'),'reuse the in-flight group');
  await p.finish(pack,false);
  const original=p.pending().find(r=>r.name==='early.js');
  assert.ok(original,'failed prefetch falls back to the requested original');
  await p.advance(60000);
  assert.deepEqual(p.pending().map(r=>r.name).sort(),['early.js','last.js'],
    'only foreground transfers should run while the selected year is missing');
  await p.finish(original);
  await p.finish(p.pending().find(r=>r.name==='last.js'));
  await Promise.all([other,requested]);
  assert.ok(p.atlas.hasYear(2000) && p.atlas.hasYear(1));
  assert.ok(!p.atlas.hasYear(-1999),'the failed package must not mark its other years ready');
  await p.advance(60000);
  const remaining=p.pending();
  assert.deepEqual(remaining.map(r=>r.name),['other-pack.js'],'a failure does not block independent years');
  await p.finish(remaining[0]);
  assert.ok(p.atlas.hasYear(400));
  await p.advance(60000);
  const retry=p.pending();
  assert.deepEqual(retry.map(r=>r.name),['early-pack.js']);
  await p.finish(retry[0]);
  assert.ok(p.atlas.hasYear(-1999));
});

test('dragging the globe defers background work and a failed plan can recover', async()=>{
  const p=page();
  await p.start();p.terrainSettled();
  for(let i=0;i<25;i++){
    p.document.dispatchEvent(Object.assign(new Event('pointermove'),{buttons:1}));
    await p.advance(200);
  }
  assert.deepEqual(p.pending(),[]);
  await p.advance(30000);
  const planRequest=p.pending()[0];
  assert.equal(planRequest?.name,manifest.warmup);
  await p.finish(planRequest,false);
  await p.advance(200);
  assert.deepEqual(p.pending(),[],'a failing optional download does not immediately run again');
  await p.advance(60000);
  const retry=p.pending()[0];
  assert.equal(retry?.name,manifest.warmup);
  await p.finish(retry);
  await p.advance(30000);
  assert.equal(p.pending().length,1);
  assert.notEqual(p.pending()[0].name,manifest.warmup);
});
