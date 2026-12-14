(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const all = selector=>Array.from(document.querySelectorAll(selector));
  const body=document.body, canvas=$('screen'), boot=$('boot');
  const params = new URLSearchParams(location.search);
  const local=location.protocol==='file:';
  function mapLink() {
    if(local){$('map').hidden=true;return;}
    const base=new URL('../',location.href);
    let href=new URL('?year=-138&view=china&channels=person&track=zhang-qian&node=zhang-qian-departure',base);
    try {
      const back=new URL(params.get('return'),location.origin);
      if (back.origin===location.origin && !back.username && !back.password &&
          [base.pathname,base.pathname+'index.html'].includes(back.pathname)) href=back;
    } catch {}
    $('map').href=href.href;
  }
  mapLink();
  function failure(message) {
    boot.hidden=false;
    boot.querySelector('p').textContent=message;
    const link=document.createElement('a');
    link.href=location.href;
    link.textContent='重新加载';
    boot.append(link);
    if(!local)boot.append($('map'));
  }
  let renderer;
  try {
    renderer=new THREE.WebGLRenderer({
      canvas,antialias:true,alpha:false,powerPreference:'high-performance'
    });
  } catch {
    failure('此浏览器未能启动 WebGL。请开启硬件加速，或使用支持 WebGL 的浏览器。');
    return;
  }
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const camera=new THREE.PerspectiveCamera(40,1,.07,550);
  const episodes=window.atlasEpisodes;
  const linked=episodes.find(item=>item.id===params.get('event'));
  const event=linked || episodes[0];
  const {chapters,length,duration,locate,build}=event;
  const sound=createSceneSound();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {clamp}=THREE.MathUtils;
  const pad=n=>String(n).padStart(2,'0');
  const clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
  const view={yaw:0,pitch:0,zoom:1,follow:false};
  let world, currentStage, currentLine, playhead=0, idle=0, last=0;
  let screen='cover',playing=false,dirty=true,hold=false,audio=false,scrubbing=false;
  let downTime=0,quietAt=Infinity,toastTimer,frames=0,totalFrameTime=0,scale=1;
  // Some WebKit compositors stop presenting after reallocating a live WebGL
  // canvas. Keep its backing store, including across rotation. The CSS viewport
  // and the camera projection still use the current display aspect ratio.
  const fixedBuffer=/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg\//.test(navigator.userAgent);
  let sized=false;
  function resize() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h)return;
    if(!sized || !fixedBuffer){
      const ratio=Math.min(devicePixelRatio,1.8,Math.sqrt((fixedBuffer?1650000:2350000)/(w*h)))*scale;
      renderer.setDrawingBufferSize(w,h,ratio);
      sized=true;
    }
    camera.aspect=w/h;
    dirty=true;
  }
  function showMessage(message) {
    clearTimeout(toastTimer);
    $('toast').textContent=message;
    $('toast').hidden=false;
    toastTimer=setTimeout(()=>$('toast').hidden=true,2100);
  }
  function control(id,label,icon) {
    const button=$(id);
    button.title=label;
    button.setAttribute('aria-label',label);
    if(icon)button.querySelector('use').setAttribute('href','#'+icon);
  }
  function wake() {
    body.classList.remove('quiet');
    quietAt=playhead+4;
  }
  function syncAudio() {
    sound.setPaused(hold || scrubbing || screen==='film' && !playing || screen==='end');
  }
  function setPlaying(state) {
    playing=state;
    dirty=true;
    control('toggle',playing?'暂停':'继续播放',playing?'pause':'play');
    last=0;
    syncAudio();
    wake();
  }
  function resetCamera() {
    Object.assign(view,{yaw:0,pitch:0,zoom:1});
    $('reset').hidden=true;
    dirty=true;
  }
  function cameraMode(follow) {
    resetCamera();
    view.follow=follow;
    $('camera').setAttribute('aria-pressed',String(follow));
    const label=follow?'电影视角':'随行视角';
    $('camera').querySelector('span').textContent=label;
    control('camera',label);
  }
  function changeScreen(value) {
    screen=body.dataset.screen=value;
    $('exit').hidden=value==='cover';
    currentLine=undefined;
    dirty=true;
    cameraMode(false);
    document.title=(value==='cover'?'历史现场':event.title)+' · 舆时';
  }
  function cover() {
    changeScreen('cover');
    idle=0;
    playhead=0;
    setPlaying(false);
  }
  function begin(t=0) {
    changeScreen('film');
    playhead=t;
    setPlaying(!reduced);
  }
  function select(t) {
    if(screen==='cover' && !local){
      const link=new URL(location.href);
      link.searchParams.set('event',event.id);
      history.pushState(null,'',link);
    }
    begin(t);
    setPlaying(true);
  }
  function leave() {
    if (!local){
      const link=new URL(location.href);
      link.searchParams.delete('event');
      history.replaceState(null,'',link);
    }
    cover();
  }
  function seek(value) {
    playhead=clamp(value,0,duration);
    dirty=true;
    last=0;
    if(playhead===duration && !scrubbing){
      changeScreen('end');
      setPlaying(false);
    }
  }
  function updateText(shot) {
    const line=shot.chapter*3+shot.line;
    if(currentLine!==line){
      currentLine=line;
      const chapter=chapters[shot.chapter];
      $('counter').textContent=pad(shot.chapter+1);
      $('chapter').textContent=chapter.title;
      $('date').textContent=chapter.date;
      $('location').querySelector('span').textContent=shot.place;
      $('caption').textContent=chapter.lines[shot.line];
      $('next').title=shot.chapter===chapters.length-1?'片尾':'下一章';
      $('next').setAttribute('aria-label',$('next').title);
      sound.setScene(chapter.id);
      all('#entries button').forEach((button,i)=>button.setAttribute('aria-current',String(i===shot.chapter)));
    }
    $('elapsed').textContent=clock(playhead);
    if(!scrubbing)$('time').value=playhead;
    $('time').setAttribute('aria-valuetext',clock(playhead)+' / '+clock(duration));
    $('time').parentNode.style.setProperty('--progress',(100*playhead/duration)+'%');
  }
  function draw() {
    const shot=locate(playhead);
    const stage=screen==='cover'?event.cover:shot.stage;
    if(stage!==currentStage) {
      world?.dispose();
      world=build(renderer,stage);
      currentStage=stage;
      resetCamera();
      last=0;
    }
    if(screen==='cover')sound.setScene('cover');
    if(screen==='film')updateText(shot);
    if(screen==='film' && playing && !scrubbing && playhead>=quietAt && !body.classList.contains('quiet')){
      if(!body.querySelector('.player :focus-visible,header :focus-visible'))body.classList.add('quiet');
    }
    body.classList.toggle('introduce',shot.seconds<3.7);
    const fade=screen==='film' && playing && !scrubbing && !reduced ?
      1-clamp(Math.min(shot.seconds,shot.end-playhead)/.36,0,1):0;
    $('fade').style.opacity=fade*.84;
    world.pose(screen==='cover'?idle:shot.seconds,camera,view);
    renderer.render(world.scene,camera);
    dirty=false;
  }
  function frame(now) {
    const dt=last?Math.max(0,(now-last)/1000):0;
    last=now;
    if(!document.hidden && !hold) {
      if(!scrubbing && playing) {
        playhead+=Math.min(dt,.5);
        if(playhead>=duration)seek(duration);
        dirty=true;
      } else if(screen==='cover' && !reduced) {
        idle+=Math.min(dt,.2);
        dirty=true;
      }
      if(dirty){
        if(!fixedBuffer && dt && (playing || screen==='cover') && scale>.65){
          totalFrameTime+=dt;
          if(++frames===32) {
            if(totalFrameTime>1.65){scale*=.8;resize();}
            frames=totalFrameTime=0;
          }
        }
        draw();
      }
    }
    requestAnimationFrame(frame);
  }
  for(const id of ['title','era','dates','hook'])$(id).textContent=event[id];
  $('duration').textContent=$('total').textContent=clock(duration);
  $('time').max=duration;
  chapters.forEach(({title,quote},i)=>{
    const item=document.createElement('button');
    item.innerHTML='<i></i><span></span><small></small><svg aria-hidden="true"><use href="#play"/></svg>';
    item.querySelector('i').textContent=pad(i+1);
    item.querySelector('span').textContent=title;
    item.querySelector('small').textContent=clock(i*length);
    item.onclick=()=>{
      $('chapters').close();
      select(i*length);
    };
    $('entries').append(item);
    const source=document.createElement('article');
    const name=document.createElement('strong');
    name.textContent=pad(i+1)+'　'+title;
    source.append(name,'“'+quote+'”');
    $('extracts').append(source);
    if (i) {
      const tick=document.createElement('span');
      tick.style.left=(100*i/chapters.length)+'%';
      document.querySelector('.line').append(tick);
    }
  });
  for(const button of all('[data-open]')){
    button.onclick=()=>{
      hold=true;
      syncAudio();
      wake();
      const dialog=$(button.dataset.open);
      dialog.showModal();
      dialog.scrollTop=0;
      if(dialog.id==='sources' && screen==='film'){
        const entry=$('extracts').children[locate(playhead).chapter];
        dialog.scrollTop=Math.max(0,entry.offsetTop-80);
      }
    };
  }
  for(const dialog of all('dialog')){
    dialog.querySelector('.close').onclick=()=>dialog.close();
    dialog.onclick=e=>{
      const rect=dialog.getBoundingClientRect();
      if(e.target===dialog && (e.clientX<rect.left || e.clientX>rect.right ||
          e.clientY<rect.top || e.clientY>rect.bottom))dialog.close();
    };
    dialog.onclose=()=>{hold=false;last=0;syncAudio();wake();};
  }
  $('start').onclick=$('again').onclick=()=>select(0);
  $('exit').onclick=leave;
  $('toggle').onclick=()=>setPlaying(!playing);
  $('next').onclick=()=>seek((locate(playhead).chapter+1)*length);
  $('reset').onclick=resetCamera;
  $('camera').onclick=()=>cameraMode(!view.follow);
  $('time').onpointerdown=()=>{scrubbing=true;syncAudio();wake();};
  $('time').oninput=e=>seek(+e.target.value);
  function finishScrub() {
    if(!scrubbing)return;
    scrubbing=false;seek(+$('time').value);
    syncAudio();wake();
  }
  window.addEventListener('pointerup',finishScrub);
  window.addEventListener('pointercancel',finishScrub);
  $('audio').hidden=!(window.AudioContext || window.webkitAudioContext);
  $('audio').onclick=async ()=>{
    if(audio){sound.disable();audio=false;}
    else {
      audio=await sound.enable(screen==='cover'?'cover':chapters[locate(playhead).chapter].id);
      if(!audio)showMessage('浏览器暂时无法开启环境声');
      syncAudio();
    }
    $('audio').setAttribute('aria-pressed',String(audio));
    control('audio',audio?'静音':'开启环境声',audio?'volume':'mute');
  };
  const fullscreen=()=>document.fullscreenElement || document.webkitFullscreenElement;
  const request=document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
  $('full').hidden=!request || (document.fullscreenEnabled===false && !document.webkitFullscreenEnabled);
  $('full').onclick=async()=>{
    try{
      if(fullscreen())await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else await request.call(document.documentElement);
    }catch{showMessage('当前浏览器未允许全屏');}
  };
  for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,()=>{
    control('full',fullscreen()?'退出全屏':'全屏',fullscreen()?'shrink':'expand');
  });

  const fingers=new Map();
  function distance(){
    const [p,q]=[...fingers.values()];
    return Math.max(1,Math.hypot(p.x-q.x,p.y-q.y));
  }
  function adjust(factor=1) {
    view.zoom=clamp(view.zoom*factor,.61,1.53);
    view.pitch=clamp(view.pitch,-22,47);
    const limit={market:58,hall:40,camp:73}[currentStage];
    if(limit)view.yaw=clamp(view.yaw,-limit,limit);
    $('reset').hidden=false;
    dirty=true;
    wake();
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    downTime=fingers.size?0:performance.now();
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    wake();
  };
  canvas.onpointermove=e=>{
    const point=fingers.get(e.pointerId);
    if (!point)return;
    const dx=e.clientX-point.x,dy=e.clientY-point.y;
    const before=fingers.size===2?distance():null;
    if(dx || dy)downTime=0;
    point.x=e.clientX;point.y=e.clientY;
    if(before)adjust(before/distance());
    else {
      view.yaw-=dx*205/canvas.clientWidth;
      view.pitch+=dy*106/canvas.clientHeight;
      adjust();
    }
  };
  canvas.onpointerup=e=>{
    if(downTime && performance.now()-downTime<450 && screen==='film' && e.pointerType==='mouse')setPlaying(!playing);
    fingers.delete(e.pointerId);
    downTime=0;
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{fingers.delete(e.pointerId);downTime=0;};
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    adjust(Math.exp(e.deltaY*(e.deltaMode ? .036 : .0012)));
  },{passive:false});
  document.addEventListener('pointermove',e=>{if(!fingers.size && e.pointerType==='mouse')wake();});
  document.addEventListener('focusin',wake);
  document.addEventListener('keydown',e=>{
    if(hold || e.metaKey || e.altKey || e.ctrlKey)return;
    wake();
    if(e.key==='Escape'){
      if(!$('reset').hidden)resetCamera();
      else if(screen!=='cover')leave();
    }
    if(screen!=='film' || e.target.tagName==='INPUT')return;
    if(e.code==='Space' && !e.target.closest('button,a')){
      e.preventDefault();setPlaying(!playing);
    }
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();seek(playhead+(e.key==='ArrowRight'?5:-5));
    }
  });
  window.addEventListener('popstate',()=>{
    if(new URLSearchParams(location.search).get('event')===event.id)begin();
    else cover();
  });
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{last=0;dirty=true;});
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();setPlaying(false);
    showMessage('三维画面暂时中断，正在恢复');
  });
  canvas.addEventListener('webglcontextrestored',()=>{resize();dirty=true;});
  resize();
  if(linked)begin();
  else cover();
  draw();
  boot.hidden=true;
  requestAnimationFrame(frame);
})();
