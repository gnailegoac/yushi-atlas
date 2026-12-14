// Film plates for the optical inserts. All animation is a function of absolute
// time, including the shutter sample, so a seek produces the same exposure.
const glsl=String.raw;
const math=glsl`
  uniform vec3 sun;
  uniform float clock;
  float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 uv){
    vec2 i=floor(uv),f=fract(uv);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
      mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  float fbm(vec2 p){
    mat2 r=mat2(1.61,1.32,-1.32,1.61);
    return noise(p)*.51+noise(r*p)*.26+noise(r*r*p)*.15+noise(r*r*r*p)*.08;
  }
`;
const solid=glsl`
  varying vec3 N,P;
  varying vec2 st;
  void main(){
    st=uv;
    N=mat3(modelMatrix)*normal;
    P=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }
`;
// 64 x 64 degrees of LRO topography. In the local frame, east is +X,
// the normal at Tycho is +Y and north is -Z. Distances are kilometres.
const chart=glsl`
  uniform sampler2D dem;
  uniform sampler2D tycho;
  varying vec2 st;
  varying vec3 P,N;
  float altitude(vec2 p){return (texture2D(dem,p).r*255.-128.)*.048;}
  vec2 summit(vec2 p){return p*8.-vec2(3.375,1.75);}
  float weight(vec2 uv){
    vec2 edge=abs(uv-.5);
    return 1.-smoothstep(.411,.496,max(edge.x,edge.y));
  }
  const float radius=1737.4;
  const float ref=-.75538;
  mat3 tangent(vec2 p){
    float a=radians(p.x*64.-30.64);
    float b=radians(p.y*64.-61.)-1.5707963;
    vec3 east=vec3(cos(a),-cos(ref)*sin(a),-sin(ref)*sin(a));
    vec3 radial=vec3(sin(a),cos(ref)*cos(a),sin(ref)*cos(a));
    vec3 pole=vec3(0.,sin(ref),-cos(ref));
    return mat3(east,cos(b)*pole-sin(b)*radial,sin(b)*pole+cos(b)*radial);
  }
`;
const terrainVertex=chart+glsl`
  void main(){
    vec2 v=uv*2.-1.;
    vec2 focus=vec2(30.64/64.,17.72/64.);
    st=focus+mix(focus,1.-focus,step(vec2(0.),v))*v*(.176+.824*v*v);
    N=tangent(st)[1];
    vec2 peak=summit(st);
    float z=(texture2D(tycho,peak).b*255.-128.)/24.;
    P=(radius+mix(altitude(st),z,weight(peak)))*N-vec3(0.,radius,0.);
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }
`;
const terrain=math+chart+glsl`
  uniform sampler2D lunar;
  void main(){
    mat3 frame=tangent(st);
    vec3 eye=normalize(cameraPosition-P);
    vec2 pixel=vec2(1./2304.,0.);
    vec2 spacing=.842*vec2(cos(radians(st.y*64.-61.)),1.);
    vec2 slope=.5*vec2(altitude(st+pixel)-altitude(st-pixel),
      altitude(st+pixel.yx)-altitude(st-pixel.yx))/spacing;
    // Precomputed, latitude-corrected SLDEM2015 derivatives retain the
    // terraces and fissures too small to represent in the horizon mesh.
    vec2 detail=summit(st);
    vec3 ridge=texture2D(tycho,detail).rgb;
    slope=mix(slope,(ridge.rg-.5)*1.889,weight(detail));
    vec2 rock=st*6200.;
    float sand=fbm(rock),crags=fbm(rock*.23);
    slope+=vec2(sand-.5,fbm(rock.yx)-.5)*(.092+.21*length(slope));
    vec3 normal=normalize(frame*vec3(-slope.x,1.,slope.y));
    vec3 L=sun*frame;
    vec2 walk=vec2(L.x,-L.z)*pixel.x/spacing;
    float floorH=mix(altitude(st),(ridge.b*255.-128.)/24.,weight(detail)*.48);
    float cover=-1.;
    // Trace the sunlight over curved terrain. A growing step traverses the
    // distant ridges without undersampling the lip nearest the camera.
    float range=1.83;
    for(int i=0;i<16;i++){
      float h=altitude(st+walk*range);
      cover=max(cover,(h-floorH)/range-range/(2.*radius));
      range=range*1.295+.14;
    }
    float visibility=smoothstep(cover-.043,cover+.029,L.y);
    float incident=max(0.,dot(normal,sun));
    float mu=max(.0,dot(normal,eye));
    float diffuse=.84*sqrt(incident)+.24*incident/(.064+incident+mu);
    vec3 regolith=texture2D(lunar,st).rgb*(.793+.268*crags+.158*sand);
    vec3 earthshine=vec3(.129,.182,.267)*(.583+.47*mu);
    vec3 light=earthshine+visibility*diffuse*vec3(1.534,1.41,1.31);
    float fog=smoothstep(38.,540.,length(cameraPosition-P));
    vec3 c=mix(regolith*light,vec3(.143,.171,.212),fog*.31);
    vec3 shoulder=max(vec3(.0),c-.638);
    gl_FragColor=vec4(c-shoulder+shoulder/(1.+shoulder*2.27),1.);
  }
`;

