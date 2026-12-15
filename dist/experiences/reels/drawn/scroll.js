// Props photographed on a transparent 1920 x 1080 animation stage.
// The painted map is a schematic of the story, not a surveyed itinerary.
import {arm} from './actors.js';
import {silk,clamp,fade} from './silk.js';
const {sin,cos,PI,abs,sqrt,min,max,floor}=Math,turn=PI*2;
const lerp=(a,b,t)=>a+(b-a)*t;
const ink='#301d2b',tack='#4e2627',teal='#177871',wood='#663329',gilt='#f4bd57',pale='#ffedb1',verdigris='#186e6b',lapis='#143b51',red='#b82f26';
const mix=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];
const shift=(p,x,y)=>[p[0]+x,p[1]+y];
const world=(q,u,v)=>[q.x+u*cos(q.r)-v*sin(q.r),q.y+u*sin(q.r)+v*cos(q.r)];
function dice(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function at(c,x,y,r=0,sx=1,sy=sx){c.save();c.translate(x,y);if(r)c.rotate(r);if(sx!==1||sy!==1)c.scale(sx,sy)}
const paths=new Map();
function get(path){
  if(typeof path!=='string')return path;
  if(!paths.has(path))paths.set(path,new Path2D(path));
  return paths.get(path);
}
function brush(c,d,f,o,w=1){
  const p=get(d);
  if(f){c.fillStyle=f;c.fill(p)}
  if(o){c.strokeStyle=o;c.lineWidth=w;c.stroke(p)}
}
const stroke=(c,d,o,w)=>brush(c,d,null,o,w);
function shape(...points){
  const d=new Path2D();d.moveTo(...points[0]);
  for(let i=1;i<points.length;i++){
    const v=points[i];
    if(v.length===2)d.lineTo(...v);
    else if(v.length===4)d.quadraticCurveTo(...v);
    else d.bezierCurveTo(...v);
  }
  return d;
}
function line(c,points,col,w=1){stroke(c,shape(...points),col,w)}
function dot(c,x,y,w,h,f,o,r=1,angle=0){
  const d=new Path2D();d.ellipse(x,y,w,h,angle,0,turn);brush(c,d,f,o,r);
}
function rect(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function g(c,x,y,X,Y,...cols){
  const d=c.createLinearGradient(x,y,X,Y);
  cols.forEach((col,i)=>d.addColorStop(i/(cols.length-1),col));
  return d;
}
function clip(c,d){c.save();c.clip(get(d))}
function gem(c,x,y,s,col){
  dot(c,x,y,s,s,g(c,x-s,y-s,x+s,y+s,'#965021',pale,'#8e4220'),ink,s*.13);
  dot(c,x,y,s*.736,s*.736,'#54271e',gilt,1.33);
  dot(c,x,y,s*.55,s*.55,col);
  dot(c,x-.19*s,y-.26*s,.19*s,.128*s,'#fff6cb');
}
function diamond(c,x,y,w,h,f,o,l=1){
  const d=shape([x-w,y],[x,y-h],[x+w,y],[x,y+h]);d.closePath();brush(c,d,f,o,l);
}
function flower(c,x,y,s,col=gilt){
  at(c,x,y,0,s/28);
  for(let j=0;j<8;j++){
    brush(c,'M-1 1 Q-11-12-5-21 L0-28 5-21 Q11-12-1 1Z',col,wood,1.24);
    brush(c,'M0-8 Q-6-14 0-21 Q6-13 0-8Z',wood);
    c.rotate(PI/4);
  }
  dot(c,0,0,8,8,wood,col,2);dot(c,0,0,3,3,col);
  c.restore();
}
// Text is limited to the place names carried by the Mandarin narration.
// The route bends around the mountain washes and deliberately omits borders.
const itinerary=[[465,77],[386,57],[349,71],[305,46],[232,11],[184,-19],[129,-63],[79,-61],
  [39,-46],[-22,-48],[-87,-35],[-160,-48],[-226,-15],[-272,-8],[-322,-42],[-369,-69],
  [-416,-34],[-435,14],[-462,58]];
const marks=[
  [0,'长安',-12,52],[5,'河西',56,-30],[15,'大宛',0,-58],[18,'大月氏',-10,53]
];
const route=[];
for(let i=0;i<itinerary.length-1;i++){
  const a=itinerary[max(0,i-1)],b=itinerary[i],d=itinerary[i+1],e=itinerary[min(i+2,itinerary.length-1)];
  for(let j=0;j<10;j++){
    const t=j/10;
    route.push(b.map((x,k)=>x+.5*t*(d[k]-a[k]+t*(2*a[k]-5*x+4*d[k]-e[k]+t*(3*(x-d[k])+e[k]-a[k])))));
  }
}
route.push(itinerary[itinerary.length-1]);
function tipAt(u){
  const f=(route.length-1)*clamp(u),i=floor(f);
  return mix(route[i],route[min(i+1,route.length-1)],f-i);
}
function progress(p){
  // Allow the nib to rest at a city before leaving for the next leg.
  return (5*fade(.082,.316,p)+10*fade(.342,.692,p)+3*fade(.727,.872,p))/18;
}

// Expose the exact prop contact points for sound cues and seek tests.
// p is local shot progress, t is the absolute film clock in seconds.
export function propPose(t,kind,fraction){
  const p=clamp(fraction),wave=sin(t*2.17),lift=sin(PI*p);
  if(kind==='bolt'||kind==='gift'){
    const bolt=kind==='bolt',pass=fade(.141,.797,p);
    const grasp=fade(.046,.386,p),letGo=fade(.611,.943,p);
    const load=fade(.018,.401,p)*(1-fade(.728,1,p));
    const r=lerp(-.163,.071,pass)+.015*wave-.071*sin(PI*pass);
    const q={kind,p,t,r,x:lerp(1157,772,pass)+7*sin(t*1.62),
      y:(bolt?462:502)+35*(1-lift)-41*load+6*wave,open:load};
    const dx=bolt?312:326,h=bolt?74:76;
    q.left=world(q,-dx,h);
    q.right=world(q,dx,h);
    q.hands=[
      {at:shift(q.left,-(1-grasp)*529,(1-grasp)*167),angle:-.127+r+.08*(1-grasp),hold:grasp===1,curl:fade(.24,.402,p),index:0},
      {at:shift(q.right,letGo*456,letGo*112),angle:.117+r-.16*letGo,hold:letGo===0,curl:1-fade(.602,.734,p),index:4}
    ];
    return q;
  }
  const draw=kind==='draw',opening=fade(.028,.419,p);
  const open=draw?1:clamp(opening+.018*sin(PI*opening));
  const q={kind,p,t,x:960+11*sin(t*.54),y:519+6*wave+12*(1-open),
    r:draw?-.025+.009*cos(t*.763):-.11+.094*open+.012*sin(t*.64),open,
    extent:52+548*open,progress:draw?progress(p):1};
  const f=draw?q.progress:fade(.449,.928,p);
  const [tipX,tipY]=tipAt(f);
  q.tip=world(q,tipX,tipY*.887);
  const approach=draw?fade(.006,.076,p)*(1-fade(.887,.999,p)):
    fade(.303,.449,p)*(1-fade(.934,.999,p));
  const hover=1-approach;
  q.nib=shift(q.tip,105*hover,624*hover);
  const r=1.932+.122*sin(t*2.07)+.11*sin(PI*f);
  q.handle=shift(q.nib,266*cos(r),266*sin(r));
  q.brushAngle=r;
  return q;
}

function clouds(c,x,y,s,col){
  at(c,x,y,0,s);
  stroke(c,'M-54 6 L12 6 Q38 6 43 0 Q48-8 36-10 Q26-11 24-6 Q22-1 29-2 M-21 2 L31 2 M-3 10 H49 Q74 9 69-3 Q65-11 54-7 M-38-2 L16-2 Q19-19 35-14',col,1.5);
  c.restore();
}
function mountain(c,x,y,w,h,rng,far){
  at(c,x,y);
  const body=new Path2D(),apex=(rng()-.5)*w*.39;
  const ridge=[];
  for(let j=0;j<=24;j++){
    const u=j/24,v=u<.5?u*2:2-u*2;
    const X=(2*u-1)*w+apex*v,H=-h*(v**1.39+(.14*rng()-.058)*sin(PI*u)+.036*sin(j*1.77));
    ridge.push([X,H]);if(j)body.lineTo(X,H);else body.moveTo(X,H);
  }
  body.closePath();
  const tint=far?'#6b8077':'#2c554e';
  brush(c,body,g(c,0,-h,0,0,far?'#93a294':'#497168',far?'#c5b890':'#82a08b','#cdbb8805'));
  clip(c,body);
  const crease=[[apex,-h]];
  for(let j=1;j<=10;j++)crease.push([apex+w*(.17*sin(.39*j)+.092*rng()),h*(j*.111-1)]);
  brush(c,shape(...crease,[w,0],[w,-h*1.21],[apex,-h*1.21]),g(c,0,-h,0,0,'#295555c8','#2354515c','#6c764f03'));
  for(let j=0;j<12;j++){
    const yy=h*(.112*rng()+j*.058-1),xx=apex+w*(.156*sin(j*.319)+.076*rng());
    line(c,[[xx,yy],[xx-.198*w,yy+.354*h,xx-.43*w,yy+.487*h]],'#ffdd9c77',1.8+rng()*1.69);
    line(c,[[xx+.037*w,yy],[xx+.22*w,yy+.326*h,xx+.24*w,yy+.59*h]],'#193e3e64',.71+rng()*1.41);
  }
  if(h>57&&!far){
    brush(c,shape([apex-w*.61,-h*1.32],[apex+w*.71,-h*1.32],[w*.47,-h*.48],
      [apex+w*.139,-h*.791],[apex+w*.077,-h*.67],[apex,-h*.911],[apex-w*.15,-h*.642],
      [apex-w*.14,-h*.746],[apex-w*.391,-h*.533]),'#fff1c08c');
  }
  c.restore();
  line(c,ridge.slice(3,22),tint,far?.83:1.59);
  c.restore();
}
function forest(c,x,y,n,rand){
  for(let j=0;j<n;j++){
    const w=rand()*4+2,h=rand()*11+7;
    const u=x+j*6,v=y+rand()*6;
    line(c,[[u,v],[u,v-h]],'#553829',1.13);
    for(let k=0;k<3;k++){
      const r=w*(1-k*.241),l=v-h*.196-k*3.622;
      brush(c,shape([u-r,l],[u,l-h*.443],[u+r,l],[u,l-1]),'#285141b7');
    }
  }
}
function river(c,path,w){
  stroke(c,path,'#97684298',w+2.5);
  stroke(c,path,'#549290',w);
  stroke(c,path,'#92b8a6',w*.53);
  stroke(c,path,'#fae7ab96',w*.17);
}
function town(c,x,y,size){
  at(c,x,y,0,size);
  const roof=(x,y,w)=>{
    brush(c,shape([x-w,y],[x-w*.46,y+3,x-w*.26,y-9],[x+w*.26,y-9],[x+w*.46,y+3,x+w,y],
      [x+w*.614,y+4],[x-w*.614,y+4]),'#214c43','#3b3222',1.15);
    rect(c,x-w*.54,y+3,w*1.08,6,'#954429');
    for(let i=-1;i<2;i++)rect(c,x+i*w*.36-1,y+4,2,4,'#ffcd7a');
  };
  roof(-13,-1,12);roof(13,-1,12);
  rect(c,-10,-17,20,23,'#a6512b');
  roof(0,-12,19);roof(0,-23,13);
  rect(c,-23,2,46,7,'#64482c');rect(c,-3,0,6,9,'#3f2520');
  line(c,[[-30,10],[-2,9],[28,10]],'#5e3625',1.78);
  c.restore();
}


function title(c,txt,x,y,size,col,angle=0){
  at(c,x,y,angle);
  c.textAlign='center';c.textBaseline='middle';
  c.font='bold '+size+'px "STKaiti","KaiTi","Kaiti SC","Noto Serif CJK SC",serif';
  c.lineWidth=size*.161;c.strokeStyle='#f6d092ce';c.strokeText(txt,0,0);
  c.fillStyle=col;c.fillText(txt,0,0);
  c.restore();
}
function parchment(c){
  const rng=dice(813271);
  rect(c,-641,-274,1282,548,g(c,0,-274,0,274,'#704226','#e4b46e','#f4d69b','#f1cc88','#8b512b'));
  rect(c,-628,-239,1256,478,g(c,-610,-233,559,179,'#ad7037','#e6b768','#f5da9e','#edc380','#edcc95','#b77b43'));
  rect(c,-631,-227,1262,454,g(c,0,-226,0,227,'#92632936','#fff7c43f','#fae8a125','#883f2332'));
  for(let j=0;j<62;j++){
    const x=rng()*1250-625,y=rng()*425-217,r=rng()*89+33;
    const haze=c.createRadialGradient(x,y,1,x,y,r);
    haze.addColorStop(0,j%3?'#fff0ae32':'#77382017');haze.addColorStop(1,'#cf985100');
    rect(c,x-r,y-r,2*r,2*r,haze);
  }
  c.save();c.beginPath();c.rect(-618,-218,1236,436);c.clip();
  for(let j=0;j<37;j++){
    mountain(c,-612+j*35,-135+rng()*36,31+rng()*75,28+rng()*83,rng,true);
  }
  const ridges=[
    [-562,-59,-254,-91,12,47,72],[-218,-107,61,-87,12,57,98],
    [-362,142,-220,12,10,44,91],[-247,7,49,77,17,48,54],
    [-187,204,68,174,9,58,78],[106,113,283,136,8,39,72],
    [321,183,554,171,11,39,39],[380,-56,579,-49,8,41,57]
  ];
  for(const [x,y,X,Y,n,w,h] of ridges){
    for(let j=0;j<n;j++){
      const u=j/(n-1);
      const [a,b]=mix([x,y],[X,Y],u);
      mountain(c,a+10*rng(),b+17*rng(),w*(.544+rng()*.94),h*(.53+.611*rng()),rng,j<n*.3);
    }
  }
  // Branches of the river system and the oasis chain through the interior.
  river(c,'M532 254 C530 147 586 98 531 47 S453 2 445-32 C437-96 347-44 339-17 Q331 3 299-6',8.44);
  river(c,'M552 100 Q489 89 456 82 C397 76 340 99 306 84',5.217);
  river(c,'M-261 93 Q-329 73-388 77 C-458 104-451 58-505 49 Q-581 34-644-61',6.53);
  river(c,'M-316-92 Q-379-76-442-84 T-654-95',4.29);
  river(c,'M-203-62 C-153-47-91-94-37-63 S7-55 29-52',3.68);
  for(const [x,y] of [[-47,-56],[36,-70],[-559,-86],[-478,72],[431,-49]]){
    dot(c,x,y,19,6,'#478780a1','#8a60377a',1.08,-.19);
    line(c,[[x-11,y],[x+4,y-1]],'#fff4b7bb',1.37);
  }
  for(let j=0;j<26;j++)forest(c,-511+rng()*1030,105+rng()*103,4+floor(4*rng()),rng);
  for(let j=0;j<29;j++)clouds(c,rng()*1200-600,(j%2?1:-1)*(108+99*rng()),.397+rng()*.474,'#8e563287');
  for(let i=0;i<1620;i++){
    const x=1236*rng()-618,y=436*rng()-218;
    rect(c,x,y,rng()*7.557,.44+rng()*.576,i%3?'#8b532524':'#ffefb864');
  }
  // An irregular paper edge and scattered leaf-sized inclusions.
  for(let i=0;i<550;i++){
    const x=1236*rng()-618,y=436*rng()-218;
    dot(c,x,y,.17+2.13*rng(),.12+1.17*rng(),i%3?'#77332a23':'#ffd58894',null,1,3*rng());
  }
  for(const [i,txt,dx,dy] of marks){
    const [x,y]=itinerary[i];
    town(c,x,y-13,i===0?1.579:.992);
    title(c,txt,x+dx,y+dy,i===0?31:27,'#502915');
  }
  title(c,'葱岭',-294,93,21,'#684832',-.42);
  title(c,'天山',-51,-149,21,'#63452c',.04);
  // Thin double border and a lacquer name slip bound into the silk brocade.
  rect(c,511,-200,53,146,'#743b22');rect(c,513,-198,49,142,gilt);
  rect(c,515,-196,45,138,'#512820');rect(c,517,-194,41,134,'#f4d490');
  for(const [i,txt] of Array.from('西行图').entries())title(c,txt,537,-168+42*i,31,'#573623');
  at(c,-521,173,-.086);
  rect(c,-23,-23,46,46,'#a92d22');rect(c,-20,-20,40,40,'#efb668');rect(c,-18,-18,36,36,'#a92d22');
  stroke(c,'M-14-5 H15 M-13-12 H13 M0-12 V12 M-9-1 V9 M10-1 V8 M-12 13 H13','#fbe095',2.45);c.restore();
  c.restore();
  for(const side of [-1,1]){
    at(c,0,side*218,0,1,side);
    rect(c,-625,0,1250,56,g(c,0,0,0,56,'#13323a','#286669','#225a64','#143540'));
    for(let x=-610;x<625;x+=42){
      flower(c,x,28,14.5,'#deac59');
      diamond(c,x+21,28,6,9,'#752d28',pale);
    }
    for(const i of [0,3,7,47,51,54])rect(c,-625,i,1250,i%2?1.71:1.12,i%2?gilt:'#d5903a');
    for(let i=0;i<3;i++)rect(c,-625,-3-i*4,1250,i===0?1.66:.923,'#8a4a2e');
    c.restore();
  }
}
let painting;
export function prepareMap(){
  // Cache the many small ink marks once. Motion, routing and every roll
  // are independent vector passes; no bitmap is stretched to open the map.
  if(!painting){
    if(typeof document==='undefined')return;
    const sheet=document.createElement('canvas');sheet.width=1923;sheet.height=822;
    const d=sheet.getContext('2d');d.scale(1.5,1.5);d.translate(641,274);
    d.lineJoin='round';d.lineCap='round';parchment(d);painting=sheet;
  }
}
function paintedGround(c){
  prepareMap();
  if(painting)c.drawImage(painting,-641,-274,1282,548);
  else parchment(c);
}
function spindle(c,x,y,h,w,t){
  at(c,x,y,0,1,h/274);
  // Dark wood, gilt collars, polished agate caps and engraved rings.
  rect(c,-w*.48,-306,w*.96,612,g(c,-w*.48,0,w*.48,0,ink,wood,ink));
  rect(c,-w,-274,w*2,548,g(c,-w,0,w,0,'#301b22','#985039','#cf8446','#8b452d','#38202a','#201722'));
  rect(c,-w*.581,-271,w*.123,542,'#ffc57666');
  for(const sign of [-1,1]){
    at(c,0,sign*246,0,1,sign);
    const metal=g(c,-w,0,w,0,'#6b331e','#c8772a','#ffed9a','#ffcf69','#af6128','#51251e');
    for(const [z,l,u] of [[-27,6,1.12],[-19,4,.994],[8,17,1.21],[28,6,.824],[54,7,.961]]){
      rect(c,-w*u,z,2*w*u,l,metal);rect(c,-w*u,z+l-1,2*w*u,1.4,ink);
    }
    rect(c,-w,-14,2*w,20,g(c,-w,0,w,0,ink,verdigris,lapis));
    diamond(c,-3,-4,w*.41,8,gilt,ink);
    diamond(c,-3,-4,w*.2,5,litColor(t));
    rect(c,-w*.707,35,w*1.414,17,g(c,-w,0,w,0,ink,verdigris,lapis,ink));
    dot(c,0,62,w*.84,6,wood,ink,2);
    c.restore();
  }
  c.restore();
}
function litColor(t){return cos(t*4.31)>.967?'#fffce7':pale}
function mapRoute(c,q){
  const span=q.progress*(route.length-1),end=floor(span);
  const p=new Path2D();p.moveTo(...route[0]);
  for(let i=1;i<=end;i++)p.lineTo(...route[i]);
  p.lineTo(...tipAt(q.progress));
  stroke(c,p,'#fff2b3c7',9.23);
  stroke(c,p,'#8a2e218d',5.75);stroke(c,p,'#b13423',3.671);
  for(let j=1;j<=end;j+=2){
    const [x,y]=route[j];
    dot(c,x,y+.476*sin(j),2.42+sin(j*5.356),1.916,'#ad2f1f');
  }
  for(const [i] of marks){
    if(i*10>span+.01)continue;
    const [x,y]=route[i*10];
    dot(c,x,y,9.8,9.8,'#fbdb8b','#8a3722',1.54);
    dot(c,x,y,6.12,6.12,'#ab3120');dot(c,x-1.42,y-1.34,1.9,1.9,pale);
  }
}
function unroll(c,q){
  const w=q.extent;
  at(c,q.x,q.y,q.r,1,.887);
  c.save();c.shadowColor='#2d111c87';c.shadowOffsetY=14;c.shadowBlur=31;
  rect(c,-w,-273,2*w,546,wood);c.restore();
  c.save();c.beginPath();c.rect(-w,-274,w*2,548);c.clip();
  paintedGround(c);mapRoute(c,q);
  for(const sign of [-1,1]){
    at(c,sign*w,0,0,sign,1);
    rect(c,-85,-274,86,548,g(c,-85,0,0,0,'#a27c4300','#6b300e18','#ffe0a454','#6f36124d','#230f1a94'));
    rect(c,-11,-273,14,546,g(c,-11,0,1,0,'#67382342','#ffdf89c7','#804424'));
    c.restore();
  }
  c.restore();
  for(const s of [-1,1]){
    spindle(c,s*w,0,274,26+12*(1-q.open),q.t);
    const width=26+12*(1-q.open);
    at(c,s*(w+.4*width),-241,0,s,1);
    // A short cord swings away from each roller as the silk unfurls.
    const drift=.128*sin(q.t*3.18+s)-.41*sin(PI*q.open);
    stroke(c,'M-22-12 Q-1 8 23-6 M-15-12 Q-2 10 22-5',wood,6);
    stroke(c,'M-22-12 Q-2 4 24-8 M-16-9 Q0 9 24-2',gilt,2.81);
    gem(c,24,-2,9,red);
    at(c,24,-2,-1.286+drift);
    silk(c,q.t+.763*s,0,0,104,18,4);
    c.restore();c.restore();
  }
  c.restore();
}


function writing(c,art,q){
  const [x,y]=q.nib,[a,b]=q.handle;
  const angle=q.brushAngle;
  if(y>1120)return;
  dot(c,x+8,y+7,16,7,'#702d2636');
  at(c,x,y,angle);
  brush(c,'M0 0 Q24-2 44-11 L68-10 68 10 Q34 12 0 0Z',
    g(c,0,0,67,0,'#852316','#801708','#4f2323','#e9c994','#ce9557'),ink,1.3);
  stroke(c,'M11 0 L49-5 60-2 M40 4 L61 6','#ffe3a982',1.15);
  rect(c,64,-12,364,24,g(c,0,-12,0,12,ink,'#914427','#b36730','#6d2c24','#371520',ink));
  for(let j=0;j<4;j++)rect(c,68,8-j*5,350,.698,'#dd9a536a');
  const metal=g(c,0,-14,0,14,'#572622','#f0a33b','#fff2a7','#ad5b22','#5a2d24');
  rect(c,64,-14,38,28,metal);rect(c,76,-14,17,28,lapis);
  for(let d of [99,113,119,165,169,386,391,400,412,419])rect(c,d,-12,4,24,metal);
  for(let i=0;i<3;i++)diamond(c,130+i*14,0,6,9,gilt,ink);
  c.restore();
  // The clenched glove wraps around the handle. The visible upper shaft
  // ends beneath the hand, so the tip remains registered to the wet stroke.
  const size=max(1.093,(1102-b)/360);
  arm(c,art,1,a,b,size,-1.565+.063*sin(3.3*q.t),false);
}
function pointer(c,art,q){
  const [x,y]=q.nib;
  if(y>1120)return;
  const a=-1.233+.184*sin(q.t*1.276),size=max(1.348,(1155-y)/(414*-sin(a)));
  dot(c,x,y+8,14,7,'#712f224d');
  arm(c,art,2,x,y,size,a,false);
}
export function prop(c,art,t,kind,p){
  const q=propPose(t,kind,p);
  c.save();c.lineJoin='round';c.lineCap='round';
  if(kind==='draw'||kind==='reveal'){
    unroll(c,q);
    if(kind==='draw')writing(c,art,q);
    else pointer(c,art,q);
  }else if(kind==='bolt'||kind==='gift')exchange(c,art,q);
  c.restore();return q;
}


// An unfurling piece of embroidered silk. The warp and its hem are sampled
// at the same columns so the ornaments ride the cloth's moving lower edge.
function cloudBird(c,x,y,size,side){
  at(c,x,y,0,side*size,size);
  const d='M9-3 C20-29 38-27 38-7 Q38-1 33 0 Q49-2 56-12 Q52-16 42-16 Q40-42 15-37 L0-29 Q6-23 0-18 C-20-7-31-18-41-33 Q-55-52-81-49 C-57-29-68-19-35-3 Q-59-15-59-7 Q-41 6-21 7 Q-43 9-48 25 Q-29 18-15 21 Q-42 30-32 46 C-16 24 16 36 31 18 Q38 9 34 5 C30 13 15 13 9-3Z';
  brush(c,d,g(c,0,-41,0,47,'#fbd598','#fee5a7','#b57234'),wood,1.47);
  stroke(c,'M17-23 Q27-32 31-21 M7-2 Q-10 8-27-5 M-5 11 Q6 15 16 11 M-6 18 L2 17',wood,1.51);
  dot(c,31,-18,2.71,2.71,ink);
  for(let i=0;i<5;i++){
    at(c,-21-i*4.1,-7-i*4,.04*i);
    brush(c,'M0 0 Q-10-1-25-19 Q-5-13 0 0Z',i%2?verdigris:lapis,wood,1.38);
    stroke(c,'M-6-4 L-18-14',gilt,1.33);
    c.restore();
  }
  for(let i=0;i<3;i++){
    at(c,-6-i*4,19+3*i,-.256*i);
    stroke(c,'M0 0 C-47-8-66 7-76 15 Q-85 22-80 28 Q-66 36-64 22 Q-62 12-73 19',gilt,2.513);
    c.restore();
  }
  c.restore();
}
function border(c,x,y,w,pitch,s){
  for(let i=0;i<=w/pitch;i++){
    const k=x+i*pitch;
    diamond(c,k,y,s*.63,s,gilt,wood,1.51);
    diamond(c,k,y,s*.432,s*.72,'#962f25',pale,1.32);
    dot(c,k,y,s*.141,s*.199,pale);
  }
}
function embroidered(c,q){
  const w=256,n=50,y=(q.open*107)+130,t=q.t;
  const warp=(u,v)=>{
    const dx=18*sin(t*2.651-3.5*v)+7*cos(t*4.321+u*6.16-3*v);
    const f=sin(26.6*u+3*t+v)+.533*sin(46*u+5*t-v);
    return [u*2*w-w+v*dx-10*v*(u-.5),53+y*v+v*(f*6.323+8.237*cos(u*3+t*5.14))];
  };
  const edge=(v,reverse=false)=>Array.from({length:n+1},(_,i)=>warp((reverse?n-i:i)/n,v));
  const panel=shape(...edge(0),...edge(1,true));panel.closePath();
  c.save();c.shadowColor='#350e13a7';c.shadowBlur=31;c.shadowOffsetY=10;
  brush(c,panel,lapis,ink,4);c.restore();
  clip(c,panel);
  brush(c,panel,g(c,-231,40,87,302,'#122746','#135961','#126e6e','#063e56'));
  for(let i=-16;i<=16;i++){
    for(const j of [-1,1])line(c,[[17*i,30],[17*i+311*j,340]],'#e5d59626',.94);
  }
  for(let i=0;i<11;i++){
    const X=warp(i/10,.54);
    clouds(c,X[0],X[1]+32*sin(i*1.18),.688,'#fbc46568');
  }
  const dy=83+y*.379;
  const breathe=sin(t*3.319);
  for(const s of [-1,1]){
    cloudBird(c,s*119+4*breathe,dy+7*sin(t*4.143+s),.932+.271*q.open,-s);
  }
  flower(c,5*breathe,dy,32+11*q.open,pale);
  flower(c,5*breathe,dy,18+8*q.open,gilt);
  gem(c,5*breathe,dy,11,'#c63616');
  for(const side of [0,1]){
    const a=side?.949:.051;
    const points=Array.from({length:13},(_,i)=>warp(a,i/12));
    line(c,points,tack,29);line(c,points,gilt,26);
    line(c,points,lapis,20);
    for(let j=1;j<13;j++){
      const [x,y]=warp(a,j/13);
      diamond(c,x,y,7,9,pale,wood,1.22);diamond(c,x,y,4,5,'#bb4125');
    }
  }
  brush(c,shape(...edge(.787),...edge(1,true)),'#8a1f2c',ink,2);
  for(const [v,r] of [[.792,3],[.823,1.477],[.959,2.18],[.983,2.91]]){
    line(c,edge(v),pale,r);
  }
  for(let i=0;i<=24;i++){
    const u=i/24,[x,z]=warp(u,.896);
    at(c,x,z,.289*cos(24*u+3*t));
    diamond(c,0,0,9,5+.033*y,pale);
    diamond(c,0,0,5,2.71+.016*y,teal);c.restore();
  }
  // Moving highlights cut across the entire design, including the selvedge.
  for(let i=0;i<=9;i++){
    const u=i/9,w0=22+9*sin(t*4.1+i);
    const points=Array.from({length:15},(_,j)=>warp(u+.036*sin(3.5*t+i-j*.142),j/14));
    line(c,points,'#00132e50',w0);
    line(c,points.map(([x,z])=>[x+w0*.784,z]),'#fff7cd32',w0*.456);
    line(c,points.map(([x,z])=>[x+w0*.574,z]),'#fffde849',1.816);
  }
  rect(c,-280,52,560,67,g(c,0,52,0,119,'#241424ab','#24142400'));
  c.restore();
  for(let i=0;i<29;i++){
    const u=i/28,[x,z]=warp(u,1);
    at(c,x,z,.217*sin(t*5.71-u*4.81));
    brush(c,'M-3 0 L-5 16 -1 11 2 18 6 15 3 0Z',i%2?gilt:'#943120',wood,.953);
    dot(c,0,1,3.48,3.19,pale);c.restore();
  }
}
function spool(c,q,bolt){
  const W=bolt?385:394,R=bolt?83:74;
  const gold=g(c,0,-R,0,R,'#682a1e','#ce7835','#ffefb9','#b36824','#fec966','#a45a22','#532128');
  for(const s of [-1,1]){
    at(c,s*W,0,0,s,1);
    rect(c,-16,-32,105,64,g(c,0,-32,0,32,ink,wood,'#c87843',wood,ink));
    rect(c,42,-39,18,78,gold);
    rect(c,61,-33,5,66,gold);
    rect(c,80,-35,13,70,gold);
    dot(c,92,0,8,34,wood,ink,2.17);
    dot(c,95,-3,8,25,verdigris,ink,1.92);c.restore();
  }
  const tube=shape([-W,-R],[W,-R],[W+17,-R,W+16,R,W,R],[-W,R],[-W-32,R,-W-30,-R,-W,-R]);
  tube.closePath();
  brush(c,tube,ink,ink,6.3);
  clip(c,tube);
  brush(c,tube,bolt?
    g(c,0,-R,0,R,'#0a3239','#187877','#359c8b','#1e7471','#195c61','#0a3544','#0b1b39'):
    g(c,0,-R,0,R,'#80502e','#c07b37','#f3d08a','#e3bb73','#b88449','#783c28'));
  for(let j=0;j<132;j++){
    const y=R*sin(j*.244);
    rect(c,-W-12,y,2*W+24,j%2?.41:.618,j%2?'#351e2451':'#ffefc932');
  }
  for(const s of [-1,1]){
    at(c,s*W,0,0,-s,1);
    rect(c,1,-R,113,2*R,bolt?'#9e2b27':lapis);
    for(const [x,w] of [[2,8],[12,2],[24,3],[71,3],[81,8],[97,4],[116,5],[130,2]])rect(c,x,-R,w,2*R,gold);
    for(let j=-3;j<=3;j++)flower(c,48,j*26,12.9,gilt);
    if(bolt){
      clouds(c,186,-17,.843,gilt);clouds(c,228,36,.741,gilt);
      flower(c,250,-32,21,gilt);flower(c,161,21,18.58,gilt);
    }else{
      for(let i=0;i<7;i++){
        const x=129+22*i,y=15*sin(i*2.01);
        brush(c,shape([x-16,29],[x,y-19],[x+13,24],[x+6,19],[x+25,36]),'#3e6159a8');
        stroke(c,shape([x-16,29],[x,y-19],[x+11,19]),'#503421',1.163);
      }
      clouds(c,183,-23,.871,'#813e1d99');
    }
    c.restore();
  }
  if(bolt){
    for(let j=0;j<3;j++){
      at(c,0,-42+j*42,.032*sin(j));
      border(c,-92,0,184,23,15);c.restore();
    }
  }else{
    // The returning parcel travels with its tie still fastened.
    rect(c,-78,-R,149,R*2,lapis);
    for(const x of [-62,-47,45,61])rect(c,x,-R,4,R*2,gold);
    flower(c,0,-6,43,gilt);
  }
  rect(c,-W-20,-R,2*W+50,2*R,g(c,0,-R,0,R,'#230e2387','#fff2b12d','#fbeaca33','#4d182504','#3b0c1537','#271120a3'));
  const x=-87+231*sin(q.p*4.3+q.r);
  rect(c,-404,-84,808,170,g(c,x-88,-71,x+213,38,'#fff9d500','#fffad83a','#fff7d900'));
  c.restore();
  dot(c,W,0,21,R,wood,ink,2.83);
  for(let i=0;i<7;i++)dot(c,W,0,19-i*2.47,R-6-i*10,i%2?bolt?lapis:'#955027':bolt?teal:pale,ink,1.672);
  if(!bolt){
    for(const s of [-1,1]){
      line(c,[[s*128,-74],[s*80,-6,s*79,28],[s*70,59,s*77,74]],ink,15);
      line(c,[[s*128,-74],[s*80,-6,s*79,28],[s*70,59,s*77,74]],red,11);
    }
    stroke(c,'M-80 29 Q-1 70 80 29',ink,19);
    stroke(c,'M-80 29 Q-1 70 80 29',red,13);
    for(const sign of [-1,1]){
      at(c,0,42,-.134*sign+.061*sin(q.t*3.211),sign,1);
      brush(c,'M3 0 Q-94-47-124-15 C-127 18-73 15 0 0Z','#bc3022',ink,2.542);
      brush(c,'M-11-2 Q-91-36-113-13 Q-120 4-11-2Z','#6e1f29',gilt,1.23);
      c.restore();
    }
    flower(c,0,46,37,gilt);gem(c,0,46,19,verdigris);
  }
}
function palm(c,art,h,fingers){
  const side=h.index===4?-1:1,[x,y]=h.at;
  const size=max(1.73,(side===1?x:1920-x)/318);
  if(!fingers){arm(c,art,h.index,x,y,size,h.angle,side<0);return}
  if(h.curl<=0)return;
  // The thumb stays behind the roll. Only the curling fingertips occlude
  // the front edge; both passes use the same registered hand cel.
  at(c,x,y,h.angle,side*size,size);
  c.beginPath();c.rect(-98,24-h.curl*88,260,106);c.clip();
  clip(c,side===1?
    'M-38 3 Q-17 2 4-5 L31-17 46-33 74-53 121-58 123 16-36 32Z':
    'M-20 3 Q-1 2 29-17 L50-31 84-48 132-56 129 13-21 35Z');
  arm(c,art,h.index,0,0,1,0,false);
  c.restore();c.restore();
}
function exchange(c,art,q){
  const bolt=q.kind==='bolt';
  for(const h of q.hands)palm(c,art,h,false);
  at(c,q.x,q.y,q.r);
  if(bolt)embroidered(c,q);
  else{
    for(const s of [-1,1]){
      at(c,s*6,50,-PI*.5+s*.31+.08*sin(q.t*2.46),1,1);
      silk(c,q.t+s*.32,0,0,s>0?197:155,35,19);c.restore();
    }
  }
  spool(c,q,bolt);
  c.restore();
  for(const h of q.hands)palm(c,art,h,true);
}
