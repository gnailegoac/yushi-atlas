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
const film=env.atlasEpisodes[0];
test('each player control has one target and the offline film embeds its entire runtime',()=>{
  const ids=Array.from(html.matchAll(/ id="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for (const m of read('player.js').matchAll(/\$\('([^']+)'\)/g)) assert.ok(ids.includes(m[1]),m[1]);
  const offline=buildExperience();
  assert.doesNotMatch(offline,/<script[^>]+src=|<link rel="stylesheet"|id="download"/);
  assert.equal(offline.split('<script>').length-1,sources.length);
  assert.ok(offline.indexOf('id="screen"')<offline.indexOf('<script>'));
  assert.match(offline,/data:font\/woff2;base64,/);
  assert.match(offline,/SIL OPEN FONT LICENSE/);
  assert.match(offline,/Permission is hereby granted/);
});
test('every film time maps to a chapter with a caption and a bounded shot',()=>{
  assert.equal(film.id,'zhang-qian');
  assert.equal(film.duration,90);
  for(let t=0;t<=film.duration;t+=.25){
    const {start,end,chapter,line,seconds}=film.locate(t);
    assert.ok(film.chapters[chapter].lines[line]);
    assert.ok(seconds>=0 && seconds<end-start);
    if(t<film.duration)assert.equal(start+seconds,t);
    assert.equal(chapter,Math.floor(Math.min(t,film.duration-.01)/film.length));
  }
});
test('all sets contain animated 3D skeletons and a movable, deterministic camera',()=>{
  const T=env.THREE;
  const renderer={getPixelRatio:()=>1,capabilities:{maxTextureSize:2048}};
  const camera=new T.PerspectiveCamera(40,1.5,.07,550);
  const view={yaw:0,pitch:0,zoom:1,follow:false};
  const sets=new Set([film.cover]);
  for(let i=0;i<film.duration;i++)sets.add(film.locate(i).stage);
  assert.equal(sets.size,9);
  for(const stage of sets){
    const world=film.build(renderer,stage);
    const meshes=[];
    world.scene.traverse(node=>{if(node.isSkinnedMesh)meshes.push(node);});
    assert.ok(meshes.length,stage);
    const pose=t=>{
      world.pose(t,camera,view);
      world.scene.updateMatrixWorld();
      return meshes[0].skeleton.bones.flatMap(b=>b.matrixWorld.toArray());
    };
    const original=pose(1.4);
    const first=camera.position.clone();
    assert.ok(original.every(Number.isFinite),stage);
    assert.notDeepEqual(pose(3.1),original,stage);
    assert.deepEqual(pose(1.4),original,stage);
    world.pose(1.4,camera,{...view,yaw:30});
    assert.ok(first.distanceTo(camera.position)>.5,stage);
    world.dispose();
    assert.equal(world.scene.children.length,0);
  }
});
