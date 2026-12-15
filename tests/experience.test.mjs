import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { buildExperience } from '../tools/build-experience.mjs';
import { loadAtlas } from '../tools/atlas-year-states.cjs';

const read = path=>readFileSync(new URL('../dist/experiences/'+path,import.meta.url),'utf8');
const html=readFileSync(new URL('./fixtures/interactive-legacy.html',import.meta.url),'utf8');
const sources=Array.from(html.matchAll(/<script defer src="\.\/([^"]+)"/g),m=>m[1]);
const env=vm.createContext({console:{...console,warn() {}}});
env.window=env;
for (const src of sources) {
  if (src!=='player.js') vm.runInContext(read(src),env,{filename:src});
}
test('narration and music start on one clock and a cancelled seek cannot create stale audio',async ()=>{
  const starts=[],stops=[],gains=[],requests=[];
  let ctx,unavailable;
  class AudioContext {
    constructor(){this.currentTime=5;ctx=this;}
    resume(){return Promise.resolve();}
    decodeAudioData(key){return Promise.resolve({key,duration:180});}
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
    async fetch(key){requests.push(key);return {ok:key!==unavailable,status:503,arrayBuffer:async()=>key};}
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
  let present;
  const visible=new Promise(resolve=>{present=resolve;});
  const live=window.createFilmScore('galileo',assert.fail,{effects:true});
  const primed=live.play(72,visible);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(requests.at(-1),'./audio/galileo-foley.mp3');
  assert.equal(starts.length,2);
  assert.equal(live.time,undefined);
  ctx.currentTime=8;
  present();
  await primed;
  assert.deepEqual(starts.slice(2),[[8,72],[8,72],[8,72]]);
  assert.equal(live.time,72);
  live.stop();

  const warnings=[];
  const retry=window.createFilmScore('zhang-qian',s=>warnings.push(s),{effects:true});
  unavailable='./audio/zhang-qian-voice.mp3';
  await retry.play(50);
  assert.equal(warnings.length,1);
  assert.equal(starts.length,7);
  unavailable=undefined;
  await Promise.all([retry.play(18),retry.play(36)]);
  assert.deepEqual(starts.slice(7),[[5,36],[5,36],[5,36]]);
  assert.equal(requests.filter(k=>k.endsWith('zhang-qian-voice.mp3')).length,2);
  assert.equal(requests.filter(k=>k.endsWith('zhang-qian-music.mp3')).length,1);
  assert.equal(requests.filter(k=>k.endsWith('zhang-qian-foley.mp3')).length,1);
  retry.stop();
});
test('downloadable journeys include the globe, event player, maps, voices and all three voxel sets',()=>{
  const entry=read('index.html'),player=read('voxel/player.js')+read('voxel/journey.js');
  const ids=Array.from(entry.matchAll(/ id="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const m of player.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),m[1]);
  const offline=buildExperience();
  assert.doesNotMatch(offline,/<script[^>]+src=|<link rel="stylesheet"/);
  assert.ok(offline.indexOf('id="screen"')<offline.indexOf('<script>'));
  assert.match(offline,/data:font\/woff2;base64,/);
  assert.equal(offline.split('data:audio/mpeg;base64,').length-1,33);
  const images=['../assets/geo/globe/earth-preview.webp','../assets/geo/globe/earth.webp',
    '../assets/geo/globe/earth-asia.webp','voxel/italy.webp','voxel/jingzhou.webp'];
  assert.equal(offline.split('data:image/webp;base64,').length-1,images.length);
  for(const path of images){
    const bytes=readFileSync(new URL('../dist/experiences/'+path,import.meta.url));
    assert.ok(offline.includes('data:image/webp;base64,'+bytes.toString('base64')),path);
  }
  for(const film of env.atlasEpisodes){
    assert.ok(offline.includes(read('voxel/'+film.id+'.js').replaceAll('\r','').trim()));
    for(const chapter of film.chapters){
      const key=film.id+'-'+chapter.id;
      const mp3=readFileSync(new URL('../dist/experiences/voxel/audio/'+key+'.mp3',import.meta.url));
      const info=mp3.indexOf('Info');
      assert.ok(info>0&&info<1024,key);
      const seconds=mp3.readUInt32BE(info+8)*1152/44100;
      assert.ok(Math.abs(seconds-film.length)<.1,key+' runs for '+seconds+' s');
      assert.ok(offline.includes('data:audio/mpeg;base64,'+mp3.toString('base64')));
    }
  }
  assert.match(offline,/SIL OPEN FONT LICENSE/);
  assert.match(offline,/Permission is hereby granted/);
});
test('every dated map occurrence enters its matching chronological station or scene',()=>{
  vm.runInContext(read('voxel/routes.js'),env);
  const {trackById}=loadAtlas().ATLAS_CHANNELS;
  const map=read('../index.html');
  const manifest=JSON.parse(map.match(/<script id="channelFilms"[^>]*>([\s\S]*?)<\/script>/)[1]);
  assert.equal(manifest.length,env.atlasEpisodes.length);
  for(const {id,title,tracks} of manifest){
    const film=env.atlasEpisodes.find(f=>f.id===id);
    assert.equal(film.title,title);
    const expected=new Set();
    const stops=env.ATLAS_JOURNEYS[id].steps.map(s=>film.chapters.find(c=>c.id===s.id)||s);
    for(const track of tracks){
      let previous=-1;
      for(const node of trackById.get(track).nodes){
        const index=stops.findIndex(c=>c.node===node.id);
        assert.ok(index>previous,node.id+' must be present in map order');
        previous=index;
        expected.add(node.id);
        const chapter=stops[index];
        assert.equal(chapter.year,node.year,node.id);
        assert.ok(chapter.date.includes(String(Math.abs(node.year))),chapter.date);
        assert.equal(chapter.date.includes('前'),node.year<0,node.id);
        if(chapter.id)assert.equal(film.locate(film.chapters.indexOf(chapter)*film.length).seconds,0,node.id);
      }
    }
    assert.deepEqual(Array.from(stops,c=>c.node).filter(Boolean).sort(),[...expected].sort());
  }
});
for(const film of env.atlasEpisodes){
test(film.id+' maps every film time to a chapter with a caption and a bounded shot',()=>{
  assert.equal(film.duration,{'zhang-qian':198,chibi:180,galileo:216}[film.id]);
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
  assert.equal(sets.size,{'zhang-qian':18,chibi:11,galileo:15}[film.id]);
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

for(const film of env.atlasEpisodes){
  test(film.id+' has independent, reversible 3D sightseeing and linked sources',()=>{
    const T=env.THREE, route=env.journeyChart[film.id];
    assert.equal(route.stops.length,3);
    assert.equal(route.drawings.length,route.stops.length);
    for(const [name,key,description] of route.stops){
      assert.ok(name && description);
      assert.ok(film.chapters.some(c=>c.id===key && c.quote),key);
    }
    const renderer={getPixelRatio:()=>1,capabilities:{maxTextureSize:2048}};
    const world=route.create(renderer);
    const camera=new T.PerspectiveCamera(40,16/9,.07,550);
    function pose(step,phase=.35,yaw=0,zoom=1){
      world.pose(1.5,camera,{step,phase,yaw,pitch:0,zoom,advancing:false});
      camera.updateMatrixWorld();
      world.scene.updateMatrixWorld();
      const state=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements];
      for(let i=0;i<3;i++)state.push(...world.anchor(i).toArray());
      assert.ok(state.every(Number.isFinite));
      return state;
    }
    for(const aspect of [16/9,390/844]){
      camera.aspect=aspect;
      const start=pose(0);
      for(let step=0;step<=2;step+=.25)pose(step,step/2,step*10-10,.89);
      assert.notDeepEqual(start,pose(1));
      assert.notDeepEqual(pose(2),pose(1));
      assert.notDeepEqual(pose(1),pose(1,.35,15,.86));
      assert.deepEqual(start,pose(0));
    }
    world.dispose();
    assert.equal(world.scene.children.length,0);
  });
}
