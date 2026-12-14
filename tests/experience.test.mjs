import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { buildExperience } from '../tools/build-experience.mjs';

const read = path=>readFileSync(new URL('../dist/experiences/'+path,import.meta.url),'utf8');
const html=read('index.html');
const sources=Array.from(html.matchAll(/<script defer src="\.\/([^"]+)"/g),m=>m[1]);
const env=vm.createContext({console:{...console,warn() {}}});
env.window=env;
for (const src of sources) {
  if (src!=='player.js') vm.runInContext(read(src),env,{filename:src});
}
test('narration and music start on one clock and a cancelled seek cannot create stale audio',async ()=>{
  const starts=[],stops=[],gains=[],requests=[];
  let ctx;
  class AudioContext {
    constructor(){this.currentTime=5;ctx=this;}
    resume(){return Promise.resolve();}
    decodeAudioData(key){return Promise.resolve({key,duration:90});}
    createGain(){
      const gain={setTargetAtTime(value){this.value=value;}};
      gains.push(gain);
      return {gain,connect(){}};
    }
    createBufferSource(){
      return {connect(){},disconnect(){},start(when,offset){starts.push([when,offset]);},stop(){stops.push(this.buffer.key);}};
    }
  }
  const window={AudioContext};
  vm.runInNewContext(read('score.js'),{
    window,AbortController,setTimeout,clearTimeout,
    async fetch(key){requests.push(key);return {ok:true,arrayBuffer:async()=>key};}
  });
  const score=window.createFilmScore('chibi',assert.fail);
  score.mute('music',true);
  const first=score.play(0);
  assert.equal(score.waiting,true);
  await Promise.all([first,score.play(36)]);
  assert.deepEqual(requests,['./audio/chibi-voice.mp3','./audio/chibi-music.mp3']);
  assert.deepEqual(starts,[[5,36],[5,36]]);
  assert.deepEqual(gains.map(g=>g.value),[1,0]);
  ctx.currentTime+=1.75;
  assert.equal(score.time,37.75);
  score.mute('music',false);
  assert.equal(gains[1].value,1);
  score.stop();
  assert.equal(score.time,undefined);
  assert.equal(stops.length,2);
  const pending=score.play(52);
  score.stop();
  await pending;
  assert.equal(starts.length,2);
  assert.equal(score.waiting,false);
  assert.equal(requests.length,2);
});
test('each player control has one target and the offline film embeds its entire runtime',()=>{
  assert.deepEqual(Array.from(env.atlasEpisodes,film=>film.id),['zhang-qian','chibi','galileo']);
  const ids=Array.from(html.matchAll(/ id="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for (const m of read('player.js').matchAll(/\$\('([^']+)'\)/g)) assert.ok(ids.includes(m[1]),m[1]);
  const offline=buildExperience();
  assert.doesNotMatch(offline,/<script[^>]+src=|<link rel="stylesheet"|id="download"/);
  assert.equal(offline.split('<script>').length-1,sources.length);
  assert.ok(offline.indexOf('id="screen"')<offline.indexOf('<script>'));
  assert.match(offline,/data:font\/woff2;base64,/);
  assert.equal(offline.split('data:audio/mpeg;base64,').length-1,6);
  for(const film of env.atlasEpisodes)for(const stem of ['music','voice']){
    const key=film.id+'-'+stem;
    const mp3=readFileSync(new URL('../dist/experiences/audio/'+key+'.mp3',import.meta.url));
    assert.ok(offline.includes('"'+key+'":"data:audio/mpeg;base64,'+mp3.toString('base64')+'"'));
  }
  assert.match(offline,/SIL OPEN FONT LICENSE/);
  assert.match(offline,/Permission is hereby granted/);
});
for(const film of env.atlasEpisodes){
test(film.id+' maps every film time to a chapter with a caption and a bounded shot',()=>{
  assert.equal(film.duration,90);
  for(const [i,chapter] of film.chapters.entries()){
    const {cues,lines}=chapter;
    assert.equal(cues.length,lines.length+1);
    assert.ok(cues[0]>=0 && cues.at(-1)<=film.length);
    const at=t=>film.locate(i*film.length+t);
    for(let j=0;j<lines.length;j++){
      assert.ok(cues[j+1]-cues[j]>1,'allow time to read '+lines[j]);
      const during=at(cues[j]+.01);
      assert.equal(during.line,j);
      assert.ok(during.speaking);
    }
    if(cues[0]>.05)assert.equal(at(0).speaking,false);
    if(cues.at(-1)<17.98)assert.equal(at(cues.at(-1)+.01).speaking,false);
  }
  for(let t=0;t<=film.duration;t+=.25){
    const {start,end,chapter,line,seconds}=film.locate(t);
    assert.ok(film.chapters[chapter].lines[line]);
    assert.ok(seconds>=0 && seconds<end-start);
    if(t<film.duration)assert.equal(start+seconds,t);
    assert.equal(chapter,Math.floor(Math.min(t,film.duration-.01)/film.length));
  }
});
test(film.id+' sets contain animated 3D objects and a movable, deterministic camera',()=>{
  const T=env.THREE;
  const renderer={getPixelRatio:()=>1,capabilities:{maxTextureSize:2048}};
  const camera=new T.PerspectiveCamera(40,1.5,.07,550);
  const view={yaw:0,pitch:0,zoom:1,follow:false};
  const sets=new Set([film.cover]);
  for(let i=0;i<film.duration;i++)sets.add(film.locate(i).stage);
  assert.equal(sets.size,{'zhang-qian':9,chibi:6,galileo:8}[film.id]);
  for(const stage of sets){
    const world=film.build(renderer,stage);
    const meshes=[];
    const astro=film.id==='galileo';
    world.scene.traverse(node=>{if(astro?node.isMesh:node.isSkinnedMesh)meshes.push(node);});
    assert.ok(meshes.length,stage);
    const pose=t=>{
      world.pose(t,camera,view);
      world.scene.updateMatrixWorld();
      return (astro?meshes:meshes[0].skeleton.bones).flatMap(b=>b.matrixWorld.toArray());
    };
    const original=pose(1.4);
    const first=camera.position.clone();
    assert.ok(original.every(Number.isFinite),stage);
    assert.notDeepEqual(pose(3.1),original,stage);
    assert.deepEqual(pose(1.4),original,stage);
    world.pose(1.4,camera,{...view,yaw:30});
    assert.ok(first.distanceTo(camera.position)>(astro?.02:.5),stage);
    world.dispose();
    assert.equal(world.scene.children.length,0);
  }
});
}
