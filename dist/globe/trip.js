// The main atlas owns the calendar, camera and historical layers. A trip
// supplies dates and one moving marker. Paths are only interpolation data.
(() => {
  'use strict';
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const date=y=>(y<0?'前 ':'')+Math.abs(y)+' 年';
  const wrap=x=>((x+540)%360)-180;
  const kindName={person:'人物',war:'战争',event:'事件'};
  const alias={chibi:'red-cliffs-campaign','zhang-qian-mission':'zhang-qian'};
  const stepKey=s=>s.node||'year-'+s.year;
  // Older bookmarks name individual stops instead of numbering them.
  const legacyStops={
    'zhang-qian':{frontier:1,departure:2,steppe:4,dayuan:6,bactria:7,return:9,report:10,secondMission:11,wusun:12,reception:13,trade:14},
    'red-cliffs-campaign':{jingzhou:1,changban:2,flotilla:3,alliance:5,meeting:6,light:7,rain:8,siege:9,current:10,divide:11},
    galileo:{pisa:5,padua:6,venice:7,rooftop:8,moonlight:9,lights:10,satellites:11,messenger:12,venus:13,dialogue:15,trial:16,arcetri:17}
  };
  // Ordinals in previously shared URLs were assigned before the collection
  // grew. New links use a node ID, or the year of a contextual stop.
  const previousStops={
    "greco-persian-wars":["ionian-revolt","marathon","salamis","plataea"],
    "qin-unification":["qin-annexes-han","handan-falls","daliang-falls","qin-unifies"],
    "second-punic-war":["saguntum-falls","rome-carthage-war","cannae","zama","carthage-peace"],
    "an-shi-rebellion":["fanyang-revolt","an-lushan-luoyang","tang-recovers-changan","shi-chaoyi-defeat"],
    "chu-han-contention":["hongmen-banquet","chu-han-pengcheng","chu-han-gaixia"],
    "jin-song-early-wars":["jingkang-kaifeng","yue-fei-yancheng","shaoxing-peace"],
    "genpei-war":["genpei-ichinotani","genpei-yashima","genpei-dannoura"],
    "mongol-song-war":["diaoyucheng-mongke","xiangyang-submission","wen-tianxiang-ganzhou","linan-submission","wen-tianxiang-wupoling","song-yamen"],
    "alexander-persian-campaign":["alexander-granicus","alexander-issus","alexander-gaugamela","alexander-persepolis"],
    "first-crusade":["urban-clermont","nicaea-surrender","antioch-1098","jerusalem-1099"],
    "third-crusade":["saladin-hattin","saladin-jerusalem","acre-1191","richard-ends-crusade"],
    "wars-of-the-roses":["first-st-albans","battle-bosworth","battle-stoke-field"],
    "peloponnesian-war":["plataea-war-begins","athens-syracuse-defeat","athens-surrenders-sparta"],
    "thirty-years-war":["prague-defenestration","white-mountain",1625,1630,"lutzen-king-dies",1635,"rocroi-french-victory","munster-french-envoys","westphalia"],
    "american-independence":["lexington","us-declaration","saratoga","yorktown","paris-1783"],
    "napoleonic-wars":[1803,"austerlitz",1808,"moscow-1812",1813,1814,"waterloo"],
    "first-opium-war":["humen-destruction","dinghai-1840","treaty-nanjing"],
    "us-civil-war":["fort-sumter","gettysburg","appomattox"],
    "sino-japanese-1894":["pungdo-1894","weihai-1895","shimonoseki"],
    "world-war-one":["sarajevo","marne-1914",1915,"verdun",1917,"western-front-armistice"],
    "chinese-resistance":["mukden-1931","lugou-1937","taierzhuang-1938",1939,1944,"china-surrender"],
    "second-world-war":["poland-1939",1940,1941,1942,"stalingrad","normandy-1944","hiroshima-bombing","tokyo-surrender"],
    "korean-war":["seoul-june-1950","inchon-1950","unsan-1950",1951,"panmunjom-1953"],
    "vietnam-war":[1955,1964,1965,"tet-1968",1969,"paris-1973",1974,"saigon-1975"],
    "gulf-war":["kuwait-invasion","kuwait-liberation"],
    "taiping-rebellion":["jintian-1851","tianjing-1853",1856,1860,"tianjing-1864"],
    "three-feudatories":["wu-sangui-kunming-1673","wu-sangui-hengzhou","qing-kunming-1681"],
    "second-opium-war":["arrow-war-canton-1856","tianjin-treaties-1858","dagu-1859","beijing-conventions-1860"],
    "xinhai-revolution":["guangzhou-uprising-1911","wuchang-1911","roc-inaugurated","qing-abdicates-1912"],
    "national-revolutionary-army-expedition":["guangzhou-northern-expedition","wuchang-northern-expedition","beijing-northern-expedition"],
    "chinese-civil-war-mainland":["xuanhuadian-1946","jinzhou-1948","chen-guanzhuang-1949","nanjing-crossing-1949","haikou-1950"],
    "du-fu":["li-bai-du-fu","du-fu-qinzhou","du-fu-chengdu","du-fu-arrive-kuizhou","du-fu-kuizhou"],
    "su-shi":["su-shi-mizhou","su-shi-xuzhou","su-shi-chibi","su-shi-hangzhou","su-shi-huizhou","su-shi-danzhou"],
    "confucius":["confucius-zou","confucius-zhongdu","confucius-qufu-return","confucius-death"],
    "li-bai":["li-bai-changan","li-bai-du-fu","li-bai-xunyang","li-bai-dangtu"],
    "bai-juyi":["bai-juyi-jiangzhou","bai-juyi-pipa","bai-juyi-hangzhou","bai-juyi-suzhou"],
    "li-qingzhao":["li-qingzhao-bianjing","li-qingzhao-qingzhou","li-qingzhao-jiankang","li-qingzhao-jinhua"],
    "wang-yangming":["wang-yangming-longchang","wang-yangming-luling","wang-yangming-nanchang","wang-yangming-tianquan"],
    "xu-xiake":["xu-xiake-ninghai","xu-xiake-huangshan","xu-xiake-huashan","xu-xiake-wutai","xu-xiake-jiangyin"],
    "leonardo-da-vinci":["leonardo-virgin-rocks","leonardo-last-supper","leonardo-mantua","leonardo-anghiari","leonardo-rome","leonardo-amboise"],
    "isaac-newton":["newton-lucasian","newton-principia","newton-mint"],
    "charles-darwin":["darwin-beagle","darwin-galapagos","darwin-origin"],
    "marie-curie":["curie-paris","curie-elements","curie-sorbonne"],
    "albert-einstein":["einstein-relativity","einstein-eth","einstein-gr"],
    "nelson-mandela":["mandela-trial","mandela-released","mandela-inauguration"],
    "lu-xun":["lu-xun-sendai","lu-xun-madman","lu-xun-left-league"]
  };
  function localZoom(steps){
    const [x,y]=steps[0].point;
    const lon=steps.map(s=>wrap(s.point[0]-x)),lat=steps.map(s=>s.point[1]);
    const width=(Math.max(...lon)-Math.min(...lon))*Math.cos(y*Math.PI/180);
    return clamp(55/Math.max(width,Math.max(...lat)-Math.min(...lat),.1),5.8,60);
  }
  function projectFor(key){
    const id=Object.hasOwn(alias,key)?alias[key]:key;
    const catalog=window.ATLAS_CHANNELS;
    const t=catalog.trackById.get(id);
    if(!t||t.nodes.length<2)return null;
    const series=window.ATLAS_JOURNEYS[id];
    if(t.kind==='person')return {id,kind:kindName.person,name:series?.name||t.name,
      maxZoom:series?.maxZoom||5.8,annual:true,...catalog.personCalendar(t)};
    if(series)return {...series,id};
    const entries=t.nodes.slice();
    for(const [year,end,place,x,y,area,detail] of window.ATLAS_CAMPAIGN_CONTEXT?.[id]||[]){
      if(entries.some(n=>n.year===year))continue;
      entries.push({year,place,location:[x,y],area,detail,
        title:place+' · 阶段概况',range:date(year)+(year===end?'':' — '+date(end))});
    }
    entries.sort((a,b)=>a.year-b.year);
    const kind=kindName[t.kind];
    const steps=entries.map(n=>({
      title:n.title,year:n.year,date:n.range||(n.approximate?'约 ':'')+date(n.year),node:n.id,
      place:n.place,point:n.location,area:n.area,story:n.detail,
      actor:t.kind==='war'?'战区变迁':'事件进程',path:[]
    }));
    return {id,name:t.name,kind,steps,maxZoom:t.kind==='event'?localZoom(steps):5.8};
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
  window.createAtlasTrip=({globe,timeline,current,commit,enter,leave,save,focus,beforeStep})=>{
    const $=id=>document.getElementById(id);
    const root=$('space').closest('main'),panel=$('tripPanel'),marker=$('tripMarker');
    const label=marker.querySelector('span'),card=$('tripCard'),list=$('tripEntries'),dialog=$('tripDialog');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const {year,index}=window.atlasDates;
    let route,step,at=0,shown=0,motion,autoplay=false,paused=false;
    let point,raf=0,last=0,elapsed=0,standby=0,version=0,waiting=false,failed=false,sharedView=false;
    const active=()=>!!route;
    const running=()=>active()&&!paused&&!failed&&(!!motion||autoplay);
    const end=()=>at===route.steps.length-1;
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
      sharedView=false;
      const [x,y]=coords;
      const xs=path.map(p=>wrap(p[0]-x)),ys=path.map(p=>p[1]-y);
      const dx=Math.min(0,...xs),dy=Math.min(0,...ys),w=Math.max(0,...xs)-dx,h=Math.max(0,...ys)-dy;
      const width=Math.max(h,w*Math.cos(y*Math.PI/180),1);
      const zoom=clamp(68/width,1.35,route.maxZoom);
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
      $('tripFailure').hidden=!failed;
      panel.dataset.state=failed?'failed':paused?'paused':motion?'moving':autoplay?'playing':'stopped';
      marker.classList.toggle('moving',on&&!!motion);
    }
    const years=$('tripYears');
    const yearButtons=[];
    let highlighted;
    function prepareYears(){
      years.replaceChildren();
      yearButtons.length=0;
      highlighted=null;
      years.hidden=!route.annual;
      if(!route.annual)return;
      let group;
      for(const [i,s] of route.steps.entries()){
        const row=element('button','','tripYear');
        row.dataset.year=String(s.year);
        row.append(element('time',(s.year<0?'前':'')+Math.abs(s.year)));
        row.onclick=()=>go(i,false);
        yearButtons.push(row);
        if(s.phase){
          const prev=route.steps[i-1];
          if(!group||prev.title!==s.title||prev.story!==s.story){
            group=element('div','','tripPeriod');
            group.append(element('p',s.story));
            years.append(group);
          }
          row.setAttribute('aria-label',s.date+' · '+s.place+' · '+s.story);
          group.append(row);
        }else{
          group=null;
          row.append(element('span',s.interim||s.brief?s.story:s.title),element('em',s.place));
          years.append(row);
        }
      }
    }
    function centerYear(){
      if(!years.clientHeight||!highlighted)return;
      years.scrollTop=highlighted.offsetTop-(years.clientHeight-highlighted.offsetHeight)/2;
    }
    new ResizeObserver(centerYear).observe(years);
    function highlightYear(){
      if(!route.annual)return;
      const row=yearButtons[at];
      if(highlighted===row)return;
      highlighted?.removeAttribute('aria-current');
      row.setAttribute('aria-current','step');
      highlighted=row;
      centerYear();
    }
    function describe(){
      shown=at;
      $('tripName').textContent=route.name;
      const page=route.annual?'逐年年表':'全部站点';
      $('tripList').title='查看'+page;
      $('tripGuide').textContent=page;
      $('tripMeta').textContent=(motion&&!route.annual?'下一站 · ':'')+
        [step.date,step.place,step.positionNote].filter(Boolean).join(' · ');
      $('tripTitle').hidden=(!!step.interim||!!step.brief)&&!step.phase;
      $('tripTitle').textContent=step.title;
      $('tripText').textContent=step.story;
      $('tripNumber').textContent=(at+1)+' / '+route.steps.length;
      panel.dataset.stop=String(at+1);
      panel.dataset.year=String(step.year);
      card.scrollTop=0;
      highlightYear();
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
      if(!route)return;
      ++version;cancelFrame();
      if(dialog.open)dialog.close();
      route=step=point=motion=null;
      waiting=failed=paused=autoplay=false;
      marker.hidden=panel.hidden=true;
      globe.setTravelLabel(null);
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
      if(!route)return;
      if(running()){pause();return;}
      if(paused||failed){
        paused=failed=false;buttons();schedule();return;
      }
      go(end()?0:at+1,true,!end());
    }
    function go(i,play=false,continuous=false,view){
      if(!route||!route.steps[i])return;
      beforeStep?.();
      ++version;cancelFrame();
      waiting=paused=failed=false;
      const previous=step,from=point,reverse=at===i+1;
      autoplay=play;at=i;step=route.steps[i];
      let path=step.path||[];
      const annual=route.annual;
      const start=index(continuous&&!annual?current():step.year);
      const span=index(step.year)-start;
      if(annual){
        const same=from&&Math.hypot(from[0]-step.point[0],from[1]-step.point[1])<1e-6;
        if(!continuous||!from||same)path=[];
        else {
          if(reverse)path=previous.path.slice().reverse();
          if(!path.length||Math.hypot(path[0][0]-from[0],path[0][1]-from[1])>1e-6)path=[from,step.point];
        }
      }
      const duration=annual?(reduced.matches||!path.length?0:play?1300:650):
        continuous?Math.max(path.length?2050:1050,Math.abs(span)*260):reduced.matches?0:950;
      const hold=continuous&&!path.length&&span>0&&point;
      motion={start,span,duration,sample:continuous&&path.length?interpolator(path):null,hold,view};
      elapsed=0;
      $('tripFailure').textContent='';
      if(annual){
        // Leave the previous card and position in place while its successor
        // downloads. Move the calendar, text and marker together in tick().
        if(point)buttons();
        else describe();
      }else{
        point=null;marker.hidden=true;globe.setTravelLabel(null);
        describe();
        if(view)focus(view);
        else if(hold)place(hold,route.steps[at-1].place);
        else camera(step.point,path);
        if(continuous&&path.length)place(path[0],step.actor);
        else if(!span&&current()===step.year)place(step.point,step.place);
      }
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
      if(route.annual&&!m.started){
        m.started=true;
        if(m.view){focus(m.view);sharedView=true;}
        else if(sharedView||!point||m.sample||point[0]!==step.point[0]||point[1]!==step.point[1]){
          camera(step.point);
        }
        if(u<1)describe();
      }
      if(m.hold&&m.duration-next<=850){
        m.hold=null;camera(step.point);
      }
      if(m.sample&&!reduced.matches){
        const part=route.annual?u:clamp(1-(1-u)*m.duration/2050,0,1);
        place(m.sample(part*part*(3-2*part)),step.actor);
      }
      if(u<1){schedule();return;}
      motion=null;place(step.point,step.place);elapsed=0;
      if(end())autoplay=false;
      const prev=route.steps[at-1];
      const repeating=step.phase&&prev?.phase&&prev.story===step.story&&prev.title===step.title&&prev.place===step.place;
      standby=repeating?220:step.interim?clamp(step.story.length*90,2300,4600):
        clamp(step.story.length*65,3800,8000);
      describe();save();schedule();
    }
    function element(tag,text,cls){
      const el=document.createElement(tag);el.textContent=text;
      if(cls)el.className=cls;
      return el;
    }
    function picker(){
      pause();timeline.pause();list.replaceChildren();
      $('tripDialogTitle').textContent=route.name+' · '+(route.annual?'逐年年表':'全部站点');
      const full=element('button','播放完整轨迹','tripStart');
      full.onclick=()=>{dialog.close();start(route,0,true);};
      list.append(full);
      for(const [i,s] of route.steps.entries()){
        const row=element('button','','tripEntry'),title=element('span',s.title);
        if(route.annual){
          title.textContent=s.date+' · '+s.place;
          title.append(element('small',s.phase&&route.steps[i-1]?.story===s.story?s.title:s.interim||s.brief?s.story:s.title));
        }else title.append(element('small',s.date+' · '+s.place));
        row.dataset.year=String(s.year);
        row.append(title,element('em',String(i+1)));
        row.dataset.stop=String(i+1);
        if(i===at)row.setAttribute('aria-current','step');
        row.onclick=()=>{dialog.close();start(route,i,false);};
        list.append(row);
      }
      dialog.showModal();list.scrollTop=0;
      if(route.annual&&at>3)list.querySelector('[aria-current="step"]')?.scrollIntoView({block:'center'});
    }
    function start(project,i,play,view){
      route=project;
      sharedView=false;
      prepareYears();
      point=null;marker.hidden=true;globe.setTravelLabel(null);
      timeline.pause();enter();
      panel.hidden=false;root.classList.add('following');
      panel.scrollTop=0;
      go(i,play,false,view);
    }
    function syncYear(y){
      if(!route?.annual)return;
      const i=route.byYear.get(y);
      if(i===undefined){stop();return;}
      if(step.year===y&&!motion){pause();return;}
      go(step.year===y?at:i,false,true);
    }
    function open(key,{mode,node,stop,chapter,year,position,camera:view}={}){
      const project=projectFor(key);
      if(!project)return false;
      const names=legacyStops[project.id];
      const number=Number(stop)||(names&&Object.hasOwn(names,chapter)?names[chapter]:0);
      let at=node?project.steps.findIndex(s=>node===stepKey(s)):-1;
      if(at<0&&position!=null)at=Number(position);
      // Older person links counted only the original stops. Inserted life
      // events must not move a bookmark to a different year or place.
      if(at<0&&number&&!Object.hasOwn(window.ATLAS_JOURNEYS,project.id)){
        // The first expansion inserted visits. The next one added childhood
        // and late life. The year disambiguates ordinals from both editions.
        const original=previousStops[project.id]?.[number-1];
        const prior=project.annual?window.ATLAS_CHANNELS.trackById.get(project.id).nodes.filter(n=>!n.life)[number-1]?.id:null;
        for(const ref of [original,prior]){
          if(!ref)continue;
          at=project.steps.findIndex(s=>(!year||s.year===+year)&&(s.node===ref||s.year===ref));
          if(at>=0)break;
        }
      }
      if(at<0&&number)at=project.annual?project.steps.findIndex(s=>s.anchor===number):number-1;
      if(at<0&&year)at=project.annual?project.byYear.get(+year)??0:project.steps.findIndex(s=>s.year===+year);
      at=clamp(Math.trunc(at)||0,0,project.steps.length-1);
      start(project,mode==='tour'?0:at,mode==='tour',view);return true;
    }
    $('tripClose').onclick=stop;
    $('tripPrev').onclick=()=>go(at-1,false,route?.annual);
    $('tripNext').onclick=()=>go(at+1,false,true);
    $('tripPlay').onclick=toggle;
    $('tripList').onclick=$('tripGuide').onclick=()=>picker();
    $('tripLocate').onclick=()=>camera(point||step.point);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else schedule();});
    document.addEventListener('keydown',e=>{
      if(!route||document.querySelector('dialog[open]'))return;
      if(e.key==='Escape')stop();
      if(e.key===' '&&e.target===$('earth')){e.preventDefault();if(!e.repeat)toggle();}
    });
    return {
      open,stop,pause,syncYear,move:markerPosition,get active(){return active();},get annual(){return !!route?.annual;},
      write(params){
        params.delete('journey');params.delete('stop');params.delete('journeyNode');
        if(route){
          // Share the visible card. During an annual download this is still
          // the prior stop. Other journeys show their destination in transit.
          const cardStep=route.steps[shown];
          params.set('journey',route.id);
          if(!cardStep.interim&&Object.hasOwn(window.ATLAS_JOURNEYS,route.id)){
            params.set('stop',String(cardStep.anchor||shown+1));
          }else if((cardStep.node&&!cardStep.interim)||cardStep.year!==current()){
            params.set('journeyNode',stepKey(cardStep));
          }
        }
      }
    };
  };
})();
