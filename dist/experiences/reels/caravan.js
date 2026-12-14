import {range} from './caravan/range.js';
import {company} from './caravan/company.js';
import {places} from './caravan/places.js';
import {bundle,atmosphere,livestock} from './caravan/effects.js';

// The eleven sequences follow the recorded narration in stories.js.
// Actors are unnamed members of the parties, never portraits of the people
// in the historical account. Every distance, pose and cut uses audio time.
export async function createCaravan(T,renderer){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,16/9,.04,435);
  const land=await range(T,scene,camera,renderer);
  const cast=company(T,scene),sets=places(T,scene),silk=bundle(T,scene);
  const air=atmosphere(T,scene),herd=livestock(T,scene);
  const {sin,cos,PI,abs,max,min}=Math;
  const V=(...p)=>new T.Vector3(...p),target=V(),{walk}=cast;
  const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
  const mix=(a,b,t)=>a+(b-a)*t;
  let t=0,look;
  function lens(fov,x,y,z,tx,ty,tz){
    target.set(tx,ty,tz);
    camera.position.set(x,y,z);camera.lookAt(target);camera.fov=fov;
    camera.updateProjectionMatrix();
  }
  function ride(i,x,z,yaw,v,d,opts){
    cast.ride(i,t,x,z,yaw,v,d,opts);
    if(i<5)air.trail(t,x,z,yaw,v,i);
  }
  function file(count,z,v,d,opts={}){
    for(let i=0;i<count;i++){
      const rank=i===0?0:Math.floor((i+1)/2);
      const x=i===0?0:(i%2?-1:1)*(1.164+.136*sin(.91*t+i));
      const lag=i===0?0:rank*3.721+(i%2?-.947:.64);
      ride(i,x,z+lag,0,v,d,{pack:i>=(opts.mounted??4),staff:i===1,look:i===0?opts.look:undefined});
    }
  }
  function frontier(){
    const u=max(0,min(1,(t-11.2)/3.6));
    const v=7.57*(1-u),d=7.57*(min(t,11.2)+3.6*(u-.5*u*u)),z=61-d;
    const pull=ease(11.68,13.168,t)*(1-ease(14.1,15.53,t));
    for(let i=0;i<6;i++){
      const x=i>0?(i%2?-1.611:1.18):0;
      const lag=i===0?0:Math.floor((i+1)/2)*3.872+(i%2?-.74:.82);
      ride(i,x,z+lag,0,v,d,{cycle:d/3.84,pack:i>2,pull,staff:i===1,look:i===0?.24*sin(t*1.6)-.64*ease(14.5,16.85,t):undefined});
    }
    if(t<5.78){
      const a=.307+t*.079,r=4.613+.458*sin(t*.744);
      lens(41.7,r*cos(a),.944+.231*sin(t*.94),z-r*sin(a),0,1.353,z-.289);
    }else if(t<9.19){
      const u=t-5.78;
      lens(34,1.363-u*.583,1.737-.147*u,z-5.774+u*.536,0,1.589+.067*u,z-.17);
    }else if(t<13.23){
      const u=ease(8.83,13.51,t);
      lens(44,-7.25-u*4.67,2.712+5.15*u,z+10.34+.879*u,0,1.354,z+1.57);
    }else{
      const a=(t-13.23)*.3;
      lens(31,2.38*cos(a),1.942+.18*sin(a),z-1.85-1.09*sin(a),0,2.023,z-.444);
    }
  }
  function gate(u,returning=false){
    const second=t>=126&&t<144,firstHome=t>=96&&t<108;
    look={sky:firstHome?3:second?0:returning?3:0,set:'gate',stone:.76};
    const speed=firstHome?1.39:second?2.94:returning?1.75:2.322;
    const d=u*speed,z=(firstHome?12.061:7.974)-d;
    file(firstHome?2:second?10:8,z,speed,d,{mounted:returning?6:5,look:.473*sin(.936*u)});
    if(!firstHome)for(const i of [8,9]){
      if(second)break;
      const s=i===8?-1:1;
      walk(i,t,s*2.427,-3.387,-s*1.423,{look:.56*sin(1.26*u),lean:.186*ease(3,5,u)*(1-ease(5,8,u)),rightHand:[-.135,1.141,.314]});
    }
    if(firstHome){
      if(u<5.64)lens(44,-3.224+u*.43,1.647+.516*u,z+6.463,0,2.474,2.21);
      else lens(33,-1.884-.092*(u-5.64),1.412,z-4.613,0,1.477,z+.531);
    }else if(u<4.46){
      lens(45,2.434-u*.563,3.021-u*.36,-14.114+.138*u,0,4.49-u*.36,-.138);
    }else if(u<8.473){
      const k=u-4.46;
      lens(39,2.221+.461*k,1.767-.151*k,z-4.771+.388*k,0,1.674,z+.531);
    }else{
      const k=u-8.473;
      lens(41,-3.141-.421*k,2.98+.577*k,z-6.651,0,1.969,z+4.236);
    }
  }
  function departure(u){
    if(u<11.267)return gate(u);
    look={sky:1};
    const q=u-11.267,v=4.713,d=q*v,z=16.14-d;
    file(5,z,v,d,{mounted:3});
    // Two riders close the gap at the end of the track.
    for(let i=0;i<2;i++){
      const s=i===0?1:-1;
      ride(6+i,s*(5.89-q*.611),-27.145+q*1.843,s*2.817,1.94,q*1.94);
    }
    if(q<3.693)lens(40,4.871,.934+.317*q,z-3.994,0,1.281,z-.713);
    else lens(39,-3.128,3.263+q*.128,z+4.61,0,1.834,z-7.372);
  }
  function captivity(u){
    look={sky:2,set:'camp',bare:true};
    if(u<12.58){
      const step=min(u,3.413),turn=ease(2.94,4.8,u),farewell=ease(9.54,12.31,u);
      const z=-1.26+.733*step;
      walk(0,t,-.716,z,turn*1.16-farewell*2.756,{walk:1-ease(2.86,3.414,u),stride:u*4.537,
        look:.36*sin(1.664*u),nod:.357*turn-.403*farewell,lean:.154*turn-.146*farewell,
        leftHand:[.265,1.178+.131*sin(t*3.68),.426],rightHand:[-.322,.891,.316],rightGrip:1,staff:true});
      walk(2,t,.716,-.514,-.681,{lean:.117+.09*sin(u),look:.318*sin(t),speech:ease(2,4,u),
        leftHand:[.127,1.137,.36],rightHand:[-.212,1.23,.38]});
      walk(3,t,-.031,.439+ease(2.54,6.71,u)*.39,-1.306,{size:.641,nod:-.188,look:.244*sin(t*1.726),
        leftHand:[.241,1.132+.19*sin(t*2.822),.34],rightHand:[-.126,1.36,.424]});
      ride(5,3.861,.37,.973,0,0,{pack:true});ride(6,-4.53,-1.983,-2.08,0,0,{pack:true});
      if(u<4.221)lens(45,5.24-1.004*u,2.352-.138*u,6.581-.458*u,-.223,1.124,.063);
      else if(u<8.303){
        const a=u-4.221;
        lens(34,-1.072+.623*a,1.181+.137*a,3.561-.272*a,-.042,1.085,.723);
      }else{
        const a=u-8.303;
        lens(29,1.256-.4*a,1.392+.093*a,2.994+.072*a,-.707,1.343+.067*a,.998);
      }
    }else{
      const q=u-12.58,v=7.72,d=q*v,z=3.432+d;look.escape=true;
      ride(0,-.688,z,PI,v,d,{look:.967*(1-ease(0,1.94,q))});
      ride(1,1.942,z+1.954,PI,v,d,{staff:true});
      if(q<2.714)lens(43,-3.614,1.35,z+4.525,0,1.338,z+.167);
      else lens(44,-2.131-q*.48,2.197+.37*q,z-6.667,0,1.614,z+1.498);
    }
  }
  function council(u,wusun=false){
    look={sky:wusun?3:0,set:wusun?'camp':'council',river:!wusun};
    const shift=wusun?2.864:0,ask=ease(.42,1.75,u)*(1-ease(4.11,6.54,u)),refuse=ease(2.831,4.927,u)*(1-ease(7.114,9.56,u));
    const shake=sin(5.211*u)*.348*refuse,leave=ease(7.93,10.33,u);
    walk(0,t,-1.184,.232+shift,1.419-leave*1.734,{
      lean:.134+.168*ask,look:-.216+.23*sin(1.88*u),nod:.137*refuse,speech:ask,
      rightHand:[-.253,1.033+.164*ask,.325+.223*ask],leftHand:[.147,1.014+.123*ask,.302+.3*ask]});
    walk(1,t,-2.538,-1.017+shift,1.093,{staff:true,rightGrip:1,rightHand:[-.364,.932,.319],look:.271*sin(u)});
    walk(2,t,1.067,.241+shift,-1.31+leave*.81,{
      rightHand:[-.239,.907+.339*refuse,.179+.39*refuse],leftHand:[.316+.223*refuse,1.109+.222*refuse,.23],
      look:shake+.71*leave,nod:-.145*refuse,tilt:.087*sin(u),speech:refuse});
    walk(3,t,2.871,-.495+shift,-1.143,{rightHand:[-.341,.97,.337],look:.424*sin(2.04*u),nod:.19*refuse});
    if(u<3.44)lens(38,-.457+.25*u,1.478+.223*u,5.189-.346*u+shift,0,1.196,.18+shift);
    else if(u<7.9){
      const a=u-3.44;
      lens(29,-1.487+.347*a,1.5+.079*sin(a),1.136+.071*a+shift,.853,1.379+.034*a,.157+shift);
    }else{
      const a=u-7.9;
      lens(32,1.391-.433*a,1.573,1.981+.368*a+shift,-.833,1.246,.252+shift);
    }
  }
  function valley(u){
    if(u>=6.14)return council(u-6.14);
    look={sky:0,river:true};
    const d=u*4.63,z=18.613-d;
    file(3,z,4.63,d,{mounted:2});
    if(u<3.816)lens(45,-8.017+u*1.343,7.748-.934*u,z+8.611,4.461,1.06,z-3.65);
    else lens(36,-3.278,1.23+.369*(u-3.816),z-3.97,0,1.529,z-.133);
  }
  function market(u){
    look={sky:0,set:'market',stone:.443};
    const arrive=ease(0,3.51,u),z=.13+2.61*(1-arrive);
    const accept=ease(5.52,9.689,u),extend=ease(2.931,5.84,u),show=ease(9.693,11.49,u)*(1-ease(13.92,16.79,u));
    const silkX=.187-.389*accept,silkY=1.053+.195*extend+.167*show+.023*sin(3.411*u);
    const point=ease(10.61,12.62,u)*(1-ease(15,17,u));
    const yaw=mix(PI,PI*.516,arrive),grasp=ease(3.178,5.493,u),release=ease(7.529,9.757,u);
    const roll=silk.show(t,silkX,silkY,.307,-.103+.206*accept,.187+.351*extend+.241*show,.103*sin(.991*u));
    // Solve the grips in the moving spool's coordinates. Both actors keep
    // hold during the transfer, then the merchant lets go to point west.
    function grip(offset,x,z,yaw,weight,rest){
      const hand=roll.localToWorld(V(...offset)).sub(V(x,0,z)).applyAxisAngle(V(0,1,0),-yaw);
      return V(...rest).lerp(hand,weight);
    }
    const take=(offset,rest,weight=grasp)=>grip(offset,-.796,z,yaw,weight,rest);
    const give=(offset,rest,weight=1-release)=>grip(offset,.791,.076,-1.437,weight,rest);
    const steady=ease(5.71,8.39,u),free=ease(6.13,7.195,u);
    walk(0,t,-.796,z,yaw,{walk:1-ease(2.09,3.622,u),stride:5.674*u,
      look:.349*point+.138*sin(1.572*u),lean:.087+.14*grasp-.083*show,nod:.259+.158*show-.231*point,speech:show,
      rightHand:take([-.421,0,0],[-.147,.827,.137]),rightGrip:grasp,
      leftHand:take([-.046,-.049,-.08],[.153,.919+grasp*.258,.224+.267*grasp],steady),leftGrip:steady});
    walk(2,t,.791,.076,-1.437,{lean:.12+.086*sin(1.616*u),look:-.477*point,nod:.18-.174*point,speech:point,
      leftHand:give([.421,0,0],[.117+.233*point,silkY-.126,.238]),leftGrip:1-release,
      rightHand:give([.073,-.049,-.08],[-.152-.13*point,silkY+.117*point,.419+.187*point],1-free),rightGrip:1-free});
    walk(3,t,2.222,-2.061,-1.076,{look:.48*sin(u*.94),leftHand:[.172,1.221,.318]});
    walk(7,t,-2.172,-2.71,.818,{look:.513*cos(u),nod:.2+.173*sin(u)});
    if(u<4.392)lens(43,-3.054+u*.531,2.34-.137*u,5.732-.563*u,-.018,1.246,z*.279);
    else if(u<7.061)lens(33,1.794-.264*(u-4.392),1.449,1.727,-.499,1.344,.183);
    else if(u<10.43){
      const k=u-7.061;
      lens(29,-.702+.292*k,1.212+.077*k,1.939-.073*k,silkX,silkY-.211,.273);
    }else if(u<14.187){
      const k=u-10.43;
      lens(32,-1.679+.251*k,1.742,1.429+.178*k,.629,1.425,.026);
    }else lens(31,1.542-.233*(u-14.187),1.408+.067*(u-14.187),1.688,-.653,1.462,.078);
  }
  function home(u){
    if(u>=6.083)return gate(u-6.083,true);
    look={sky:0,snow:true};
    const d=5.39*u,z=14.364-d;
    file(2,z,5.39,d,{mounted:2,look:-.48*sin(u)});
    if(u<3.427)lens(38,3.792,.761+.191*u,z-4.021,0,1.411,z-.172);
    else lens(43,-7.733+(u-3.427)*1.054,5.475-(u-3.427)*.721,z+6.911,0,1.461,z-1.135);
  }

  function court(u,reception=false){
    look={sky:0,set:'hall',stone:1,bare:true};
    if(reception){
      const approach=ease(0,3.133,u),bow=ease(2.464,3.911,u)*(1-ease(4.27,5.89,u));
      for(let i=0;i<4;i++){
        const s=i%2?1:-1;
        walk(i,t,s*(2.017-.632*approach),.773-Math.floor(i/2)*1.561,s*-1.531,{
          y:.097,stride:u*4.78,walk:1-approach,nod:.227*bow,lean:.451*bow,look:.105*sin(t*2.783+i),
          leftHand:[.084,1.263-.314*bow,.493],rightHand:[-.051,1.263-.312*bow,.526]});
      }
      if(u<3.1)lens(41,.279+.338*u,1.69+.24*u,6.343-.447*u,0,1.25,.32);
      else lens(36,1.057-.571*(u-3.1),1.18,4.228,0,1.223,.357);
      return;
    }
    const approach=ease(.32,3.921,u),z=4.68-4.27*approach;
    const kneel=ease(4.14,5.793,u),bow=ease(4.89,6.335,u)*(1-ease(6.597,8.46,u));
    const offer=ease(8.12,11.59,u)*(1-ease(14.451,17.13,u));
    const y=1.213-.35*kneel-.279*bow+.206*offer;
    const seat=[0,.933-.421*kneel,0],foot=-.389*kneel;
    walk(0,t,0,z,PI,{walk:1-ease(2.41,3.911,u),stride:u*6.25,y:.095,seat,
      leftFoot:kneel?[.154,0,foot]:undefined,rightFoot:kneel?[-.154,0,foot]:undefined,
      lean:.173+.635*bow,nod:.1+.334*bow-.188*offer,speech:ease(6.19,7.91,u),
      leftHand:[.291,y,.483+.087*offer],rightHand:[-.291,y,.483+.087*offer],grip:.96});
    silk.show(t,0,.104+y,z-.524-.099*offer,PI,.243+.336*offer);
    for(const i of [5,6,4,7]){
      const s=i%2?1:-1,k=i<6?1:0;
      walk(i,t,s*2.831,-1.763-1.861*k,-1.123*s,{
        y:.09,nod:.092+.113*sin(t*1.571+i),lean:.168+.083*offer,look:.3*sin(t*.663+i),
        rightHand:[-.032,1.184,.42],leftHand:[.064,1.23,.391]});
    }
    if(u<4.27)lens(43,2.144-.422*u,2.368-.242*u,z+4.48,0,1.572,-1.097);
    else if(u<8.328){
      const a=u-4.27;
      lens(37,3.427-.27*a,1.236-.059*a,z-1.198,0,.941,.132);
    }else if(u<12.612){
      const a=u-8.328;
      lens(33,1.426-.126*a,1.137+.14*a,-2.711,0,1.043,-.013);
    }else{
      const a=u-12.612;
      lens(37,-1.771-.321*a,1.477+.234*a,z+2.077+.427*a,0,1.352,-2.074);
    }
  }
  function expedition(u){
    if(u<7.376)return gate(u);
    look={sky:1,sand:true};
    const a=u-7.376,d=1.636*a,z=8.722-d;
    file(8,z,1.636,d,{mounted:3});
    herd.show(t,z+16.563);
    if(a<3.421)lens(39,4.26,1.22+.32*a,z+18.167,0,.998,z+20.672);
    else if(a<7.271)lens(42,5.237+.417*(a-3.421),1.234+.623*(a-3.421),z+16.24,0,1.238,z+9.27);
    else lens(46,-11.536,6.211+1.177*(a-7.271),z-4.377,0,1.368,z+8.311);
  }
  function dispersal(u){
    if(u<8.46)return council(u,true);
    look={sky:0,open:true};
    const a=u-8.46,d=a*4.514;
    // Three pairs part company. Their horses turn before their paths
    // separate. The integral of the changing heading drives the feet.
    for(let i=0;i<6;i++){
      const lane=(i%3)-1,q=.591*lane,behind=i>=3?4.06:0;
      const bend=min(1,a/2.73),heading=bend*q;
      const arc=q?4.514*2.73/q:0,straight=max(0,a-2.73)*4.514;
      const x=-lane*1.369-(q?arc*(1-cos(heading))+straight*sin(heading):0);
      const z=6+behind-(q?arc*sin(heading)+straight*cos(heading):d);
      ride(i,x,z,heading,4.514,d,{staff:i===1});
    }
    if(a<3.316)lens(39,1.24+1.464*a,1.637+.48*a,-.979-d,0,1.267,6.618-d);
    else lens(48,1.376+1.293*(a-3.316),7.216+1.273*(a-3.316),23.644-d*.63,0,1.664,5.717-d*.829);
  }
  function crossing(u){
    look={sky:1,sand:true};
    const v=2.763,d=u*v;
    for(let i=0;i<10;i++){
      const second=i>=5,k=i%5,sign=second?-1:1;
      const x=sign*(1.432+.191*sin(i+u));
      const z=sign*(15.927-d+3.869*k);
      ride(i,x,z,second?PI:0,v,d,{pack:k===2||k===4,staff:i===1,look:sign*.74*ease(2.6,5.17,u)*(1-ease(7.87,9.328,u))});
    }
    const y=1.275+.073*cos(d*3.451);
    if(u>3.772&&u<10.138)silk.show(t,1.887+.191*sin(u),y,15.927-d+7.738,PI*.5,.387);
    if(u<5.07)lens(42,7.453-u*.663,2.732-u*.221,8.37-d,0,1.571,13.61-d);
    else if(u<9.65){
      const a=u-5.07;
      lens(37,5.754-.203*a,.966+.242*a,23.665-d-.39*a,1.274,1.373,23.665-d);
    }else{
      const a=u-9.65;
      lens(43+a*.72,10.664+3.367*a,2.13+1.189*a,7.418+a*1.24,0,1.769+a*.218,0);
    }
  }
  const scenes=[frontier,departure,captivity,valley,market,home,court,expedition,dispersal,
    u=>u<11.28?gate(u,true):court(u-11.28,true),crossing];
  function draw(seconds){
    t=max(0,min(198,seconds));
    const chapter=min(10,Math.floor(t/18));
    look={sky:0};cast.begin();air.begin();silk.hide();herd.hide();
    scenes[chapter](t-18*chapter);
    sets.show(t,look.set);air.show(t,look,target);land.draw(t,look,target);
    renderer.render(scene,camera);
  }
  function dispose(){
    land.dispose();cast.dispose();herd.dispose();
    const dead=new Set();
    scene.traverse(o=>{
      if(o.geometry)dead.add(o.geometry);
      if(o.material)dead.add(o.material);
    });
    dead.forEach(o=>o.dispose());
  }
  return {draw,dispose};
}
