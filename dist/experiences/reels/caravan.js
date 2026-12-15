// A 2D production. Time is in seconds on the same clock as the voices.
// Cut numbers are absolute, so even a cold link into the middle of the
// return journey gets the correct cast, direction, weather and props.
import {performanceAt} from './speech.js';
import {portrait,ride,arm} from './drawn/actors.js';
import {camel,horse} from './drawn/mounts.js';
import {backdrop,underfoot,atmosphere} from './drawn/world.js';
import {fade,clamp,silk} from './drawn/silk.js';
import {prop,prepareMap} from './drawn/scroll.js';

export const artwork=['tian','wilderness','places','portrait','rider','envoys','company','gesture'];
const {sin,PI}=Math;
const face=(at,place,pose,gesture='',pace=0)=>({at,place,pose,gesture,pace});
const run=(at,place,style,reverse=false)=>({at,place,style,reverse});
const insert=(at,place,kind)=>({at,place,kind});
export const cuts=[
  run(0,'tian','dash'),face(2.98,'tian',4,'',.92),face(4.53,'tian',3,'',.84),
  run(7.22,'tian','turn'),run(9.28,'tian','wide'),face(13.13,'tian',4,'',.46),face(15.25,'tian',1,'',.3),
  run(18,'gate','line'),face(22.56,'gate',0,'palm'),run(25.83,'desert','halt'),
  face(27.07,'desert',4,'stop',.15),face(31.33,'desert',0,'call',.31),run(33.15,'desert','hooves'),
  run(36,'camp','camp'),face(39.87,'camp',2),face(42.16,'camp',4,'point'),
  face(46.04,'camp',1,'call'),face(49.09,'camp',4),run(50.7,'camp','hooves'),run(52.16,'camp','dash'),
  run(54,'valley','line'),run(57.36,'valley','halt'),face(59.81,'valley',0,'palm'),
  face(64.21,'valley',4,'point'),run(66.38,'valley','overlook'),face(68.15,'valley',2),
  run(72,'market','camp'),insert(74.09,'market','bolt'),face(77.36,'market',2),
  face(80.17,'market',1),face(82.87,'market',5,'point'),face(86.13,'market',3,'palm'),
  run(90,'snow','pass',true),face(94.91,'gate',4,'call'),face(98.27,'gate',6,'palm'),
  run(101.2,'snow','distance',true),face(105.07,'gate',6),
  insert(108,'hall','reveal'),face(113.44,'hall',4,'palm'),face(116.63,'hall',6,'point'),
  insert(119.79,'hall','draw'),run(122.96,'snow','line'),
  face(126,'gate',4),face(130.3,'gate',6,'call'),insert(132.47,'gate','draw'),
  run(134.73,'desert','line'),run(139.62,'tian','second'),
  face(144,'tian',6,'palm'),face(148.31,'tian',7,'stop'),run(153.07,'tian','fork'),
  face(158.08,'tian',6,'call',.6),run(160.03,'dusk','second'),
  run(162,'gate','guests',true),face(167.32,'gate',7),face(170.4,'gate',6,'point'),
  insert(172.99,'hall','draw'),run(176.65,'gate','line',true),
  run(180,'dusk','wide',true),run(183.81,'gate','guests',true),face(186.36,'gate',5),
  insert(188.14,'gate','gift'),face(190.84,'gate',6),insert(192.62,'gate','reveal'),
  face(194.94,'gate',5,'palm'),run(196.18,'dusk','final')
];
export function shotAt(t){
  let i=0;while(cuts[i+1]?.at<=t)i++;
  const shot=cuts[i],end=cuts[i+1]?.at??198;
  return {shot,p:clamp((t-shot.at)/(end-shot.at))};
}
function journey(c,art,t,shot,p){
  const {place,style,reverse}=shot;
  const gallop=style==='dash'||style==='hooves',camp=style==='camp',wide=style==='wide'||style==='distance';
  const pass=style==='pass',stop=style==='halt'||style==='overlook';
  const swift=gallop||style==='second'||style==='turn'||style==='fork'||style==='final';
  const speed=swift?1:camp?0:pass?.21:stop?.25:.31;
  const scroll=gallop?2180:swift?1020:camp?0:stop?122:pass?230:wide?95:173;
  const zoom=gallop?1.36-.22*p:camp?1.29-p*.18:pass?1.18+.22*p:1.11+.083*p;
  backdrop(c,art,place,t,p,zoom,.82,scroll,reverse,t-shot.at);
  c.save();
  if(reverse){c.translate(1920,0);c.scale(-1,1)}
  function animal(x,y,s,pose,coat,seed,pace=speed){
    if(x+455*s<0||x-750*s>1920)return;
    underfoot(c,t,x,y,s,seed,pace,place==='snow');
    c.save();c.translate(x,y);c.scale(s,s);
    if(pose===-1)camel(c,t,{speed:pace,coat,seed,pack:true});
    else if(pose===-2)horse(c,t,{speed:pace,seed,coat,pack:true});
    else {
      // When reining in, integrate stride locally instead of multiplying
      // a changing frequency by the absolute time of the film.
      const phase=stop&&pose===2?2*PI*(.1573*seed+(t-shot.at)*.932*(1-.47*p)):undefined;
      ride(c,art,t,pose,pace,seed,coat,stop?fade(.22,.93,p):0,phase);
    }
    c.restore();
  }
  const team=(start,y,size,n,pace=.29)=>{for(let i=0;i<n;i++){
    animal(start-i*size*788,y-i*4,size*(1-i*.012),-1,i%3,i*1.91+2,pace);
  }};
  if(style==='hooves'){
    animal(856+112*p,1004,2.42,0,1,.2);
  }else if(gallop){
    const up=fade(0,1,p),size=1.51-.37*up;
    if(place==='tian')team(2310-1750*p,828,.48,6);
    animal(385-882*p,888,.845,4,2,2.51);
    animal(810+272*p,1140-171*up,size,0,1,.2);
  }else if(wide){
    if(style==='wide')team(1065+436*p,847,.39,6);
    animal(1274+345*p,885,.48,place==='snow'?-2:4,2,.19);
    animal(1643+351*p,918,.52,place==='snow'?-2:t>=180?5:1,1,1.08);
  }else if(style==='turn'){
    animal(387+147*p,937,1.04,4,2,1.38);
    animal(1197+114*p,1008,1.19,3,1,.27);
  }else if(stop){
    const k=fade(0,1,p);
    animal(238+263*p,877,.82,4,0,4.1,.32);
    animal(896+421*(2*p-p*p),989,1.05,2,1,3,.31*(1-k));
  }else if(camp){
    const market=place==='market';
    team(1555+241*p,923,market?.65:.69,4,market?.23:0);
    if(market)animal(160+439*p,1040,1.16,-1,2,1.01,.3);
    else animal(1922-280*p,1016,.91,-1,2,1.02,0);
  }else if(pass){
    animal(245+264*p,888,.76,-2,2,3.5);
    animal(966+410*p,991,1.01,-2,0,1.33);
  }else if(style==='fork'){
    c.save();c.translate(1920,0);c.scale(-1,1);
    animal(733+1462*p,808,.56,7,2,4.2);c.restore();
    animal(918+1533*p,911,.76,4,0,1.3);
    animal(276+529*p,1007,1,6,1,1.49,.32);
  }else if(style==='final'||style==='second'){
    team(1962-812*p,812,.45,6);
    animal(187+866*p,915,.75,style==='final'?5:4,0,2.1,.7);
    animal(873+398*p,991,1.042,6,1,1.9,.68);
    if(style==='final')silk(c,t*.76,2225,1559-1149*p,2695,196,103);
  }else{
    const retinue=style==='guests',late=t>=120;
    team(1395+465*p,839,.46,6);
    animal(523+554*p,921,.75,retinue?(t<180?7:5):4,2,1.79);
    animal(1169+562*p,977,.962,late?6:1,late?0:1,.85);
  }
  c.restore();atmosphere(c,place,t,scroll);
}
function dialogue(c,art,t,shot,p,speech){
  const {place,pose,pace,gesture}=shot;
  const main=pose<4||pose===6,side=main?1:-1,hero=pose<4;
  const role=main?'a':pose===4?'b':'c',match=role===speech.role;
  const voice=match?speech.voice:0,energy=match?speech.focus*(.43+.57*sin(PI*speech.progress)):0;
  const press=fade(0,.79,p),track=p*.64+press*.36;
  backdrop(c,art,place,t,p,1.56+track*.28,side*.93,pace*1035,!main,t-shot.at);
  const x=960+side*(14+110*track),y=pose===2?684:pose===0?585:543+6*sin(t*1.76);
  const scale=(pose===2?2.13:pose===0?2.07:1.94)+.31*track;
  portrait(c,art,t,pose,x,y,scale,pose===6,voice,energy,pace);
  if(gesture){
    const action=fade(.03,.35,p)-fade(.7,1,p);
    const call=gesture==='call'||gesture==='stop',point=gesture==='point';
    const a=call?3:point?2:0;
    const reach=action*(1+.031*sin(10*t));
    const palmX=x+side*((point?244:54)+(point?384:225)*reach);
    const palmY=1310-reach*(call?586:point?610:492);
    arm(c,art,a+(hero?0:4),palmX,palmY,1.91,side*(-.98+reach*(point?(pose===6?.217:.51):.25)+.034*sin(t*5)),!main);
  }
  atmosphere(c,place,t);
}
export async function createCaravan(canvas){
  const c=canvas.getContext('2d',{alpha:false});
  if(!c)throw new Error('Canvas unavailable');
  const art={};
  await Promise.all(artwork.map(async key=>{
    const image=new Image();image.src=new URL('./drawn/'+key+'.webp',import.meta.url);
    await image.decode();art[key]=image;
  }));
  prepareMap();
  let disposed=false;
  function draw(t,live=false){
    if(disposed)return false;
    const width=Math.max(canvas.clientWidth,canvas.clientHeight*16/9);
    const w=Math.round(Math.min(live?1536:1920,Math.max(480,width*Math.min(devicePixelRatio,2))));
    if(canvas.width!==w||canvas.height!==Math.round(w*9/16)){
      canvas.width=w;canvas.height=Math.round(w*9/16);
    }
    c.setTransform(canvas.width/1920,0,0,canvas.height/1080,0,0);
    const {shot,p}=shotAt(t);
    if(shot.style)journey(c,art,t,shot,p);
    else if(shot.kind){
      backdrop(c,art,shot.place,t,p,1.64+.19*p,.71,0,false,t-shot.at);
      c.fillStyle='#200f164f';c.fillRect(0,0,1920,1080);
      prop(c,art,t,shot.kind,p);atmosphere(c,shot.place,t);
    }else dialogue(c,art,t,shot,p,performanceAt('zhang-qian',t));
    return true;
  }
  return {draw,prepare:async()=>{},dispose(){disposed=true;for(const key of artwork)delete art[key]}};
}
