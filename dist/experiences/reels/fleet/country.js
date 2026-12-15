import {seed,PI,tau,sin,cos,abs,add,mix,sat} from './atelier.js';

const stone=0x756856,wood=0x683e29,brown=0x41251f,red=0x8f3928,gold=0xc39958,tile=0x323942;
const signs=[-1,1];

function tree(B,random,x,y,z,h,autumn){
  const {face,rod}=B;
  rod(brown,[x,y-.35,z],[x+.04*h,y+h*.67,z],.041*h,5,.026*h);
  for(let j=0;j<13;j++){
    const a=j*2.41,v=h*(.49+.036*j),d=h*(.246-.013*j);
    const [u,w]=[x+cos(a)*d,z+sin(a)*d];
    rod(wood,[x,y+v-h*.23,z],[u,y+v,w],.016*h,4,.005*h);
    const swatch=autumn?[0x6e4526,0x88602d,0xa76629,0xb66227,0xce8737,0xbf8f43,0xd5a448]:
      [0x233632,0x354b37,0x474d34,0x536038,0x566d49,0x5c6b3b,0x6f7943];
    const r=(.113+random()*.082)*h;
    const top=[u,y+v+.139*h,w],base=[u,y+v-.107*h,w];
    const edge=(k,d)=>[u+r*cos(k*tau/7)*(1.23+.19*sin(k*4.1+j)),y+v+r*(.21*sin(k*7+a)+d),w+r*sin(k*tau/7)];
    const n=Math.floor(j*.51);
    for(let i=0;i<7;i++){
      const p=edge(i,.31),q=edge(i+1,.31),k=edge(i,-.31),l=edge(i+1,-.31);
      face(swatch[n],p,q,top,null,5);
      face(swatch[Math.max(0,n-1)],k,l,q,p,5);
      face(swatch[Math.max(0,n-3)],l,k,base,null,5);
    }
  }
}

function roof(B,x,y,z,w,h,l){
  const {face,rod}=B;
  for(const side of signs){
    const p=(u,v)=>[x+u*w*(.75+.25*v),y+h*((1-v)**2+.27*v*(u**6)),z+l*v*side];
    for(let i=-9;i<9;i++){
      const a=i/9,b=(i+1)/9;
      for(let j=0;j<4;j++){
        const c=j/4,d=(j+1)/4;
        face(i%2?tile:0x464c51,p(a,c),p(b,c),p(b,d),p(a,d),1);
      }
      rod(gold,p(a,1),p(b,1),.062,3);
    }
    rod(tile,[x-.82*w,y+h,z],[x+.82*w,y+h,z],.146,5);
    rod(tile,[x+side*.73*w,y+h,z],[x+side*.91*w,y+h*1.29,z],.18,4,.078);
  }
}

function house(B,x,y,z,s,stories,large=false){
  const {box}=B;
  const w=(large?6.45:3.58)*s,d=(large?4.35:3.1)*s;
  box(stone,x,y+.25,z,w*2.11,.5,d*2.09,1);
  for(let floor=0;floor<stories;floor++){
    const a=y+.5+s*3.7*floor;
    box(red,x,a+s*1.44,z,2*w,2.88*s,2*d);
    box(0x482b23,x,a+s*1.49,z,1.91*w,1.81*s,2.03*d);
    const n=large?5:3;
    for(let j=-n;j<=n;j++){
      const u=x+j*w/n;
      box(red,u,a+1.46*s,z+d*1.04,.255*s,2.97*s,.29*s);
      if(j<n){
        const m=u+w/n/2;
        box(0xdb9351,m,a+1.52*s,z+d*1.02,w/n*.72,s*1.61,.071,1);
        for(const k of signs)box(brown,m+k*w/n*.143,a+1.52*s,z+d*1.03,.057*s,1.64*s,.095*s);
      }
      box(gold,u,a+2.6*s,z+d*1.06,.38*s,.15*s,.42*s);
    }
    box(wood,x,a+2.86*s,z,2.28*w,.34*s,d*2.28);
    box(gold,x,a+2.94*s,z,2.3*w,.075*s,d*2.3);
    roof(B,x,a+3.05*s,z,1.22*w,1.71*s,d*1.33);
  }
}

