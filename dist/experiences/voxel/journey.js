(() => {
'use strict';
// The companion contains every map, soundtrack, and scene. The online entry
// redirects to the main atlas before any of these resources are requested.
if(!window.JOURNEY_EMBED)return;
const $=id=>document.getElementById(id);
const catalogue=window.ATLAS_JOURNEYS,keys=Object.keys(catalogue);
const options=window.JOURNEY_FILES,pictures=options.map;
const colors=['#ffdc87','#95eaff','#ffaf84'];
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const two=n=>String(n).padStart(2,'0'),clamp=(x,a,b)=>Math.min(b,Math.max(x,a));
const panel=$('panel'),stops=$('stops'),sheet=$('drawer'),contents=$('contents');
const board=$('trail'),ctx=board.getContext('2d');
const stepTitle=s=>s.title||s.chapter?.title||s.place;
const text=(tag,content,cls)=>{const e=document.createElement(tag);e.textContent=content;if(cls)e.className=cls;return e};
const watched=new Map(keys.map(key=>[key,new Set()]));
$('back').href=window.JOURNEY_EMBED.back;
$('back').title='在线舆时地图';
function measure(){document.documentElement.style.setProperty('--panel',Math.ceil(panel.getBoundingClientRect().height)+'px')}
new ResizeObserver(()=>requestAnimationFrame(measure)).observe(panel);
let id,project,film,steps,size,viewed,globe;
let index=0,progress=0,arrived=false,tour=false,advanceTimer=0,frame=0,opened=false;
let position;
function fit(points,limit,margin=.77){
 const bb=$('bounds').getBoundingClientRect(),w=Math.max(1,bb.width),h=Math.max(1,bb.height),short=Math.min(w,h);
 const box=axis=>{const a=points.map(p=>p[axis]);return [Math.min(...a),Math.max(...a)]};
 const [x0,x1]=box(0),[y0,y1]=box(1),lat=(y0+y1)*.5;
 const scale=.45*Math.PI/180*short;
 const z=Math.min(limit,margin*w/(scale*Math.max(.05,(x1-x0)*Math.cos(lat*Math.PI/180))),margin*h/(scale*Math.max(.05,y1-y0)));
 return [(x0+x1)*.5,lat+(x1-x0>30?1.3:0),clamp(z,.9,61)]
}
function focus(all=false,animate=true){
 const s=steps[index];
 const points=all?steps.map(stop=>stop.point):[s.point,...s.path];
 const limit=id==='zhang-qian'?(all?4.8:6.6):(all?32:42);
 globe.focus(...fit(points,limit,all?.75:.62),animate&&motion);
}
// Waypoints drive just one travelling marker. Its speed follows the length of
// each leg, and there is no persistent trail or advance preview of later stops.
function markerAt(step){
 const segments=[];
 let total=0;
 for(let i=1;i<step.path.length;i++){
   const [x,y]=step.path[i-1],[lon,lat]=step.path[i];
   const dx=lon-x,dy=lat-y,length=Math.hypot(dx*Math.cos((lat+y)*Math.PI/360),dy);
   if(!length)continue;
   segments.push({x,y,dx,dy,length,offset:total});
   total+=length;
 }
 return u=>{
   const distance=total*u;
   for(const {x,y,dx,dy,length,offset} of segments){
     if(distance>=offset+length)continue;
     const q=(distance-offset)/length;
     return [x+q*dx,y+q*dy];
   }
   return step.point;
 };
}
function paint(){
 if(!globe||opened||!position)return;
 const v=globe.getView(),ratio=Math.min(devicePixelRatio||1,2),w=v.width,h=v.height;
 const W=Math.round(w*ratio),H=Math.round(h*ratio);
 if(board.width!==W||board.height!==H){board.width=W;board.height=H}
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 if(!v.ready)return;
 const s=steps[index],accent=colors[s.shade],p=globe.project(...position(progress));
 const limit=panel.getBoundingClientRect().top;
 if(!p.visible||p.z<.1||p.y>limit)return;
 const travelling=progress<1&&s.path.length>1;
 ctx.beginPath();ctx.arc(p.x,p.y,13+5*Math.sin(progress*Math.PI),0,Math.PI*2);
 ctx.fillStyle=accent+'46';ctx.fill();ctx.strokeStyle=accent;ctx.lineWidth=1.25;ctx.stroke();
 ctx.beginPath();ctx.arc(p.x,p.y,travelling?5:7,0,Math.PI*2);ctx.fillStyle=travelling?'#fff':accent;ctx.fill();
 ctx.lineWidth=2;ctx.strokeStyle='#0c2231';ctx.stroke();
 if(travelling)return;
 const boxes=Array.from(document.querySelectorAll('.zoom,#atlas .top .group,#atlas .top nav'),e=>e.getBoundingClientRect());
 const label=s.place.split(' · ')[0],fontSize=w<620?15:18;
 ctx.font='600 '+fontSize+'px "PingFang SC","Microsoft YaHei",sans-serif';
 const bw=ctx.measureText(label).width+20,bh=fontSize+13;
 for(const [dx,dy] of [[-bw/2,-bh-20],[19,-bh/2],[-bw-19,-bh/2],[-bw/2,19],[13,-bh-9],[-bw-13,-bh-9],[12,12],[-bw-12,12]]){
   const x=Math.round(p.x+dx),y=Math.round(p.y+dy);
   if(y<54||y+bh>limit-7||x<6||x+bw>w-8)continue;
   if(boxes.some(b=>b.left<x+bw+4&&b.right>x-4&&b.top<y+bh+3&&b.bottom>y-3))continue;
   ctx.beginPath();ctx.roundRect(x,y,bw,bh,7);ctx.fillStyle=accent;ctx.fill();
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#132130';ctx.fillText(label,x+bw*.5,y+bh*.5+1);break
 }
}
function updateTour(v){
 clearTimeout(advanceTimer);tour=v;
 $('tour').querySelector('use').setAttribute('href',v?'#pause':'#go');
 $('tour').querySelector('span').textContent=v?'暂停轨迹':'播放轨迹';
 $('tour').setAttribute('aria-label',v?'暂停轨迹':'播放完整轨迹');
 $('tour').setAttribute('aria-pressed',String(v))
}
function schedule(){
 clearTimeout(advanceTimer);if(!tour||!arrived||opened||document.hidden||sheet.open)return;
 if(index===size-1){updateTour(false);return}
 advanceTimer=setTimeout(()=>go(index+1),steps[index].chapter?3900:3100)
}
function state(){
 const s=steps[index],canPlay=arrived&&!!s.chapter;
 $('launch').hidden=!canPlay;
 $('launchText').textContent=viewed.has(index)?'重播场景':'播放场景';
 $('step').classList.toggle('gold',!canPlay);
 $('stepText').textContent=index===size-1?'重走全程':'前往下一站';
 $('step').disabled=!arrived;
 $('forward').disabled=index===size-1;$('previous').disabled=index===0;
 $('actor').textContent=(arrived?s.actor:'正在定位…');
 $('actor').style.setProperty('--route',colors[s.shade]);
 $('when').textContent=s.date;$('heading').textContent=stepTitle(s);$('place').textContent=s.place;
 $('summary').textContent=s.story;$('count').textContent=two(index+1)+' / '+size;
 for(const [i,b] of Array.from(stops.children).entries()){
   b.classList.toggle('past',i<index);b.classList.toggle('seen',viewed.has(i));
   if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
 }
 stops.style.setProperty('--progress',(Math.max(0,index-1+progress)/(size-1)*100)+'%');
 measure()
}
function go(next,first=false){
 if(next<0||next>=size||opened)return;
 cancelAnimationFrame(frame);clearTimeout(advanceTimer);
 index=next;const s=steps[index];
 position=markerAt(s);progress=0;arrived=false;state();paint();
 let started=0;const duration=motion?(s.path.length?2120:first?1830:980):0;
 if(first)globe.focus(project.home[0],project.home[1],motion?1:project.home[2],false);
 let zoomed=false;
 function move(now){
   if(!globe.getView().ready){
     if(globe.getView().textureError){$('status').hidden=false;$('status').textContent='地形未能载入 · 点此重试';$('status').onclick=()=>globe.retryTextures()}
     frame=requestAnimationFrame(move);return
   }
   $('status').hidden=true;
   if(!started)started=now;
   if(!zoomed&&(now-started>(first?370:0)||!duration)){
     zoomed=true;focus()
   }
   const u=duration?clamp((now-started)/duration,0,1):1;
   progress=u*u*(3-2*u);
   stops.style.setProperty('--progress',(Math.max(0,index-1+progress)/(size-1)*100)+'%');
   paint();
   if(u<1){frame=requestAnimationFrame(move);return}
   arrived=true;state();schedule()
 }
 frame=requestAnimationFrame(move)
}
function manual(i){updateTour(false);go(i)}
function begin(){updateTour(true);go(0,true)}
$('tour').onclick=()=>{if(tour){updateTour(false);return}if(index===size-1)begin();else{updateTour(true);if(arrived)go(index+1)}};
$('step').onclick=()=>index===size-1?begin():manual(index+1);
$('previous').onclick=()=>manual(index-1);$('forward').onclick=()=>manual(index+1);
$('fit').onclick=()=>focus(true);$('locate').onclick=()=>focus(false);
$('plus').onclick=()=>globe.zoomBy(1.38);$('minus').onclick=()=>globe.zoomBy(1/1.38);
function populateStops(){
 stops.replaceChildren();
 stops.style.setProperty('--inset',50/size+'%');
 for(const s of steps){
   const b=document.createElement('button');b.title=two(s.i+1)+' · '+s.date+' · '+stepTitle(s)+(s.chapter?' · 有动画':'');
   b.setAttribute('aria-label',b.title);b.append(document.createElement('i'));b.dataset.stop=s.i+1;
   b.classList.toggle('scene',!!s.chapter);b.onclick=()=>manual(s.i);stops.append(b)
 }
}
function modal(what){
 updateTour(false);contents.replaceChildren();
 const ref=what==='sources',only=what==='choose';
 $('drawerTitle').textContent=ref?'史料与说明':only?'选择场景':'完整行程';
 if(ref){
   contents.append(text('p',steps[index].chapter?.quote||steps[index].story),text('p',project.note),
     text('p','地图上的光点用于提示位置和移动方向，不代表精确行程。动画中的人物和对白为虚构，真实人物通过地名、时间与旁白交代。'));
   const sources=[...film.sources];
   if(id==='chibi')sources.push(['陈寿《三国志 · 吕蒙传》','https://zh.wikisource.org/zh-hans/三國志/卷54']);
   if(id==='galileo'||id==='chibi')sources.push([(id==='galileo'?'意大利':'荆州')+'地形 · NOAA NCEI ETOPO 2022','https://doi.org/10.25921/fd45-gt74']);
   sources.push(['地形数据 · Natural Earth','https://www.naturalearthdata.com/downloads/10m-raster-data/10m-cross-blend-hypso/']);
   for(const [title,link] of sources){const a=text('a',title+' ↗');a.href=link;a.target='_blank';a.rel='noreferrer';contents.append(a)}
 }else{
   const tabs=text('div','','projects');
   for(const key of keys){
     const a=text('a',catalogue[key].kind+' · '+({'galileo':'伽利略','chibi':'赤壁','zhang-qian':'张骞'})[key]);
     a.href='#'+key;
     if(key===id)a.setAttribute('aria-current','page');
     a.onclick=()=>sheet.close();
     tabs.append(a)
   }
   contents.append(tabs,text('p',only?'选择事件后，先在地球上定位，再点「播放场景」。':'菱形标示有动画的事件，圆点交代沿途变化。点击时间点可前往对应地点。'));
   const play=text('button','播放完整轨迹','gold');play.onclick=()=>{sheet.close();begin()};contents.append(play);
   for(const s of steps){
     if(only&&!s.chapter)continue;
     const b=text('button','','item'),wrap=text('span',stepTitle(s));
     wrap.append(text('small',s.date+' · '+s.place));
     b.append(wrap,text('em',s.chapter?(viewed.has(s.i)?'看过 · 18 秒':'动画 · 18 秒'):'轨迹'));
     if(index===s.i)b.setAttribute('aria-current','step');
     b.dataset.stop=s.i+1;if(s.chapter)b.dataset.chapter=s.chapter.id;
     b.onclick=()=>{sheet.close();manual(s.i)};contents.append(b)
   }
 }
 sheet.showModal();sheet.scrollTop=0;
}
$('menu').onclick=()=>modal('all');$('reference').onclick=()=>modal('sources');$('close').onclick=()=>sheet.close();
sheet.onclick=e=>{if(e.target===sheet){const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close()}};
const full=async()=>{const root=document.documentElement;try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else await(root.requestFullscreen||root.webkitRequestFullscreen).call(root)
}catch{if(opened)$('clean').click()}};
$('full').onclick=$('cinemaFull').onclick=full;
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('full').hidden=true;
$('launch').onclick=()=>{
 const s=steps[index];if(!s.chapter||!arrived||opened)return;
 opened=true;updateTour(false);
 const source='./voxel/audio/'+id+'-'+s.id+'.mp3';
 window.playVoxelChapter({id,step:s,chapter:s.chapter,audio:options[source],scripts:()=>{},
   leave(seen,continueTrip){
     if(seen)viewed.add(index);
     opened=false;state();globe.resize();paint();
     if(continueTrip&&index+1<size)go(index+1);else $('launch').focus({preventScroll:true})
   },last:index===size-1});
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(advanceTimer);else schedule()});
window.addEventListener('keydown',e=>{
 if(opened||sheet.open||e.target===$('earth'))return;
 if(e.key==='ArrowLeft'&&index>0)manual(index-1);
 if(e.key==='ArrowRight'&&index<size-1)manual(index+1)
});

