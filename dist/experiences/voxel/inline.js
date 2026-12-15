// An inert entry point until the visitor selects a scene. No frames or navigation.
// Keep the controls and media element between visits, but release each 3D scene.
(() => {
'use strict';
const cache=new Map();
const source=file=>{
 const key='./experiences/'+file;
 return window.ATLAS_SCENE_FILES?.[key]||key
};
let root,dialog,audio,player,active;
const $=key=>root.getElementById(key);
function load(file){
 if(cache.has(file))return cache.get(file);
 const style=file.endsWith('.css'),tag=document.createElement(style?'link':'script');
 const result=new Promise((resolve,reject)=>{
   tag.onload=resolve;
   tag.onerror=()=>{cache.delete(file);tag.remove();reject(Error('无法载入场景资源 '+file))};
   if(style){
     tag.rel='stylesheet';tag.href=source(file);root.prepend(tag)
   }else{
     tag.src=source(file);document.head.append(tag)
   }
 });
 cache.set(file,result);return result
}

function mount(){
 const host=document.createElement('div');
 host.id='atlas-scene';
 root=host.attachShadow({mode:'open'});
 // :root and body declarations in the standalone stylesheet do not cross the
 // shadow boundary. The dialog also needs basic layout while the CSS loads.
 root.innerHTML=`
<style>
 :host{position:absolute;width:0;height:0;inset:0 auto auto 0}
 #cinema{position:fixed;inset:0;box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;
  background:#071727;padding:0;margin:0;border:0;border-radius:0;color-scheme:dark;overscroll-behavior:none;
  --gold:#f6d599;--ivory:#fff8e9;--ink:#071522;--frost:#08192edb;--line:#fff3ce3b;
  --edge:max(3vw,env(safe-area-inset-left),env(safe-area-inset-right),18px);--base:max(20px,env(safe-area-inset-bottom));
  --serif:Atlas,"Songti SC",STSong,SimSun,serif;font:15px/1.55 "PingFang SC","Microsoft YaHei",system-ui,sans-serif;
  letter-spacing:normal;color:var(--ivory);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
 #cinema::backdrop{background:#071727;backdrop-filter:none}
 #cinema button svg{pointer-events:none}
 [hidden]{display:none!important}
 #boot{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:16px;padding:24px;text-align:center}
 #boot button{padding:0 18px;min-height:44px;border:1px solid #fff3ce52;border-radius:24px;background:none;color:var(--gold);font:inherit;cursor:pointer}
 #return{position:absolute;top:max(16px,env(safe-area-inset-top));left:var(--edge)}
 #caption{margin:0;line-height:1.55;color:var(--ivory);user-select:none;-webkit-user-select:none}
 @media(max-width:900px){#cinema{--edge:16px;--base:max(12px,env(safe-area-inset-bottom))}}
 @media(max-width:660px){#cinema{--edge:10px}}
 @media(max-height:560px) and (orientation:landscape){#cinema{--base:max(5px,env(safe-area-inset-bottom));--edge:max(10px,env(safe-area-inset-left))}}
</style>
<dialog id="cinema" aria-label="历史动画">
 <div id="boot">
   <button id="return" autofocus>返回地图</button>
   <div id="message" role="status"></div>
   <button id="retry" hidden>重新载入</button>
 </div>
<svg class="symbols" aria-hidden="true"><defs>
  <symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></symbol>
  <symbol id="go" viewBox="0 0 24 24"><path d="M6 4v16l14-8z" fill="currentColor"/></symbol>
  <symbol id="pause" viewBox="0 0 24 24"><path stroke-width="4" d="M8 5v14m8-14v14"/></symbol>
  <symbol id="expand" viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/></symbol>
  <symbol id="pin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></symbol>
  <symbol id="volume" viewBox="0 0 24 24"><path d="M2 9h5l5-5v16l-5-5H2Zm14-1q4 4 0 8m3-11q7 7 0 14"/></symbol>
  <symbol id="silent" viewBox="0 0 24 24"><path d="M2 9h5l5-5v16l-5-5H2Zm14 0 6 6m-6 0 6-6"/></symbol>
</defs></svg>
<section id="viewer" hidden aria-label="体素动画">
  <div id="screen"></div>
  <header class="top">
    <div class="group"><button id="exit" class="round" aria-label="返回地图"><svg class="left"><use href="#arrow"/></svg></button>
      <div><div id="sceneInfo" class="eyebrow"></div><h2 id="sceneTitle"></h2></div></div>
    <nav><div class="modes"><button id="auto" aria-pressed="true">自动运镜</button><button id="free" aria-pressed="false">自由视角</button></div>
      <button id="home" class="round" aria-label="重置视角"><svg><use href="#pin"/></svg></button>
      <button id="clean" class="round" aria-label="隐藏控制栏"><svg viewBox="0 0 24 24"><path d="M2 12s8-12 20 0c-8 9-14 7-20 0ZM3 3l18 18"/></svg></button>
      <button id="cinemaFull" class="round" aria-label="全屏观看"><svg><use href="#expand"/></svg></button>
    </nav>
  </header>
  <p id="caption" hidden></p>
  <div id="loading" role="status">正在准备场景…</div>
  <div id="conclusion" hidden><div class="eyebrow">本幕结束</div><h2 id="endTitle"></h2><div class="group">
    <button id="replay" class="chip">重播</button><button id="resume" class="gold">返回地图</button>
  </div></div>
  <div id="notice" role="status" hidden></div>
  <div id="controls">
    <button id="play" class="round" aria-label="播放"><svg><use href="#go"/></svg></button>
    <span id="time">00:00</span>
    <input type="range" min="0" max="18" value="0" step="0.01" id="scrub" aria-label="场景时间">
    <span>00:18</span>
    <button id="cc" aria-pressed="true" aria-label="字幕">CC</button>
    <button id="sound" aria-pressed="true" aria-label="声音"><svg><use href="#volume"/></svg></button>
  </div>
</section>
</dialog>`;
 document.body.append(host);
 dialog=$('cinema');
 $('return').onclick=cancel;
 dialog.oncancel=e=>{e.preventDefault();cancel()};
 // Keep map shortcuts and wheel gestures out of the modal, even while loading.
 for(const type of ['keydown','keyup','wheel','pointerdown','pointermove','pointerup','click']){
   root.addEventListener(type,e=>e.stopPropagation())
 }
 const doc=document.documentElement,full=doc.requestFullscreen||doc.webkitRequestFullscreen;
 $('cinemaFull').hidden=!full;
 $('cinemaFull').onclick=async()=>{
   try{
     if(document.fullscreenElement||document.webkitFullscreenElement){
       await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
     }else await full.call(doc)
   }catch{$('clean').click()}
 };
 audio=new Audio();
 audio.preload='auto';
 window.VOXEL_SCENES=window.VOXEL_SCENES||{}
}

function finish(session,seen=false,next=false){
 if(active!==session)return;
 active=null;
 session.controller.abort();
 if(!session.entered){audio.pause();audio.removeAttribute('src');audio.load()}
 $('retry').onclick=null;
 dialog.close();
 session.config.leave(seen,next)
}
function cancel(){
 if(!active)return;
 if(active.entered)player.close();else finish(active)
}

// A complete 18-second MP3 stays seekable on servers without byte ranges.
// Use the same data URL format as the offline edition for WebKit ports that
// cannot play audio from a blob: URL. Only the active clip is kept in memory.
async function recording(path,signal){
 const url=source(path);
 // The minimal Windows WebKit port has no Web Audio and accepts MP3 over
 // HTTP only. Give it the original URL directly, without a duplicate fetch.
 if(!window.AudioContext&&!window.webkitAudioContext)return url;
 const response=await fetch(url,{signal});
 if(!response.ok)throw Error('配音未能载入');
 const clip=await response.blob();
 return new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onload=()=>resolve(reader.result);
   reader.onerror=()=>reject(reader.error);
   reader.readAsDataURL(clip)
 })
}