export function town(M,parent){
  // Cull the waterfront in blocks. At portrait distance an entire city
  // behind the actors used to be submitted even when it was off camera.
  const city=new M.T.Group();parent.add(city);
  const B=M.batch(),{box,rod,face}=B,rand=seed(345);
  for(const side of signs){
    box(stone,side*43,2.34,0,78,6.12,6.71,7);
    for(let k=0;k<19;k++) {
      const x=side*(6+k*4.09);
      box(k%2?0x746959:0x726554,x,2.65,3.41,4.05,5.42,.31,7);
      box(0x494137,x,.21,3.72,4.17,.91,.43,1);
      box(0x50483c,x,5.32,3.74,4.16,.23,.32,1);
      for(const dx of [-1,1])box(stone,x+dx,5.81,3.01,1.21,1.01,1.35,1);
      if(k%5===4){
        const torre=M.batch();house(torre,x,5.43,0,1.1,1);torre.mesh(city);
      }
    }
    box(0x53493e,side*6.72,3.17,0,6.47,8.15,9.53,7);
    for(const y of [.26,.69,4.32,4.57,6.84])box(0x382e28,side*6.7,y,4.86,6.46,.11,.47,7);
    box(red,side*3.58,2.67,4.84,.47,5.36,.36);
    for(const y of [.43,4.49,5.29])box(gold,side*3.58,y,4.88,.55,.14,.52);
    box(wood,side*3.28,2.84,1.9,.38,5.67,5.09);
    for(let i=0;i<3;i++)box(gold,side*3.05,1.16+2*i,1.9,.16,.12,4.52);
  }
  box(stone,0,6.54,0,20.43,2.12,9.66,7);
  box(brown,0,5.47,4.51,7.54,.69,.31);
  house(B,0,7.51,0,1.36,2,true);
  for(const s of signs)for(const x of [4.49,7.33,12.59]){
    const y=x>10?6.71:9.8;
    rod(tar,[x*s,y,5.63],[x*s,y-5.73,5.63],.11,5);
    const p=(v,u)=>[x*s+u*.72,y-5.24*v,5.71+.12*cos(u*4),v,v*2];
    for(let i=0;i<9;i++)for(const [l,h,c] of [[-1,-.84,gold],[-.84,.84,red],[.84,1,gold]]){
      face(c,p(i/9,l),p(i/9,h),p((i+1)/9,h),p((i+1)/9,l),3);
    }
  }
  for(let i=0;i<13;i++){
    const block=M.batch();
    house(block,(i-6)*10.87,-.25,-11-rand()*6,.91+rand()*.18,1+(i%3));
    block.mesh(city);
  }
  B.mesh(city);
  return city;
}
const tar=0x32221b;

export function terrain(M,parent){
  const B=M.batch(),{face,rod,box}=B,rand=seed(80917);
  for(let j=0;j<1;j++){
    let last;
    for(let i=0;i<=138;i++){
      const x=(i-69)*3.92;
      const peak=2.1+.33*sin(i*.52+j)+1.76*cos(i*.17+j*4)+.81*sin(i*.096)+rand()*.66;
      const row=[];
      for(let k=0;k<=6;k++){
        const f=k/6;
        const z=-87-j*57-36*f+6.7*sin(i*.41+j)+rand()*3;
        row.push([x+rand()*1.66,-1+f*peak,z]);
        if(last&&k>0){
          const c=[0x1e312a,0x304732,0x3c4733,0x5c5244,0x58604e,0x767664][k-1];
          face(c,last[k-1],row[k-1],row[k],last[k],1);
        }
      }
      last=row;
    }
  }
  for(let j=0;j<32;j++){
    const x=j*9-144,z=-68-rand()*15,h=2.7+rand()*4;
    if(abs(x)>56 && j%3!==0)tree(B,rand,x,0,z+15,h,j%3===1);
  }
  for(const s of signs){
    let last;
    for(let i=0;i<=70;i++){
      const z=(i-35)*3.41;
      const x=s*(100+4.3*sin(i*.28)+rand()*3.1);
      const h=1.2+.9*sin(i*.21)+2.3*rand()+2.1*abs(cos(i*.083));
      const p=[[x,-1,z],[x+s*4,h*.24,z],[x+7*s,h*.89,z],[x+10*s,h,z]];
      if(last)for(let j=1;j<4;j++)face([0,0x522f26,0x774c38,0x35462b][j],last[j-1],p[j-1],p[j],last[j],1);
      last=p;
    }
  }
  box(0x665043,0,.05,-85,250,2.38,47,1);
  return B.mesh(parent);
}
export function bank(M,parent){
  const B=M.batch(),{box,rod}=B,rand=seed(131);
  box(0x514336,0,.27,-48.31,118,1.6,23.2,1);
  for(let i=-7;i<=7;i++){
    const x=i*7;
    if(i%3===0){
      for(let j=0;j<20;j++)box(j%2?0x815533:wood,x,1.13,-36.74+j*.45,4.3,.228,.437);
      for(const d of signs)for(let j=0;j<4;j++)rod(tar,[x+d*2,-.61,-36+j*2.74],[x+d*2,1.62,-36+j*2.74],.151,5);
    }else if(i){
      const building=M.batch();house(building,x,1.05,-44,.71,1);building.mesh(parent);
    }
  }
  return B.mesh(parent);
}

