'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');

const source=readFileSync(join(__dirname,'../dist/globe/globe.js'),'utf8');

// Keep the real projection, scheduling, clipping and collision algorithms.
// Only the two canvas backends and the browser's event loop are simulated.
function harness(t,{width=1110,height=840,ratio=1,obstacles=[],framing,maxZoom,backend='gl'}={}){
  const pending=new Map(),mutations=[],labels=[],strokes=[];
  const draws={gl:0,overlay:0,copies:[]};
  let sequence=0,measurements=0;
  class Path2D{
    points=[];arcs=[];
    moveTo(x,y){this.points.push([x,y]);}
    lineTo(x,y){this.points.push([x,y]);}
    closePath(){}
    arc(...arc){this.arcs.push(arc);}
    addPath(path){this.points.push(...path.points);this.arcs.push(...path.arcs);}
  }
  const noop=()=>{};
  const gl=new Proxy({
    drawArrays(){draws.gl++;},
    getParameter:()=>4096,getShaderParameter:()=>true,getProgramParameter:()=>true,
    NO_ERROR:0,getError:()=>0,getExtension:()=>null,TEXTURE0:0,
  },{get:(o,k)=>o[k]??noop});
  const context=new Proxy({
    clearRect(){draws.overlay++;labels.length=strokes.length=0;},
    measureText(name){measurements++;return {width:name.length*12};},
    fillText(name,x,y){labels.push({name:name.replaceAll('\u200a',''),x,y});},
    stroke(path){if(path)strokes.push({points:path.points,arcs:path.arcs});},
  },{get:(o,k)=>o[k]??noop});
  function target(){
    const listeners={};
    return {
      addEventListener(type,handler){listeners[type]=handler;},
      send(type,details){listeners[type]({button:0,pointerId:1,preventDefault:noop,...details});}
    };
  }
  const window={...target(),matchMedia:()=>({matches:false})};
  const image=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
  const pixels={drawImage:noop,createImageData:image,getImageData:(x,y,w,h)=>image(w,h),putImageData:noop};
  const createElement=()=>({...target(),getContext:kind=>kind==='webgl'?gl:pixels});
  const output={clearRect:noop,drawImage:src=>draws.copies.push(src.width)};
  const canvas={
    ...target(),style:{},dataset:{},clientWidth:width,clientHeight:height,
    getBoundingClientRect:()=>({left:0,top:0,right:width,bottom:height,width,height}),
    getContext:kind=>kind==='2d'?output:backend==='cpu'?null:gl,hasAttribute:()=>false,setPointerCapture:noop,
  };
  const overlay={style:{},dataset:{},getContext:()=>context};
  runInNewContext(source,{
    window,document:{querySelectorAll:()=>obstacles,createElement},navigator:{userAgent:backend==='webkit'?'AppleWebKit':''},
    devicePixelRatio:ratio,AbortController,setTimeout,clearTimeout,performance,Path2D,
    requestAnimationFrame(fn){pending.set(++sequence,fn);return sequence;},
    cancelAnimationFrame(id){pending.delete(id);},
    ResizeObserver:class {observe(){} disconnect(){}},
    MutationObserver:class {constructor(fn){mutations.push(fn);}observe(){} disconnect(){}},
    getComputedStyle:el=>({visibility:el.visibility||'visible'}),
  });
  const globe=window.createAtlasGlobe({
    canvas,overlay,framing,maxZoom,home:[0,0,1],previewTexture:{width:32,height:16},deferTextureUpgrades:true,
  });
  function tick(time=10){
    const jobs=[...pending.values()];pending.clear();
    jobs.forEach(fn=>fn(time));
  }
  t.after(()=>globe.destroy());
  tick();tick();
  return {window,globe,canvas,overlay,labels,strokes,draws,tick,mutate:()=>mutations.forEach(fn=>fn()),measures:()=>measurements};
}

