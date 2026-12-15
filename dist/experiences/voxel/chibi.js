// 赤壁 · 阿满和姜伯
// All ten scenes keep the brick proportions of the voxel town. Every
// movement is sampled from the local recording clock and can be reversed.
window.VOXEL_SCENES.chibi=function(T,scene,chapter){
  'use strict';
  const {PI,sin,cos,abs,min,max,hypot,pow,floor,round,atan2}=Math,TAU=PI*2;
  const id=chapter.id,act=['jingzhou','changban','flotilla','alliance','meeting','light','rain','siege','current','divide'].indexOf(id);
  const wet=act===6,dusk=act===7||act===9,night=act===5,lane=act===1||wet||act===3||act===8;
  const V=(...args)=>new T.Vector3(...args),C=c=>new T.Color(c);
  const clamp=x=>min(1,max(0,x)),lerp=(a,b,u)=>a+(b-a)*u;
  function step(t,a,b){const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
  const beat=(t,a,b,r=.45)=>step(t,a,a+r)*(1-step(t,b-r,b));
  let seed=6821+act*431;
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const bone=0xffecc4,white=0xfff5d6,peach=0xeeb674,ochre=0xab6429,clay=0xc84e27,
    red=0xbc2430,rose=0xf44623,carmine=0x9d2441,shell=0xf5d695,stone=0x9aa9a6,slate=0x43536a,
    tile=0x25445d,nightBlue=0x192d4b,blue=0x195792,lapis=0x126e9a,sea=0x009f91,
    water=0x149eba,olive=0x689122,green=0x359643,deepGreen=0x166957,leaves=0x9ec63b,
    gold=0xffbd19,honey=0xfd952b,copper=0xa6572a,wood=0x8f4528,bark=0x663625,ink=0x311e28,
    hair=0x281f2a,violet=0x803b66,jade=0x53c096;
  const top=night?0x122044:wet?0x3c6088:dusk?0xf08979:0x5bcaff;
  const horizon=night?0x594360:wet?0xacc4cf:dusk?0xffcb87:0xc2f1ff;
  scene.background=C(horizon);scene.fog=new T.FogExp2(horizon,night?.021:wet?.041:dusk?.021:.0162);
  const skyGeo=new T.SphereGeometry(89,36,21),colors=[];
  for(let j=0;j<skyGeo.attributes.position.count;j++){
    const h=skyGeo.attributes.position.getY(j)/89;
    colors.push(...C(horizon).lerp(C(top),clamp((h+.076)*2.74)).toArray())
  }
  skyGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  scene.add(new T.Mesh(skyGeo,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false})));
  const ambient=new T.HemisphereLight(night?0xb9d9ff:wet?0xb4d5f5:0xfffaff,night?0xa17c96:wet?0x9f94a9:0xe2b09e,night?1.163:wet?1.697:1.91);
  const sun=new T.DirectionalLight(night?0x96cbff:wet?0xc8dcff:dusk?0xffcc8d:0xffecd0,night?1.182:wet?1.219:dusk?2.73:2.48);
  sun.position.set(13,night?16:dusk?11:24,10);
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  sun.shadow.bias=-.00027;sun.shadow.normalBias=.016;
  Object.assign(sun.shadow.camera,{left:-18,right:18,bottom:-17,top:17,near:.25,far:68});
  sun.shadow.camera.updateProjectionMatrix();scene.add(sun,ambient);
  let fireLight,lanternLight;
  if(night||dusk||wet){
    lanternLight=new T.PointLight(0xffab55,wet?13:night?9:6.7,8.1,1.77);scene.add(lanternLight)
  }
  if(night){
    fireLight=new T.DirectionalLight(0xff6e25,0);fireLight.position.set(-2,4,-9);scene.add(fireLight)
  }
  const geom=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),emissive=new T.MeshBasicMaterial({fog:false});
  const tmp=new T.Object3D(),color=new T.Color();
  // A near-plane cutaway keeps wooden awnings and distant sails out of the
  // reader's eye when orbiting. The people use the uncut material.
  const backdropMat=mat.clone();
  backdropMat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\n if(length(vViewPosition)<1.33)discard;')
  };
  function batch(n,material=mat,casting=true,dynamic=true){
    const mesh=new T.InstancedMesh(geom,material,n);
    mesh.frustumCulled=false;mesh.castShadow=casting;mesh.receiveShadow=material!==emissive;
    if(dynamic)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    let count=0;
    function brick(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,light=1){
      if(w<=.001||h<=.001||d<=.001)return;
      tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();
      mesh.setMatrixAt(count,tmp.matrix);mesh.setColorAt(count++,color.setHex(c).multiplyScalar(light))
    }
    function finish(){
      if(count>n)throw Error(id+' / voxel capacity '+count);
      mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      count=0
    }
    return [brick,finish,mesh]
  }
  const [far,endFar,fogBank]=batch(5100,backdropMat,false,false);
  const [b,endStatic]=batch(7600,backdropMat,true,false);
  const [p,endCast]=batch(3700);
  const [drift,endDrift]=batch(3900,backdropMat,false);
  const [shine,endLight]=batch(1800,emissive,false);
  const [glow,endGlow]=batch(1100,emissive,false,false);
  fogBank.receiveShadow=false;
  // Local axes are right, up, forward. Nested transforms share one root.
  function at(parent,x=0,y=0,z=0,yaw=0,size=1){
    const a=(parent.yaw||0)+yaw,k=(parent.k||1)*size;
    const origin=parent.world?parent.world(x,y,z):[x,y,z],root=parent.draw||parent;
    const c=cos(a)*k,s=sin(a)*k;
    const draw=(col,u,v,w,dx,dy,dz,rx=0,ry=0,rz=0,light=1)=>
      root(col,origin[0]+u*c+w*s,origin[1]+v*k,origin[2]+w*c-u*s,dx*k,dy*k,dz*k,rx,ry+a,rz,light);
    draw.draw=root;draw.yaw=a;draw.k=k;
    draw.world=(u,v,w)=>[origin[0]+u*c+w*s,origin[1]+v*k,origin[2]+w*c-u*s];
    return draw
  }
  // Props define grasp points in world space. Convert them through the
  // actor's local transform after walking and breathing have been applied.
  function local(frame,world){
    const [x,y,z]=frame.world(0,0,0),dx=world[0]-x,dz=world[2]-z;
    return [(cos(frame.yaw)*dx-sin(frame.yaw)*dz)/frame.k,(world[1]-y)/frame.k,(sin(frame.yaw)*dx+cos(frame.yaw)*dz)/frame.k]
  }
  function link(draw,col,a,b,r,h=r){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    draw(col,a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,r,hypot(x,y,z)+.035,h,atan2(hypot(x,z),y),atan2(x,z))
  }
  const tie=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
  function speech(role,t){
    let {roles,cues,ends,mouth}=chapter;
    for(let i=0;i<roles.length;i++){
      if(roles[i]!==role||t<cues[i]||t>ends[i])continue;
      let seq=mouth[i]||'';
      return Number(seq[floor(seq.length*(t-cues[i])/(ends[i]-cues[i]))]||0)*.1111
    }
    return 0
  }
  // One outfit follows each fictional worker throughout the journey.
  // 'a' and 'b' switch to the court clerks in the Chaisang courtyard.
  const colorsCloth=[sea,blue,clay,lapis,olive,0x993f70,0xc2462a,0xe9b85d,0x1d8584,0xe7d6a1];
  function actor(base,kind,t,opt={}){
    const elder=kind==='a',youth=kind==='b',worker=kind==='c',mother=kind==='mother',clerk=act===3&&(elder||youth||worker);
    const idx=typeof kind==='number'?kind:0;
    const coat=clerk?(elder?0x764260:youth?red:sea):elder?0x245c86:youth?sea:mother?0xa94466:colorsCloth[idx%10];
    const stripe=clerk?(worker?bone:gold):elder?bone:youth?gold:idx%2?peach:rose;
    const skin=elder?0xbb7348:youth?0xd58a56:mother?0xe7a06a:[0xd18b5b,0xb86340,0xeaae76,0xaa6740][idx%4];
    const haircut=elder?0x584044:idx%4===2?0x4c271b:hair;
    const pace=opt.walk||0,f=opt.phase??(t*(opt.run?13.22:9.19)+idx*1.337);
    const breath=.017*sin(t*3.614+idx*1.91),talk=typeof kind==='string'?speech(kind,t):0;
    const lift=opt.lift||0,lean=opt.lean||0,shock=opt.shock||0;
    const swing=pace*sin(f);
    const body=at(base,0,.059*abs(swing)+breath+lift,lean,0);
    for(let d of [-1,1]){
      const off=.332*swing*d,rise=max(0,cos(f)*d)*.193*pace;
      const ankle=[.157*d,.124+rise,off],knee=[.161*d,.347+rise*.502,.076+off*.41+.061*pace];
      base(ink,ankle[0],ankle[1]-.041,ankle[2]+.056,.222,.152,.341,-.128*off);
      link(base,0x45303a,knee,ankle,.169,.176);
      link(base,coat,[.157*d,.512,lean],knee,.206);
    }
    body(coat,0,.623,0,.654,.403,.489);
    body(stripe,0,.471,0,.664,.053,.503);
    body(coat,0,1.057,0,.605,.69,.43);
    body(wood,0,.832,0,.638,.096,.459);
    body(gold,.017,.832,.242,.118,.101,.04);
    for(let i=0;i<5;i++){
      body(stripe,.206-i*.076,1.346-i*.106,.235,.145,.116,.038);
      if(i<3)body(bone,-.209+i*.073,1.346-i*.09,.219,.119,.098,.032)
    }
    body(stripe,-.191,.722,.252,.078,.232,.037);
    if(youth&&!clerk){
      body(0x007475,0,1.438,0,.624,.111,.468);
      body(clay,-.267,1.372,-.172,.111,.142,.197)
    }
    const hands=[];
    for(let d of [-1,1]){
      const moving=swing*d;
      const grip=d<0?opt.gripL:opt.gripR;
      const target=grip?local(body,grip):(d<0?opt.left:opt.right)||[d*.411,.911+.121*abs(moving),.131+.491*moving];
      const upper=[.341*d,1.286,0],elbow=tie(upper,target,.51);
      elbow[0]+=d*.082;elbow[1]-=.077;elbow[2]-=.048;
      body(coat,.335*d,1.244,.012,.183,.248,.315);
      link(body,coat,upper,elbow,.21,.224);
      link(body,coat,elbow,tie(elbow,target,.718),.199,.211);
      link(body,stripe,tie(elbow,target,.692),tie(elbow,target,.869),.213,.213);
      body(skin,...target,.151,.179,.183);hands.push(body.world(...target))
    }
    const head=at(body,0,1.768+breath,0,(opt.look||0)+sin(t*2.98+idx)*.039);
    head(skin,0,0,0,.623,.612,.558);
    head(haircut,0,.29,-.036,.68,.195,.638);
    head(haircut,0,.272,-.125,.489,.336,.541);
    head(haircut,0,.088,-.245,.653,.401,.164);
    const blink=1-.91*pow(max(0,cos(t*1.874+idx+.349+(elder?2:0))),96);
    for(let d of [-1,1]){
      head(haircut,d*.278,.109,.128,.099,.223,.241);
      head(ink,d*.133,.047,.287,.068,.099*blink,.034);
      head(haircut,d*.129,.147+.038*shock,.292,.136,.037,.029,0,0,-d*(shock*.326+.016));
      head(skin,d*.33,-.03,.005,.094,.132,.133);
      if(elder)head(0xb7a491,d*.295,.012,.117,.064,.133,.12);
      if(mother)head(gold,d*.332,-.108,.073,.053,.092,.05);
    }
    head(skin,0,-.04,.307,.082,.092,.073);
    head(0x572730,0,-.169,.287,.135+.036*talk,.024+.087*talk+.023*shock,.028);
    if(elder){
      for(let d of [-1,1])head(0xc3ae8d,d*.068,-.116,.306,.123,.045,.046,0,0,-.13*d);
      head(0xbcae9b,0,-.286,.195,.224,.149,.193);head(0x948476,0,-.376,.175,.154,.051,.167)
    }
    if(clerk){
      head(nightBlue,0,.401,-.016,.722,.213,.701);
      head(ink,0,.562,-.112,.533,.168,.452);
      head(gold,0,.423,.343,.114,.087,.036);
      if(worker)head(rose,0,.447,.016,.736,.062,.694)
    }else if((elder&&(wet||act===0||act===2||act===9))||idx%7===3){
      head(ochre,0,.379,0,1.065,.093,.941);
      for(let k=0;k<3;k++)head(k===2?wood:peach,0,.45+k*.081,0,.926-k*.243,.086,.821-k*.198)
    }else{
      head(haircut,0,.452,-.186,.259,.156,.255);
      head(youth?rose:mother?gold:clay,0,.405,-.187,.283,.073,.273);
      if(mother){
        head(ink,0,.247,-.334,.382,.317,.314);
        head(gold,0,.423,-.201,.488,.031,.068)
      }else if(youth){
        head(0x166570,0,.237,-.01,.692,.081,.662);
        head(0x166570,-.221,.218,-.4,.172,.125,.206)
      }
    }
    return hands
  }


  const flutter=[],lamps=[];
  function roof(D,x,y,z,width,depth,color=tile,n=6){
    // Stepped eaves, upturned bargeboards and a bright central ridge.
    for(let i=0;i<n;i++){
      let w=width-i*.529,d=depth*(1-i/n);
      D(i%2?color:color===tile?slate:clay,x,y+i*.277,z,w,.29,d);
      for(let s of [-1,1]){
        D(color,x+s*(w/2-.1),y+i*.277+.171,z,.327,.176,d+.081);
        if(i<2)for(let q of [-1,1])D(color,x+s*(w/2-.06),y+i*.277+.253,z+q*(d/2-.11),.49,.309,.396)
      }
    }
    D(color,x,y+n*.277,z,width-n*.51+.33,.232,.354);
    for(let s of [-1,1])D(gold,x+s*(width-n*.51)*.5,y+n*.277+.133,z,.237,.288,.294)
  }
  function house(D,w=5,h=3.23,d=4.179,c=bone,roofC=tile){
    D(c,0,h*.5,0,w,h,d);
    D(stone,0,.261,0,w+.095,.536,d+.086);
    for(let f of [-1,1]){
      const z=f*(d/2+.032);
      D(wood,0,h-.251,z,w+.084,.178,.156);
      D(bark,0,1.122,z,1.205,2.283,.109);
      for(let s of [-1,1]){
        const x=s*w*.319;
        D(clay,s*(w*.5-.122),h*.5,z,.202,h,.202);
        D(wood,s*.59,1.141,z,.121,2.342,.237);
        D(ink,x,1.786,z,w*.221,.88,.126);
        for(let j=-1;j<=1;j++)D(copper,x+j*.247,1.786,z+f*.071,.072,.921,.067);
        D(wood,x,1.783,z+f*.061,w*.231,.072,.136);
      }
    }
    roof(D,0,h+.04,0,w+1.029,d+1.108,roofC,5)
  }
  function lantern(D,x,y,z,r=1){
    const W=at(D,x,y,z,0,r);
    W(ink,0,.427,0,.049,.477,.055);
    W(red,0,0,0,.428,.557,.428);
    W(gold,0,.29,0,.337,.094,.338);W(wood,0,-.298,0,.349,.078,.343);
    W(gold,0,-.444,0,.081,.241,.084);
    const light=at(glow,...W.world(0,0,0),W.yaw,W.k);
    light(night||wet?0xffaf33:0xff7824,0,0,0,.441,.284,.441);
    light(0xffe6a5,0,0,0,.448,.085,.448)
  }
  function banner(D,x,y,z,c=rose,s=1){
    const a=at(D,x,y,z,0,s);
    a(wood,0,-1.77,0,.078,4.513,.078);
    a(gold,0,.481,0,.121,.146,.121);
    flutter.push([a.world(0,0,0),a.yaw,a.k,c])
  }
  function winds(D,t,c,phase){
    for(let i=0;i<7;i++){
      let f=sin(t*4.667+phase-i*.783);
      D(c,.115+i*.221,-.153+f*.091,.176*f,.237,1.107-i*.046,.173);
      D(gold,.117+i*.221,.238+f*.091,.176*f,.239,.056,.181);
      if(i===3)D(gold,.11+i*.221,-.119+f*.091,.176*f,.325,.325,.226,0,0,PI*.25)
    }
  }
  function tower(D,wide=7.28,levels=2){
    D(stone,0,2.01,0,wide,4.013,3.558);
    for(let s of [-1,1]){
      D(bark,0,1.66,1.774*s,wide*.496,3.327,.142);
      D(ink,0,1.645,1.877*s,wide*.091,3.28,.131);
      for(let j=0;j<4;j++)D(wood,0,.393+.764*j,1.878*s,wide*.492,.171,.132);
      for(let q of [-1,1])D(clay,q*(wide*.25+.151),1.716,s*1.812,.27,3.459,.258);
      D(clay,0,3.536,s*1.838,wide*.629,.222,.263)
    }
    for(let i=0;i<levels;i++){
      const y=4.178+i*3.113,w=wide-i*2.23;
      D(wood,0,y+.82,0,w,1.94,3.266);
      for(let q of [-1,1]){
        D(blue,0,y+1.127,q*1.649,w-.331,.679,.162);
        D(marbleColor,0,y+.349,q*1.695,w,.63,.223);
        for(let j=-2;j<=2;j++)D(clay,j*w*.236,y+1,q*1.779,.224,1.899,.178);
        D(gold,0,y+.657,q*1.749,w+.085,.083,.214)
      }
      roof(D,0,y+1.875,0,w+1.63,4.867,tile,5)
    }
  }
  const marbleColor=0xe8bb78;
  function townWall(D,width=36){
    for(let s of [-1,1]){
      D(0x818e96,s*(width*.25+1.81),1.514,0,width*.5-3.61,3.036,2.117);
      D(0x58657d,s*(width*.25+1.81),.331,0,width*.5-3.61,.67,2.221);
      for(let i=4.23;i<width/2;i+=1.724){
        D(0xb1afb0,s*i,3.123,0,.947,.653,2.117);
        D(0xa6acac,s*i,.939+i%1,1.078,1.553,.322,.078);
        if(floor(i)%6===0)banner(D,s*i,5.556,.63,act===8?rose:blue,.81)
      }
      tower(at(D,s*width*.47,0,0),5.322,1)
    }
    tower(D);
    for(let s of [-1,1])banner(D,s*3.628,8.206,.539,act===8?rose:blue,1.135)
  }
  function tree(D,r=1,fall=false){
    D(wood,0,1.37*r,0,.44*r,2.841*r,.464*r);
    const shades=fall?[0xc35c19,0xef8921,0xffab14,0xffcb25]:[0x1d7438,0x309d47,0x64b925,0x8fcc29];
    for(let j=-1;j<=1;j++){
      let x=j*r,y=2.941*r-(j?(.793+j*.293)*r:0),z=j*.378*r;
      if(j)D(bark,x*.61,y-.407*r,z*.7,1.301*r,.34*r,.371*r);
      for(let i=0;i<4;i++){
        let w=(i===3?.996:1.708-i*.122)*r;
        D(shades[i],x,y+.528*i*r,z,w,.557*r,w);
        D(shades[i],x,y+.528*i*r,z,.727*w,.5*r,w*1.235)
      }
      for(let k=0;k<7;k++)D(shades[k%4],x+r*(rnd()-.5)*2.02,y+r*(1.613*rnd()),z+r*(rnd()-.5)*1.917,.466*r,.417*r,.386*r)
    }
  }
  function cargo(D,x,y,z,r=1,tone=peach){
    const W=at(D,x,y,z,0,r);
    W(tone,0,.412,0,.987,.82,.832);
    for(let s of [-1,1]){
      W(wood,s*.311,.443,0,.073,.861,.858);
      W(wood,0,.246*s+.412,0,1.019,.065,.855)
    }
  }
  function stall(D,c=sea,full=true){
    D(wood,0,.477,0,2.91,.976,1.37);
    D(copper,0,.934,0,3.074,.212,1.435);
    for(let s of [-1,1])D(bark,s*1.339,1.855,-.325,.118,2.205,.154);
    for(let k=-4;k<=4;k++){
      D(k%2?white:c,k*.361,2.783,0,.354,.231,2.13);
      D(k%2?white:c,k*.361,2.552,.964,.352,.319,.172)
    }
    if(full){
      for(let i=0;i<32;i++)D([rose,gold,leaves][floor(i/11)],(i%11)*.239-1.257,1.128+rnd()*.16,floor(i/11)*.291-.344,.234,.224,.248)
    }else{
      D(ink,.21,1.097,.162,.821,.125,.631);
      for(let i of [-1,1]){
        D(copper,.21+i*.43,1.156,.169,.085,.193,.657);
        D(copper,.21,1.156,.169+i*.343,.868,.193,.073)
      }
      D(marbleColor,-.764,1.116,.112,.433,.143,.412)
    }
  }
  function pier(x,z,n,angle,street=false){
    const D=at(b,x,0,z,angle);
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*.559;
      D(j%3?0xc3793c:0xce8b4d,x,.548,0,.542,.237,street?4.866:2.96,0,0,0,.857+rnd()*.211);
      if(j%5===0)for(let s of [-1,1]){
        const z=(street?2.253:1.321)*s;
        D(bark,x,.04,z,.312,2.194,.311);
        D(peach,x,.937,z,.321,.142,.329)
      }
    }
    D(wood,0,.358,0,n*.56,.215,street?4.721:2.91)
  }
  function skiff(D,len=8,width=2.596,detail=true){
    D(bark,0,.194,0,len-.573,.43,width-.28);
    D(ochre,0,.479,0,len-.221,.182,width);
    for(let s of [-1,1]){
      D(wood,0,.55,s*(width*.5-.03),len-.341,.371,.16);
      D(peach,0,.769,s*(width*.5-.03),len-.283,.091,.178);
      D(wood,s*(len*.5-.22),.617,0,.614,.516,width-.071);
      D(peach,s*(len*.5-.04),.896,0,.394,.126,width-.142);
      if(detail){
        D(bark,s*(len*.5+.221),.729,0,.313,.523,width-.614);
        D(ochre,s*(len*.5+.441),.867,0,.297,.46,width-1.155)
      }
    }
    if(detail){
      const n=round(len/.522),w=(len-1.074)/n;
      for(let j=0;j<n;j++)D(j%3?0xd28e48:0xe7ac62,((j+.5)-n*.5)*w,.579,0,w-.014,.07,width-.188);
      for(let s of [-1,1])for(let i=-2;i<3;i++)D(ink,i*len*.164,.517,s*(width*.5+.065),.084,.23,.063);
      cargo(D,-len*.32,.619,-width*.229,.621);cargo(D,-len*.304,.619,width*.171,.448,wood)
    }
  }
  function paddle(D,x,y,z,clock,power=1,side=1){
    const a=sin(clock)*power,k=cos(clock)*power;
    const hand=[x-.142*a,y+.066*k,z-.216*side],tip=[x+1.157*a+.283,.079-.278*k,z+2.153*side];
    link(D,bark,hand,tip,.092);
    link(D,0xd68845,tie(hand,tip,.688),tip,.248,.101);
    const splashing=max(0,k+.176);
    if(splashing>.19)for(let j=0;j<7;j++){
      const a=j*TAU/7;
      D(0xc8fff7,tip[0]+.322*cos(a),.109+.198*abs(sin(4*clock+j))*splashing,tip[2]+.261*sin(a),.094,.089,.123)
    }
    return {gripL:D.world(...hand),gripR:D.world(...tie(hand,tip,.18))}
  }
  function flagship(x,z,t,a,r,col,j,close=false){
    const y=.094*sin(1.696*t+j),D=at(drift,x,y,z,a,r),W=at(shine,x,y,z,a,r);
    skiff(D,8.68,2.301,false);
    D(col,0,.719,0,7.496,.296,2.51);
    D(wood,-2.391,1.405,0,2.562,1.589,1.917);
    D(col,-2.391,2.234,0,2.993,.247,2.27);
    D(ink,-2.391,2.428,0,2.476,.196,1.951);
    for(let s of [-1,1]){
      D(ink,-2.377,1.669,s*.974,2.216,.483,.14);
      D(s>0?peach:bone,-2.39,1.68,.999*s,.18,.499,.121);
      D(ochre,0,1.132,s*1.102,8.403,.121,.131);
      if(night||dusk){
        W(gold,-2.334,1.674,s*1.093,1.596,.296,.162);
        W(0xff7040,s*3.717,1.28,.961,.297,.467,.33)
      }
    }
    D(bark,.456,3.129,0,.133,6.195,.141);
    const sail=at(D,.473,1.723,0,-.577+.115*cos(t*.737+j));
    for(let i=0;i<7;i++){
      let y=.289+.492*i;
      const belly=.483*sin(i*.483)+.133*sin(2.004*t+i*.711);
      sail(i===3||i===2?col:bone,.071+belly,y,0,.168,.5,3.72-i*.141);
      sail(ochre,.066+belly,y-.211,0,.204,.049,3.946-i*.141);
    }
    if(close){
      for(let i=-1;i<=1;i++){
        let F=at(D,1.661+i*.792,.843,.788,0,.762);
        F(i%2?blue:bone,0,.701,0,.566,.814,.41);
        F(peach,0,1.328,0,.542,.505,.512);F(ink,0,1.593,0,.582,.167,.541)
      }
      winds(at(D,.462,5.907,0),t,col,j)
    }else{
      D(col,1.174,5.816,.046,1.421,.643,.169)
    }
    for(let i=0;i<6;i++){
      let k=(t*1.21+j*.73+i*.471)%3;
      D(night?0x807776:0xc2ffef,-4.183-k,.081-.078*sin(1.696*t+j),(i%2?1:-1)*(1.134+.17*k),.936,.041,.129)
    }
  }


  // Distant scenery is present on all sides of every chapter.
  const cloudC=night?0x7e92ba:wet?0x9eb8c9:0xfffbe4;
  const cloud=groupCloud();
  function groupCloud(){
    const [B,end,body]=batch(330,backdropMat,false,false);
    for(let i=0;i<38;i++){
      let a=2.4*i,d=39+rnd()*21;
      for(let k=-3;k<=3;k++)B(cloudC,d*sin(a)+1.291*k,8+i%5*2.477+.716*sin(i*3)-abs(k)*.321,d*cos(a),2.637+rnd()*1.371,1+rnd()*1.799,2.948+rnd()*3.742)
    }
    end();body.receiveShadow=false;return body
  }
  if(night)for(let i=0;i<209;i++){
    let a=TAU*rnd(),h=rnd()*1.293+.09,size=.055+.161*rnd();
    glow(0xffefb1,62*cos(a)*cos(h),62*sin(h),62*sin(a)*cos(h),size,size,size)
  }
  if(night||dusk){
    const x=night?26:-25,y=night?22:9,z=act===9?-48:-53,r=night?3.817:5.207;
    for(let i=-4;i<=4;i++)glow(night?0xffefc1:0xffc866,x,y+i*.213*r,z,2*r*Math.sqrt(1-i*i/20),.22*r,.923)
  }
  for(let i=0;i<57;i++){
    const a=TAU*i/57,d=34+rnd()*19,h=4.2+rnd()*6.287;
    const D=at(far,sin(a)*d,0,cos(a)*d,a);
    for(let k=0;k<5;k++){
      D((wet||night)?0x30687c:dusk?0x54757c:0x369381,0,.981+h*k/5,0,9.692-k*1.594,h*.221+1.693,9.31-k*1.37);
      D(k===4?0x74ad4d:0x4c9869,0,h*(k+1)/5+1.913,0,9.841-k*1.605,.527,9.35-k*1.369)
    }
  }
  // Bright river flecks use absolute positions, not a scrolling texture.
  const glints=Array.from({length:472},()=>[rnd()*62-31,rnd()*64-32,rnd(),rnd()*1.347+.291]);
  if(!lane){
    const tint=night?0x123655:dusk?0x317c8e:act===4?0x248caa:water;
    far(tint,0,-.603,0,144,1.115,144);
    for(let j=0;j<455;j++){
      let x=rnd()*82-41,z=rnd()*80-40;
      far(night?0x17395f:dusk?0x34778a:j%2?0x219db6:0x29a6b8,x,-.051+rnd()*.031,z,.667+rnd()*3.616,.049,.442+rnd()*1.831)
    }
  }
  function foam(t){
    for(let i=0;i<glints.length;i++){
      const [x,z,k,w]=glints[i],u=sin(t*(1.73+1.71*k)+i*1.466);
      const zz=z+.167*u,xx=x+.71*sin(t*.47+i*.074);
      if(i%4||(!night&&!dusk)){
        drift(night?0x376484:dusk?0x82b3b1:k<.75?0x68d7d2:0xcdfcf6,xx,.014+.011*cos(t+i),zz,w*(.65+.35*u),.047,.061+k*.141)
      }else if(abs(x)<15){
        shine(k>.5?0xf9b54c:0xf47831,xx,.035,zz,w*.527*(1+u),.032,.105)
      }
    }
  }
  function grass(D,x,y,z,s=1,autumn=false){
    for(let k=0;k<3;k++){
      let h=(rnd()*.317+.097)*s;
      D(autumn?k?peach:gold:k?olive:leaves,x+(k-1)*s*.102,y+h/2,z+(k-1)*s*.049,.079*s,h,.073*s)
    }
  }
  function bank(x,z,w,d=8,trees=true,alt=1.07){
    far(0x866047,x,alt*.5-.446,z,w,alt+1.01,d);
    far(0x75a134,x,alt-.063,z,w+.094,.318,d+.045);
    const n=min(37,round(w*d*.065));
    for(let i=0;i<n;i++){
      let a=x+w*(rnd()-.5)*.913,k=z+d*(rnd()-.5)*.843;
      if(trees&&i%4===0)tree(at(b,a,alt,k),.661+rnd()*.627,act===0||act===2||dusk);
      else grass(b,a,alt+.073,k,1.46)
    }
  }
  if(lane){
    const town=act===3||act===8;
    const base=wet?0x6e5b4b:town?0xcc945c:0xc6ae61;
    far(base,0,-.654,0,91,1.273,91);
    for(let i=-6;i<=6;i++)for(let j=-15;j<19;j++){
      const c=town?abs(i)===5?(j%2?clay:rose):j%4===0?shell:white:wet?(j%2?0x78614f:0x816450):(j%4?0xeab770:0xe4aa63);
      b(c,i,-.098,j,.988,.193,.991,0,0,0,.776+rnd()*.234)
    }
    if(town){
      const meeting=act===3;
      for(let s of [-1,1]){
        for(let j=0;j<5;j++){
          let z=-7.334+j*5.94;
          house(at(b,10.422*s,0,z,-s*PI/2),5.681,3.772+rnd()*.814,4.631,j%2?bone:shell);
          if(j%2===0){
            tree(at(b,7.343*s,0,z-2.517),.938+rnd()*.334,meeting);
            lantern(b,7.872*s,2.271,z,.954)
          }
          if(!meeting){
            if(j!==2)stall(at(b,6.866*s,0,z+.217,-s*PI/2),j%2?sea:s>0?clay:blue);
            else cargo(b,6.229*s,.009,z)
          }
        }
      }
      if(meeting){
        for(let j=0;j<5;j++)b(j%2?shell:white,0,j*.205+.083,-8.413-j*.358,14.693-j*.33,.208,9.26-j*.679);
        const court=at(b,0,1.019,-8.656);
        house(court,12.719,4.513,4.472,bone,tile);
        for(let i=-3;i<=3;i++){
          const x=i*2.047;
          if(i!==0){
            court(clay,x,2.146,3.423,.463,4.292,.47);
            court(gold,x,.324,3.423,.617,.171,.597);
            court(white,x,.14,3.423,.773,.236,.773);
            court(wood,x,4.017,3.423,.67,.202,.597)
          }
        }
        court(red,0,4.321,3.481,14.175,.422,.527);
        roof(court,0,4.643,.544,15.261,8.845,tile,7);
        for(let s of [-1,1]){
          court(gold,s*1.001,1.623,2.387,.091,3.254,.168);
          lantern(court,s*2.847,3.415,3.671);
          banner(b,s*5.061,4.417,-2.454,red,1.224);
          for(let i=0;i<8;i++){
            let z=-3.941+i*2.658;
            b(clay,6.923*s,1.771,z,.362,3.548,.358);
            b(gold,6.923*s,.247,z,.421,.115,.417);
            if(i%2===0)lantern(b,s*6.581,2.698,z,.816)
          }
          b(copper,s*6.923,3.516,5.422,.541,.287,22.49);
          for(let j=0;j<4;j++)b(j%2?tile:slate,s*6.923,3.813+j*.253,5.422,3.557-.692*j,.249,22.51)
        }
        // Open bamboo strips and weights on the records desk.
        const desk=at(b,-.263,0,1.761);
        for(let i of [-1,1])for(let j of [-1,1])desk(bark,1.319*i,.443,.397*j,.135,.897,.149);
        desk(copper,0,.858,0,3.003,.168,1.202);desk(gold,0,.771,0,2.869,.042,1.106);
        for(let i=0;i<11;i++)desk(peach,i*.111-.484,.976,.051,.101,.068,.811);
        for(let s of [-1,1])desk(wood,.067,1.024,.242*s,1.281,.027,.031);
        desk(ink,-1.021,1.023,.144,.334,.161,.291)
      }else{
        townWall(at(b,0,0,-10.277),34);
        for(let s of [-1,1])for(let j=0;j<3;j++){
          let z=-4.721+j*6.514;
          banner(b,5.751*s,3.411,z,s===1?rose:sea,.934)
        }
      }
    }else{
      // The causeway at Changban and the muddy road north.
      for(let s of [-1,1]){
        for(let j=0;j<13;j++){
          let z=-16.526+j*3.306,x=s*(7.4+rnd()*1.83);
          tree(at(b,x,0,z),.732+rnd()*.659,!wet);
          for(let i=0;i<9;i++)grass(b,s*(5.202+rnd()*1.304),0,z+rnd()*3.664,wet?1.21:1.7,!wet);
          b(slate,x*.814,.221,z+.891,.62+rnd()*.614,.427+rnd()*.237,.661);
          if(j%3===0){
            const verge=at(b,s*(s<0?7.169:4.971),0,z+.914);
            verge(bark,0,1.19,0,.139,2.54,.14);verge(wood,0,2.362,0,1.116,.126,.16);
            if(wet)lantern(verge,-.413*s,1.712,.016,.873);
            else verge(peach,-.112*s,1.976,0,1.317,.393,.113)
          }
        }
        for(let i=0;i<16;i++){
          let z=-17+2.74*i,a=11.79+rnd()*8.921;
          for(let j=0;j<4;j++)far(j===3?olive:0x896947,s*a,.56+j*.913,z,8.952-j*1.333,1.168,5.1)
        }
      }
      if(wet){
        for(let j=0;j<62;j++)b(j%2?0x659699:0x68aaba,(rnd()-.5)*10,.002,-12+rnd()*30,.526+rnd()*1.237,.017,.332+rnd()*.66)
      }else{
        house(at(b,-5.514,0,-14.652),7.13,3.25,4.56,bone);
        house(at(b,4.431,0,-17.496),5.568,4.491,4.457,shell)
      }
    }
  }else if(act===0){
    bank(0,-8.541,36,10,false);
    for(let i=-2;i<=2;i++)house(at(b,i*5.643,1.098,-9.184),5.071,3.111+rnd()*1.685,4.633,i%2?shell:bone);
    for(let x of [-9.871,-5.694,2.181,7.35,13.497])tree(at(b,x,1.081,-5.473),1.07,true);
    pier(0,-2.521,29,0,true);
    stall(at(b,-3.822,.693,-2.165),red,false);
    lantern(b,-2.368,2.383,-1.841,.783);
    banner(b,.582,4.141,-2.988,rose);
    for(let i=0;i<5;i++)cargo(b,1.352+i*.903,.673,-2.112,.771,i%2?wood:copper);
    bank(0,24,47,12,true,.694);townWall(at(far,3,1.227,-17.621),35)
  }else if(act===2||act===7){
    bank(0,-20.146,66,9.819,true);
    townWall(at(b,0,1.131,-17.259),45);
    for(let i=-4;i<=4;i++){
      house(at(far,i*5.13,1.097,-22.612),4.898,3.61+(i%3+2)*1.04,5.018,bone);
      if(dusk)for(let j=0;j<3;j++){
        lantern(b,i*4.882+j*.829,4.927,-16.046,.75);
        glow(gold,i*4.882+j*.829,.053,-14.318,1.251,.022,.105)
      }
    }
    if(act===7){
      bank(0,11.652,41,9.154,true,1.113);
      pier(.137,3.821,22,PI/2);
      pier(-.141,-1.41,12,0);
      cargo(b,-2.327,.685,-1.134,.717);
      b(wood,-2.854,2.167,-1.789,.124,3.094,.147);
      b(wood,-2.487,3.535,-1.789,1.061,.121,.126);
      lantern(b,-2.122,2.825,-1.789,.92)
    }else bank(0,21.51,38,10.2,true,.679)
  }else if(act===4||act===5){
    bank(0,20.517,72,12,true,.68);
    bank(0,-25.663,62,14,true,1.111);
    for(let i=0;i<18;i++){
      const x=12.133+i*.855,z=-12.113+2.24*sin(i*.77),h=6.27+rnd()*8.028;
      for(let j=0;j<5;j++){
        let y=h*(j+.5)*.195;
        far([wood,0xa2422d,0xc46343,0xbe5037,olive][j],x,y,z-.617*j,1.351,h*.211,6.636)
      }
    }
    for(let i=-4;i<5;i++){
      house(at(far,i*4.85,1.21,-23.112),4.342,2.946+rnd(),3.681,bone);
      if(night)for(let j=0;j<4;j++)glow(j%3?gold:rose,i*4.88+j*.673,1.449,-18.706,.238,.257,.253)
    }
  }else{
    // An island forces a choice of two channels. The ferry chooses west.
    bank(0,-20.767,9.179,18.311,true,1.137);
    bank(0,-11.683,5.683,3.934,true,.791);
    for(let s of [-1,1]){
      bank(s*22.681,1.243,14.51,43,true,.912);
      far(wood,s*15.766,.22,-9.744,6.183,1.381,5.356);
      house(at(b,s*15.574,.998,-9.744,-s*PI/2),5.133,3.28,3.296,shell);
    }
    tree(at(b,0,1.051,-11.551),1.183,true);
    banner(b,1.638,4.114,-11.773,blue,.812);
    house(at(b,-9.39,1.442,-23.681),5.331,3.439,4.032);
    bank(-9.378,-26.213,11.047,9.516,true,1.487);
    pier(-9.979,-20.812,17,0)
  }
  endFar();endStatic();endGlow();


  // Streets and handcarts. The axle angle depends on actual displacement.
  function pushcart(x,z,travel,r=1,covered=false){
    const D=at(p,x,0,z,0,r),a=travel/(.534*r);
    D(wood,0,.544,0,2.073,.148,.188);
    for(let s of [-1,1]){
      for(let i=0;i<12;i++){
        let h=i*TAU/12+a;
        D(ink,s*.934,.559+.49*cos(h),.49*sin(h),.183,.128,.273,h);
        if(i%2===0)D(copper,s*.941,.559+.241*cos(h),.241*sin(h),.106,.473,.113,h)
      }
      D(ochre,s*.991,.559,0,.214,.227,.223,a);
      D(wood,s*.56,.778,-.602,.114,.116,2.832);
      D(copper,s*.754,.978,.054,.148,.397,1.946);
      for(let i of [-1,1])D(wood,s*.744,1.117,.77*i,.136,.663,.173)
    }
    D(ochre,0,.753,.051,1.612,.174,2.062);
    D(wood,0,.962,.996,1.601,.369,.127);
    cargo(D,.048,.838,.376,.931,peach);
    cargo(D,-.151,.853,-.598,.713,shell);
    D(jade,.369,1.601,.374,.592,.317,.531);D(bone,.36,1.588,.374,.178,.348,.579);
    if(covered){
      for(let j=-2;j<=2;j++)D(j%2?blue:tile,j*.32,2.104-.129*abs(j),.036,.321,.188,2.157);
      for(let s of [-1,1])for(let i of [-1,1])D(bark,s*.706,1.44,i*.832,.088,1.109,.087)
    }
  }
  function support(x,z,t,travel,shift,running=false){
    const W=at(p,x,0,z,0,.963);
    actor(W,'a',t,{walk:travel,run:running,lean:.123+.036*travel,look:shift,
      left:[-.549,.837,.458],right:[.554,.859,.46]})
  }
  function procession(t){
    const start=wet?1.83:.571;
    const stride=step(t,start,start+1.12);
    const travel=max(0,t-start)*stride*(wet?.742:1.157);
    const z=(wet?-6.991:-9.13)+travel;
    const y0=z-2.506;
    const panic=step(t,8.442,10.917),dash=beat(t,11.382,17.671,1.39);
    pushcart(.071,z,travel,1,wet);
    support(.071,y0,t,stride,wet?-.868*(1-step(t,4.793,6.56)):-.813*(1-step(t,2,4))+.778*dash,!wet&&t>12);
    const A=step(t,2.426,4.841),hop=beat(t,3.328,6.825,1.179);
    const x=wet?-1.528+.405*step(t,3.269,6.378)-.514*step(t,10.883,13.441):-1.421+.153*hop-.162*(1-hop);
    const boyZ=wet?y0+1.409+step(t,3.44,5.63)*.83:y0+.107+2.347*A+1.182*step(t,6.661,8.31)-5.084*panic+1.943*step(t,14.388,17.741);
    const facing=wet?2.987*(1-step(t,2.66,4.19))+.168-.44*step(t,11.488,13.791):step(t,3.154,4.41)*1.018-1.443*step(t,5.182,7.19)+.738*step(t,13.91,16.89);
    if(!wet){
      p(wood,-1.133,.775,z-.198,.766,.119,1.351);
      p(copper,-1.137,.873,z-.184,.741,.099,1.314);
    }
    const boy=at(p,x,hop*(wet?0:.931),boyZ,facing,.962);
    actor(boy,'b',t,{walk:wet?stride:1-.76*hop,run:!wet,look:wet?.246*sin(t*1.132):hop*sin(4*t)*.731+.343*cos(t*1.461),
      shock:wet?.303:panic,
      right:wet?[.561,.909,.397]:hop>.014?[.428,1.883*hop+1.013*(1-hop),.344]:null,
      left:wet?[.276,1.043,.395]:null});
    if(wet)lanternLight.position.set(-1.327,2.833,y0+.986);
    const n=wet?12:22;
    for(let i=0;i<n;i++){
      let s=i%2?1:-1,j=floor(i/2),phase=.434*sin(1.163*t+i);
      const scatter=wet?0:step(t,7.428+i*.121,10.891+i*.131);
      let x=s*(2.561+(j%2)*1.479+.34*phase+scatter*.518);
      let z0=(wet?-11:-13.8)+j*2.362+(i%3)*.403;
      let dist=t*(wet?.676+.051*(i%3):.85+(i%4)*.114)+scatter*(1.301+(i%4)*.547);
      let zp=s<0?z-4.347-(j%6)*2.53+.517*sin(t*.723+i):z0+dist;
      if(s<0&&j>5)continue;
      if(zp>25)continue;
      const W=at(p,x,0,zp,.123*phase+s*.33*scatter,.741+.052*(i%4));
      actor(W,2+i,t,{walk:.981,run:!wet&&scatter>.249,look:.243*sin(i+t*.95),shock:.82*scatter});
      if(i%3===1)cargo(W,0,.638,-.433,.626,wood);
      if(wet&&i%4===2)W(0xe8bc71,0,2.304,0,1.339,.141,1.061)
    }
    if(!wet)for(let i=0;i<44;i++){
      let u=(t*.497+i*.546)%1,z0=z-4.41+sin(2.973*i)*7;
      drift(peach,sin(3.947*i)*4.474,.079+.557*u,z0-1.074*u,.151+.094*u,.096,.202)
    }
    return [0,0,z]
  }
  function documents(t){
    const D=at(p,-1.814,0,.442,.667,1);
    const retort=beat(t,5.227,8.836,.567),answer=beat(t,13.078,16.448,.494);
    const halt=step(t,6.14,9.041),arrival=step(t,.297,8.756);
    const arrivalZ=-5.002+5.168*arrival;
    const W=at(p,.371+1.745*arrival,0,arrivalZ,-.247-1.096*halt,.97);
    actor(D,'a',t,{look:.43*retort+.117*sin(3*t),right:[.406,1.027+.482*retort,.539+.142*retort],left:[-.348,1.049,.167]});
    actor(W,'c',t,{walk:1-halt,look:.201*sin(t*2.217),left:[-.226,1.059+halt*.207,.467],right:[.258,1.082+.204*halt,.482]});
    W(peach,.012,1.061+.214*halt,.512,.684,.23,.099);W(rose,.001,1.061+.214*halt,.514,.077,.236,.111);
    for(let i=-1;i<=1;i++)W(bark,.231*i,1.061+.214*halt,.567,.044,.211,.026);
    const B=at(p,-.391+step(t,10.843,13.223)*.581,0,.073,-.209+.729*step(t,10.101,12.787),.951);
    actor(B,'b',t,{walk:beat(t,10.843,13.216,.47),look:1.011*answer-.376*cos(t*.973),right:[.317,1.134+answer*.396,.303+.343*answer],left:[-.248,1.016,.316]});
    for(let i=0;i<8;i++){
      let x=i%2?-4.156:4.141,z=-3.918+floor(i/2)*2.412;
      actor(at(p,x,0,z,-Math.sign(x)*1.032,.864),i+2,t,{look:.266*cos(t*1.14+i*.66),right:[.288,1.031+.108*sin(i+t*3),.346]})
    }
    return [0,0,0]
  }
  function home(t){
    // Mother waves from the market gate. The three walk home together.
    const arrive=step(t,0,5.182),invite=step(t,7.782,9.283),turn=step(t,10.769,12.654),go=step(t,11.917,17.735);
    const bx=lerp(-.829,-.39,arrive)-.38*turn,ax=1.447-.347*invite;
    const z=-5.669+7.282*arrive+8.028*go;
    const motherZ=-5.117+3.963*arrive+10.306*step(t,9.72,17.745);
    const angle=.227+.967*arrive-1.198*turn;
    const W=at(p,bx,0,z,angle,.956);
    const point=beat(t,8.201,11.486,.526);
    actor(W,'b',t,{walk:1-step(t,4.24,5.113)+beat(t,11.888,17.812,.731),run:t<5.114,look:-.517*point+.12*sin(3*t),right:point>.024?[.161,1.085+.463*point,.643]:null});
    actor(at(p,ax,0,2.125+7.136*go,-1.597*(1-turn)-.112,.976),'a',t,{walk:beat(t,11.86,17.827,.674),look:.37*sin(t*2.433),left:turn<.72?[-.46,1.144+.249*beat(t,5.668,7.753),.317]:null});
    const wave=beat(t,.412,4.123)+beat(t,8.855,12.319);
    const mother=at(p,-2.316+go*.238,0,motherZ,.269,.926);
    actor(mother,'mother',t,{walk:beat(t,.12,5.223)+beat(t,9.721,17.8),left:[-.467+.184*wave*sin(t*8.33),1.073+.822*wave,.291],right:[.492,.982,.358]});
    mother(ochre,.512,.754,.332,.658,.361,.492);mother(peach,.512,.923,.332,.722,.086,.519);
    for(let j=0;j<3;j++)mother(j%2?gold:rose,.351+.179*j,1.022,.337,.18,.164,.199);
    for(let i=0;i<18;i++){
      let j=floor(i/2),s=i%2?-1:1;
      const X=s*(3.166+1.557*(j%2)),Z=-7.734+j*2.316+.395*sin(t*.784+i);
      actor(at(p,X,0,Z,-s*1.353,.753+.079*(i%3)),i+2,t,{walk:.27,look:sin(t*1.677+i)*.396});
    }
    for(let i=0;i<5;i++){
      let x=2.322+.408*sin(i*11.34+t*.963),y=.233+.08*abs(sin(i+t*10)),zp=z+.641*i-.687;
      const chick=at(p,x,y,zp,.127*cos(i*5.294+t*2),i===0?1:.68);
      chick(i?gold:bone,0,0,0,.301,.261,.404);
      chick(i?honey:white,0,.194,.126,.236,.224,.232);
      chick(clay,0,.174,.281,.15,.067,.112);
      for(let s of [-1,1]){
        chick(ink,s*.079,.228,.245,.031,.031,.028);
        chick(ochre,s*.084,-.191,s*.075*sin(t*9.921+i),.044,.172,.059)
      }
    }
    return [0,0,z]
  }
  function fleets(t){
    if(act===2){
      for(let i=0;i<8;i++){
        const row=i%2,x=(floor(i/2)-1.5)*11-8.316+t*(row?1.076:1.392);
        flagship(x,-6.518-row*5.68,t,-.034,.867+.291*row,blue,i,row===0)
      }
    }else if(act===4){
      const retreat=step(t,5.043,17.717);
      for(let i=0;i<5;i++){
        const z=-11.862+.406*abs(i-2)-5.239*retreat;
        flagship(-19.46+i*9.49+.97*sin(i),z,t,.159+retreat*.636,.891,blue,i,i===2)
      }
      for(let i=0;i<4;i++)flagship(-23.658+i*9.727+step(t,0,8.142)*11.494,-4.838-abs(i-1)*.683,t,.171,.78,i%2?red:sea,i+6,true)
    }else if(act===5){
      for(let i=0;i<4;i++)flagship((i-1.54)*10.36+t*.156,-12.375+sin(i)*.786,t,.217,.946,blue,i,true);
      // Empty vessels in the distance. No depiction of commanders or combat.
      const u=step(t,0,10.113);
      flagship(-6.778+9.172*u,-4.442-u*4.011,t,.384,.727,white,5);
      flagship(9.777+3.462*u,-5.352,t,.573,.874,red,9)
    }else if(act===7){
      for(let i=0;i<3;i++){
        const x=i*15.879-19.377+t*.587;
        flagship(x,-11.267,t,.154,.674,blue,i,true)
      }
      flagship(13.682-t*.781,-6.017,t,PI,.59,red,5);
    }else if(act===0){
      flagship(-14.49+t*.774,14.391,t,PI-.148,.834,sea,0);
      skiff(at(drift,10.963,.029*cos(t*1.63),-1.813,.094,.941),7.138,2.326,false)
    }else if(act===9){
      flagship(6.28+.124*t,-5.89-t*.884,t,1.334,.856,red,12);
      flagship(11.228,-18.451+.823*t,t,-1.571,.627,blue,14);
      flagship(-10.29,-18.491-t*.312,t,1.989,.519,sea,3)
    }
  }
  function route(t){
    if(act===0)return [-3.553+.148*t+4.017*step(t,5.491,17.874),1.32+.348*t,-.146-.29*beat(t,3.63,14.433,3.77)];
    if(act===2)return [-1.921+t*.213,.113+.718*sin(.267*t),-.183];
    if(act===4)return [-3.541+.467*t-2.121*step(t,5.9,16.53),.706+.386*sin(.534*t),.114];
    if(act===5)return [.397*cos(t*.4),1.003+.183*sin(t),.026*cos(.59*t)];
    if(act===9){
      const turn=step(t,3.05,10.61),done=step(t,8.625,16.647);
      return [-1.036-7.344*step(t,4.262,16.927),10.043-1.347*t,PI/2+.093+.662*turn-.682*done]
    }
    return [0,0,0]
  }
  function ferry(t){
    const [x,z,yaw]=route(t),heave=.051+.061*sin(t*2.103);
    const D=at(p,x,heave,z,yaw),deck=.614;
    skiff(D,8.401,2.677,true);
    if(act===0){
      const afloat=step(t,4.157,7.758);
      const A=at(D,-.992,deck,-.039,.553-.377*step(t,3.371,6.577));
      const grip=paddle(D,-.958,1.981,.608,3.291*t,.31+.689*afloat);
      actor(A,'a',t,{look:.377*cos(2.207*t),...grip});
      const point=beat(t,.437,3.714,.494),shock=beat(t,14.657,17.802,.537);
      const B=at(D,1.139+.329*step(t,1.88,4.181),deck,-.064,-1.331+.617*step(t,3.167,5.434),.954);
      actor(B,'b',t,{walk:.346*point,look:point*.254+.208*sin(t*.954),left:[-.429,1.024+.347*point,.48],right:[.421-.431*shock,1.017+.201*shock,.403+.276*point],shock});
      lanternLight?.position.set(x,2,z)
    }else if(act===2||act===4){
      const early=act===2;
      const point=early?beat(t,.466,3.791,.439):beat(t,6.286,9.86,.631);
      const ask=early?beat(t,3.852,7.357):beat(t,10.172,14.367);
      const lookAway=early?step(t,8.341,11.913):step(t,13.908,16.968);
      const reply=early?step(t,12.057,13.729):0;
      const B=at(D,-.464+point*.193,deck,-.146,.748+.522*point-.474*reply+1.068*lookAway,.963);
      actor(B,'b',t,{look:.076*point-.132*reply+.156*sin(t*2.91),shock:point*.8,
        right:[.273,.994+.531*point,.294+.551*point],left:[-.41,.981+.218*reply,.151+.266*reply]});
      const A=at(D,1.429,deck,.124,-.992-.372*ask-.424*lookAway);
      actor(A,'a',t,{look:.133*sin(t*2.331)+.241*ask,left:[-.374,1.021+.381*ask,.231+.546*ask]});
      if(early){
        D(wood,-2.546,1.624,-.719,.119,2.112,.127);
        D(bone,-2.673,2.427,-.721,1.931,.141,2.283)
      }
    }else if(act===5){
      const burst=step(t,9.557,11.549),save=step(t,12.217,15.172),grasp=step(t,14.922,16.344);
      const back=beat(t,10.014,12.941,.8);
      const boyX=.924+1.214*step(t,2.572,8.219)-1.108*save-.289*grasp;
      const oldX=-1.227+.332*save+.153*grasp;
      const lift=.037*burst*sin(t*5.33)+.167*back;
      const A=at(D,oldX,deck+lift,.034,.767+.515*save);
      const B=at(D,boyX,deck+lift,-.06,1.161+.83*step(t,2.658,4.963)-3.206*save,.964);
      const closed=step(t,14.598,16.129);
      const hold=D.world(0,deck+1.169+lift,.284);
      const ga=tie(D.world(oldX+.491,deck+1.131,.431),hold,closed);
      const gb=tie(D.world(boyX-.391,deck+1.269,.438),hold,closed);
      actor(A,'a',t,{look:.189*cos(2.2*t)-.151*grasp,walk:.619*beat(t,12.259,15.921),shock:burst,gripL:save>.6?ga:null,
        left:[-.271,1.02+.188*save,.177+.441*save],right:[.183,1.043+.206*burst,.389+.287*save],lean:.065*grasp});
      actor(B,'b',t,{look:.161*sin(2.3*t)+.196*grasp,gripR:save>.6?gb:null,walk:beat(t,2.572,8.219,.915)*.53+beat(t,12.193,15.223,.614),
        shock:burst,lean:.064*grasp,left:[-.118,1.075+.211*save,.299+.425*save],right:[.117,1.073+.397*back,.216+.344*save]});
      lanternLight.position.set(x,3.176,z+1.272)
    }else if(act===9){
      const take=step(t,1.432,3.939);
      const A=at(D,-1.52+take*.267,deck,-.369,1.321-.233*take);
      actor(A,'a',t,{look:.231*cos(.976*t),left:[-.22,1.086+.342*beat(t,3.864,7.417),.27+.522*beat(t,3.864,7.417)]});
      const direction=beat(t,7.723,12.174);
      const B=at(D,.663+.431*take,deck,.374,.384+.849*direction,.945);
      const swing=3.496*t;
      const grip=paddle(D,.704+.463*take,1.886,.961,swing,.341+.659*take);
      actor(B,'b',t,{look:.334*sin(2.714*t),...grip,right:[.22,1.447,.67],gripR:direction>.513?null:grip.gripR});
      lanternLight.position.set(x,3.258,z+1.412)
    }
    for(let s of [-1,1])for(let i=0;i<10;i++){
      const u=(i*.1+t*.529)%1;
      D(wet||night?0x648ba5:0xbafffd,-2.789-5.117*u,.019-heave,.154*s*sin(i*5.611)+s*(1.334+.636*u),1.023*(1-u)+.079,.057,.154)
    }
    return [x,heave,z]
  }
  function overlook(t){
    const walk=step(t,.197,3.237),touch=step(t,12.207,15.424),listen=step(t,13.166,15.86);
    const W=at(p,-2.211+.714*walk+.421*touch,.679,-1.214,1.574-.332*listen);
    actor(W,'a',t,{walk:beat(t,0,3.213,.415)+.434*beat(t,12.258,15.475),look:.315*sin(.872*t),right:[.126,1.045+.321*touch,.207+.643*touch]});
    const boy=at(p,.151,.679,-1.584,-1.519-1.267*step(t,6.022,8.764)+1.927*listen,.976);
    actor(boy,'b',t,{look:-.147*cos(1.4*t)+.229*listen,left:[-.431,1.046+.462*beat(t,3.201,5.256),.14+.586*beat(t,3.201,5.256)]});
    lanternLight.position.set(-1.683,2.785,-.293);
    return [0,.69,-1.14]
  }


  const shower=Array.from({length:613},()=>[rnd()*26-13,rnd()*10,rnd()*32-16,.259+rnd()*.683]);
  function drizzle(t,z){
    for(let i=0;i<shower.length;i++){
      const [x,y,k,r]=shower[i];
      const h=10-(y+t*(18+r*6.718))%10;
      drift(i%4?0xacd6e2:0xdbebf8,x-.21*h,h,z+k,.016,.282+.327*r,.015,.061,0,.204);
      if(i%4===0&&h<2.1)drift(0xc3e5ee,x,.067,z+k,.192*(1-h*.313),.056,.113)
    }
  }
  function distantGlow(t){
    const mark=step(t,9.442,10.822);
    fireLight.intensity=mark*(3.316+.484*sin(t*15.114));ambient.intensity=1.191+mark*.359;
    scene.fog.color.copy(C(horizon)).lerp(C(0xff7142),.272*mark);
    for(let i=0;i<68;i++){
      const x=13.61*sin(i*13.278),z=-15.623+2.433*sin(i*.827);
      let u=step(t,9.684+sin(i*.738)*.466,10.576+(i%9)*.216);
      if(u<.002)continue;
      let h=u*(2.007+(i%5)*.552+1.335*sin(7.846*t+i)+.519*cos(t*10.51-i));
      for(let j=0;j<4;j++){
        let w=j*.142+.226;
        shine([0xff4021,0xff7f16,0xffb517,0xffef78][j],x+.119*j,h*(.518-j*.088),z+.092*j,w,h*(1-.181*j),w+.223)
      }
      let s=((i*.514+t*.426)%1);
      drift(i%3?0x48374e:0x6a4752,x+.613*s,2.533+s*7.41*u,z-.918*s,(1+s)*u,(1.152+s)*u,(1+s)*u);
      shine(0xffcf45,x+1.073*sin(i*2+t),1.191+s*5.291*u,z+s*.724,.083,.133,.086);
      shine(i%2?0xffad19:0xff5621,x,.081,z+3.115+(i%6)*1.39,.743*u,.036,.283*u)
    }
  }
  function birds(t,center){
    const x0=center[0],z0=center[2];
    if(wet||night||act===3||act===8)return;
    for(let j=0;j<10;j++){
      const k=act===1?step(t,7.298+j*.059,9.734+j*.16):1;
      let x=-10.473+1.294*t+sin(j*3.214)*3.232,y=4.636+1.213*cos(j*3.49)+.683*sin(j+t*1.633),z=-3.112-j*.654;
      if(act===1)y=.135+8.215*k;
      if(act===9)y+=3.426;
      const D=at(drift,x0+x,y,z0+z,1.13,.752);
      D(bone,0,0,0,.216,.164,.484);D(bone,0,.074,.228,.14,.164,.161);
      D(gold,0,.079,.371,.081,.073,.152);
      const a=sin(t*9.39+j)*k;
      for(let s of [-1,1]){
        D(white,.261*s,.116*a,.012,.332,.067,.226,0,0,s*a*.693);
        D(slate,.439*s,.226*a,-.046,.173,.043,.176,0,0,s*a*.46)
      }
    }
  }
  function update(t){
    cloud.position.x=1.827*sin(t*.149);cloud.rotation.y=t*.0037;
    if(!lane){foam(t);fleets(t)}
    let center;
    if(act===1||wet)center=procession(t);
    else if(act===3)center=documents(t);
    else if(act===7)center=overlook(t);
    else if(act===8)center=home(t);
    else center=ferry(t);
    if(night)distantGlow(t);
    if(wet)drizzle(t,center[2]);
    birds(t,center);
    for(let i=0;i<flutter.length;i++){
      const [pos,angle,k,c]=flutter[i];
      winds(at(drift,...pos,angle,k),t,c,i*.643)
    }
    endCast();endDrift();endLight()
  }

  // A continuous rail in the local coordinates of the moving boat/cart:
  // [time, look x,y,z, azimuth, elevation, range, field of view].
  const moves=[
    // Empty toll tray, the ferryman, then a last look back at the city.
    [[0,-.34,2.023,-.695,.318,.296,8.86,43],[3.49,.651,2.071,-.311,-.374,.135,5.17,42],
     [5.96,-.948,2.002,.006,.475,.126,4.818,42],[8.491,-.418,1.857,-.126,.792,.263,7.424,42],
     [12.89,0,1.408,-1.316,.36,.485,12.88,44],[15.401,.745,2.091,-.256,-.223,.153,5.277,42],
     [18,1.201,2.222,0,-.617,.04,4.327,42]],
    // Alongside the wagon, up to the searcher's line of sight, then out
    // over the crowd as the stream of travellers breaks apart.
    [[0,-.631,1.162,-1.61,-1.215,.346,5.47,43],[2.718,-.618,1.211,-2.17,-1.234,.187,4.943,42],
     [5.107,-.854,1.712,-.198,-.616,.218,5.976,42],[7.949,-1.111,1.437,.51,-.118,.268,7.808,44],
     [11.155,-.149,1.115,-1.545,.498,.628,12.91,44],[14.372,-.867,1.267,-2.486,-.763,.283,7.131,42],
     [17.987,-.791,1.16,-1.76,-1.09,.157,6.492,42]],
    [[0,.223,1.897,-.274,-.365,.096,7.381,42],[3.617,-.077,2.062,-.248,.633,.048,5.531,40],
     [6.735,1.139,2.192,.002,-.643,.132,4.54,42],[9.219,.939,2.178,-2.117,-.431,.269,10.493,42],
     [11.918,1.226,2.417,-3.673,.128,.353,13.149,42],[15.019,.151,2.214,-.211,.804,.046,4.732,41],
     [18,.197,1.913,-.374,.537,.199,6.355,42]],
    [[0,0,2.261,-.19,-.287,.35,13.26,43],[4.263,.002,1.741,-.294,-.078,.212,8.335,42],
     [6.603,-1.367,1.447,.332,.661,.131,4.792,41],[8.729,-.036,1.321,.177,.283,.279,6.446,42],
     [10.62,1.736,1.461,.182,-.763,.188,4.775,42],[13.041,.737,1.433,.412,-.267,.267,6.137,42],
     [15.621,.274,1.358,.324,.666,.199,4.891,42],[18,0,1.236,.169,.449,.345,7.917,42]],
    [[0,.584,2.175,-4.764,-.351,.517,16.232,44],[4.88,.421,2.011,-1.945,.269,.341,9.09,42],
     [7.328,.079,2.042,-.256,.712,.028,5.043,42],[10.276,.649,2.123,-.456,-.431,.107,6.831,42],
     [12.564,1.216,2.204,.024,-.646,.076,4.91,42],[15.428,1.676,2.318,-3.378,.181,.362,11.206,43],
     [18,1.417,2.167,-5.384,.354,.436,14.627,44]],
    [[0,.534,2.001,-.473,.616,.16,7.157,42],[3.111,.786,2.203,-.664,.236,.146,4.831,42],
     [5.345,-.654,2.128,-.156,-.158,.084,5.224,42],[8.604,.314,2.137,-2.023,-.33,.201,8.846,43],
     [10.821,.531,2.254,-3.284,.142,.269,11.981,44],[12.389,.361,2.128,-1.395,.28,.141,7.993,42],
     [14.723,-.213,1.957,.042,.231,.214,5.171,42],[16.697,.003,1.887,0,-.171,.161,3.927,41],
     [18,.007,1.96,0,-.347,.181,4.856,42]],
    [[0,-.817,1.311,-1.81,-1.795,.243,5.124,42],[2.806,-.961,1.292,-1.889,-1.51,.167,4.316,42],
     [5.311,-.407,1.297,-2.016,-1.271,.165,4.667,42],[8.765,-.626,1.322,-.637,-.758,.359,8.489,42],
     [11.026,-.239,1.139,-.331,-.354,.573,12.417,43],[13.124,-1.181,1.228,-.829,-.682,.202,6.223,42],
     [16.532,-1.458,1.359,-.614,-.458,.142,4.761,41],[18,-1.046,1.221,-1.141,-.98,.268,6.221,42]],
    [[0,-1.031,1.536,-.37,.727,.235,6.466,42],[2.833,-.607,1.491,-.382,.269,.135,4.938,41],
     [5.683,-.17,1.609,-1.118,-.318,.069,5.667,42],[8.245,-.162,1.931,-3.191,-.016,.135,9.711,42],
     [11.719,-.271,2.13,-3.676,.617,.384,11.791,44],[14.236,-.316,1.442,-.331,.523,.273,5.213,42],
     [16.614,-.382,1.471,-.271,-.347,.091,4.193,41],[18,-.251,1.451,-.346,-.51,.121,5.159,42]],
    [[0,-.512,1.681,.015,.486,.477,11.051,43],[3.464,-.942,1.261,-.941,-.067,.239,7.866,42],
     [5.817,.44,1.389,-.166,-.49,.097,5.917,42],[7.738,1.109,1.364,.042,-.737,.194,4.417,42],
     [9.536,-.196,1.207,-.318,.578,.105,5.152,41],[12.56,-.451,1.146,-.172,.259,.189,6.812,42],
     [15.073,-.159,1.238,.414,-.118,.174,7.893,42],[18,-.173,.983,-.631,-.481,.537,12.886,44]],
    [[0,.417,1.917,.114,.907,.178,6.913,42],[3.008,.722,2.032,.177,.472,.116,4.934,41],
     [5.411,-.872,2.092,-.238,.913,.111,4.63,41],[7.519,-.38,2.006,.071,.586,.27,6.481,42],
     [10.022,.719,1.971,.071,.337,.155,5.57,42],[11.825,.259,1.784,.176,-.435,.296,7.113,42],
     [14.732,.568,1.209,.089,-1.318,.508,11.859,43],[18,1.41,1.116,.327,-1.639,.746,16.476,45]]
  ][act];
  function camera(t){
    let i=0;while(i<moves.length-2&&t>moves[i+1][0])i++;
    const a=moves[i],b=moves[i+1],k=step(t,a[0],b[0]);
    const [_,x,y,z,heading,elevation,r,fov]=a.map((v,j)=>lerp(v,b[j],k));
    let [cx,cz,yaw]=route(t),h=0;
    if(act===1||wet){
      const s=wet?1.83:.571;
      cz=(wet?-6.991:-9.13)+max(0,t-s)*step(t,s,s+1.12)*(wet?.742:1.157)
    }
    if(act===8)cz=-5.669+7.282*step(t,0,5.182)+8.028*step(t,11.917,17.735);
    if(act===7){h=.69;cz=-1.14}
    const target=[cx+x*cos(yaw)+z*sin(yaw),h+y,cz+z*cos(yaw)-x*sin(yaw)];
    const range=r*cos(elevation);
    const eye=[target[0]+range*sin(heading+yaw),target[1]+r*sin(elevation),target[2]+range*cos(heading+yaw)];
    return {eye,target,fov}
  }
  update(0);
  return {update,camera,floor:.11,radius:[2.66,22.41]}
};
