// The river, 208–209. The people aboard and on the road are fictional.
// All scene transforms, weather and lenses are functions of soundtrack time.
import {workshop,mix,sat,sin,cos,PI} from './fleet/atelier.js';
import {terrain,bank,town,road,room} from './fleet/country.js';
import {boat,trail} from './fleet/boats.js';
import {environment,downpour,inferno} from './fleet/weather.js';
import {company} from './fleet/company.js';
import {performanceAt} from './speech.js';

const palettes=[
  // horizon, zenith, solar colour, direction, exposure, atmospheric extinction
  [0xeac9a6,0x457390,0xffc681,[-.56,.34,-1],1.04,.0094],
  [0xe3be93,0x647792,0xffc086,[.53,.41,-1],1.12,.0135],
  [0xdec7a4,0x366582,0xffdaab,[.44,.52,-1],1.13,.0093],
  [0xd69466,0x364356,0xffb16c,[.28,.23,-1],1.06,.015],
  [0xa7b5bf,0x344654,0xffe6cf,[-.24,.39,-1],.86,.013],
  [0xb76351,0x2d314d,0xff7d34,[.18,.164,-1],.73,.0117],
  [0x344c5b,0x0b1523,0x7496b1,[-.7,.44,-1],.61,.043],
  [0xb7b5b0,0x586574,0xfbb573,[.51,.34,-1],.94,.0084],
  [0xeccdab,0x7c8da0,0xffc481,[-.36,.29,-1],1.1,.012],
  [0xf1aa6d,0x4e4259,0xff933a,[.11,.152,-1],.95,.0085]
];
const grade=(v,c)=>v.set((c>>16)/255,((c>>8)&255)/255,(c&255)/255);
const slide=(a,b,f)=>a.map((x,i)=>mix(x,b[i],f));
const smooth=x=>sat(x)*sat(x)*(3-2*sat(x));

