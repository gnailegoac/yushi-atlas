import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {loadAtlas} from '../tools/atlas-year-states.cjs';

const atlas=loadAtlas();
const read=file=>readFileSync(new URL('../dist/globe/'+file,import.meta.url),'utf8');
const source=read('trip.js');

function harness(online) {
  const nodes=new Map(),tasks=new Map(),years=[],stations=[];
  let time=0,id=0,year=250;
  function element(key){
    if(!nodes.has(key))nodes.set(key,{
      dataset:{},classList:{add(){},remove(){},toggle(){}},style:{setProperty(){}},
      getBoundingClientRect(){return {height:230}},setAttribute(){},closest:element,
      querySelector:sel=>element(key+' '+sel),addEventListener(){},focus(){},
    });
    return nodes.get(key);
  }
  const window={ATLAS_CHANNELS:atlas.ATLAS_CHANNELS,ATLAS_JOURNEYS:atlas.ATLAS_JOURNEYS,
    ATLAS_CAMPAIGN_CONTEXT:atlas.ATLAS_CAMPAIGN_CONTEXT,ATLAS_ONLINE:online};
  runInNewContext(read('chronology.js'),{window});
  const document={getElementById:element,addEventListener(){},hidden:false};
  runInNewContext(source,{window,document,URL,matchMedia:()=>({matches:false}),
    requestAnimationFrame:callback=>{tasks.set(++id,callback);return id},
    cancelAnimationFrame:handle=>tasks.delete(handle),
    ResizeObserver:class{observe(){}}
  });
  const timeline={pause(){},followTrip(action){this.toggle=action}};
  const trip=window.createAtlasTrip({
    current:()=>year,commit(y){year=y;years.push(y)},
    enter(){},leave(){},save(){},focus(){},timeline,
    globe:{
      project(x,y){return {x,y,z:1,visible:true}},
      setTripDetail(){},setTravelLabel(){}
    }
  });
  function run(limit=8000){
    for(let n=0;tasks.size&&n<limit;n++){
      const queue=Array.from(tasks.values());tasks.clear();time+=100;
      queue.forEach(fn=>fn(time));
      const panel=element('tripPanel').dataset;
      if(panel.state!=='moving'&&panel.state!=='paused'&&stations.at(-1)!==panel.stop)stations.push(panel.stop);
    }
    return tasks.size;
  }
  return {window,trip,years,stations,run,timeline,element};
}

test('every multi-stop channel advances the home calendar without skipping years or automatically entering a scene',()=>{
  const h=harness();
  for(const t of atlas.ATLAS_CHANNELS.tracks.filter(t=>t.nodes.length>1)){
    const key=t.id,project=h.window.atlasTripData.projectFor(key);
    h.stations.length=h.years.length=0;
    assert.ok(h.trip.open(key,{mode:'tour'}),key);
    assert.equal(h.run(),0,key);
    assert.deepEqual(h.stations,Array.from(project.steps,(_,i)=>String(i+1)),key);
    const first=project.steps[0].year,last=project.steps.at(-1).year,expected=[];
    for(let y=first;y<=last;y++)if(y)expected.push(y);
    if(h.years[0]!==first)expected.shift(); // The first frame may already be on this year.
    assert.deepEqual(h.years,expected,key);
    assert.equal(h.element('tripPanel').dataset.state,'stopped',key);
    assert.equal(h.element('tripMarker').hidden,false,key);
    h.trip.stop();
    assert.equal(h.element('tripMarker').hidden,true);
    assert.equal(h.timeline.toggle,null);
  }
});

test('closing a trip during a pending download cannot change the date of its replacement',async()=>{
  let complete;
  const h=harness({hasYear:y=>y!==1564,loadYear:()=>new Promise(resolve=>{complete=resolve})});
  h.trip.open('galileo',{mode:'tour'});h.run();
  assert.deepEqual(h.years,[]);
  h.trip.stop();
  h.trip.open('zhang-qian',{node:'zhang-qian-departure'});h.run();
  complete();await Promise.resolve();h.run();
  assert.deepEqual(h.years,[-138]);
  assert.equal(h.element('tripPanel').dataset.stop,'2');
});

test('a failed year retries in place, and a pause during a transfer survives completion',async()=>{
  let loaded=false,fail,finish;
  const h=harness({hasYear:()=>loaded,loadYear:()=>new Promise((ok,bad)=>{finish=ok;fail=bad})});
  h.trip.open('galileo',{mode:'tour'});h.run();
  fail(Error('offline'));await Promise.resolve();
  assert.equal(h.element('tripPanel').dataset.state,'failed');
  h.timeline.toggle();h.run();h.trip.pause();loaded=true;finish();await Promise.resolve();h.run();
  assert.deepEqual(h.years,[]);
  h.timeline.toggle();h.run(14);
  assert.deepEqual(h.years,[1564]);
  h.trip.stop();
});
