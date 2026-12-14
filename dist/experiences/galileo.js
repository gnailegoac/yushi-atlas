(() => {
  'use strict';
  const T=THREE,{sin,cos,PI}=Math,{smoothstep,clamp}=T.MathUtils;
  const v=(...p)=>new T.Vector3(...p);

  function sky(scene,rooftop,optical){
    const uniforms={time:{value:0},ground:{value:Number(rooftop)}};
    const dome=new T.Mesh(new T.SphereGeometry(360,48,32),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,uniforms,
      vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`
        varying vec3 dir;
        uniform float ground;
        float hash(vec2 p){
          vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        float noise(vec2 p){
          vec2 i=floor(p),f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                     mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
        }
        void main(){
          vec3 d=normalize(dir);
          vec2 p=vec2(d.x+.42*d.z,d.y-.32*d.z)*5.;
          float a=0.,s=.5;
          for(int i=0;i<6;i++){
            a+=s*noise(p);
            p=mat2(1.73,1.18,-1.18,1.73)*p+7.;
            s*=.53;
          }
          float belt=abs(dot(d,normalize(vec3(-.47,1.,.21)))+.16*(a-.47));
          float band=exp(-belt*6.2)*a;
          vec3 c=vec3(.012,.022,.063)+(.47+.53*ground)*band*vec3(.21,.34,.50);
          c+=vec3(.32,.21,.13)*band*pow(a,3.)+.05*vec3(.76,.38,1.)*a*a;
          float h=exp(-max(.0,d.y+.015)*5.);
          c+=ground*(h*vec3(.10,.21,.32)+h*h*vec3(.31,.135,.04))*(.69+.6*a);
          gl_FragColor=vec4(c,1.);
        }`
    }));
    dome.renderOrder=-10;
    const positions=[],sizes=[];
    let seed=18013;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let i=0;i<(optical?900:21000);i++){
      const a=PI*2*rnd(),y=2*rnd()-1,r=Math.sqrt(1-y*y);
      const x=r*cos(a),z=r*sin(a);
      if(i>9500 && Math.abs(y-.47*x+.21*z)>rnd()*.26)continue;
      positions.push(x*285,y*285,z*285);
      sizes.push((optical?.35:1)*(.32+1.9*Math.pow(rnd(),6)));
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('magnitude',new T.Float32BufferAttribute(sizes,1));
    const stars=new T.Points(geo,new T.ShaderMaterial({
      uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:`
        uniform float time;
        attribute float magnitude;
        varying float strength;
        varying vec3 tint;
        void main(){
          strength=magnitude*(.48+.12*sin(2.*time+position.x));
          tint=mix(vec3(.58,.76,1.),vec3(1.,.91,.72),.5+.5*sin(position.z));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_PointSize=1.4+2.2*magnitude;
        }`,
      fragmentShader:`
        varying float strength;
        varying vec3 tint;
        void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p);
          gl_FragColor=vec4(tint,strength*(exp(-60.*d)+.21*exp(-13.*d)));}`
    }));
    scene.add(dome,stars);
    return (t,camera)=>{
      uniforms.time.value=t;
      dome.position.copy(camera.position);
      stars.position.copy(camera.position);
    };
  }

  function glow(size,color,opacity){
    const sprite=new T.Sprite(new T.SpriteMaterial({
      color,opacity,depthWrite:false,transparent:true,blending:T.AdditiveBlending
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
      const r=i===0?.25:.05;
      const body=new T.Mesh(new T.SphereGeometry(r,36,24),new T.MeshBasicMaterial({color:i?0xdbedff:0xffecc7}));
      body.position.set(x,[0,.045,-.014,.026][i],i*.18);
      body.add(glow(i?.68:2.6,i?0x92c3ff:0xffdfad,.72));
      group.add(body);
    }
    scene.add(group);
    return t=>{
      group.rotation.z=.018+.014*sin(.32*t);
      group.position.y=.03*sin(t*.67);
    };
  }

  function system(scene){
    const planet=makePlanet('jupiter',1.83);
    const sun=new T.DirectionalLight(0xffeedc,2.8);
    sun.position.set(-10,6,14);
    scene.add(planet,sun,new T.AmbientLight(0x96b1e3,.65));
    const moons=[];
    // Compress radii and distances; preserve the relative periods.
    for(const [i,period] of [1.769,3.551,7.155,16.689].entries()){
      const r=[2.8,4.02,5.51,7.42][i];
      const path=Array.from({length:240},(_,k)=>v(r*cos(k*PI/120),0,r*sin(k*PI/120)));
      const ring=new T.LineLoop(new T.BufferGeometry().setFromPoints(path),
        new T.LineBasicMaterial({color:0xa1c8ed,transparent:true,opacity:.29,depthWrite:false}));
      const color=[0xfcd08b,0xeee7d5,0xc9ae96,0x999391][i];
      const body=new T.Mesh(new T.SphereGeometry([.135,.114,.19,.176][i],36,20),
        new T.MeshStandardMaterial({color,roughness:1}));
      body.add(glow(1.46,color,.36));
      const pivot=new T.Group();
      pivot.rotation.x=[.01,-.024,.017,-.032][i];
      pivot.add(body,ring);scene.add(pivot);
      moons.push(t=>{
        const a=[-.31,.58,3.24,5.52][i]+2*PI*t*.32/period;
        body.position.set(r*cos(a),0,-r*sin(a));
        ring.material.opacity=.32*smoothstep(t,1.2,4.2);
      });
    }
    return t=>{planet.userData.animate(t);for(const move of moons)move(t);};
  }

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
    const tick=study?null:sky(scene,roof,optical);
    const phase=id==='venus'?venusPhases(scene):null;
    let animate,orb;
    if(study)animate=study.animate;
    else if(phase)animate=null;
    else if(roof){
      const table=makeObservatory();
      const sun=new T.DirectionalLight(0xc8dfff,1.32);
      sun.position.set(3,7,-4);
      const fill=new T.DirectionalLight(0xffe5c7,.44);fill.position.set(2,2,5);
      orb=makePlanet('moon',5.4);
      orb.position.set(-45,17,-65);
      orb.add(glow(26,0x98c3ff,.43));
      scene.add(table,sun,fill,orb,new T.HemisphereLight(0xb8cfff,0x56403c,.68));
      animate=t=>{table.userData.animate(t);orb.userData.animate(t);};
    }else if(id==='luna'){
      const moon=makePlanet('moon',2.65);
      scene.add(moon);animate=moon.userData.animate;
    }else if(optical)animate=observation(scene,id==='second');
    else animate=system(scene);
    const eye=v(),look=v(),arm=v();
    const polar=new T.Spherical();
    function pose(t,camera,view){
      const narrow=smoothstep(1.43-camera.aspect,0,.91);
      const follow=view.follow&&!terrace,q=t/18;
      const part=Math.min(2,Math.floor(t/6)),s=clamp((t-6*part)/6,0,1);
      const aim=(from,to)=>{eye.set(...from);look.set(...to);};
      let fov=40,shift=0,up=0;
      animate?.(id==='infinity'?t+24:t);
      if(study)fov=study.frame(part,s,follow,aim);
      else if(phase)phase(t,follow,aim);
      else if(terrace){
        orb.position.y=17-5.6*narrow;
        aim([2.09+.16*sin(.16*t),1.58+.053*cos(.17*t),2.47],[-.04,1.66,-.05]);
        shift=.176*(1-narrow);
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
        if(part===0)aim([-1.75+s,1.05-.64*s,10.63-s*2.4],[0,.12,0]);
        if(part===1)aim([.72+.45*s,.18+1.1*s,4.77-.65*s],[1.14,.21+.66*s,2]);
        if(part===2)aim([1.01-3.32*s,1.22-.85*s,5.15+6.3*s],[.3-.21*s,.37-.31*s,.72-.5*s]);
        if(follow)aim([.18+.32*q,.12,5.6],[.84,.22,1.92]);
      }else if(optical){
        aim([.18*sin(t*.32),.24*cos(t*.13),10.32-.62*sin(.18*t)],[0,0,0]);
        if(follow)fov=36;
      }else{
        if(id==='infinity')aim([4.8-s*8,4+7*s,10+s*16],[0,0,0]);
        else if(part===0)aim([2.3-4*s,11+s*4,14-s*5],[0,.29,0]);
        else if(part===1)aim([-6+9*s,5.2-4.14*s,10-4.52*s],[0,.09,0]);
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
      if(optical)polar.radius=Math.max(polar.radius,3.02/span);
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
      const resources=new Set();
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