async function start(session){
 const {id,chapter,last}=session.config;
 $('message').textContent='正在准备场景…';
 $('retry').hidden=true;$('return').focus({preventScroll:true});
 // Unlock this same element on the original iOS click with 5 ms of PCM silence.
 session.controller=new AbortController();
 audio.muted=false;
 audio.src='data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
 audio.play().catch(()=>{});
 try{
   const [clip]=await Promise.all([
     recording('voxel/audio/'+id+'-'+chapter+'.mp3',session.controller.signal),
     load('voxel/journey.css'),
     window.createVoxelPlayer||load('voxel/player.js'),
     window.atlasEpisodes||load('stories.js'),
     window.THREE||load('three.min.js'),
     window.VOXEL_SCENES[id]||load('voxel/'+id+'.js')
   ]);
   if(active!==session)return;
   const episode=window.atlasEpisodes.find(f=>f.id===id)?.chapters.find(c=>c.id===chapter);
   if(!episode)throw Error('此段动画不可用');
   const step=window.ATLAS_JOURNEYS?.[id]?.steps.find(s=>s.id===chapter)||episode;
   if(!player)player=window.createVoxelPlayer(root,audio);
   $('boot').hidden=true;session.entered=true;
   await player.open({id,chapter:episode,step,last,audio:clip,back:'返回地图',
     leave:(seen,next)=>finish(session,seen,next)})
 }catch(error){
   if(active!==session)return;
   session.controller.abort();
   console.error(error);
   audio.pause();
   $('message').textContent='场景未能载入，请检查网络后重试。';
   $('retry').hidden=false;$('retry').onclick=()=>start(session)
 }
}

window.openAtlasScene=config=>{
 if(active)return active.job;
 if(!['zhang-qian','chibi','galileo'].includes(config.id)||!/^[a-z0-9-]+$/i.test(config.chapter)){
   throw Error('无效的动画章节')
 }
 if(!root)mount();
 $('boot').hidden=false;dialog.showModal();
 const session=active={config};
 session.job=start(session);
 return session.job
};
})();
