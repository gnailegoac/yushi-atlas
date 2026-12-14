(() => {
function startAtlasInterface(){
'use strict';
const $=id=>document.getElementById(id);
const {frames,eras,atYear,firstYear,lastYear}=window.GLOBE_HISTORY;
const civilization=window.ATLAS_CIVILIZATION_EVENTS;
const nameOf=f=>f.eraName||eras.find(e=>e.id===f.era)?.name||'';
const exactYear=y=>(y<0?'公元前':'公元')+Math.abs(y)+'年';
const yearRange=(from,to)=>from===to?exactYear(from):exactYear(from)+'至'+exactYear(to);
const layers={regions:true,places:true,rivers:true,terrain:true};
const {areas,nearArea,milestones:worldMilestones}=window.WORLD_NAVIGATION;
const stations=Object.fromEntries(Object.entries(areas).map(([key,area])=>[key,area.camera]));
const yearLink=new URL(location.href);
const requestedArea=yearLink.searchParams.get('view');
let area=Object.hasOwn(areas,requestedArea)?requestedArea:'world';
for(const [key,preset] of Object.entries(areas)) {
  if(key!=='world')$('areaSelect').add(new Option(preset.name,key));
}
const dataSource=(href,label)=>{const a=document.createElement('a');a.textContent=label;a.href=href;a.target='_blank';a.rel='noopener';return a;};
const addLine=(parent,tag,content)=>{const n=document.createElement(tag);n.textContent=content;parent.append(n);return n;};
let frame,globe,previousView,activeView='world',picked=null;
const regionPanel=window.createRegionPanel({
  highlight:(region,seats)=>globe.setSelectedRegion(region,seats),
  enableRegions:()=>document.querySelector('[data-layer="regions"]').click(),
  channelState:()=>channels,
  locateEvent, addExperience,
  locate:region=>{
    if(!region.label)return;
    const p=globe.project(...region.label);
    const outsideArea=!nearArea(area,...region.label);
    if(outsideArea){setArea('world');updateLink();}
    if(outsideArea || !p.visible || p.x<0 || p.x>$('space').clientWidth || p.y<0 || p.y>$('space').clientHeight || globe.getView().zoom<1.55){
      markView(null);globe.focus(...region.label,2.9,true);
    }
  },
});
const channels = window.createAtlasChannels({
  params:yearLink.searchParams, applyYear, updateLink, addExperience, openExperience,
  setMarkers:markers=>globe.setChannelMarkers(markers),
  focusLocation:node=>goView(node.area,[...node.location,3.2],false),
  showPanel:()=>regionPanel.showEvents(),
  refreshPanel:()=>regionPanel.refresh(),
});
function markView(name){
  activeView=name;
  for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===name));
}
function hideHit(){picked=null;$('hit').hidden=true;}
function positionHit(){
  if(!picked||!globe)return;
  const el=$('hit'),s=$('space'),point=picked.anchor?globe.project(...picked.anchor):picked;
  if(!point||point.visible===false||point.x<0||point.x>s.clientWidth||point.y<0||point.y>s.clientHeight){el.hidden=true;return;}
  el.hidden=false;
  const margin=6;
  const x=point.x+12+el.offsetWidth>s.clientWidth-margin?point.x-el.offsetWidth-10:point.x+12;
  const y=point.y-el.offsetHeight-10<margin?point.y+15:point.y-el.offsetHeight-10;
  el.style.left=Math.max(margin,Math.min(s.clientWidth-el.offsetWidth-margin,x))+'px';
  el.style.top=Math.max(margin,Math.min(s.clientHeight-el.offsetHeight-margin,y))+'px';
}
function showPick(p){
  channels.cancelRestore();
  if(p?.type==='channel'){hideHit();channels.pick(p.item);return;}
  if(channels.selected){channels.clearSelection();regionPanel.refresh();}
  if(regionPanel.selected && p?.type!=='region' && p?.region!==regionPanel.selected)regionPanel.clearSelection();
  if(!p){hideHit();return;}
  const item=p.item||{},kind=p.type||p.kind;
  if(kind==='region'){hideHit();regionPanel.select(item);return;}
  if(kind==='event'){hideHit();regionPanel.showEvents(item);return;}
  const lon=Number.isFinite(item.lon)?item.lon:p.lon,lat=Number.isFinite(item.lat)?item.lat:p.lat;
  const anchored=Number.isFinite(lon)&&Number.isFinite(lat);
  const coord=anchored?Math.abs(lat).toFixed(2)+'°'+(lat>=0?'N':'S')+'  '+Math.abs(lon).toFixed(2)+'°'+(lon>=0?'E':'W'):'';
  const name=kind==='surface'?'地表位置':p.name||item.name||item.properties?.name;
  if(!name){hideHit();return;}
  const type=kind==='place'?item.kind:kind==='region'?'政权疆域':kind==='river'?'河流':kind==='lake'?'湖泊':kind==='surface'?'自然地理':(item.kind||'地貌');
  const owners=kind==='place' && item.capitalOf ? item.capitalOf.split('／') : [];
  const activeOwners=(frame?.regions||[]).filter(r=>owners.includes(r.name));
  const roleLabels=activeOwners.map(r=>{
    const polity=r.originalName?.replace(/^\((.*)\)$/,'$1');
    return r.name+' · '+(item.seatRecords?.[polity]?.kind||type);
  });
  $('hitType').textContent=roleLabels.length?[...new Set(roleLabels)].join('／'):
    owners.length?owners[0]+' · '+type:type||'地名';
  $('hitName').textContent=name;
  let description=coord;
  if(kind==='place'){
    description=item.modern?'今 · '+item.modern:'';
    if(frame?.placeReferenceYear!=null&&frame.placeReferenceYear!==frame.year)description+=' · 地名据'+exactYear(frame.placeReferenceYear);
  }
  $('hitSecondary').textContent=description;
  const anchor=anchored?[lon,lat]:null;
  picked={x:p.x,y:p.y,anchor};
  positionHit();
}
const textureMessages={
  base:'地球底图未能载入。', slow:'地形下载较慢，可继续等待或重试。',
  upgrade:'已显示基础地形，高清地形下载失败。', detail:'已显示全球地形，区域细节下载失败。'
};
let terrainStatus, pendingYear=null, previewYear=null;
function updateTerrainStatus(v){
  const loading=pendingYear?.showStatus ? pendingYear : null;
  const status=loading ? (loading.failed?'failed:':'year:')+loading.year : v.textureError||(v.ready?'ready':'loading');
  if(status===terrainStatus)return;
  terrainStatus=status;
  const box=$('loadState'), retry=$('retryLoad');
  box.hidden=status==='ready';
  box.style.top=v.ready?'auto':'';
  box.style.bottom=v.ready?'8px':'';
  box.style.transform=v.ready?'translateX(-50%)':'';
  retry.hidden=loading?!loading.failed:!v.textureError;
  if (loading) {
    $('loadMessage').textContent=(loading.failed?'未能载入':'正在载入')+exactYear(loading.year)+'的疆域'+(loading.failed?'。':'…');
    retry.textContent='重试下载';
    retry.onclick=()=>pendingYear?.retry();
    return;
  }
  retry.textContent='重试地形';
  retry.onclick=()=>globe.retryTextures();
  if(status==='ready')return;
  $('loadMessage').textContent=textureMessages[status]||'正在载入地形…';
}
function move(v){
  if(!v)return;
  updateTerrainStatus(v);
  if(previousView&&picked&&!picked.anchor&&(Math.abs(v.lon-previousView.lon)>.01||Math.abs(v.lat-previousView.lat)>.01||Math.abs(v.zoom-previousView.zoom)>.005))hideHit();
  if(picked)positionHit();
  previousView={lon:v.lon,lat:v.lat,zoom:v.zoom};
  if(activeView){
    const p=stations[activeView];
    // Preserve the preset highlight during its camera flight, clear after manual navigation.
    if(p&&performance.now()>viewUntil&&(Math.abs(p[0]-v.lon)>1||Math.abs(p[1]-v.lat)>1||Math.abs(p[2]-v.zoom)>.09))markView(null);
  }
  if(!activeView && area!=='world' && !nearArea(area,v.lon,v.lat)){setArea('world');updateLink();}
}
let viewUntil=0;
function setArea(name){
  area=name;regionPanel.setArea(name);
  $('areaSelect').value=name==='world'?'':name;
  if(frame)updateDateCaption();
}
function goView(name, position, animate=true){
  if(!Object.hasOwn(areas,name))return;
  hideHit();setArea(name);markView(name);viewUntil=performance.now()+1600;
  globe.focus(...(position||stations[name]),animate);
  updateLink();
}
function locateEvent(event){
  if(channels.openChronicle(event))return;
  channels.clearSelection();
  if(!layers.regions && (event.regions.length || event.politySite))document.querySelector('[data-layer=regions]').click();
  goView(event.area,[...event.location,3.2],false);
  regionPanel.showEvents(event);
}
const mapTools=$('mapToolsDialog');
$('mapToolsOpen').onclick=()=>mapTools.showModal();
// The standalone atlas retains all channels but has no separate film player.
const episodes=$('episodeList');
function openExperience(id){
  // A year or channel change may still be waiting for the share URL debounce.
  if(shareTimer){clearTimeout(shareTimer);saveLink();}
  const url=new URL(episodes.dataset.path,location.href);
  url.searchParams.set('event',id);
  url.searchParams.set('return',location.pathname+location.search+location.hash);
  location.assign(url.href);
}
function addExperience(parent,item){
  if(!episodes)return;
  const film=Array.from(episodes.children).find(({dataset})=>dataset.nodes ?
    dataset.nodes.split(' ').includes(item.id) :
    dataset.chronicle===item.title || item.tracks?.some(track=>track.id===dataset.story));
  if(!film || !film.hidden)return;
  const button=addLine(parent,'button','进入 3D 剧场');
  button.type='button';
  button.className='enterExperience';
  button.prepend(film.querySelector('.experienceIcon').cloneNode(true));
  button.onclick=()=>openExperience(film.dataset.episode);
}
$('areaSelect').onchange=e=>{
  const area=e.target.value||'world';
  mapTools.close();
  channels.cancelRestore();goView(area);
};
const yearControl=$('timeOpen');
const yearDial=window.createYearDial(yearControl,{
  min:firstYear,max:lastYear,eventsAt:civilization.atYear,
  onChange:y=>applyYear(y,undefined,true),
  onPreview:previewDialYear,
  onTarget:y=>{
    // The flick already has a destination. Fetch it while the wheel is coasting.
    const online=window.ATLAS_ONLINE;
    if(online && !online.hasYear(y))online.loadYear(y).catch(()=>{});
  },
});
let shareTimer;
function saveLink(){
  shareTimer=undefined;
  yearLink.searchParams.set('year',String(frame.year));
  if(area==='world')yearLink.searchParams.delete('view');else yearLink.searchParams.set('view',area);
  channels.writeParams(yearLink.searchParams);
  if(yearLink.href!==location.href)window.history.replaceState(window.history.state,'',yearLink.href);
}
function updateLink(){
  if(!frame || !/^https?:$/.test(yearLink.protocol))return;
  clearTimeout(shareTimer);
  shareTimer=setTimeout(saveLink,400);
}
function updateDateCaption(){
  const local=areas[area].regional;
  const {year:y,boundaryFrom:from,boundaryTo:to}=frame;
  const choosing=(previewYear??pendingYear?.year??y)!==y;
  $('eraName').hidden=choosing;
  if(choosing){
    $('timeNote').textContent='地图显示'+exactYear(y);
    $('timeNote').hidden=false;
    return;
  }
  $('eraName').textContent=local?nameOf(frame):y< -10000?'史前':(y<0?'前':'')+Math.ceil(Math.abs(y)/100)+' 世纪';
  $('timeNote').textContent=local?(y>420 && from<to?'概略疆域 · '+from+'–'+to+' 年':frame.coverageLabel):
    frame.regions.length?'疆域按各政权的图源年份显示':frame.places.length?'遗址与地名':'本年尚无收录资料';
  $('timeNote').hidden=false;
}
function cancelPendingYear(){
  if(!pendingYear)return;
  clearTimeout(pendingYear.statusTimer);
  pendingYear.finish(false);
  pendingYear=null;
}
function previewDialYear(y){
  const wasPreviewing=previewYear!==null && previewYear!==frame.year;
  const hadRequest=!!pendingYear;
  previewYear=y;
  if(pendingYear){
    cancelPendingYear();
    updateTerrainStatus(globe.getView());
  }
  if(y===null){displayYear(frame.year);}
  else{
    channels.cancelRestore();
    $('previous').disabled=y===firstYear;
    $('next').disabled=y===lastYear;
  }
  if(hadRequest || y===null || wasPreviewing!==(y!==frame.year))updateDateCaption();
}
// The dial can move immediately. The map, its details and the shared URL
// always advance together, only after the selected year's data is available.
function applyYear(y,stillWanted,fromDial=false){
  if(!fromDial)yearDial.cancel();
  previewYear=null;
  if(frame && frame.year!==y)channels.cancelRestore();
  const online=window.ATLAS_ONLINE;
  if (pendingYear?.year===y) {
    pendingYear.stillWanted=stillWanted;
    if (pendingYear.failed) pendingYear.retry();
    return pendingYear.promise;
  }
  cancelPendingYear();
  if (online && !online.hasYear(y)) {
    const request={year:y,stillWanted};
    request.promise=new Promise(resolve=>{request.finish=resolve;});
    pendingYear=request;
    displayYear(y);
    updateDateCaption();
    request.retry=()=>{
      request.failed=false;
      request.showStatus=false;
      request.statusTimer=setTimeout(()=>{
        if(pendingYear===request){request.showStatus=true;updateTerrainStatus(globe.getView());}
      },180);
      updateTerrainStatus(globe.getView());
      online.loadYear(y).then(()=>{
        if(pendingYear!==request)return;
        clearTimeout(request.statusTimer);
        pendingYear=null;
        const accepted=!request.stillWanted || request.stillWanted();
        if(accepted)commitYear(y,true);
        else {displayYear(frame.year);updateDateCaption();}
        updateTerrainStatus(globe.getView());
        request.finish(accepted);
      },()=>{
        if(pendingYear===request){
          clearTimeout(request.statusTimer);
          if(request.stillWanted && !request.stillWanted()){
            pendingYear=null;request.finish(false);displayYear(frame.year);updateDateCaption();
          }else {request.failed=true;request.showStatus=true;}
          updateTerrainStatus(globe.getView());
        }
      });
    };
    request.retry();
    return request.promise;
  }
  commitYear(y);
  updateTerrainStatus(globe.getView());
  return true;
}
function displayYear(y){
  yearDial.setYear(y);
  yearControl.setAttribute('aria-valuenow',String(y));
  const events=civilization.atYear(y);
  yearControl.setAttribute('aria-valuetext',[exactYear(y),...events.map(event=>(event.scope||'文明纪事')+'，'+(event.approximate?'约年，':'')+event.title)].join('。'));
  $('previous').disabled=y===firstYear;
  $('next').disabled=y===lastYear;
}
function commitYear(y,dialUpdated=false){
  if(!dialUpdated)displayYear(y);
  const previous=frame?.year;
  if(previous===y){updateDateCaption();return;}
  const showYearInLink=!!frame || yearLink.searchParams.has('year');
  frame=atYear(y);
  if(showYearInLink)updateLink();
  hideHit();
  updateDateCaption();
  globe.setFrame(frame);
  channels.setYear(y);
  regionPanel.setFrame(frame);
  if(Math.abs(y-previous)===1 || (Math.abs(y)===1 && y===-previous)){
    window.ATLAS_ONLINE?.warmAdjacent(y,Math.sign(y-previous));
  }
}
function stepYear(direction){
  let target=(previewYear??pendingYear?.year??frame.year)+direction;
  if(target===0)target=direction;
  if(target>=firstYear&&target<=lastYear)applyYear(target);
}
const btn=(tag='button')=>document.createElement(tag);
for(const [key,icon,text] of [['regions','region','历史疆域'],['places','place','当时地名'],['rivers','river','主要河流'],['terrain','mountain','地貌名称']]){
  const b=btn();b.type='button';b.className='layer';b.dataset.layer=key;b.setAttribute('aria-pressed','true');b.innerHTML='<svg aria-hidden="true"><use href="#i-'+icon+'"/></svg>';b.append(document.createTextNode(text));
  b.onclick=()=>{layers[key]=!layers[key];b.setAttribute('aria-pressed',String(layers[key]));hideHit();globe.setLayers(layers);if(key==='regions')regionPanel.setEnabled(layers.regions);};
  $('layers').append(b);
}
addEventListener('resize',()=>{if(picked)positionHit();});
$('mobileSettings').onclick=()=>{mapTools.close();$('layersDialog').showModal();};
const localMilestones=window.ATLAS_MILESTONES;
const eventAreas={
  '亚洲':['china','eastasia','southasia','centralasia','westasia','yellow','sichuan'],
  '非洲':['africa','nile'],
  '欧洲':['europe'],
  '美洲':['northamerica','southamerica','andes'],
  '大洋洲':['oceania'],
};
let milestones=worldMilestones;
function renderYearList(group){
  for(const button of $('timeGroups').children){
    button.setAttribute('aria-pressed',String(button.dataset.group===group));
  }
  const list=$('timeList');
  list.replaceChildren();
  const eventsView=milestones===civilization.all;
  const visible=milestones.filter(item=>{
    if(!eventsView)return item.group===group;
    return group==='全部' || group===item.scope || eventAreas[group]?.includes(item.area);
  });
  for(const milestone of visible){
    const row=btn();
    row.type='button';
    row.className='milestoneRow';
    row.classList.toggle('eventYear',civilization.atYear(milestone.year).length>0);
    row.dataset.year=String(milestone.year);
    if(milestone.year===frame.year)row.setAttribute('aria-current','date');
    const date=addLine(row,'span','');
    date.className='milestoneDate';
    addLine(date,'small',(milestone.approximate?'约':'')+(milestone.year<0?'公元前':'公元'));
    const magnitude=Math.abs(milestone.year);
    const dateLabel=magnitude>=10000 && magnitude%100===0 ? magnitude/10000+'万' : String(magnitude);
    const number=addLine(date,'b',dateLabel);
    if(dateLabel.endsWith('万') || dateLabel.length>4)number.className='longYear';
    const copy=addLine(row,'span','');
    copy.className='milestoneCopy';
    const heading=addLine(copy,'strong',milestone.title);
    if(milestone.scope)addLine(heading,'span',milestone.scope).className='eventScope';
    addLine(copy,'span',milestone.detail);
    const arrow=addLine(row,'span','›');
    arrow.className='milestoneArrow';arrow.setAttribute('aria-hidden','true');
    row.onclick=async()=>{
      $('timeDialog').close();
      if (!await applyYear(milestone.year)) return;
      if(eventsView){
        locateEvent(milestone);
      }else if(milestone.area)goView(milestone.area,[milestone.lon,milestone.lat,3.2]);
      else if(!areas[area].regional)goView('china');
      yearControl.focus({preventScroll:true});
    };
    list.append(row);
  }
  list.scrollTop=0;
}
function timeGroups(scope){
  milestones=scope==='events'?civilization.all:scope==='china'?localMilestones:worldMilestones;
  for(const button of $('timeScope').children)button.setAttribute('aria-pressed',String(button.dataset.scope===scope));
  const groups=$('timeGroups');
  groups.replaceChildren();
  groups.classList.toggle('eventAreas',scope==='events');
  const names=scope==='events'?['全部',...Object.keys(eventAreas),'华夏大事']:new Set(milestones.map(item=>item.group));
  for(const group of names){
    const button=btn();
    button.type='button';button.textContent=group;button.dataset.group=group;
    button.setAttribute('aria-controls','timeList');
    button.onclick=()=>renderYearList(group);
    groups.append(button);
  }
  if(scope==='events'){renderYearList('全部');return;}
  const recent=milestones.filter(item=>item.year<=frame.year).at(-1)||milestones[0];
  const era=eras.find(item=>item.id===frame.era);
  renderYearList(scope==='china'&&recent.year!==frame.year ? era?.group||recent.group : recent.group);
}
for(const button of $('timeScope').children)button.onclick=()=>timeGroups(button.dataset.scope);
function openTime(){
  const chosen=previewYear??pendingYear?.year??frame.year;
  if(previewYear!==null)applyYear(chosen);
  timeGroups(civilization.atYear(frame.year).length?'events':areas[area].regional?'china':'world');
  const input=$('timeInput');
  input.value=chosen<0?'前'+Math.abs(chosen):String(chosen);
  $('timeError').hidden=true;
  $('timeDialog').showModal();
  $('timeList').querySelector('[aria-current=date]')?.scrollIntoView({block:'nearest'});
  if(matchMedia('(pointer:coarse)').matches)$('timeTitle').focus({preventScroll:true});
  else {input.focus();input.select();}
}
$('indexOpen').onclick=openTime;
$('previous').onclick=()=>{yearControl.focus();stepYear(-1);};
$('next').onclick=()=>{yearControl.focus();stepYear(1);};
for(const [id,direction] of [['previous',-1],['next',1]]){
  $(id).addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse')window.ATLAS_ONLINE?.warmAdjacent(frame.year,direction);
  });
}
yearControl.addEventListener('click',()=>yearControl.focus());
yearControl.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  switch(e.key){
    case 'ArrowRight':case 'ArrowUp':stepYear(1);break;
    case 'ArrowLeft':case 'ArrowDown':stepYear(-1);break;
    case 'Home':applyYear(firstYear);break;
    case 'End':applyYear(lastYear);break;
    case 'Enter':openTime();break;
    default:return;
  }
  e.preventDefault();
});
let wheelDistance=0,lastWheel=0,lastStep=0,wheelDirection=0;
yearControl.addEventListener('blur',()=>{wheelDistance=0;wheelDirection=0;});
yearControl.closest('.time').addEventListener('wheel',e=>{
  if(document.activeElement!==yearControl||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  e.preventDefault();
  const direction=e.deltaY>0?1:-1;
  const distance=Math.abs(e.deltaY),now=performance.now();
  // A mouse wheel notch has a line/page delta or a large, quantized pixel delta.
  if(e.deltaMode!==0||(distance>=80&&distance%20===0)){
    wheelDirection=0;stepYear(direction);return;
  }
  if(direction!==wheelDirection||now-lastWheel>180){wheelDistance=0;lastStep=0;}
  lastWheel=now;wheelDirection=direction;wheelDistance+=distance;
  if(wheelDistance>=(lastStep?72:12)&&(!lastStep||now-lastStep>=100)){
    stepYear(direction);lastStep=now;wheelDistance=0;
  }
},{passive:false});
$('timeForm').onsubmit=e=>{
  e.preventDefault();
  const v=$('timeInput').value.trim().replace(/\s/g,'').replace(/^公元前|^前|^[−－]/,'-').replace(/^公元/,'').replace(/年$/,'');
  const y=Number(v);
  if(!/^-?\d+$/.test(v)||!Number.isSafeInteger(y)||y===0||y<firstYear||y>lastYear){$('timeError').textContent='请输入公元前170万年至'+exactYear(lastYear)+'间的年份。纪年没有零年。';$('timeError').hidden=false;return;}
  $('timeDialog').close();applyYear(y);yearControl.focus();
};
const observations = [];
for(const f of frames){
  for(const p of f.places){
    if(p.from==null)observations.push({p,year:f.year});
  }
}
const fold=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
function placeList(){
  const out=$('results'), q=fold($('searchInput').value);
  const choices=[], seen=new Set();
  const datedResults=new Map();
  function add(p,y,region=false){
    const names=[p.name,p.modern,p.originalName,...[p.aliases||[]].flat()];
    if(q&&!names.some(text=>fold(text).includes(q)))return;
    if(!q && !nearArea(area,...(region?p.label:[p.lon,p.lat])))return;
    if(p.polity && y!==frame.year){
      if(!datedResults.has(y))datedResults.set(y,window.worldPlacesAt(y));
      const seat=datedResults.get(y).find(point=>point.capitalPolities?.includes(p.polity)
        && Math.abs(point.lon-p.lon)<.09 && Math.abs(point.lat-p.lat)<.09);
      if(!seat)return;
      p=seat;
    }
    const key=region?'region|'+(p.id||p.name):[p.name,p.lon,p.lat,p.kind].join('|');
    if(seen.has(key))return;
    seen.add(key);
    const exact=q&&names.some(text=>fold(text)===q);
    choices.push({p,y,region,score:(y===frame.year?8:0)+(exact?4:0)+(region||p.major||p.capitalOf?2:0)});
  }
  for(const r of frame.regions)if(r.label && q)add(r,frame.year,true);
  for(const p of frame.places)add(p,frame.year);
  if(q){
    // Among earlier/later uses of the same name, prefer the nearest documented year.
    const past=[];
    for(const p of [...window.ATLAS_DATED_PLACES,...window.worldPlacesAt.all]){
      if(frame.year<p.from||frame.year>p.to)past.push({p,year:Math.max(p.from,Math.min(frame.year,p.to))});
    }
    past.push(...observations);
    past.sort((a,b)=>Math.abs(a.year-frame.year)-Math.abs(b.year-frame.year));
    for(const {p,year} of past)add(p,year);
  }
  choices.sort((a,b)=>b.score-a.score);
  out.replaceChildren();out.scrollTop=0;
  if(!choices.length){addLine(out,'p','当前检索范围内没有匹配结果。');return;}
  function batch(start){
    for(const {p,y,region} of choices.slice(start,start+40)){
      const b=btn();b.type='button';b.className='list-row';
      addLine(b,'strong',p.name);addLine(b,'span',region?'本年疆域':p.modern||p.kind);addLine(b,'small',exactYear(y));
      b.onclick=async()=>{
        $('searchDialog').close();
        if (!await applyYear(y)) return;
        const loc=region?p.label:[p.lon,p.lat];
        if(!nearArea(area,...loc))setArea('world');
        markView(null);globe.focus(...loc,region?2.9:Math.max(4,Math.min(8,globe.getView().zoom)),false);
        if(region){
          if(!layers.regions)document.querySelector('[data-layer=regions]').click();
          regionPanel.select(p);updateLink();return;
        }
        const place=frame.places.find(point=>point.name===p.name&&point.lon===p.lon&&point.lat===p.lat);
        if(!place)return;
        if(!layers.places)document.querySelector('[data-layer=places]').click();
        regionPanel.clearSelection();globe.select(place,'place');updateLink();
        showPick({type:'place',item:place,name:place.name,...globe.project(...loc)});
      };
      out.append(b);
    }
    if(start+40<choices.length){
      const more=btn();more.className='moreRows';more.textContent='显示更多结果';
      more.onclick=()=>{more.remove();batch(start+40);};out.append(more);
    }
  }
  batch(0);
}
function openSearch(){searchStatus.hidden=true;$('searchInput').value='';placeList();$('searchDialog').showModal();$('searchInput').focus();}
let searchDownload;
const searchStatus=document.createElement('p');
searchStatus.setAttribute('role','status');
searchStatus.hidden=true;
$('results').before(searchStatus);
function updateSearch(){
  placeList();
  const needsModern=$('searchInput').value.trim() && window.ATLAS_ONLINE && !window.modernPlacesAt;
  searchStatus.hidden=!needsModern;
  if(!needsModern || searchDownload)return;
  searchStatus.textContent='正在载入近现代地名…';
  searchDownload=window.ATLAS_ONLINE.loadModernPlaces().then(()=>{
    searchStatus.hidden=true;
    if($('searchDialog').open)placeList();
  },()=>{
    searchStatus.textContent='近现代地名下载中断。';
    const retry=document.createElement('button');retry.type='button';retry.textContent='重试';
    retry.onclick=updateSearch;searchStatus.append(retry);
  }).finally(()=>{searchDownload=null;});
}
$('searchOpen').onclick=()=>{mapTools.close();openSearch();};$('searchInput').oninput=updateSearch;
function about(){
  const el=$('sources');el.replaceChildren();addLine(el,'h3','自然地理');
  addLine(el,'p','地球底色按海拔分层，地形阴影表现山脊与谷地。河道和地貌名采用现代资料，黄河下游等河段历代曾多次改道。');
  const links=addLine(el,'p','');
  for(const [label,url] of [
    ['Natural Earth 地形','https://www.naturalearthdata.com/downloads/10m-raster-data/10m-cross-blend-hypso/'],
    ['Natural Earth 水系',window.GLOBE_HYDRO_SOURCES.rivers],
    ['Natural Earth 地貌',window.GLOBE_HYDRO_SOURCES.terrain],
    ['NOAA ETOPO 2022','https://www.ncei.noaa.gov/products/etopo-global-relief-model'],
  ])links.append(dataSource(url,label));
  addLine(el,'h3','世界 · '+exactYear(frame.year));
  addLine(el,'p','疆域按年末展示，史前遗址使用现代考古名称。');
  const catalog=addLine(el,'p','全球疆域与古地名 ');
  catalog.append(dataSource('https://github.com/Seshat-Global-History-Databank/cliopatria','Cliopatria'),
    dataSource('https://doi.org/10.1038/s41597-025-04516-9','疆域数据论文'),
    dataSource('https://pleiades.stoa.org/','Pleiades 古地名库'),
    dataSource('./assets/licenses/Pleiades-attribution.txt','地名署名与许可'));
  const turningPoint=(areas[area].regional?localMilestones:worldMilestones).find(item=>item.year===frame.year);
  const events=civilization.atYear(frame.year);
  if(turningPoint && !events.some(event=>event.title===turningPoint.title)){
    const line=addLine(el,'p',turningPoint.title+'。'+turningPoint.detail+' ');
    line.append(dataSource(turningPoint.sourceUrl,turningPoint.source));
  }
  if(events.length){
    addLine(el,'h3','文明纪事');
    for(const event of events){
      const line=addLine(el,'p',(event.scope?'【'+event.scope+'】':'')+(event.approximate?'约'+exactYear(event.year)+' · ':'')+event.title+'。'+event.detail+' ');
      line.append(dataSource(event.sourceUrl,event.source));
      if(event.politySite)line.append(' · ',dataSource(event.politySite.sourceUrl,event.politySite.source));
    }
  }
  addLine(el,'h3',(frame.year>=1645?'近现代疆域 · ':'中华分图 · ')+nameOf(frame));
  if(frame.coverageLabel)addLine(el,'p',frame.coverageLabel);
  if(Number.isInteger(frame.boundaryFrom)&&Number.isInteger(frame.boundaryTo)){
    addLine(el,'p','本图所用分期资料的适用期为'+yearRange(frame.boundaryFrom,frame.boundaryTo)+'。');
  }else if(frame.regions.some(region=>Number.isInteger(region.from))){
    addLine(el,'p','各政权的图源适用期不同，点击其疆域可查看起止年份。');
  }
  if(frame.boundarySourceUrl){
    const p=addLine(el,'p','疆域图层 ');
    p.append(dataSource(frame.boundarySourceUrl,frame.boundarySource||'疆域资料'));
    if(frame.boundaryLicenseUrl)p.append(dataSource(frame.boundaryLicenseUrl,frame.boundaryLicense||'资料许可'));
  }
  for(const entry of frame.additionalBoundarySources||[]){
    const p=addLine(el,'p','补充图层 ');
    p.append(dataSource(entry.sourceUrl,entry.source),dataSource(entry.licenseUrl,entry.license));
  }
  if(frame.sourceUrl&&frame.sourceUrl!==frame.boundarySourceUrl&&frame.sourceUrl!==frame.placeSourceUrl){const p=addLine(el,'p','本年参考 ');p.append(dataSource(frame.sourceUrl,frame.source||'资料来源'));}
  if(frame.placeSourceUrl){const p=addLine(el,'p','地名依据 ');p.append(dataSource(frame.placeSourceUrl,frame.placeSource||'地名资料'));}
  $('aboutDialog').showModal();
}
$('aboutOpen').onclick=()=>{mapTools.close();about();};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
$('hitClose').onclick=hideHit;
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{mapTools.close();channels.cancelRestore();goView(b.dataset.view);};
for(const [button,factor] of [['zoomIn',1.45],['zoomOut',1/1.45]]){
  $(button).onclick=()=>{channels.cancelRestore();hideHit();markView(null);globe.zoomBy(factor);};
}
for(const event of ['pointerdown','wheel','keydown'])$('earth').addEventListener(event,channels.cancelRestore,{passive:true});
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if(e.key==='Escape'){if(picked)hideHit();else if(regionPanel.selected||$('regionPanel').classList.contains('openCompact'))regionPanel.close();}if(e.key==='/'){e.preventDefault();openSearch();}});
$('retryLoad').textContent='重试地形';
$('retryLoad').style.pointerEvents='auto';
$('retryLoad').onclick=()=>globe.retryTextures();
const early=window.ATLAS_ONLINE?.globe;
globe=early||window.createAtlasGlobe({
  home:stations.world,
  canvas:$('earth'),overlay:$('overlay'),
  previewTexture:document.getElementById('terrainPreview'),
  texture:'./assets/geo/globe/earth.webp',detailTexture:'./assets/geo/globe/earth-asia.webp',
  detailBounds:[75,15,135,55],frames,rivers:window.GLOBE_RIVERS,
  lakes:window.GLOBE_LAKES,terrainLabels:window.GLOBE_TERRAIN,onPick:showPick,onMove:move
});
if(early){
  globe.setCallbacks({onPick:showPick,onMove:move});
  globe.updatePhysical({rivers:window.GLOBE_RIVERS,lakes:window.GLOBE_LAKES,terrainLabels:window.GLOBE_TERRAIN});
}
const requestedYear=yearLink.searchParams.get('year');
const initialYear=Number(requestedYear);
setArea(area);
applyYear(/^-?\d+$/.test(requestedYear||'')&&initialYear!==0&&initialYear>=firstYear&&initialYear<=lastYear ? initialYear : 250);
if(area!=='world' && !early)goView(area,null,false);
else if(early)move(globe.getView());
channels.restore();
updateTerrainStatus(globe.getView());
}
if(window.ATLAS_ONLINE)window.ATLAS_ONLINE.startInterface=startAtlasInterface;
else startAtlasInterface();
})();
