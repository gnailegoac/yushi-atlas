import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,openSync,readSync,closeSync} from 'node:fs';
import vm from 'node:vm';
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
  }
  for(const script of ['stage','silk','galileo']){
    assert.doesNotMatch(read('reels/'+script+'.js'),/setupJourney|createSilkJourney|createStarJourney|createRiverJourney|createFilmFinish/);
  }
});
test('every scenery change has a registered texture, depth field and finite playing interval',()=>{
  const table=read('reels/stage.js').match(/const planes=({[\s\S]*?\n});/)[1];
  const planes=vm.runInNewContext('('+table+')');
  for(const film of films.filter(f=>f.id!=='chibi')){
    const shots=planes[film.id];
    assert.equal(shots[0][0],0);assert.equal(shots.at(-1)[0],film.duration);
    for(let i=0;i<shots.length-1;i++){
      const [t,key]=shots[i];assert.ok(shots[i+1][0]>t);
      if(key==='space')continue;
      const field=readFileSync(file('reels/'+key+'.bin'));
      assert.equal(field.length,192*108);assert.ok(new Set(field).size>100);
      const image=readFileSync(file('reels/'+key+'.webp'));
      assert.equal(image.toString('ascii',8,12),'WEBP');
    }
  }
  for(const tex of ['stars','lroc','tycho','lola','io','ganymede','callisto','europa','jupiter','venus']){
    assert.ok(statSync(file('reels/galileo/'+tex+'.webp')).size>4096,tex);
  }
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
