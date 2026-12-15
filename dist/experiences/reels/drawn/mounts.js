// Cel drawings in a horse's local side view. +X points to the nose,
// the ground is Y=0, 250 units = 1 metre. All motion is a function of time.
// Draw far leg of rider, layer:'back', rider, then layer:'front' with hand.
// A pose query (layer:'pose') does not touch the context. Angles in radians.
const {sin,cos,PI,pow,abs,min,max,sqrt,hypot}=Math,turn=2*PI;
const unit=x=>max(0,min(1,x)),smooth=x=>unit(x)**2*(3-2*unit(x)),mix=(a,b,u)=>a+u*(b-a);
const pt=(a,b,u,dx=0,dy=0)=>[mix(a[0],b[0],u)+dx,mix(a[1],b[1],u)+dy];
const spin=(a,p,r)=>[a[0]+p[0]*cos(r)-p[1]*sin(r),a[1]+p[0]*sin(r)+p[1]*cos(r)];
const offset=(p,x,y)=>[p[0]+x,p[1]+y];
const ink='#2a1a28',tack='#512334',amber='#edab48',lit='#ffdf8f',brown='#8c4432';
const ocean='#19415a',teal='#2b8090',wine='#9c2336',red='#d74632';
const cache=new Map();
function shape(d){
  if(typeof d!=='string')return d;
  if(!cache.has(d))cache.set(d,new Path2D(d));
  return cache.get(d);
}
function stroke(c,d,color=ink,w=2){
  if(!color)return;
  c.strokeStyle=color;c.lineWidth=w;c.stroke(shape(d));
}
function paint(c,d,f,s=null,w=2){
  if(f){c.fillStyle=f;c.fill(shape(d))}
  if(s)stroke(c,d,s,w);
}
function oval(c,x,y,rx,ry,f,s,w=1.5,r=0){
  const d=new Path2D();d.ellipse(x,y,rx,ry,r,0,turn);paint(c,d,f,s,w);
}
function grad(c,x,y,X,Y,...stops){
  const g=c.createLinearGradient(x,y,X,Y);
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
}
function curve(...a){
  const p=new Path2D();p.moveTo(...a[0]);
  for(let i=1;i<a.length;i++){
    const b=a[i];
    if(b.length===2)p.lineTo(...b);
    else if(b.length===4)p.quadraticCurveTo(...b);
    else p.bezierCurveTo(...b);
  }
  return p;
}
function join(...a){
  const p=curve(...a);p.closePath();return p;
}
function at(c,x,y,r=0){c.save();c.translate(x,y);if(r)c.rotate(r)}
function inside(c,d){c.save();c.clip(shape(d))}
function braid(c,d,r=6,h=tack,g=amber){
  stroke(c,d,ink,r+2.1);stroke(c,d,h,r);stroke(c,d,g,1.12);
}
function coin(c,x,y,r=5){
  oval(c,x,y,r,r,'#b76a2d',ink,1.3);
  oval(c,x-.46,y-.65,r*.792,r*.783,amber);
  oval(c,x-r*.24,y-r*.4,r*.356,r*.258,'#fff1b4');
  if(r>6)oval(c,x,y,r*.39,r*.39,teal,ink,1);
}
function lozenge(c,x,y,w,h,f,o=null,l=1.4){
  paint(c,join([x-w,y],[x,y-h],[x+w,y],[x,y+h]),f,o,l);
}
function tassel(c,x,y,r,h,col=red){
  at(c,x,y,r);c.scale(h/51,h/51);
  paint(c,'M-2 0 Q-4 8-2 12 Q-14 37-11 49 L-7 41 -7 51 0 49 6 52 7 39 11 47 Q12 29 4 12 L3 0Z',col,ink,1.47);
  paint(c,'M-2 14 Q-9 26-10 44 L-5 31 -3 47 0 26 4 48 3 16Z','#671e3c82');
  stroke(c,'M4 18 Q8 26 8 38 M1 17 L0 32','#ffb075',1.26);
  oval(c,0,10,5,4,amber,ink,1);coin(c,0,0,5);c.restore();
}

// Each swatch has separate sun, midtone, reflected light, shadow and mane inks.
const horseColors=[
  ['#ffca80','#dc8146','#ac4b2d','#783133','#52263a','#341e2a','#231929','#573048','#94604a'],
  ['#fff8d6','#ffefca','#e1c6ae','#ac95a0','#755f73','#49334b','#54435a','#947385','#f6cfaa'],
  ['#abadbf','#625d79','#39344d','#29243e','#1b1932','#171223','#1d172c','#3a2a48','#806282'],
  ['#ffea94','#f4b64e','#d27b32','#99502d','#5e2d35','#3c1d2b','#382132','#623738','#be7850']
];
const camelColors=[
  ['#fff0a5','#efbf74','#ca8a4f','#995536','#693839','#402334','#573135','#874530','#dd9a5b'],
  ['#fff5c7','#ffe3a8','#efc68a','#b67a50','#8b5345','#523434','#83453d','#b16e4a','#edcb8c'],
  ['#ffc883','#c78246','#945534','#6c3731','#432538','#311b28','#462337','#71352f','#a85f46'],
  ['#ffda94','#efa457','#c5703c','#974331','#542c35','#39202d','#582334','#753132','#ce7837']
];

