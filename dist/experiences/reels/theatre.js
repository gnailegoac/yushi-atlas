const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const films=window.atlasEpisodes;
const film=films.find(s=>s.id===query.get('event'))||films[0];
const {id,chapters,title,duration,length}=film;
const nodeIndex=chapters.findIndex(c=>c.node&&c.node===query.get('node'));
const river=id==='chibi',movie=$('movie'),canvas=$('film');
const style={
  'zhang-qian':['西域幻想动漫','57%'],
  chibi:['江上战争动画','60%'],
  galileo:['天文探索 CG','53%']
};
const pad=n=>String(n).padStart(2,'0');
const clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
const badge=(id,label,symbol)=>{
  const b=$(id); b.title=label;b.setAttribute('aria-label',label);
  b.querySelector('use').setAttribute('href','#i-'+symbol);
};
const add=(parent,tag,name)=>{const el=document.createElement(tag);if(name)el.textContent=name;parent.append(el);return el;};
const score=river?null:window.createFilmScore(id,notice,{effects:true});
const media=name=>window.ATLAS_REELS?.[name]||'./reels/'+name;
const feature=media('river.mp4');
let trailer;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let stage,opening,revision=0,time=0,started=0,playing=false,mode='cover',muted=false,buffering=false;
let timer,hideAfter=Infinity,request,scrubbing=false,resume=false,previous;
function notice(message){
  clearTimeout(timer);
  $('notice').hidden=!message;$('notice').textContent=message;
  if(message)timer=setTimeout(()=>$('notice').hidden=true,3500);
}
function init(){
  document.title=title+' · 舆时影厅';
  $('poster').style.backgroundImage='url("'+media(id+'.webp')+'")';
  $('house').style.setProperty('--focus',style[id][1]);
  document.querySelector('h1').textContent=title;
  $('playingTitle').textContent=title;
  $('period').textContent=film.dates;
  $('kind').textContent=style[id][0];
  $('duration').textContent=clock(duration);
  $('logline').textContent=film.hook;
  $('seek').max=duration;
  if(nodeIndex>0){
    $('linked').hidden=false;
    $('linked').querySelector('span').textContent='从「'+chapters[nodeIndex].title+'」开始 · '+clock(nodeIndex*length);
  }
  for(const other of films){
    if(other===film)continue;
    const link=add($('shelf'),'a');
    const url=new URL(location.href);url.searchParams.set('event',other.id);url.searchParams.delete('node');
    link.href=url;
    const thumb=add(link,'img');thumb.alt='';thumb.src=media(other.id+'.webp');
    const name=add(link,'span',other.title);
    name.append($('start').querySelector('svg').cloneNode(true));
  }
  const atlas=new URL('../',location.href),map=new URL(film.map,atlas);
  if(nodeIndex>=0){map.searchParams.set('year',chapters[nodeIndex].year);map.searchParams.set('node',chapters[nodeIndex].node);}
  $('map').href=map.href;
  try{
    const back=new URL(query.get('return'),location.origin);
    if(back.origin===location.origin&&!back.username&&!back.password&&[atlas.pathname,atlas.pathname+'index.html'].includes(back.pathname))$('map').href=back.href;
  }catch{}
  const [,header,text]=film.ending;
  $('end').querySelector('small').textContent=film.ending[0];
  $('end').querySelector('h2').textContent=header;
  $('end').querySelector('p').textContent=text;
  if(river){
    movie.poster=media('chibi.webp');
    movie.addEventListener('ended',end);
    movie.addEventListener('waiting',()=>{if(playing&&movie.readyState<3)notice('正在缓冲…')});
    // Headset buttons and the native fullscreen player can change the
    // media state without going through the page controls.
    movie.addEventListener('pause',()=>{
      if(mode==='film'&&playing&&movie.paused&&!movie.ended&&!buffering){
        time=movie.currentTime;pause();ui();
      }
    });
    movie.addEventListener('playing',()=>{
      if(mode!=='film'||movie.paused)return;
      notice('');
      if(!playing&&!buffering&&!scrubbing){
        playing=true;time=movie.currentTime;$('end').hidden=true;
        document.querySelector('footer').hidden=false;
        badge('play','暂停','pause');wake();request=requestAnimationFrame(tick);
      }
    });
    movie.addEventListener('error',()=>{if(mode==='film'){pause();notice('视频未能载入，请检查网络并重试。')}});
  }
  preview();
}
async function ensureStage(){
  if(!opening)opening=(async()=>{
    if(id!=='zhang-qian'&&!window.THREE)await new Promise((resolve,reject)=>{
      const script=add(document.head,'script');script.onload=resolve;script.onerror=reject;script.src='./three.min.js';
    });
    const {createStage}=await import(new URL(media('stage.js'),document.baseURI).href);
    stage=await createStage(canvas,id);
  })().catch(e=>{opening=null;throw e});
  return opening;
}
// Short forward-only excerpts from the same timeline. No WebGL context,
// long audio stem or full movie request until the viewer starts a film.
function preview(){
  if(mode!=='cover'||document.hidden||reduced||navigator.connection?.saveData)return;
  if(!trailer){
    trailer=add($('scene'),'video');
    trailer.className='trailer';
    trailer.setAttribute('aria-hidden','true');
    trailer.muted=true;trailer.loop=true;trailer.playsInline=true;
    trailer.onplaying=()=>{
      if(mode!=='cover')return;
      $('scene').classList.remove('watch');$('scene').classList.add('teaser');
      trailer.hidden=false;
    };
    trailer.src=media(id+'-preview.mp4');
  }
  trailer.play().catch(()=>{});
}
function hidePreview(){
  if(!trailer)return;
  trailer.pause();trailer.hidden=true;
}
function wake(){
  document.body.classList.remove('quiet');
  hideAfter=playing?performance.now()+3400:Infinity;
}
function ui(){
  const shot=film.locate(time),chapter=chapters[shot.chapter];
  const tag=shot.chapter+'-'+shot.index+'-'+(shot.speaking?shot.line:'gap');
  if(tag!==previous){
    $('place').textContent=pad(shot.chapter+1)+'  /  '+chapter.title+'　·　'+shot.place;
    const caption=$('subtitle');
    caption.replaceChildren();
    if(shot.speaking){
      const speaker=chapter.speakers?.[shot.line];
      if(speaker&&speaker!=='旁白')add(caption,'b',speaker);
      caption.append(chapter.lines[shot.line]);
    }
    previous=tag;
  }
  if(!scrubbing)$('seek').value=time;
  $('seek').style.setProperty('--p',(time/duration*100)+'%');
  $('seek').setAttribute('aria-valuetext',clock(time)+' · '+chapter.title);
  const label=clock(time)+' / '+clock(duration);
  if(label!==$('clock').textContent)$('clock').textContent=label;
}
function pause(){
  revision++;playing=false;buffering=false;
  if(river)movie.pause();else score.stop();
  cancelAnimationFrame(request);badge('play','播放','play');wake();
}
function end(){
  pause();time=duration;ui();
  $('end').hidden=false;$('subtitle').textContent='';$('place').textContent='';
  document.querySelector('footer').hidden=true;
}
function closeFilm(){
  pause();mode=document.body.dataset.mode='cover';
  $('scene').classList.add('watch');$('scene').classList.remove('teaser');
  $('end').hidden=true;canvas.hidden=true;movie.hidden=true;notice('');time=0;
  preview();
}
// A normal shot change takes the preloaded set without interrupting either
// audio stem. Only stall the clock if a slow network exhausts the lookahead.
async function cut(at){
  const rev=revision;
  let held=false,resumeAt=at;
  const hold=setTimeout(()=>{
    if(rev!==revision)return;
    resumeAt=score.time??(performance.now()-started)/1000;
    held=true;score.stop();notice('正在缓冲…');
  },240);
  try{
    await stage.prepare(at);
    clearTimeout(hold);
    if(rev!==revision)return;
    if(held){notice('');await go(resumeAt,true);}
    else{stage.draw(at);ui();request=requestAnimationFrame(tick);}
  }catch{
    if(rev===revision){pause();notice('镜头加载失败，请轻点播放重试。');}
  }finally{clearTimeout(hold);}
}
function tick(){
  if(!playing||mode!=='film'||buffering)return;
  const stamp=river?movie.currentTime:(score.time??(performance.now()-started)/1000);
  time=Math.max(0,Math.min(duration,stamp));
  if(time>=duration){end();return;}
  if(!river){
    try{
      if(!stage.draw(time,true)){cut(time);return;}
    }catch{
      pause();notice('画面中断，请轻点播放重新载入。');return;
    }
  }
  ui();
  if(performance.now()>=hideAfter){
    hideAfter=Infinity;
    document.body.classList.add('quiet');
  }
  request=requestAnimationFrame(tick);
}
async function go(seconds,run){
  pause();hidePreview();const rev=revision;
  $('scene').classList.remove('teaser');$('scene').classList.add('watch');
  mode=document.body.dataset.mode='film';
  $('end').hidden=true;document.querySelector('footer').hidden=false;
  time=Math.max(0,Math.min(seconds,duration));
  if(time>=duration){end();return;}
  playing=run;buffering=true;previous=null;
  badge('play',run?'暂停':'播放',run?'pause':'play');
  ui();
  const delayed=setTimeout(()=>{if(rev===revision&&buffering)notice('正在载入画面…')},620);
  try{
    if(river){
      movie.hidden=false;
      if(!movie.src||movie.error)movie.src=feature;
      if(Math.abs(movie.currentTime-time)>.03)movie.currentTime=time;
      if(run)await movie.play();
    }else{
      canvas.hidden=false;
      // Start loading in parallel and resume Web Audio inside the gesture.
      // The narration starts once, after the frame is staged, even on a
      // cold cache or a seek that has to compile a new shader.
      const picture=(async()=>{
        await ensureStage();
        if(rev!==revision)return;
        await stage.prepare(time);
        if(rev!==revision)return;
        stage.draw(time);
        if(run)await new Promise(requestAnimationFrame);
      })();
      await Promise.all([picture,run?score.play(time,picture):null]);
    }
    if(rev!==revision)return;
    if($('notice').textContent==='正在载入画面…')notice('');
    buffering=false;started=performance.now()-time*1000;
    wake();if(run)request=requestAnimationFrame(tick);
  }catch(error){
    if(rev!==revision)return;
    pause();notice(river?'请轻点播放，或在史料中打开视频。':'画面加载失败，请检查网络后重新播放。');
    console.error(error);
  }finally{clearTimeout(delayed);}
}
function toggle(){
  if(!playing)return go(time===duration?0:time,true);
  // Ensure this shot has finished loading even if the viewer pauses
  // during a cut. The paused frame is drawn at full resolution.
  if(!river)return go(time,false);
  time=movie.currentTime;pause();ui();
}
function showSheet(sources){
  const box=$('body');box.replaceChildren();
  $('sheetTitle').textContent=sources?'史料与制作':'选择章节';
  const index=mode==='cover'?Math.max(0,nodeIndex):film.locate(time).chapter;
  const chapter=chapters[index];
  const resumeAfter=playing;
  if(playing)pause();
  let chosen=false;
  if(sources){
    add(box,'h3',chapter.title+' · '+chapter.date);add(box,'p',chapter.quote);
    add(box,'h3','历史依据');
    for(const [label,url] of film.sources){
      const link=add(box,'a',label+' ↗');link.href=url;link.target='_blank';link.rel='noopener noreferrer';
    }
    add(box,'h3','画面与声音');
    add(box,'p',id==='galileo'?'天体大小、间距及时间经过调整。木星及其卫星的视角用于示意，未按观测当日的星历复原。':film.note);
    const production={
      'zhang-qian':'程安、程平兄弟和随行者是虚构人物。人物原画和场景使用 AI 辅助绘制，马匹、双峰驼、丝绸与人物表演采用二维动画。',
      chibi:'船工和行旅为虚构角色。船只、人物和水面逐帧渲染为三维动画，远山与天空使用 AI 生成的背景画。',
      galileo:'镜头跟随虚构的学徒和同行，重现取球、举镜和记录观测的过程。角色没有采用历史人物的肖像。'
    };
    add(box,'p',production[id]);
    add(box,'p','人物对白为剧情创作。普通话旁白与分角色配音使用 Qwen3-TTS 合成。配乐和动作音效为本片制作。');
    if(id==='galileo'){
      add(box,'p','天体纹理与地形来自 NASA、JPL、JAXA 和 Solar System Scope（CC BY 4.0），经过裁切、重编码及着色处理。');
      const ref=add(box,'a','天体素材署名与许可 ↗');ref.href='./reels/galileo/CREDITS.md';ref.target='_blank';
      const sets=add(box,'a','建筑与器物材质来源 ↗');sets.href='./reels/apprentice/CREDITS.md';sets.target='_blank';
    }
    if(river){const download=add(box,'a','下载《赤壁之战》 MP4');download.href=feature;download.download='舆时·赤壁之战.mp4';}
    const old=add(box,'a','打开旧版交互现场 ↗');old.href='./interactive.html'+location.search;
  }else chapters.forEach((c,i)=>{
    const b=add(box,'button');add(b,'span',pad(i+1));b.append(c.title);add(b,'time',clock(i*length));
    b.setAttribute('aria-current',String(index===i));
    b.onclick=()=>{chosen=true;$('sheet').close();go(i*length,true)};
  });
  $('sheet').onclose=()=>{if(!chosen&&resumeAfter)go(time,true)};
  $('sheet').showModal();$('sheet').scrollTop=0;
}
$('sources').onclick=()=>showSheet(true);
document.querySelectorAll('[data-chapters]').forEach(b=>b.onclick=()=>showSheet(false));
$('close').onclick=()=>$('sheet').close();
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))$('sheet').close()});
$('exit').onclick=closeFilm;
$('start').onclick=$('repeat').onclick=()=>go(0,true);
$('linked').onclick=()=>go(nodeIndex*length,true);
$('play').onclick=toggle;
$('next').onclick=()=>go(length*(film.locate(time).chapter+1),true);
$('sub').onclick=()=>{
  $('subtitle').hidden=!$('subtitle').hidden;
  $('sub').setAttribute('aria-pressed',String(!$('subtitle').hidden));wake();
};
$('audio').onclick=()=>{
  muted=!muted;
  if(river)movie.muted=muted;
  else for(const stem of ['music','voice','foley'])score.mute(stem,muted);
  badge('audio',muted?'开启声音':'静音',muted?'mute':'audio');wake();
};
$('seek').oninput=()=>{
  if(!scrubbing){resume=playing;pause();scrubbing=true;}
  time=Number($('seek').value);ui();
};
$('seek').onchange=()=>{scrubbing=false;go(Number($('seek').value),resume)};
$('seek').onpointercancel=()=>{if(scrubbing)$('seek').onchange()};
$('expand').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
    else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
    else if(river&&mode==='film'&&movie.webkitEnterFullscreen)movie.webkitEnterFullscreen();
    else notice('此浏览器可横屏观看');
  }catch{notice('浏览器暂不支持全屏')}
};
document.addEventListener('fullscreenchange',()=>{
  const on=!!document.fullscreenElement;
  badge('expand',on?'退出全屏':'进入全屏',on?'shrink':'expand');
});
// Keep a control under the finger until the browser dispatches click,
// including when a heavy frame delays pointerup on touch devices.
$('house').addEventListener('pointerdown',e=>{
  if(mode==='film'&&e.target.closest('button,header,footer,input,a'))wake();
});
$('house').addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&mode==='film')wake()});
$('house').addEventListener('click',e=>{
  if(mode!=='film'||!$('end').hidden||e.target.closest('button,header,footer,a'))return;
  const touch=e.pointerType==='touch'||matchMedia('(pointer: coarse)').matches;
  if(touch&&playing&&document.body.classList.contains('quiet'))wake();
  else toggle();
});
document.addEventListener('keydown',e=>{
  if($('sheet').open)return;
  if(mode==='film')wake();
  if(e.key==='Escape'&&mode==='film'){closeFilm();return;}
  if(e.target.matches('input,button,a')&&e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  if(e.target.matches('input'))return;
  if(e.code==='Space'){e.preventDefault();mode==='cover'?go(0,true):toggle();}
  if(mode==='film'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
    e.preventDefault();go(time+(e.key==='ArrowLeft'?-5:5),playing);
  }
});
function redrawPaused(){
  if(!river&&!document.hidden&&!playing&&!scrubbing&&!buffering&&mode==='film'&&$('end').hidden)go(time,false);
}
addEventListener('resize',redrawPaused);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(playing)pause();
    trailer?.pause();
  }else if(mode==='cover')preview();
  else redrawPaused();
});
addEventListener('pageshow',e=>{
  if(e.persisted){if(mode==='cover')preview();else redrawPaused();}
});
window.addEventListener('pagehide',e=>{pause();trailer?.pause();if(!e.persisted)stage?.dispose()});
init();
