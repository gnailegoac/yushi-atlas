import {createActor} from '../cast.js';
import {stallion} from './stallion.js';
import {solids,weave} from './geometry.js';

export function company(T,scene){
  const {sin,cos,PI,min}=Math;
  const paint=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.784});
  paint.onBeforeCompile=sh=>{
    // Short coat highlights pick up the sky at glancing angles.
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=pow(1.-min(1.,abs(dot(normal,normalize(vViewPosition)))),3.);
      float sheen=.168+.741*max(0.,dot(normal,normalize(vec3(-.52,.821,-.112))));
      outgoingLight+=rim*sheen*(sqrt(diffuseColor.rgb)*.231+.031)*vec3(1.,.923,.839);
      #include <opaque_fragment>
    `);
  };
  const gold=0xf3b94f,azure=0x12435c,red=0xc73621;
  const coats=[0xac5437,0xd0b18e,0x4f3237,0x784538,0x95412b,0xe2d0bc,0x502d2a,0xba6339,0x744737,0x735046];
  const styles=[
    {coat:azure,trim:gold,sash:red},
    {coat:0x762c32,trim:0xecc780,sash:0x251e34},
    {coat:0x386c79,trim:0xffd28c,sash:0x633551,style:'sailor'},
    {coat:0xa1462b,trim:0xedaf39,sash:0x43203c,style:'sailor'},
    {coat:0x79505c,trim:0xc79661,sash:0xe1b077},
    {coat:0x792c26,trim:0xf4b742,sash:0x231927,style:'court'},
    {coat:0x34315c,trim:0xffcc6f,sash:0xa14a31,style:'court'},
    {coat:0x476640,trim:0xf0b15b,sash:0x89212b,style:'sailor'}
  ];
  const horses=[],actors=[],cloaks=[];

  for(let i=0;i<10;i++){
    const horse=stallion(T,coats[i],i,paint);
    scene.add(horse.group);horses.push(horse);
    const actor=createActor(T,{...styles[i%8],lite:i>=6,seed:i+13});
    actor.root.name='traveller-'+i;
    scene.add(actor.root);actors.push(actor);
    if(i===0||i===1){
      const cloth=weave(T,14,24,i?0x245479:red,0xffad53);
      actor.torso.add(cloth.mesh);
      cloaks[i]=cloth;
    }
  }
  // A lacquered travelling case hangs from each riderless saddle.
  const bag=solids(T);
  for(const s of [-1,1]){
    bag.wedge(0x564131,s*.388,1.307,.137,.241,.487,.493,.293,.532);
    bag.wedge(0xac6834,s*.398,1.483,.137,.315,.177,.548,.294,.54);
    bag.wedge(gold,s*.553,1.387,.137,.037,.092,.082);
    for(const r of [-1,1])bag.wedge(0x3b2a2c,s*.549,1.316,.137+r*.157,.035,.45,.036);
  }
  bag.pole(0xb58046,[-.581,1.737,.14],[.581,1.737,.14],.153,12);
  const packs=bag.mesh();
  for(const h of horses){h.luggage=packs.clone();h.group.add(h.luggage)}
  const staffSet=solids(T);
  staffSet.drum(0x633830,0,.284,0,.023,2.213);
  for(let j=0;j<4;j++){
    staffSet.drum(0xdda344,0,1.273-j*.145,0,.058,.05);
    staffSet.drum(0xae2430,0,1.193-j*.145,0,.077,.115,.032,12);
  }
  staffSet.oval(gold,0,1.428,0,.051,.091,.051);
  const staff=staffSet.mesh();scene.add(staff);
  const flag=weave(T,8,22,0xd93523,0xffc341);staff.add(flag.mesh);
  const shadows=[];
  function pool(){
    const plane=new T.PlaneGeometry(1,1);
    plane.rotateX(-PI/2);
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{},vertexShader:`varying vec2 tex;
      void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 tex;
      void main(){gl_FragColor=vec4(.087,.058,.144,.257*(1.-smoothstep(.043,.5,distance(tex,vec2(.5)))));}`
    });
    for(let i=0;i<20;i++){const s=new T.Mesh(plane,mat);scene.add(s);shadows.push(s)}
  }
  pool();
  function shade(i,x,z,yaw,mount,y=0){
    const s=shadows[i];
    s.visible=true;s.position.set(x,y+.009,z);
    s.scale.set(mount?1.57:1.05,1,mount?3.3:.81);s.rotation.y=yaw;
  }
  function begin(){
    for(const h of horses)h.group.visible=false;
    for(const a of actors)a.root.visible=false;
    for(const s of shadows)s.visible=false;
    staff.visible=false;
  }
  function cape(i,t,speed,lean){
    if(!cloaks[i])return;
    const run=min(1,speed/6),wave=t*(3.52+run*5.2)+i;
    // The cloak is rooted to the shoulder blades, so its edge lags behind
    // the rider's change in pitch and the leading crease follows the torso.
    cloaks[i].bend((u,v)=>{
      const side=u*2-1,q=sin(wave-v*10.7+1.9*u);
      const fold=.045*sin(u*PI*5+v*1.68+wave*.21)+.062*q*v;
      return [side*(.244+.254*v)+v*.138*sin(wave*.44-v*3),
        .472-v*((1-run)*.936+run*(.341+lean))+(fold+.12*v*q)*(.48+.67*run)-side*side*(.038+.083*v),
        -.135-v*(.351+run*1.084)+fold+.156*v**4*side*side];
    });
  }
  function emblem(i,t,left=false){
    const actor=actors[i];
    staff.visible=true;(left?actor.leftHand:actor.rightHand).getWorldPosition(staff.position);
    staff.rotation.set(.09*sin(t*3.13),actor.root.rotation.y,.064*sin(t*4));
    flag.mesh.position.y=1.289;
    flag.bend((u,v)=>[.053+.087*v*sin(t*6-v*8),-.267*u-.153*v+.11*v*sin(t*9-v*13+u),-.013-v*(1.016-.144*u)]);
  }
  function walk(i,t,x,z,yaw,opt={}){
    const actor=actors[i],h=opt.size||1,y=opt.y||0;
    actor.root.visible=true;actor.root.position.set(x,y,z);actor.root.rotation.y=yaw;actor.root.scale.setScalar(h);
    actor.pose(t,opt);
    shade(i+10,x,z,yaw,false,y);cape(i,t,opt.run?3:opt.walk?1.54:.11,opt.lean||0);
    if(opt.staff)emblem(i,t,opt.staff===2);
    return actor;
  }
  function ride(i,t,x,z,yaw,speed,distance,opt={}){
    const h=horses[i],actor=actors[i],pull=opt.pull||0,run=min(speed/6.4,1);
    // During the stance phase the planted foot travels in reverse by
    // precisely the amount the mount advances, including intermediate gaits.
    const gait=T.MathUtils.smoothstep(speed,2.1,6.1);
    const strideMetres=(1.03+.052*gait)/(.584-.306*gait);
    const phase=opt.cycle??(distance/strideMetres);
    h.group.visible=true;h.group.position.set(x,0,z);h.group.rotation.y=yaw;
    const {bob,roll,stride}=h.pose(t,distance,speed,pull,phase);
    h.luggage.visible=!!opt.pack;
    h.luggage.position.y=bob;h.luggage.rotation.z=roll;
    shade(i,x,z,yaw,true);
    if(!opt.pack){
      actor.root.visible=true;actor.root.position.copy(h.group.position);actor.root.rotation.y=yaw+PI;actor.root.scale.setScalar(1);
      const lean=.034+run*(.319+.103*cos(stride-.637))-.226*pull;
      const y=1.688+bob+.053*run*(1+sin(stride-.42));
      const hand=[-.143,y+.276+.185*pull,.516-.213*pull+.064*run*sin(stride)];
      actor.pose(t,{ride:true,seat:[roll*.376,y,.018],lean,tilt:roll,twist:opt.twist||0,
        look:opt.look??.114*sin(1.77*t+i),nod:.04*cos(t*3+i)+.047*sin(stride)+.082*run,
        leftHand:[-hand[0],hand[1],hand[2]],rightHand:opt.staff?[-.394,y+.306,.247]:hand});
      cape(i,t,speed,lean);if(opt.staff)emblem(i,t);
    }
    h.bridle(opt.pack?null:actor);
    return actor;
  }
  return {begin,walk,ride,actors,dispose(){horses.forEach(h=>h.dispose());actors.forEach(a=>a.dispose())}};
}
