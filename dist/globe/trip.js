// The main atlas owns the calendar, camera and historical layers. A trip
// supplies dates and one moving marker. Paths are only interpolation data.
(() => {
  'use strict';
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const date=y=>(y<0?'前 ':'')+Math.abs(y)+' 年';
  const wrap=x=>((x+540)%360)-180;
  const kindName={person:'人物',war:'战争',event:'事件'};
  const alias={'red-cliffs-campaign':'chibi','zhang-qian-mission':'zhang-qian'};
  function projectFor(key){
    const id=Object.hasOwn(alias,key)?alias[key]:key;
    if(Object.hasOwn(window.ATLAS_JOURNEYS,id)){
      const series=window.ATLAS_JOURNEYS[id];
      return {...series,id,film:true};
    }
    const t=window.ATLAS_CHANNELS.trackById.get(id);
    if(!t||t.nodes.length<2)return null;
    const entries=t.nodes.slice();
    for(const [year,end,place,x,y,area,detail,source,sourceUrl] of window.ATLAS_CAMPAIGN_CONTEXT?.[id]||[]){
      if(entries.some(n=>n.year===year))continue;
      entries.push({year,place,location:[x,y],area,detail,source,sourceUrl,
        title:place+' · 阶段概况',range:date(year)+(year===end?'':' — '+date(end))});
    }
    entries.sort((a,b)=>a.year-b.year);
    const kind=kindName[t.kind];
    const steps=entries.map((n,i)=>({
      title:n.title,year:n.year,date:n.range||(n.approximate?'约 ':'')+date(n.year),node:n.id,
      place:n.place,point:n.location,area:n.area,story:n.detail,source:n.source,url:n.sourceUrl,
      actor:t.kind==='person'?t.name:t.kind==='war'?'战区变迁':'事件进程',
      path:i&&t.kind==='person'?[entries[i-1].location,n.location]:[]
    }));
    const note=t.kind==='person'?'仅按已知地点的先后顺序演示。中间位置为示意。':
      t.kind==='war'?'各站标出当时的主要战区或和谈地点。战争跨度包括休战期。':
      '按时间查看事件发生地与受影响的地区。';
    return {id,name:t.name,kind,steps,note};
  }
  // Unwrap at the date line; distance weighting avoids speed changes at bends.
  function interpolator(points){
    const legs=[];
    let total=0;
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],dx=wrap(points[i][0]-x),dy=points[i][1]-y;
      const d=Math.hypot(dx*Math.cos((y+dy/2)*Math.PI/180),dy);
      if(!d)continue;
      legs.push({x,y,dx,dy,d,start:total});total+=d;
    }
    return u=>{
      const dist=clamp(u,0,1)*total;
      const l=legs.find(l=>l.start+l.d>dist);
      if(!l)return points.at(-1);
      const f=(dist-l.start)/l.d;
      return [wrap(l.x+l.dx*f),l.y+l.dy*f];
    };
  }
  window.atlasTripData={projectFor,interpolator};
  window.createAtlasTrip=({globe,timeline,current,commit,enter,leave,save,focus})=>{
    const $=id=>document.getElementById(id);
    const root=$('space').closest('main'),panel=$('tripPanel'),marker=$('tripMarker');
    const label=marker.querySelector('span'),card=$('tripCard'),list=$('tripEntries'),dialog=$('tripDialog');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const {year,index}=window.atlasDates;
    const mediaPath=$('channelFilms')?.dataset.player;
    const movies=!!mediaPath&&typeof window.openAtlasScene==='function';
    let route,step,at=0,motion,autoplay=false,paused=false,scene=false,visited=new Set();
    let point,raf=0,last=0,elapsed=0,standby=0,version=0,waiting=false,failed=false;
    const active=()=>!!route;
    const running=()=>active()&&!paused&&!scene&&!failed&&(!!motion||autoplay);
    const end=()=>at===route.steps.length-1;
    const arrived=()=>active()&&!motion;
    const sceneAt=s=>movies&&route.film&&s.id;
    new ResizeObserver(()=>requestAnimationFrame(()=>{
      if(route)root.style.setProperty('--tripHeight',Math.ceil(panel.getBoundingClientRect().height)+'px');
    })).observe(panel);
    function markerPosition(){
      if(!route||!point)return;
      const p=globe.project(...point);
      marker.hidden=!p.visible||p.z<.05;
      if(!marker.hidden)marker.style.transform='translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0)';
    }
    function place(coords,text){
      point=coords;
      if(label.textContent!==text)label.textContent=text;
      markerPosition();
      if(!motion||!motion.reserved){
        globe.setTravelLabel(coords,label.offsetWidth||text.length*15+24);
        if(motion)motion.reserved=true;
      }
    }
    function camera(coords,path=[]){
      const [x,y]=coords;
      const xs=path.map(p=>wrap(p[0]-x)),ys=path.map(p=>p[1]-y);
      const dx=Math.min(0,...xs),dy=Math.min(0,...ys),w=Math.max(0,...xs)-dx,h=Math.max(0,...ys)-dy;
      const width=Math.max(h,w*Math.cos(y*Math.PI/180),1);
      const zoom=clamp(68/width,1.35,route.film?(route.id==='zhang-qian'?5:10):5.8);
      focus(w>95?[x,y,2]:[wrap(x+dx+w/2),y+dy+h/2,zoom],step.area);
    }
    function buttons(){
      const play=$('tripPlay'),on=running();
      const action=failed?'重试加载':on?'暂停轨迹':paused?'继续轨迹':end()?'重播轨迹':'播放轨迹';
      play.querySelector('span').textContent=action;
      play.setAttribute('aria-pressed',String(on));
      play.querySelector('use').setAttribute('href',on?'#i-pause':'#i-play');
      timeline.followTrip(toggle,on,action);
      $('tripPrev').disabled=at===0;
      $('tripNext').disabled=end();
      $('tripChoose').hidden=!(movies&&route.film);
      $('tripLaunch').hidden=!(arrived()&&sceneAt(step));
      $('tripLaunch').disabled=scene;
      $('tripButtons').hidden=$('tripChoose').hidden&&$('tripLaunch').hidden;
      $('tripFailure').hidden=!failed;
      panel.dataset.state=failed?'failed':scene?'scene':paused?'paused':motion?'moving':autoplay?'playing':'stopped';
      marker.classList.toggle('moving',on&&!!motion);
    }
    function describe(){
      $('tripName').textContent=route.name;
      $('tripMeta').textContent=(motion?'下一站 · ':'')+step.date+' · '+step.place;
      $('tripTitle').textContent=step.title;
      $('tripText').textContent=step.story;
      $('tripNumber').textContent=(at+1)+' / '+route.steps.length;
      panel.dataset.stop=String(at+1);
      card.scrollTop=0;
      panel.style.setProperty('--done',((at+1)/route.steps.length*100)+'%');
      buttons();
    }
    function cancelFrame(){
      cancelAnimationFrame(raf);raf=last=0;
    }
    function schedule(){
      if(!raf&&running()&&!waiting&&!document.hidden)raf=requestAnimationFrame(tick);
    }
    function stop(){
      if(!route||scene)return;
      ++version;cancelFrame();
      if(dialog.open)dialog.close();
      route=step=point=motion=null;
      waiting=failed=paused=autoplay=false;
      marker.hidden=panel.hidden=true;
      globe.setTravelLabel(null);globe.setTripDetail(null);
      root.classList.remove('following');
      timeline.followTrip(null);
      leave();
      save();
    }
    function pause(){
      if(!running())return;
      paused=true;cancelFrame();buttons();save();
    }
    function toggle(){
      if(!route||scene)return;
      if(running()){pause();return;}
      if(paused||failed){
        paused=failed=false;buttons();schedule();return;
      }
      go(end()?0:at+1,true,!end());
    }
    function go(i,play=false,continuous=false){
      if(!route||scene||!route.steps[i])return;
      ++version;cancelFrame();
      waiting=paused=failed=false;
      autoplay=play;at=i;step=route.steps[i];
      const path=step.path||[],start=continuous?index(current()):index(step.year);
      const span=index(step.year)-start;
      const duration=continuous?Math.max(path.length?2050:1050,Math.abs(span)*260):reduced.matches?0:950;
      const startAt=path[0]||step.point;
      const hold=continuous&&!path.length&&span>0&&point;
      motion={start,span,duration,sample:path.length?interpolator(path):null,hold};
      elapsed=0;
      point=null;marker.hidden=true;globe.setTravelLabel(null);
      $('tripFailure').textContent='';
      describe();
      if(hold)place(hold,route.steps[at-1].place);
      else camera(step.point,path);
      if(continuous&&path.length)place(startAt,step.actor);
      else if(!span&&current()===step.year)place(step.point,step.place);
      save();schedule();
    }
    // Wait for borders before changing the dial. A stale download never
    // advances a paused, interrupted or superseded journey.
    function ready(y){
      if(y===current())return true;
      const online=window.ATLAS_ONLINE;
      if(!online||online.hasYear(y)){commit(y);return true;}
      const token=version;
      waiting=true;
      online.loadYear(y).then(()=>{
        if(version!==token)return;
        waiting=false;last=0;schedule();
      },()=>{
        if(version!==token)return;
        waiting=false;failed=true;
        $('tripFailure').textContent='这一年的地图暂未加载。';
        buttons();
      });
      return false;
    }
    function tick(now){
      raf=0;
      if(!running())return;
      const delta=last?Math.min(125,now-last):0;last=now;
      if(!motion){
        elapsed+=delta;
        if(elapsed>=standby)go(at+1,true,true);
        else schedule();
        return;
      }
      const m=motion,next=elapsed+delta;
      const u=m.duration?Math.min(1,next/m.duration):1;
      const y=year(m.start+Math.trunc(m.span*u));
      if(!ready(y))return;
      elapsed=next;
      if(m.hold&&m.duration-next<=850){
        m.hold=null;camera(step.point);
      }
      if(m.sample&&!reduced.matches){
        const part=clamp(1-(1-u)*m.duration/2050,0,1);
        place(m.sample(part*part*(3-2*part)),step.actor);
      }
      if(u<1){schedule();return;}
      place(step.point,step.place);motion=null;elapsed=0;
      if(end())autoplay=false;
      standby=clamp(step.story.length*65,3800,8000);
      describe();save();schedule();
    }
    function element(tag,text,cls){
      const el=document.createElement(tag);el.textContent=text;
      if(cls)el.className=cls;
      return el;
    }
    function picker(project,only=false){
      pause();timeline.pause();list.replaceChildren();
      $('tripDialogTitle').textContent=project.name+' · '+(only?'选择场景':'完整行程');
      if(!only)list.append(element('p',project.note));
      const full=element('button','播放完整轨迹','tripStart');
      full.onclick=()=>{dialog.close();start(project,0,true);};
      list.append(full);
      for(const [i,s] of project.steps.entries()){
        if(only&&!s.id)continue;
        const row=element('button','','tripEntry'),title=element('span',s.title);
        const movie=movies&&project.film&&s.id;
        title.append(element('small',s.date+' · '+s.place));
        row.append(title,element('em',movie?(project===route&&visited.has(i)?'看过':'动画 · 18 秒'):'地图'));
        if(movie)row.dataset.chapter=s.id;
        row.dataset.stop=i+1;
        if(project===route&&i===at)row.setAttribute('aria-current','step');
        row.onclick=()=>{dialog.close();start(project,i,false);};
        list.append(row);
      }
      if(!only){
        const sources=new Map();
        for(const s of project.steps){
          const node=window.ATLAS_CHANNELS.byId.get(s.node);
          if(s.url||node?.sourceUrl)sources.set(s.url||node.sourceUrl,s.source||node.source);
        }
        if(project.film){
          list.append(element('p','动画从虚构见证人的视角展开，真实人物通过地图、时间和旁白交代。'));
          if(movies){
            const download=element('a','下载三个故事与全部动画的离线版');
            download.href=new URL('./offline.html',new URL(mediaPath,location.href));download.download='舆时·历史轨迹.html';list.append(download);
          }
        }
        for(const [url,title] of sources){
          const a=element('a',title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';list.append(a);
        }
      }
      dialog.showModal();list.scrollTop=0;
    }
    function start(project,i,play){
      if(!route||route.id!==project.id)visited.clear();
      route=project;
      const detail=project.id==='galileo'?'italy':project.id==='chibi'?'jingzhou':'';
      const src=mediaPath&&window.ATLAS_SCENE_FILES?.[mediaPath.replace('index.html','voxel/'+detail+'.webp')];
      globe.setTripDetail(src?{src,bounds:detail==='italy'?[4,37,19,49]:[106,24,120,36]}:null);
      timeline.pause();enter();
      panel.hidden=false;root.classList.add('following');
      panel.scrollTop=0;
      go(i,play);
    }
    function open(key,{mode,node,chapter,stop}={}){
      const project=projectFor(key);
      if(!project)return false;
      if(mode==='choose'&&project.film&&movies){picker(project,true);return true;}
      const match=project.steps.findIndex(s=>(node&&node===s.node)||(chapter&&chapter===s.id));
      const at=match>=0?match:clamp(Math.trunc(Number(stop)||1)-1,0,project.steps.length-1);
      start(project,mode==='tour'?0:at,mode==='tour');return true;
    }
    $('tripClose').onclick=stop;
    $('tripPrev').onclick=()=>go(at-1);
    $('tripNext').onclick=()=>go(at+1,false,true);
    $('tripPlay').onclick=toggle;
    $('tripList').onclick=$('tripGuide').onclick=()=>picker(route);
    $('tripChoose').onclick=()=>picker(route,true);
    $('tripLocate').onclick=()=>camera(point||step.point);
    $('tripLaunch').onclick=async()=>{
      if(scene||!arrived()||!sceneAt(step))return;
      pause();paused=false;autoplay=false;scene=true;buttons();
      const token=version;
      function back(seen,next){
        if(token!==version||!scene)return;
        scene=false;if(seen)visited.add(at);
        if(next&&!end())go(at+1,false,true);
        else {buttons();$('tripLaunch').focus({preventScroll:true});}
      }
      try{await window.openAtlasScene({
        id:route.id,chapter:step.id,last:end(),leave:back
      });}catch{
        back(false,false);
        $('tripFailure').textContent='场景未能载入，请重试。';$('tripFailure').hidden=false;
      }
    };
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else schedule();});
    document.addEventListener('keydown',e=>{
      if(!route||scene||document.querySelector('dialog[open]'))return;
      if(e.key==='Escape')stop();
      if(e.key===' '&&e.target===$('earth')){e.preventDefault();toggle();}
    });
    return {
      open,stop,pause,move:markerPosition,get active(){return active();},
      write(params){
        params.delete('journey');params.delete('stop');
        if(arrived()){
          params.set('journey',route.id);params.set('stop',String(at+1));
        }
      }
    };
  };
})();
