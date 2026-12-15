'use strict';
const {readFileSync, readdirSync} = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const {runInNewContext} = require('node:vm');
const root = path.resolve(__dirname,'../dist');
const script=readFileSync(path.join(root,'globe/relief.js'),'utf8');

test('the two global grids cover the same 360 by 180 degrees, including both poles',()=>{
  for(const [level,cols] of [[1,24],[2,72]]){
    const dir=path.join(root,'assets/geo/relief',String(level));
    const files=new Set(readdirSync(dir));
    assert.equal(files.size,cols*cols/2);
    for(let y=0;y<cols/2;y++)for(let x=0;x<cols;x++){
      const file=x+'-'+y+'.webp';
      assert.ok(files.has(file),file);
      const data=readFileSync(path.join(dir,file));
      assert.equal(data.toString('ascii',8,16),'WEBPVP8 ',file);
      assert.equal(data.readUInt32LE(4)+8,data.length,file);
      assert.equal(data.readUInt16LE(26)&0x3fff,1200,file);
      assert.equal(data.readUInt16LE(28)&0x3fff,1200,file);
    }
  }
});

function harness(options={}){
  const timers=new Map(),requests=[],uploads=[],waters=[],objectURLs=new Set();
  let seq=0,decodeCount=0,closed=0,fail=options.fail;
  let corrupt=options.corrupt,imageReads=0;
  const view={width:1024,height:768,cx:512,cy:384,lon:110,lat:32,zoom:1};
  const window={
    requestAnimationFrame(fn){options.onNextFrame?.();fn();},
    async createImageBitmap(blob){
      decodeCount++;
      return {width:blob.size?1200:1,height:1200,close(){closed++;}};
    },
  };
  runInNewContext(script,{
    window, AbortController, navigator:{connection:{saveData:options.saveData}},
    URL:{
      createObjectURL(){const key='blob:'+(++imageReads);objectURLs.add(key);return key;},
      revokeObjectURL(key){assert.ok(objectURLs.delete(key));}
    },
    Image:class {
      async decode(){
        assert.ok(objectURLs.has(this.src));
        this.width=this.height=1200;
        await options.onDecode?.();
      }
    },
    setTimeout(fn,ms){timers.set(++seq,{fn,ms});return seq;},
    clearTimeout(id){timers.delete(id);},
    document:{createElement(tag){
      assert.equal(tag,'canvas');
      const draws=[];
      return {draws,getContext:()=>({drawImage(_img,...args){draws.push(args);}})};
    }},
    async fetch(url,{signal}){
      requests.push(url);
      assert.ok(!signal.aborted);
      if(fail && url.endsWith('.webp'))return {ok:false};
      const key=url.split('/').at(-1).replace('.json','');
      const sample={r:[[3,'江',[[1,2],[3,4]]]],l:[['湖',[[[1,0],[2,2],[1,1],[1,0]]]]]};
      const value=key==='index'?['19-3']:sample;
      if(url.endsWith('.webp'))return {ok:true,blob:async()=>new Blob(corrupt==='image'?[]:['tile'])};
      return {ok:true,text:async()=>corrupt===key?'{':JSON.stringify(value)};
    },
  });
  const engine=window.createAtlasRelief({
    maxSize:options.maxSize,
    preferImageDecode:options.preferImageDecode,
    unproject(x,y){
      const dx=(x-view.cx)/view.radius*180/Math.PI;
      const dy=(view.cy-y)/view.radius*180/Math.PI;
      return {lon:((view.lon+dx+540)%360)-180,lat:Math.max(-90,Math.min(90,view.lat+dy))};
    },
    upload(canvas,spec){uploads.push({canvas,...spec});},
    updateWater(data){waters.push(data);},
  });
  let version=0;
  function move(fields={},busy=false,rivers=true){
    Object.assign(view,fields);
    view.radius=view.height*.45*view.zoom;
    engine.update(view,++version,2,busy,rivers);
  }
  async function tick(){
    for(const [id,{fn,ms}] of timers){
      if(ms>1000)continue;
      timers.delete(id);
      await fn();
    }
    assert.equal(closed,decodeCount);
    assert.equal(objectURLs.size,0);
  }
  return {engine,move,tick,requests,uploads,waters,view,get imageReads(){return imageReads;},
    recover(){fail=false;corrupt=null;engine.retry();}};
}

test('WebKit releases image URLs across navigation and reads water directly from HTTP',async()=>{
  let navigating=true;
  const h=harness({preferImageDecode:true,onDecode(){
    if(navigating)h.engine.suspend();
  }});
  h.move({zoom:15});
  await h.tick();
  assert.ok(h.imageReads>0);
  assert.equal(h.uploads.length,0);
  navigating=false;
  h.engine.resume();
  h.move();
  await h.tick();
  assert.equal(h.view.reliefLevel,2);
  assert.equal(h.view.waterDetail,true);
  assert.equal(h.waters.at(-1).rivers.length,1);
});

test('a page hidden after the hydrography index starts no further water requests',async()=>{
  const h=harness({preferImageDecode:true,onNextFrame(){h.engine.suspend();}});
  h.move({zoom:15});
  await h.tick();
  assert.ok(h.requests.some(s=>s.endsWith('/water/index.json')));
  assert.ok(!h.requests.some(s=>s.endsWith('/water/19-3.json')));
  assert.equal(h.waters.length,0);
});

