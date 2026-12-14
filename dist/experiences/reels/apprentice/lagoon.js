// The ship, stone loggia, campanili, roofs and sky share the same lens.
// In the merchant-ship insert the camera enters the optical axis of the tube.
const atmosphere=`
  uniform float night,clock;
  varying vec3 point;
  float hash(vec2 p){vec3 s=fract(p.xyx*.1031);s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
  float noise(vec2 p){
    vec2 r=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(r),hash(r+vec2(1.,0.)),f.x),
      mix(hash(r+vec2(0.,1.)),hash(r+1.),f.x),f.y);
  }
  float fbm(vec2 p){
    mat2 m=mat2(1.6,1.38,-1.38,1.6);
    return .51*noise(p)+.26*noise(m*p)+.14*noise(m*m*p)+.09*noise(m*m*m*p);
  }
`;
const skyFragment=atmosphere+`
  void main(){
    vec3 d=normalize(point-cameraPosition);
    vec2 p=vec2(atan(d.x,d.z),d.y);
    float h=max(0.,d.y);
    float mist=exp(-h*4.89);
    float vapor=fbm(p*vec2(2.414,14.)+clock*.012);
    float veil=fbm(p*vec2(5.,38.)+vapor*.53);
    vec3 sunset=mix(vec3(.235,.459,.841),vec3(2.47,1.063,.396),mist);
    float r=length(d-normalize(vec3(-.36,.101,1.)));
    sunset+=vec3(1.,.628,.205)*(.178/(.015+r*r*6.)+8.*(1.-smoothstep(.032,.037,r)));
    sunset=mix(sunset,vec3(1.241,.813,.552),.54*smoothstep(.46,.716,veil));
    float gas=fbm(p*8.+fbm(p*16.));
    float path=exp(-abs(d.y+.48*d.x-.348+.172*(gas-.5))*11.);
    vec3 midnight=vec3(.0025,.007,.027)+mist*vec3(.117,.096,.181);
    midnight+=path*mix(vec3(.015,.079,.239),vec3(.198,.08,.086),gas)*gas;
    vec2 stars=p*101.;
    float intensity=pow(hash(floor(stars)),14.);
    float radius=length(fract(stars)-.5);
    midnight+=intensity*vec3(.917,.864,1.12)*exp(-radius*radius*172.)*(.47+.21*sin(3.*clock+intensity*57.));
    gl_FragColor=vec4(mix(sunset,midnight,night),1.);
  }`;
const water=atmosphere+`
  float swell(vec2 p){
    return .129*sin(p.y*2.43+clock*1.57)+.56*fbm(p*vec2(.448,2.87)+vec2(clock*.11,clock*.74));
  }
  void main(){
    vec2 p=point.xz;
    float wave=swell(p),dx=swell(p+vec2(.039,0.)),dy=swell(p+vec2(0.,.033));
    vec3 normal=normalize(vec3((wave-dx)*9.,1.,(wave-dy)*5.));
    vec3 v=normalize(cameraPosition-point),r=reflect(-v,normal);
    float fresnel=pow(1.-max(.0,dot(v,normal)),4.);
    vec3 sun=normalize(vec3(-.36,.103,1.));
    float sparkle=max(.0,dot(r,sun));
    vec3 c=mix(vec3(.025,.139,.132),vec3(.78,.46,.273),fresnel);
    c+=vec3(1.,.686,.223)*(.655*pow(sparkle,21.)+6.3*pow(sparkle,310.));
    c=mix(c,vec3(.981,.579,.304),.76*smoothstep(28.,85.,length(p)));
    gl_FragColor=vec4(mix(c,c*vec3(.027,.059,.126),night),1.);
  }`;