// A curved towpath with rough shoulders and wooden wheels that roll at the
// same speed as the handcart. A second gate is shared with the river set.
export function road(M,parent){
  const B=M.batch(),{box,rod,face}=B,rand=seed(3411);
  const a=0x765138;
  box(a,0,-.206,0,181,.42,62,6);
  for(const s of [-1]){
    for(let i=0;i<19;i++){
      const x=-61+i*6.9;
      if(abs(x)<4.5)continue;
      tree(B,rand,x,-.21,s*(8+rand()*7),6+8*rand(),i%4!==0);
    }
    for(let j=0;j<86;j++){
      const x=-53+j*1.53,z=s*(3.32+rand()*2.71);
      if(abs(x)<4.8)continue;
      for(let i=0;i<13;i++){
        const a=x+rand(),b=z+rand(),h=.18+rand()*.84;
        face(i%2?0xa68a4f:0x817343,[a,-.1,b],[a+.12,-.1,b],[a+.29,h,b+.05],null,1);
      }
    }
    for(let i=0;i<13;i++){
      const x=-36+i*6.13,z=-5;
      if(abs(x)<6.44)continue;
      rod(wood,[x,0,z],[x,1.3,z],.086);
      rod(wood,[x,1,z],[x+6.14,1,z],.09);
    }
  }
  for(const s of signs){
    const rut=s*.86;
    for(let i=0;i<79;i++){
      const x=-38+i*.968;
      box(i%3?0x583c2c:0x594234,x,.006,rut+rand()*.052,1.03,.025,.17+rand()*.12,6);
    }
  }
  for(let i=0;i<410;i++){
    const x=rand()*72-36,z=rand()*9-4.5,h=.014+rand()*.067;
    rod(i%3?0x7e6651:0x624630,[x,0,z],[x,h,z],h*2,5,.036,1,true);
  }
  B.mesh(parent);
  const cart=new M.T.Group();parent.add(cart);
  const b=M.batch();
  for(const s of signs){
    b.box(wood,.94,.83,s*.54,4.01,.106,.106);
    for(const i of [-1,0,1])b.box(wood,i*.84,1.27,.68*s,.076,.83,.076);
    for(let k=0;k<4;k++)b.box(k%2?a:wood,0,.96+k*.18,.64*s,2.02,.145,.08);
  }
  b.box(wood,0,.82,0,2.02,.139,1.31);
  b.rod(tar,[0,.688,-1.11],[0,.688,1.11],.128,8,.128,0,true);
  for(let j=0;j<6;j++){
    const x=(j%3-1)*.52,y=1.08+Math.floor(j/3)*.47;
    b.rod(j%2?0xa6834b:0xbd935e,[x,y,-.49],[x,y,.49],.254,12,.254,1,true);
    for(const s of signs)b.rod(tar,[x,y,s*.34],[x,y,s*.34+.042],.265,12);
  }
  b.mesh(cart);
  const shadow=new M.T.Mesh(new M.T.CircleGeometry(1,24),new M.T.MeshBasicMaterial({
    color:0x170f0e,opacity:.48,transparent:true,depthWrite:false}));
  shadow.scale.set(1.65,1,1);shadow.rotation.x=-PI*.5;shadow.position.y=.051;cart.add(shadow);
  const wheels=[];
  for(const s of signs){
    const w=M.batch();
    const p=(r,i)=>[r*cos(i*tau/28),r*sin(i*tau/28),0];
    for(let i=0;i<28;i++){
      w.rod(wood,p(.608,i),p(.608,i+1),.081,7);
      w.rod(tar,p(.68,i),p(.68,i+1),.018,4);
      if(i%2===0)w.rod(wood,[0,0,0],p(.6,i),.049,5);
    }
    wheels.push(w.mesh(cart,0,.696,.88*s));
  }
  return (x,z)=>{cart.position.set(x,.012*cos(x*7),z);for(const w of wheels)w.rotation.z=-x/.695;};
}

