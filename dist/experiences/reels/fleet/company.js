import {createActor} from '../cast.js';
import {PI,sin,cos,mix,sat} from './atelier.js';
import {deck,paddle} from './boats.js';

const ease=t=>sat(t)*sat(t)*(3-2*sat(t)),at=(t,a,s)=>ease((t-a)/s);
const drift=t=>.52*sin(t*1.87)+.31*cos(t*3.14)+.17*sin(t*4.31);
const coats=[0x2e4858,0x92543f,0x75634c,0x324c46,0x87372a,0x536479,0x93865e,0x54423c];
const silent={role:'',line:0,voice:0,focus:0,progress:0};

// The junior ferryman and his teacher keep their costume and proportions
// when they change decks or go ashore. The envoys have their own likenesses.
const master={style:'sailor',coat:0x225468,skin:0xb9754f,hair:0x655346,sash:0x7b2524,seed:37};
const apprentice={style:'sailor',coat:0xa45b36,skin:0xeaa470,hair:0x291918,sash:0x263b54,seed:53};

// Shape the corners of the mouth separately from the recorded lip opening.
// Keep the neutral mesh to make a pause, reverse seek and replay identical.
function expression(actor){
  const eyes=actor.head.children.find(o=>o.isGroup&&o.position.y===.121);
  const lips=actor.head.children.find(o=>o.isGroup&&o.position.z===.103);
  const vertices=lips?.children[0]?.geometry?.attributes.position;
  if(!eyes||!vertices)return;
  const neutral=vertices.array.slice(),pose=actor.pose;
  actor.pose=(t,p={})=>{
    pose(t,p);
    const smile=at(t,152.39,.71)*(1-at(t,161,.51))+.58*at(t,165.61,.71);
    const alarm=at(t,98.39,.22)*(1-at(t,108,.6))+.7*at(t,24.41,.44)*(1-at(t,35.74,.28));
    const squint=at(t,108,.42)*(1-at(t,125.48,.48));
    const concern=at(t,14.21,.61)*(1-at(t,18,.32))+at(t,48.84,.42)*(1-at(t,53.24,.42))+
      at(t,129.36,.44)*(1-at(t,133,.47));
    eyes.scale.y*=1+.169*alarm-.19*smile-.27*squint-.11*concern;
    lips.scale.x*=1+.125*smile-.067*concern;
    const bend=(.0057*smile-.0027*concern-.0017*alarm)/lips.scale.y;
    for(let k=0;k<neutral.length;k+=3){
      vertices.array[k+1]=neutral[k+1]+bend*(neutral[k]/.025)**2;
    }
    vertices.needsUpdate=true;
    return actor;
  };
}

// Expression beats follow the phrase, including when playing from a seek.
// Never pass the amplitude of one voice into a listening face.
function acting(t,cue,role){
  const speaking=cue.role===role,hearing=!speaking&&'abc'.includes(cue.role)&&cue.role!=='';
  const p=cue.progress,f=cue.focus,v=speaking?cue.voice:0;
  const beat=(a,w)=>Math.exp(-(((p-a)/w)**2))*f;
  const explain=speaking?f*(.57+.34*beat(.34,.19)+.2*beat(.72,.13)):0;
  const think=hearing?beat(.78,.13)-.25*beat(.94,.09):0;
  const dip=speaking?.106*beat(.29,.08)+.068*beat(.69,.086)-.045*beat(.51,.21):.111*think;
  return {voice:v,explain,dip,think,
    pose:{speech:v,viseme:v,tilt:.021*drift(t*1.13)+.047*explain-.022*think}};
}

