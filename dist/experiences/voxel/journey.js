(async() => {
'use strict';
const $=id=>document.getElementById(id);
const url=new URL(location.href),params=url.searchParams;
const catalogue=window.ATLAS_JOURNEYS;
// General channel tracks draw only the historical points we can source. No
// scene id is supplied for an item unless it has a produced film.
async function loadTrack(trackID){
 const names=['world-navigation','civilization-events','war-tracks','person-tracks','campaign-context','collective-events','channel-catalog'];
 if(!window.ATLAS_CHANNELS){
   await Promise.all(names.map(n=>new Promise((ok,bad)=>{
     const js=document.createElement('script'),key='../globe/'+n+'.js';
     js.async=false;js.src=window.JOURNEY_FILES?.[key]||key;
     js.onload=ok;js.onerror=bad;document.head.append(js)
   })));
 }
 const track=window.ATLAS_CHANNELS.trackById.get(trackID);
 if(!track||track.nodes.length<2)throw Error('Unknown track');
 const year=n=>(n<0?'前':'')+Math.abs(n)+' 年',kind={war:'战争',person:'人物',event:'事件'}[track.kind];
 const points=[...track.nodes],context=window.ATLAS_CAMPAIGN_CONTEXT?.[track.id]||[];
 for(const [from,to,place,x,y,area,detail,source,sourceUrl] of context){
   if(points.some(s=>s.year===from))continue;
   points.push({year:from,location:[x,y],title:place+' · 阶段概况',detail,source,sourceUrl,area,place,range:year(from)+' — '+year(to)})
 }
 points.sort((a,b)=>a.year-b.year);
 const first=points[0],last=points.at(-1);
 const span=first.year===last.year?year(first.year):year(first.year)+' — '+year(last.year);
 const route={name:track.name,kind,span,home:[...first.location,1.5],
   note:track.kind==='event'?'按时间查看事件的发生地和受到影响的地区。各站位置仅表示相关地点。':'按已收录的时间点演示。'+(track.kind==='war'?'连线表示战事发生的先后，跨年空白并不代表连续交战。':'连线仅表示地点的先后关系，不代表经考证的精确路线。'),
   steps:points.map((s,i)=>({title:s.title,date:s.range||(s.approximate?'约':'')+year(s.year),point:s.location,place:s.place,
     actor:track.kind==='war'?'战区变迁':track.kind==='event'?'事件进程':'人物轨迹',path:i&&track.kind!=='event'?[points[i-1].location,s.location]:[],story:s.detail,shade:0,
     source:s.source,url:s.sourceUrl}))};
 return route;
}
const offline=window.JOURNEY_EMBED;
const options=window.JOURNEY_FILES||{};
const originalKeys=Object.keys(catalogue);
const trackID=offline?null:params.get('track');
const request=offline?(location.hash.slice(1)||params.get('event')):params.get('event');
const id=originalKeys.includes(request)?request:originalKeys[0];
let project=catalogue[id];
if(trackID&&!offline){
 try{project=await loadTrack(trackID)}
 catch(e){$('status').textContent='无法读取这条轨迹，点此重新加载';$('status').onclick=()=>location.reload();$('status').hidden=false;return}
}
const film=trackID?{chapters:[]}:window.atlasEpisodes.find(f=>f.id===id),keys=originalKeys;
const steps=project.steps.map((s,i)=>({...s,i,chapter:film.chapters.find(c=>c.id===s.id)}));
const longitudes=steps.map(s=>s.point[0]);
const wideTrack=trackID&&Math.max(...longitudes)-Math.min(...longitudes)>=100;
const size=steps.length,colors=['#ffdc87','#95eaff','#ffaf84'];
const viewed=new Set(),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const two=n=>String(n).padStart(2,'0'),clamp=(x,a,b)=>Math.min(b,Math.max(x,a));
const panel=$('panel'),stops=$('stops'),sheet=$('drawer'),contents=$('contents');
const board=$('trail'),ctx=board.getContext('2d');

const pictures=options.map||['../assets/geo/globe/earth-preview.webp','../assets/geo/globe/earth.webp','../assets/geo/globe/earth-asia.webp'];
const italian=!trackID&&id==='galileo',jingzhou=!trackID&&id==='chibi';
const [detailTexture,detailBounds]=italian ? [pictures[3]||'./voxel/italy.webp',[4,37,19,49]]
  :jingzhou ? [pictures[4]||'./voxel/jingzhou.webp',[106,24,120,36]]
  :[pictures[2],[75,15,135,55]];
const sceneCache=new Map();
window.VOXEL_SCENES=window.VOXEL_SCENES||{};
let index=0,globe,progress=0,arrived=false,flight=0,tour=false,advanceTimer=0,frame=0,opened=false,hits=[];

const stepTitle=s=>s.title||s.chapter?.title||s.place;
const text=(tag,content,cls)=>{const e=document.createElement(tag);e.textContent=content;if(cls)e.className=cls;return e};
const timeAt=(n)=>steps.findIndex(s=>s.node===n||s.chapter?.node===n||s.id&&s.id===n);
const link=new URL('../',url);
if(params.get('return')){
  try{const back=new URL(params.get('return'),url);if(back.origin===link.origin&&[link.pathname,link.pathname+'index.html'].includes(back.pathname))$('back').href=back.href}catch{}
}
if(offline){$('back').href=offline.back;$('back').title='在线舆时地图'}
document.title=project.name+' · 舆时';
$('series').textContent='舆时  /  '+project.kind+'   ·   '+project.span;
$('name').textContent=project.name;
const ready=()=>globe?.getView().ready;
function measure(){document.documentElement.style.setProperty('--panel',Math.ceil(panel.getBoundingClientRect().height)+'px')}
new ResizeObserver(()=>requestAnimationFrame(measure)).observe(panel);
function fit(points,limit,margin=.77){
 const bb=$('bounds').getBoundingClientRect(),w=Math.max(1,bb.width),h=Math.max(1,bb.height),short=Math.min(w,h);
 const box=axis=>{const a=points.map(p=>p[axis]);return [Math.min(...a),Math.max(...a)]};
 const [x0,x1]=box(0),[y0,y1]=box(1),lat=(y0+y1)*.5;
 const scale=.45*Math.PI/180*short;
 const z=Math.min(limit,margin*w/(scale*Math.max(.05,(x1-x0)*Math.cos(lat*Math.PI/180))),margin*h/(scale*Math.max(.05,y1-y0)));
 return [(x0+x1)*.5,lat+(x1-x0>30?1.3:0),clamp(z,.9,61)]
}
function focus(all=false,animate=true){
 const s=steps[index],points=steps.flatMap(s=>s.path.concat([s.point]));
 const entire=fit(points,trackID?14:id==='zhang-qian'?4.8:32,.75);
 const region=fit([s.point,...s.path],trackID?14:id==='zhang-qian'?6.6:42,.62);
 const distant=trackID&&s.path.some(([lon])=>Math.abs(s.point[0]-lon)>90);
 const view=all?entire:distant?[...s.point,1.5]:region;
 globe.focus(...view,animate&&motion);
}
function routePath(points,amount,shade,level){
 if(points.length<2||!amount)return;
 const parts=[],segments=[];
 let len=0;
 for(let j=1;j<points.length;j++){
   const a=points[j-1],b=points[j].slice();
   if(Math.abs(b[0]-a[0])>180)b[0]+=b[0]<a[0]?360:-360;
   const d=Math.hypot((b[0]-a[0])*.8,b[1]-a[1]);
   if(d>0){segments.push([a,b,d]);len+=d}
 }
 if(!len)return;
 let remainder=amount*len;
 for(const [a,b,d] of segments){
   const units=Math.ceil(d*2)+6,t=clamp(remainder/d,0,1);
   for(let k=0;k<=units;k++){
     const u=t*k/units;
     parts.push(globe.project(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u));
   }
   remainder-=d;if(remainder<=0)break;
 }
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 ctx.beginPath();
 for(let j=0;j<parts.length;j++){
   const a=parts[j],b=parts[j-1];
   if(a.z<.01)continue;
   if(!b||b.z<.01)ctx.moveTo(a.x,a.y);else ctx.lineTo(a.x,a.y);
 }
 const light=level===2;
 ctx.globalAlpha=level===0?.53:light?1:.82;ctx.lineWidth=light?7:level?5:4;
 if(!level||trackID&&project.kind==='战争')ctx.setLineDash([3,7]);
 ctx.strokeStyle='#051424d6';ctx.stroke();ctx.lineWidth=light?3.6:level?2.4:1.6;ctx.strokeStyle=colors[shade];ctx.stroke();
 ctx.setLineDash([]);
 const n=Math.floor(parts.length*.6),p=parts[n],b=parts[n-1];
 if(!trackID&&level&&p.visible&&b&&Math.hypot(p.x-parts[0].x,p.y-parts[0].y)>28){
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.y-b.y,p.x-b.x));
   ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-5,6);ctx.lineTo(-2,0);ctx.lineTo(-5,-6);ctx.closePath();
   ctx.strokeStyle='#162632';ctx.lineWidth=1.25;ctx.fillStyle=colors[shade];ctx.stroke();ctx.fill();ctx.restore()
 }
 const head=parts.at(-1);
 if(light&&head?.visible&&amount<1)dot(head,5,'#fff',colors[shade],14);
 ctx.restore()
}
function dot(p,r,fill,halo,outer){
 if(outer){ctx.beginPath();ctx.arc(p.x,p.y,outer,0,Math.PI*2);ctx.fillStyle=halo+'46';ctx.fill();ctx.strokeStyle=halo;ctx.lineWidth=1.25;ctx.stroke()}
 ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
 ctx.lineWidth=2;ctx.strokeStyle='#0c2231';ctx.stroke()
}
function paint(){
 if(!globe||opened)return;
 const v=globe.getView(),ratio=Math.min(devicePixelRatio||1,2),w=v.width,h=v.height;
 const W=Math.round(w*ratio),H=Math.round(h*ratio);
 if(board.width!==W||board.height!==H){board.width=W;board.height=H}
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);hits=[];
 if(!v.ready)return;
 for(let i=index+1;i<size;i++)routePath(steps[i].path,1,steps[i].shade,0);
 for(let i=0;i<index;i++)routePath(steps[i].path,1,steps[i].shade,1);
 const s=steps[index],accent=colors[s.shade];
 routePath(s.path,progress,s.shade,2);
 const tools=document.querySelector('.zoom').getBoundingClientRect();
 const places=new Set(),boxes=[[tools.left-3,tools.top,tools.right,tools.bottom]],labels=[],limit=panel.getBoundingClientRect().top;
 for(const control of document.querySelectorAll('#atlas .top .group,#atlas .top nav')){
   const r=control.getBoundingClientRect();boxes.push([r.left,r.top,r.right,r.bottom]);
 }
 const byDistance=[...steps].sort((a,b)=>Math.abs(a.i-index)-Math.abs(b.i-index));
 // Give the current place the first choice of label placement, including same-city chapters.
 for(const item of byDistance){
   const key=item.point.join('/');if(places.has(key))continue;places.add(key);
   const p=globe.project(...item.point),active=item===s;
   if(!p.visible||p.z<.10||p.y>limit)continue;
   if(!active&&labels.some(x=>Math.hypot(x.p.x-p.x,x.p.y-p.y)<14))continue;
   labels.push({item,p,active});boxes.push([p.x-9,p.y-9,p.x+9,p.y+9]);
   const color=active?accent:item.i<index?colors[item.shade]:'#f2f4ee';
   dot(p,active?7:4,color,color,active?13+5*Math.sin(progress*Math.PI):0);
   hits.push([p.x-12,p.y-12,p.x+12,p.y+12,item.i])
 }
 const compact=w<620;
 for(const {item,p,active} of labels){
   const label=item.place.split(' · ')[0].slice(0,16),fontSize=active?(compact?15:18):(compact?12:14);
   ctx.font=(active?'600 ':'500 ')+fontSize+'px "PingFang SC","Microsoft YaHei",sans-serif';
   let bw=ctx.measureText(label).width+20,bh=fontSize+13;
   for(const [dx,dy] of [[0,-bh-20],[15,-bh/2],[-bw-15,-bh/2],[0,19],[13,-bh-9],[-bw-13,-bh-9],[12,12],[-bw-12,12]]){
     const x=Math.round(p.x+(dx||-bw/2)),y=Math.round(p.y+dy);
     if(y<54||y+bh>limit-7||x<6||x+bw>w-8)continue;
     if(boxes.some(([l,t,r,b])=>l<x+bw+4&&r>x-4&&t<y+bh+3&&b>y-3))continue;
     boxes.push([x,y,x+bw,y+bh]);hits.push([x,y,x+bw,y+bh,item.i]);
     ctx.beginPath();ctx.roundRect(x,y,bw,bh,7);ctx.fillStyle=active?accent:'#06192ad9';ctx.fill();
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=active?'#132130':'#fff5dd';ctx.fillText(label,x+bw*.5,y+bh*.5+1);break
   }
 }
}
function picked(pt){
 if(!pt||opened)return;
 const hit=hits.find(([x,y,r,b])=>pt.x>=x&&pt.x<=r&&pt.y>=y&&pt.y<=b);
 if(hit){manual(hit[4])}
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
function save(){
 if(offline)return;
 if(!trackID)url.searchParams.set('event',id);url.searchParams.set('stop',String(index+1));
 for(const k of ['node','chapter','mode'])url.searchParams.delete(k);
 history.replaceState(null,'',url.href)
}
function go(next,first=false){
 if(next<0||next>=size||opened)return;
 cancelAnimationFrame(frame);clearTimeout(advanceTimer);
 index=next;const s=steps[index];
 progress=0;arrived=false;state();save();
 let started=0;const duration=motion?(s.path.length?2120:first?1830:980):0;
 if(first)globe.focus(project.home[0],project.home[1],motion?1:project.home[2],false);
 const token=++flight;
 let zoomed=false;
 function move(now){
   if(token!==flight)return;
   if(!ready()){
     if(globe.getView().textureError){$('status').hidden=false;$('status').textContent='地形未能载入 · 点此重试';$('status').onclick=()=>globe.retryTextures()}
     frame=requestAnimationFrame(move);return
   }
   $('status').hidden=true;
   if(!started)started=now;
   if(!zoomed&&(now-started>(first?370:0)||!duration)){
     zoomed=true;focus(first&&!s.path.length&&!wideTrack)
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
stops.style.setProperty('--inset',50/size+'%');
for(const s of steps){
 const b=document.createElement('button');b.title=two(s.i+1)+' · '+s.date+' · '+stepTitle(s)+(s.chapter?' · 有动画':'');
 b.setAttribute('aria-label',b.title);b.append(document.createElement('i'));b.dataset.stop=s.i+1;
 b.classList.toggle('scene',!!s.chapter);b.onclick=()=>manual(s.i);stops.append(b)
}
function modal(what){
 updateTour(false);contents.replaceChildren();
 const ref=what==='sources',only=what==='choose';
 $('drawerTitle').textContent=ref?'史料与说明':only?'选择场景':'完整行程';
 if(ref){
   contents.append(text('p',steps[index].chapter?.quote||steps[index].story),text('p',project.note),
     ...(trackID?[]:[text('p','路线表示先后与方向。动画中的人物和对白为虚构，真实人物通过地名、时间与旁白交代。')]));
   const sources=trackID?[[steps[index].source,steps[index].url]]:[...film.sources];
   if(!trackID&&id==='chibi')sources.push(['陈寿《三国志 · 吕蒙传》','https://zh.wikisource.org/zh-hans/三國志/卷54']);
   if(italian||jingzhou)sources.push([(italian?'意大利':'荆州')+'地形 · NOAA NCEI ETOPO 2022','https://doi.org/10.25921/fd45-gt74']);
   sources.push(['地形数据 · Natural Earth','https://www.naturalearthdata.com/downloads/10m-raster-data/10m-cross-blend-hypso/']);
   if(!offline){const a=text('a','下载三个项目的离线版');a.href='./offline.html';a.download='舆时·历史轨迹.html';contents.append(a)}
   for(const [title,link] of sources){const a=text('a',title+' ↗');a.href=link;a.target='_blank';a.rel='noreferrer';contents.append(a)}
 }else{
   const tabs=text('div','','projects');
   for(const key of keys){
     const dest=new URL(location.href);dest.searchParams.set('event',key);
     for(const k of ['node','mode','chapter','stop','track'])dest.searchParams.delete(k);
     const a=text('a',catalogue[key].kind+' · '+({'galileo':'伽利略','chibi':'赤壁','zhang-qian':'张骞'})[key]);a.href=dest.href;
     if(offline)a.onclick=ev=>{ev.preventDefault();location.hash=key;location.reload()};
     if(key===id&&!trackID)a.setAttribute('aria-current','page');tabs.append(a)
   }
   contents.append(tabs,text('p',trackID?project.note:only?'选择事件后，先在地球上定位，再点「播放场景」。':'菱形标示有动画的事件，圆点交代沿途变化。点击时间点可前往对应地点。'));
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
function loadJS(name){
 if(sceneCache.has(name))return sceneCache.get(name);
 const job=new Promise((resolve,reject)=>{
  const js=document.createElement('script');js.src=options[name]||name;
  js.onload=resolve;js.onerror=()=>{sceneCache.delete(name);js.remove();reject(Error('场景文件未载入'))};
  document.head.append(js)
 });
 sceneCache.set(name,job);return job
}
$('launch').onclick=()=>{
 const s=steps[index];if(!s.chapter||!arrived||opened)return;
 opened=true;updateTour(false);
 const source='./voxel/audio/'+id+'-'+s.id+'.mp3';
 const scripts=()=>Promise.all([window.THREE||loadJS('./three.min.js'),window.VOXEL_SCENES[id]||loadJS('./voxel/'+id+'.js')]);
 window.playVoxelChapter({id,step:s,chapter:s.chapter,audio:options[source]||source,scripts,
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
measure();
globe=window.createAtlasGlobe({canvas:$('earth'),overlay:$('hydro'),framing:$('bounds'),
 home:[project.home[0],project.home[1],1],maxZoom:65,rivers:window.GLOBE_RIVERS,lakes:window.GLOBE_LAKES,
 previewTexture:pictures[0],texture:pictures[1],detailTexture,detailBounds,
 onMove:paint,onPick:picked});
const mode=params.get('mode'),which=timeAt(params.get('node')||params.get('chapter')||'');
const entry=which>=0?which:clamp(Math.trunc(+params.get('stop')||1),1,size)-1;
updateTour(mode==='tour');
go(mode==='tour'?0:entry,true);
if(!trackID&&mode==='choose')modal('choose');
})();
