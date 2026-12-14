(() => {
  'use strict';
  const T=THREE, {sin,cos,PI,max,abs}=Math;
  const rgb=value=>new T.Color(value);
  const vec=(...values)=>new T.Vector3(...values);
  function randomSource(seed) {
    return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  const atmospheres={
    // Zenith, horizon, high cloud, river, cliffs, far hills, sunlight, direction, key and diffuse light, fog.
    fleet:[0x153555,0xffb569,0xf3a162,0x113341,0x783e2b,0x2b3645,0xffbd6b,[.21,.168,-1],4.8,1.05,.0055],
    banks:[0x114767,0xd8c4aa,0xddd6c7,0x13333c,0x964228,0x2b424e,0xffd99b,[-.7,.54,-.49],3.85,1.39,.0058],
    blaze:[0x030917,0x25334d,0x334667,0x061321,0x30262c,0x0a1426,0xacc6ff,[-.54,.39,-.85],1.64,.65,.0074],
    lanterns:[0x07162d,0x916168,0x554360,0x0b1c31,0x353041,0x142339,0xa1b3e7,[-.42,.38,-.7],1.97,.82,.0085],
    journey:[0x040f23,0x435f83,0x6c85a4,0x051933,0x342b35,0x112240,0xc7e3ff,[.27,.109,-1],2.24,.97,.0059],
    mist:[0x17273a,0x98afbc,0x7d929e,0x1b3646,0x554347,0x2b414b,0xb7d3ed,[.6,.48,-.5],1.4,1.37,.015],
    dawn:[0x1c5576,0xffc981,0xfad68f,0x123947,0x904a35,0x304551,0xffcf8d,[-.35,.219,-1],4.1,1.21,.0053]
  };

  // Repeatable, filtered noise shared by the sky and the two moving ripple fields.
  function noiseTile() {
    const rand=randomSource(729), n=128, pixels=new Uint8Array(4*n*n);
    for(let i=0;i<pixels.length;i++)pixels[i]=rand()*256;
    const tile=new T.DataTexture(pixels,n,n,T.RGBAFormat,T.UnsignedByteType);
    tile.wrapS=tile.wrapT=T.RepeatWrapping;
    tile.magFilter=T.LinearFilter;
    tile.minFilter=T.LinearMipmapLinearFilter;
    tile.generateMipmaps=true;tile.needsUpdate=true;
    return tile;
  }

  function skyDome(uniforms) {
    const material=new T.ShaderMaterial({
      depthWrite:false, side:T.BackSide, uniforms,
      vertexShader:`
        varying vec3 sight;
        void main() {
          sight=position;
          gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
          gl_Position.z=gl_Position.w;
        }`,
      fragmentShader:`
        varying vec3 sight;
        uniform vec3 zenith, horizon, clouds, solar, lightColor;
        uniform float clock, night, blaze, journey;
        uniform sampler2D tile;
        void main() {
          vec3 ray=normalize(sight);
          float height=max(.0,ray.y);
          float distanceToSun=length(ray-solar);
          vec3 sky=mix(horizon,zenith,1.-exp(-height*(5.9+night*2.)));
          vec2 uv=ray.xz*vec2(.026,.048)/(.14+height)+vec2(.00065*clock,.1);
          vec4 wind=texture2D(tile,uv*.45);
          uv+=.021*(wind.gb-.5);
          float weather=.51*texture2D(tile,uv).r+.24*texture2D(tile,uv*2.21).g+
            .14*texture2D(tile,uv*4.6).b+.075*texture2D(tile,uv*11.3).a+
            .035*texture2D(tile,uv*19.4).g;
          float haze=smoothstep(.38,.76,weather)*smoothstep(.03,.16,height);
          float edge=smoothstep(.28,.59,weather)*(1.-smoothstep(.59,.74,weather));
          vec3 veil=mix(clouds,zenith,smoothstep(.48,.77,weather)*.85);
          float halo=exp(-3.9*distanceToSun);
          sky=mix(sky,veil*(.33+1.54*halo),haze*.90);
          float glow=halo*.48+exp(-14.*distanceToSun)*1.23+edge*halo*.37;
          float disc=1.-smoothstep(.028,.0295,distanceToSun);
          sky+=lightColor*(glow+disc*4.7*(1.-journey))*(1.-.77*haze)*(1.-night*.81);
          if(night>.5) {
            float fire=exp(-9.*height)*(.069+wind.b*.14);
            sky+=vec3(.91,.139,.013)*fire*blaze;
            float star=fract(sin(dot(floor(ray.xz/(height+.2)*320.),vec2(85.1,41.7)))*4321.26);
            sky+=step(.9988,star)*(.17+.11*wind.x)*(1.-haze)*smoothstep(.09,.31,height);
            if(journey>.5){
              float moon=1.-smoothstep(.025,.027,distanceToSun);
              vec2 surface=ray.xy*1.27;
              float maria=.51+.32*texture2D(tile,surface).r+.23*texture2D(tile,surface*3.).g;
              float mist=1.-.72*haze;
              sky+=vec3(.51,.68,.84)*(moon*maria*mist+.22*exp(-18.*distanceToSun));
              sky+=vec3(.54,.079,.009)*exp(-height*14.)*smoothstep(-.22,.91,-ray.z)*(.44+.6*wind.b);
            }
          }
          gl_FragColor=vec4(sky,1.);
          #include <colorspace_fragment>
        }`
    });
    const sky=new T.Mesh(new T.SphereGeometry(350,32,16),material);
    sky.frustumCulled=false;sky.renderOrder=8;
    return sky;
  }

  // Layers of a winding, wooded gorge. Baked vertex colours keep distant
  // foliage, talus and the striated rock faces within a single draw call.
  const shore=(z,side)=>side*(94+11*sin(.04*z+side)+9*cos(.017*z)+5*cos(.013*z+side));
  function valley(palette,night,uniforms) {
    const random=randomSource(30469), vertices=[],colors=[];
    const [,horizon,,,rockColor,mountainColor,,direction]=palette;
    const sun=vec(...direction).normalize(), haze=rgb(horizon), stone=rgb(rockColor);
    const distant=rgb(mountainColor), dark=rgb(night?0x15182b:0x242d3a);
    const forest=rgb(night?0x16202c:0x324d37);
    const brass=rgb(night?0x4f383c:0xc58638);
    const axis=vec(), edge=vec();
    function face(a,b,c,color) {
      vertices.push(...a,...b,...c);
      for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
    }
    function illumination(a,b,c) {
      axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      edge.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
      axis.cross(edge).normalize();
      if(axis.x*a[0]+axis.z*a[2]>0)axis.negate();
      return .59+.72*max(0,axis.dot(sun))+.09*random();
    }
    function belt(previous,current,color){
      for(let i=0;i<previous.length;i++){
        const a=previous[i], b=previous[(i+1)%previous.length];
        const d=current[i], c=current[(i+1)%current.length];
        face(a,b,d,color.clone().multiplyScalar(illumination(a,b,d)));
        face(b,c,d,color.clone().multiplyScalar(illumination(b,c,d)));
      }
    }
    for(let layer=0;layer<3;layer++){
      const count=286, curve=[];
      for(let i=0;i<count;i++) {
        const a=2*PI*i/count;
        const v=sin(3*a+.4*layer)+.6*sin(10*a+1.73*layer)+.34*cos(21*a-layer)+.16*sin(45*a);
        const ridge=(.57+.22*v+.089*random()+.035*sin(49*a+layer))*(.48+.54*abs(sin(a)))+.05;
        curve.push([a,(230+61*layer)*(1+.06*v),ridge*(49+31*layer)]);
      }
      let last;
      for(let step=0;step<=4;step++) {
        const row=curve.map(([angle,r,h])=>{
          const fraction=step*.25;
          const radius=r-43*(1-fraction)+random()*8;
          const a=angle+.009*random();
          return [sin(a)*radius,h*fraction-5+fraction*random()*4,cos(a)*radius];
        });
        if(last)belt(last,row,distant.clone().lerp(haze,.007+.011*layer));
        last=row;
      }
    }
    function ring(x,y,z,r,segments,angle,squash=1) {
      return Array.from({length:segments},(_,i)=>{
        const a=i*2*PI/segments+angle;
        const radius=r*(.76+.38*random());
        return [x+radius*cos(a),y,z+radius*sin(a)*squash];
      });
    }
    function tree(x,y,z,h){
      const evergreen=random()>.33;
      const shade=forest.clone().lerp(brass,evergreen?random()*.27:.5+random()*.46)
        .multiplyScalar(.71+.51*random());
      face([x-h*.055,y-.65,z],[x+h*.055,y-.65,z],[x,y+.9*h,z],dark);
      for(let i=0;i<(evergreen?3:2);i++){
        const width=h*(evergreen?.31:.36)*(1-i*.17)*(.77+.42*random());
        const start=y+h*(.22+.185*i);
        const offset=evergreen?.065:.21;
        const u=x+h*offset*sin(i*3.4),v=z+h*offset*cos(i*2.8);
        const rim=ring(u,start,v,width,7,i*1.74);
        for(const p of rim)p[1]+=random()*width*.59;
        const top=[u+.033*h,start+h*(evergreen?.39:.65),v];
        const color=shade.clone().multiplyScalar(.79+.34*i);
        if (!evergreen) {
          const crown=ring(u,start+.34*h,v,width*.9,7,.44);
          belt(rim,crown,color);
          rim.splice(0,7,...crown);
        }
        for(let k=0;k<7;k++){
          const a=rim[k], b=rim[(k+1)%7];
          face(a,b,top,color.clone().multiplyScalar(illumination(a,b,top)));
        }
      }
    }
    for (const side of [-1,1]) {
      const coast=z=>shore(z,side);
      for(let j=0;j<53;j++){
        const z=-189+j*7.25+random();
        const x=coast(z);
        const summit=8+13*(1+sin(z*.039+side*1.72))+9*(.5+.5*cos(.075*z+side))+random()*4;
        const cliff=stone.clone().lerp(dark,.05+.25*random());
        const base=ring(x,-3,z,9.5,7,.1,1.08);
        let last=base;
        for(let i=0;i<=5;i++){
          const k=i/5;
          const ledge=ring(x+side*(1+k*9),summit*(.13+.87*k),z,9.2-1.1*k,7,.1,1.1);
          for(const pt of ledge)pt[1]+=.62*sin(pt[2]*.52)+.28*cos(pt[0]*.75);
          const tint=cliff.clone().lerp(dark,i===0?.5:i===2?.31:.07);
          belt(last,ledge,tint);
          if(i===5){
            const center=[x+side*13,summit+1.8,z];
            for(let n=0;n<ledge.length;n++)face(ledge[n],ledge[(n+1)%ledge.length],center,forest);
            for(let n=0;n<(night?3:5);n++)tree(x+side*(4+random()*8),summit-.27,z+8*random()-4,2.8+4.5*random());
          }
          last=ledge;
        }
        for(let i=0;i<6;i++){
          const size=1+random()*3, shoreX=x-side*(7+random()*3),shoreZ=z+random()*9;
          const rim=ring(shoreX,-.4,shoreZ,size*1.3,5,random());
          const peak=[shoreX+side*size*.5,size,shoreZ+size*.2];
          for(let n=0;n<5;n++) {
            const a=rim[n],b=rim[(n+1)%5];
            face(a,b,peak,stone.clone().lerp(dark,.55).multiplyScalar(illumination(a,b,peak)));
          }
          if(i%2===0)tree(peak[0],size-.6,peak[2],1.4+random()*4.6);
        }
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const material = new T.ShaderMaterial({
      vertexColors:true,side:T.DoubleSide,uniforms,
      vertexShader:`
        varying vec3 shade,world;
        void main(){
          world=position;
          shade=color;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 shade,world;
        uniform sampler2D tile;
        uniform vec3 horizon,solar,zenith;
        uniform float fogDensity,clock,night,blaze;
        void main(){
          vec3 view=world-cameraPosition;
          float z=length(view);
          float light=pow(max(0.,dot(view/z,solar)),7.);
          float d=z*fogDensity;
          float base=1.-exp(-.27*d*d);
          float w=texture2D(tile,world.xz*.00054+clock*.00022).b;
          float vapor=exp(-.139*max(0.,world.y-5.*w));
          float opacity=base+.45*(1.-base)*vapor*smoothstep(.09,1.13,d);
          vec3 air=mix(zenith,horizon,.21+.56*light+.21*vapor);
          air+=blaze*vec3(.079,.009,.002)*vapor;
          vec2 cliff=vec2(world.z+.47*world.x,world.y-.069*world.z);
          vec4 stratum=texture2D(tile,cliff*vec2(.0018,.004));
          vec4 cracks=texture2D(tile,(cliff+stratum.gb*.51)*vec2(.015,.005));
          float ledge=sin(cliff.y*4.7+2.7*stratum.b+cracks.r);
          float detail=.76+.35*stratum.r+.31*(cracks.b-.5)+.095*ledge;
          detail*=.56+.44*smoothstep(.04,.25,abs(cracks.r-.5)+.18*stratum.r);
          vec3 rock=shade*detail*(.44+.56*smoothstep(.0,5.,world.y));
          vec3 tint=mix(rock,air,clamp(opacity,0.,1.));
          gl_FragColor=vec4(tint,1.);
          #include <colorspace_fragment>
        }`
    });
    return new T.Mesh(geometry,material);
  }

  const phases=`
    vec3 wave(vec2 p,float t) {
      return vec3(dot(p,vec2(.28,.82))+.94*t,
        dot(p,vec2(.79,-.28))-.77*t,
        dot(p,vec2(.48,1.1))+1.68*t);
    }
    const vec3 amp=vec3(.078,.045,.024);
  `;

  function wakeSurface(uniforms) {
    const geometry=new T.PlaneGeometry(19,44,18,44);
    geometry.rotateX(-PI/2);
    geometry.translate(0,0,11);
    const material=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,
      vertexShader:`
        uniform float clock;
        varying vec2 across;
        varying float range;
        ${phases}
        void main(){
          across=position.xz;
          vec3 world=(modelMatrix*vec4(position,1.)).xyz;
          world.y=dot(sin(wave(world.xz,clock)),amp)+.062;
          range=length(cameraPosition-world);
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader:`
        varying vec2 across;
        varying float range;
        uniform sampler2D tile;
        uniform float clock, night, fogDensity, motion;
        uniform vec3 horizon;
        void main(){
          if(cameraPosition.y<.0)discard;
          vec2 p=across;
          vec2 noise=texture2D(tile,p*vec2(.026,.009)-vec2(.0,.026*clock)).gb;
          vec2 fleck=texture2D(tile,p*vec2(.082,.04)-vec2(.0,.104*clock)).ra;
          float d=p.y+9.75, x=abs(p.x);
          float gate=smoothstep(.0,1.6,d)*(1.-smoothstep(12.,42.,d));
          float width=2.47*(1.-exp(-.45*d));
          float hull=max(0.,1.-abs(width-x)*1.22)*(1.-smoothstep(14.,22.,d));
          float curl=x-width+.19-.159*d+.57*(noise.x-.5);
          float bow=exp(-abs(curl)*2.6)+.58*exp(-abs(curl+.68)*2.9);
          float tail=(1.-smoothstep(2.,4.4,x))*smoothstep(17.4,21.,d);
          float foam=smoothstep(.33,.78,.49*noise.y+.51*fleck.x);
          float contact=(1.-smoothstep(width-.23,width+1.6,x))*(1.-smoothstep(17.,21.,d));
          float white=motion*(hull*.46+bow*.58+tail*.27)*foam;
          float alpha=gate*min(1.,white+.72*contact);
          vec3 color=mix(vec3(.008,.014,.018),mix(vec3(.82,.89,.84),horizon,.26+night*.54),smoothstep(.0,.43,white));
          gl_FragColor=vec4(color,alpha*exp(-pow(range*fogDensity,2.)));
          #include <colorspace_fragment>
        }`
    });
    return {geometry,material};
  }

  function riverPlane(uniforms) {
    const geometry=new T.PlaneGeometry(280,530,88,160);
    geometry.rotateX(-PI/2);
    const material=new T.ShaderMaterial({
      uniforms,
      vertexShader:`
        uniform float clock;
        uniform mat4 reflected;
        varying vec3 world, swell;
        varying vec4 projected;
        ${phases}
        void main() {
          world=position;
          vec3 phase=wave(world.xz,clock);
          world.y=dot(sin(phase),amp);
          vec3 slope=amp*cos(phase);
          swell=vec3(-dot(slope,vec3(.28,.79,.48)),1.,-dot(slope,vec3(.82,-.28,1.1)));
          projected=reflected*vec4(world.x,0.,world.z,1.);
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader:`
        uniform sampler2D mirror, tile;
        uniform vec3 waterColor, horizon, solar, lightColor;
        uniform float clock, fogDensity, night, journey;
        varying vec3 world, swell;
        varying vec4 projected;
        void main(){
          vec3 eye=cameraPosition-world;
          float distanceToEye=length(eye);
          vec3 view=eye/distanceToEye;
          vec2 uv=world.xz;
          vec2 current=vec2(.0019,.0056)*clock;
          vec2 a=texture2D(tile,uv*vec2(.006,.016)+current).rg-.5;
          vec2 b=texture2D(tile,(uv+vec2(.45,-.13)*uv.yx)*vec2(.022,.045)-current*.67+a*.009).ba-.5;
          vec2 c=texture2D(tile,(uv+vec2(-.22,.33)*uv.yx)*vec2(.04,.11)+current*1.7).rg-.5;
          vec2 cut=texture2D(tile,uv*vec2(.092,.23)+vec2(.018,.074)*clock).gb-.5;
          vec2 delta=.14*a+.118*b+.082*c+.047*cut;
          vec3 normal=normalize(swell+vec3(delta.x,0.,delta.y));
          float facing=clamp(dot(view,normal),0.,1.);
          vec2 coord=projected.xy/projected.w*.5+.5;
          vec2 ripple=(mat3(viewMatrix)*vec3(normal.x,0.,normal.z)).xy;
          ripple.y-=normal.z*view.z+normal.x*view.x;
          vec2 warp=ripple*vec2(.077,.24)*clamp(23./distanceToEye,.26,1.);
          vec2 sampleAt=clamp(coord+warp,vec2(.002),vec2(.998));
          vec2 feather=vec2(.0016,.0065)*(1.-.49*facing);
          vec3 reflection=texture2D(mirror,sampleAt).rgb*.55+
            texture2D(mirror,sampleAt+feather).rgb*.225+texture2D(mirror,sampleAt-feather).rgb*.225;
          float fresnel=.129+.76*pow(1.-facing,2.58);
          vec3 body=waterColor*(.84+normal.z*.67+.6*world.y+.21*b.x);
          vec3 color=mix(body,reflection,fresnel);
          vec3 bounce=reflect(-view,normal);
          float spark=max(0.,dot(solar,bounce));
          float sheen=pow(spark,50.)*.28+pow(spark,610.)*.94+pow(spark,2800.)*3.65;
          color+=lightColor*sheen*(1.-night*.74);
          color+=night*max(vec3(0.),reflection-vec3(.06))*.61;
          float flame=smoothstep(.067,.49,reflection.r-reflection.b);
          color+=journey*flame*reflection*.34;
          float fog=distanceToEye*fogDensity;
          color=mix(color,horizon,.49*(1.-exp(-.68*fog*fog)));
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`
    });
    return new T.Mesh(geometry,material);
  }

  function mirrorPass(water,texture,uniforms) {
    const virtual=new T.PerspectiveCamera();
    const plane=new T.Plane(), clip=new T.Vector4(), corner=new T.Vector4();
    const flip=new T.Matrix4().makeScale(1,-1,1);
    virtual.matrixAutoUpdate=false;
    water.onBeforeRender=(renderer,scene,camera)=>{
      if(camera.position.y<.16)return;
      // Match the live drawing buffer when the display rotates or the player
      // adjusts the pixel ratio. setSize preserves the target if unchanged.
      const {width,height}=renderer.domElement;
      const scale=Math.min(.72,(renderer.getPixelRatio()<1?432:896)/Math.max(1,width,height));
      texture.setSize(Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale)));
      // Reflect both the world and the camera's up axis, preserving handedness.
      virtual.matrix.multiplyMatrices(flip,camera.matrixWorld).multiply(flip);
      virtual.updateMatrixWorld(true);
      virtual.projectionMatrix.copy(camera.projectionMatrix);
      const p=virtual.projectionMatrix.elements;
      p[9]=-p[9]; // retain the player's off-centre framing
      uniforms.reflected.value.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse);
      // Use the water surface as a near clip plane, to hide the hull below it.
      plane.setComponents(0,1,0,.04).applyMatrix4(virtual.matrixWorldInverse);
      clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
      corner.set((Math.sign(clip.x)+p[8])/p[0],(Math.sign(clip.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
      clip.multiplyScalar(2/clip.dot(corner));
      p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1;p[14]=clip.w;
      virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert();
      const previous=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate;
      water.visible=false;
      renderer.shadowMap.autoUpdate=false;
      try {
        renderer.setRenderTarget(texture);
        renderer.render(scene,virtual);
      } finally {
        renderer.setRenderTarget(previous);
        renderer.shadowMap.autoUpdate=shadows;
        water.visible=true;
      }
    };
  }

  window.createRiver=function createRiver(renderer,id) {
    const palette=atmospheres[id] || atmospheres.fleet;
    const [zenith,horizon,clouds,waterColor,,,key,bearing,power,fill,fogDensity]=palette;
    const scene=new T.Scene(),night=['blaze','lanterns','journey'].includes(id),sun=vec(...bearing).normalize();
    const noise=noiseTile();
    const mirror=new T.WebGLRenderTarget(1,1);
    const uniforms={
      zenith:{value:rgb(zenith)},horizon:{value:rgb(horizon)},clouds:{value:rgb(clouds)},
      lightColor:{value:rgb(key)},solar:{value:sun},waterColor:{value:rgb(waterColor)},
      night:{value:night?1:0},blaze:{value:id==='blaze'?1:0},journey:{value:id==='journey'?1:0},
      clock:{value:0},tile:{value:noise},fogDensity:{value:fogDensity},
      mirror:{value:mirror.texture},reflected:{value:new T.Matrix4()}
    };
    const water=riverPlane(uniforms);
    mirrorPass(water,mirror,uniforms);
    const trails=[];
    function attachWake(ship,small=false,moving=true){
      const index=moving?1:0;
      const trail=trails[index]??=wakeSurface({...uniforms,motion:{value:index}});
      const wake=new T.Mesh(trail.geometry,trail.material);
      if (small) wake.scale.setScalar(.5);
      wake.renderOrder=-2;
      ship.add(wake);
      return wake;
    }
    const main=new T.DirectionalLight(key,power);
    const rim=new T.DirectionalLight(night?0xfba675:0xffe3b5,night?.36:.56);
    rim.position.set(9,9,17);
    main.castShadow=true;
    main.shadow.mapSize.set(1024,1024);
    Object.assign(main.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:.5,far:150});
    main.shadow.camera.updateProjectionMatrix();
    main.shadow.bias=-.00026;
    main.shadow.normalBias=.038;
    scene.fog=new T.FogExp2(horizon,fogDensity);
    scene.background=rgb(horizon);
    scene.add(main,main.target,rim,new T.HemisphereLight(night?0x94b5f2:0xf2f6ff,
      night?0x914634:0x96a6a3,fill),skyDome(uniforms),water,valley(palette,night,uniforms));
    function tick(t,camera,focus) {
      uniforms.clock.value=t;
      main.target.position.copy(focus);
      main.position.copy(focus).addScaledVector(sun,65);
    }
    function dispose() {
      const resources=new Set([mirror,noise]);
      scene.traverse(node=>{
        if(node.geometry)resources.add(node.geometry);
        if(node.material)for(const material of [].concat(node.material)){
          resources.add(material);
          if(material.map)resources.add(material.map);
        }
        if(node.shadow)resources.add(node.shadow);
        if(node.skeleton)resources.add(node.skeleton);
        if(node.isInstancedMesh)resources.add(node);
      });
      for(const resource of resources)resource.dispose();
      scene.clear();
    }
    return {scene,tick,attachWake,dispose,noise,shore};
  };
})();
