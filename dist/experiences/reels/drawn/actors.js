import {horse} from './mounts.js';
import {clamp,silk,oval} from './silk.js';
const {sin,cos,PI}=Math;

// Each riding drawing is registered to the seat, then to the knuckles
// and scarf pin. The bit moves independently of the rider's wrists.
const riders=[
  [235,395,514,297,452,200],[819,431,1043,270,915,139],
  [300,1074,330,824,207,755],[866,1104,1080,984,857,759],
  [236,406,513,299],[827,448,1046,269],[310,1062,326,815],[868,1118,1078,975]
];
export function ride(c,art,t,which,speed,seed,coat,pull=0,phaseOverride){
  const opt={speed,seed,coat,phase:phaseOverride,pull,layer:'back'};
  const {seat,tilt,phase}=horse(c,t,opt);
  const [hipX,hipY,fistX,fistY,sx,sy]=riders[which];
  const lift=sin(phase+.36)*11*speed;
  const x=seat[0]+4+speed*5*sin(phase),y=seat[1]-7+lift;
  const angle=tilt*.65+sin(phase+1.5)*.047*speed-.09*pull+.015*sin(t*3.2+seed);
  const scale=which%4===0?.723:.68;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);c.translate(-hipX,-hipY);
  if(sx){
    silk(c,t-.74,sx,sy,529,24,86);
    silk(c,t,sx,sy,695+speed*112,55,49-124*speed);
  }
  const left=(which%2)*628,top=which%4<2?0:which===6?618:623;
  const h=top?1254-top:617;
  c.drawImage(which<4?art.rider:art.envoys,left,top,625,h,left,top,625,h);
  c.restore();
  const dx=(fistX-hipX)*scale,dy=(fistY-hipY)*scale;
  const hand=[x+dx*cos(angle)-dy*sin(angle),y+dx*sin(angle)+dy*cos(angle)];
  horse(c,t,{...opt,layer:'front',hand});
  return hand;
}

