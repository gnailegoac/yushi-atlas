import {line,oval} from './silk.js';
const {sin,cos,PI}=Math;
const mod=(x,n)=>x-Math.floor(x/n)*n;
const tile={gate:0,camp:1,market:2,hall:3,desert:4,valley:5,snow:6,dusk:7};
const ground={gate:.82,camp:.777,market:.833,desert:.817,valley:.813,snow:.816,dusk:.76,tian:.70};
const sceneColor={camp:'#060c38',snow:'#b0d7ff',dusk:'#f46d32',hall:'#f9a752',desert:'#ffbb69'};
export function backdrop(c,art,place,t,p,zoom,drift,travel,reverse,elapsed){
  const i=tile[place]??-1;
  const img=i<0?art.tian:i<4?art.places:art.wilderness;
  const x=i<0?0:(i%2)*836+3,y=i<0?0:(i%4>>1)*470+4;
  const w=i<0?1672:830,h=i<0?941:462;
  const sw=w/zoom,sh=h/zoom,u=x+(w-sw)*(.5+drift*(p-.5));
  const v=y+(h-sh)*(travel?.73:.37+.08*sin(t*.47));
  c.save();
  if(reverse){c.translate(1920,0);c.scale(-1,1)}
  c.drawImage(img,u,v,sw,sh,0,0,1920,1080);
  // Separate the grass and the fast-moving dirt track from the horizon.
  if(travel&&place!=='hall'){
    const g=ground[place],top=y+h*g;
    const rows=place==='tian'?[0,.51,1]:[0,1];
    for(let j=1;j<rows.length;j++){
      const a=top+rows[j-1]*h*(1-g),b=top+rows[j]*h*(1-g);
      const py=(a-v)/sh*1080,ht=(b-a)/sh*1080;
      const span=1920*(w/sw);
      const rate=travel*(rows.length===2?1:[0,.39,1][j]);
      const dx=mod((u-x)*1920/sw+rate*elapsed,2*span);
      for(let k=0;k<3;k++){
        const l=k*span-dx;
        if(l>1920||l+span<0)continue;
        c.save();c.translate(l+(k%2?span:0),py);if(k%2)c.scale(-1,1);
        c.drawImage(img,x,a,w,b-a,-.5,-.45,span+1,ht+.9);
        c.restore();
      }
    }
  }
  if(!['hall','market','camp','snow'].includes(place))birds(c,t);
  c.restore();
}
function birds(c,t){
  for(let i=0;i<7;i++){
    const x=mod(t*77+135*i+56*sin(i*9),2410)-200,y=156+59*cos(i*18.26)+44*sin(.63*t+i);
    const size=8+5*sin(i*37+2),tip=sin(6*t+i)*size*.57;
    c.beginPath();c.moveTo(x-size,y-tip);c.quadraticCurveTo(x-size*.22,y-size*.36,x,y);
    c.quadraticCurveTo(x+size*.26,y-size*.5,x+size,y-tip);
    c.lineWidth=1.8;c.strokeStyle='#173863ad';c.stroke();
  }
}
export function underfoot(c,t,x,y,s,seed,speed,snow){
  oval(c,x,y-1,288*s,20*s,'#3b183341');
  if(speed===0)return;
  const n=speed>.61?23:11;
  for(let i=0;i<n;i++){
    const a=mod(i*61.07+t*1.64+seed,1),X=x+s*((i%2?93:-163)-a*(68+speed*532));
    const Y=y-s*(3+Math.sin(PI*a*.57)*85*(1+.63*sin(i*5.43)));
    const r=s*(2+11*a)*(1+.84*cos(i*7));
    c.globalAlpha=.43*(1-a);
    oval(c,X,Y,r*1.74,r,snow?'#e6faff':'#ffe7b2',-.12);
    c.globalAlpha=1;
  }
}
function meadow(c,t,speed,dusk){
  for(let i=0;i<105;i++){
    const r=mod(i*131.43,1);
    const x=mod(599.3*i+50-t*speed*(1+.35*r),2200)-150;
    const y=1049+54*r+31*sin(i*17);
    const h=22+55*(.5+.5*cos(i*5.41))*(.5+r);
    const dx=(.55+.38*cos(t*4+i))*h;
    const col=dusk?['#8d5125','#b0712c','#f89f36','#ffda70']:['#276041','#61a439','#d7d654','#ffdc6c'];
    line(c,[[x-6,y+15],[x+dx*.23,y-h*.48],[x+dx,y-h],[x+dx*.32,y-h*.41],[x+6,y+9]],col[i%3]);
    if(i%5===1){
      oval(c,x+dx,y-h,10,4,col[3],-.37);oval(c,x+dx-7,y-h+6,6,3,'#fff2c8',.46);
    }
  }
}
export function atmosphere(c,place,t,travel=null){
  if(travel!==null&&(place==='tian'||place==='dusk'))meadow(c,t,travel,place==='dusk');
  const snow=place==='snow',night=place==='camp',warm=place==='hall';
  const tint=sceneColor[place];
  if(tint){
    c.globalAlpha=night?.31:.074;c.fillStyle=tint;c.fillRect(0,0,1920,1080);c.globalAlpha=1;
  }
  const count=snow?164:night?34:43;
  for(let i=0;i<count;i++){
    const r=mod(i*1351.58+4.98,1),a=.14+r*r;
    const x=mod(i*600.72-t*((snow?318:73)+travel*.41)*a+sin(i+t*1.57)*47,2080)-80;
    const y=mod(i*83.29+t*(snow?296:night?-96:38)*a+cos(t*1.83+i)*43,1240)-90;
    c.globalAlpha=.49+.34*sin(2*t+i);
    const color=snow?'#effcff':night?'#ffc46a':place==='gate'?'#ffe1d6':'#fffcce';
    oval(c,x,y,(snow?10:night?4:7)*a,(snow?3:2.6)*a,color,snow?-.73:sin(i+t*2));
  }
  c.globalAlpha=1;
  if(!night){
    const x=(warm?141:321)+55*cos(.84*t),y=40+61*sin(.53*t);
    const light=c.createRadialGradient(x,y,10,x,y,795);
    light.addColorStop(0,'#fff7d95e');light.addColorStop(.45,'#fff8d719');light.addColorStop(1,'#fffca500');
    c.fillStyle=light;c.fillRect(0,0,1920,1080);
  }
  const shade=c.createLinearGradient(0,0,0,1080);
  shade.addColorStop(0,'#07132918');shade.addColorStop(.35,'#06163100');
  shade.addColorStop(.76,'#06163100');shade.addColorStop(1,'#0d172f49');
  c.fillStyle=shade;c.fillRect(0,0,1920,1080);
}
