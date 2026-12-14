// An unbroken ride from the crest to the oasis. Local -Z points down the pass.
(() => {
  'use strict';
  const T=THREE,{sin,cos,abs,max,min,pow,PI}=Math;
  const {smoothstep,lerp,clamp,degToRad}=T.MathUtils;
  const vec=(...xyz)=>new T.Vector3(...xyz);
  const bearing=Math.atan2(-60,-41);
  const north=vec(0,1,0);
  const orient=p=>p.applyAxisAngle(north,bearing);
  function road(z){
    return lerp(19,8.5+6.1*sin((z-4)*.164)-.34*z,smoothstep(z,-32,-15));
  }
  const stream=z=>-18+5.15*sin(.158*z)-.112*max(0,z+20)**2;
  const bank=z=>3.52+.44*cos(z*.26);
  function height(x,z){
    const distance=abs(x-road(z)), edge=smoothstep(distance,2.45,10.6);
    const hills=smoothstep(z,-20,25);
    const rise=7.8*smoothstep(z,-20,26);
    const ridge=smoothstep(abs(x-10),17,70);
    const valley=smoothstep(z,-34,-12)+smoothstep(-x,30,61)+smoothstep(x,45,68);
    const delta=abs(x-stream(z))-bank(z);
    const sand=hills*edge*(.36*sin(x*.41+z*.31)+.17*cos(x*.47-z*.71));
    const dunes=min(1,valley)*ridge*(9.7+3.4*sin(x*.21+z*.064)+1.84*cos(z*.156-x*.1));
    const cut=smoothstep(delta,-1.1,.78);
    const floodplain=smoothstep(delta,1.2,20.4);
    return (rise+sand+dunes)*cut*(1-(1-floodplain)*smoothstep(-x,26,41))-1.36*(1-cut);
  }
  function material(texture){
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.98});
    m.onBeforeCompile=shader=>{
      shader.uniforms.earth={value:texture};
      shader.vertexShader='varying vec3 p;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\np=position;');
      shader.fragmentShader='varying vec3 p; uniform sampler2D earth;\n'+shader.fragmentShader.replace(
        '#include <color_fragment>',`
        #include <color_fragment>
        float dx=p.x-mix(19.,8.5+6.1*sin((p.z-4.)*.164)-.34*p.z,smoothstep(-32.,-15.,p.z));
        vec3 dirt=texture2D(earth,p.xz*.168).rgb-.5;
        vec3 grains=texture2D(earth,p.xz*1.3+dirt.x*.05).rgb-.5;
        float ripples=texture2D(earth,p.xz*vec2(.083,.82)+dirt.r*.13).r-.5;
        float rut=abs(abs(dx+.065*sin(p.z*.61))-.78);
        float wheel=(1.-smoothstep(.031,.134,rut))*(.45+dirt.r);
        diffuseColor.rgb*=1.+.64*dirt.r+.27*dirt.g+.37*grains.b+.29*ripples-.31*wheel;
        `);
    };
    return m;
  }
  function valley(texture,random){
    const landscape=new T.Group(), pos=[], rgb=[], faces=[];
    const dry=new T.Color(0xad6b3d), ochre=new T.Color(0xe4aa63), path=new T.Color(0xd09455);
    const grove=new T.Color(0x6c8346),color=new T.Color();
    const count=224;
    for(let j=0;j<=count;j++){
      const t=j/count, z=(t-.5)*(157+255*(t-.5)**2)-9;
      for(let i=0;i<=count;i++){
        const u=i/count-.5, x=u*(139+480*u*u)+6;
        const y=height(x,z),lane=abs(x-road(z));
        const d=abs(x-stream(z))-bank(z);
        pos.push(x,y,z);
        color.copy(dry).lerp(ochre,.44+.21*sin(.26*x+.31*z)+.22*random());
        color.lerp(grove,1-smoothstep(d,1,13+2.28*sin(.36*z)));
        color.lerp(path,(1-smoothstep(lane,1.02,3.62))*.83);
        color.multiplyScalar(.88+.13*random()-.43*(1-smoothstep(d,-.15,.17)));
        rgb.push(color.r,color.g,color.b);
        if(!i||!j)continue;
        const k=i+(count+1)*j;
        faces.push(k-count-2,k-1,k,k-count-2,k,k-count-1);
      }
    }
    const plane=new T.BufferGeometry();
    plane.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    plane.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    plane.setIndex(faces);
    plane.computeVertexNormals();
    const floor=new T.Mesh(plane,material(texture));
    floor.receiveShadow=true;
    landscape.add(floor);
    return landscape;
  }
  function river(land,texture){
    const pos=[], idx=[];
    for(let i=0;i<=256;i++){
      const z=-119+i*.518, x=stream(z), r=bank(z)+1.2, j=2*i;
      pos.push(x-r,-.26,z,x+r,-.26,z);
      if(i)idx.push(j-2,j,j+1,j-2,j+1,j-1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const time={value:0};
    const m=new T.MeshStandardMaterial({color:0x589c9b,roughness:.23});
    m.onBeforeCompile=s=>{
      s.uniforms.waterTile={value:texture};
      s.uniforms.ripple=time;
      s.vertexShader='varying vec2 water;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nwater=position.xz;');
      s.fragmentShader='varying vec2 water; uniform sampler2D waterTile; uniform float ripple;\n'+s.fragmentShader.replace(
        '#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 wave=texture2D(waterTile,water*vec2(.159,.51)-ripple*.019).rgb-.5;
        normal=normalize(normal+wave*.61);
        diffuseColor.rgb*=1.+.41*wave.r;
        diffuseColor.rgb+=vec3(.99,.79,.42)*.62*smoothstep(.18,.38,wave.g+.41*wave.r);
        `);
    };
    const water=new T.Mesh(g,m);
    water.receiveShadow=true;
    land.add(water);
    return t=>{time.value=t;};
  }

  function scree(land,random,texture){
    const cluster=new T.Group(), stone=new T.IcosahedronGeometry(1,0);
    const crag=new T.DodecahedronGeometry(1,2);
    const p=crag.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      const r=1+.098*sin(6*x+8*z)*cos(y*5.2)+.056*sin(18*y);
      p.setXYZ(j,x*r,y+sin(x*9.31+z*7)*.086,z*r);
    }
    const tones=[0x52362d,0x6b4135,0x835741,0x986544,0x725039,0x54342b];
    const mats=tones.map(color=>new T.MeshStandardMaterial({color}));
    function boulder(x,z,r){
      const rock=new T.Mesh(r>.73?crag:stone,mats[Math.floor(random()*mats.length)]);
      rock.position.set(x,-r*.23,z);
      rock.scale.set(1.31*r,r*(.47+random()*.54),r*.95);
      rock.rotation.set(random()*.37,random()*6.28,random()*.49);
      cluster.add(rock);
    }
    for(let i=0;i<1120;i++){
      const z=48-80*random(), offset=(i%2?1:-1)*(.86+pow(random(),1.56)*37);
      const x=road(z)+offset;
      if(abs(x-stream(z))<bank(z)||abs(offset)>20)continue;
      boulder(x,z,.016+pow(random(),3)*min(.8,abs(offset)*.045));
    }
    for(const [cx,cz,h] of [[-12,16,2.05],[17,24,2.78],[21,7,2],[-15,2,3.5],[41,-9,5],[-29,32,2.21],[51,21,3]]){
      for(let i=0;i<38;i++){
        const angle=i*2.4,r=Math.sqrt(i)*h*.41;
        boulder(cx+cos(angle)*r,cz+sin(angle)*r,h*(1-i/38)*(.3+random()*.68));
      }
    }
    mergeStatic(cluster);
    // Each outcrop follows the actual slope down to its buried rim.
    const geo=cluster.children[0].geometry, points=geo.attributes.position;
    for(let i=0;i<points.count;i++){
      points.setY(i,points.getY(i)+height(points.getX(i),points.getZ(i)));
    }
    geo.computeVertexNormals();
    const m=cluster.children[0].material;
    m.onBeforeCompile=s=>{
      s.uniforms.slate={value:texture};
      s.vertexShader='varying vec3 localRock;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nlocalRock=position;');
      s.fragmentShader='varying vec3 localRock; uniform sampler2D slate;\n'+s.fragmentShader.replace(
        '#include <color_fragment>',`
        #include <color_fragment>
        vec2 st=vec2(localRock.x+.61*localRock.z,localRock.y-.13*localRock.x+.159*localRock.z);
        vec3 body=texture2D(slate,st*vec2(.17,.54)).rgb-.5;
        vec3 flakes=texture2D(slate,st*vec2(.71,2.2)+body.x*.144).rgb-.5;
        float stratum=sin(22.3*st.y+3.21*body.r);
        diffuseColor.rgb*=max(.29,1.+1.2*body.r+.8*body.g+.38*flakes.r+.48*flakes.b+.09*stratum);
        `);
    };
    land.add(cluster);
  }

  function shrubs(land,random){
    const xyz=[],rgb=[];
    const pale=new T.Color(0xe4af51),green=new T.Color(0x546431),color=new T.Color();
    for(let i=0;i<3700;i++){
      const z=random()*77-38;
      const sign=i%2?1:-1;
      const x=road(z)+sign*(2.1+random()**2*33);
      const moisture=abs(x-stream(z))-bank(z);
      if(moisture<.34||sin(x*.71+z*.24)+cos(z*.63-x*.13)<-.2)continue;
      const y=height(x,z),size=.057+pow(random(),3)*(.34+.37*(moisture<4));
      color.copy(green).lerp(pale,smoothstep(moisture,1,22)*random()).multiplyScalar(.69+random()*.63);
      for(let k=0;k<9;k++){
        const a=k*2.39, dx=cos(a)*size,dz=sin(a)*size;
        const r=.23+random()*.69;
        xyz.push(x+.21*dx-.054*dz,y-.05,z+.21*dz+.054*dx,
          x+.21*dx+.054*dz,y-.05,z+.21*dz-.054*dx,
          x+dx*r,y+size*(.39+.7*random()),z+dz*r);
        for(const v of [.58,.67,1.35])rgb.push(color.r*v,color.g*v,color.b*v);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();
    const shoots=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}));
    shoots.receiveShadow=true;
    land.add(shoots);
  }

  function wind(land,texture){
    const clock={value:0};
    const m=new T.ShaderMaterial({
      uniforms:{clock,cloudTile:{value:texture}},
      depthWrite:false,transparent:true,side:T.DoubleSide,
      vertexShader:`
        varying vec2 p;
        varying float fade;
        void main(){
          vec4 point=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
          point.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
          p=uv;
          fade=smoothstep(3.,11.,-point.z)*(1.-smoothstep(.13,.63,abs(modelViewMatrix[1].z)));
          gl_Position=projectionMatrix*point;
        }`,
      fragmentShader:`
        varying vec2 p;
        varying float fade;
        uniform float clock;
        uniform sampler2D cloudTile;
        void main(){
          vec2 a=p*vec2(1.72,.32)-vec2(.019,.007)*clock;
          float gust=texture2D(cloudTile,a).r;
          float billow=texture2D(cloudTile,a*.52+.16*gust+clock*.003).r;
          float mist=smoothstep(.24,.69,.45*gust+.55*billow);
          float veil=1.-smoothstep(.02,.49,length((p-.5)*vec2(1.,1.14)));
          gl_FragColor=vec4(1.,.73,.436,.28*mist*veil*fade);
        }`
    });
    const sheet=new T.InstancedMesh(new T.PlaneGeometry(),m,12);
    const frame=new T.Object3D();
    for(let i=0;i<12;i++){
      const z=18-7*i, x=road(z)+12*cos(3.51*i);
      frame.position.set(x,height(x,z)+1.6,z);
      frame.scale.set(39+11*cos(i*2.68),7+3*sin(i*3.17),1);
      frame.updateMatrix();
      sheet.setMatrixAt(i,frame.matrix);
    }
    land.add(sheet);
    return t=>{clock.value=t;};
  }

  // Advance by arc length, so the file keeps its spacing around hairpins.
  function caravan(land){
    const bends=[];
    for(let z=51;z>=-49;z-=1){
      const x=road(z);
      bends.push(vec(x,height(x,z),z));
    }
    const track=new T.CatmullRomCurve3(bends);
    const length=track.getLength(), riders=[], count=25;
    const distance=track.getLengths(bends.length-1);
    const start=distance[51-44]/length, end=distance[51+32]/length;
    const adjustment=(.273-lerp(start,end,.35))/(.35*.65);
    for(let i=0;i<count;i++){
      const actor=createEnvoy({role:i%5===0?'hero':i%3===0?'merchant':'escort',riding:true,seed:i+1});
      land.add(actor);
      riders.push(actor);
    }
    const p=vec(),rear=vec(),right=vec(),up=vec(),base=new T.Matrix4();
    // Soft contact on a tangent plane, even outside the sun's shadow map.
    const shade=new T.InstancedMesh(new T.PlaneGeometry(1.7,3.1).rotateX(-PI/2),new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 xy;
        void main(){
          xy=uv*2.-1.;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 xy;
        void main(){gl_FragColor=vec4(.11,.052,.034,.65*(1.-smoothstep(.02,1.,length(xy))));}`
    }),count);
    shade.frustumCulled=false;
    land.add(shade);
    const g=new T.BufferGeometry(), points=new T.BufferAttribute(new Float32Array(count*9*3),3);
    g.setAttribute('position',points.setUsage(T.DynamicDrawUsage));
    const sand=new T.Points(g,new T.PointsMaterial({
      color:0xf9b560,size:.95,opacity:.19,transparent:true,depthWrite:false
    }));
    sand.material.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
        'diffuseColor.a*=1.-smoothstep(.0,.5,length(gl_PointCoord-.5));\n#include <opaque_fragment>');
    };
    sand.frustumCulled=false;
    land.add(sand);
    return (t,phase,follow,moving,eye,look)=>{
      // Keep the existing vista at .35. A quadratic mapping with continuous
      // velocity accounts for the switchbacks before and after that point.
      const progress=lerp(start,end,phase)+adjustment*phase*(1-phase);
      const rate=(end-start+adjustment*(1-2*phase))*length/65;
      const lead=(.273+t*1.12/length)%1;
      const ride=lerp(lead,progress,follow);
      const speed=lerp(1.12,moving?rate:0,follow);
      track.getPointAt(progress,look);
      track.getTangentAt(progress,rear);
      const arch=smoothstep(-look.z,8,23);
      const angle=Math.atan2(rear.x,-rear.z);
      const heading=lerp(.67-angle*.04,.42,arch);
      const wide=lerp(6.62,5.96,arch);
      const az=angle+heading;
      eye.set(look.x+wide*sin(az),look.y+2.13,look.z-wide*cos(az));
      look.y+=1.62;
      for(let i=0;i<count;i++){
        const actor=riders[i],u=(i/count+ride+(i%3)*.004)%1;
        track.getPointAt(u,p);
        track.getTangentAt(u,rear).negate();
        const side=.56*sin(i*4.78);
        const x=p.x+side,z=p.z;
        actor.position.set(x,height(x,z)-.012,z);
        up.set(height(x-.32,z)-height(x+.32,z),.64,height(x,z-.32)-height(x,z+.32)).normalize();
        right.crossVectors(up,rear).normalize();
        rear.crossVectors(right,up);
        base.makeBasis(right,up,rear);
        actor.quaternion.setFromRotationMatrix(base);
        base.setPosition(x,actor.position.y+.038,z);
        shade.setMatrixAt(i,base);
        actor.userData.animate(t,speed);
        for(let j=0;j<9;j++){
          const k=i*9+j,f=(t*.54+.131*k)%1;
          points.setXYZ(k,p.x+side+.8*f*sin(2*k+t),p.y+f*.46,p.z+.18+1.7*f);
        }
      }
      points.needsUpdate=true;
      shade.instanceMatrix.needsUpdate=true;
      sand.material.opacity=.19*min(1,speed);
    };
  }

  window.createSilkJourney=function(renderer){
    let seed=347, land, waves, pennants, ride, gusts;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
    const world=createWorld(renderer,'pass',721,texture=>{
      land=valley(texture,random);
      waves=river(land,texture);
      scree(land,random,texture);
      shrubs(land,random);
      pennants=journeySettlement(land,road,height,stream);
      gusts=wind(land,texture);
      ride=caravan(land);
      land.rotation.y=bearing;
      return land;
    });
    const scene=world.scene;
    const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow);
    if(sun){
      Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38});
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.normalBias=.036;
    }
    const sky=scene.children.find(o=>o.material?.uniforms?.sun);
    if(sky)sky.material.uniforms.sun.value.set(60,14.83,41).normalize();
    const eyes=[vec(-3.2,12.04,35),vec(8.45,9.14,22.34),vec(31,32,10)];
    const marks=[vec(3.54,8.96,-.55),vec(2.2,9.01,22.14),vec(16,5,-39)];
    const anchors=[vec(-21,height(-21,12)+5,12),vec(road(19),height(road(19),19)+2.7,19),vec(road(-34)-7,14.1,-34)];
    const focus=vec(), offset=vec(), orbit=new T.Spherical();
    function pose(t,camera,view={}){
      const step=clamp(view.step||0,0,2), i=min(1,Math.floor(step)), u=step-i;
      const phase=clamp(view.phase??.35,0,1),follow=smoothstep(1-abs(1-step),0,1);
      waves(t); pennants(t); gusts(t);
      ride(t,phase,follow,view.advancing,eyes[1],marks[1]);
      const narrow=smoothstep(1.4-camera.aspect,0,.91);
      focus.copy(marks[i]).lerp(marks[i+1],u);
      offset.copy(eyes[i]).lerp(eyes[i+1],u);
      offset.y+=sin(PI*u)*(i?6.7:1.8);
      offset.sub(focus);
      orbit.setFromVector3(offset);
      orbit.theta+=degToRad(view.yaw||0)+.012*sin(t*.091);
      orbit.phi-=degToRad(view.pitch||0);
      orbit.radius*=(view.zoom||1)*(1+.26*narrow);
      offset.setFromSpherical(orbit);
      camera.position.copy(focus).add(offset);
      // Keep the orbit inside the gate and below the strings of cloth.
      const market=smoothstep(-focus.z,9,19)*smoothstep(follow,.83,1);
      if(market){
        const cx=road(camera.position.z);
        camera.position.x=lerp(camera.position.x,clamp(camera.position.x,cx-3.8,cx+3.8),market);
        camera.position.y=lerp(camera.position.y,min(3.67,camera.position.y),market);
      }
      camera.position.y=max(height(camera.position.x,camera.position.z)+1.32,camera.position.y);
      orient(camera.position);
      orient(focus);
      camera.lookAt(focus);
      camera.fov=lerp([49,41,45][i],[49,41,45][i+1],u)+narrow*(12+4*follow);
      const shift=lerp([.102,.178,.141][i],[.102,.178,.141][i+1],u)*(1-narrow);
      camera.setViewOffset(camera.aspect*1000,1000,-shift*camera.aspect*1000,narrow*(102+52*follow),camera.aspect*1000,1000);
      world.tick(t,camera,focus);
    }
    return {scene,pose,anchor:index=>orient(anchors[index].clone()),dispose:world.dispose};
  };
})();