const region=(name,lon,lat=0)=>({
  name,label:[lon,lat],areaKm2:400000,
  ring:[[lon-3,lat-3],[lon+3,lat-3],[lon+3,lat+3],[lon-3,lat+3],[lon-3,lat-3]],
});

test('globe stays centered and an off-centre wheel zoom preserves the geographic anchor',t=>{
  const {globe,canvas}=harness(t,{ratio:2});
  const v=globe.getView();
  assert.deepEqual([v.cx,v.cy,v.radius],[555,420,378]);
  for(const [lon,lat,zoom,x,y] of [
    [179,65,1,690,340],[-179,-45,1,395,510],[30,75,1.4,640,210],[50,29,1,765,300],
  ]){
    globe.focus(lon,lat,zoom,false);
    const at=globe.unproject(x,y);
    canvas.send('wheel',{clientX:x,clientY:y,deltaY:-140,deltaMode:0});
    const p=globe.project(at.lon,at.lat);
    assert.ok(p.visible&&Math.hypot(p.x-x,p.y-y)<1e-6,'fixed anchor at '+[lon,lat]);
    assert.ok(globe.getView().zoom>zoom);
  }
});

test('60× is shared by direct focus, stacked keys, wheel and controls, but not forced on embeds',t=>{
  const {globe,canvas,window,tick}=harness(t);
  assert.equal(window.createAtlasGlobe.maxZoom,60);
  globe.focus(0,0,100,false);
  assert.equal(globe.getView().zoom,60);
  globe.focus(179.8,70,45,false);
  const point=globe.unproject(742,300);
  canvas.send('wheel',{clientX:742,clientY:300,deltaY:-1,deltaMode:2});
  assert.equal(globe.getView().zoom,60);
  const p=globe.project(point.lon,point.lat);
  assert.ok(Math.hypot(p.x-742,p.y-300)<1e-6);
  globe.focus(0,0,1,false);
  for(let i=0;i<16;i++)canvas.send('keydown',{key:'+'});
  tick(performance.now()+1000);
  assert.equal(globe.getView().zoom,60);
  globe.zoomBy(.5,false);
  assert.equal(globe.getView().zoom,30);
  globe.zoomBy(4,false);
  assert.equal(globe.getView().zoom,60);
  const custom=harness(t,{maxZoom:65}).globe;
  custom.focus(0,0,80,false);
  assert.equal(custom.getView().zoom,65);
});

test('a translated two-finger gesture keeps its original midpoint even at the cap',t=>{
  const {globe,canvas}=harness(t);
  globe.focus(179.9,76,38,false);
  const touch=(type,pointerId,clientX,clientY)=>canvas.send(type,{pointerId,clientX,clientY});
  const point=globe.unproject(630,380);
  touch('pointerdown',1,580,380);touch('pointerdown',2,680,380);
  touch('pointermove',1,510,330);touch('pointermove',2,820,390);
  const p=globe.project(point.lon,point.lat);
  assert.equal(globe.getView().zoom,60);
  assert.ok(Math.hypot(p.x-665,p.y-360)<1e-6);
  touch('pointerup',2,820,390);touch('pointerup',1,510,330);
});

test('both exact poles and subpixel offsets round-trip at maximum zoom',t=>{
  const {globe,canvas}=harness(t);
  for(const lat of [-90,-89.9999,89.9999,90]){
    globe.focus(-170,lat,60,false);
    assert.equal(globe.getView().lat,lat);
    for(const [x,y] of [[555,420],[555.0001,420],[120,19],[936,813]]){
      const ll=globe.unproject(x,y),p=globe.project(ll.lon,ll.lat);
      assert.ok(Math.hypot(p.x-x,p.y-y)<1e-7);
    }
    canvas.send('keydown',{key:'ArrowLeft'});
    const v=globe.getView();
    assert.ok(Math.abs(v.lon)<=180 && Math.abs(v.lat)<=90);
  }
});

