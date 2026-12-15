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
      getBoundingClientRect(){return {height:230}},setAttribute(k,v){this[k]=v;},closest:element,
      children:[],removeAttribute(k){delete this[k]},prepend(el){this.children.unshift(el)},append(...els){this.children.push(...els)},replaceChildren(){this.children=[]},
      showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},
      querySelector:sel=>element(key+' '+sel),addEventListener(){},focus(){},
    });
    return nodes.get(key);
  }
  const window={ATLAS_CHANNELS:atlas.ATLAS_CHANNELS,ATLAS_JOURNEYS:atlas.ATLAS_JOURNEYS,
    ATLAS_CAMPAIGN_CONTEXT:atlas.ATLAS_CAMPAIGN_CONTEXT,ATLAS_ONLINE:online};
  runInNewContext(read('chronology.js'),{window});
  const document={getElementById:element,createElement:tag=>element(Symbol.for(tag).toString()+nodes.size),addEventListener(){},hidden:false};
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
      setTravelLabel(){}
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
  const selectYear=y=>{year=y;trip.syncYear(y);run();};
  return {window,trip,years,stations,run,timeline,element,selectYear};
}

test('every multi-stop channel advances the home calendar without skipping years or same-year stops',()=>{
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

test('annual picker jumps, pauses, restores older bookmarks and follows manual years',()=>{
  const h=harness(),panel=h.element('tripPanel'),entries=h.element('tripEntries');
  assert.ok(h.trip.open('galileo',{chapter:'venice'}));
  h.run();
  assert.equal(h.years.at(-1),1609);
  assert.match(h.element('tripTitle').textContent,/威尼斯/);
  const params=new URLSearchParams();
  h.trip.write(params);
  assert.equal(params.get('stop'),'7');
  h.element('tripList').onclick();
  assert.equal(h.element('tripDialog').open,true);
  assert.equal(entries.children.filter(el=>el.dataset.year==='1609').length,3);
  assert.equal(entries.children.filter(el=>el.dataset.year==='1610').length,4);
  assert.equal(entries.children.filter(el=>el['aria-current']==='step').length,1);
  const goto=y=>entries.children.find(el=>el.dataset.year===String(y)).onclick();
  goto(1605);h.run();
  assert.equal(h.element('tripDialog').open,false);
  assert.equal(panel.dataset.state,'stopped');
  assert.equal(h.years.at(-1),1605);
  assert.match(h.element('tripMeta').textContent,/帕多瓦/);
  h.trip.write(params);
  assert.equal(params.has('stop'),false);
  assert.equal(params.get('journey'),'galileo');
  h.selectYear(1610);
  assert.equal(panel.dataset.year,'1610');
  assert.equal(panel.dataset.state,'stopped');
  const first=h.element('tripTitle').textContent;
  h.element('tripNext').onclick();h.run();
  const second=h.element('tripTitle').textContent;
  assert.notEqual(first,second);
  h.selectYear(1610);
  assert.equal(h.element('tripTitle').textContent,second);
  h.element('tripPrev').onclick();h.run();
  assert.equal(h.element('tripTitle').textContent,first);
  h.selectYear(1643);
  assert.equal(h.trip.active,false);
  h.trip.open('galileo',{year:1605});h.run();
  assert.equal(panel.dataset.year,'1605');
  h.element('tripGuide').onclick();
  entries.children[0].onclick();h.run(2);
  assert.equal(panel.dataset.state,'playing');
  assert.equal(panel.dataset.year,'1564');
});

test('BCE and CE advance with no year zero and preserve the person when moving back',()=>{
  const h=harness();
  h.trip.open('octavian-augustus',{year:-1});h.run();
  h.element('tripNext').onclick();h.run();
  assert.equal(h.years.at(-1),1);
  h.element('tripPrev').onclick();h.run();
  assert.equal(h.years.at(-1),-1);
  assert.ok(h.trip.annual);
  assert.ok(!h.years.includes(0));
});

test('expanded routes restore pre-expansion ordinals and save stable node IDs',()=>{
  const h=harness(),params=new URLSearchParams();
  h.trip.open('cao-cao',{year:196,stop:'1'});h.run();
  assert.match(h.element('tripTitle').textContent,/屯田/);
  h.trip.write(params);
  assert.equal(params.get('journeyNode'),'cao-cao-xu');
  h.trip.open('cao-cao',{year:208,stop:'4'});h.run();
  assert.match(h.element('tripTitle').textContent,/赤壁/);
  h.trip.open('second-world-war',{year:1943,stop:'5'});h.run();
  assert.match(h.element('tripMeta').textContent,/斯大林格勒/);
  h.trip.write(params);
  assert.equal(params.get('journeyNode'),'stalingrad');
  assert.equal(params.has('stop'),false);
  h.trip.open('second-world-war',{node:'tokyo-surrender'});h.run();
  assert.match(h.element('tripMeta').textContent,/东京湾/);
  h.trip.stop();h.trip.write(params);
  assert.equal(params.has('journeyNode'),false);
  h.trip.open('london-fire');h.run();
  assert.equal(h.window.atlasTripData.projectFor('london-fire').maxZoom,60);
});
