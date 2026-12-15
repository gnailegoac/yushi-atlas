// Two imaginary apprentices revisit twelve questions. The people who made
// the historical discoveries stay off stage; the sky diagrams use a separate scale.
window.VOXEL_SCENES=window.VOXEL_SCENES||{};
window.VOXEL_SCENES.galileo=function(T,scene,chapter){
 const {PI,sin,cos,min,max,abs,floor,round,sqrt,exp,atan2,hypot}=Math,tau=PI*2;
 const id=chapter.id,pisa=id==='pisa',pad=id==='padua',ven=id==='venice',roof=id==='rooftop',
 crater=id==='moonlight',lights=id==='lights',sat=id==='satellites',press=id==='messenger',
 venus=id==='venus',talk=id==='dialogue',trial=id==='trial',end=id==='arcetri';
 const night=roof||lights||sat||venus,study=press||talk||trial,skyMap=crater||lights||sat||press||venus;
 const clamp=x=>max(0,min(1,x)),S=x=>(x=clamp(x),x*x*(3-2*x)),step=(t,a,b)=>S((t-a)/(b-a));
 const mix=(x,y,t)=>x+(y-x)*t,lerp=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
 let seed=681;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const white=0xfff0ce,marble=0xffe3a6,peach=0xe9b973,beige=0xe1a977,clay=0xcb4c24,rose=0xf33819,red=0xb31319,
 ochre=0xab7033,ink=0x351e27,blue=0x124a70,bronze=0xa73c17,gold=0xffbc12,olive=0x508522,sea=0x009683,
 teak=0x753222,bark=0x4c2523,navy=0x152b52,lapis=0x215ba5,honey=0xe98427,cocoa=0x401921;
 const V=(...p)=>new T.Vector3(...p);
 function group(p=scene){let g=new T.Group();p.add(g);return g}
 const world=group(),space=group();
 const sky=new T.Color(night?0x101952:trial?0x81bccd:0x70d7ff),fog=new T.FogExp2(night?0x293371:0xb6ebff,night?.014:.019);
 const voidSky=new T.Color(0x081236);
 const sun=new T.DirectionalLight(night?0xa7baff:0xffecd0,night?1.16:2.48);
 sun.position.set(13,24,10);sun.castShadow=true;
 sun.shadow.mapSize.set(1280,1280);sun.shadow.bias=-.00024;sun.shadow.normalBias=.015;
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:12,bottom:-12,near:.1,far:70});sun.shadow.camera.updateProjectionMatrix();
 world.add(sun,new T.HemisphereLight(night?0xabc3ff:0xfffaff,night?0xce9597:0xe2b09e,night?1.04:1.91));
 function lamp(x,y,z,k=8){
 let l=new T.PointLight(0xffbf63,k,8,1.55);l.position.set(x,y,z);world.add(l);return l;
 }
 if(night){lamp(-1.92,2.27,1.39,9);lamp(2.65,2,.99,8)}
 const geom=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),neon=new T.MeshBasicMaterial({fog:false}),tmp=new T.Object3D(),color=new T.Color();
 const cut=mat.clone();cut.onBeforeCompile=sh=>{
 sh.fragmentShader=sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(length(vViewPosition)<1.05)discard;');
 };
 function batch(root,n,dynamic=false,m=mat,shadow=true){
  let obj=new T.InstancedMesh(geom,m,n),k=0;obj.frustumCulled=false;obj.castShadow=obj.receiveShadow=shadow;root.add(obj);
  if(dynamic)obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
  function brick(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,light=1){
   tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();
   obj.setMatrixAt(k,tmp.matrix);obj.setColorAt(k++,color.setHex(c).multiplyScalar(light));
  }
  function done(){
   if(k>n)throw Error('galileo '+id+' capacity '+k+'/'+n);
   obj.count=k;if(k){obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true}k=0;
  }
  return [brick,done,obj];
 }
 const [far,endFar]=batch(world,5000,false,mat,false);
 const [b,finish]=batch(world,8600,false,cut);
 const [p,done]=batch(world,2700,true);
 const [shine,glow]=batch(world,3200,false,neon,false);
 const [flicker,lit]=batch(world,300,true,neon,false);
 function decorateStars(draw){
  for(let i=0;i<1550;i++){
   let a=tau*rnd(),h=rnd()*1.37,r=65*cos(h),w=.021+.14*rnd()**3;
   let x=sin(a)*r,y=65*sin(h),z=cos(a)*r;
   draw(i%3?0xe8eaff:0x6eb5ff,x,y,z,w,w,w);
   if(i%27===0){
    draw(0xffe7a8,x,y,z,.049,.36,.049);draw(0xfff2dc,x,y,z,.29,.047,.075);
   }
  }
 }
 function house(draw,x,z,w,h,c,j,side=0){
  const u=side?side:1;
  function put(m,a,y,k,d,l,f){
   if(side)draw(m,x+k*u,y,z+a,f,l,d);else draw(m,x+a,y,z+k*u,d,l,f);
  }
  put(c,0,h*.5-1,0,w,h+2,3.91);
  for(let i=0;i<4;i++)put(j%3===0?bronze:clay,0,h+i*.31,0,w+.35-i*.14,.32,4.43-i*.94);
  put(white,0,h-.23,0,w+.18,.18,4.11);
  put(peach,-w*.29,h+1.21,-.71,.48,1.52,.47);
  put(teak,-w*.29,h+1.99,-.71,.63,.17,.6);
  for(let y=h-1.35;y>.2;y-=1.98){
   for(let i=-1;i<=1;i++){
    let a=i*w*.289;
    put(white,a,y,1.973,.92,1.41,.09);put(blue,a,y,2.04,.66,1.14,.12);
    let on=night&&rnd()>.44;
    if(on){
     if(side)shine(0xffc153,x+2.12*u,y,z+a,.09,1.02,.51);
     else shine(0xffc153,x+a,y,z+2.13*u,.51,1.02,.08);
    }
    put(white,a,y-.69,2.1,1.13,.13,.35);
    if(h<8||j%2===0)for(let k of [-1,1])put(j%2?sea:teak,a+.41*k,y,2.098,.162,1.163,.146);
   }
  }
 }
 function cypress(x,z,h=1){
  b(ochre,x,1,z,.445,2.2,.456);
  b(peach,x,.316,z,1.4,.63,1.4);b(white,x,.679,z,1.51,.122,1.51);
  for(let k=0;k<6;k++){
   let w=[1.22,1.43,1.27,1.074,.78,.53][k];b([0x205523,0x237631,0x488f18,0x619e24,0x78ad30,0x99be24][k],x,1.41+k*.84*h,z,w,.87*h,w);
  }
  for(let k=0;k<24;k++){
   let y=rnd()*4.37,a=rnd()*tau,r=.686-.062*y;
   b(k%2?olive:0x5aaa22,x+cos(a)*r,1.23+y*h,z+sin(a)*r,.38,.43,.41);
  }
 }
 function campanile(x,z,base=0,tilt=0){
  function put(c,u,y,v,w,h,d,ry=0){
   b(c,x+u*cos(tilt)-y*sin(tilt),y*cos(tilt)+u*sin(tilt)+base,z+v,w,h,d,0,ry,tilt);
  }
  if(tilt){
   for(let k=0;k<7;k++){
    const h=k*1.42,r=k===6?1.28:1.81;
    for(let j=0;j<16;j++){
     let a=tau*j/16,u=r*sin(a),v=r*cos(a);
     put(k%2?marble:white,.78*u,h+.624,.78*v,.71,1.44,.29,a);
     put(white,u,h+.63,v,.194,1.274,.224,a);
     put(peach,u,h+1.13,v,.48,.21,.24,a);
     for(let m=0;m<2;m++)put(m?marble:white,u,h+m*1.265,v,k===6?.54:.722,.182,.56,a);
    }
   }
  }else{
   put(clay,0,4,0,2.67,9.35,2.67);
   for(let s of [-1,1])for(let j=1;j<=4;j++)put(teak,.52*s,j*1.64,1.356,.23,.671,.13);
   put(white,0,8.3,0,3.13,.52,3.12);
   for(let s of [-1,1])for(let x of [-1,0,1])put(marble,x,9.51,s, .46,2.28,.45);
   put(white,0,10.54,0,3.18,.28,3.21);
   for(let i=0;i<7;i++)put(sea,0,10.919+i*.47,0,3-.39*i,.49,3-.39*i);
   put(gold,0,14.43,0,.2,1.4,.19);put(rose,.646,15,0,1.22,.614,.147);
  }
 }
 function dome(x,z){
  for(let j=0;j<8;j++){
   const a=j*PI/4;let u=sin(a),v=cos(a);
   b(marble,x+u*3,3.12,z+v*3,2.48,7,1,0,a);
   for(let i=0;i<8;i++){
    let r=3.38-i*.254-.016*i*i;
    b(i%3?clay:bronze,x+u*r,6.86+i*.532,z+v*r,.84*r,.546,.51,0,a);
    b(white,x+u*r+.411*v*r,6.86+i*.532,z+v*r-.411*u*r,.23,.554,.524,0,a);
   }
  }
  b(white,x,11.5,z,1.29,1.8,1.29);b(rose,x,12.65,z,1.53,.54,1.53);b(gold,x,13.43,z,.29,1.1,.29);
 }
 function table(x,z,w=2.36,d=.91,h=.947){
  for(let s of [-1,1])for(let k of [-1,1])b(teak,x+s*(w/2-.177),.5*h,z+k*(d/2-.155),.128,h,.131);
  b(bark,x,h-.133,z,w-.07,.17,d-.09);
  for(let i=0;i<4;i++)b(i%2?0xb05a28:0xc27333,x,h-.063,z+(i-1.5)*d/4,w,.126,d/4-.008);
 }
 function book(draw,x,y,z,c=red,a=0,size=1){
  for(let k of [-1,1])draw(c,x,y+k*.064*size,z,.467*size,.029*size,.597*size,0,a);
  draw(white,x,y,z,.437*size,.121*size,.553*size,0,a);
  draw(c,x-.219*size*cos(a),y,z+.219*size*sin(a),.045*size,.133*size,.587*size,0,a);
  draw(gold,x,y+.081*size,z,.216*size,.014*size,.254*size,0,a);
 }
 function lampstand(x,z,y){
  b(ink,x,y/2,z,.091,y,.094);
  b(bronze,x,y,z,.49,.115,.492);
  shine(0xffcd60,x,y+.293,z,.337,.494,.336);
  b(ink,x,y+.58,z,.504,.132,.504);b(gold,x,y+.741,z,.19,.211,.179);
  for(let d of [-1,1])for(let s of [-1,1])b(teak,x+.187*d,y+.298,z+.187*s,.047,.52,.047);
 }
 if(!crater){
 if(night)decorateStars(shine);
 else for(let i=0;i<52;i++){
  let a=i*2.4,x=sin(a)*47,z=cos(a)*47;
  for(let j=0;j<4;j++)far(0xffffef,x+j*1.54,8.51+i%6*2+j%2,z,4+rnd()*3,1+rnd()*2,3+rnd()*3);
 }
 let cityBase=night?-4:0;
 far(ven?0x148aa7:0xbf834f,0,cityBase-1.55,0,99,1,99);
 for(let j=0;j<88;j++){
  let a=j*2.4,d=31+rnd()*13,x=d*sin(a),z=d*cos(a),w=2.4+rnd()*3,h=1.1+rnd()*7;
  far(j%3===0?peach:white,x,h*.5-.5+cityBase,z,w,h,4);
  for(let k=0;k<3;k++)far(j%2?clay:bronze,x,h-.31+k*.31+cityBase,z,w+.36-k*.27,.312,4.42-k*1.39);
  for(let y=1;y<h-.57;y+=1.62)for(let k=-1;k<=1;k++)far(0x7e5145,x+k*w*.264,y+cityBase,z-Math.sign(z)*2.01,.57,.9,.128);
 }
 for(let i=-10;i<=10;i++)for(let j=ven?-2:night?-4:-9;j<=10;j++){
  let c=study?(trial?(i+j)%2?marble:0x82473a:(i%2?0xa4592a:0xaf6936)):
   abs(i)===4?j%2?clay:rose:abs(i)===5?peach:j%4===1?marble:white;
  b(c,i,-.1,j,.991,.2,.991,0,0,0,.747+rnd()*.25);
 }
 for(let s of [-1,1]){
  for(let i=-2;i<=2;i++){
   let f=[beige,0xe17456,white,0xffcc6d,0xd78971][i+2];
   if(!ven&&!end)house(far,i*5.16,s*(night?21:14),5.11,night?3+rnd()*5:5+rnd()*3,f,i);
   if(!end)house(far,s*(ven?16:13.85),i*5.16,5.09,night?1+rnd()*4.51:5+rnd()*4,f,i,-s);
  }
  if(!night&&!study&&!ven)for(let z of [-5.5,1,7.41])cypress(s*7,z,.82+rnd()*.31);
 }
 if(pisa||pad||ven||end){
  if(!ven){
   for(let side of [-1,1]){
    for(let j=-2;j<3;j++){
     const x=5.52*side,z=j*3.31;
     b(peach,x,.207,z,.872,.41,.89);b(white,x,2.5,z,.58,4.31,.59);
     for(let k=0;k<3;k++)b(k===1?peach:white,x,4.39+k*.211,z,.7+k*.16,.22,.71+k*.16);
    }
    b(marble,7.24*side,5.17,0,4.72,.58,16);b(clay,side*7.24,5.58,0,4.9,.29,16.32);
   }
  }
  if(pisa)campanile(-2.39,-9.2,0,-.103);
  if(pad||ven)campanile(ven?-13:-3.27,ven?-13:-9.5);
  if(!end)for(let s of [-1,1]){
   let x=(ven?7.314:4.53)*s,z=2.96;
   b(ochre,x,.481,z,1.52,.952,2.79);b(bronze,x,.92,z,1.62,.21,2.87);
   for(let k of [-1,1])b(ink,x,1.87,z+k*1.21,.116,2.1,.12);
   for(let k=-4;k<=4;k++){
    b(k%2?white:s>0?sea:clay,x,2.71,z+k*.328,2.11,.23,.32);
    b(k%2?white:s>0?sea:clay,x-s*.97,2.49,z+k*.328,.17,.31,.32);
   }
   for(let k=0;k<27;k++)b(k%2?rose:gold,x+rnd()*1.28-.64,1.14+rnd()*.17,z-1.21+rnd()*2.42,.22,.2,.2);
  }
 }
 if(pisa||pad)table(0,.72,2.33,1.042);
 if(pad){
  b(teak,.06,2.19,-2.62,4.44,2.45,.151);b(0x1d5050,.06,2.19,-2.5,4.153,2.205,.111);
  for(let s of [-1,1]){
   b(bark,s*1.741,.68,-2.6,.135,1.33,.143);b(white,-.85+s*.363,2.26,-2.425,.043,1.45,.044,0,0,s*.52);
   b(white,.539+s*.434,2.2,-2.43,.04,.904,.04);
  }
  b(white,-.85,1.637,-2.425,1.436,.043,.046);
  for(let h of [-1,1])b(white,.539,2.2+.434*h,-2.43,.91,.038,.041);
  b(gold,.539,2.2,-2.421,1.23,.034,.048,0,0,.785);
  for(let i=0;i<3;i++)book(b,.794,1.03+i*.168,.653,[red,sea,blue][i],.11*i);
 }
 if(ven||night){
  let z=ven?-2.5:-4.23;
  b(ochre,0,-.459,z,21,.647,.161);
  for(let i=-6;i<=6;i++){
   b(white,i*1.42,.46,z,.19,.93,.23);
   if(!ven||abs(i)>1)b(white,i*1.42,.83,z,1.43,.18,.26);
  }
  for(let s of [-1,1]){
   lampstand(s*3.68,-1.55,2.12);lampstand(s*3.68,3.5,1.66);
  }
 }
 if(ven){
  far(0x118bae,0,-.713,-14,55,.071,23);
  for(let s of [-1,1]){
   for(let i=0;i<5;i++){
    let x=s*(3.47+2.26*i);
    for(let j=0;j<12;j++)b(j%2?(s===1?sea:rose):white,x,j*.281-.5,-3.296,.3,.28,.32);
    b(gold,x,2.82,-3.296,.367,.319,.34);
   }
  }
  dome(8.77,-21.41);
 }
 if(night){dome(8.2,-14);campanile(-8.3,-13,-5.431);table(-2.42,.42,1.31,.78)}
 if(study){
  for(let s of [-1,1]){
   for(let j=-2;j<=2;j++){
    b(trial?red:marble,s*6.08,2.84,j*2.61,.29,5.89,2.68);
    b(white,s*5.86,2.8,j*2.6-1.29,.449,5.67,.426);
   }
   b(marble,s*4.28,2.93,-4.67,4.13,6,.313);
   if(!trial){
    for(let j=0;j<2;j++){
     let x=(2.72+2.22*j)*s;
     b(teak,x,2.32,-4.17,2.21,4.7,.48);
     for(let k=0;k<7;k++){
      b(ochre,x,.143+k*.721,-3.89,2.257,.108,.77);
      if(k<6)for(let i=0;i<10;i++){
       let h=.361+.224*rnd(),y=.226+.719*k+h*.5;
       b([red,sea,marble,ochre,blue,bronze][floor(rnd()*6)],x-.884+.197*i,y,-3.69,.17,h,.365);
       b(gold,x-.884+.197*i,y+h*.173,-3.496,.167,.04,.043);
      }
     }
    }
   }else{
    for(let j=0;j<4;j++){
     let x=s*(1.91+1.26*j);
     b(white,x,3.06,-4.13,.49,6.33,.66);b(gold,x,5.48,-4.03,.787,.237,.81);
     b(white,x,.284,-4.066,.92,.613,.88);
    }
   }
   lampstand(s*2.68,-2.56,1.93);
  }
  b(teak,0,5.68,-4.36,13,.86,.602);
  for(let j=-5;j<=5;j++)b(ochre,j*.404,2.94,-4.55,.087,5.714,.111);
  for(let j=0;j<4;j++)b(ochre,0,1.191+j*1.21,-4.46,4.46,.123,.127);
  table(0,.57,3.27,1.26);
  if(!trial){
   for(let j=0;j<5;j++)book(b,1.22,1.036+j*.149,.34,j%2?blue:red,-.038*j,.912);
  }
  if(press){
   table(-3.16,-1.77,2.21,1.372);
   for(let s of [-1,1])b(teak,-3.16+s*.843,1.91,-1.77,.233,2.063,.257);
   b(ochre,-3.16,2.92,-1.77,2.16,.26,.326);
  }
 }
 if(end){
  for(let j=0;j<37;j++){
   let x=rnd()*45-22.5,h=1.12+2.45*sin(j*2.16)+1.1*cos(j*.731),z=-13-rnd()*11;
   for(let k=0;k<3;k++)far([0x3b8531,0x6e9d14,0x91b62a][k],x,h-.62*k,z,4.41+2.2*k,1.22,4.9+2*k);
  }
  dome(-7.74,-23);
  for(let i=0;i<8;i++)cypress(-6.61+1.856*i,-8.16,.51+rnd()*.26);
 }
 }

 // A stack of latitude bands with independent voxel depths. The patterned
 // outer shells remain dimensional when the viewer travels around a planet.
 const orbs={},discs=[];
 function globe(parent,name,kind,r,n,x,y,z,unlit=false){
  const [v,endOrb,g]=batch(parent,10*n*n,false,unlit?neon:mat,false),w=r/n;
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
   const h=n*n-i*i-j*j;if(h<1)continue;
   const k=floor(sqrt(h)),u=i/n,a=j/n,s=rnd();
   for(let d of [-1,1]){
    let c=white,f=.945+.055*s;
    if(kind==='luna'){
     c=s<.23?0xcec5ad:0xffefc6;
     for(let [l,m,b] of [[-.45,.232,.357],[.15,-.53,.214],[.4,.38,.264],[-.473,-.42,.177],[.11,.31,.143],[.763,-.11,.111]]){
      let distance=hypot(u-l,a-m);
      if(distance<b)c=distance<b-.079?0xb2b1aa:0xe6d8b8;
     }
     if(u<-.33+cos(a*2)*.22)c=s<.4?0x5d7194:0x30446b;
    }else if(kind==='earth'){
     let land=sin(u*6.61+a*4.14+d*.58)+.89*cos(a*9-u*3.67)+.351*sin(u*19+a*14);
     c=land>.34?s>.5?0x58b451:0x87bd4c:s>.7?0x269bdc:0x146cc3;
     if(abs(a)>.84||sin(a*20+2.1*sin(4.8*u))>.86&&s>.27)c=0xe0fcff;
    }else if(kind==='jove'){
     let jx=a+.033*sin(u*8+.43)+.017*sin(u*18-.38),stripe=floor(12*(jx+1));
     c=[0xa14c2a,0xcd8559,0xffd27f,0xe49f58,0xb56135,0xe48d50,0xfdd997,0xf8c795,0xab3b28,0xde693a,0xffc581,0xffdb91,0xffe6aa,0xffd898,0xaa5632,0xab472b,0xf0b971,0xf8cb93,0xe5a777,0xc67844,0xe3a268,0xffd179,0xc38754,0x944022][min(23,max(0,stripe))];
     if(((u-.341)/.216)**2+((a+.323)/.119)**2<1)c=0xa53215;
     f=.82+.18*s;
    }else if(kind==='venus')c=[0xe99548,0xffd89f,0xf9bc61,0xffebbc][floor((2.7+a+.061*sin(5*u))*13)%4];
    else if(kind==='sun')c=s<.19?0xffb711:s<.72?0xffda27:0xfff1a0;
    else c=s<.25?0xbbc4c7:0xffedc5;
    v(c,i*w,j*w,d*w*(k+.5)*.5,w,w,w*(k+.5),0,0,0,f);
   }
  }
  endOrb();
  if(!unlit){
   // Compute one illumination normal per cell. The flat front faces of the
   // boxes would otherwise all go dark together at quarter phase.
   g.material=mat.clone();
   g.material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <defaultnormal_vertex>',`
     #include <defaultnormal_vertex>
     vec3 centre=instanceMatrix[3].xyz;
     centre.z*=2.;
     transformedNormal=normalize(normalMatrix*normalize(centre)+.082*normalize(transformedNormal));
    `);
   };
  }
  g.position.set(x,y,z);orbs[name]=g;return g;
 }
 function sparkles(parent){
  let [v,ok]=batch(parent,2500,false,neon,false);
  for(let i=0;i<1820;i++){
   const a=tau*rnd(),m=2*rnd()-1,w=.051+.129*rnd()**3,r=52*sqrt(1-m*m);
   v([0x7391db,0x8eb5ff,white,0x476db1][i%4],r*cos(a),m*52,r*sin(a),w,w,w);
  }
  ok();
 }
 const orbiters=[];
 function orbit(x,y,z,r,c,k=0){
  let [q,ok,o]=batch(space,132,false,neon,false);
  for(let i=0;i<104;i++){
   let a=i/104*tau;
   q(c,r*cos(a),0,r*sin(a),.028,.028,r*.038,0,-a);
  }
  ok();o.position.set(x,y,z);o.rotation.x=k;discs.push(o);return o;
 }
 function satellite(name,color,r){
  const [v,ok,o]=batch(space,87,false,neon,false);
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<=5){
   let w=r*.4;
   v((i+j)%3?color:white,w*i,w*j,0,w,w,2*w*sqrt(6.17-i*i-j*j));
  }
  for(let s of [-1,1]){
   v(0xffe574,s*r*1.432,0,0,r*.71,.152*r,.15*r);
   v(white,0,s*r*1.432,0,.15*r,r*.71,.15*r);
  }
  ok();orbs[name]=o;orbiters.push(o);return o;
 }
 if(roof)globe(world,'moon','luna',4.318,21,.62,9.984,-20,true);
 if(lights||sat)globe(world,'planet','jove',.85,8,1.23,8.22,-26,true);
 if(venus)globe(world,'planet','venus',.79,8,2.63,8.19,-26,true);
 let solar,ambient;
 if(skyMap){
  sparkles(space);
  ambient=new T.HemisphereLight(0xe6f3ff,0x6579a8,.954);
  solar=new T.DirectionalLight(0xfff0df,2.981);solar.position.set(-8,5,11);
  space.add(ambient,solar);
 }
 if(crater){
  // Terrain is actually lit at a changing elevation. Occlusion, including
  // the shadow cast into each basin, comes from the moving shadow camera.
  let [q,ok]=batch(space,7800);
  const pits=[[.32,-.24,3.22,1.34],[-4.1,1.87,1.44,.61],[4.56,-3.76,1.91,.86],
   [-3.47,-4.91,2.36,1.03],[4.41,2.973,1.822,.58],[.74,4.96,1.264,.41],[-.34,-7.02,.84,.51]];
  for(let i=-43;i<=43;i++)for(let j=-43;j<=43;j++){
   let x=i*.263,z=j*.263;
   let y=.344+.102*sin(x*1.6)*cos(z*3.6)+.119*rnd();
   for(let [u,v,r,h] of pits){
    let d=hypot(x-u,z-v)/r;
    y+=h*(exp(-((d-1)**2)*34)*(.54+.227*rnd())-.162*exp(-(d**4)*3.7)+1.062*exp(-d*d*13));
   }
   if(z< -6||abs(x)>7)y+=max(-z-5,abs(x)-6)*(.244+.183*sin(x*1.256)+rnd()*.118);
   y=max(-.142,round(y/.181)*.181);
   q([0xb1b8c0,0xe4dfd8,0xb4ada3,0xcec7bc,0xb3becb][floor(rnd()*5)],x,(y-.98)*.5,z,.261,y+.98,.261);
  }
  ok();
  solar.castShadow=true;solar.shadow.mapSize.set(1536,1536);
  Object.assign(solar.shadow.camera,{left:-10,right:10,bottom:-9,top:9,near:.2,far:51});
  solar.shadow.camera.updateProjectionMatrix();solar.shadow.normalBias=.033;solar.shadow.bias=-.00032;
  ambient.intensity=.338;solar.intensity=4.29;
  globe(space,'earth','earth',3.34,18,5.1,6.792,-21);
 }
 if(lights||sat){
  globe(space,'jove','jove',sat?1.17:1.24,22,0,0,0);
  for(let j=0;j<(sat?4:3);j++){
   satellite('sat'+j,[0xffd784,0xc0e7ff,0xffb848,0xd6e3ff][j],.104+.014*j);
   if(sat)orbit(0,0,0,[1.91,2.622,3.51,4.613][j],[0x925e35,0x436399,0x795337,0x446697][j],.128);
  }
 }
 if(press){
  globe(space,'earth','earth',1.078,20,0,0,0);globe(space,'moon','rock',.348,8,3.29,0,0);
  orbit(0,0,0,3.29,0x647fba,.251);
 }
 if(venus){
  globe(space,'venus','venus',1.316,22,0,0,0);
  globe(space,'sun','sun',1.24,18,0,0,0,true);
  orbit(0,0,0,3.22,0xb9733e,.136);
 }
 if(end){
  // Distance markers along an actual slope, then along the two drop paths.
  for(let i=0;i<24;i++){
   let u=i/23,x=-2.34+4.68*u,h=1.49-u*.93;
   b(i%3?teak:ochre,x,h,.882,.208,.136,.48);
   b(gold,x,h+.071,.679,.21,.096,.074);
   if(i%4===0)b(bark,x,h*.5,.88,.12,h,.18);
  }
  for(let s of [-1,1]){
   b(ochre,s*.958,2.031,-1.34,.174,4.063,.182);
   for(let i=0;i<=12;i++)b(i%3?white:gold,s*.899,3.839-i*.278,-1.219,i%3?.196:.316,.046,.057);
  }
  b(teak,0,4.051,-1.34,2.25,.202,.233);
  b(peach,0,.146,-1.27,2.396,.28,.885);
 }
 endFar();finish();glow();
 function cosmos(t){
  if(crater){
   let u=step(t,1.7,16.39);
   solar.position.set(-16,1.63+17.451*u,1.61+2.71*u);
   orbs.earth.rotation.y=.033*t;
  }
  if(lights||sat){
   let show=sat?step(t,6.06,10.74):0;
   orbs.jove.rotation.y=-.304+.047*t;
   for(let [i,o] of orbiters.entries()){
    let a=[.77,3.247,.81,3.304][i]+(t-6.65)*[1.18,.759,.426,.318][i];
    const r=[1.91,2.622,3.51,4.613][i],wave=sin(a);
    let x=lights?[-3.49,-2.16,3.21][i]:[-4.122,-2.346,2.11,3.899][i];
    if(lights){
     const next=step(t,12.17,13.71);
     x=mix(x,[-4.16,-3.08,-1.77][i],next);
    }
    o.position.set(mix(x,r*cos(a),show),mix(.06*sin(t*.852+i),-.128*r*wave,show),show*r*wave*.992);
    const pulse=exp(-(((t-(sat?[3.346,4.011,4.565,5.142][i]:5.751+i*1.62))/.251)**2));
    o.scale.setScalar((1+.57*pulse)*(i===3?step(t,4.78,5.13):1));
   }
   if(sat)for(let o of discs){o.visible=show>.06;o.scale.setScalar(.93+.07*show)}
  }
  if(press){
   let a=.61+1.29*(t-12);
   orbs.earth.rotation.y=.321*t;orbs.moon.position.set(3.29*cos(a),-.247*3.29*sin(a),.969*3.29*sin(a));
  }
  if(venus){
   let s=step(t,6.96,8.356),v=step(t,3.08,5.161),a=.194+1.07*(t-8.242);
   let f=.192+2.207*v;
   orbs.venus.rotation.y=t*.171;
   orbs.venus.position.set(s*3.22*cos(a),-s*.436*sin(a),3.19*s*sin(a));
   orbs.venus.scale.setScalar((1+.188*v)*(1-.664*s));
   orbs.sun.scale.setScalar(s);orbs.sun.visible=s>.011;
   discs[0].visible=s>.088;
   ambient.intensity=.065+.095*s;
   solar.position.set(mix(11*sin(f),-12*cos(a),s),1.51,mix(11*cos(f),-12*sin(a),s));
  }
 }

 // Local time is the only clock. A silent frame and a backward seek rebuild
 // the same eye direction, syllable, arm targets and position along the path.
 const {cues,roles,ends,mouth}=chapter;
 function speech(role,t){
  for(let j=0;j<roles.length;j++)if(roles[j]===role&&t>=cues[j]&&t<ends[j]){
   let k=floor((t-cues[j])*24),seq=mouth[j]||'';
   return [+seq[k]/9||0,step(t,cues[j],cues[j]+.21)*(1-step(t,ends[j]-.25,ends[j]))];
  }
  return [0,0];
 }
 function beam(draw,c,A,B,r,d=r){
  let u=B[0]-A[0],v=B[1]-A[1],w=B[2]-A[2],len=hypot(u,v,w);
  draw(c,(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,r,d,len+.019,-atan2(v,hypot(u,w)),atan2(u,w));
 }
 function actor(t,role,x,z,angle,opt={}){
  const a=role==='a',m=role==='b',clerk=role==='c',extra=!(a||m||clerk),i=a?0:m?1:clerk?2:role;
  const [open,g]=extra?[0,0]:speech(role,t);
  let pace=opt.walk||0,phase=t*(extra?7:8.4)+i*.81,stride=sin(phase)*pace;
  let y=(opt.y||0)+.078*abs(stride),q=opt.scale||1;
  let skin=a?0xdf925a:m?0xfab877:clerk?0xc88151:[0xd18b5b,0xb5603a,0xeaae76,0xa7633e][i%4];
  let suit=a?sea:m?0xb42c20:clerk?0x403045:[0x009f91,0xfff8da,0xe8b972,0x8e3b6d,0x9b1735,0x194e96][i%6];
  let trim=a?0x005c65:m?0x712335:clerk?0x2a1e29:teak,hair=a?ink:m?0x753015:clerk?0xdbbc91:0x552513;
  const sc=sin(angle),cc=cos(angle);
  function at(l,h,d){return [x+q*(l*cc+d*sc),y+q*h,z+q*(d*cc-l*sc)]}
  function put(c,l,h,d,w,v,f,rx=0,ry=0,rz=0){p(c,...at(l,h,d),w*q,v*q,f*q,rx,angle+ry,rz)}
  for(let s of [-1,1]){
   let dy=.201*max(0,s*stride),dz=.331*stride*s;
   put(ink,s*.159,.085+dy,dz+.043,.234,.143,.326);
   put(white,s*.159,.246+dy*.65,.71*dz,.168,.271,.179,.98*dz);
   put(trim,s*.161,.471+dy*.35,dz*.362,.241,.281,.269,1.47*dz);
   put(trim,s*.158,.331+dy*.51,dz*.593,.183,.089,.207);
  }
  put(suit,0,.657,0,.641,.291,.472);
  put(trim,0,.563,0,.653,.097,.475);
  put(suit,0,1.016,0,.596,.67,.426);
  put(bark,0,.816,0,.611,.084,.445);
  put(gold,.013,.816,.229,.123,.082,.026);
  for(let j=0;j<3;j++)put(gold,0,1.205-.124*j,.223,.049,.047,.022);
  put(white,0,1.377,0,.594,.096,.482);
  if(clerk){
   put(trim,0,.768,-.163,.749,1.293,.421);
   put(white,0,1.25,.247,.239,.221,.032);
   for(let s of [-1,1])put(trim,s*.293,.91,.171,.16,.91,.26);
  }else{
   for(let s of [-1,1]){
    put(white,.114*s,1.311,.226,.212,.119,.062,0,0,.271*s);
    put(trim,.256*s,1.089,.213,.079,.391,.036);
   }
  }
  const nod=.026*sin(t*2.4+i)+.044*g*sin(4.9*t)+.007*cos(6.2*t);
  const yaw=angle+(opt.look||0)+.069*sin(2.08*t+i*3)+.046*g*sin(t*5.3);
  const pitch=(opt.pitch||0)+.061*cos(t*2.08+i)+.033*g*sin(t*6.19);
  const h=1.735+nod,hy=sin(yaw),hx=cos(yaw),sy=sin(pitch),sx=cos(pitch);
  function head(c,u,v,k,w,l,d,rz=0){
   let f=v*sy+k*sx;
   p(c,x+q*(u*hx+f*hy),y+q*(h+v*sx-k*sy),z+q*(-u*hy+f*hx),q*w,q*l,q*d,pitch,yaw,rz);
  }
  put(skin,0,1.428,0,.311,.177,.321);
  head(skin,0,0,0,.623,.612,.558);head(hair,0,.294,-.046,.682,.185,.634);
  head(hair,0,.084,-.246,.659,.421,.156);
  let blink=abs((t+i*.725)%3.13-1.734)<.077;
  for(let d of [-1,1]){
   head(hair,d*.278,.115,.126,.106,.235,.237);
   head(ink,d*.132,.05,.289,.07,blink?.019:.091,.034);
   if(!blink&&!extra)head(white,d*.131+.011,.074,.309,.023,.021,.014);
   head(hair,d*.132,.148+.027*g,.294,.124,.038,.029,.059*d);
   head(skin,d*.329,-.02,.004,.097,.137,.132);
   if(!clerk)head(hair,d*.29,-.046,-.184,.114,.191,.147);
  }
  head(skin,0,-.04,.304,.083,.091,.084);
  let lip=.026+open*.092;
  head(ink,0,-.151-open*.017,.288,.121+.044*open,lip,.027);
  if(open>.45)head(white,0,-.137,.305,.117,.021,.015);
  if(!extra){
   if(clerk){
    head(trim,0,.369,0,.782,.121,.679);
    head(trim,0,.491,0,.61,.171,.576);
   }else{
    head(a?0x026977:clay,0,.368,-.039,.741,.114,.693,.049);
    head(a?sea:red,-.052,.449,-.027,.636,.078,.576,.049);
    head(gold,-.239,.355,.313,.107,.099,.053);
    for(let j=0;j<3;j++)head(hair,-.191+.148*j,.223-j*.027,.258,.141,.124,.081);
   }
  }
  let hand=[];
  for(let s of [-1,1]){
   const shoulder=at(s*.347,1.241,.015),gesture=g*(.66+.34*sin(5.54*t+i+s));
   let lift=gesture*(s===(m?-1:1)?1:.34);
   let rest=at(s*(.41+.09*lift),.773+.384*lift+.053*cos(2.1*t+i)+.162*abs(stride),.135+.394*lift-.4*s*stride);
   let goal=(s===1?opt.r:opt.l)||rest;
   let elbow=lerp(shoulder,goal,.51);
   let reach=hypot(goal[0]-shoulder[0],goal[1]-shoulder[1],goal[2]-shoulder[2])/q;
   let drop=max(.026,.189-.26*max(0,reach-.416));
   elbow[1]-=q*drop;elbow[0]+=q*s*.101*cc;elbow[2]-=q*s*.101*sc;
   beam(p,suit,shoulder,elbow,.212*q);beam(p,white,elbow,goal,.162*q);
   p(suit,...shoulder,.236*q,.246*q,.291*q,0,angle);
   p(trim,...lerp(elbow,goal,.78),.173*q,.153*q,.17*q,0,angle);
   p(skin,...goal,.181*q,.184*q,.191*q,0,angle);hand.push(goal);
  }
  return hand;
 }
 function crowdtown(t){
  if(study||night||crater||end)return;
  for(let j=0;j<9;j++){
   const d=j%2?1:-1;
   let z=ven?-.91+.22*(j%3):-2.63-(j%3)-1.4*sin(t*.41+j),x=d*(2.83+.517*(j%4));
   let walk=abs(cos(t*.41+j))*.607;
   if(j>5||ven){
    x=d*((ven?4.68:3.378)+.259*sin(.55*t+j));z=(j%4)*1.7+2.23+.77*cos(.55*t+j);
   }
   actor(t,j+4,x,z,ven?PI+d*.737:-d*.46+sin(.55*t+j)*.33,{walk,scale:.83+.045*(j%4)});
  }
  for(let j=0;j<7;j++){
   let x=-9+1.24*t+j*.925,y=4.61+.382*(j%4)+sin(t*2+j)*.28,z=-6.1+2*sin(j*4.18)+t*.143;
   p(white,x,y,z,.387,.152,.171);p(white,x+.156,y+.112,z,.132,.115,.143);
   p(honey,x+.251,y+.11,z,.088,.06,.082);
   for(let d of [-1,1])p(white,x,y+.071*sin(t*15+j),z+.211*d,.167,.05,.301,d*sin(t*15+j)*.74);
  }
 }
 // Layered iron spheres, striped Venetian mooring posts and a brass drawtube.
 function iron(x,y,z,r,spin=0,c=navy){
  p(c,x,y,z,1.54*r,1.54*r,1.54*r,0,spin);
  p(c,x,y,z,2*r,.96*r,.96*r,0,spin);
  p(c,x,y,z,.96*r,2*r,.96*r,0,spin);
  p(c,x,y,z,.96*r,.96*r,2*r,0,spin);
  p(0x8aa4b8,x-.237*r,y+.645*r,z+.58*r,.423*r,.334*r,.449*r,0,spin);
 }
 function optics(at,az,elev,length=2.42){
  let axis=V(sin(az)*cos(elev),sin(elev),cos(az)*cos(elev));
  let node=f=>V(...at).addScaledVector(axis,f*length).toArray();
  const hinge=node(.355);
  for(let s=0;s<3;s++){
   const a=s*tau/3;
   beam(p,ochre,[hinge[0]+.601*cos(a),.056,hinge[2]+.601*sin(a)],hinge,.083);
  }
  p(bronze,hinge[0],hinge[1]-.104,hinge[2],.31,.227,.206);
  for(let [i,j,c,w] of [[0,.22,teak,.151],[.2,.71,bronze,.199],[.702,.956,ochre,.24],
   [.01,.038,gold,.234],[.194,.235,gold,.235],[.421,.459,gold,.229],[.673,.714,gold,.268],[.929,.991,gold,.319],[.991,1.014,navy,.256]]){
   beam(p,c,node(i),node(j),w);
  }
  p(blue,...node(0),.121,.124,.134);
  flicker(0xb8ecff,...node(1.018),.105,.105,.041);
  return node(.168);
 }
 function ship(x,y,z,yaw,size,t,main=true){
  function put(c,i,m,n,w,h,d,a=0){
   p(c,x+size*(i*cos(yaw)+n*sin(yaw)),y+size*m,z+size*(n*cos(yaw)-i*sin(yaw)),w*size,h*size,d*size,0,yaw,a);
  }
  for(let i=0;i<4;i++)put(i%2?teak:bark,0,i*.253,0,4.417+.39*i,.27,1.34+i*.177);
  put(gold,0,.91,0,5.841,.102,1.91);
  for(let j=0;j<7;j++)put(ink,-2.41+j*.788,.621,.934,.392,.246,.074);
  for(let s of [-1,1]){
   let h=s===1?4.93:4.31;
   put(ochre,s*1.12,h*.5+.625,0,.117,h,.128);
   for(let i=0;i<5;i++){
    put(main?white:marble,s*1.12,1.41+i*.581,.371*sin(i*.75),2.642-i*.172,.617,.111);
    if(i===2||i===3)put(main?rose:blue,s*1.12,1.41+i*.581,.031+.374*sin(i*.75),.333,.622,.139);
   }
   put(main?rose:lapis,s*1.12-.614,h+.381,.051*sin(t*5),1.238,.467,.061,.115*sin(6*t+s*2.71));
  }
  for(let j=0;j<12;j++)put(white,(j%2?1:-1)*(2.43+.92*abs(sin(2.46*t+j))),.166+.051*sin(j+t*4),.981*cos(j),.751,.115,.167);
 }

 function water(t){
  for(let i=0;i<126;i++){
   let x=-17+(i*17.982%32)+.43*sin(t+i),z=-3.77-i*8.319%16;
   p(i%4?0x26abc6:0x81e5ff,x,-.67+.022*sin(i+t*4),z,.54+.979*abs(cos(i)),.037,.165);
  }
  ship(-7.14+.837*t,-.645+.104*cos(t*2),-13.93+.457*sin(t*.413),.115,1.025,t);
  ship(9.381-.51*t,-.61+.067*sin(t*2),-17.84,-.22,.63,t,false);
  ship(-8.11+.126*t,-.664+.041*sin(t*.7),-6.86,.337,.541,t,false);
 }
 function writing(t){

  let y=.977;
  for(let s of [-1,1]){
   p(red,.501*s,y,.71,1.03,.085,1.066);
   p(white,.501*s,y+.074,.71,.946,.108,1.007);
  }
  if(press){
   for(let j=0;j<4;j++){
    let x=-.624+.104*j;
    p(ochre,x,1.129,.377+j*.213,.097,.019,.084);
    for(let i=0;i<4;i++)p(j===2?bronze:ink,x+[.14,-.12,-.196,.24][i]*(1+.2*sin(j*3+i)),1.126,.379+j*.213,.043,.02,.041);
   }
   for(let j=0;j<6;j++)p(ink,.449,1.127,.373+j*.132,.68-j%2*.126,.019,.027);
   for(let j=0;j<5;j++)p(rose,-.872+j*.144,1.134,.887,.105,.022,.016);
   const h=1.676-.461*sin(PI*2*(t-8.626)/1.866)*step(t,8.521,9.55);
   p(ochre,-3.16,h,-1.77,1.353,.212,.966);
   p(teak,-3.16,h+.776,-1.77,.23,1.772,.238);
   p(red,-3.16+.639*cos(t*2),h+1.466,-1.77+.639*sin(t*2),1.281,.139,.171,0,-t*2);
   book(p,-3.16,1.026,-1.77,blue);
  }else{
   for(let s of [-1,1])for(let j=0;j<6;j++)p(ink,s*.498,1.134,.401+j*.124,.61+(j%3)*.061,.022,.026);
   const u=step(t,6.163,7.331)*(1-step(t,8.041,8.719));
   beam(p,white,[.394,1.13,.139],[.628,1.573+u*.137,.283],.067);
   p(ink,.394,1.177,.139,.176,.186,.161);
  }
 }

 function stage(t){
  let gesture=(a,b,c,d)=>step(t,a,b)*(1-step(t,c,d));
  crowdtown(t);
  if(pisa){
   const lift=gesture(1.174,3.953,8.17,9.81),weigh=gesture(4.181,4.912,6.8,7.6);
   let x=-.48+.141*lift,y=1.157+.224*lift+.052*weigh*sin(4.39*t),y2=1.092+.237*lift;
   let left=[x-.318-.133*lift,y,.72],right=[x+.334,y2,.72];
   iron(...left,.207,t*.32);iron(...right,.143,-t*.36,0x3e4a65);
   actor(t,'a',-.476,0,.119,{r:[right[0],y2-.128,.628],l:[left[0],y-.173,.648],
    pitch:.236-.21*lift,look:.647*(1-weigh)+.12*weigh});
   const enter=step(t,0,2.271),ask=gesture(13.993,14.56,16.1,16.89);
   actor(t,'b',2.861-1.51*enter,-1.81+2.17*enter,-1.107+.344*enter,
    {walk:sin(PI*enter),pitch:.126,look:-.211,l:ask>.01?[.829,1.032+.529*ask,.637]:null});
  }
  if(pad){
   const lift=gesture(5.42,7.441,10.51,12.821),op=.28+.51*lift+.15*sin(t*2.413)*lift;
   const x=-.427,y=1.034+.541*lift,z=.697-.186*lift;
   let tip=[];
   for(let s of [-1,1]){
    let B=[x+s*.597*sin(op),y-.533*cos(op)*lift,z+.374*(1-lift)];
    beam(p,ochre,[x,y,z],B,.087);
    p(gold,...B,.11,.096,.096);tip.push(B);
    for(let k=1;k<=7;k++)p(white,...lerp([x,y,z],B,k/8),.033,.025,.096);
   }
   p(gold,x,y,z,.183,.149,.172);
   actor(t,'a',-.497,-.163,.217,{r:lerp([x,y,z],tip[1],.86),l:lerp([x,y,z],tip[0],.86),look:.451+.161*lift,pitch:.185-.139*lift});
   let q=step(t,11.156,13.418),w=step(t,12.61,14.694);
   actor(t,'b',1.355+.752*w,-.036-.976*w,-.821+.623*q,
    {walk:sin(PI*w),look:-.223,l:[1.016+.716*w,1.002+.526*q,.319-.653*w]});
  }
  if(ven||night){
   if(ven)water(t);
   const look=ven?gesture(5.73,9.38,12.91,15.766):roof?step(t,3.7,7.15):1;
   const pitch=ven?.019+.021*sin(t*.918):.086+.307*look;
   let az=PI+(ven?.611-.065*t:-.028*look);
   let side=ven?1:-1;
   const approach=ven?look:roof?1-step(t,13.112,14.257):venus?1-step(t,12.47,13.89):sat?.13:1;
   let x=side*(1.242-.985*approach),z=.3+.326*approach,tip=[side*.149,1.786,.283];
   let scope=optics(tip,az,pitch);
   let observer=ven?'b':'a',friend=ven?'a':'b';
   actor(t,observer,x,z,side*(-.887-1.994*approach),{look:-.167*side*approach,pitch:-.43*pitch,walk:sin(PI*approach),
     l:lerp([x-.146,.946+.049*sin(4*t),z+.171],scope,approach)});
   let point=ven?gesture(6.155,6.921,9.012,9.774):roof?gesture(13.956,14.414,16.281,17.53):.31;
   let j=-side*(1.516-.169*sin(t*.422)),f=.136+.071*sin(.662*t);
   actor(t,friend,j,f,side*(.95+.791*point),{look:side*.132,pitch:.066-.372*point,
     l:[j+side*.456,1.009+.751*point,.206-.528*point]});
   if(night){
    book(p,-2.48,1.029,.51,red);
    p(white,-2.016,1.123,.368,.126,.322,.118);
    flicker(gold,-2.016,1.339+.01*sin(8*t),.368,.094,.147,.085);
   }
  }
  if(press||talk){
   writing(t);
   const show=press?gesture(3.79,4.91,8.17,8.838):gesture(9.21,9.88,13.11,13.7);
   const peer=press?gesture(0,.72,2.92,3.79):gesture(13.83,14.52,16.35,17.142);
   let tip=[-.785+.506*step(t,4.569,7.921),1.203,.899];
   actor(t,'a',-.935,-.083,.434,{look:.39+.27*sin(t*.89),pitch:.311-.178*show,
    r:lerp([-.717,1.235,.413],tip,show)});
   actor(t,'b',.946,-.03,-.461,{look:-.453,pitch:.291-.183*peer,
    l:lerp([.751,1.28,.316],[.263,1.351,.643],peer)});
   if(talk){
    let walk=step(t,.38,5.619),hand=gesture(5.8,6.637,8.32,8.826);
    actor(t,'c',-2.43+2.542*walk,-3.001+2.239*walk,.719-.977*walk,
      {walk:sin(PI*walk),look:.21*sin(t*1.176),pitch:.087+.28*hand,
       r:walk>.98?[.339,1.147+.294*hand,-.106+.208*hand]:null});
   }else{
    actor(t,5,-4.19,-1.046,2.36,{l:[-3.767,1.24+.27*cos(t*2.12),-1.236]});
   }
  }
  if(trial){
   const slide=step(t,.173,1.724),take=step(t,1.053,2.539);
   const x=-.92+1.198*slide,y=1.029,z=.842-.56*take;
   book(p,x,y,z,red,.061);
   const seal=gesture(11.302,13.211,13.843,14.731),stamp=step(t,13.018,13.352);
   const hand=[.783-.503*seal,1.226+.521*seal-.345*stamp*seal,.249];
   p(teak,hand[0],hand[1]-.124,.278,.099,.306,.106);
   p(bronze,hand[0],hand[1]-.251,.278,.184,.081,.194);
   if(stamp>.65)p(rose,x,y+.107,z,.186,.041,.184);
   actor(t,'c',.7,-.272,-.536,{look:-.111,pitch:.137+.135*seal,l:hand,
     r:[1.028,1.214+.221*sin(t*2.07),.236]});
   let exit=step(t,14.238,17.988),ask=gesture(2.217,2.916,4.57,5.322);
   actor(t,'a',-1.31-.99*exit,.36+2.027*exit,.843-.943*exit,
    {walk:sin(PI*exit),pitch:.034+.288*exit,look:.217,
     r:lerp([-.914,1.177+.267*ask,.794],[-1.956,1.054,2.739],exit)});
   for(let s of [-1,1]){
    actor(t,s>0?6:5,2.719*s,-1.836,-s*.471,{scale:.945});
    let u=step(t,5.54,8.617);
    p(bark,s*(3.31-2.147*u),2.525,-4.19,2.274,5.051,.216);
    for(let j=0;j<4;j++)p(bronze,s*(3.31-2.147*u),.529+j*1.237,-4.044,2.291,.171,.11);
    p(gold,s*(2.507-2.121*u),2.144,-3.95,.156,.179,.116);
   }
  }
  if(end){
   const roll=clamp((t-3.83)/5.791),u=roll**2;
   const fall=clamp((t-13.948)/1.235),d=3.26*fall**2;
   let x=-2.348+4.671*u,y=1.706-.927*u;
   iron(x,y,.875,.159,7.389*u);
   for(let s of [-1,1]){
    const r=s===1?.119:.221;
    iron(.416*s,3.54+r-d,-1.116,r,.57*fall);
   }
   let follow=step(t,4.123,9.744),back=step(t,9.874,12.97),watch=step(t,10.036,11.95);
   actor(t,'a',-2.362+.731*follow,-.012-1.218*back,.662+.571*back,
    {look:.173*follow,pitch:.12+.326*u-.803*watch+.772*fall,walk:sin(PI*back),
     r:lerp([-2.219,1.636-.716*step(t,3.73,4.645),.648-.34*step(t,3.73,4.645)],[-1.224,1.941-.534*fall,-1.186],.28*follow+.72*back)});
   actor(t,'b',1.862,-.18-.829*back,-.853-.396*back,{look:-.116,pitch:.093+.353*u-.781*watch+.712*fall,walk:sin(PI*back)});
   if(t>15.18)for(let i=0;i<12;i++){
    let a=tau*i/12,tau1=clamp((t-15.18)/.644);
    p(white,.416*(i%2?1:-1)+.384*cos(a)*tau1,.334+.239*sin(PI*tau1),-1.12+sin(a)*.29*tau1,.071*(1-tau1),.081*(1-tau1),.075*(1-tau1));
   }
  }
 }
 function isMap(t){
  return crater||lights&&t>=4.27||sat&&t>=2.32||press&&t>=13.38||venus&&t<12.93;
 }
 function update(t){
  const chart=isMap(t);
  world.visible=!chart;space.visible=chart;scene.background=chart?voidSky:sky;scene.fog=chart?null:fog;
  if(chart)cosmos(t);
  else{stage(t);done();lit()}
 }
 // Explicit cuts change the scale of the observation. Within each shot the
 // dolly has eased keyframes and can be driven directly by a scrubber.
 function camera(t){
  function shot(a,b,u,v,k,l,f=42,h=f){
   let q=step(t,a,b);
   return {eye:lerp(u,v,q),target:lerp(k,l,q),fov:mix(f,h,q)};
  }
  const two=[0,1.34,.12],A=[-.51,1.513,.371],B=[1.113,1.532,.261];
  if(pisa){
   if(t<4.017)return shot(0,4.01,[3.04,3.39,7],[1.52,2.034,4.689],[0,1.941,-.43],[.38,1.444,.171],46,43);
   if(t<8.691)return shot(4,8.69,[-1.48,1.984,3.696],[-.106,1.949,3.073],A,[-.399,1.521,.477],39,38);
   if(t<13.731)return shot(8.7,13.73,[2.26,1.282,4.51],[1.955,1.04,4.04],[.164,1.683,-.482],[-.24,1.88,-.478],51,48);
   return shot(13.73,18,[-.156,1.739,3.367],[.357,1.86,3.14],B,[.782,1.476,.286],43,41);
  }
  if(pad){
   if(t<7.45)return shot(0,7.45,[3.711,3.71,6.344],[.766,1.923,4.725],[.137,1.614,-.34],[0,1.521,.214],49,44);
   if(t<11.642)return shot(7.45,11.64,[.376,1.827,3.751],[-1.02,1.965,3.465],A,[-.516,1.382,.343],38,38);
   return shot(11.64,18,[2.169,1.72,3.812],[3.581,2.123,3.415],[1.166,1.453,.159],[1.53,1.514,-.49],42,46);
  }
  if(ven){
   if(t<5.815)return shot(0,5.81,[2.671,3.47,6.245],[2.237,2.32,4.735],[0,1.756,-3.1],[0,1.38,.006],48,43);
   if(t<9.17)return shot(5.81,9.17,[-.457,2.067,3.411],[-2.739,1.833,3.774],[-.679,1.43,.088],[-.468,1.44,.102],45);
   if(t<11.43)return shot(9.17,11.43,[2.241,1.953,-2.066],[1.239,1.79,-1.151],[.237,1.639,.42],[.222,1.734,.517],38);
   if(t<14.017)return shot(11.43,14.02,[-1.116,2.076,-3.231],[2.376,2.128,-4.37],[2.126,1.938,-13.43],[4.156,2.154,-13.8],43,43);
   return shot(14.017,18,[-3.71,2.86,4.08],[-4.951,4.16,6.44],[.45,1.47,-1.737],[.611,1.821,-2.16],44,47);
  }
  if(roof){
   if(t<4.06)return shot(0,4.06,[.952,2.135,4.112],[.264,1.831,3.618],[.813,1.571,.232],[.829,1.481,.33],42);
   if(t<7.912)return shot(4.06,7.91,[-2.143,1.962,-2.602],[-2.868,1.661,-.839],[-.18,1.537,.391],[-.243,1.641,.371],39);
   if(t<13.961)return shot(7.91,13.96,[2.512,1.67,4.816],[.669,1.883,3.515],[0,2.226,-2.4],[.125,2.86,-2.4],49,48);
   return shot(13.96,18,[1.763,1.882,3.661],[.139,1.851,3.094],[-.923,1.411,.194],[-1.007,1.412,.317],43,43);
  }
  if(crater){
   if(t<8.93)return shot(0,8.932,[-1.88,2.064,5.368],[-.38,3.381,4.178],[.31,1.21,-1.62],[.382,.982,-1.023],51,47);
   return shot(8.93,18,[4.912,4.518,4.991],[1.39,8.42,6.941],[.22,.61,-.783],[.411,.514,-.177],51,52);
  }
  if(lights||sat){
   let at=sat?2.32:4.27;
   if(sat&&t<at)return shot(0,at,[1.493,2.127,4.847],[.106,1.971,4.072],[-.332,1.48,.18],[-.413,1.453,.184],42);
   if(t<at)return shot(0,at,[-2.937,1.651,-2.167],[-2.41,1.787,-1.163],[-.04,1.427,.331],[-.18,1.627,.417],41);
   if(sat&&t>6.53)return shot(6.53,18,[0,.331,8.32],[5.911,8.03,5.143],[0,0,0],[0,0,0],42,51);
   return shot(at,sat?6.53:18,[0,.04,9.1],[.046,.331,8.32],[0,0,0],lights?[-.79,0,0]:[0,0,0],42);
  }
  if(press){
   if(t<4.01)return shot(0,4.01,[-1.71,2.797,4.184],[.381,2.176,3.542],two,[.31,1.324,.482],43);
   if(t<8.889)return shot(4.01,8.889,[.375,3.34,1.576],[-.314,2.874,1.354],[-.025,1.096,.681],[-.158,1.081,.721],38,41);
   if(t<13.38)return shot(8.89,13.38,[-2.143,2.613,2.47],[-2.131,1.841,1.975],[-2.987,1.722,-1.253],[-3.149,1.707,-1.429],46,44);
   return shot(13.38,18,[2.29,2.457,6.504],[.821,3.311,5.86],[0,0,0],[0,0,0],42,44);
  }
  if(venus){
   if(t<12.93)return shot(6.749,9.3,[.05,.21,5.862],[.56,6.621,7.78],[0,0,0],[0,0,0],41,48);
   return shot(12.93,18,[2.49,2.31,4.629],[-1.01,2.031,4.478],[.27,1.44,.347],[-.379,1.433,.291],45);
  }
  if(talk){
   if(t<5.916)return shot(0,5.92,[3.512,3.33,5.113],[1.995,2.207,4.372],[0,1.59,-.433],two,47,43);
   if(t<9.02)return shot(5.92,9.02,[.802,1.819,2.951],[-.572,1.957,2.882],[.19,1.551,-.644],[.111,1.587,-.622],38);
   if(t<13.84)return shot(9.02,13.84,[.299,2.113,3.229],[-1.37,1.956,3.425],[-.619,1.485,.047],[-.45,1.443,.154],39);
   return shot(13.84,18,[-.282,2.12,3.413],[.341,1.908,2.899],[.69,1.472,.157],[.622,1.473,.172],39);
  }
  if(trial){
   if(t<5.16)return shot(0,5.16,[2.29,2.48,4.437],[-.39,1.922,4.183],[.195,1.419,.322],[-.473,1.44,.201],43);
   if(t<12.1)return shot(5.16,12.1,[-1.1,1.346,6.748],[2.334,2.892,7.653],[0,1.853,-.536],[0,1.811,-.544],47);
   if(t<14.14)return shot(12.1,14.14,[-.569,2.149,2.364],[-.127,1.957,2.172],[.319,1.32,.283],[.311,1.225,.288],37);
   return shot(14.14,18,[1.38,2.22,4.747],[-.32,1.921,5.782],[-.326,1.357,.175],[-1.062,1.293,1.124],44);
  }
  if(t<3.136)return shot(0,3.136,[1.217,2.76,6.284],[.114,2.16,5.681],[0,1.71,0],[0,1.652,.224],46);
  if(t<9.963){
   const u=clamp((t-3.83)/5.791)**2,x=-2.341+4.67*u,h=1.54-.919*u;
   return {eye:[x+.657,h+.875,3.21],target:[x,h+.111,.84],fov:38};
  }
  if(t<13.561)return shot(9.963,13.56,[-2.224,2.89,5.551],[.731,2.379,5.799],[0,2.094,-.521],[0,1.974,-.617],44);
  if(t<15.888){
   const h=3.688-3.169*clamp((t-13.948)/1.235)**2;
   return {eye:[.219,h+.183,.368],target:[.039,h,-1.182],fov:42};
  }
  return shot(15.888,18,[-1.641,1.49,4.336],[.113,2.031,6.352],[.09,1.202,-.41],[0,1.689,-.517],46);
 }
 update(0);
 return {update,camera,floor:0,radius:[1.31,crater?18:13]};
};