test('an inset camera keeps a full-size tablet canvas and an anchored zoom as controls move',t=>{
  const bounds={left:320,top:74,width:604,height:604};
  const {globe,canvas,overlay}=harness(t,{width:1024,height:768,ratio:2,framing:{getBoundingClientRect:()=>bounds}});
  const v=globe.getView();
  assert.deepEqual([v.width,v.height,v.cx,v.cy],[1024,768,622,376]);
  assert.ok(v.radius>290&&v.radius<302);
  assert.deepEqual([overlay.width,overlay.height,canvas.width,canvas.height],[2048,1536,2048,1536]);
  for(const zoom of [1,1.8,2.8]){
    globe.focus(50,29,zoom,false);
    const x=485,y=305,point=globe.unproject(x,y);
    canvas.send('wheel',{clientX:x,clientY:y,deltaY:-140,deltaMode:0});
    const p=globe.project(point.lon,point.lat);
    assert.ok(p.visible&&Math.hypot(p.x-x,p.y-y)<1e-6);
  }
  globe.focus(106,34,2.8,false);
  for(const [x,y] of [[12,384],[1012,384],[512,10],[512,758]]){
    const point=globe.unproject(x,y);
    assert.ok(point);
    const p=globe.project(point.lon,point.lat);
    assert.ok(p.visible&&Math.hypot(p.x-x,p.y-y)<1e-6);
  }
  Object.assign(bounds,{left:0,top:0,width:1024,height:768});
  globe.resize();
  const center=globe.project(106,34);
  assert.ok(Math.hypot(center.x-512,center.y-384)<1e-6);
});

test('release reuses presented GL terrain but still paints overlays and pending camera moves',t=>{
  for(const backend of ['gl','webkit']){
    const {canvas,tick,draws}=harness(t,{backend});
    const send=(type,x)=>canvas.send(type,{clientX:x,clientY:40});
    const {gl,overlay}=draws;
    assert.ok(gl>0);
    send('pointerdown',10);send('pointerup',10);tick();
    assert.equal(draws.overlay,overlay+1);
    assert.equal(draws.gl,gl);
    send('pointerdown',10);send('pointermove',40);tick();
    assert.equal(draws.gl,gl+1);
    send('pointerup',40);tick();
    assert.equal(draws.gl,gl+1);
    send('pointerdown',40);send('pointermove',70);send('pointerup',70);tick();
    assert.equal(draws.gl,gl+2);
    assert.equal(draws.copies.length,backend==='webkit'?draws.gl:0);
  }
});

test('CPU terrain returns from the motion resolution to full width on release',t=>{
  const {canvas,tick,draws}=harness(t,{backend:'cpu',width:640,height:48});
  canvas.send('pointerdown',{clientX:40,clientY:20});
  canvas.send('pointermove',{clientX:80,clientY:20});tick();
  canvas.send('pointerup',{clientX:80,clientY:20});tick();
  assert.deepEqual(draws.copies,[640,490,640]);
});

test('moving terrain resolution adapts to sustained slow frames and recovers on release or cancellation',t=>{
  for(const end of ['pointerup','pointercancel','lostpointercapture']){
    const {globe,canvas,overlay,tick}=harness(t);
    canvas.send('pointerdown',{clientX:100,clientY:100});
    for(let i=1;i<=4;i++){
      canvas.send('pointermove',{clientX:100+10*i,clientY:100});tick(i*16);
    }
    assert.equal(canvas.width,1110);
    for(let i=1;i<=5;i++){
      canvas.send('pointermove',{clientX:140+10*i,clientY:100});tick(64+i*40);
    }
    assert.ok(canvas.width<1110);
    assert.equal(overlay.width,1110);
    assert.equal(globe.getView().radius,378);
    canvas.send(end,{clientX:190,clientY:100});
    tick(310);
    assert.deepEqual([canvas.width,canvas.height],[1110,840]);
    assert.equal(canvas.style.cursor,'grab');
  }
});

