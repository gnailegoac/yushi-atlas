import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,openSync,readSync,closeSync} from 'node:fs';
import vm from 'node:vm';
import {createActor} from '../dist/experiences/reels/cast.js';
import {stallion} from '../dist/experiences/reels/caravan/stallion.js';
import {workshop} from '../dist/experiences/reels/fleet/atelier.js';
import {company} from '../dist/experiences/reels/fleet/company.js';
import {sequence} from '../dist/experiences/reels/stage.js';
import {createCaravan} from '../dist/experiences/reels/caravan.js';
import {createApprentice} from '../dist/experiences/reels/apprentice.js';
const file=path=>new URL('../dist/experiences/'+path,import.meta.url);
const read=path=>readFileSync(file(path),'utf8');
const env={window:{}};
vm.runInNewContext(read('stories.js'),env);
const films=env.window.atlasEpisodes;
test('the current theatre loads original sets and keeps the interactive archive separate',()=>{
  const page=read('index.html'),app=read('reels/theatre.js');
  assert.match(page,/type="module" src=".\/reels\/theatre.js"/);
  assert.doesNotMatch(page,/\.mp4|\.mp3|three.min|actors\.js|ships\.js/);
  const ids=[...page.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for(const [,id] of app.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(id),id);
  for(const film of films){
    assert.ok(statSync(file('reels/'+film.id+'.webp')).size>20000);
    assert.equal(film.duration,film.chapters.length*18);
    const clip=readFileSync(file('reels/'+film.id+'-preview.mp4'));
    assert.ok(clip.length<2500000);
    assert.equal(clip.toString('ascii',4,8),'ftyp');
    assert.ok(clip.indexOf('avc1')>0&&clip.subarray(0,clip.indexOf('mdat')).indexOf('mp4a')===-1);
    const samples=clip.indexOf('stsz');
    assert.ok(samples>0&&clip.readUInt32BE(samples+12)>=8*24);
    if(film.id!=='chibi')assert.ok(statSync(file('audio/'+film.id+'-foley.mp3')).size>20000);
  }
  for(const script of ['stage','caravan','fleet','apprentice','galileo']){
    assert.doesNotMatch(read('reels/'+script+'.js'),/setupJourney|createSilkJourney|createStarJourney|createRiverJourney|createFilmFinish/);
  }
});

const engine={console:{warn(){}}};
vm.runInNewContext(read('three.min.js'),engine);
const T=engine.THREE;

test('a seek selects geometry, including the two cuts to and from the notebook',()=>{
  assert.equal(sequence('zhang-qian',197.97),'caravan');
  assert.equal(sequence('chibi',0),'fleet');
  for(const [time,expected] of [[0,'apprentice'],[72,'space'],[126,'apprentice'],[138,'space'],
    [162,'apprentice'],[208,'space']]){
    for(const t of [time,time+.01])assert.equal(sequence('galileo',t),expected);
    if(time)assert.notEqual(sequence('galileo',time-.01),expected);
  }
  for(const script of ['stage','cast','caravan','fleet','apprentice']){
    assert.doesNotMatch(read('reels/'+script+'.js'),/buildSet|\.bin\b|createSilk\(|setupJourney/);
  }
  for(const folder of ['fleet','caravan'])for(let i=0;i<4;i++){
    assert.equal(readFileSync(file('reels/'+folder+'/sky'+i+'.webp')).toString('ascii',8,12),'WEBP');
  }
  for(const tex of ['stars','lroc','tycho','lola','io','ganymede','callisto','europa','jupiter','venus']){
    assert.ok(statSync(file('reels/galileo/'+tex+'.webp')).size>4096,tex);
  }
});

test('hands reach a moving grip, feet alternate contact and the walking pose is seekable',()=>{
  const p=createActor(T,{style:'italian'}),hand=new T.Vector3(.215,1.19,.39);
  for(let frame=0;frame<40;frame++){
    hand.y=1.19+.41*frame/40;
    p.pose(frame/24,{leftHand:hand,grip:.93});
    assert.ok(hand.distanceTo(p.leftHand.position)<1e-5);
  }
  function step(t){
    p.pose(t,{stride:t,walk:1});p.root.updateMatrixWorld();
    return [p.leftFoot.position.toArray(),p.rightFoot.position.toArray(),p.leftHand.position.toArray()];
  }
  const pose=step(Math.PI/2);
  assert.ok(pose[0][1]<.01&&pose[1][1]>.1);
  const other=step(Math.PI*1.5);
  assert.ok(other[0][1]>.1&&other[1][1]<.01);
  assert.deepEqual(step(Math.PI/2),pose);
  p.dispose();
});

test('the galloping horse deforms its skin with four independent hoof trajectories',()=>{
  const paint=new T.MeshStandardMaterial(),horse=stallion(T,0x983a22,0,paint);
  const mesh=horse.group.children.find(c=>c.isSkinnedMesh);
  const feet=mesh.skeleton.bones.filter(b=>Math.abs(b.rest?.y-.145)<1e-6);
  assert.equal(feet.length,4);
  const landing=feet.map(()=>[]);
  const positions=mesh.geometry.attributes.position;
  function sample(i){
    horse.pose(i/48,i*.08,7.57,0,i/48);
    horse.group.updateMatrixWorld(true);
    const points=[];
    for(let j=0;j<positions.count;j+=17){
      points.push(mesh.getVertexPosition(j,new T.Vector3()).toArray());
    }
    return points;
  }
  const first=sample(0);
  for(let i=0;i<48;i++){
    horse.pose(i/48,i*.08,7.57,0,i/48);
    feet.forEach((f,k)=>{if(f.position.y<.15)landing[k].push(i);});
  }
  assert.ok(landing.every(f=>f.length>7&&f.length<24));
  assert.equal(new Set(landing.map(a=>a.join(','))).size,4);
  assert.notDeepEqual(first,sample(17));
  assert.deepEqual(first,sample(0));
  horse.dispose();paint.dispose();
});

test('oars rotate through the water and stay in both hands in a moving boat',()=>{
  const model=workshop(T),skiff=new T.Group();
  const crew=company(model,skiff,new T.Group(),new T.Group(),new T.Group());
  const oars=skiff.children.filter(c=>c.isMesh);
  assert.equal(oars.length,2);
  let high=-Infinity,low=Infinity,drift=0;
  for(let frame=0;frame<55;frame++){
    const t=frame/24;
    skiff.position.set(2.6*t,.08*Math.sin(t),3);
    skiff.rotation.y=.28*Math.sin(t);
    crew.crew(t,0);skiff.updateMatrixWorld(true);
    for(const [i,oar] of oars.entries()){
      const blade=oar.localToWorld(new T.Vector3(0,0,2.8));
      high=Math.max(high,blade.y);low=Math.min(low,blade.y);
      for(const [name,z] of [['leftHand',-.29],['rightHand',.082]]){
        const hand=crew.actors[i][name].getWorldPosition(new T.Vector3());
        drift=Math.max(drift,hand.distanceTo(oar.localToWorld(new T.Vector3(0,0,z))));
      }
    }
  }
  assert.ok(high>.2&&low<-.1);
  assert.ok(drift<.04,'grip drift in metres: '+drift);
  for(const a of crew.actors)a.dispose();
});
test('a single bolt of silk transfers between two actors without a gap',async()=>{
  let scene;
  const stub={...T,TextureLoader:class{async loadAsync(){return new T.Texture();}}};
  const play=await createCaravan(stub,{shadowMap:{},render(obj){scene=obj;}});
  try{
    let a=0,b=0;
    for(let i=0;i<=60;i++){
      const t=75+i*.2;
      play.draw(t);
      const roll=scene.getObjectByName('silk');
      assert.ok(roll.visible);
      for(const [index,side,x] of [[0,'rightHand',-.421],[2,'leftHand',.421]]){
        const palm=scene.getObjectByName('traveller-'+index).getObjectByName(side).getWorldPosition(new T.Vector3());
        const offset=roll.localToWorld(new T.Vector3(x,0,0)).distanceTo(palm);
        if(!index&&t>=77.5)a=Math.max(a,offset);
        if(index&&t<=79.5)b=Math.max(b,offset);
      }
    }
    assert.ok(a<.018&&b<.018,'palm offsets in metres: '+[a,b]);
  }finally{play.dispose();}
});

test('iron balls rise in the hands, return to the table and roll together on the ramp',async t=>{
  // No GPU needed: retain the real scene graph and replace only bitmap
  // painting and the final framebuffer. Observe the props, not the camera.
  const ctx=new Proxy({},{get:()=>()=>ctx});
  const old=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
  const stub={...T,TextureLoader:class{async loadAsync(){return new T.Texture();}}};
  let scene;
  const renderer={capabilities:{},shadowMap:{},
    getDrawingBufferSize:v=>v.set(800,450),getRenderTarget(){},setRenderTarget(){},
    render(s,c){if(c.isPerspectiveCamera)scene=s;}
  };
  const play=await createApprentice(stub,renderer);
  t.after(()=>play.dispose());
  const sample=(time,light=false)=>{
    play.draw(time,light);
    return [0,1].map(i=>scene.getObjectByName('ball-'+i).getWorldPosition(new T.Vector3()));
  };
  const resting=sample(0);
  const lifted=sample(5.63);
  for(const [i,name] of ['rightHand','leftHand'].entries()){
    const palm=scene.getObjectByName('apprentice').getObjectByName(name);
    const gap=palm.getWorldPosition(new T.Vector3()).distanceTo(lifted[i]);
    assert.ok(gap<(i?.056:.084));
    assert.ok(lifted[i].y-resting[i].y>.31);
  }
  assert.deepEqual(sample(12),resting);
  const release=sample(201);
  const midway=sample(202.2);
  const landed=sample(206);
  for(const i of [0,1]){
    assert.ok(landed[i].x-release[i].x>.8);
    assert.ok(landed[i].y<midway[i].y&&midway[i].y<release[i].y);
  }
  assert.ok(Math.abs((midway[0].x-release[0].x)-(midway[1].x-release[1].x))<1e-6);
  sample(66.01,true);
  const student=scene.getObjectByName('apprentice');
  const eye=student.getObjectByName('head').localToWorld(new T.Vector3(.038,.121,.115));
  const tube=scene.getObjectByName('telescope').getWorldPosition(new T.Vector3());
  assert.ok(Math.abs(tube.distanceTo(eye)-.041)<.008);
  assert.deepEqual(sample(5.63),lifted);
});

test('Red Cliffs is a seekable H.264 and AAC film matching the entire narration',()=>{
  const src=file('reels/river.mp4');
  const fd=openSync(src,'r'),b=Buffer.alloc(512*1024);
  try{readSync(fd,b,0,b.length,0)}finally{closeSync(fd)}
  assert.equal(b.toString('ascii',4,8),'ftyp');
  for(const box of ['moov','avc1','mp4a','mdat'])assert.ok(b.indexOf(box)>0,box);
  assert.ok(b.indexOf('moov')<b.indexOf('mdat'));
  const head=b.indexOf('mvhd');
  assert.equal(b[head+4],0);
  assert.equal(b.readUInt32BE(head+20)/b.readUInt32BE(head+16),films.find(f=>f.id==='chibi').duration);
  const track=b.indexOf('stsz');
  assert.equal(b.readUInt32BE(track+12),180*24);
  assert.ok(statSync(src).size<98e6);
});