export function company(M,skiff,land,hall,travel){
  const {T}=M,actors=[];
  const tint=new T.MeshBasicMaterial({color:0x161418,transparent:true,opacity:.36,depthWrite:false});
  const shade=new T.CircleGeometry(1,18);
  function person(parent,index,style='sailor',lite=false,part){
    const a=createActor(T,part||{style,seed:index+11,coat:coats[index%8],lite});
    actors.push(a);parent.add(a.root);
    const shadow=new T.Mesh(shade,tint);
    shadow.scale.set(.51,.27,1);shadow.rotation.x=-PI/2;shadow.position.y=.029;a.root.add(shadow);
    if(part===master){
      // A short salt-and-pepper beard follows the rounded jaw below the lips.
      const B=M.batch();
      for(let i=-18;i<=18;i++){
        const q=i/18,x=.070*q,y=.024+.028*q*q,z=.099-.046*q*q;
        const end=[x*.81,y-.062+.038*q*q+.006*cos(i*71),z-.019];
        B.rod([0x514642,0x695b4b,0x44362f,0x887663][Math.abs(i)%4],
          [x,y,z],[x*.94,y-.025,z+.002],.005,4,.006);
        B.rod(i%3?0x514642:0x685b51,[x*.94,y-.025,z+.002],end,.006,4,.001);
      }
      B.mesh(a.head);
      a.head.scale.set(1.058,1.04,1.037);
    }else if(part===apprentice){
      a.head.scale.set(.963,.993,.971);
    }
    if(part)expression(a);
    // The water pass retains the hull silhouette. A face is too small to
    // resolve in the rough reflection even in the closest water shot.
    a.root.traverse(o=>o.layers.set(1));
    return a;
  }
  const oars=[1,-1].map((s,i)=>{
    const actor=person(skiff,2+i,'sailor',!!i,i?null:apprentice);
    const oar=paddle(M,skiff),x=i?1.67:2.34;
    actor.root.position.set(x,deck,1.035*s);actor.root.rotation.y=i?PI:0;
    const grip=d=>new T.Vector3(0,0,d).applyEuler(oar.rotation).add(oar.position)
      .sub(actor.root.position).applyAxisAngle(new T.Vector3(0,1,0),-actor.root.rotation.y);
    function strokeAt(t,q,cue,lost,look,reach,grasp){
      const phi=q+i*.37,stroke=sin(phi),pull=cos(phi);
      const lean=.19+.138*pull;
      oar.rotation.set(.776+.23*pull,(s===1?0:PI)-s*.415*stroke,0,'YXZ');
      oar.position.set(x+.235*stroke,deck+1.068-.064*pull,s*1.535);
      const left=grip(-.29),right=grip(.082);
      if(!i&&reach)left.lerp(grasp.clone().sub(actor.root.position),reach);
      const b=acting(t,cue,'b');
      actor.pose(t,{...(i?{}:b.pose),lean,tilt:.09*s*stroke,twist:.24*s*pull,
        seat:[0,.873-.032*pull,0],leftFoot:[.178,0,.13],rightFoot:[-.19,0,-.12],
        leftHand:left,rightHand:right,grip:1,
        look:i?-.35+.45*lost:look+.089*drift(t)-.18*pull,
        leftGrip:i?1:1-.77*reach*(1-at(t,106.47,.27)),
        nod:i?.19+.17*pull:-.093+.058*pull+b.dip+.16*lost});
    }
    return {actor,oar,strokeAt};
  });
  const lead=person(skiff,0,'sailor',false,master);
  lead.root.position.set(3.92,deck,.79);
  function crew(t,alarm,cue=silent,background=false){
    lead.root.visible=!background;
    oars[0].actor.root.visible=!background;
    oars[0].oar.visible=!background;
    const lost=at(alarm,.34,.68),flinch=lost*(1-at(alarm,2.43,.95));
    const a=acting(t,cue,'a');
    const gesture=a.explain,signal=flinch+.75*lost*(1-flinch);
    const glance=at(t,.9,.67)*(1-at(t,14,.8));
    const back=alarm>0?at(alarm,.24,.48)*(1-at(alarm,3.93,.8)):0;
    const step=at(alarm,4.42,.76),reach=at(alarm,5.78,.9),catchUp=at(alarm,7.43,1.11);
    lead.root.position.x=3.92-.34*step;
    const grasp=new T.Vector3(3.031,deck+1.236+.13*at(alarm,8.6,.84),.981);
    const hand=new T.Vector3(-.331-.14*signal,.829+.65*signal+.22*gesture,.126+.24*signal);
    if(reach)hand.lerp(grasp.clone().sub(lead.root.position).applyAxisAngle(new T.Vector3(0,1,0),.72),reach);
    // The leading foot stays planted as the ferryman twists back to call
    // to the rowers. On seeing the glow he raises his forearm to his eyes.
    lead.root.rotation.y=-.72;
    if(!background)lead.pose(t,{...a.pose,look:-.36-.036*glance+.106*drift(t*.53)-.55*back+.11*reach,
      nod:.033+.079*(1-back)+a.dip-.14*flinch,tilt:a.pose.tilt+.035*sin(1.61*t),
      leftHand:[.26-.18*flinch,.927+.49*gesture+.61*flinch,.194+.36*gesture+.22*flinch],
      lean:.036+.136*lost+.061*gesture,
      rightHand:hand,rightGrip:.12+.79*at(alarm,8.39,.31),
      twist:-.17-.11*gesture-.33*back,
      leftFoot:[.19,0,.14],rightFoot:[-.21,0,-.17]});
    const angle=t*3.47+2.14*Math.max(0,alarm);
    const look=.44+.57*(cue.role==='a'||cue.role==='b'?cue.focus:0)+.51*back;
    for(const oar of oars)if(oar.actor.root.visible)oar.strokeAt(t,angle,cue,lost,look,catchUp,grasp);
  }

  const crowd=Array.from({length:8},(_,i)=>i<2?null:person(land,i,i%3===0?'sailor':'court',i>1));
  const foreground=[master,apprentice].map((part,i)=>person(land,i,'sailor',false,part));
  function walkers(t,u,p,storm,gate,cue=silent){
    const startle=storm?0:at(u,7.15,.84)*(1-at(u,10.78,1.11));
    for(let i=0;i<crowd.length;i++){
      const a=i<2?foreground[i]:crowd[i],root=a.root,lane=i%2===0?-1:1;
      const d=acting(t,cue,i?'b':'a');
      if(gate){
        const z=-10+1.48*u-(i<2?i*.12:i*1.52);
        root.position.set(lane*(i<2?.65:.91+.35*sin(i*3.93+u*.45)),.05,z);
        root.rotation.y=.087*cos(.4*u+i);
        if(i<2){
          a.pose(t,{...d.pose,walk:1,stride:u*7.51+i*1.7,
            look:-lane*(.54+.37*cue.focus)+.067*drift(t),nod:d.dip-.065,
            twist:-lane*.17,leftHand:i?undefined:[.26,1.02+.37*d.explain,.32]});
        }else a.pose(t,{walk:1,stride:u*7.51+i*1.7,look:.31*sin(.61*u+i)});
      }else if(!i){
        root.position.set(p+2.47,.05,0);root.rotation.y=PI/2;
        a.pose(t,{...d.pose,walk:1,stride:(p+3.7)*5.175,lean:storm?.19:.16,grip:1,
          leftHand:[.47,.797,.16],rightHand:[-.47,.797,.16],nod:d.dip+.08+.074*sin(t),
          look:.24+.52*cue.focus+.037*drift(t)+.42*startle});
      }else if(i===1){
        const hold=storm?at(u,3.68,.97)*(1-at(u,10.83,.66)):0;
        root.position.set(p+2.45+.19*sin(.73*u),.048,-1.23+.147*hold);root.rotation.y=1.31-.23*startle;
        a.pose(t,{...d.pose,walk:1,stride:5.175*(p+1)+2.78,lean:storm?.166:.04,
          look:-.33-.39*cue.focus+.083*drift(t)-.48*startle,twist:-.18,
          nod:d.dip+(storm?.153:.043)-.15*startle,
          rightGrip:.18+.8*hold,
          rightHand:[-.32-.079*startle-.15*hold,mix(1.01+.39*d.explain+.127*startle,.798,hold),
            .23+.189*d.explain*(1-hold)],
          leftHand:storm?[.19,1.69,.32]:undefined});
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
  function conference(t,u,cue=silent){
    const [a,b,c]=delegates,turn=at(u,8.27,1.1),accord=at(u,13.34,1.03);
    const left=acting(t,cue,'a'),right=acting(t,cue,'b'),arrival=acting(t,cue,'c');
    const offer=left.explain+.7*at(u,.83,.84)*(1-at(u,3.18,.63)),answer=right.explain;
    a.root.position.set(-1.07,0,-.86);a.root.rotation.y=.74;
    b.root.position.set(1.08,0,-.86);b.root.rotation.y=-.76;
    a.pose(t,{...left.pose,nod:.076+left.dip+.27*accord,look:.51-.71*turn,
      rightHand:[-.26,1.05+.31*offer,.32],leftHand:[.25,1.154+.18*offer,.51],
      lean:.098+.11*offer,twist:.122*offer-.13*turn});
    b.pose(t,{...right.pose,nod:.093+right.dip+.18*accord,look:-.5+.74*turn,
      leftHand:[.25,.93+.42*answer,.33],rightHand:[-.178,1.132+.19*answer,.51+.04*accord],
      lean:.095+.18*accord,twist:-.144*answer+.16*turn});
    const entry=sat((u-8.27)/3.92),pace=4.58*entry;
    c.root.position.set(.17,0,5.45-pace);c.root.rotation.y=PI+.26*accord;
    const bow=at(u,11.71,.55)*(1-at(u,12.91,.56));
    const salute=at(u,11.48,.6);
    c.pose(t,{...arrival.pose,walk:at(u,8,.5)*(1-at(u,11.78,.45)),stride:pace*5.15,
      look:.14*drift(t)-.33*arrival.explain,nod:.065+.21*bow+arrival.dip,
      lean:.06+.246*bow,grip:.74,
      leftHand:[.25-.19*salute,.88+.48*salute,.21+.26*salute],
      rightHand:[-.25+.22*salute,.88+.47*salute,.18+.28*salute]});
  }
  const couriers=[person(travel,0,'sailor',false,master),person(travel,1,'sailor',false,apprentice)];
  const shaft=M.batch();
  shaft.rod(0x89633d,[-3.69,0,0],[2.01,0,0],.062,9,.041,0,true);
  shaft.rod(0xb79764,[1.29,0,0],[1.38,0,0],.059,9);
  shaft.rod(0xb79764,[1.85,0,0],[1.93,0,0],.052,9);
  shaft.box(0x976841,-3.14,0,0,1.57,.096,.46);
  const helm=shaft.mesh(travel,.905,1.479,1.851);
  const post=M.batch();
  post.box(0x774023,.904,1.19,1.75,.146,.69,.138);
  post.box(0xa68559,.904,1.353,1.86,.181,.092,.36);
  const hinge=post.mesh(travel);
  function watch(t,u,cue=silent,background=false){
    const atHelm=t>=162;
    helm.visible=hinge.visible=atHelm;
    for(const a of couriers)a.root.visible=!background;
    if(background)return;
    helm.rotation.set(0,.284+.114*sin(.93*t),.405+.029*cos(1.77*t),'YXZ');
    const end=at(t,171,.96),horizon=end*(1-at(t,174,.86));
    for(let i=0;i<2;i++){
      const a=couriers[i],d=acting(t,cue,i?'b':'a'),s=i?1:-1;
      const point=d.explain*(1-horizon)+horizon;
      const flag=!atHelm&&t<54&&i?at(u,.88,.57)*(1-at(u,4.88,.69)):0;
      const shade=!atHelm&&t<54&&!i?at(u,4.11,.48)*(1-at(u,7.17,.41)):0;
      a.root.position.set(i?2.05:3.81,deck,atHelm?(i?1.133:.851):.43);
      a.root.rotation.y=.87*s;
      const grip=x=>new T.Vector3(x,0,0).applyEuler(helm.rotation).add(helm.position)
        .sub(a.root.position).applyAxisAngle(new T.Vector3(0,1,0),-a.root.rotation.y);
      const steer=i&&atHelm;
      const hand=steer?grip(1.78):new T.Vector3(.21+.09*point,1.023+.32*point,.23+.31*point);
      if(flag)hand.lerp(new T.Vector3(.38,1.612,.573),flag);
      const indicate=steer?at(u,8.49,.54)*(1-at(u,10.88,.63)):0;
      if(indicate)hand.lerp(new T.Vector3(.469,1.428,.502),indicate);
      a.pose(t,{...d.pose,look:s*(.18+.17*cue.focus)+.068*drift(.77*t+i)+.49*horizon,
        nod:.05+d.dip+.026*drift(t)-.148*horizon-.24*flag-.17*shade,tilt:d.pose.tilt+.044*sin(t*1.87),
        twist:steer?-.04:s*.136+.05*point,
        leftHand:hand,rightHand:steer?grip(1.435):[-.24+.19*shade,mix(.84+.263*point,1.73,shade),.158+.11*point],
        grip:steer?.94:.21,leftGrip:steer?.94-.82*indicate:.21,lean:.051+.04*point});
    }
  }
  return {crew,walkers,conference,watch,actors};
}