const world=math+glsl`
  varying vec3 N,P;
  varying vec2 st;
  uniform sampler2D image;
  uniform vec3 dye;
  uniform float gas,acid;
  uniform vec4 eclipses[4];
  void main(){
    vec3 n=normalize(N),e=normalize(cameraPosition-P);
    float mu=clamp(dot(n,e),0.,1.),d=dot(n,sun);
    vec2 p=st;
    if(gas>.5){
      float curl=sin(68.*st.y+1.7*noise(st*vec2(28.,41.)));
      p.x+=curl*.0013*sin(clock*.46)+.002*sin(clock*.27+st.y*29.);
      p.y+=.00047*sin(91.*p.x+clock*.23);
    }
    vec3 albedo=texture2D(image,p).rgb*dye;
    float height=fbm(p*vec2(1350.,701.));
    float eddies=fbm(vec2(8.*p.x,25.*p.y)+.1*height);
    if(gas>.5){
      vec3 blur=(texture2D(image,p+vec2(.002,0.)).rgb+texture2D(image,p-vec2(.002,0.)).rgb
        +texture2D(image,p+vec2(0.,.003)).rgb+texture2D(image,p-vec2(0.,.003)).rgb)*dye*.25;
      albedo+=(albedo-blur)*.943;
      albedo=mix(vec3(dot(albedo,vec3(.31,.61,.08))),albedo,1.225);
    }
    if(acid>.5){
      float detail=fbm(vec2(p.x*44.,p.y*124.+.6*eddies)+clock*.009);
      albedo=mix(albedo,vec3(1.,.907,.749),.61)*(.558+.294*detail+.324*eddies);
    }
    albedo*=.925+.15*height;
    float shadow=1.;
    if(gas>.5){
      for(int i=0;i<4;i++){
        vec3 v=eclipses[i].xyz-P;
        float r=eclipses[i].w,z=dot(v,sun);
        shadow*=1.-.92*step(.0,z)*(1.-smoothstep(r*.82,r*1.13,length(v-z*sun)));
      }
    }
    float light=pow(smoothstep(-.045,.37,d)*max(.0,d),.448);
    float rim=pow(1.-mu,3.);
    vec3 c=albedo*(vec3(.053,.079,.133)+vec3(1.166,1.102,1.043)*light*shadow);
    vec3 haze=mix(vec3(.45,.717,1.),vec3(1.,.72,.293),acid);
    float atmosphere=gas+acid;
    c+=haze*rim*(.055+atmosphere*(.167+.571*smoothstep(-.175,.48,d)));
    c+=acid*vec3(1.,.825,.479)*pow(1.-mu,9.)*.72*smoothstep(-.23,.2,d);
    vec3 shoulder=max(vec3(.0),c-.697);
    gl_FragColor=vec4(c-shoulder+shoulder/(1.+shoulder*2.57),1.);
  }
`;
// The opaque planet clips the back half of this shell. On the unobscured
// rays its chord length determines how much sunlight reaches the sensor.
const atmosphere=math+glsl`
  varying vec3 P,N;
  uniform vec3 tone;
  void main(){
    vec3 n=normalize(N),eye=normalize(cameraPosition-P);
    float chord=max(.0,-dot(eye,n));
    float depth=pow(clamp(chord*chord/.088,0.,1.),3.2);
    float scatter=smoothstep(-.13,.922,dot(n,sun));
    float forward=pow(max(0.,dot(-eye,sun)),5.);
    gl_FragColor=vec4(tone,depth*(.044+.331*scatter+.263*forward));
  }
`;
const heavens=math+glsl`
  varying vec3 P;
  uniform sampler2D milky;
  uniform float exposure;
  void main(){
    vec3 d=normalize(P-cameraPosition);
    // The Europa shot faces away from the celestial zero meridian.
    // Keep the polar texture seam behind the lens for the whole take.
    if(clock>=108. && clock<116.5)d.xz=-d.xz;
    vec2 p=vec2(atan(d.x,-d.z),asin(d.y));
    vec2 uv=mat2(.907,-.42,.42,.907)*p;
    vec3 c=texture2D(milky,vec2(.532,.547)+uv*vec2(.206,.372)).rgb;
    float f=fbm(uv*6.);
    float dust=exp(-abs(uv.y+.12+.15*(f-.5))*5.);
    vec3 clouds=mix(vec3(.087,.192,.34),vec3(.31,.18,.117),smoothstep(.24,.74,f));
    c=c*vec3(.75,.921,1.22)+dust*clouds*(.025+.68*f*f);
    // Sub-pixel pinpoints in the distance, stable in celestial coordinates.
    vec2 grid=p*88.;
    float star=hash(floor(grid));
    vec2 delta=fract(grid)-.5;
    float r2=dot(delta,delta);
    c+=pow(star,15.)*(1.44*exp(-r2*255.)+.106*exp(-r2*25.));
    c+=pow(star,152.)*exp(-r2*11.)*vec3(.77,.82,1.);
    gl_FragColor=vec4(vec3(.006,.014,.034)+c*exposure,1.);
  }
`;

