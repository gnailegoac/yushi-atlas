import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import vm from 'node:vm';
import {artwork,cuts,shotAt} from '../dist/experiences/reels/caravan.js';
import {propPose} from '../dist/experiences/reels/drawn/scroll.js';
import {performanceAt} from '../dist/experiences/reels/speech.js';

const folder=new URL('../dist/experiences/',import.meta.url);
const source=file=>readFileSync(new URL(file,folder),'utf8');
const env={window:{}};
vm.runInNewContext(source('stories.js'),env);
const episodes=env.window.atlasEpisodes;

test('each chapter has voiced actors, a narrator and a seekable vocal performance',t=>{
  const saved=globalThis.window;
  globalThis.window=env.window;
  t.after(()=>{if(saved)globalThis.window=saved;else delete globalThis.window;});
  assert.equal(episodes.reduce((s,f)=>s+f.chapters.length,0),33);
  for(const film of episodes){
    film.chapters.forEach((chapter,j)=>{
      const {lines,roles,mouth,ends,speakers,cues}=chapter;
      assert.ok(roles.includes('n')&&new Set(roles).size>=3,film.id+'/'+chapter.id);
      for(const a of [roles,mouth,ends,speakers])assert.equal(a.length,lines.length);
      let peak=0;
      lines.forEach((line,i)=>{
        assert.ok(line&&speakers[i]);
        const at=j*film.length+cues[i];
        assert.equal(performanceAt(film.id,at+.002).role,roles[i]);
        assert.ok(ends[i]>cues[i]&&ends[i]<=cues[i+1]+.03,chapter.id+' '+i);
        const narrator=roles[i]==='n';
        assert.equal(speakers[i]==='旁白',narrator);
        if(!narrator)assert.match(mouth[i],/^[0-9]+$/);
        let max=0;
        for(let f=0;f<(ends[i]-cues[i])*24;f++){
          const q=performanceAt(film.id,at+f/24);
          assert.ok(q.voice>=0&&q.voice<=1);
          max=Math.max(max,q.voice);
        }
        if(narrator)assert.equal(max,0);
        else assert.ok(max>.27,film.id+' '+line);
        peak=Math.max(peak,max);
      });
      assert.ok(peak>.32);
    });
    const snap=performanceAt(film.id,4.815);
    performanceAt(film.id,film.duration-.1);
    assert.deepEqual(performanceAt(film.id,4.815),snap);
  }
});

test('the new caravan keeps the two journeys and every close-up in the 2D scene',()=>{
  assert.doesNotMatch(source('reels/caravan.js'),/THREE|cast\.js|WebGLRenderer/);
  assert.equal(cuts[0].at,0);
  assert.deepEqual(new Set(cuts.filter(s=>s.kind).map(s=>s.kind)),new Set(['gift','bolt','reveal','draw']));
  for(let i=0;i<cuts.length;i++){
    const shot=cuts[i];
    assert.ok(i===0||shot.at>cuts[i-1].at);
    assert.equal(shotAt(shot.at).shot,shot);
    assert.equal(shotAt(shot.at).p,0);
    if(i)assert.equal(shotAt(shot.at-.00001).shot,cuts[i-1]);
  }
  assert.equal(shotAt(5.5).shot.pose,3);
  assert.equal(shotAt(99).shot.pose,6);
  assert.equal(shotAt(189).shot.kind,'gift');
  assert.equal(shotAt(198).p,1);
  for(const key of artwork){
    const url=new URL('reels/drawn/'+key+'.webp',folder);
    assert.ok(statSync(url).size<1024*1024,key);
    assert.equal(readFileSync(url).toString('ascii',8,12),'WEBP');
  }
});

test('the merchant keeps hold of the bolt and the scroll until the recipient takes the weight',()=>{
  for(const kind of ['bolt','gift']){
    let overlap=0;
    for(let i=0;i<=120;i++){
      const q=propPose(75+i/24,kind,i/120);
      const [receiver,sender]=q.hands;
      assert.ok(receiver.hold||sender.hold);
      if(receiver.hold)assert.deepEqual(receiver.at,q.left);
      if(sender.hold)assert.deepEqual(sender.at,q.right);
      if(receiver.hold&&sender.hold)overlap++;
    }
    assert.ok(overlap>15);
  }
});

test('without Web Audio the native voice clock waits for the picture and follows seeks',async()=>{
  const players=[];
  class Audio{
    constructor(src){this.src=src;players.push(this);}
    async play(){this.paused=false;}
    pause(){this.paused=true;}
  }
  const window={Audio,ATLAS_AUDIO:{'galileo-voice':'./voice.mp3?v=2'}};
  vm.runInNewContext(source('score.js'),{window,setTimeout,clearTimeout});
  const score=window.createFilmScore('galileo',assert.fail,{effects:true});
  let show;
  const ready=new Promise(resolve=>{show=resolve;});
  score.mute('music',true);
  const first=score.play(18,ready);
  assert.deepEqual(players.map(p=>p.src),['./voice.mp3?v=2','./audio/galileo-music.mp3','./audio/galileo-foley.mp3']);
  assert.equal(score.waiting,true);
  assert.ok(players.every(p=>p.muted));
  assert.equal(score.time,undefined);
  await score.play(72);
  show();await first;
  assert.equal(score.time,72);
  assert.deepEqual(players.map(p=>p.muted),[false,true,false]);
  players[0].currentTime=73;
  assert.equal(score.time,73);
  assert.equal(players[2].currentTime,73);
  score.mute('music',false);
  assert.ok(!players[1].muted);
  score.stop();
  assert.ok(players.every(p=>p.paused));
  assert.equal(score.time,undefined);
});