// Smoothly interpolate the painted key poses using a cyclic Hermite spline.
function sample(keys,f){
  const n=keys.length;
  let i=0;while(i<n-1&&keys[i+1][0]<=f)i++;
  const a=keys[(i+n-1)%n],b=keys[i],d=keys[(i+1)%n],e=keys[(i+2)%n];
  const dx=(d[0]-b[0]+1)%1,u=(f-b[0])/dx;
  const l=(d[0]-a[0]+1)%1,r=(e[0]-b[0]+1)%1;
  return b.slice(1).map((v,j)=>v+(d[j+1]-v)*smooth(u)+
    dx*u*(1-u)*((1-u)*(d[j+1]-a[j+1])/l-u*(e[j+1]-v)/r));
}
// Sole X, clearance, hoof pitch, elbow/stifle X, elbow/stifle lift.
// During stance X moves backwards linearly to match the passing ground.
const fore=[
  [0,272,0,0,160,0],[.132,151,0,0,118,0],[.274,21,0,0,86,5],
  [.353,-29,39,.92,76,1],[.475,15,113,1.38,91,17],
  [.607,94,142,1.27,126,34],[.717,200,125,.738,162,42],
  [.814,279,92,-.014,185,26],[.912,312,54,-.364,181,14]
];
const hind=[
  [0,-15,0,0,-57,4],[.135,-139,0,0,-86,0],[.265,-258,0,0,-134,6],
  [.347,-314,31,.552,-168,4],[.462,-320,78,.932,-170,12],
  [.587,-254,111,1.198,-131,21],[.729,-121,103,.997,-77,31],
  [.863,-10,66,.15,-45,27],[.936,8,34,-.162,-46,16]
];
function gait(t,o,camel){
  const speed=max(0,o.speed??(camel?.29:1)),seed=Number(o.seed)||0;
  const move=smooth(speed/.24),run=camel?0:smooth((speed-.31)/.57);
  const rate=camel?.684+speed*.362:mix(.7+speed*.746,1.236+speed*.724,run);
  const phase=o.phase??turn*(t*rate+.1573*seed),time=t+1.371*seed;
  const bob=move*mix((camel?4.4:5.45)*sin(2*phase-.763),19*sin(phase-1.343),run)+1.246*sin(time*2.021);
  const tilt=move*mix((camel?.028:.018)*sin(2*phase+.725),-.092*cos(phase-1.273),run);
  const base=[0,(camel?-311:-303)+bob],seat=spin(base,[0,camel?-99:-95],tilt);
  const swivel=move*(.061*sin(phase-.94)+run*.114)+.032*sin(time*2.26)-(o.pull||0)*.223;
  const neckBase=spin(base,camel?[158,12]:[151,-37],tilt);
  const neckAngle=tilt+swivel;
  const crown=spin(neckBase,camel?[132,-206]:[119,-128],neckAngle);
  const headAngle=neckAngle+move*.053*sin(phase*2+.2)+.034*cos(time*1.78)+(o.pull||0)*.283;
  const bit=spin(crown,camel?[95,-2]:[85,55],headAngle);
  const g={base,seat,bit,tilt,phase,bob,move,run,time,seed,neckBase,neckAngle,crown,headAngle};
  // Back-to-front painter order: far hind and fore, then near hind and fore.
  // The public pose and every painted joint share the same solved positions.
  g.legs=[targets(g,false,false,camel),targets(g,true,false,camel),
    targets(g,false,true,camel),targets(g,true,true,camel)];
  return g;
}
function targets(g,front,near,camel){
  const {phase,base,tilt,move,run}=g;
  const offset=mix((near?.5:0)+(front?(camel?.067:.239):0),(near?.132:0)+(front?.387:0),run);
  const f=(phase/turn-offset+99)%1;
  const contact=camel?.631:.604,u=unit((f-contact)/(1-contact));
  const lift=sin(PI*u)**1.57;
  const stanceX=(front?159:-143)+(front?1:-1)*(near?23:-35);
  const swingX=(camel?97:123)*(u? -cos(PI*u):1-2*f/contact);
  const walk=[(front?159:-143)+swingX,lift*(camel?41:55),.612*lift*cos(PI*u), (front?124:-84)+swingX*.243,17*lift];
  const gallop=sample(front?fore:hind,f);
  const planted=f<(front?.274:.265);
  if(planted){gallop[0]=(front?272:-15)-916*f;gallop[1]=gallop[2]=0}
  const frame=walk.map((v,i)=>mix(v,gallop[i],run));
  const angle=move*frame[2],sole=[mix(stanceX,frame[0],move),-move*max(frame[1],16*abs(sin(angle)))];
  const ankle=spin(sole,camel?[-14,-34]:[-13,-43],angle);
  const root=spin(base,[front?161:-146,camel?9:-4],tilt);
  const mid=spin(base,[mix((front?118:-86)+(near?3:-5),frame[3],move),(camel?82:74)-frame[4]*move],tilt);
  // Solve the flexion in the fore knee and reverse the pole for the hock.
  const dx=ankle[0]-mid[0],dy=ankle[1]-mid[1],l=max(.1,hypot(dx,dy));
  const r=(front?1:-1)*min(front?83:81,sqrt(max(0,(camel?102:94)**2-l*l*.25))*(front?.71:1));
  const knee=pt(mid,ankle,.53,r*dy/l,-r*dx/l);
  return {root,mid,knee,ankle,sole,angle};
}