export async function createFleet(T,renderer){
  const M=workshop(T),{U}=M,scene=new T.Scene(),cam=new T.PerspectiveCamera(43,16/9,.073,460);
  cam.layers.enable(1);
  const group=()=>{const g=new T.Group();scene.add(g);return g;};
  const river=group(),street=group(),chamber=group(),walled=group();
  const docks=group(),companyShips=group();
  const skies=await Promise.all([0,1,2,3].map(async i=>{
    const texture=await new T.TextureLoader().loadAsync(new URL('./fleet/sky'+i+'.webp',import.meta.url).href);
    texture.wrapS=T.MirroredRepeatWrapping;
    return texture;
  }));
  U.skyline={value:skies[0]};
  const {water:sea,reflect,reflection}=environment(M,scene);
  const bankLine=terrain(M,scene);
  bank(M,docks);
  const city=town(M,scene);city.position.set(0,.74,-59);
  const gateway=city.clone();gateway.position.set(0,.01,-5.5);walled.add(gateway);
  const moveCart=road(M,street);
  room(M,chamber);
  const storm=downpour(M,scene);
  const punt=boat(M,river,'punt',true);
  const ship=boat(M,river,'merchant',true);
  const wake=trail(M,river),second=trail(M,river);
  const fleet=[],fires=[];
  for(let j=0;j<13;j++){
    const hull=boat(M,companyShips,j%3?'merchant':'tall',j>8,true);
    fleet.push(hull);
    if(j<5)fires.push(inferno(M,hull,j));
  }
  const players=company(M,punt,street,chamber,ship);
  const key=new T.DirectionalLight(0xffdfbf,2.56);
  const sky=new T.HemisphereLight(0xc8dbfa,0xaa826e,1.27);
  const fill=new T.DirectionalLight(0xfbcf9f,1.16);
  fill.position.set(-2,4,7);scene.add(key,sky,fill);
  scene.fog=new T.FogExp2(0xd1b693,.0126);
  function gradeSky(ch,n){
    const [h,z,c,s,p,r]=palettes[ch];
    U.time.value=n;
    const f=ch===5?smooth((n-98.36)*1.15):0;
    const skyline=ch===5?(n<98.50?1:2):[3,3,3,3,0,1,2,0,3,1][ch];
    U.skyline.value=skies[skyline];
    U.trim.value=skyline===1?(ch===9?.731:.815):.53;
    U.glow.value=f*(.88+.074*sin(n*4.77)+.059*cos(n*11.73));
    grade(U.haze.value,h).lerp(new T.Vector3(.192,.189,.263),f);
    grade(U.zenith.value,z).lerp(new T.Vector3(.017,.027,.067),f);
    grade(U.light.value,c);
    U.range.value=r;U.power.value=p*(1-.26*f);
    U.sun.value.set(...s).normalize();
    key.position.copy(U.sun.value);key.color.setHex(c);key.intensity=p*(3.18+.31*f);
    fill.intensity=p*(.99+f*.7);sky.intensity=p*1.35;
    scene.fog.color.setHex(h);scene.fog.density=r;
  }
  function position(obj,wake,x,z,yaw,n,k){
    obj.position.set(x,.079*sin(x*.36+n*1.59+k)+.026*cos(n*3.41+k),z);
    obj.rotation.set(.028*cos(n*1.17+k),yaw,.024*sin(n*1.31+k),'YXZ');
    if(wake){wake.position.set(x-2.99*cos(yaw),.088,z+2.99*sin(yaw));wake.rotation.y=yaw;}
  }
  function roll(t,ch,u,cue){
    const fire=ch===5,cityView=ch===7;
    let x=(u-9)*(fire?2.07:2.66),z=2.18*sin(.24*u+ch)+.11*u;
    let yaw=-.184*cos(.24*u+ch);
    if(fire){
      const back=smooth((u-8.33)/4.18);
      z-=Math.min(u,8.3)*.87-10.34*back;
      yaw+=.34-.92*back;
    }
    position(punt,wake,x,z,yaw,t,2);
    const cx=(u-9)*(ch===9?2.78:1.92);
    const cross=ch===4;
    position(ship,second,cx,ch===9?-.7:-11.53+1.43*sin(u*.51),-.31*cos(u*.42),t,6);
    for(let j=0;j<fleet.length;j++){
      const boat=fleet[j],line=Math.floor(j/5),slot=j%5;
      const direction=(line===1||cross&&j%2!==0)?-1:1;
      let x=(slot-2)*19.8+(line===1?7:-3)+direction*(u-8)*(1.07+.41*cos(j*2.3))+.38*sin(t+j);
      let z=-24.55-line*13.94+1.31*cos(j+u*.32);
      let angle=(direction<0?PI:0)+.26*cos(j+u*.27);
      if(cross&&line===0){
        // Opposing vessels travel in separate lanes.
        z+=direction*3.71;
      }
      if(fire&&j<5){
        x=(j-2)*17.4+(u-8.5)*.52;
        z=-24.5+1.52*sin(j+u*.18);
        angle=.4*cos(j*2.53)+.039*u;
      }
      boat.visible=ch!==9 && (j<5||(!docks.visible&&j<10)||line===2);
      if(!boat.visible)continue;
      const scale=line===2?.66:line===1?.82:fire?1.23:.94;
      boat.scale.setScalar(scale);
      position(boat,null,x,z,angle,t,j*1.49);
      if(j<5)fires[j](fire?smooth((u-8.47-Math.abs(j-2)*1.3)*.87):0);
    }
    punt.visible=ch!==9&&ch!==8;
    wake.visible=punt.visible;
    ship.visible=!fire||u<8;
    second.visible=ship.visible;
    if(cityView&&cue.role==='n')companyShips.visible=false;
    const front=ch===2||ch===4||ch===8||ch===9;
    if(punt.visible)players.crew(t,fire?u-8:0,front?undefined:cue,front);
    if(ship.visible)players.watch(t,u,front?cue:undefined,!front);
  }

  // Lenses are attached only to horizontal motion. Rolling a camera together
  // with a heeling deck would erase the actor's effort to keep their balance.
  const eye=new T.Vector3(),aim=new T.Vector3();
  function lens(t,u,start,finish,anchor,from,to,lookA,lookB,fov=41,fovB=fov){
    const f=sat((u-start)/(finish-start));
    const p=anchor?.position;
    eye.set(...slide(from,to,f));aim.set(...slide(lookA,lookB,f));
    if(p){eye.x+=p.x;eye.z+=p.z;aim.x+=p.x;aim.z+=p.z;}
    eye.y+=.047*sin(t*.97);eye.x+=.119*cos(t*.86);
    cam.position.copy(eye);cam.fov=mix(fov,fovB,f);cam.lookAt(aim);
    cam.updateProjectionMatrix();
  }
  // Dialogue eyelines stay on one side of a pair. The camera travels with
  // the boat, with a level horizon, while the actors sway against it.
  function dialogue(t,ch,u,cue,gate){
    const {role,line}=cue;
    if(!role||role==='n')return false;
    const a=role==='a',both=(ch===0&&line===0)||(ch===5&&line>=3)||
      (ch===9&&line===0)||(ch===6&&line===1)||(ch===3&&line===3&&u>16.34);
    const drift=.128*sin(t*.71),rise=.041*cos(t*1.43);
    let lens=32;
    const set=(x,y,z,tx,ty,tz,angle)=>{
      eye.set(x+drift,y+rise,z);aim.set(tx,ty,tz);lens=angle;
    };
    if(ch===3){
      if(role==='c'){
        const z=5.45-4.58*sat((u-8.27)/3.92);
        set(-.58,1.52,z-1.94,.17,1.43,z,33);
      }else if(both)set(.25,2.77,3.14,0,1.28,0,45);
      else if(a)set(.39,1.53,.57,-.98,1.433,-.82,32);
      else set(-.41,1.56,.49,.99,1.44,-.81,32);
    }else if(ch===1||ch===6){
      const x=(u-9)*(ch===6?1.34:1.14)+2.47;
      if(both)set(x+3.22,1.46,.15,x,1.26,-.54,36);
      else if(a)set(x+1.66,1.49,-.68,x+.1,1.438,-.041,31);
      else set(x+1.82,1.49,-.42,x+.1,1.422,-1.218,31);
    }else if(gate){
      const z=-10+1.48*u;
      if(a)set(.35,1.48,z+1.74,-.58,1.43,z,31);
      else set(-.18,1.56,z+1.84,.55,1.41,z-.11,31);
    }else{
      const large=ch===2||ch===4||ch===9;
      const anchor=large?ship:punt;
      const z=ch===9?.96:large?.43:.83;
      if(ch===5&&line>=3)set(3.05,2.49,z+2.71,2.99,2.36,z,32);
      else if(both)set(3.13,2.52,z+3.04,3.04,2.35,z,35);
      else if(a)set(2.41,2.51,z+1.39,3.71,2.437,z+.06,30);
      else if(large)set(3.41,2.54,z+1.34,2.17,2.446,z+.06,31);
      else set(3.48,2.47,z+1.73,2.49,2.326,1.157,32);
      eye.applyQuaternion(anchor.quaternion).add(anchor.position);
      aim.applyQuaternion(anchor.quaternion).add(anchor.position);
    }
    cam.position.copy(eye);cam.fov=lens;cam.lookAt(aim);cam.updateProjectionMatrix();
    return true;
  }
  function draw(t,light=false){
    t=Math.min(179.99999,Math.max(0,t));
    const ch=Math.floor(t/18),u=t-ch*18;
    const cue=performanceAt('chibi',t);
    const roadScene=ch===1||ch===6,gate=ch===8&&(u<9||cue.role==='b');
    const onLand=roadScene||gate,indoors=ch===3;
    gradeSky(ch,t);
    river.visible=companyShips.visible=!onLand&&!indoors;
    sea.visible=!onLand&&!indoors;
    docks.visible=ch===2||ch===0||ch===7;
    city.visible=ch===0||ch===2||ch===7||ch===8&&!gate;
    walled.visible=gate;street.visible=onLand;chamber.visible=indoors;
    storm.visible=ch===6;
    let wheelX=(u-9)*(ch===6?1.34:1.14);
    if(ch===8&&u>=9)companyShips.visible=false;
    if(onLand){
      moveCart(gate?69:wheelX,0);players.walkers(t,u,wheelX,ch===6,gate,cue);
    }else if(indoors)players.conference(t,u,cue);
    else roll(t,ch,u,cue);
    const cut=(...args)=>lens(t,u,...args);
    const wheel={position:{x:wheelX,z:0}};
    const close=dialogue(t,ch,u,cue,gate);
    if(close){
      // Bounce light deliberately favours the eyes in rain and at dusk.
      fill.position.copy(eye).sub(aim).normalize().add(new T.Vector3(.23,.41,.09));
      fill.intensity=ch===5?2.08:1.76;
      sky.intensity=Math.max(1.21,sky.intensity);
    }else if(!ch){
      if(u<5.5)cut(0,5.5,punt,[8.26,1.73,9.41],[3.46,2.38,6.5],[1.71,1.35,0],[2.21,1.52,0],41,38);
      else if(u<10.5)cut(5.5,10.5,punt,[2.9,2.39,4.31],[.83,2.59,5.72],[2.56,2.14,.91],[3,1.91,.61],33,39);
      else cut(10.5,18,punt,[-7.31,8.73,14.7],[-27.6,21.4,19.6],[2.51,1.24,-5.32],[6,1.11,-18],48);
    }else if(ch===1){
      if(u<6.16)cut(0,6.16,wheel,[9.5,2.06,5.97],[5.81,1.7,4.75],[1.16,1.1,0],[1.03,1.02,0],42);
      else if(u<11.76)cut(6.16,11.76,wheel,[1.57,.86,3.63],[-1.92,1.48,5.33],[0,.89,.25],[-1,1.02,.23],44);
      else cut(11.76,18,wheel,[1.7,2.61,9.8],[-6.21,5.7,13.63],[-1,1.18,0],[0,1.14,0],56);
    }else if(ch===2){
      if(u<5.22)cut(0,5.22,ship,[-6.1,2.19,6.31],[-1.93,3.34,8.19],[-1.35,1.72,0],[.33,2.36,-1.44],43);
      else if(u<11.4)cut(5.22,11.4,ship,[.21,2.66,7.24],[7.66,4.28,13],[.34,4.45,-.3],[-1,3.1,-2.74],48);
      else cut(11.4,18,null,[-12,14.62,9],[5.3,18.73,8],[2,1.13,-18],[3,3.13,-28],52);
    }else if(ch===3){
      if(u<6.78)cut(0,6.78,null,[-2.47,1.58,3.27],[-.41,1.74,2.84],[-.3,1.19,-.61],[-.43,1.34,-.69],39);
      else if(u<11.34)cut(6.78,11.34,null,[2.93,1.41,1.25],[2.84,1.71,1.28],[.61,1.23,-.24],[0,1.25,.47],41,49);
      else cut(11.34,18,null,[3.86,2.87,2.06],[1.41,3.75,3.36],[0,1.15,0],[0,1.08,0],37,43);
    }else if(ch===4){
      if(!cue.line)cut(0,6.97,ship,[7.13,1.23,9.73],[3.91,3.61,12.8],[1.62,2.11,0],[-1,3.51,-.43],43);
      else cut(14.16,18,null,[-27.1,12.15,6.7],[-15.1,10.58,4.3],[0,1.52,-20],[7.5,1.65,-23],49);
    }else if(ch===5){
      cut(8.4,13,fleet[2],[5.26,1.76,12.23],[1.7,3.61,16.14],[1.26,2.94,0],[-1.32,3.75,0],48);
    }else if(ch===6){
      if(u<5)cut(0,5,wheel,[1.16,.52,2.79],[-1.41,.96,3.53],[0,.74,.85],[-.41,.71,.64],44);
      else if(u<11)cut(5,11,wheel,[5.62,1.49,3.97],[2.21,1.46,4.6],[1.91,1.21,.64],[1.6,1.15,1.04],37);
      else cut(11,18,wheel,[-11,1.76,3.41],[-17.34,4.95,5.61],[-1,1.06,0],[-2,1.21,.32],42);
    }else if(ch===7){
      cut(7.1,13.56,null,[-15.23,1.76,-21.1],[2.49,2.14,-20.28],[0,5.23,-52],[7.51,4,-43],38);
    }else if(ch===8){
      if(gate)cut(0,9,null,[1.79,1.07,9.24],[-1.91,1.49,8.13],[0,3.73,-4],[0,1.47,-1.88],51,39);
      else cut(9,18,ship,[-4.53,3.02,10.46],[2.77,6.91,14.86],[1.76,2.47,-1.5],[-2.27,2.92,-8.41],45);
    }else{
      if(u<8.27)cut(0,8.27,ship,[6.37,2.32,7.74],[.74,3.41,12.77],[1.74,2.05,.26],[0,3.09,0],45);
      else cut(8.27,18,ship,[-5.71,4.87,13.17],[-12.6,10.11,33.44],[1.86,2.74,-1.67],[8.15,3.81,-14.31],46,49);
    }
    bankLine.visible=city.visible||gate;
    if(!close)fill.position.set(-2,4,7);
    if(sea.visible)reflect(renderer,cam,close||light);
    renderer.render(scene,cam);
  }
  function dispose(){
    const assets=new Set([M.noise,reflection,...skies]);
    scene.traverse(o=>{if(o.geometry)assets.add(o.geometry);if(o.material)assets.add(o.material);});
    assets.forEach(v=>v.dispose());scene.clear();
  }
  return {draw,dispose};
}