test('labels avoid visible controls and other text, and reuse measured type across camera changes',t=>{
  const obstacle={
    getBoundingClientRect:()=>({left:480,right:630,top:350,bottom:490,width:150,height:140}),
  };
  const {globe,tick,mutate,labels,measures}=harness(t,{obstacles:[obstacle]});
  const a=region('东',0),b=region('西',.2),c=region('北',35);
  globe.setFrame({year:250,regions:[a,b,c]});tick();
  assert.deepEqual(labels.map(l=>l.name),['北']);
  obstacle.visibility='hidden';mutate();tick();
  assert.ok(labels.some(l=>l.name==='东'));
  for(const l of labels)for(const other of labels)if(l!==other){
    assert.ok(Math.abs(l.x-other.x)>12||Math.abs(l.y-other.y)>14);
  }
  const measured=measures();
  globe.focus(.1,0,1,false);tick();
  assert.equal(measures(),measured);
  for(const l of labels)assert.equal(globe.pick(l.x,l.y)?.name,l.name);
});

test('off-screen paths are culled, the date line remains connected and horizon arcs never become borders',t=>{
  const {globe,tick,strokes}=harness(t);
  const river=(lon)=>({geometry:{type:'LineString',coordinates:[[lon,-2],[lon,2]]}});
  globe.updatePhysical({rivers:[river(180),river(0),river(130)]});
  globe.focus(180,0,5,false);tick();
  assert.equal(strokes.length,1);
  assert.ok(strokes[0].points.every(([x])=>Math.abs(x-555)<1e-8));
  globe.setLayers({rivers:false});
  globe.setFrame({year:250,regions:[region('跨日界',179),region('背面',0)]});tick();
  assert.equal(strokes.length,2);
  assert.ok(strokes[0].points.every(([x])=>Math.abs(x-555)<150));
  globe.focus(90,0,1,false);tick();
  assert.ok(strokes[0].points.length>0);
  assert.equal(strokes[0].arcs.length,0);
  // Both polygons still cross the horizon, but at 5x it is far outside the viewport.
  globe.focus(90,0,5,false);tick();
  assert.equal(strokes.length,0);
});

test('small labels wait for sufficient projected area, except for selections and event polities',t=>{
  const {window,globe,tick,labels,strokes}=harness(t);
  const tiny={...region('安道尔',0),areaKm2:309};
  const frame={year:1991,regions:[tiny]};
  globe.setFrame(frame);globe.focus(0,0,2.9,false);tick();
  assert.equal(labels.length,0);
  assert.ok(strokes.length>0);
  globe.setSelectedRegion(tiny);tick();
  assert.equal(labels[0].name,tiny.name);
  globe.setSelectedRegion(null);globe.focus(0,0,12,false);tick();
  assert.equal(labels[0].name,tiny.name);
  window.ATLAS_CIVILIZATION_EVENTS={atYear:()=>[{regions:[tiny.name]}]};
  globe.setFrame(frame);globe.focus(0,0,1,false);tick();
  assert.equal(labels[0].name,tiny.name);
});

test('remote dependencies do not inflate the projected footprint of a small mainland',t=>{
  const {window,globe,tick,labels}=harness(t);
  const home=region('本土',0),distant=region('远岛',80);
  const geometry={type:'MultiPolygon',coordinates:[[home.ring],[distant.ring]]};
  const polity={...home,geometry,areaKm2:2200000};
  window.WORLD_NAVIGATION={areaOf:part=>{
    assert.equal(part.geometry.coordinates.length,1);
    assert.equal(part.geometry.coordinates[0][0],home.ring);
    return 40000;
  }};
  globe.setFrame({year:1991,regions:[polity]});tick();
  assert.equal(labels.length,0);
  globe.focus(0,0,2.9,false);tick();
  assert.equal(labels[0].name,home.name);
});