// Macro insert. The highlights in the burnished iron are reflections of
// the skylight, stone arcade, and the alternating pools of lamplight below.
const iron=math+glsl`
  varying vec3 P,N;
  varying vec2 st;
  uniform vec3 dye;
  void main(){
    vec3 e=normalize(cameraPosition-P);
    vec2 grain=st*525.;
    float mottling=fbm(st*34.),pits=fbm(grain);
    vec3 n=normalize(normalize(N)+.038*(vec3(pits,noise(grain.yx),noise(grain*2.))-.5));
    float rim=pow(1.-clamp(dot(e,n),0.,1.),2.6);
    vec3 r=reflect(-e,n);
    vec3 metal=mix(vec3(.054,.09,.139),vec3(.36,.447,.51),smoothstep(.02,.93,r.y));
    float stripes=sin(16.*atan(r.z,r.x));
    metal+=vec3(.46,.328,.187)*smoothstep(.16,.8,stripes)*exp(-10.*abs(r.y+.245));
    float skylight=smoothstep(.37,.57,r.y)*(1.-smoothstep(.06,.26,abs(r.x+.457)));
    metal+=vec3(.87,.953,1.)*skylight;
    float edge=pow(max(.0,dot(r,normalize(vec3(.96,.4,-.44)))),9.);
    metal+=vec3(1.,.652,.327)*edge*1.66;
    vec3 oxide=vec3(.332,.19,.091)*smoothstep(.626,.801,mottling);
    vec3 c=metal*dye*(.22+.74*mottling+.27*pits)+oxide;
    c+=rim*(vec3(.32,.53,.69)+.45*edge);
    gl_FragColor=vec4(c,1.);
  }
`;
const arcade=math+glsl`
  varying vec3 P;
  void main(){
    vec2 p=P.xy*vec2(.32,.17);p.x+=.37;
    vec2 tile=fract(p);
    float arch=length(vec2(tile.x-.5,max(.0,tile.y-.57)*1.94));
    float air=1.-smoothstep(.27,.29,arch);
    air*=smoothstep(.078,.105,tile.y);
    float fringe=1.-smoothstep(.01,.056,abs(arch-.33));
    vec3 wall=mix(vec3(.034,.051,.083),vec3(.284,.156,.086),fbm(P.xy*2.5));
    wall*=.42+2.*fringe+.71*smoothstep(.71,.76,tile.x);
    vec3 through=mix(vec3(.159,.234,.335),vec3(1.,.653,.321),.5+.5*sin(P.x*.63));
    vec3 c=mix(wall,through*(.59+.43*fbm(p)),air);
    c+=.064*vec3(.68,.758,1.);
    gl_FragColor=vec4(c,1.);
  }
`;
const finish=math+glsl`
  varying vec2 screen;
  uniform sampler2D plate,zBuffer;
  uniform vec2 pixel,lamp;
  uniform float aperture,focal,flare,nearZ,farZ,lockRange;
  uniform mat4 rewind;
  void main(){
    vec2 p=screen,uv=p-.5;
    vec2 aspect=vec2(pixel.y/pixel.x,1.);
    float z=texture2D(zBuffer,p).r;
    vec4 prev=rewind*vec4(p*2.-1.,z*2.-1.,1.);
    vec2 drag=clamp((p-.5)-.5*prev.xy/prev.w,vec2(-.027),vec2(.027));
    float depth=nearZ*farZ/(farZ-z*(farZ-nearZ));
    // Foreground elements in tracking shots travel with the camera. Their
    // relative shutter displacement is much smaller than the background's.
    drag*=mix(.046,1.,smoothstep(lockRange*.84,lockRange+.02,depth));
    float coc=min(9.,aperture*abs(1.-focal/depth));
    vec3 c=vec3(0.);
    float rnd=hash(gl_FragCoord.xy);
    float total=0.;
    for(int i=0;i<9;i++){
      float a=float(i)*2.4+rnd*.67,t=(float(i)+rnd)/9.;
      vec2 ray=p+vec2(cos(a),sin(a))*sqrt(t)*pixel*coc-drag*t;
      float neighbour=texture2D(zBuffer,ray).r;
      float w=neighbour+.00016<z?.03:1.;
      c+=texture2D(plate,ray).rgb*w;
      total+=w;
    }
    c/=total;
    vec2 l=(p-lamp)*aspect;
    float r=length(l);
    float streak=exp(-abs(l.y)*226.-abs(l.x)*2.18);
    float star=pow(.5+.5*cos(8.*atan(l.y,l.x)),32.)*exp(-r*28.);
    float glint=.0018/(r*r+.0008)+.53*exp(-r*5.8)+streak*.62+star*1.5;
    vec3 tint=vec3(1.,.767,.462);
    c+=flare*(tint*glint+vec3(.69,.81,1.)*exp(-r*71.)*3.8);
    vec2 ghost=(uv+(lamp-.5)*.57)*aspect;
    c+=flare*vec3(.041,.066,.112)*exp(-abs(length(ghost)-.157)*19.);
    vec2 aberration=uv*pixel*1.91*dot(uv,uv);
    c.r+=.38*(texture2D(plate,p+aberration).r-texture2D(plate,p).r);
    c.b+=.38*(texture2D(plate,p-aberration).b-texture2D(plate,p).b);
    c*=1.-.47*dot(uv,uv);
    c=pow(max(c,vec3(0.)),vec3(1.033));
    c+=(hash(gl_FragCoord.xy+floor(clock*24.))-.5)*.019;
    gl_FragColor=vec4(pow(max(c,vec3(.0)),vec3(2.2)),1.);
    #include <colorspace_fragment>
  }
`;

