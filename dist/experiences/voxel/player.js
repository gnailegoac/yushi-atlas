// One renderer, one audio element and one 18-second clock. A visit to a new
// chapter releases the preceding scene, including its instance buffers.
(() => {
'use strict';
// The standalone page and the map's shadow tree use the same playback clock.
function createVoxelPlayer(root,audio=new Audio()){
const $=id=>root.getElementById(id),view=$('viewer'),screen=$('screen'),scrub=$('scrub'),caption=$('caption');
const atlas=$('atlas'),keys=root===document?window:root;
const {min,max,sin,cos,PI}=Math,clamp=(n,a,b)=>min(b,max(a,n)),duration=18;
const set=(key,value)=>$(key).setAttribute('aria-pressed',String(value));
const icon=(key,value)=>$(key).querySelector('use').setAttribute('href','#'+value);
audio.preload='auto';
let current,rev=0,T,gpu,scene,show,camera,frame=0,t=0,previous=-1,w=0,h=0,quality=1,startTime=0,frames=0;
let silent=false,cc=true,playing=false,seen=false,manual=false,moved=false,scrubbing=false,hidden=false,ready=false;
let yaw=0,pitch=0,range=10,lens=45,pan,hideTimer,tipTimer,anchor,clockAt,mediaTime=false;
const points=new Map(),fixed=!(window.AudioContext||window.webkitAudioContext);
function notice(msg){
 clearTimeout(tipTimer);$('notice').textContent=msg;$('notice').hidden=false;
 tipTimer=setTimeout(()=>$('notice').hidden=true,2300)
}
function setHidden(v){hidden=v;view.classList.toggle('clear',v);clearTimeout(hideTimer)}
function wake(){
 setHidden(false);
 if(playing)hideTimer=setTimeout(()=>{if(!points.size&&!scrubbing&&playing&&!view.querySelector('#controls:hover,.top button:hover'))setHidden(true)},3250)
}
function resize(){
 if(!show||screen.hidden)return;
 w=screen.clientWidth;h=screen.clientHeight;
 const ratio=min(1.85,devicePixelRatio||1,Math.sqrt(2350000/max(1,w*h)))*quality;
 if(!fixed||!gpu.domElement.dataset.sized){
   const W=max(2,Math.round(w*ratio)),H=max(2,Math.round(h*ratio));
   if(gpu.domElement.width!==W||gpu.domElement.height!==H)gpu.setSize(W,H,false);
   gpu.domElement.dataset.sized='true'
 }
 camera.aspect=w/max(1,h);request()
}
function free(value){
 if(!show)return;
 if(value&&!manual){
   const a=show.camera(t),v=new T.Vector3().fromArray(a.eye).sub(new T.Vector3().fromArray(a.target));
   range=v.length();yaw=Math.atan2(v.x,v.z);pitch=Math.asin(clamp(v.y/range,-.99,.99));lens=a.fov;
   pan.set(0,0,0)
 }
 manual=value;set('auto',!value);set('free',value);request()
}
function orbit(dx,dy){
 free(true);yaw-=dx*5.6/min(w,h*1.68);pitch=clamp(pitch+dy*3.6/h,-1.21,1.51);request()
}
function zoom(f){free(true);range=clamp(range*f,...show.radius);request()}
function shift(dx,dy){
 free(true);camera.updateMatrixWorld();
 const k=range*2*Math.tan(camera.fov*PI/360)/h;
 pan.addScaledVector(new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0),-dx*k);
 pan.addScaledVector(new T.Vector3().setFromMatrixColumn(camera.matrixWorld,1),dy*k);
 pan.clampLength(0,show.radius[1]*.29);request()
}
function cameraPose(){
 const a=show.camera(t),target=new T.Vector3().fromArray(a.target);
 if(manual){
   target.add(pan);
   camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(range).add(target);
   camera.position.y=max(show.floor??.05,camera.position.y)
 }else camera.position.fromArray(a.eye);
 camera.lookAt(target);
 const widen=clamp(1.37/camera.aspect,1,2.43);
 camera.fov=min(108,360/PI*Math.atan(Math.tan((manual?lens:a.fov)*PI/360)*widen));
 camera.updateProjectionMatrix()
}
function progress(){
 scrub.value=t;scrub.style.setProperty('--played',100*t/duration+'%');
 $('time').textContent='00:'+String(Math.floor(t)).padStart(2,'0');
 const c=current.chapter,i=c.lines.findIndex((_,i)=>t>=c.cues[i]&&t<(c.ends?.[i]??c.cues[i+1]));
 caption.hidden=!cc||i<0;
 if(i>=0&&caption.dataset.line!==c.lines[i]){
   caption.dataset.line=c.lines[i];
   const b=document.createElement('b');b.textContent=c.speakers[i];caption.replaceChildren(b,c.lines[i])
 }
}
function draw(){
 if(!show)return;
 if(previous!==t){show.update(t);previous=t;progress()}
 cameraPose();gpu.render(scene,camera)
}
function request(){if(!frame&&show)frame=requestAnimationFrame(tick)}
function tick(now){
 frame=0;if(!show)return;
 if(playing){
   t=mediaTime?clamp(audio.currentTime,0,duration):clamp(anchor+(now-clockAt)/1000,0,duration);
   if(t>=duration-.009||mediaTime&&audio.ended){
     t=duration;seen=true;pause();$('conclusion').hidden=false;draw();return
   }
   if(!startTime)startTime=now;
   if(++frames===15){
     const fps=1000*(frames-1)/(now-startTime);
     if(fps<23&&quality>.57&&!fixed){quality=max(.57,quality*.8);resize()}
     frames=0;startTime=now
   }
 }
 draw();if(playing)request()
}
function button(){icon('play',playing?'pause':'go');$('play').setAttribute('aria-label',playing?'暂停':'播放')}
function pause(){
 playing=false;audio.pause();button();wake();
 if(quality!==1){quality=1;resize()}
}
function seek(seconds){
 t=clamp(seconds,0,duration);anchor=t;clockAt=performance.now();
 if(audio.readyState)audio.currentTime=t;
 $('conclusion').hidden=true;progress();request()
}
function play(){
 if(!show||!ready)return;
 if(t>=duration-.01)seek(0);
 const token=rev;playing=true;anchor=t;clockAt=performance.now();frames=0;startTime=0;
 mediaTime=!!audio.readyState&&!audio.error;
 if(mediaTime)audio.currentTime=t;
 audio.muted=silent;
 audio.play().then(()=>{
   if(!current||token!==rev||!playing)return;
   if(!mediaTime&&audio.readyState)audio.currentTime=t;mediaTime=true
 }).catch(err=>{
   if(token!==rev||!playing||err.name==='AbortError')return;
   if(err.name==='NotAllowedError'&&!silent){
     pause();seek(anchor);notice('轻触播放，开启声音');return
   }
   mediaTime=false;anchor=t;clockAt=performance.now();notice('声音暂不可用，可暂停后重试')
 });
 button();wake();request()
}
function toggle(){if(show)playing?pause():play()}
function release(){
 if(scene){
   const dispose=new Set();
   scene.traverse(m=>{
     if(m.geometry)dispose.add(m.geometry);if(m.isInstancedMesh)dispose.add(m);
     if(m.shadow?.map)dispose.add(m.shadow.map);
     for(const mat of [].concat(m.material||[])){
       dispose.add(mat);for(const a of Object.values(mat))if(a?.isTexture)dispose.add(a);
       for(const u of Object.values(mat.uniforms||{}))if(u.value?.isTexture)dispose.add(u.value)
     }
   });
   if(scene.background?.isTexture)dispose.add(scene.background);
   dispose.forEach(m=>m.dispose());scene.clear();gpu.renderLists.dispose()
 }
 scene=show=null
}
function leave(next=false){
 if(!current)return;
 ++rev;const done=current.leave;current=null;
 pause();cancelAnimationFrame(frame);frame=0;clearTimeout(tipTimer);clearTimeout(hideTimer);
 points.clear();scrubbing=false;ready=false;release();view.hidden=true;if(atlas)atlas.inert=false;
 audio.removeAttribute('src');audio.load();done(seen,next)
}
function center(){
 const a=[...points.values()];
 if(a.length<2)return [...a[0],0];
 return [(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])]
}
function bind(c){
 c.oncontextmenu=e=>e.preventDefault();
 c.onpointerdown=e=>{
   if(!show)return;c.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);
   moved=points.size>1;clearTimeout(hideTimer)
 };
 c.onpointermove=e=>{
   if(!points.has(e.pointerId)){if(playing&&e.pointerType==='mouse')wake();return}
   const [x,y,r]=center();points.set(e.pointerId,[e.clientX,e.clientY]);const [u,v,d]=center(),dx=u-x,dy=v-y;
   if(!dx&&!dy&&d===r)return;
   moved=true;
   if(points.size>1){if(d>4&&r>4)zoom(r/d);shift(dx,dy)}
   else if(e.shiftKey||e.buttons===2)shift(dx,dy);else orbit(dx,dy)
 };
 function releasePointer(e){
   if(!points.delete(e.pointerId)||points.size)return;
   if(!moved&&e.type==='pointerup'){if(hidden)wake();else toggle()}else if(!hidden)wake()
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(name,releasePointer);
 c.addEventListener('wheel',e=>{e.preventDefault();if(show)zoom(Math.exp(clamp(.0015*e.deltaY*(e.deltaMode?16:1),-.5,.5)))},{passive:false});
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();notice('正在恢复场景')});
 c.addEventListener('webglcontextrestored',()=>{resize();request()})
}
$('play').onclick=toggle;$('replay').onclick=()=>{seek(0);play()};$('resume').onclick=()=>leave(!current.last);
$('exit').onclick=()=>leave();$('clean').onclick=()=>setHidden(true);
$('auto').onclick=()=>{free(false);wake()};$('free').onclick=()=>{free(true);notice('拖动环绕 · 双指平移和缩放');wake()};
$('home').onclick=()=>{const was=manual;free(false);if(was)free(true);wake()};
$('sound').onclick=()=>{silent=!silent;audio.muted=silent;set('sound',!silent);icon('sound',silent?'silent':'volume');wake()};
$('cc').onclick=()=>{cc=!cc;set('cc',cc);if(show)progress();wake()};
scrub.onpointerdown=()=>{scrubbing=playing;if(playing)pause()};
scrub.oninput=()=>{if(show)seek(+scrub.value)};
function endSeek(){if(scrubbing){scrubbing=false;play()}}
keys.addEventListener('pointerup',endSeek);keys.addEventListener('pointercancel',endSeek);scrub.onchange=endSeek;
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
window.addEventListener('pagehide',()=>{if(playing)pause()});
keys.addEventListener('keydown',e=>{
 if(!current||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(k==='escape'){e.preventDefault();if(hidden)wake();else leave();return}
 if(!show||e.target===scrub)return;
 if(k===' '){e.preventDefault();toggle()}
 if(k==='arrowleft'||k==='arrowright')orbit(k==='arrowleft'?-62:62,0);
 if(k==='arrowup'||k==='arrowdown')orbit(0,k==='arrowup'?36:-36);
 if(k==='+'||k==='=')zoom(.86);if(k==='-')zoom(1.16);
 if(k==='h')setHidden(!hidden);if(k==='r')$('home').click()
});
async function open(config){
 if(current)leave();
 const token=++rev;current=config;view.hidden=false;if(atlas)atlas.inert=true;screen.hidden=true;
 t=0;previous=-1;quality=1;seen=false;manual=false;mediaTime=false;ready=false;
 $('sceneInfo').textContent=config.step.date+' · '+config.step.place;
 $('sceneTitle').textContent=config.chapter.title;$('endTitle').textContent=config.chapter.title;
 const back=config.back||'回到地球';
 $('resume').textContent=config.last?back:back+' · 下一站';
 $('notice').hidden=$('conclusion').hidden=caption.hidden=true;
 delete caption.dataset.line;caption.replaceChildren();
 $('loading').hidden=false;$('loading').textContent='正在准备场景…';$('exit').focus({preventScroll:true});
 setHidden(false);button();progress();
 // Prime media during the original gesture, including on WebKit. The clock
 // starts at zero after the first rendered frame, independent of load latency.
 audio.src=config.audio;audio.muted=true;
 let timer;
 const soundReady=audio.play().then(()=>{if(token===rev&&!playing){audio.pause();audio.currentTime=0}}).catch(()=>{});
 try{
   if(config.scripts)await config.scripts();if(token!==rev)return;
   T=window.THREE;
   if(!gpu){
     gpu=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
     gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap;
     screen.append(gpu.domElement);bind(gpu.domElement)
   }
   scene=new T.Scene();camera=new T.PerspectiveCamera(40,1,.035,1100);pan=new T.Vector3();
   show=window.VOXEL_SCENES[config.id](T,scene,config.chapter);
   screen.hidden=false;resize();free(false);draw();
   await Promise.race([soundReady,new Promise(resolve=>{timer=setTimeout(resolve,3800)})]);
   await new Promise(resolve=>requestAnimationFrame(resolve));
   if(token!==rev)return;
   ready=true;$('loading').hidden=true;if(!document.hidden)play()
 }catch(err){
   if(token!==rev)return;
   audio.pause();console.error(err);$('loading').textContent='场景未能载入。请'+back+'重试，或检查浏览器的 WebGL 支持。'
 }finally{clearTimeout(timer)}
}
return {open,close:()=>leave()};
}
window.createVoxelPlayer=createVoxelPlayer;
if(document.querySelector('main#atlas')&&document.querySelector('#viewer #screen')){
 window.playVoxelChapter=createVoxelPlayer(document).open
}
})();