export function room(M,parent){
  const B=M.batch(),{box,rod}=B;
  for(let i=-20;i<=20;i++)box(i%2?0x885537:0x926241,i*.468,-.13,0,.462,.26,16);
  for(const s of signs){
    box(red,s*6,3,0,.44,6,13.5);
    for(let k=-3;k<=3;k++){
      rod(red,[s*4.9,0,k*1.67],[s*4.9,5.4,k*1.67],.224,12);
      rod(gold,[s*4.9,1.02,k*1.67],[s*4.9,1.18,k*1.67],.245,12);
    }
  }
  for(let i=-2;i<=2;i++){
    const x=i*2.51;
    rod(red,[x,0,-4],[x,5,-4],.19,10);
    for(const y of [.24,.84,3.1,3.41,4.38])box(wood,x,y,-4,2.59,.132,.088);
    for(let j=0;j<7;j++)box(wood,x+j*.36,.48,-4,.043,.84,.054);
    rod(gold,[x+.54,4.39,-3.63],[x+.54,3.09,-3.63],.018,4);
    rod(0xffac53,[x+.54,2.61,-3.63],[x+.54,3.16,-3.63],.24,9,.24,4);
    for(const y of [2.61,3.16])rod(wood,[x+.54,y,-3.63],[x+.54,y+.073,-3.63],.247,9);
  }
  box(tar,0,4.9,0,13,.47,10);
  // Reverse angle behind the messenger as he crosses the screen wall.
  box(0x653c28,0,2.35,6.6,12,4.74,.23);
  for(let i=-10;i<=10;i++){
    box(wood,i*.59,2.26,6.43,.055,4.53,.15);
    box(0xd39455,i*.59,2.42,6.47,.52,2.72,.07,1);
  }
  for(let i=0;i<=5;i++)box(tar,0,1.06+i*.54,6.39,11.8,.042,.048);
  box(0x39271d,0,2.31,-5.07,11,4.99,.21);
  for(let i=-16;i<=16;i++){
    box(0xb58555,i*.286,2.11,-4.71,.254,2.56,.11,1);
    for(let j=0;j<6;j++)box(0x694129,i*.286,1.01+j*.46,-4.6,.32,.049,.12);
  }
  for(const s of signs)for(const d of signs)box(red,s*1.24,.51,d*.42,.16,1.02,.16);
  box(tar,0,1,0,2.98,.14,1.17);
  box(gold,0,1.05,0,3.05,.015,1.19);
  box(0xc99f67,0,1.085,0,1.89,.028,.79);
  for(let i=-12;i<=12;i++)box(i%2?0xbc8c56:0xb4804d,i*.072,1.11,0,.067,.029,.78);
  for(const s of signs)box(tar,0,1.128,s*.23,1.87,.01,.016);
  for(let i=0;i<3;i++)rod(0x4c3425,[.94+i*.152,1.14,-.27],[.94+i*.152,1.14,.27],.061,9,.061,0,true);
  B.mesh(parent);
}