// The first four drawings are Cheng An. The guide, trader, younger
// brother and visitor have separate faces, eyelids, voice and jewellery.
// Rows: lips x/y/width/slope, eye boxes cx/cy/rx/ry/roll, collar, pendant.
const faces=[
  [[487,321,19,.08],[[482,241,19,8,.46]],[252,344],[363,311]],
  [[1057,279,37,.07],[[1036,197,23,9,.21],[1104,218,12,10,.43]],[899,362],[934,309]],
  [[412,998,33,.1],[[423,921,23,6,.31],[486,938,10,5,.19]],[212,974],[307,954]],
  [[1035,905,59,.36],[[1033,827,24,8,.35],[1105,863,12,8,.47]],[858,982],[930,926]],
  [[207,294,47,-.16],[[251,210,17,6,-.18],[201,224,6,5,-.36]]],
  [[822,294,49,-.12],[[874,211,20,7,-.14],[820,225,6,5,-.32]],null,[993,310]],
  [[202,935,38,-.025],[[253,857,21,7,-.26],[202,871,6,5,-.46]]],
  [[802,894,48,-.09],[[855,813,19,6,-.22],[803,828,6,6,-.41]]]
];
function eyelid(c,eye,f,shade){
  if(f<=0)return;
  const [x,y,w,h,r]=eye;
  c.save();c.translate(x,y);c.rotate(r);
  const bottom=-h+(2*h+1)*f;
  c.beginPath();c.moveTo(-w-2,-3);
  c.quadraticCurveTo(-w*.15,-h*2.9,w+2,-h*.24);
  c.bezierCurveTo(w*.77,bottom*.9,-w*.65,bottom*1.36,-w-2,-3);
  c.fillStyle=shade;c.fill();
  c.beginPath();c.moveTo(-w-2,-2);
  c.bezierCurveTo(-w*.72,bottom*1.44,w*.72,bottom,w+2,-1);
  c.lineWidth=2.4;c.strokeStyle='#341e21';c.stroke();c.restore();
}
function phoneme(c,lip,v,t){
  if(v<.046)return;
  const [x,y,w,r]=lip;
  c.save();c.translate(x,y);c.rotate(r);
  const h=(w<28?13:18)*v;
  const round=sin(t*25)*.5+.5;
  c.translate(w*(.5-.5*(.71+.29*round)),0);c.scale(.71+.29*round,1);
  c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(w*.41,-1-h*.22,w*.71,-h*.27,w,-.4);
  c.bezierCurveTo(w*.84,1+h*1.31,w*.31,1+h*.97,0,0);
  c.fillStyle='#551f28';c.fill();
  c.strokeStyle='#803829';c.lineWidth=1.15;c.stroke();c.clip();
  oval(c,w*.64,h*.91,w*.44,h*.51,'#e98073');
  if(h>3)oval(c,w*.53,-1.25,w*.47,Math.min(3,h*.46),'#ffefda');
  c.restore();
}
export function portrait(c,art,t,pose,x,y,scale,mirror,voice,energy,pace){
  const [lips,eyes,collar,gem]=faces[pose];
  const isAn=pose<4;
  const frameX=pose%2?631:0,frameY=pose%4>=2?626:0;
  const impulse=sin(t*5.1+pose)*energy;
  const cycle=t*12.31+pose;
  const breath=sin(t*2.6+pose);
  const roll=.016*breath+.022*impulse+.011*sin(cycle)*pace+.027*energy;
  c.save();
  c.translate(x+(breath*6+impulse*11),y+pace*16*sin(cycle-1)+8*breath+impulse*8);
  c.scale(scale*(mirror?-1:1),scale);c.rotate(roll);c.translate(-lips[0]-lips[2]/2,-lips[1]);
  if(collar){
    // Loose hair at the nape has a smaller, delayed oscillation.
    const [ox,oy]=collar;
    for(let j=0;j<5;j++){
      const u=t*4.2+j*1.21,dx=168+j*18;
      c.beginPath();c.moveTo(ox+55,oy-89);
      c.bezierCurveTo(ox-38,oy-11,ox-89,oy-125+36*sin(u),ox-dx,oy-87+37*sin(u-.59));
      c.bezierCurveTo(ox-90,oy-119+36*sin(u),ox-38,oy-2,ox+56,oy-75);
      c.fillStyle=j%2?'#2b1e29':'#48343b';c.fill();
      c.lineWidth=.94;c.strokeStyle='#d09e71';c.stroke();
    }
    silk(c,t-.8,...collar,352,23,130);
    silk(c,t,...collar,566,63,54-104*pace);
  }
  if(pose===4){
    c.save();c.translate(458,218);c.scale(-1,.57);
    silk(c,t,0,0,280,16,140);c.restore();
  }
  c.drawImage(isAn?art.portrait:art.company,frameX,frameY,621,608,frameX,frameY,621,608);
  const blink=clamp(1.65-Math.abs((t+pose*.37)%(3.35+pose*.07)-1.284)*13);
  for(const eye of eyes)eyelid(c,eye,blink,isAn||pose===6?'#eeb592':'#b77751');
  if(gem){
    const [gx,gy]=gem,flash=clamp((sin(t*4.02)-.52)*2);
    if(flash>.01){
      c.save();c.globalAlpha*=flash;
      oval(c,gx,gy,1,9,'#fff9d4',.3);oval(c,gx,gy,7,1,'#fff9d4',.3);
      c.restore();
    }
  }
  phoneme(c,lips,voice,t);
  c.restore();
}

// Cels of the outstretched arm, registered at the palm or fingertip.
const marks=[[393,246],[945,210],[494,535],[927,578],
  [391,986],[945,952],[502,1285],[869,1330]];
export function arm(c,art,index,x,y,scale,angle,flip=false){
  const [a,b]=marks[index],X=index%2?522:0,Y=384*(index>>1);
  c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-scale:scale,scale);
  c.drawImage(art.gesture,X,Y,index%2?502:514,383,X-a,Y-b,index%2?502:514,383);
  c.restore();
}
