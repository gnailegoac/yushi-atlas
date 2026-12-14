(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const all = selector=>Array.from(document.querySelectorAll(selector));
  const body=document.body, canvas=$('screen'), boot=$('boot');
  const params = new URLSearchParams(location.search);
  const local=location.protocol==='file:';
  const episodes=window.atlasEpisodes;
  const event=episodes.find(item=>item.id===params.get('event')) || episodes[0];
  const entryIndex=event.chapters.findIndex(c=>c.node && c.node===params.get('node'));
  function mapLink() {
    if(local){$('map').hidden=true;return;}
    const base=new URL('../',location.href);
    let href=new URL(event.map,base);
    if(entryIndex>=0){
      const entry=event.chapters[entryIndex];
      href.searchParams.set('node',entry.node);
      href.searchParams.set('year',entry.year);
    }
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
  const {chapters,length,duration,locate,build}=event;
  const sound=createSceneSound();
  const score=createFilmScore(event.id,showMessage);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {clamp}=THREE.MathUtils;
  const pad=n=>String(n).padStart(2,'0');
  const clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
  const view={yaw:0,pitch:0,zoom:1,follow:false};
  let world, currentStage, currentLine, playhead=0, idle=0, last=0;
  let screen='cover',playing=false,dirty=true,hold=false,scrubbing=false;
  let ambience=false,loadingTimer;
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
  const enabled=id=>$(id).getAttribute('aria-pressed')==='true';
  function syncAmbience(active) {
    const on=active && enabled('ambience');
    sound.setPaused(!on);
    if(on && !ambience){
      ambience=true;
      sound.enable(chapters[locate(playhead).chapter].id).then(ok=>{ambience=ok;});
    }
  }
  function syncAudio() {
    clearTimeout(loadingTimer);
    const loadingText='正在载入解说与配乐…';
    if($('toast').textContent===loadingText)$('toast').hidden=true;
    const active=screen==='film' && playing && !hold && !scrubbing && !document.hidden;
    if(active){
      score.play(playhead).then(()=>{
        if(!score.waiting && $('toast').textContent===loadingText)$('toast').hidden=true;
      });
      loadingTimer=setTimeout(()=>{
        if(!score.waiting)return;
        clearTimeout(toastTimer);
        $('toast').textContent=loadingText;
        $('toast').hidden=false;
      },600);
    } else score.stop();
    syncAmbience(active);
  }
  function setPlaying(state) {
    if(!state && playing && screen==='film'){
      playhead=Math.min(score.time ?? playhead,duration);
      updateText(locate(playhead));
    }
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
    const label=follow?'电影视角':({chibi:'甲板视角',galileo:'观测视角'}[event.id] || '随行视角');
    $('camera').querySelector('span').textContent=label;
    control('camera',label);
  }
  function changeScreen(value) {
    screen=body.dataset.screen=value;
    $('exit').hidden=value==='cover';
    currentLine=undefined;
    dirty=true;
    cameraMode(false);
    document.title=event.title+' · 舆时';
  }
  function cover() {
    changeScreen('cover');
    all('#entries button').forEach((button,i)=>button.setAttribute('aria-current',String(i===entryIndex)));
    idle=0;
    playhead=0;
    setPlaying(false);
  }
  function select(t) {
    hold=false;
    changeScreen('film');
    playhead=t;
    setPlaying(true);
  }
  function seek(value) {
    playhead=clamp(value,0,duration);
    wake();
    dirty=true;
    last=0;
    if(playhead===duration && !scrubbing){
      changeScreen('end');
      setPlaying(false);
    } else if(!scrubbing && playing)syncAudio();
  }
  function updateText(shot) {
    // A location can change during a spoken phrase, and each chapter has
    // its own number of cues. Refresh both labels on either boundary.
    const line=shot.index+'-'+(shot.speaking ? shot.line : 'gap');
    if(currentLine!==line){
      currentLine=line;
      const chapter=chapters[shot.chapter];
      $('counter').textContent=pad(shot.chapter+1);
      $('chapter').textContent=chapter.title;
      $('date').textContent=chapter.date;
      $('location').querySelector('span').textContent=shot.place;
      $('caption').textContent=shot.speaking ? chapter.lines[shot.line] : '';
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
    if(screen==='film' && playing && !scrubbing && $('mix').hidden && playhead>=quietAt && !body.classList.contains('quiet')){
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
      if(!scrubbing && playing && !score.waiting) {
        playhead=score.time ?? playhead+Math.min(dt,.5);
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
  all('.ending .era,.ending h2,.ending p,.ending small').forEach((node,i)=>node.textContent=event.ending[i]);
  $('historicalNote').textContent=event.note;
  for(const [label,url] of event.sources){
    const ref=document.createElement('a');
    ref.href=url;ref.textContent=label;ref.target='_blank';ref.rel='noopener noreferrer';
    $('references').append(ref);
  }
  for(const item of episodes) {
    const link=new URL(location.href);
    link.searchParams.set('event',item.id);
    if(item!==event)link.searchParams.delete('node');
    const entry=document.createElement('a');
    entry.innerHTML='<strong></strong><small></small><svg><use href="#play"/></svg>';
    entry.href=link.href;
    entry.querySelector('strong').textContent=item.title;
    entry.querySelector('small').textContent=item.era+'　'+item.dates;
    if(item===event){
      entry.setAttribute('aria-current','page');
      entry.onclick=e=>{e.preventDefault();$('library').close();};
    }
    $('films').append(entry);
  }
  $('duration').textContent=$('total').textContent=clock(duration);
  $('time').max=duration;
  if(entryIndex>0){
    const entry=chapters[entryIndex];
    $('fromNode').hidden=false;
    $('fromNode').querySelector('span').textContent=entry.date+'　从「'+entry.title+'」看起';
    $('fromNode').onclick=()=>select(entryIndex*length);
  }
  chapters.forEach(({title,quote,date,node},i)=>{
    const item=document.createElement('button');
    item.innerHTML='<i></i><span></span><small></small><svg aria-hidden="true"><use href="#play"/></svg>';
    item.querySelector('i').textContent=pad(i+1);
    item.querySelector('span').textContent=title;
    const when=document.createElement('em');
    when.textContent=date;
    if(node){
      item.dataset.node=node;
      when.append(' · 地图节点');
    }
    item.querySelector('span').append(when);
    item.querySelector('small').textContent=clock(i*length);
    item.onclick=()=>{
      $('chapters').close();
      select(i*length);
    };
    $('entries').append(item);
    const source=document.createElement('article');
    const name=document.createElement('strong');
    name.textContent=pad(i+1)+'　'+title;
    source.append(name,quote);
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
      const current=screen==='cover'?entryIndex:locate(playhead).chapter;
      if(current>=0 && (dialog.id==='chapters' || (dialog.id==='sources' && screen!=='end'))){
        const entry=$(dialog.id==='chapters'?'entries':'extracts').children[current];
        const offset=dialog.id==='chapters'?Math.max(80,(dialog.clientHeight-entry.offsetHeight)/2):80;
        dialog.scrollTop=Math.max(0,entry.offsetTop-offset);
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
    dialog.onclose=()=>{if(hold){hold=false;last=0;syncAudio();wake();}};
  }
  $('start').onclick=$('again').onclick=()=>select(0);
  $('exit').onclick=cover;
  $('toggle').onclick=()=>setPlaying(!playing);
  $('next').onclick=()=>seek((locate(playhead).chapter+1)*length);
  $('reset').onclick=resetCamera;
  $('camera').onclick=()=>cameraMode(!view.follow);
  $('time').onpointerdown=()=>{scrubbing=true;syncAudio();wake();};
  $('time').oninput=e=>seek(+e.target.value);
  function finishScrub() {
    if(!scrubbing)return;
    scrubbing=false;seek(+$('time').value);
    wake();
  }
  window.addEventListener('pointerup',finishScrub);
  window.addEventListener('pointercancel',finishScrub);
  $('audio').hidden=!(window.AudioContext || window.webkitAudioContext);
  function mix(open) {
    $('mix').hidden=!open;
    $('audio').setAttribute('aria-expanded',String(open));
    wake();
  }
  $('audio').onclick=()=>mix($('mix').hidden);
  document.addEventListener('pointerdown',e=>{
    if(!$('mix').hidden && !e.target.closest('#audio,#mix'))mix(false);
  });
  for(const button of all('#mix button'))button.onclick=()=>{
    const off=enabled(button.id);
    button.setAttribute('aria-pressed',String(!off));
    if(button.id==='ambience')syncAmbience(playing && !hold && !scrubbing && !document.hidden);
    else score.mute(button.id,off);
    control('audio','声音设置',all('#mix button').some(b=>enabled(b.id))?'volume':'mute');
    wake();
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
    const limit={market:58,hall:40,audience:40,camp:73}[currentStage];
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
      if(!$('mix').hidden){mix(false);$('audio').focus();}
      else if(!$('reset').hidden)resetCamera();
      else if(screen!=='cover')cover();
    }
    if(screen!=='film' || e.target.tagName==='INPUT')return;
    if(e.code==='Space' && !e.target.closest('button,a')){
      e.preventDefault();setPlaying(!playing);
    }
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();seek(playhead+(e.key==='ArrowRight'?5:-5));
    }
  });
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{last=0;dirty=true;syncAudio();});
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();setPlaying(false);
    showMessage('三维画面暂时中断，正在恢复');
  });
  canvas.addEventListener('webglcontextrestored',()=>{resize();dirty=true;});
  resize();
  cover();
  draw();
  boot.hidden=true;
  requestAnimationFrame(frame);
})();