export function createSpace(T,renderer){
  const {PI,sin,cos}=Math,{clamp,lerp,smoothstep}=T.MathUtils;
  const v=(...args)=>new T.Vector3(...args),uniform=value=>({value});
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(),display=new T.Scene();
  const monitor=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const plate=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2),
    samples:renderer.capabilities.isWebGL2?Math.min(2,renderer.capabilities.maxSamples):0});
  const lens=new T.Vector2(),size=new T.Vector2(),direction=v(),light=v();
  const previous=new T.Matrix4(),rewind=new T.Matrix4();
  const common={clock:uniform(0),sun:uniform(light)};
  const fx={
    plate:uniform(plate.texture),zBuffer:uniform(plate.depthTexture),rewind:uniform(rewind),
    lamp:uniform(lens),pixel:uniform(new T.Vector2()),aperture:uniform(0),focal:uniform(0),
    flare:uniform(0),nearZ:uniform(0),farZ:uniform(0),lockRange:uniform(0)
  };
  const materials=new Set(),geometries=new Set(),textures=[],pending=[];
  let discarded=false;
  function map(key,wrap=false){
    const loader=new T.TextureLoader();
    let done;
    pending.push(new Promise(resolve=>{done=resolve;}));
    const url=new URL('./galileo/'+key+'.webp',import.meta.url).href;
    const bitmap=loader.load(url,img=>{if(discarded)img.dispose();done(true);},
      undefined,()=>{console.warn('Missing astronomical texture',key);done(false);});
    if(wrap)bitmap.wrapS=T.RepeatWrapping;
    bitmap.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    textures.push(bitmap);
    return uniform(bitmap);
  }
  function mesh(parent,geometry,vertexShader,fragmentShader,uniforms={},config={}){
    const shader=new T.ShaderMaterial({
      vertexShader,fragmentShader,uniforms:{...common,...uniforms},...config
    });
    const body=new T.Mesh(geometry,shader);
    parent.add(body);materials.add(shader);geometries.add(geometry);
    return body;
  }
  const landscapes=new T.Group(),system=new T.Group(),macro=new T.Group();
  const night=uniform(.65);
  scene.add(landscapes,system,macro);
  const sky=mesh(scene,new T.SphereGeometry(1,56,28),solid,heavens,
    {milky:map('stars',true),exposure:night},{side:T.BackSide,depthWrite:false});
  sky.renderOrder=-4;
  const luna=mesh(landscapes,new T.PlaneGeometry(1,1,448,392),terrainVertex,terrain,
    {dem:map('lola'),tycho:map('tycho'),lunar:map('lroc')});
  luna.frustumCulled=false;
  const eclipses=Array.from({length:4},()=>new T.Vector4());
  function globe(parent,key,radius,dye=v(1,1,1)){
    const n=radius<2?96:196;
    const planet=mesh(parent,new T.SphereGeometry(radius,n,n/2,-PI/2),solid,world,
      {image:map(key,true),dye:uniform(dye),gas:uniform(+(key==='jupiter')),
        acid:uniform(+(key==='venus')),eclipses:uniform(eclipses)});
    return planet;
  }
  const jovian=globe(system,'jupiter',12,v(1.071,.98,.931));
  jovian.scale.y=.937;
  const orbitalRadii=[23,34,45,55],sizes=[.962,.867,1.276,1.184];
  const periods=[1.769,3.551,7.155,16.689];
  const moons=['io','europa','ganymede','callisto'].map((name,i)=>
    globe(system,name,sizes[i],[v(1.19,1.03,.95),v(1.26,1.17,1.08),v(1.2,1.11,.991),v(.921,.822,.76)][i]));
  const venus=globe(scene,'venus',8);
  for(const [planet,radius,tone] of [[jovian,12,v(.51,.763,1.)],[venus,8,v(1.,.722,.386)]]){
    mesh(planet,new T.SphereGeometry(radius*1.047,182,91),solid,atmosphere,{tone:uniform(tone)},
      {transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide});
  }
  const weights=[.342,.209].map((r,i)=>
    mesh(macro,new T.SphereGeometry(r,96,64),solid,iron,{dye:uniform(i?v(.94,1.07,1.2):v(1.17,.966,.816))}));
  const wall=mesh(macro,new T.PlaneGeometry(120,120),solid,arcade);
  wall.position.z=-8.4;
  mesh(display,new T.PlaneGeometry(2,2),glsl`
    varying vec2 screen;
    void main(){screen=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,finish,fx,{depthTest:false,depthWrite:false});

  // A shallow volume of defocused particles. All specks are attached to a
  // separate optical layer, never to the lunar ground or to a planet.
  const flecks=new Float32Array(740*3);
  for(let i=0;i<flecks.length;i++)flecks[i]=((i*31821+37)**2%118661)/118661;
  const dustGeometry=new T.BufferGeometry();
  dustGeometry.setAttribute('position',new T.BufferAttribute(flecks,3));
  const strength=uniform(.36),fall=uniform(0);
  const dustMaterial=new T.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{...common,strength,fall},
    vertexShader:glsl`
      uniform float clock,strength,fall;
      varying float radiance;
      void main(){
        vec2 q=position.xy+vec2(clock*.011,clock*.007+fall)*(.18+position.z);
        q.x+=.03*cos(position.y*71.+clock*.38);
        gl_Position=vec4(fract(q)*2.-1.,0.,1.);
        gl_PointSize=1.26+12.*pow(position.z,8.);
        radiance=strength*(.17+.83*pow(sin(clock*.56+position.x*49.),2.));
      }`,
    fragmentShader:glsl`
      varying float radiance;
      void main(){
        float r=2.*length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.763,.449,radiance*(1.-smoothstep(.18,1.,r)));
      }`
  });
  const dust=new T.Points(dustGeometry,dustMaterial);
  dust.frustumCulled=false;dust.renderOrder=90;
  materials.add(dustMaterial);geometries.add(dustGeometry);scene.add(dust);

  const look=v(),out=v(),side=v(),focus=v(),sunPosition=v(),pathAngles=[];
  function satellites(t){
    const days=(t-90)*.083;
    for(let i=0;i<4;i++){
      const a=[-1.95,.93,-1.18,1.78][i]+2*PI*days/periods[i];
      pathAngles[i]=a;
      const r=orbitalRadii[i],body=moons[i];
      body.position.set(sin(a)*r,sin(a+.7*i)*.033*r,cos(a)*r);
      body.rotation.y=a+.572*i;
      eclipses[i].set(...body.position,sizes[i]);
    }
  }
  const frame=(t,roll,fov,near,far,focusDistance,aperture,flare,exposure)=>{
    eye.near=near;eye.far=far;
    const width=macro.visible?1.327:system.visible?1.107:venus.visible?1.063:.85;
    eye.fov=360/PI*Math.atan(Math.tan(fov*PI/360)*Math.max(1,Math.min(2.94,width/eye.aspect)));
    eye.updateProjectionMatrix();
    eye.lookAt(look);eye.rotateZ(roll);eye.updateMatrixWorld();
    light.normalize();
    sunPosition.copy(light).multiplyScalar(far*.64).add(eye.position).project(eye);
    lens.set(.5+.5*sunPosition.x,.5+.5*sunPosition.y);
    eye.getWorldDirection(direction);
    fx.flare.value=flare*smoothstep(direction.dot(light),.35,.86);
    fx.nearZ.value=near;fx.farZ.value=far;
    fx.focal.value=focusDistance;fx.aperture.value=aperture;
    sky.scale.setScalar(far*.81);sky.position.copy(eye.position);
    night.value=exposure;
    common.clock.value=t;
  };
  function orbitMoon(t){
    const u=(t-72)/18;
    const s=smoothstep(u,0,1);
    const a=lerp(-.328,.618,s),distance=lerp(123,44,s);
    eye.position.set(sin(a)*distance,11.2+35*s*s+5.6*sin(s*PI),cos(a)*distance);
    look.set(lerp(-10,4,s),lerp(1.8,-1,s),lerp(5,-6,s));
    light.set(.237+1.33*s,.088+.314*s,-1);
    frame(t,-.096+.21*s,42-7*s,.23,1600,distance,.427,.52*(1-s),.481);
  }
  function satellitePass(t){
    satellites(t);
    if(t<108){
      const s=(t-90)/18;
      const a=lerp(-.091,.122,s);
      const r=lerp(152,86,s);
      eye.position.set(sin(a)*r,lerp(2.2,17.5,s),cos(a)*r);
      look.set(lerp(-4,2.75,s),1.28,0);
      jovian.rotation.y=lerp(.419,1.215,s);
      light.set(-1,.49,.773);
      frame(t,.172-.126*s,34,.13,540,r,.63,0,.921);
    }else{
      // Ride alongside Europa, then cut inside its orbit for the passage of Io.
      const ice=t<116.5,index=ice?1:0;
      const s=ice?(t-108)/8.5:(t-116.5)/9.5;
      const a=pathAngles[index],sign=ice?1:-1;
      out.set(sin(a),0,cos(a));side.set(cos(a),0,-sin(a));
      focus.copy(moons[index].position);
      const approach=ice?lerp(3.45,10.7,s):lerp(8.72,3.57,s);
      eye.position.copy(focus).addScaledVector(out,approach)
        .addScaledVector(side,sign*lerp(-2.97,3.71,s));
      eye.position.y+=sign*(.61+.65*sin(PI*s));
      look.copy(out).multiplyScalar(ice?13:10).addScaledVector(side,sign*(1.4-3.7*s));
      look.y=ice?-1.5:1.88;
      jovian.rotation.y=a+.484+.57*s;
      light.copy(out).multiplyScalar(.51).addScaledVector(side,-.961);
      light.y=.372;
      frame(t,sign*(.342-.3*s),ice?47:54,.028,420,approach-.36,
        ice?.72:.39,0,.724);
    }
  }
  function morningStar(t){
    const u=(t-144)/18,s=smoothstep(u,0,1);
    const angle=lerp(.249,2.24,s);
    const radius=lerp(47.5,24.1,s);
    eye.position.set(0,0,radius);
    look.set(lerp(-2.68,2.11,s),.34,0);
    light.set(sin(angle),.086,cos(angle));
    venus.rotation.y=-.243+.878*s;
    frame(t,-.31+.12*s,44,.073,470,radius,.49,0,.62);
    // A grazing highlight follows the bright horn of the crescent.
    const horizon=8/radius;
    sunPosition.set(.953*8*Math.sqrt(1-horizon*horizon),2.42,8*horizon).project(eye);
    lens.set(.5+.5*sunPosition.x,.5+.5*sunPosition.y);
    fx.flare.value=.44*smoothstep(s,.699,1);
  }
  function descent(t){
    const u=(t-208)/8;
    const time=u*2.089,drop=9.807*time*time*.5;
    weights[0].position.set(-.453,-drop,.14);
    weights[1].position.set(.431,-drop,-.042);
    weights[0].rotation.set(u*.63,u*2.1,u*.39);
    weights[1].rotation.set(-u*.89,-u*2.7,u*.54);
    eye.position.set(.63-1.51*u,.468-drop-.805*u,2.74-.72*u);
    look.set(0,-drop,.07);
    light.set(1,.68,-1.6);
    frame(t,.038-.081*u,34,.037,64,lerp(eye.position.distanceTo(weights[0].position)-.28,
      eye.position.distanceTo(weights[1].position)-.17,smoothstep(u,.49,.74)),9.76,.253,0);
    fall.value=drop*.094;
  }
  function draw(t){
    if(discarded)return;
    renderer.getDrawingBufferSize(size);
    if(size.x<1||size.y<1)return;
    plate.setSize(size.x,size.y);
    fx.pixel.value.set(1/size.x,1/size.y);
    eye.aspect=size.x/size.y;
    landscapes.visible=t<90;
    system.visible=t>=90&&t<126;
    venus.visible=t>=126&&t<208;
    macro.visible=t>=208;
    fx.lockRange.value=macro.visible?4.66:system.visible&&t>=108?17:0;
    sky.visible=!macro.visible;
    strength.value=macro.visible?.162:.018;
    fall.value=0;
    const evaluate=landscapes.visible?orbitMoon:system.visible?satellitePass:venus.visible?morningStar:descent;
    // At 24 fps a 180-degree shutter exposes the negative for 1/48 second.
    const boundary=macro.visible?208:venus.visible?144:t>=116.5?116.5:t>=108?108:t>=90?90:72;
    evaluate(Math.max(boundary,t-1/48));
    previous.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    evaluate(t);
    rewind.copy(previous).multiply(eye.matrixWorld).multiply(eye.projectionMatrixInverse);
    const before=renderer.getRenderTarget();
    renderer.setRenderTarget(plate);
    renderer.render(scene,eye);
    renderer.setRenderTarget(before);
    renderer.render(display,monitor);
  }
  function dispose(){
    discarded=true;
    for(const resource of [...materials,...geometries,...textures,plate])resource.dispose();
    scene.clear();display.clear();
  }
  const ready=Promise.all(pending).then(results=>{
    if(results.includes(false))throw Error('Missing astronomical texture');
  });
  return {draw,dispose,ready};
}
