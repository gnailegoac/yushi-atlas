// The fictional pupils, binders and clerks are witnesses to the narrated
// events. An iron sphere, a lens, and two generations of books pass between
// their hands. No historical portrait is animated.
import {createActor} from './cast.js?v=voice1';
import {performanceAt} from './speech.js';
import {atelier} from './apprentice/atelier.js';
import {hall} from './apprentice/hall.js';
import {lagoon} from './apprentice/lagoon.js';
import {instruments} from './apprentice/instruments.js';
import {cinema} from './apprentice/lens.js';

const {PI,sin,cos}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const shift=(a,b,f=1)=>a.map((x,i)=>x+b[i]*f);
const unit=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const s=unit(x);return s*s*(3-2*s);};
const ramp=(t,a,b)=>ease((t-a)/(b-a));
const beat=(t,a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d);
const direction=(a,e)=>[sin(a)*cos(e),sin(e),cos(a)*cos(e)];
const cameraMove=(t,a,b)=>{const u=unit((t-a)/(b-a));return .48*u+.52*ease(u);};

export async function createApprentice(T,renderer){
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(39,16/9,.034,208);
  const A=await atelier(T);
  const indoor=hall(A,scene),harbour=await lagoon(A,scene);
  const props=instruments(A,scene),lens=cinema(A,renderer,scene,eye);
  const {aim}=lens;
  const actors=[],cast=(style,coat,seed,options={})=>{
    const actor=createActor(T,{style,coat,seed,...options});
    scene.add(actor.root);actors.push(actor);return actor;
  };
  const student=cast('italian',0x1b4b54,6,{sash:0x9b391a,trim:0xe1a04a,hair:0x442318});
  const reader=cast('scholar',0x934531,18,{skin:0xd99b78,hair:0x36211c});
  const clerk=cast('scholar',0x332939,41,{trim:0xb29967,hair:0x644e44,sash:0x7b211c});
  const pupils=[0x62613b,0x546b7a,0x502622,0x733217].map((coat,i)=>
    cast(i%2?'scholar':'italian',coat,26+i,{lite:true,hair:i%2?0x663e26:0x261c17}));
  student.root.name='apprentice';
  props.tube.name='telescope';
  props.pair.forEach(({item},i)=>{item.name='ball-'+i;});
  const V=A.V,local=V();
  // Choreography is authored in stage coordinates. Convert each grip into
  // the performer's local frame just before solving the two-link chain.
  const roles=new Map([[student,'a'],[reader,'b'],[clerk,'c']]);
  let speech;
  function perform(who,t,base,yaw,motion,right,left){
    const root=who.root;
    root.visible=true;root.position.set(...base);root.rotation.y=yaw;
    const s=sin(yaw),c=cos(yaw),k=root.scale.x;
    const worldToRoot=p=>{
      if(!p)return;
      const x=p[0]-base[0],z=p[2]-base[2];
      return [(x*c-z*s)/k,(p[1]-base[1])/k,(x*s+z*c)/k];
    };
    const speaking=roles.get(who)===speech.role;
    const emphasis=speaking?speech.focus*Math.sin(speech.progress*PI):0;
    const viseme=speaking?speech.voice:0;
    who.pose(t,{...motion,viseme,nod:(motion.nod??0)+emphasis*(.046*sin(t*5.1)-.025),
      rightHand:worldToRoot(right),leftHand:worldToRoot(left)});
  }
  function reveal(node,p,rx=0,ry=0,rz=0){
    node.visible=true;node.position.set(...p);node.rotation.set(rx,ry,rz,'YXZ');return node;
  }
  const hand=joint=>joint.getWorldPosition(local).toArray();
  // Register the eyepiece just ahead of the eye after the head has moved,
  // then solve both wrists again against that contact point.
  function eyeContact(actor,side,base,axis,fraction){
    const cornea=actor.head.localToWorld(V(side*.038,.121,.115));
    const point=shift(cornea.toArray(),axis,.041);
    for(let i=0;i<3;i++)base[i]=mix(base[i],point[i],fraction);
  }
  function dolly(t,from,to,start,end,look0,look1,fov,stop,roll=0){
    const u=cameraMove(t,from,to);
    aim(blend(start,end,u),blend(look0,look1,u),fov,stop,roll);
  }
  function gallery(t,trial=false){
    for(let i=0;i<4;i++){
      const d=i%2?-1:1,x=d*(trial?(.808*(1+(i>>1))):1.452+.78*(i>>1));
      const raise=!trial&&i===1?beat(t,10.5,12.06,14.44,16.212):0;
      const z=trial?-3.942:-2.641;
      const h=trial?.695:.34;
      const high=trial?1.482:.922;
      perform(pupils[i],t,[x,h,z],-d*.25,{
        seat:[0,.536,0],lean:.165+.042*sin(t*1.61+i),nod:.258+.13*sin(.82*t+i),
        look:-d*.244+.226*sin(t*.773+i),speech:raise*.734,
        leftFoot:[.116,0,.379],rightFoot:[-.127,0,.38]
      },blend([x-.154,high,z+.404],[x-.27,1.851,z+.18],raise),[x+.189,high,z+.294]);
    }
  }
  function ballAt(i,p,spin=0,rail=false){
    const {item,shadow,sphere,radius}=props.pair[i];
    reveal(item,p);sphere.rotation.z=-spin;
    shadow.visible=rail||p[1]<1.36;
    shadow.position.set(p[0],rail?p[1]-radius-.005:.907,p[2]);
    shadow.rotation.set(-PI/2,rail?props.pitch:0,0);
    shadow.material.opacity=rail?.981:.986*Math.exp(-5*Math.max(0,p[1]-.904-radius));
  }

  function question(t){
    gallery(t);
    const raise=beat(t,.57,3.74,8.11,10.23),weigh=beat(t,5.01,5.69,7.29,8.21);
    const ask=beat(t,10.46,11.66,15.13,17.76);
    const leftLift=beat(t,1.932,4.055,8.78,10.765);
    const placed=ramp(t,10.61,11.916);
    const head=beat(t,1.43,2.16,4.23,5.04)-beat(t,5.174,6.018,7.21,8.325);
    const grips=[],centres=[],bias=[],hands=[];
    for(let i=0;i<2;i++){
      const d=i?1:-1,r=props.pair[i].radius;
      const raised=i?leftLift:raise;
      const touch=i?beat(t,.617,1.918,10.693,11.937):beat(t,-.36,.575,10.316,11.381);
      const rest=[d*.232,.905+r,.103];
      const display=[d*(.269+.041*weigh),1.403+.073*weigh*sin(t*4.11)*d,.064+.035*sin(t*2.041)*weigh];
      const centre=blend(rest,display,raised);
      const palm=[d*.38*r,-r*(.312+.278*raised),-r*(.796-.198*raised)];
      centres.push(centre);bias.push(palm);grips.push(touch*.93);
      const resting=blend([d*.343,1.164+.054*i,-.117],[d*.394,1.102,-.024],placed);
      const gesture=i?[.417,1.359+.036*sin(4.23*t),-.072]:[-.166,1.199+.031*sin(t*4),.093];
      hands.push(blend(blend(resting,gesture,ask),shift(centre,palm),touch));
    }
    perform(student,t,[0,0,-.361],.025+.36*ask,{
      lean:.294-.248*raise-.109*placed,look:.469*head-.09-.594*ask,
      nod:.391-.193*raise-.333*ask+.064*sin(t*2.7),tilt:.067*head,
      twist:.082*head-.114*ask,speech:.527*ask,leftGrip:grips[1],rightGrip:grips[0]
    },hands[0],hands[1]);
    for(let i=0;i<2;i++){
      const palm=hand(i?student.leftHand:student.rightHand);
      ballAt(i,blend(centres[i],shift(palm,bias[i],-1),i?leftLift:raise),(i?-1:1)*raise*.82);
    }
    if(t<4.25){
      const u=cameraMove(t,0,4.25),s=blend(centres[0],centres[1],.478);
      const look=shift(s,[0,.045,0]);
      aim([.435-.421*u,1.326+.35*u,.979+.51*u],look,34,6,-.038+.082*u);
    }else if(t<8.34){
      dolly(t,4.25,8.34,[-.58,1.421,1.277],[.19,1.469,1.002],
        [0,1.471,-.14],[0,1.49,-.111],35.5,5.81);
    }else if(t<11.18){
      const mid=blend(centres[0],centres[1],.404);
      aim([-.739,1.713,.87],mid,29.2,5.491,-.063);
    }else if(t<14.93){
      dolly(t,11.18,14.93,[1.698,1.348,2.362],[1.114,1.506,2.081],
        [-.181,1.142,-.591],[-.103,1.282,-.415],37,3.59);
    }else{
      dolly(t,14.93,18,[-.948,1.317,1.052],[-.673,1.415,.757],
        [.026,1.347,-.249],[.068,1.392,-.195],32,7.4);
    }
  }

  function academy(t){
    gallery(t);
    if(t<24){
      const u=smoothstepTravel(t,18,23.18),stride=u*20.437;
      const z=mix(-4.831,-.514,u),x=-.156+.147*u;
      const show=beat(t,21.361,22.846,23.381,24.411);
      const folio=[x+.064,1.156+.019*cos(stride*2)+.142*show,z+.251+.206*show];
      reveal(props.volume,folio,-.262,.098,-.095);
      props.title.material=props.titles[2];
      // The title page remains turned towards its carrier in this earlier scene.
      props.volume.rotation.y+=PI;
      perform(student,t,[x,0,z],.127,{
        walk:1-ramp(t,22.605,23.228),stride,twist:.064*sin(t*2.2),
        nod:.115+.246*show,look:.558*sin((t-18)*1.081),grip:.88
      },shift(folio,[-.168,-.057,0]),shift(folio,[.134,-.089,.013]));
      if(t<21.396){
        aim([-.346,1.251,z+2.968],[.03,1.266,z],38,3.13,.017);
      }else{
        aim([1.457,1.481,z+1.011],[.016,1.326,z+.171],34,5.161);
      }
    }else if(t<32.105){
      const {mathematics,legs,compass,circle}=props;
      mathematics.visible=true;
      const u=cameraMove(t,24.46,29.222),h=beat(t,29.465,30.811,32.154,32.86);
      const a=-.185+u*PI*2;
      const r=.097+.025*h;
      const hinge=[cos(a)*r*.5,.91+Math.sqrt(.26**2-(r/2)**2)+h*.197,.149-sin(a)*r*.5];
      reveal(compass,hinge,.315*h,a,.349*h);
      legs[0].rotation.z=-Math.asin(r/.52);legs[1].rotation.z=-legs[0].rotation.z;
      circle.rotation.y=.185;circle.geometry.setDrawRange(0,6*Math.round(112*u)*8);
      perform(student,t,[-.124,0,-.321],.032,{
        lean:.395-.244*h,twist:.139+.133*sin(a),nod:.51-.26*h,look:.19+.09*cos(a),
        rightGrip:.794,leftGrip:.26
      },shift(hinge,[-.018,.012,-.013]),blend([.174,.948,.061],[.171,1.199,.064],h));
      if(t<27.877){
        aim([-.258,1.643,.211],[0,.956,.142],33,5.1,-.083);
      }else if(t<29.63){
        aim([.65,1.198,.582],[.026,1.002,.144],31,5.57);
      }else{
        const look=blend([0,1.114,.118],[-.036,1.357,-.033],h);
        aim([.341,1.342,.892],look,31.4,4.7);
      }
    }else{
      exchange(t,32.105,36,props.evidence,true);
      dolly(t,32.105,36,[.66,1.515,1.914],[-.569,1.493,1.265],
        [.201,1.331,-.141],[-.128,1.311,-.131],35,5.11);
    }
  }
  function smoothstepTravel(t,start,end){
    // A short heel-to-toe acceleration at each end and a constant stride
    // between. Distance, foot phase and the carried object use this one clock.
    const f=unit((t-start)/(end-start)),d=.122;
    return f<d?f*f/(2*d*(1-d)):f>1-d?1-(1-f)**2/(2*d*(1-d)):(f-d*.5)/(1-d);
  }

  function exchange(t,start,end,object,reverse=false,recipient=reader){
    const u=unit((t-start)/(end-start));
    const crossing=ramp(u,.06,.826);
    const m=reverse?1-crossing:crossing;
    const x=.758*(m-.5),h=1.171+.149*sin(PI*m);
    const loc=[x,h,-.017+.079*sin(PI*m)];
    const yaw=.417*(1-2*m);
    reveal(object,loc,-.267+.086*sin(PI*m),yaw,-.094+.188*m);
    const carryReach=reverse?.142:.165;
    const bookPoint=(side,v)=>{
      const q=V(carryReach*side,v,.005).applyQuaternion(object.quaternion);
      return shift(loc,q.toArray());
    };
    const graspLeft=1-ramp(m,.49,.714);
    const graspRight=ramp(m,.266,.51);
    const worry=.077*sin(t*3.85);
    perform(student,t,[-.46,0,-.419],.61,{
      lean:.109+.13*graspLeft,twist:.073,nod:.209+.15*graspLeft+worry,look:.374*(1-graspLeft),
      leftGrip:graspLeft,rightGrip:1-ramp(m,.025,.261),speech:.416*graspLeft
    },blend(bookPoint(-.83,-.134),[-.716,1.039,-.198],ramp(m,.021,.25)),
      blend([-.237,1.159,-.164],bookPoint(-1,.046),graspLeft));
    perform(recipient,t,[.463,0,-.421],-.631,{
      lean:.102+.109*graspRight,nod:.136+.243*graspRight-worry,look:-.384*(1-graspRight),
      rightGrip:graspRight,leftGrip:ramp(m,.696,.914),speech:.52*graspRight
    },blend([.174,1.097,-.083],bookPoint(1,.022),graspRight),
      blend([.734,1.053,-.156],bookPoint(.68,-.147),ramp(m,.696,.914)));
  }

  function venice(t){
    const {tube,lenses}=props;
    if(t<42.04){
      const u=ramp(t,36,39.41),inspect=beat(t,38.22,39.81,41.417,42.325);
      const hands=[];
      for(let i=0;i<2;i++){
        const d=i?1:-1;
        const p=[d*(.226-.16*u),1.31+.201*u+.078*inspect+.024*d*cos(t*3),-.019+d*(.034+.108*u)];
        reveal(lenses[i],p,.041*sin(t*2.242),.868*d*(1-u)+.15*sin(t*2.327+i),.099*d);
        hands.push(shift(p,[0,i?-.181:-.152,.001]));
      }
      perform(student,t,[0,0,-.478],.014,{
        lean:.162*inspect,tilt:.079*sin(t*1.322),look:.197*sin(3*t)*(1-u),nod:.176-.13*u,grip:.937
      },...hands);
      if(t<39.732){
        dolly(t,36,39.732,[-.762,1.443,1.254],[.282,1.46,.922],
          [0,1.357,-.218],[0,1.508,-.178],30.5,5.651);
      }else aim([1.043,1.592,.274],[0,1.502,-.117],25.27,5.21);
    }else if(t<50.2){
      const pass=ramp(t,42.56,45.302),hoist=ramp(t,45.348,47.692),adjust=sin(t*2.441)*.013;
      const base=blend(blend([-.786,1.213,-.037],[.017,1.321,.041],pass),[.39,1.572,-.224],hoist);
      const a=1.306*(1-hoist)+adjust,e=.071-.22*hoist;
      const axis=direction(a,e),at=u=>shift(base,axis,u);
      reveal(tube,base,-e,a);
      const take=ramp(t,42.563,43.865),release=ramp(t,43.765,45.024);
      perform(student,t,[-.481,0,-.447],.328,{
        look:.707*(1-hoist),nod:.246-.19*hoist,lean:.157-.068*hoist,grip:.964-.701*release,
        speech:.52*(1-hoist),twist:.214*pass
      },blend(at(.131),[-.693,1.032,-.305],ramp(t,42.86,44.024)),
        blend(at(.471),[-.141,1.204,-.056],release));
      const hold=()=>perform(reader,t,[.43,0,-.483],-.373*(1-hoist),{
        look:-.306*(1-hoist),nod:.195-.115*hoist,lean:.124+.121*hoist,grip:.947*take
      },blend([.224,1.021,-.102],at(mix(.801,.115,pass)),take),
        blend([.729,1.113,-.087],at(mix(.536,.385,hoist)),ramp(t,43.831,45.139)));
      hold();
      if(hoist>.27){
        eyeContact(reader,-1,base,axis,ramp(hoist,.27,1));
        tube.position.set(...base);hold();
      }
      if(t<45.366){
        dolly(t,42.04,45.366,[-.846,1.382,2.014],[.17,1.528,1.792],
          [0,1.306,-.161],[.185,1.321,-.112],34.35,3.181);
      }else if(t<47.945){
        dolly(t,45.366,47.945,[1.244,1.473,.751],[1.529,1.553,.117],
          [.307,1.384,-.044],[.397,1.492,-.01],32.79,6.06);
      }else{
        const u=cameraMove(t,47.945,50.2);
        aim(blend([.893,1.799,-1.404],[.736,1.717,-.798],u),[.465,1.32,.472],38.68,4.162);
      }
    }else{
      const u=cameraMove(t,50.2,54);
      aim([.429,1.62,.36],[(t-51.6)*.593,-1.186,22.98],mix(19.8,17.68,u),2.031,.018*sin(t*3.08));
    }
  }

  function rooftop(t){
    const u=smoothstepTravel(t,54,59.974),move=1-ramp(t,59.145,60.375);
    const carryZ=-3.387+2.843*u,x=.018+.087*sin(u*3.637)*move;
    const raise=ramp(t,60.895,65.591),lean=beat(t,63.51,65.828,71.891,72.511);
    const nod=.018*sin(t*2.171);
    const a=mix(1.372,.213,raise)+nod*raise*.548;
    const e=mix(.199,.266,raise)-.041*move*sin(u*17);
    const axis=direction(a,e);
    const base=blend([x-.39,1.096+.019*cos(u*31),carryZ+.169],
      [x+.068,1.638+.012*sin(t*2.337),carryZ+.239],raise);
    const at=d=>shift(base,axis,d);
    reveal(props.tube,base,-e,a);
    if(t<69.84){
      const observe=()=>perform(student,t,[x,0,carryZ],.137*raise,{
        walk:move,stride:u*15.218,lean:.146*lean,twist:.055*sin(u*6.6),grip:.93,
        look:mix(-.464*cos(t*1.078),.087,raise),nod:mix(-.243+.061*sin(t*2.562),-.18,raise)
      },at(mix(.176,.114,raise)),at(mix(.57,.39,raise)));
      observe();
      if(raise>.33){
        eyeContact(student,1,base,axis,ramp(raise,.33,1));
        props.tube.position.set(...base);observe();
      }
      if(t<58.813){
        const f=cameraMove(t,54,58.813);
        aim([mix(-1.85,-1.146,f),1.338+.735*f,carryZ-2.624],[.131,1.46,carryZ+.319],44.182,1.59,-.029+.041*f);
      }else if(t<62.346){
        dolly(t,58.813,62.346,[1.751,1.046,1.142],[1.015,1.381,1.291],
          [0,1.358,-.369],[.011,1.378,-.318],31.566,4.41);
      }else if(t<66.427){
        dolly(t,62.346,66.427,[1.53,1.84,-.861],[1.311,1.805,-.279],
          [.027,1.385,-.148],[.126,1.645,.006],31.17,5.21);
      }else{
        const f=cameraMove(t,66.427,69.84);
        const focus=shift(at(.881),[.015,.123,0]);
        aim(blend([.673,1.796,-1.429],[.345,1.764,-.895],f),focus,36-7*f,3.239,-.027,at(.693));
      }
    }else{
      props.tube.visible=false;
      const f=cameraMove(t,69.84,72);
      aim(base,[18,24.896,83],mix(18,10.3,f),1);
    }
  }

  function notebook(t){
    const {diary,quill,trace,turn,volume,title,titles}=props;
    if(t<133.41){
      const leaf=ramp(t,126.19,128.224),writing=cameraMove(t,128.419,132.156);
      const theta=PI*leaf-.401*sin(PI*leaf);
      const turnPoint=[-.252*cos(theta),.964+.239*sin(theta),.079];
      const nib=[-.048-.236*writing,.946+.004*sin(writing*118),.01+.006*sin(writing*90)];
      const lift=.157*(1-ramp(t,126.45,128.391))+.221*ramp(t,132.155,133.265);
      diary.visible=true;turn(leaf);
      trace.children.forEach((line,i)=>line.visible=i<Math.floor(33*writing));
      reveal(quill,shift(nib,[0,lift,0]),-.407,.086,-.368+.062*cos(102*writing));
      const contact=V(0,.061,.004).applyQuaternion(quill.quaternion).add(quill.position).toArray();
      perform(student,t,[0,0,-.338],-.128,{
        lean:.46-.126*lift,nod:.615,look:.087-.133*writing,twist:-.141*writing,
        rightGrip:.975,leftGrip:.615*(1-ramp(t,128,128.596))
      },contact,blend(turnPoint,[.262,.974,.094],ramp(t,128.063,128.91)));
      if(t<128.588){
        dolly(t,126,128.588,[-.517,1.531,.799],[-.193,1.533,.566],
          [-.044,1.042,.116],[.012,.998,.116],35.443,4.641);
      }else if(t<131.49){
        aim([-.272,1.611,.275],[-.149,.943,.137],34,4.47,2.961);
      }else{
        aim([-.537,1.107,.456],shift(nib,[0,.049,0]),29.13,7.026);
      }
    }else{
      title.material=titles[0];exchange(t,133.41,138,volume);
      if(t<135.974){
        const center=volume.position.toArray();
        aim(shift(center,[.211, .174,.834]),center,34.472,5.278);
      }else{
        dolly(t,135.974,138,[-.673,1.617,1.85],[.683,1.387,1.48],
          [-.072,1.391,-.212],[.237,1.352,-.156],36,4.417);
      }
    }
  }
  function argument(t){
    const {volume,title,titles,evidence}=props;
    if(t<169.632){
      const rebuke=beat(t,162.589,164.13,166.68,168.285);
      const lower=ramp(t,165.221,168.318);
      const p=[-.385,1.269-.166*lower,-.058+.046*sin(t*1.965)];
      reveal(evidence,p,-.234,.311,.046);
      perform(student,t,[-.487,0,-.442],.464,{
        nod:.159+.469*lower,look:.536-.612*lower,lean:.04+.234*lower,
        twist:-.047-.11*lower,grip:.803
      },shift(p,[-.149,-.058,.055]),shift(p,[.139,-.069,-.019]));
      const command=blend([.312,1.062,-.036],[.008,1.527+.081*sin(t*4.76),-.195],rebuke);
      perform(clerk,t,[.443,0,-.341],-.918,{
        lean:.091+.145*rebuke,nod:.161+.074*cos(t*4.844),look:-.394-.12*rebuke,
        twist:-.111*rebuke,speech:rebuke,rightGrip:.13,leftGrip:.48
      },command,[.523,1.118,-.036]);
      if(t<166.372){
        dolly(t,162,166.372,[-1.29,1.218,.686],[-.831,1.361,1.262],
          [.016,1.321,-.188],[.142,1.373,-.189],35.742,4.262);
      }else{
        dolly(t,166.372,169.632,[.569,1.293,.561],[.258,1.35,.583],
          [-.367,1.391,-.277],[-.391,1.337,-.183],34.02,7.12);
      }
    }else if(t<175.493){
      title.material=titles[1];exchange(t,169.632,175.493,volume);
      if(t<172.861){
        const c=volume.position.toArray();
        aim(shift(c,[.234,.131,.881]),c,34,6.671);
      }else{
        dolly(t,172.861,175.493,[.12,1.193,1.458],[-.631,1.266,1.598],
          [.12,1.311,-.144],[.231,1.318,-.169],36,4.623);
      }
    }else{
      const argue=beat(t,175.68,176.935,178.368,179.73);
      const point=.5+.5*sin(3.091*t);
      const c=[.395,1.183+.011*sin(t*1.8),-.014];
      reveal(volume,c,-.361,-.334,.094);title.material=titles[1];
      perform(reader,t,[.489,0,-.441],-.5,{
        nod:.283-.181*argue,look:-.275-.491*argue,speech:.826*(1-argue),
        tilt:.026*cos(t*2.28),grip:.936
      },shift(c,[-.144,-.067,-.043]),shift(c,[.124,-.087,.041]));
      perform(student,t,[-.536,0,-.336],.823,{
        nod:.153+.104*cos(t*4.778),look:.482,lean:.046+.119*argue,
        twist:.161*argue,speech:.92*argue,grip:.196
      },[-.507,1.221+.144*argue,.045],[-.051,1.204+.305*argue+.054*point,-.191-.027*point]);
      dolly(t,175.493,180,[.613,1.371,1.986],[-.483,1.542,1.764],
        [.016,1.326,-.14],[-.036,1.396,-.195],36.712,3.871);
    }
  }
  function hearing(t){
    gallery(t,true);
    const {volume,title,titles,stamp,seal}=props;
    title.material=titles[1];
    if(t<184.786){
      exchange(t,180,184.786,volume,false,clerk);
      if(t<182.769){
        dolly(t,180,182.769,[1.751,1.036,4.026],[1.124,1.303,3.572],
          [.032,1.695,-1.41],[.016,1.543,-1.032],42.318,1.456);
      }else{
        dolly(t,182.769,184.786,[-.291,1.088,1.117],[.347,1.145,1.166],
          [.028,1.229,-.046],[.241,1.284,-.064],32.931,5.193);
      }
      return;
    }
    const flatten=ramp(t,184.786,186.625);
    const book=blend([.379,1.171,-.023],[.177,.939,.116],flatten);
    reveal(volume,book,mix(-.279,-PI/2,flatten),mix(-.417,.173,flatten),.091*(1-flatten));
    const release=ramp(t,186.539,187.151);
    const departure=ramp(t,191.211,193.629),step=smoothstepTravel(t,193.547,198.193);
    const lower=beat(t,187.915,190.373,192.433,194.281);
    const lift=ramp(t,187.19,188.519);
    const press=ramp(t,188.862,189.115)-ramp(t,189.432,190.312);
    const setDown=ramp(t,190.34,191.534);
    const hammer=blend(blend([.484,.907,.066],[.181,1.286-.303*press,.114],lift),[.564,.907,.059],setDown);
    reveal(stamp,hammer);
    if(t>=189.103)reveal(seal,[.18,.974,.116]);
    const order=beat(t,191.711,192.759,195.525,196.711);
    const rightGrip=blend(shift(book,[-.161,-.038,-.041]),shift(hammer,[-.009,.094,-.019]),release);
    const leftGrip=blend(shift(book,[.134,-.054,.034]),[.394,1.006,.099],release);
    perform(clerk,t,[.409,0,-.332],-.348,{
      lean:.185+.244*flatten-.175*order,nod:.361-.315*order,
      look:-.137-.651*order,twist:.154*lift-.325*order,speech:.754*order,
      rightGrip:.871-.592*order,leftGrip:.816-.547*release
    },blend(rightGrip,[.07,1.417,-.084],order),leftGrip);
    perform(student,t,[-.424-1.243*step,0,-.397-2.246*step],.671-3.201*departure,{
      lean:.132+.31*lower,nod:.118+.437*lower,look:.723*(1-lower)*(1-departure),
      twist:.12*lower,walk:ramp(step,0,.166),stride:step*14.135,grip:.52
    },step>0?undefined:[-.552,1.054+.045*lower,-.128],step>0?undefined:[-.359,1.029,-.087]);
    if(t<187.498){
      aim([.106,1.539,1.19],shift(book,[0,.045,0]),32,5.723);
    }else if(t<190.601){
      aim([-.312,1.383,.734],[.189,1.091+.12*(1-press),.12],33.437,5.578);
    }else if(t<193.894){
      dolly(t,190.601,193.894,[-1.252,1.447,.776],[-.683,1.311,.794],
        [-.336,1.351,-.148],[-.455,1.361,-.315],33.755,6.682);
    }else{
      aim([1.078+.111*step,1.647+.342*step,2.163],[-.217-1.351*step,1.324,-.46-2.009*step],32.575,4.293);
    }
  }
  function inclinedPlane(t){
    const {rails,pitch,pair,volume,title,titles}=props;
    rails.visible=true;
    title.material=titles[2];
    reveal(volume,[.631,.945,.531],-PI/2,-.104);
    // A solid sphere rolling without slipping has acceleration 5g sin(a)/7.
    // The 2.4x slow-motion view uses one release instant for both rails.
    const tau=Math.max(0,(t-201.19)/2.4);
    const distance=Math.min(.942,5/14*9.80665*sin(pitch)*tau*tau);
    const centres=[];
    for(let i=0;i<2;i++){
      const r=pair[i].radius,s=-.467+distance;
      const point=[s*cos(pitch)+(r+.009)*sin(pitch),1.076-s*sin(pitch)+(r+.009)*cos(pitch),i?.249:.05];
      centres.push(point);ballAt(i,point,distance/r,true);
    }
    const open=ramp(t,201.046,201.71),follow=distance/.942;
    const release=blend([-.365,1.329,.163],[-.333,1.574,.026],open);
    const right=blend(release,[-.482,1.227,-.106],ramp(t,202,204));
    reveal(props.gate,right);
    perform(student,t,[-.205+.271*follow,0,-.338],.163*follow,{
      nod:.393+.04*sin(t*3),look:-.508+1.064*follow,lean:.331+.071*follow,
      twist:-.146+.412*follow,rightGrip:.914,leftGrip:.27
    },right,[.224+.146*follow,1.069,-.084]);
    if(t<201.833){
      dolly(t,198,201.833,[-.977,1.599,.823],[-.679,1.389,.798],
        [-.322,1.197,.064],[-.394,1.215,.122],29.12,6.149);
    }else if(t<204.595){
      const mid=blend(centres[0],centres[1],.501);
      aim(shift(mid,[.433,.34,.532]),mid,28.21,4.971,-.053);
    }else{
      dolly(t,204.595,208,[.899,1.843,.918],[.678,1.663,.812],
        [.501,1.032,.247],[.626,.995,.476],36.61,3.55);
    }
  }
  let closed=false;
  function draw(time,light=false){
    if(closed)return;
    const t=Number(time);
    speech=performanceAt('galileo',t);
    for(const actor of actors)actor.root.visible=false;
    props.reset();
    harbour.root.visible=t>=36&&t<72;
    indoor.root.visible=!harbour.root.visible;
    indoor.dress(t<18?0:t<36?1:t>=180&&t<198?3:2);
    if(t<18)question(t);
    else if(t<36)academy(t);
    else if(t<54)venice(t);
    else if(t<72)rooftop(t);
    else if(t<138)notebook(t);
    else if(t<180)argument(t);
    else if(t<198)hearing(t);
    else inclinedPlane(t);
    if(harbour.root.visible)harbour.pose(t,eye);
    lens.render(t,light);
  }
  function dispose(){
    if(closed)return;
    closed=true;
    for(const actor of actors)actor.dispose();
    scene.traverse(obj=>{if(obj.isInstancedMesh)obj.dispose();});
    lens.dispose();harbour.dispose();A.dispose();scene.clear();
  }
  return {draw,dispose};
}