test('retry refetches a damaged 200 response without evicting the other layer',async()=>{
  for(const corrupt of ['index','19-3','image']){
    const h=harness({corrupt});
    h.move({zoom:15});
    await h.tick();
    const terrain=corrupt==='image';
    assert.equal(h.view.reliefLevel,terrain?0:2);
    assert.equal(h.view.waterDetail,terrain);
    const before=h.requests.length;
    h.recover();
    h.move();
    await h.tick();
    assert.equal(h.view.reliefLevel,2);
    assert.equal(h.view.waterDetail,true);
    const next=h.requests.slice(before);
    assert.ok(next.length && next.every(path=>path.endsWith('.webp')===terrain));
    assert.equal(h.uploads.length,1);
    assert.equal(h.waters.length,1);
  }
});

test('globe and moving camera never start work, settled views select detail on demand',async()=>{
  const h=harness();
  h.move();
  await h.tick();
  h.move({zoom:15});
  h.move({zoom:14},true);
  await h.tick();
  assert.deepEqual(h.requests,[]);
  h.move({zoom:5},false,false);
  await h.tick();
  assert.ok(h.requests.length>0 && h.requests.every(url=>url.includes('/relief/1/')));
  h.move({zoom:15});
  await h.tick();
  assert.equal(h.view.reliefLevel,2);
  assert.equal(h.view.waterDetail,true);
  assert.equal(h.waters[0].rivers[0].properties.name,'江');
  assert.equal(h.waters[0].lakes[0].geometry.type,'Polygon');
  const n=h.requests.length;
  h.move({},false,false);
  await h.tick();
  assert.equal(h.view.waterDetail,false);
  h.move();
  await h.tick();
  assert.equal(h.requests.length,n);
  assert.equal(h.view.waterDetail,true);
  assert.equal(h.uploads.length,2);
  h.engine.destroy();
});

test('a suspended page drops pending tiles and resumes at the current zoom',async()=>{
  const h=harness();
  h.move({zoom:15});
  h.engine.suspend();
  h.move({zoom:60});
  await h.tick();
  assert.deepEqual(h.requests,[]);
  h.engine.resume();
  h.move();
  await h.tick();
  assert.equal(h.view.reliefLevel,2);
  assert.equal(h.uploads.length,1);
  const count=h.requests.length;
  h.engine.suspend();h.engine.resume();
  h.move();
  await h.tick();
  assert.equal(h.requests.length,count);
  h.engine.destroy();
});

test('a date-line view stitches adjacent 71 and 0 tiles into one bounded crop',async()=>{
  const h=harness({maxSize:2048});
  h.move({lon:179.7,lat:-12,zoom:15});
  await h.tick();
  const {bounds,canvas}=h.uploads[0];
  assert.ok(bounds[0]<180 && bounds[2]>180 && bounds[2]-bounds[0]<20);
  assert.ok(h.requests.some(r=>r.includes('/2/0-')));
  assert.ok(h.requests.some(r=>r.includes('/2/71-')));
  assert.ok(canvas.width<=2048 && canvas.height<=2048);
  let area=0;
  for(const [x,y,w,t] of canvas.draws){
    assert.ok([x,y,w,t].every(Number.isInteger));
    area+=(Math.min(x+w,canvas.width)-Math.max(0,x))*(Math.min(y+t,canvas.height)-Math.max(0,y));
  }
  assert.equal(area,canvas.width*canvas.height);
  assert.ok(canvas.draws.length<=36);
  h.move({lat:89.8,lon:-20});
  await h.tick();
  assert.equal(h.view.reliefLevel,1);
  assert.equal(h.uploads[1].bounds[2]-h.uploads[1].bounds[0],360);
  assert.equal(h.uploads[1].canvas.draws.length,24);
});

test('a failed crop never replaces the base or disables water and can recover',async()=>{
  const h=harness({fail:true});
  h.move({zoom:15});
  await h.tick();
  assert.equal(h.uploads.length,0);
  assert.equal(h.view.reliefLevel,0);
  assert.equal(h.view.waterDetail,true);
  h.recover();
  h.move();
  await h.tick();
  assert.equal(h.uploads.length,1);
  assert.equal(h.view.reliefLevel,2);
  const save=harness({saveData:true});
  save.move({zoom:15});
  await save.tick();
  assert.equal(save.view.reliefLevel,1);
  assert.ok(!save.requests.some(r=>r.includes('relief/2/')));
});

test('60× keeps native columns at high latitudes, bounded crops and moderate polar caps',async()=>{
  const h=harness();
  h.move({lon:179.9,lat:60,zoom:60});
  await h.tick();
  const {canvas,bounds}=h.uploads[0];
  assert.equal(h.view.reliefLevel,2);
  assert.equal(h.view.waterDetail,true);
  assert.ok(bounds[0]<180&&bounds[2]>180);
  assert.equal(canvas.width,240*(bounds[2]-bounds[0]));
  assert.equal(canvas.height,240*(bounds[3]-bounds[1]));
  assert.ok(canvas.width*canvas.height<=8e6);
  for(const lat of [90,-90]){
    h.move({lat,zoom:60});
    await h.tick();
    const cap=h.uploads.at(-1);
    assert.equal(cap.level,1);
    assert.equal(cap.canvas.draws.length,24);
    assert.equal(cap.bounds[2]-cap.bounds[0],360);
    assert.ok(cap.canvas.width<=4096&&cap.canvas.height<=4096);
  }
});

test('a superseded request cannot publish its stale image or water overlay',async()=>{
  const h=harness();
  h.move({zoom:15});
  const task=h.tick();
  h.move({lon:8},true);
  await task;
  assert.equal(h.uploads.length,0);
  assert.equal(h.waters.length,0);
  h.move();
  await h.tick();
  assert.equal(h.uploads.length,1);
  assert.ok(h.uploads[0].bounds[0]<8 && h.uploads[0].bounds[2]>8);
});