export async function lagoon(A,parent){
  const {T,P,TAU,group,box,panel,mesh,rod,ring,lathe,ball,material,flat,freeze,
    gold,aged,wood,oak,black,marble,onyx,limestone,leather,ivory,velvet,linen,tile}=A;
  const {sin,cos}=Math,root=group(parent),balcony=group(root),coast=group(root),ship=group(root);
  const clock={value:0},night={value:0};
  const uniforms={clock,night};
  const vertexShader=`
    varying vec3 point;
    void main(){
      point=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
    }`;
  const sky=A.shader({uniforms,vertexShader,fragmentShader:skyFragment,side:T.BackSide,depthWrite:false});
  const dome=mesh(root,new T.SphereGeometry(155,60,36),sky);
  dome.castShadow=false;dome.renderOrder=-50;
  const ocean=A.shader({uniforms,vertexShader,fragmentShader:water});
  const sea=mesh(root,new T.PlaneGeometry(184,184),ocean,0,-3.219,0);
  sea.rotation.x=-P/2;sea.castShadow=false;
  const moonTexture=await new T.TextureLoader().loadAsync(new URL('selene.webp',import.meta.url).href);
  moonTexture.colorSpace=T.SRGBColorSpace;
  const silver=flat(0xffffff,{map:moonTexture,fog:false});silver.color.multiplyScalar(2.14);
  const moon=mesh(root,new T.SphereGeometry(7.93,84,42,-P/2),silver,18,24.896,83);
  moon.rotation.y=P;moon.castShadow=false;
  A.halo(moon,0,0,-6.927,52,0x61b3ff,.264);
  const glass=flat(0xffb55c);
  const patina=material(0x46716e,{metalness:.235,roughness:.623});
  const plaster=[0xb36848,0xe3a079,0xf3d198,0xba593f].map(c=>A.finish('plastered_wall_02',c));
  for(let i=-5;i<=5;i++)for(let j=-4;j<2;j++)
    box(balcony,i%2===0?marble:limestone,i*.798,-.121,j*.798,.797,.242,.797);
  box(balcony,limestone,0,-1.621,-1.171,8.58,2.889,4.512);
  for(const h of [.092,.844])box(balcony,marble,0,h,1.249,8.82,.146,.252);
  for(let i=-12;i<=12;i++){
    const x=.351*i;
    lathe(balcony,limestone,x,0,1.249,[[.142,.087],[.212,.091],[.263,.056],[.373,.101],
      [.425,.1],[.456,.065],[.655,.037],[.708,.066],[.791,.093]],14);
  }
  for(const d of [-1,1]){
    lathe(balcony,limestone,d*3.674,0,1.049,[[0,.401],[.112,.407],[.216,.321],
      [.289,.239],[3.167,.203],[3.261,.292],[3.398,.299],[3.551,.418]]);
    for(const h of [.248,3.222])ring(balcony,aged,d*3.674,h,1.049,.287,.018).rotation.x=P/2;
    box(balcony,marble,3.681*d,3.602,1.049,.903,.194,.922);
    for(let j=0;j<13;j++){
      const a=(j+.5)*P/26;
      const block=box(balcony,j%2?marble:limestone,d*3.68*cos(a),3.595+3.673*sin(a),1.053,.531,.45,.74);
      block.rotation.z=d*a;
    }
  }
  // A continuous waterfront, with relief arches at street level and a second
  // row of taller towers visible between the tiled roofs.
  function house(x,z,a,w,h,k){
    const hut=group(coast,x,-3.31,z);hut.rotation.y=a+P;
    box(hut,plaster[k%4],0,h*.5,0,w,h,3.92);
    for(const d of [-1,1])box(hut,tile,0,h+.51,d*1.038,w+.32,.186,2.392).rotation.x=d*.475;
    box(hut,marble,0,h,0,w+.329,.22,4.301);
    box(hut,marble,0,1.986,2.013,w,.122,.16);
    if(k%3)box(hut,plaster[k%4],.741,h+1.055,.259,.284,1.51,.466);
    for(let i=-1;i<=1;i++)for(let j=0;j<Math.floor(h/1.83);j++){
      const x=i*w*.304,y=1.023+1.81*j;
      const m=(i+j*3+k)%4===0?glass:onyx;
      box(hut,m,x,y,1.979,.541,1.071,.05);
      box(hut,limestone,x,y-.563,2.026,.659,.094,.136);
      box(hut,wood,x,y,2.032,.052,1.075,.081);
      box(hut,wood,x,y+.157,2.032,.54,.052,.073);
      ring(hut,marble,x,y+.484,2.021,.298,.043,P,12);
    }
    if(k%11===0){
      const top=h+7.735;
      box(hut,tile,0,h+3.78,0,1.62,7.741,1.62);
      for(const hh of [top-1.68,top-.062,top+.178])box(hut,marble,0,hh,0,2.08,.149,2.08);
      for(const d of [-1,1])for(const r of [-1,0,1]){
        box(hut,glass,.484*r,top-.881,d*.826,.316,1.27,.041);
        box(hut,glass,d*.826,top-.881,.484*r,.041,1.27,.316);
      }
      rod(hut,patina,[0,top+.26,0],[0,top+3.67,0],1.325,0,4).rotation.y=P/4;
      rod(hut,gold,[0,top+3.353,0],[0,top+4.153,0],.036);
    }
    if(k%9===0){
      const top=h+2.54;
      rod(hut,marble,[0,h,0],[0,top,0],2.234,2.239,16);
      const roof=ball(hut,patina,0,top,0,2.244);
      roof.scale.y=2.417;
      for(const y of [top-1.99,top-.124])ring(hut,aged,0,y,0,2.286,.064).rotation.x=P/2;
      rod(hut,marble,[0,top+2.21,0],[0,top+2.98,0],.36,.36,8);
      rod(hut,patina,[0,top+2.991,0],[0,top+3.632,0],.503,0,8);
    }
  }
  for(let i=0;i<51;i++){
    const a=TAU*(i+.31)/51,r=(cos(a)>.71?48.28:31.1)+1.61*sin(i*19);
    house(r*sin(a),r*cos(a),a,4.234+1.414*cos(i*21),4.81+1.307*sin(i*42),i);
  }
  freeze(balcony,false);freeze(coast,false);
  const fabric=material(0xf2ddac,{side:T.DoubleSide,roughness:.892});
  function sail(node,y,x,w,h,id){
    const cloth=new T.PlaneGeometry(1,1,27,18),p=cloth.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),c=cos(u*P),b=cos(v*P);
      p.setXYZ(i,u*w*(1-.169*v),v*h-.139*c,.332*c*b+.033*sin(u*41+id));
    }
    cloth.computeVertexNormals();mesh(node,cloth,fabric,x,y,.05);
    rod(node,wood,[x-.554*w,y+h*.5,.029],[x+.554*w,y+h*.5,.029],.041);
    for(const d of [-1,1])rod(node,black,[x+d*w*.51,y+h*.5,.03],[x+d*w*.52,y-h*.5,.034],.009);
  }
  for(let j=0;j<10;j++){
    const x=(j-4.5)*.508,k=Math.abs(x/2.66);
    const h=.869+.326*k*k,d=1.604-.948*k*k;
    box(ship,wood,x,h*.5,0,.53,h,d);
    box(ship,aged,x,h-.086,0,.53,.044,d+.03);
    box(ship,oak,x,h-.338,0,.53,.065,d+.037);
    box(ship,black,x,h-.211,d*.501,.112,.089,.018);
    rod(ship,aged,[x,h,d*.493],[x,h+.21,d*.493],.019);
  }
  rod(ship,oak,[1.566,.768,0],[3.73,1.589,0],.068,.029);
  for(const [x,h] of [[-1.27,3.46],[.212,4.899],[1.418,3.874]]){
    rod(ship,oak,[x,.409,0],[x,h,0],.074,.034);
    for(const d of [-1,1])for(const s of [-1,1])
      rod(ship,black,[x,h-.289,0],[x+.85*d,.854,.62*s],.009);
    box(ship,velvet,x-.268,h-.114,0,.522,.213,.014);
    sail(ship,(h+1.345)*.5,x,x===.212?1.706:1.169,(h-1.27)*.607,x*5);
    sail(ship,h-.589,x,1.061,.699,x*15);
  }
  freeze(ship,false);
  const lamps=group(root);
  for(const x of [-1.496,1.937]){
    lathe(lamps,aged,x,.916,1.237,[[0,.134],[.064,.142],[.133,.076],[.226,.114],[.278,.165]]);
    rod(lamps,A.light,[x,1.18,1.239],[x,1.504,1.239],.133,.166,8);
    for(let k=0;k<8;k++){
      const a=k*P/4;
      rod(lamps,gold,[x+.13*sin(a),1.18,1.239+.13*cos(a)],[x+.174*sin(a),1.511,1.239+.174*cos(a)],.01);
    }
    rod(lamps,aged,[x,1.51,1.239],[x,1.726,1.239],.213,0,8);
    A.halo(lamps,x,1.343,1.081,1.78,0xff9e38,1.13);
  }
  return {root,moon,ship,dispose:()=>moonTexture.dispose(),pose(t,eye){
    const isNight=t>=54;
    night.value=+isNight;clock.value=t;dome.position.copy(eye.position);
    moon.visible=lamps.visible=isNight;ship.visible=!isNight;
    glass.color.set(isNight?0xff9238:0x604c31).multiplyScalar(isNight?4.6:.656);
    ship.position.set((t-51.6)*.757,-3.27+.057*sin(t*1.88),22.5-(t-51)*.36);
    ship.rotation.set(.024*sin(2.135*t),.297,.039*sin(1.266*t));
    balcony.visible=t<50.2||isNight;
  }};
}