// Keep the in-memory film and audio assets as the reader switches works.
// Only the terrain renderer needs to be recreated for a different detail map.
function openProject(){
 const params=new URLSearchParams(location.hash?'':location.search);
 const request=location.hash.slice(1)||params.get('event');
 const key=keys.includes(request)?request:keys[0];
 if(key===id)return;
 if(opened)$('exit').click();
 sheet.close();cancelAnimationFrame(frame);clearTimeout(advanceTimer);
 globe?.destroy();globe=null;
 id=key;project=catalogue[id];viewed=watched.get(id);
 film=window.atlasEpisodes.find(f=>f.id===id);
 steps=project.steps.map((s,i)=>({...s,i,chapter:film.chapters.find(c=>c.id===s.id)}));
 size=steps.length;
 document.title=project.name+' · 舆时';
 $('series').textContent='舆时  /  '+project.kind+'   ·   '+project.span;
 $('name').textContent=project.name;
 populateStops();
 measure();
 const [detailTexture,detailBounds]=id==='galileo'?[pictures[3],[4,37,19,49]]
   :id==='chibi'?[pictures[4],[106,24,120,36]]:[pictures[2],[75,15,135,55]];
 globe=window.createAtlasGlobe({canvas:$('earth'),overlay:$('hydro'),framing:$('bounds'),
   home:[project.home[0],project.home[1],1],maxZoom:65,rivers:window.GLOBE_RIVERS,lakes:window.GLOBE_LAKES,
   previewTexture:pictures[0],texture:pictures[1],detailTexture,detailBounds,onMove:paint});
 const node=params.get('node')||params.get('chapter')||'';
 const which=steps.findIndex(s=>s.node===node||s.chapter?.node===node||s.id===node);
 const entry=which>=0?which:clamp(Math.trunc(+params.get('stop')||1),1,size)-1;
 const mode=params.get('mode');
 updateTour(mode==='tour');
 go(mode==='tour'?0:entry,true);
 if(mode==='choose')modal('choose')
}
window.addEventListener('hashchange',openProject);
openProject();
})();
