import {createActor} from '../cast.js';
import {PI,tau,sin,cos,mix,sat} from './atelier.js';
import {deck,paddle} from './boats.js';

const ease=t=>sat(t)*sat(t)*(3-2*sat(t)),at=(t,a,s)=>ease((t-a)/s);
const jitter=t=>.52*sin(t*1.87)+.31*cos(t*3.14)+.17*sin(t*4.31);
const coats=[0x2e4858,0x92543f,0x75634c,0x324c46,0x87372a,0x536479,0x93865e,0x54423c];

export function company(M,skiff,land,hall,travel){
  const {T}=M,actors=[];
  const tint=new T.MeshBasicMaterial({color:0x161418,transparent:true,opacity:.36,depthWrite:false});
  const shade=new T.CircleGeometry(1,18);
  function person(parent,index,style='sailor',lite=false){
    const a=createActor(T,{style,seed:index+11,coat:coats[index%8],lite});
    actors.push(a);parent.add(a.root);
    const shadow=new T.Mesh(shade,tint);
    shadow.scale.set(.51,.27,1);shadow.rotation.x=-PI/2;shadow.position.y=.029;a.root.add(shadow);
    return a;
  }
  const oars=[1,-1].map((s,i)=>{
    const actor=person(skiff,2+i),oar=paddle(M,skiff),x=i?1.67:2.34;
    actor.root.position.set(x,deck,1.035*s);actor.root.rotation.y=i?PI:0;
    const grip=d=>new T.Vector3(0,0,d).applyEuler(oar.rotation).add(oar.position)
      .sub(actor.root.position).applyAxisAngle(new T.Vector3(0,1,0),-actor.root.rotation.y);
    return (t,q)=>{
      const phi=q+i*.37,stroke=sin(phi),pull=cos(phi);
      const lean=.19+.138*pull;
      oar.rotation.set(.776+.23*pull,(s===1?0:PI)-s*.415*stroke,0,'YXZ');
      oar.position.set(x+.235*stroke,deck+1.068-.064*pull,s*1.535);
      const left=grip(-.29),right=grip(.082);
      actor.pose(t,{lean,tilt:.09*s*stroke,twist:.24*s*pull,
        seat:[0,.873-.032*pull,0],leftFoot:[.178,0,.13],rightFoot:[-.19,0,-.12],
        leftHand:left,rightHand:right,grip:1,look:.35*s,nod:.19+.17*pull});
    };
  });
  const lead=person(skiff,0);
  lead.root.position.set(4.14,deck,-.22);
  function crew(t,alarm){
    const point=(.5+.5*sin(1.25*t))*at(t,1,.81);
    const lost=at(alarm,1.12,.89);
    lead.root.rotation.y=.96+.5*jitter(.59*t)-.78*lost;
    lead.pose(t,{look:.51*jitter(t*.68)-.76*lost,speech:.83*point,
      leftHand:[.26,.93+.55*point,.26+.328*point],lean:.04+.16*lost,
      rightHand:[-.324,.83+lost*.52,.19],twist:.19*point,tilt:.052*sin(2.36*t),
      leftFoot:[.19,0,.14],rightFoot:[-.21,0,-.17]});
    const angle=t*3.47+2.14*Math.max(0,alarm);
    for(const stroke of oars)stroke(t,angle);
  }
  const crowd=Array.from({length:8},(_,i)=>person(land,i,i%3===0?'sailor':'court',i>1));
  function walkers(t,u,p,storm,gate){
    for(let i=0;i<crowd.length;i++){
      const a=crowd[i],root=a.root,lane=i%2===0?-1:1;
      if(gate){
        const z=-10+1.48*u-i*1.52;
        root.position.set(lane*(.91+.35*sin(i*3.93+u*.45)),.05,z);
        root.rotation.y=.087*cos(.4*u+i);
        a.pose(t,{walk:1,stride:u*7.51+i*1.7,look:.31*sin(.61*u+i)});
        continue;
      }
      if(!i){
        root.position.set(p+2.47,.05,0);root.rotation.y=PI/2;
        a.pose(t,{walk:1,stride:(p+3.7)*5.175,lean:.16,grip:1,
          leftHand:[.47,.797,.16],rightHand:[-.47,.797,.16],nod:.25+sin(t)*.14,look:.36*sin(t*.66)});
      }else{
        const flee=storm?0:at(u,8,.84);
        const rush=storm?0:Math.max(0,u-8.4);
        const turn=(i===4||i===6)?-1:1;
        const x=p+(i<=3?4.3-i*1.78:-2.46-(i-4)*1.42)+rush*(1.69+.44*cos(i))*turn;
        const z=lane*(1.59+(i%3)*.35)+.21*sin(t*.81+i)+flee*lane*.96;
        root.position.set(x,.047,z);root.rotation.y=PI/2-(turn<0?PI*flee:0)+.11*cos(u+i);
        const phase=5.175*(p+1)+i*2.78+2.82*rush;
        a.pose(t,{walk:1,run:flee,stride:phase,lean:storm?.19:.035,
          look:storm?.13*cos(t+i):-.68*at(u,6,1.3)*(1-at(u,8.4,.72)),
          nod:storm?.38:.09+.19*cos(t*.81+i),
          leftHand:storm&&i%2?[.206,1.62,.34]:undefined});
      }
    }
  }

  const delegates=[person(hall,4,'court'),person(hall,0,'court'),person(hall,2,'sailor')];
  function conference(t,u){
    const [a,b,c]=delegates;
    const question=at(u,1.3,1.14)*(1-at(u,5.11,1.11)),answer=at(u,5.7,.78)*(1-at(u,8.14,.71));
    const accord=at(u,11.91,1.04);
    a.root.position.set(-1.18,0,-.84);a.root.rotation.y=.81-.35*accord;
    b.root.position.set(1.19,0,-.86);b.root.rotation.y=-.88+.37*accord;
    a.pose(t,{speech:question+.36*accord,nod:.11+.12*cos(t*2.81),look:.29-.38*accord,
      rightHand:[-.21,1.04+.24*question,.38],leftHand:[.25,1.11+.23*question,.55],
      lean:.13,twist:.26*question});
    b.pose(t,{speech:answer,nod:.12+.22*answer+.14*accord*cos(t*3.29),look:-.24+.43*accord,
      leftHand:[.25,.99+.42*answer,.37],rightHand:[-.178,1.12,.51+.086*accord],lean:.1+.19*accord});
    const entry=sat((u-8.27)/3.92),pace=4.58*entry;
    c.root.position.set(.17,0,5.45-pace);c.root.rotation.y=PI+.26*accord;
    c.pose(t,{walk:at(u,8,.5)*(1-at(u,11.78,.45)),stride:pace*5.15,
      look:.33*sin(t*1.37),nod:.13+.24*accord,speech:accord,
      lean:.23*accord,leftHand:accord?[.22,1.06,.58]:undefined,rightHand:accord?[-.15,1.1,.51]:undefined});
  }
  const couriers=[person(travel,2),person(travel,6)];
  function watch(t,u){
    for(let i=0;i<2;i++){
      const a=couriers[i],point=at(u,2+i,1)*(1-at(u,7,.91));
      a.root.position.set(1.46+1.73*i,deck,.57*(i?1:-1));
      a.root.rotation.y=.65+1.87*(1-i)+.48*sin(t*.47);
      a.pose(t,{look:.54*sin(t*.87+i),tilt:.044*sin(t*1.87),speech:i?0:point,
        rightHand:[-.29,1.11+.32*point,.28+.33*point]});
    }
  }
  return {crew,walkers,conference,watch,actors};
}
