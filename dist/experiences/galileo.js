(() => {
  'use strict';
  const T=THREE,{sin,cos,PI}=Math,{smoothstep,clamp}=T.MathUtils;
  const v=(...p)=>new T.Vector3(...p);

  function sky(scene,rooftop,optical,noise){
    const uniforms={time:{value:0},ground:{value:Number(rooftop)},clouds:{value:noise},scope:{value:Number(optical)}};
    const dome=new T.Mesh(new T.SphereGeometry(360,48,32),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,uniforms,
      vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`
        varying vec3 dir;
        uniform float ground,scope,time;
        uniform sampler2D clouds;
        float field(vec2 p){return dot(texture2D(clouds,p)-.5,vec4(.58,.31,.16,.09));}
        void main(){
          vec3 d=normalize(dir);
          vec2 p=vec2(.8*d.x-.62*d.z,d.y+.36*d.z);
          float a=field(p*.48),b=field(p*2.5+vec2(.12*a,-.075*a));
          float f=field(p*9.1+.18*b),dust=field(p*34.+.32*f);
          float axis=dot(d,normalize(vec3(-.55,1.,.30)))-.193;
          float line=axis+.17*a+.051*b+.014*f+.0045*dust;
          float halo=exp(-abs(axis)*7.6);
          float rift=.76*exp(-abs(line)*65.)+.34*exp(-abs(line-.034-.011*b)*126.);
          float band=halo*max(.06,.74+1.32*a+.86*b+.56*f+.32*dust)*(1.-rift);
          vec3 c=mix(vec3(.006,.012,.037),vec3(.016,.046,.112),ground);
          vec3 gas=mix(vec3(.143,.32,.49),vec3(.69,.405,.285),clamp(.28+a+.39*b,0.,1.));
          c+=(.295+.52*ground)*(band*gas+.25*halo*vec3(.15,.283,.521));
          c+=ground*vec3(.11,.05,.18)*max(0.,.46+b)*exp(-abs(line-.05)*23.);
          // Thin cirrus and orange cityglow belong to the terrestrial sky.
          float h=exp(-max(.0,d.y+.022)*6.);
          vec2 q=vec2(p.x*.41+time*.0006,d.y*3.2);
          float vapour=smoothstep(.05,.49,field(q)+.38*field(q*4.2));
          c+=ground*(h*vec3(.09,.23,.34)+h*h*vec3(.48,.197,.054))*(.91+.29*a);
          c=mix(c,vec3(.485,.49,.628)+h*vec3(.37,.075,.03),ground*h*.41*vapour);
          c=mix(c,vec3(.012,.017,.025)+vec3(.013,.016,.03)*(a+b*.49),scope);
          gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(2.2)),1.);
          #include <colorspace_fragment>
        }`
    }));
    dome.renderOrder=-10;
    const positions=[],sizes=[];
    let seed=18013;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let i=0;i<(optical?1150:72000);i++){
      const a=PI*2*rnd(),y=2*rnd()-1,r=Math.sqrt(1-y*y);
      const x=r*cos(a),z=r*sin(a);
      if(i>17900 && Math.abs(y-.55*x+.3*z-.228)>rnd()*.19)continue;
      positions.push(x*285,y*285,z*285);
      sizes.push((optical?.19:1)*(.26+.39*rnd()+1.87*Math.pow(rnd(),23)));
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('magnitude',new T.Float32BufferAttribute(sizes,1));
    const stars=new T.Points(geo,new T.ShaderMaterial({
      uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:`
        uniform float time,ground;
        attribute float magnitude;
        varying float strength;
        varying vec3 tint;
        void main(){
          strength=magnitude*(.69+.105*ground*sin(2.*time+position.x))*mix(1.,smoothstep(-.08,.2,position.y/285.),ground);
          tint=mix(vec3(.52,.74,1.),vec3(1.,.855,.64),.45+.45*sin(position.z));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_PointSize=1.42+2.27*magnitude+5.*max(0.,magnitude-1.95);
        }`,
      fragmentShader:`
        varying float strength;
        varying vec3 tint;
        void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p);
          float flare=max(0.,strength-1.)*exp(-115.*min(abs(p.x),abs(p.y)))*exp(-13.*d);
          gl_FragColor=vec4(pow(tint,vec3(2.2)),strength*(exp(-64.*d)+.21*exp(-13.*d))+flare);
          #include <colorspace_fragment>
        }`
    }));
    scene.add(dome,stars);
    return (t,camera,rotation=0,horizon=Number(rooftop))=>{
      uniforms.time.value=t;
      uniforms.ground.value=horizon;
      dome.rotation.y=stars.rotation.y=rotation;
      dome.position.copy(camera.position);
      stars.position.copy(camera.position);
    };
  }

  function glow(size,color,opacity){
    const sprite=new T.Sprite(new T.SpriteMaterial({
      color,opacity,depthWrite:false,transparent:true,blending:T.AdditiveBlending,fog:false
    }));
    const bytes=new Uint8Array(64*64*4);
    for(let i=0;i<64*64;i++){
      const r=Math.hypot((i%64)-31.5,Math.floor(i/64)-31.5)/32;
      bytes.set([255,255,255,Math.round(255*Math.max(0,1-r)**3)],4*i);
    }
    const tex=new T.DataTexture(bytes,64,64);
    tex.needsUpdate=true;
    sprite.material.map=tex;
    sprite.scale.setScalar(size);
    return sprite;
  }

  // Relative positions on the two observation nights, east on the left.
  // The modern view of the cloud bands is reserved for the orbit model.
  function observation(scene,second){
    const group=new T.Group();
    const xs=second?[-.46,.49,1.54,2.55]:[0,-2.55,-1.27,2.33];
    for(const [i,x] of xs.entries()){
      const r=i===0?.207:.039;
      const body=new T.Mesh(new T.SphereGeometry(r,36,24),new T.MeshBasicMaterial({color:i?0xdbedff:0xffecc7}));
      body.position.set(x,[0,.045,-.014,.026][i],i*.18);
      body.add(glow(i?.5:1.75,i?0xe3dfff:0xffdc8a,.87));
      group.add(body);
    }
    // The optical field stop belongs to the eyepiece, not the night sky.
    const uniforms={aspect:{value:1},drift:{value:0}};
    const glass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms,transparent:true,depthTest:false,depthWrite:false,
      vertexShader:`varying vec2 screen;
        void main(){screen=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`varying vec2 screen;
        uniform float aspect,drift;
        void main(){
          vec2 p=screen*vec2(aspect,1.)/max(.92,min(1.12,aspect));
          float r=length(p)+.002*sin(drift);
          float edge=smoothstep(.869,.944,r);
          float brass=exp(-abs(r-.982)*86.);
          vec3 c=vec3(.012,.009,.009)+vec3(.53,.263,.097)*brass*(.59+.31*p.y-.18*p.x);
          c+=vec3(.035,.028,.062)*exp(-abs(r-.858)*44.);
          gl_FragColor=vec4(pow(c,vec3(2.2)),max(.31*smoothstep(.45,.934,r),.973*edge));
          #include <colorspace_fragment>
        }`
    }));
    glass.frustumCulled=false;glass.renderOrder=20;
    scene.add(group,glass);
    return (t,camera)=>{
      uniforms.aspect.value=camera.aspect;
      uniforms.drift.value=t;
      group.rotation.z=.028+.008*sin(.32*t);
      group.position.y=.023*sin(t*.67);
    };
  }

  function system(scene,noise,journey=false){
    const planet=makePlanet('jupiter',1.83);
    scene.add(planet);
    const moons=[];
    // Compress radii and distances; preserve the relative periods.
    for(const [i,period] of [1.769,3.551,7.155,16.689].entries()){
      const r=[2.8,4.02,5.51,7.42][i];
      const path=Array.from({length:240},(_,k)=>v(r*cos(k*PI/120),0,r*sin(k*PI/120)));
      const ring=new T.LineLoop(new T.BufferGeometry().setFromPoints(path),
        new T.LineBasicMaterial({color:0xa1c8ed,transparent:true,opacity:.29,depthWrite:false}));
      const color=[0xfcd08b,0xeee7d5,0xc9ae96,0x999391][i];
      const radius=[.135,.114,.19,.176][i]*(journey?1.31:1);
      const body=makeGalileanMoon(i,radius,noise);
      const halo=glow(1.11,color,.135);
      body.add(halo);
      const shadow=planet.userData.moons[i];
      const pivot=new T.Group();
      pivot.rotation.x=[.01,-.024,.017,-.032][i];
      const light=window.galileoSun();
      pivot.add(body,ring);scene.add(pivot);
      moons.push(t=>{
        const a=journey
          ? [-2.57,-.397,2.664,-.69][i]+2*PI*(t*.32-.35*16.689)/period
          : [-.31,.58,3.24,5.52][i]+2*PI*t*.32/period;
        body.position.set(r*cos(a),0,-r*sin(a));
        body.rotation.y=a;
        const z=body.position.z;
        shadow.set(body.position.x,-z*sin(pivot.rotation.x),z*cos(pivot.rotation.x),radius);
        const sunward=light.dot(shadow);
        halo.material.opacity=.16*(sunward>0?1:smoothstep(Math.sqrt(Math.max(0,r*r-sunward*sunward)),1.72,1.93));
        ring.material.opacity=journey?.46:.394*smoothstep(t,1.2,4.2);
      });
    }
    return t=>{planet.userData.animate(t);for(const move of moons)move(t);};
  }
  window.galileoSky=sky;
  window.galileanSystem=system;
  window.galileoGlow=glow;

  function venusPhases(scene){
    // A resolved disc, then an overhead cut to show the same light geometry.
    // Time, cloud contrast and the radii of the bodies are exaggerated.
    const uniforms={solar:{value:v()},time:{value:0}};
    const clouds=new T.ShaderMaterial({uniforms,
      vertexShader:`
        varying vec3 sphere,eye;
        void main(){
          sphere=normal;
          eye=-(modelViewMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 sphere,eye;
        uniform vec3 solar;
        uniform mat3 normalMatrix;
        uniform float time;
        void main(){
          vec3 n=normalize(sphere),N=normalize(normalMatrix*n);
          vec3 L=normalize(mat3(viewMatrix)*solar);
          float lon=atan(n.z,n.x)+.072*time;
          float p=n.y+.091*sin(3.*lon+3.6*n.y)*(1.-n.y*n.y);
          float veil=.52+.19*sin(22.*p+sin(7.*lon))+.127*sin(63.*p+5.*sin(2.*lon+7.*p));
          veil+=.059*sin(137.*p+3.*sin(lon*8.));
          float diff=dot(N,L);
          float limb=1.-max(0.,dot(N,normalize(eye)));
          float edge=smoothstep(-.045,.042,diff);
          vec3 amber=mix(vec3(.635,.319,.14),vec3(1.,.921,.692),veil);
          vec3 c=amber*(.16+.93*pow(max(0.,diff),.394))*edge;
          c+=vec3(.99,.713,.434)*pow(limb,2.46)*smoothstep(-.21,.018,diff);
          c+=vec3(.004,.006,.01)*(1.-edge);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`
    });
    const disc=new T.Mesh(new T.SphereGeometry(2.08,112,64),clouds);
    const orbits=new T.Group();
    const sun=new T.Mesh(new T.SphereGeometry(.848,40,24),new T.MeshBasicMaterial({color:0xffedb1}));
    sun.add(glow(7.41,0xffbd5e,.904));
    const light=new T.PointLight(0xfff6d9,54,20,1.27);
    const earth=new T.Mesh(new T.SphereGeometry(.46,40,26),new T.MeshStandardMaterial({color:0x468cd1}));
    const planet=new T.Mesh(new T.SphereGeometry(.411,40,26),clouds);
    orbits.add(sun,light,earth,planet,new T.AmbientLight(0xa2c5ff,.43));
    for(const r of [4.339,6.]){
      const points=Array.from({length:180},(_,i)=>v(r*cos(i*PI/90),0,r*sin(i*PI/90)));
      orbits.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(points),
        new T.LineBasicMaterial({color:0xbaa58b,transparent:true,opacity:.48})));
    }
    scene.add(disc,orbits);
    return (time,follow,aim)=>{
      uniforms.time.value=time;
      disc.rotation.y=-.041*time;
      planet.rotation.y=-.041*time;
      const close=follow||time<12;
      disc.visible=close;orbits.visible=!close;
      if(close){
        const q=smoothstep(time,follow?1.3:3.116,follow?15:9.03);
        const phase=2.241-2.191*q;
        // A nearby disc is larger when the illuminated side faces away.
        const d=7.29+4.26*q;
        uniforms.solar.value.set(sin(phase),.113,cos(phase));
        aim([.33*sin(q*PI),.19*cos(q*PI),d],[0,0,0]);
      }else{
        const q=(time-12)/6;
        earth.position.set(6*sin(q*1.91),0,6*cos(q*1.91));
        planet.position.set(4.339*sin(-2.4+q*3.104),0,4.339*cos(-2.4+q*3.104));
        uniforms.solar.value.copy(planet.position).negate().normalize();
        aim([-4.3+6*q,13.056+7*q,13.824-5*q],[0,0,0]);
      }
    };
  }

  function build(renderer,id){
    const scene=new T.Scene();
    const terrace=id==='terrace',roof=terrace||id==='scope'||id==='notebook';
    const optical=id==='eyepiece'||id==='second';
    const study=window.makeGalileoStudy(scene,id);
    const noise=window.galileoNoise();
    const tick=study?null:sky(scene,roof,optical,noise);
    const phase=id==='venus'?venusPhases(scene):null;
    let animate,orb;
    if(study)animate=study.animate;
    else if(phase)animate=null;
    else if(roof){
      const table=makeObservatory();
      scene.fog=new T.FogExp2(0x38506e,.023);
      const sun=new T.DirectionalLight(0x96cfff,1.63);
      sun.position.set(-5,4,-7);
      const fill=new T.DirectionalLight(0xffd096,.82);fill.position.set(3,3,5);
      orb=makePlanet('moon',6.35);
      orb.position.set(-43,17,-65);
      orb.add(glow(43,0x85caff,.68));
      scene.add(table,sun,fill,orb,new T.HemisphereLight(0x97bffa,0x542933,.52));
      animate=t=>{table.userData.animate(t);orb.userData.animate(t);};
    }else if(id==='luna'){
      const moon=makePlanet('moon',2.65);
      scene.add(moon);animate=moon.userData.animate;
    }else if(optical)animate=observation(scene,id==='second');
    else animate=system(scene,noise);
    if(study||roof)window.finishGalileoSet(scene,noise);
    const eye=v(),look=v(),arm=v();
    const polar=new T.Spherical();
    function pose(t,camera,view){
      const narrow=smoothstep(1.43-camera.aspect,0,.91);
      const follow=view.follow&&!terrace,q=t/18;
      const part=Math.min(2,Math.floor(t/6)),s=clamp((t-6*part)/6,0,1);
      const aim=(from,to)=>{eye.set(...from);look.set(...to);};
      let fov=40,shift=0,up=0;
      animate?.(id==='infinity'?t+24:t,camera);
      if(study)fov=study.frame(part,s,follow,aim);
      else if(phase)phase(t,follow,aim);
      else if(terrace){
        orb.position.y=14.3-4.3*narrow;
        aim([1.91+.093*sin(.16*t),1.64+.033*cos(.17*t),2.02],[-.04,1.594,-.05]);
        fov=42.5;
        shift=.153*(1-narrow);
        up=narrow*.17;
      }else if(id==='scope'){
        if(part===0)aim([-2.95+.84*s,2.68-.88*s,3.44-.73*s],[0,1.48,0]);
        if(part===1)aim([1.4-.26*s,1.34+.22*s,-.56+.83*s],[0,1.55,.04]);
        if(part===2)aim([.57-.55*s,1.52-.24*s,1.81-.91*s],[.02,1.53,-.02]);
        if(follow)aim([.06,1.32,1.12],[0,1.64,-.26]);
      }else if(id==='notebook'){
        if(part===0||follow)aim([.62-.13*s,1.88-.22*s,.51],[.54,1.046,.23]);
        else aim([1.27+.64*s,1.69-.22*s,1.7+.84*s],[.33,1.24,.07]);
      }else if(id==='luna'){
        if(part===0)aim([-1.75+s,1.05-.64*s,11.29-2.42*s],[0,.12,0]);
        if(part===1)aim([.73+.42*s,.58+.81*s,4.39-.63*s],[.824,.255+.73*s,2.28]);
        if(part===2)aim([1.15-3.32*s,1.39-.85*s,3.76+8.1*s],[.824-.76*s,.985-.93*s,2.28-2.22*s]);
        if(follow)aim([.18+.32*q,.12,5.6],[.84,.22,1.92]);
      }else if(optical){
        aim([.095*sin(t*.32),.095*cos(t*.13),9.04-.39*sin(.18*t)],[0,0,0]);
        if(follow)fov=36;
      }else{
        if(id==='infinity')aim([4.8-s*8,4+7*s,10+s*16],[0,0,0]);
        else if(part===0)aim([2.3-4*s,11+s*4,14-s*5],[0,.29,0]);
        else if(part===1)aim([-5.86+8.91*s,4.72-3.73*s,10.72-3.85*s],[0,.05,0]);
        else aim([4+s*3,5+s*12,9-6*s],[0,0,0]);
        if(follow)aim([1.1*sin(.18*t),13.8,9],[0,0,0]);
      }
      arm.subVectors(eye,look);
      polar.setFromVector3(arm);
      polar.theta+=view.yaw*PI/180;
      polar.phi=clamp(polar.phi-view.pitch*PI/180,.086,roof||study?1.87:2.99);
      camera.fov=fov+5*narrow;
      const distant=(id==='pisa'&&part===2&&!follow)||(id==='venice'&&(part===1||follow));
      if(!distant)polar.radius*=1+narrow*(study?.32:roof?.31:optical?.52:.28);
      if(id==='scope' && part===1 && !follow)polar.radius*=1+.58*narrow;
      // Keep the observed row and the reveal of all four moons inside a
      // portrait view. Apply the viewer's own zoom only after framing.
      const span=camera.aspect*Math.tan(camera.fov*PI/360);
      if(phase)polar.radius=Math.max(polar.radius,(t<12||follow?2.64:6.92)/span);
      if(study){
        if(id==='venice' && distant)camera.fov=Math.max(camera.fov,360/PI*Math.atan(7.84/(polar.radius*camera.aspect)));
        if(id==='venice'&&part===2&&!follow)polar.radius=Math.max(polar.radius,7.83/span);
        if(id==='pisa'&&(part===0||follow))polar.radius=Math.max(polar.radius,.558/span);
        if(id==='arcetri'&&t<8.5)polar.radius=Math.max(polar.radius,.651/span);
        if(id==='arcetri'&&(t>=12.5||t>=8.5&&follow))polar.radius=Math.max(polar.radius,1.29/span);
        if(id==='trial'&&part===2)polar.radius=Math.max(polar.radius,.321/span);
      }
      if(optical)polar.radius=Math.max(polar.radius,3.28/span);
      if(id==='infinity' || id==='moons' && (part!==1 || follow)){
        polar.radius=Math.max(polar.radius,8.56/span);
        up=.061*(1-narrow);
      }
      if(id==='notebook' && (part===0 || follow))polar.radius=Math.max(polar.radius,.34/span);
      polar.radius*=distant?1:view.zoom;
      if(distant)camera.fov=clamp(camera.fov*view.zoom,6,78);
      eye.copy(look).add(arm.setFromSpherical(polar));
      if(id==='luna' && eye.length()<3.06)eye.setLength(3.06);
      if(roof)eye.y=Math.max(1.14,eye.y);
      if(study)eye.y=Math.max(id==='venice'?1.13:1.226,eye.y);
      if(study&&id!=='venice'){
        eye.y=Math.min(5.146,eye.y);
        eye.x=clamp(eye.x,-6.35,6.35);
        eye.z=Math.min(6.516,eye.z);
      }
      camera.position.copy(eye);camera.lookAt(look);
      camera.setViewOffset(camera.aspect*1000,1000,-shift*camera.aspect*1000,1000*up,camera.aspect*1000,1000);
      tick?.(t,camera);
    }
    function dispose(){
      const resources=new Set([noise]);
      scene.traverse(o=>{
        if(o.geometry)resources.add(o.geometry);
        if(o.material)for(const mat of [].concat(o.material)){
          if(mat.map)resources.add(mat.map);
          resources.add(mat);
        }
        if(o.isInstancedMesh||o.isLight&&o.dispose)resources.add(o);
      });
      for(const item of resources)item.dispose();
      scene.clear();
    }
    return {scene,pose,dispose};
  }
  window.atlasEpisodes.find(f=>f.id==='galileo').build=build;
})();