// A limb is one continuous contour. Varying radius along its axis describes
// tendon, fetlock, cannon, knee, forearm, great muscle and shoulder planes.
function soften(path,points,first=true){
  if(first)path.moveTo(...points[0]);else path.lineTo(...points[0]);
  for(let i=1;i<points.length-1;i++)path.quadraticCurveTo(...points[i],...pt(points[i],points[i+1],.5));
  path.lineTo(...points[points.length-1]);
}
function band(points,from=-1,to=1){
  const sides=[[],[]];
  for(let i=0;i<points.length;i++){
    const [x,y,left,right=left]=points[i];
    const a=points[max(0,i-1)],b=points[min(points.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;
    const n=(b[1]-a[1])/l,m=(a[0]-b[0])/l;
    sides[0].push([x+left*n*from,y+left*m*from]);sides[1].push([x+right*n*to,y+right*m*to]);
  }
  const p=new Path2D();soften(p,sides[0]);soften(p,sides[1].reverse(),false);p.closePath();return p;
}
function hoof(c,g,p,k,camel,near,sock){
  at(c,...p.sole,p.angle);
  const hoofColor=near?grad(c,-20,-24,16,-4,'#292336','#4a3441','#6d5150'):ink;
  if(camel){
    paint(c,'M-21-27 Q-22-16-25-10 L-23-2 Q-7 2 25-1 Q31-4 21-13 L4-21 -5-33Z',k[near?3:4],ink,2);
    paint(c,'M-24-7 Q-6-5 2-9 Q9-15 23-11 Q36-5 25-1 L-20 0Z',hoofColor,ink,1.5);
    stroke(c,'M5-10 Q12-8 8-2 M13-11 L19-8',k[1],1.6);
  }else{
    const color=sock?(near?'#fbe8c0':'#b49589'):k[near?4:5];
    paint(c,'M-24-44 Q-18-36-17-26 L-14-17 Q-5-12 10-17 L3-40 Q0-49-9-50 Z',color,ink,2);
    paint(c,'M-16-25 C-7-24-2-28 6-25 L17-8 Q23-4 22-1 Q14 2-16 0 L-22-4 Q-20-14-16-25Z',hoofColor,ink,2.2);
    paint(c,'M-18-19 Q-6-20 6-24 L8-21 Q-1-17-18-17Z','#fff5dd47');
    stroke(c,'M-19-4 Q-3-2 21-4',ink,1.5);
    if(near)stroke(c,'M3-21 L11-10 M9-10 L13-6 M-2-19 L4-11','#ffeab372',1.4);
  }
  c.restore();
}
function limb(c,g,k,front,near,camel){
  const p=g.legs[(near?2:0)+(front?1:0)];
  const {root:A,mid:B,knee:C,ankle:D}=p;
  const sock=!camel&&(near===front||(!near&&g.seed%3===1));
  const calf=front?1:1.075,n=camel?.853:1;
  const stations=[
    [...offset(A,0,-18),24*n,29*n],
    [...A,(front?38:58)*n,(front?45:60)*n],
    [...pt(A,B,.406),(front?36:52)*n,(front?43:53)*n],
    [...pt(A,B,.873),(front?26:39)*n,(front?28:34)*n],
    [...B,22*n,25*n],[...pt(B,C,.217),20*n*calf,22*n*calf],
    [...pt(B,C,.577),14*n*calf,16*n*calf],
    [...pt(B,C,.862),10*n,12*n],
    [...C,(front?13:19)*n,15*n],
    [...pt(C,D,.114),12*n,13*n],
    [...pt(C,D,.338),8*n,9*n],[...pt(C,D,.695),7*n,8*n],
    [...pt(C,D,.861),8*n,9*n],[...D,13*n,11*n],
    [...pt(D,p.sole,.27,-1,0),11*n,10*n]
  ];
  const main=band(stations);
  const fill=grad(c,...A,...D,...(near?[k[2],k[2],k[3],k[4],k[5]]:[k[4],k[4],k[5]]));
  paint(c,main,fill,ink,2.26);
  inside(c,main);
  paint(c,band(stations,-1.32,-.07),near?k[5]+'91':'#190f2342');
  paint(c,band(stations,.688,1.23),near?k[1]+'8a':k[3]+'7e');
  paint(c,band(stations.slice(4,8),.254,.492),near?k[1]+'8c':k[2]+'63');
  paint(c,band(stations.slice(9,14),-.392,-.244),near?'#e1a78354':'#c8916f2f');
  if(near){
    paint(c,join(pt(A,B,.203,13,-4),[...pt(A,B,.736,19,6),...pt(B,C,.361,5,-1)],pt(B,C,.166,2,0),
      [...pt(A,B,.781,5,-7),...pt(A,B,.203,13,-4)]),k[0]+'5b');
    stroke(c,curve(pt(B,C,.586,-2,-1),[...pt(B,C,.847,-6,-1),...pt(C,D,.133,-2,4)]),k[5]+'96',1.4);
    stroke(c,curve(pt(C,D,.191,3,0),pt(C,D,.67,2,0)),k[2]+'91',1.27);
  }
  if(sock){
    paint(c,band(stations.slice(near?10:11),-1.37,1.42),near?'#f5dcaf':'#b09690');
    paint(c,band(stations.slice(near?10:11),-1.28,-.215),near?'#ceb093':'#846b73');
  }
  c.restore();
  // Short fetlock plumes trail the moving pastern.
  if(!camel){
    at(c,...D,p.angle);
    paint(c,'M-10-10 Q-13-7-21 4 L-14 1 -19 10 -9 6 -10 12 -5 6 3 7 8 0 5-8Z',
      sock?(near?'#f5ddba':'#b3968a'):k[near?4:5]);
    c.restore();
  }
  hoof(c,g,p,k,camel,near,sock);
}
function maneTail(c,g,k,camel){
  at(c,-205,camel?4:-34);
  const f=g.run,m=g.move,t=g.time;
  const sway=sin(3.44*t)+.44*sin(4.44*t);
  const root=[0,-6];
  const pulse=sin(g.phase+t)*m;
  if(camel){
    const end=[-78-24*sway,163+16*pulse];
    const tip=pt(root,end,.78,-14,5);
    paint(c,band([[...root,14],[-46,32,8],[-59,83,6],[...tip,4]]),k[3],ink,2);
    paint(c,band([[...tip,4],[...pt(tip,end,.57,-9),16],[...end,13],[...offset(end,-22,28),1]]),k[6],ink);
    stroke(c,curve(offset(tip,3,0),[...offset(end,14,-5),...offset(end,-16,29)]),k[7],2);
    c.restore();return;
  }
  for(let i=0;i<15;i++){
    const q=i/14,sign=i%2?1:-1,p=[];
    const reach=.858+.171*cos(4.442*i+1.4);
    for(let j=0;j<=8;j++){
      const u=j/8,v=u*reach,swing=sin(5.44*t-v*6.14+q*1.81);
      const x=-v*(111+99*f)-36*sin(PI*v)-26*v*(1-f)*sway-14*(q-.5)*sin(v*PI)-swing*v*13;
      const y=-20*sin(v*PI*1.91)+v*(241-173*f)+28*v*swing+v*29*pulse+v*63*(q-.5)+sin(4.67*i+v*4)*u*14;
      p.push([x,y+sign*6*sin(v*PI),(.61+.4*sin(q*PI))*max(.12,9+14*sin(PI*u)-9*u)]);
    }
    const d=band(p);
    paint(c,d,i%3===0?k[7]:k[6],i<2?ink:null,2);
    if(i%2===0)paint(c,band(p,.61,.73),k[8]+'8a');
    if(i%4===0)paint(c,band(p,-.17,-.023),'#140d2359');
  }
  for(let j=0;j<9;j++){
    const w=sin(g.time*4.558-j*.537),r=23*sin(j*2.432);
    const dx=-(86+144*f+r)-19*sway*(1-f),dy=218-168*f+29*w+24*pulse+r;
    const fine=curve([-8,-5+j],[dx*.39,-21+w*17,dx*.724,dy+34*w-23,dx,dy]);
    stroke(c,fine,j%2?k[8]:k[6],j%3?1.43:.86);
  }
  c.restore();
}
function horseBarrel(c,g,k){
  // Pelvic rim, croup, loin and wither tilt together; the nearer moving
  // shoulder and thigh are finished with contingent ink lines below.
  const outline='M-230-8 C-233-51-210-89-166-91 C-125-96-90-81-42-80 Q36-76 86-95 C114-103 149-106 179-85 Q216-61 226-18 C236 27 203 62 166 68 Q125 72 86 69 C54 71 24 85-27 85 Q-87 86-131 57 Q-172 62-199 46 Q-229 30-230-8Z';
  paint(c,outline,grad(c,-6,-93,18,87,k[1],k[2],k[2],k[3]),ink,3.4);
  inside(c,outline);
  paint(c,'M-243-62 C-206-125-97-85-66-60 C-137-62-143-42-196-37 L-185-44 Q-209-39-238-20Z',k[1]);
  paint(c,'M-236-53 C-191-98-136-82-113-77 C-156-77-194-69-218-45 L-211-56Z',k[0]);
  paint(c,'M-240-35 Q-212 6-190 13 Q-162 19-135-3 Q-157 17-163 39 Q-106 41-74 30 Q-4 59 43 45 Q24 51 14 61 Q109 62 145 38 Q187 61 222-23 L251 114 H-237Z',k[3]);
  paint(c,'M-200 38 C-173 48-131 37-98 59 Q-20 98 58 57 Q114 65 145 43 Q186 56 230 10 L239 104 H-211Z',k[4]);
  paint(c,'M-93 8 C-51 36 12 39 52 17 C19 44-38 50-93 8Z',k[1]+'68');
  for(let i=0;i<8;i++){
    const x=-93+21*i;
    stroke(c,curve([x,-28],[x-9,-12,x-4,16,x+19,29]),k[0]+'42',1.85);
  }
  paint(c,'M-217-12 C-197-60-142-73-108-41 Q-144-63-178-34 L-168-46 Q-202-36-217-12Z',k[0]+'72');
  stroke(c,'M-222-44 Q-202-80-155-83 M-204-61 L-195-66',k[0],2.14);
  c.restore();
}
function shoulder(c,g,k,front,camel=false){
  const {mid,root}=g.legs[front?3:2];
  const yaw=Math.atan2(root[0]-mid[0],mid[1]-root[1]);
  at(c,...root,yaw*.65);
  const d=front?'M-48-44 C-21-77 31-68 44-14 C53 21 26 52 23 73 Q-2 61-17 68 Q-32 39-42 26 Q-59 1-48-44Z':
    'M-66-20 C-46-75 8-86 55-52 C68-35 53-7 50 24 L39 66 Q7 65-19 68 C-33 54-75 10-66-20Z';
  paint(c,d,grad(c,-49,-52,31,58,k[1],k[2],k[2],k[3]));
  if(front){
    paint(c,'M-40-44 Q-24 8-19 10 Q-14 25 6 34 C-8 30-23 27-33 12 Q-28 36-10 57 C-34 36-52 12-40-44Z',k[3]);
    paint(c,'M17-47 Q52-26 25 31 C34 6 19-8 10-12 Q28-3 28 6 Q29-20 17-47Z',k[1]+'cd');
    paint(c,'M-24-55 Q-5-47 7-26 L-1-34 9-9 Q-10-22-24-55Z',k[1]);
    stroke(c,'M-36 13 Q-28 49-9 58 M-19 44 L-14 49',k[5]+'bc',1.88);
    stroke(c,'M13-24 Q30-15 29 6 M4-27 L13-21',k[0]+'a3',2.37);
  }else{
    paint(c,'M-61-25 Q-53 6-14 21 Q-27 22-37 17 C-23 45-2 50 19 57 Q-15 53-34 37 Q-66 5-61-25Z',k[3]);
    paint(c,'M-18-60 Q25-60 45-31 Q30-44 8-43 Q20-40 30-26 Q13-38-18-33 Q-1-45-18-60Z',k[1]);
    paint(c,'M36-24 C57 2 37 33 11 45 Q42 19 36-24Z',k[3]);
    stroke(c,'M-54-9 Q-48 21-19 32 M25 38 Q42 23 39 12',k[4]+'92',1.85);
    stroke(c,'M-36-48 Q-19-59-7-52 M-34-44 L-23-48',k[0]+'ae',2.74);
  }
  c.restore();
}


function eye(c,g,k,x,y,camel){
  at(c,x,y,camel?.057:.168);
  const blink=(g.time+63.132)%4.613;
  const shut=1-.967*Math.exp(-((blink-.372)**2)/.00161);
  paint(c,'M-20-4 C-9-20 10-18 19-4 Q5-14-20-4Z',k[4]+'9c');
  stroke(c,'M-18-8 Q-2-18 9-13',k[0]+'c1',1.72);
  c.save();c.scale(camel?.793:.916,shut);
  paint(c,'M-16-1 C-9-11 5-10 12-2 L16 4 Q11 2 6 6 Q-7 10-16-1Z','#ffe0b2',ink,2.17);
  oval(c,0,0,9.75,7.36,grad(c,0,-6,0,8,ink,ink,'#c78038'),ink,1.24);
  oval(c,1,-.344,5.65,4.89,'#130f1e');
  oval(c,4.627,-3.1,3.07,2.425,'#fff6d0');
  oval(c,-3.44,3.2,1.25,.86,'#ffbb70');
  paint(c,'M-22-5 Q-18-1-13-5 Q1-14 14-2 L17 4 Q10-1 6-3 Q-4-6-12-.5 L-17 .3Z',ink);
  stroke(c,'M-14-4 L-21-10 M-9-6 L-13-11',k[5],1.61);
  c.restore();
  stroke(c,'M-6 10 Q1 13 8 8 M-12 7 L-9 9',k[4]+'d6',1.26);
  stroke(c,'M10 11 L14 6',k[0],1.43);
  c.restore();
}
function ear(c,g,k,near,camel){
  const flick=.15*sin(g.time*3.48+(near?0:2.66))+.071*sin(g.time*8.86);
  at(c,near?-15:7,camel?-21:-25,(near?-.23:.181)-g.run*.353+flick);
  if(camel)c.scale(.912,.584);
  const d='M-9 8 C-13-11-13-24-4-39 L1-49 C7-41 12-27 12-18 Q10-4 6 6Z';
  paint(c,d,near?grad(c,0,-49,2,5,k[5],k[3],k[2]):k[4],ink,2.36);
  if(near){
    paint(c,'M-7-5 Q-11-19 0-42 C7-27 10-15 3-4 L0-15 -4-9 -3-18Z',k[5]);
    paint(c,'M-3-11 Q1-29 0-32 Q5-21 3-10 L0-19Z','#cc745f');
    stroke(c,'M6-36 Q13-18 6-9 M-5-37 L-1-43',k[0],1.93);
  }
  c.restore();
}
function horseHead(c,g,k){
  at(c,...g.crown,g.headAngle);
  ear(c,g,k,false,false);
  const d='M-23-20 Q-12-42 14-35 L36-31 Q60-23 67-7 C70 7 80 13 94 28 C103 39 124 44 127 59 Q132 73 121 79 L112 78 Q104 89 90 81 Q81 77 74 68 L37 50 C17 45-8 58-24 33 Q-41 7-23-20Z';
  paint(c,d,grad(c,61,-29,27,57,k[1],k[2],k[2],k[3]),ink,3.16);
  inside(c,d);
  paint(c,'M-29-18 Q9-2 23 20 Q10 27 0 25 C26 48 50 29 61 39 L107 65 99 92 18 55-38 67Z',k[3]);
  paint(c,'M-25-3 Q-37 43 9 40 C26 39 30 33 38 34 L96 65 106 90 25 58-32 58Z',k[4]);
  paint(c,'M-15-18 Q-42 25-8 35 Q-26 17-3-4 L15-6 28 14 Q23-6 10-21Z',k[1]+'78');
  paint(c,'M45-27 Q59-8 55 1 L65 7 56 8 C67 11 82 42 96 42 L118 61 133 47 77-33Z',k[0]);
  if(g.seed%3===0)paint(c,'M21-36 L30-23 40-22 42-16 54-12 60 2 59 4 68 8 74 20 87 39 96 42 111 61 120 54 83 8 51-35Z','#fff0c4');
  paint(c,'M76 30 Q82 39 95 42 L88 43 Q112 45 124 46 L139 64 124 89 92 91 Q86 74 74 67 L85 68 Q73 59 76 30Z',grad(c,92,38,116,78,k[3],'#65404a',ink));
  paint(c,'M99 45 Q127 48 125 64 Q120 51 104 51Z','#ffdac1ad');
  stroke(c,'M-13 32 Q1 41 24 29 M15 27 Q28 24 31 15 M49 15 Q62 29 80 35',k[4]+'a1',1.78);
  stroke(c,'M-21 11 Q-17-2-9-5 M1-10 Q14-1 14 8 M56 16 L73 30',k[0]+'8a',2.52);
  c.restore();
  eye(c,g,k,41,-2,false);
  paint(c,'M97 58 C94 49 106 48 115 55 C125 66 113 69 109 63 Q106 59 101 62Z','#211724',ink,1.54);
  stroke(c,'M96 53 Q101 44 112 51 M106 68 L111 69','#e9a576',1.77);
  stroke(c,'M80 56 Q86 68 99 71 Q111 77 119 73',ink,2.53);
  stroke(c,'M96 75 Q103 79 111 78','#986264',1.52);
  for(let j=0;j<5;j++)stroke(c,curve([112+j*2,72+j%2*3],[119+j*3,80+j*.25]),'#45283994',.83);
  braid(c,'M-18-27 C1-14 8-10 27 5 L85 55',7.2);
  braid(c,'M-8-25 Q21-21 59-12',8.3,wine);
  braid(c,'M69 60 L86 52 102 34',8.2);
  braid(c,'M-9-27 Q-29 5-22 33',5.7);
  for(const [x,y,r] of [[20,1,6],[42,18,3.7],[54,28,3.65],[66,38,3.31],[86,53,5.8],[90,46,3.6]])coin(c,x,y,r);
  oval(c,85,55,10.72,10.72,null,ink,5);oval(c,85,55,10.72,10.72,null,amber,2.85);
  ear(c,g,k,true,false);
  const sweep=5*sin(g.phase+g.time*2.1);
  paint(c,join([-30,-35],[3,-55,44,-36,58,-14],[41,-26,19,-28],[34,-20,38+sweep,-12],[7,-28,3,-22],[-8,-20,-19,-29],[-34,-12,-38,-17]),k[6],ink,1.6);
  stroke(c,'M-24-34 Q6-46 34-30 M-2-35 Q14-35 29-25',k[8],1.93);
  c.restore();
}
function horseNeck(c,g,k){
  at(c,...g.neckBase,g.neckAngle);
  const outline='M-86-42 Q-40-63 3-111 C34-144 75-165 119-153 L148-118 C139-94 115-73 102-35 Q79 42 50 82 Q26 57 23 27 L-14 5Z';
  paint(c,outline,grad(c,7,-132,93,-37,k[1],k[2],k[2],k[3]));
  stroke(c,'M135-106 C107-72 103-42 88-2 Q72 56 51 79 M-85-42 Q-41-64 3-111 C34-144 75-165 119-153',ink,3.17);
  paint(c,'M-51-46 C-6-53 23-116 92-132 Q58-106 53-89 L63-94 C46-83 20-48-4-38 L11-57Z',k[1]);
  paint(c,'M34 19 C34-2 53-27 63-65 L78-88 C60-39 66-52 44-1 Q53-10 86-69 C62-23 72-9 41 50Z',k[3]);
  paint(c,'M63 53 Q74 19 89-42 Q97-75 117-96 Q102-63 89-8 Q76 35 63 53Z',k[4]);
  stroke(c,'M59-61 C48-38 60-35 24 5 M-6-25 Q13-24 34-43 M13-54 Q23-61 37-81',k[3],1.64);
  stroke(c,'M-31-46 Q8-61 21-81 M10-29 L23-39 M51-69 Q41-51 38-46',k[0]+'c4',1.87);
  // Layer individual windblown locks over the crest. Each strand has a
  // slightly delayed tip, and the outline remains crisp at every scale.
  for(let i=0;i<24;i++){
    const f=i/23,x=mix(-54,118,f),y=-62-88*sin(f*1.592)**1.36;
    const s=sin(g.time*6.311+f*5.13),q=cos(g.time*4.73+f*6.28);
    const u=46+22*cos(i*3.492)+48*g.run;
    const v=(1-g.run)*49+18*q+10*sin(21*i);
    const lock=join([x+8,y+14],[x-23,y-15-s*18,x-u*.48,y+v-24,x-u,y+v],
      [x-u*.418,y+v+8,x-28,y+11+q*13,x+4,y+16]);
    paint(c,lock,i%3?k[6]:k[7],ink,1.37);
    stroke(c,curve([x+3,y+6],[x-23,y-13-s*12,x-u*.513,y+v-7,x-u*.86,y+v]),i%4?k[7]:k[8],1.54);
    if(i%3===0)stroke(c,curve([x-2,y-2],[x-17,y-10-s*10,x-u*.511,y-7+v,x-u*.76,y+v-7]),k[8]+'9f',1.33);
  }
  paint(c,'M-31-64 C2-96 63-162 109-145 C50-130 17-83-31-64Z',k[6]);
  for(let i=0;i<10;i++){
    const f=i/9,x=mix(-43,105,f),y=-67-83*sin(1.59*f)**1.34;
    const u=66+34*g.run+18*cos(i*4.33),v=(1-g.run)*47+13*sin(g.time*8+i*2.15);
    const endX=x-u,endY=y+v-17+17*cos(i*3.27);
    const hair=curve([x,y+3],[x-17,y-17+v*.13,x-u*.67,endY+18,endX,endY]);
    stroke(c,hair,k[6],i%3===0?2.36:1.55);
    stroke(c,curve([x-3,y+2],[x-17,y-17+v*.13,x-u*.788,endY+24,endX,endY+8]),k[8],.93);
  }
  c.restore();
}
function breast(c,g){
  const {base:b,tilt:r}=g;
  at(c,...b,r);
  // Keep the leather binding fixed under the saddle while the breast moves.
  const path='M70-34 Q122-46 169-18 Q205 5 222 7';
  braid(c,path,14,tack,lit);
  stroke(c,'M73-29 Q121-39 167-13 Q203 10 222 12',amber,1.17);
  for(let i=0;i<7;i++){
    const v=i/6,x=99+113*v,y=-37+46*pow(v,1.667);
    coin(c,x,y,i%2?4.4:5.8);
    if(i%2===0){
      const a=.24+.45*g.run+.24*sin(g.time*7.389-i*.636);
      at(c,x,y+2,a);lozenge(c,0,12,4.62,9.5,amber,ink);lozenge(c,0,11,2,5,lit);c.restore();
    }
  }
  tassel(c,219,9,.44+.61*g.run+.262*sin(g.time*7.72),44);
  c.restore();
}


function horseSeat(c,g,o,front){
  at(c,...g.seat,g.tilt);
  const silk=Math.floor(g.seed)%2===1?teal:wine;
  const x0=sin(g.time*5.71)*4;
  if(!front){
    // Blanket and cinch sit above the hide and below both the rider's knee
    // and the carved pommel. Textile motifs are drawn in the saddle frame.
    braid(c,'M-69 27 Q-92 128-76 168',15);
    braid(c,'M39 33 Q52 117 42 171',14);
    const quilt='M-114 20 Q-8 5 87 7 Q104 62 84 133 L47 160 Q-36 146-98 150 L-135 131 Q-133 52-114 20Z';
    paint(c,quilt,grad(c,0,18,9,154,silk,silk,silk===teal?ocean:'#641531'),ink,3);
    inside(c,quilt);
    paint(c,'M-129 85 Q-17 75 109 99 L101 161-139 159Z',ocean);
    paint(c,'M-120 25 Q-40 41 74 27 L93 56 Q-12 63-130 39Z',ink+'6f');
    stroke(c,'M-117 15 Q-129 97-128 127 L-99 143 Q-23 139 45 152 L78 129 Q97 85 82 12',lit,3.32);
    stroke(c,'M-123 92 Q-49 84 87 103 M-126 125 L-95 138 Q-27 133 42 146 L73 125',amber,1.92);
    for(let i=0;i<8;i++){
      const x=-108+i*24,z=113+6*sin(i*.617-1)+i;
      const y=z+2*x0*sin(i*.133)*.22;
      lozenge(c,x,y,11,16,amber,ink);
      lozenge(c,x,y,8,11,silk);
      lozenge(c,x,y,4,7,lit);
      lozenge(c,x+11.8,y,1.56,3.36,lit);
    }
    paint(c,'M-100 3 L-84 5 -88 136 -110 131Z',tack,ink,2);
    for(let i=0;i<8;i++)coin(c,-93-i*.94,31+i*12,2.27);
    c.restore();
    for(let i=0;i<9;i++){
      const u=i/8,x=-123+181*u,y=141+9*u-9*cos(u*2*PI);
      tassel(c,x,y,.131+.69*g.run+.252*sin(g.time*7.24-i*.83),i%3?12:24,i%2?amber:red);
    }
    if(o.pack){
      paint(c,'M-99 24 L-104-77 -78-92 71-87 95-72 97 20Z',brown,ink);
      paint(c,'M-104-76 Q-53-100 96-81 L88-39-12-26-98-39Z',grad(c,0,-83,0,-37,'#de8b47',brown),ink,2.55);
      for(const x of [-72,58]){
        braid(c,curve([x,-91],[x+7,19]),11);
        coin(c,x+5,-31,6);
      }
    }
    paint(c,'M-91-27 Q-70 2-15-4 Q43-2 76-21 L88 29 Q6 51-102 35Z',grad(c,0,-17,0,47,'#ba5e37',tack,ink),ink,3.27);
    stroke(c,'M-92-21 Q-37 14 77-12 M-93 28 Q-4 42 79 23',amber,2.51);
    stroke(c,'M-97 18 Q-1 32 74 15','#ad7350',1.47);
  }else{
    paint(c,'M70-8 Q76-14 72-26 L84-29 Q87-7 100 6 Q105 17 82 34 L63 26 Q67 13 70-8Z',tack,ink,2.27);
    paint(c,'M-100-21 L-85-24 Q-81 5-59 13 L-72 29-99 26Z',tack,ink,2);
    stroke(c,'M77-18 Q79-4 92 9 L81 28 M-93-18 L-92 17 -77 20',amber,2.27);
    coin(c,79,-24,8.44);coin(c,-95,-22,7.4);
    coin(c,80,15,7.16);coin(c,-86,14,6);
    tassel(c,-105,23,.391+.714*g.run+.17*sin(g.time*10),46,red);
  }
  c.restore();
}
function reins(c,g,o,camel){
  if(o.reins===false)return;
  const A=o.hand??(camel?null:offset(g.seat,65,-7));
  if(!A)return;
  const B=g.bit,m=sin(g.time*6.355+g.phase*.452),sag=camel?46:(o.hand?37:64);
  const q=sag*(1-.755*(o.pull||0))+m*8.217;
  const path=curve(A,[...pt(A,B,.317,-13,q),...pt(A,B,.744,26,q),...B]);
  stroke(c,path,ink,camel?5:5.738);stroke(c,path,camel?'#ce8f54':'#7e3630',camel?2.71:2.52);
  stroke(c,curve(A,[...pt(A,B,.317,-13,q-1),...pt(A,B,.744,26,q-1),B[0],B[1]-1]),'#ffc16e82',1.05);
  if(!camel){
    const second=curve(A,[...pt(A,B,.294,-9,q+19),...pt(A,B,.716,21,q+8),...B]);
    stroke(c,second,ink,3.3);stroke(c,second,brown,1.294);
  }
  coin(c,...B,4.217);
}
function drawHorse(c,g,k,o,layer){
  if(layer!=='front'){
    limb(c,g,k,false,false,false);limb(c,g,k,true,false,false);
    at(c,...g.base,g.tilt);
    maneTail(c,g,k,false);horseBarrel(c,g,k);
    c.restore();
    horseNeck(c,g,k);
    limb(c,g,k,false,true,false);limb(c,g,k,true,true,false);
    shoulder(c,g,k,false);shoulder(c,g,k,true);
    breast(c,g);horseSeat(c,g,o,false);horseHead(c,g,k);
  }
  if(layer!=='back'){horseSeat(c,g,o,true);reins(c,g,o,false)}
}
export function horse(ctx,t,o={}){
  const g=gait(t,o,false),layer=o.layer||'all';
  if(layer==='pose')return g;
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  drawHorse(ctx,g,horseColors[o.coat]||horseColors[0],o,layer);
  ctx.restore();return g;
}


// Bactrian caravan. The heavy winter coat breaks up the contour along the
// humps and the throat. A separate pacing cycle gives both legs on one side
// nearly the same swing with a small hind-to-fore delay.
function bactrian(c,g,k){
  at(c,...g.base,g.tilt);
  const d='M-223-2 C-226-59-200-69-171-96 C-156-120-163-195-117-210 Q-118-214-120-218 L-108-215 -102-224 -103-216 Q-61-227-38-149 Q-14-68 20-120 Q33-143 49-184 C60-209 75-220 98-218 L101-227 106-217 117-220 113-215 Q132-210 144-182 C165-140 150-85 192-58 C213-43 223-21 221 11 C218 55 179 74 141 76 L122 74 125 81 107 77 100 81 102 84 90 82 Q10 98-76 69 L-82 73-92 65-109 69-107 63 Q-169 80-209 39 Q-224 21-223-2Z';
  paint(c,d,grad(c,0,-216,0,81,k[1],k[1],k[2],k[2],k[3]),ink,3.29);
  inside(c,d);
  paint(c,'M-240-16 Q-201-122-172-135 C-163-240-82-248-64-181 Q-87-211-111-188 Q-140-169-143-122 L-146-130 Q-142-101-167-82 L-158-84 Q-204-53-240-16Z',k[0]);
  paint(c,'M-124-194 Q-95-203-76-158 L-78-166 Q-76-137-62-113 L-67-117 Q-50-80-16-78 Q-43-33-127-59 Q-102-112-124-194Z',k[2]);
  paint(c,'M-120-165 L-108-186 C-84-159-83-124-68-108 Q-90-118-105-155 L-98-127Z',k[3]);
  paint(c,'M5-108 Q41-259 112-222 Q83-210 78-182 L76-192 Q61-158 66-141 L60-147 Q52-101 22-92 L37-108 Z',k[0]);
  paint(c,'M112-201 C167-170 139-109 189-56 Q146-92 123-114 L131-110 Q117-140 114-144 L118-131 Q92-177 112-201Z',k[2]);
  paint(c,'M-168-90 L-179-70-172-72 Q-199-55-194-9 Q-168 29-105 18 Q-55 64 16 47 L5 42 Q39 46 77 34 Q130 34 199 12 L219 87-16 115-249 47-231-78Z',k[3]+'a4');
  paint(c,'M-240-15 Q-208-9-193 20 L-202 11 Q-177 37-131 42 L-149 39 Q-105 54-84 49 L-89 55 Q-55 53-51 63 L-40 61 Q65 70 172 50 L166 60 Q197 55 230 14 L240 133 H-241Z',k[4]);
  for(let i=0;i<84;i++){
    const x=(i%2===0?-99:99)+53*sin(i*2.011),y=-101-111*abs(cos(i*1.131));
    const w=3+2.1*sin(i*3.453);
    paint(c,join([x,y],[x+w,y+4,x+1,y+11],[x+w+1,y+6,x+w*1.512,y+3]),
      i%4?k[0]+'86':k[4]+'6f');
  }
  c.restore();
  for(const [x,y] of [[-104,-209],[101,-212]]){
    for(let j=0;j<14;j++){
      const r=15*sin(g.time*4.079+j*.423+x);
      const a=x+3*j-18,b=y+(j-7)**2*.168;
      paint(c,join([a,b],[a-9,b-7,a-9+r*.413,b-19+8*sin(3.432*j)],[a,b-10,a+8,b+4]),j%3?k[2]:k[3],ink,1.22);
    }
  }
  c.restore();
}


function camelNeck(c,g,k){
  at(c,...g.neckBase,g.neckAngle);
  const outline='M-32-89 Q-3-84 29-69 C52-64 56-94 57-124 C59-163 65-203 101-218 Q129-230 149-206 C118-142 173-32 105 15 Q62 45 12 28 Q-19 29-46 9Z';
  paint(c,outline,grad(c,29,-136,128,-88,k[1],k[1],k[2],k[3]));
  stroke(c,'M22-71 Q58-57 57-124 C59-163 65-203 101-218 M139-172 C138-112 163-27 105 15 Q62 45 12 28',ink,3.29);
  paint(c,'M32-66 Q61-69 59-117 C63-186 80-206 105-214 C68-185 87-114 68-90 L76-96 C72-72 49-54 31-54 Q22-51 15-59Z',k[0]);
  paint(c,'M-5-30 C68-3 101-70 101-144 L99-122 Q106-147 109-181 C123-143 124-50 97-22 Q66 15 23 11 L34 14 Q7 12-4-5 L10 0Z',k[2]);
  paint(c,'M58 23 Q124-4 119-86 L123-78 Q126-101 114-160 L112-190 Q137-176 137-155 L135-166 Q147-114 134-46 Q119 6 81 19 L91 14Z',k[4]);
  stroke(c,'M76-52 Q99-89 93-119 M90-111 L90-126 M72-143 Q78-176 91-183 M57-28 Q80-42 87-55',k[0],1.87);
  for(let i=0;i<21;i++){
    const v=i/20,x=82+57*sin(v*PI*.628),y=24-177*v;
    const w=10+11*cos(v*13.11)+17*sin(i*2.53),s=sin(g.time*4.287+v*13.43);
    const d=join([x-11,y-14],[x+5,y-12,x+10,y+21,x+w*.427+13*s,y+34],
      [x-7,y+23,x-13,y-5]);
    paint(c,d,i%3===0?k[4]:k[6],ink,1.19);
    stroke(c,curve([x-4,y-8],[x+9,y+14,x+w*.418+10*s,y+26]),k[7],1.83);
  }
  for(let i=0;i<16;i++){
    const x=53+i*2.134-12*sin(PI*i/15),y=-84-i*8.569;
    const flare=sin(g.time*3.32+i*.697)+.93*cos(i*2.551);
    paint(c,join([x+20,y+18],[x+5,y+8,x-15+flare*6,y+25+7*sin(2.11*i)],[x-11,y+7,x+8,y-14]),
      i%3?k[7]:k[3],k[5],1.21);
    stroke(c,curve([x+2,y-3],[x-8,y+2,x-12+flare*4,y+10]),k[8],1.52);
  }
  // Woven neck band with brass beads and bells.
  braid(c,'M48-70 Q92-81 144-80',15,wine);
  for(let i=0;i<10;i++)coin(c,51+i*10,-72-8*sin(i*.213),3.711);
  at(c,143,-79,.213*sin(g.time*4.712)+.192);
  braid(c,'M0 0 Q20 12 28 37',4.3);
  paint(c,'M10 48 Q18 42 19 30 Q29 18 39 31 Q40 41 47 48 L44 54 Q27 60 10 54Z',
    grad(c,5,41,43,32,'#8c3932',amber,lit,'#c87032'),ink,2.16);
  oval(c,28.5,53,16.49,3.788,tack,ink,1.4);
  oval(c,28.5,55,4.087,5.018,amber,ink,1.4);
  stroke(c,'M13 45 Q22 41 45 45',tack,1.77);
  c.restore();
  c.restore();
}
function camelHead(c,g,k){
  at(c,...g.crown,g.headAngle);
  ear(c,g,k,false,true);
  const d='M-37-12 Q-35-34-11-38 C12-44 31-34 48-30 Q64-27 77-24 C94-22 106-19 110-10 Q118 0 110 10 L104 13 Q105 24 97 28 L75 30 Q60 35 55 44 L51 42 50 49 45 46 Q16 56-11 38 L-17 44 -23 37 -28 39 -29 35 -41 37 Q-36 24-38 9Z';
  paint(c,d,grad(c,29,-38,21,50,k[1],k[2],k[2],k[3]),ink,2.74);
  paint(c,'M-34-17 Q-11-45 16-30 L13-34 Q30-28 43-26 Q40-22 59-19 L48-14 Q31-19 12-16 L26-12 Q6-11-15 2 L-8-8Z',k[0]);
  paint(c,'M-33 12 Q-12 4 13 15 Q32 23 62 20 L48 23 Q61 22 77 19 L83 25 Q64 29 55 39 L50 37 Q20 51-13 33 L-25 36-24 27-36 30Z',k[3]);
  paint(c,'M58-18 Q77-27 103-17 Q119-7 109 11 L101 13 Q105 25 87 27 Q77 27 65 31 L51 21 L61 11Z',grad(c,82,-22,91,29,k[1],k[2],k[4]));
  paint(c,'M82-9 C93-18 104-9 104-6 Q101-6 97-8 Q91-10 83-4Z',ink);
  stroke(c,'M81-13 Q89-19 103-13 M88-1 L94-5',k[0],2.19);
  stroke(c,'M68 15 Q77 16 93 12 L109 11 M103 11 L103 3',ink,2.1);
  stroke(c,'M80 20 Q93 17 100 20 M-28 18 Q-23 10-13 10 L-18 14 3 10',k[0],1.52);
  eye(c,g,k,26,-11,true);
  for(let j=0;j<7;j++)stroke(c,curve([100+j*1.421,3+sin(j*2)*4],[112+j*1.13,4+sin(j*2)*9]),'#643539',.96);
  for(let j=0;j<6;j++){
    const x=27+j*4;
    paint(c,join([x-8,33],[x+8,44,x-6+3*cos(g.time*4+j),55+9*cos(13*j)],[x+7,44,x+6,33]),
      k[j%2?4:3],k[4],1.13);
  }
  braid(c,'M-26-32 Q-4-19 3 6 Q7 18 9 35 L13 43',7.83,ocean);
  braid(c,'M80-24 L79-12 Q77 5 81 28',6.81,wine);
  braid(c,'M-10-9 Q21 31 78 8',5.42);
  coin(c,0,1,7.21);coin(c,77,10,5.26);coin(c,95,-2,4.8);
  tassel(c,-3,8,.132+.285*sin(g.time*4.46),48,red);
  for(let j=0;j<8;j++){
    const x=j*5.85-21,h=8+7*sin(21*j),s=3*sin(g.time*4.2+j);
    paint(c,join([x,-32],[x-5,-41,x-16+s,-38-h],[x-8,-43,x+9,-49,x+11,-33]),
      k[j%3?7:6],ink,1.33);
    stroke(c,curve([x,-40],[x+4,-41,x+7,-34]),k[8],1.51);
  }
  ear(c,g,k,true,true);
  c.restore();
}
function casework(c,x,y,w,h,r,col,strap){
  at(c,x,y,r);
  c.scale(w/121,h/95);
  const body='M-60-45 L57-46 62-27 59 36 Q59 46 48 47 L-48 48 Q-58 47-59 37Z';
  paint(c,body,grad(c,0,-41,0,51,col,col,tack),ink,3.02);
  paint(c,'M-55-4 Q4 20 55-2 L56 8 Q0 31-55 10Z',ink+'64');
  paint(c,'M-64-47 Q-50-58 9-52 L59-50 63-12 Q39-7 13-2 L0 9-15 2-60-7Z',
    grad(c,-22,-55,-17,11,'#fac87a',col,col),ink,2.38);
  stroke(c,'M-62-16 L-16-9 0 0 6-5 57-18 M-49 37 L50 37',amber,2.27);
  for(let j=-5;j<=5;j++)lozenge(c,j*9,-32,3.24,4.4,j%2?lit:strap);
  for(const s of [-1,1]){
    const X=s*41;
    paint(c,join([X-5,-54],[X+7,-54],[X+8,-7],[X+5,46],[X-5,46],[X-6,5]),
      strap,ink,1.7);
    stroke(c,curve([X+3,-52],[X+4,31]),'#ffe09794',1.08);
    for(let i=0;i<4;i++)coin(c,X,-38+i*21,2.39);
    coin(c,X,-9,4.94);
  }
  lozenge(c,0,1,12,16,tack,ink);coin(c,0,1,8.3);
  c.restore();
}
function camelGear(c,g,o,front){
  at(c,...g.seat,g.tilt+.011*sin(g.phase*2));
  const col=g.seed%2===0?wine:ocean;
  if(!front){
    const d='M-136 16 Q-11-9 133 8 Q164 87 136 158 Q95 176 43 177 Q5 195-34 177 Q-94 171-148 153 Q-169 92-136 16Z';
    paint(c,d,grad(c,31,6,0,174,col,col,tack),ink,3.14);
    inside(c,d);
    paint(c,'M-160 93 Q-11 125 152 93 L149 144 Q-4 178-159 143Z',teal,ink,2.16);
    stroke(c,'M-158 102 Q-12 135 152 101 M-154 144 Q9 179 152 144 M-148 150 Q10 192 143 151',amber,2.54);
    for(let j=-7;j<=7;j++){
      const x=j*19.88,y=138-j*j*.335;
      lozenge(c,x,y,10,16,lit,ink);
      lozenge(c,x,y,7,12,col);
      lozenge(c,x,y,3,5,amber);
    }
    c.restore();
    for(let j=-7;j<=7;j++)tassel(c,j*19,178-j*j*.462,.221+.267*sin(g.time*6.43+j*.897),j%3===0?33:17,j%3?amber:red);
    for(const s of [-1,1]){
      const d=curve([s*145,45],[s*163,-11,s*161,-66]);
      braid(c,d,16.69,tack);
    }
    // Saddle bolster between the humps.
    paint(c,'M-83 14 Q-80-8-47-24 Q-22-7 0-9 Q35-12 46-26 Q72-17 78 5 L84 36-86 31Z',
      brown,ink,2.43);
    stroke(c,'M-77 8 Q0 36 70 0',amber,2.17);
  }
  if(front&&o.pack!==false){
    const a=.026*sin(2*g.phase+.57);
    casework(c,-67,71,149,97,-.084+a,'#995130',tack);
    casework(c,66,78,123,85,.083-a*.67,'#ad623a',tack);
    at(c,0,0,-.086+a*.42);
    const roll='M-116-24 Q-136-3-117 20 Q-54 28 42 20 L117 22 Q150 14 147-3 Q142-29 120-31Z';
    paint(c,roll,grad(c,0,-33,0,18,lit,o.seed%2?red:teal,col,ink),ink,2.75);
    for(const x of [-95,-61,42,81]){
      braid(c,curve([x,-25],[x-14,-1,x+1,20]),8.2,'#e49947',lit);
    }
    for(let i=0;i<6;i++){
      const x=-42+i*13;
      lozenge(c,x,-3,6.36,11,amber,ink);lozenge(c,x,-3,2.61,5,col);
    }
    oval(c,127,-5,18,24.53,col,ink,2.7);oval(c,128,-6,13.89,19,null,amber,2.18);
    oval(c,129,-6,8.413,12,null,lit,1.79);oval(c,130,-6,4.45,5.2,ink,amber,1.46);
    c.restore();
    for(const s of [-1,1]){
      braid(c,curve([s*101,-27],[s*119,53,s*108,125]),10,tack);
      coin(c,s*109,34,6.11);
    }
    tassel(c,103,54,.194+.309*sin(g.time*5.16),65.32,red);
    tassel(c,-91,31,.264+.325*cos(g.time*5.66),59.73,teal);
  }
  c.restore();
}
export function camel(ctx,t,o={}){
  const g=gait(t,o,true),layer=o.layer||'all';
  if(layer==='pose')return g;
  const k=camelColors[o.coat]||camelColors[0];
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  if(layer!=='front'){
    limb(ctx,g,k,false,false,true);limb(ctx,g,k,true,false,true);
    at(ctx,...g.base,g.tilt);maneTail(ctx,g,k,true);ctx.restore();
    bactrian(ctx,g,k);camelNeck(ctx,g,k);
    limb(ctx,g,k,false,true,true);limb(ctx,g,k,true,true,true);
    shoulder(ctx,g,k,false,true);shoulder(ctx,g,k,true,true);
    camelGear(ctx,g,o,false);camelHead(ctx,g,k);
  }
  if(layer!=='back'){camelGear(ctx,g,o,true);reins(ctx,g,o,true)}
  ctx.restore();return g;
}
