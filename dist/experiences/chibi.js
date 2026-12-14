(() => {
  'use strict';
  const T=THREE, {sin,cos,PI}=Math, {lerp,smoothstep,clamp}=T.MathUtils;
  const V=(...p)=>new T.Vector3(...p);

  function harbor(scene){
    const gate=makeHanGate();
    gate.rotation.y=PI/2;
    gate.position.set(-79,1,0);
    scene.add(gate);
    const quay=new T.Group();
    const block=(x,y,z,w,h,d,color)=>{
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}));
      mesh.position.set(x,y,z);
      quay.add(mesh);
    };
    block(-93,-.78,0,52,4,111,0x735541);
    for(let i=-55;i<55;i+=4)block(-66.9,0,i,.72,3,.64,0x674738);
    for(const z of [-30,-7,18,36]){
      for(let i=0;i<21;i++)block(-67+i*.69,1.15,z,.67,.19,4,0x95663d);
      for(const s of [-1,1])for(let i=0;i<5;i++)block(-66+i*3,.44,z+s*1.88,.36,2.54,.36,0x513729);
    }
    scene.add(mergeStatic(quay));
    return gate;
  }

  function rainfall(scene){
    const count=1700,geometry=new T.BufferGeometry();
    const pos=new T.BufferAttribute(new Float32Array(count*6),3).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position',pos);
    const rain=new T.LineSegments(geometry,new T.LineBasicMaterial({
      color:0xd7e3ef,opacity:.32,transparent:true,depthWrite:false
    }));
    rain.frustumCulled=false;
    scene.add(rain);
    return (time,camera)=>{
      rain.position.copy(camera.position);
      for(let i=0;i<count;i++){
        const x=((i*.754877+time*.062)%1-.5)*42;
        const y=((i*.569841+100-time*(.61+.04*(i%3)))%1-.5)*21;
        const z=((i*.323812)%1-.5)*52;
        pos.setXYZ(i*2,x,y,z);pos.setXYZ(i*2+1,x+.082,y-.45,z);
      }
      pos.needsUpdate=true;
    };
  }

  function build(renderer,id){
    const cover=id==='sunset',night=id==='blaze';
    const world=createRiver(renderer,cover?'fleet':id);
    const {scene}=world, fleet=[];
    const port=id==='dawn'?harbor(scene):null;
    const rain=id==='mist'?rainfall(scene):null;
    // Anchors and speeds are in metres and seconds. State is evaluated from
    // absolute time, including cloth, reflections, the crew and drifting embers.
    function add(side,x,z,yaw,speed,small=false,crew=0,lightStart){
      const seed=fleet.length+1;
      const hull=makeRiverShip({side,small,seed});
      scene.add(hull);
      if(speed>.35)world.attachWake(hull,small);
      const people=[];
      for(let i=0;i<crew;i++){
        const actor=createEnvoy({role:i%3===2?'escort':side,riding:false,seed:seed*7+i});
        actor.position.set(...(small?[.25,.85,-.9]:[
          [-1.23,1.65,-4.47],[1.35,1.65,-5.78],[.96,1.65,-2.22],[-1.44,1.65,2.4]
        ][i]));
        actor.rotation.y=(i%2?-.4:.4);
        hull.add(actor);people.push(actor);
      }
      let flame;
      if(lightStart!==undefined){
        flame=makeFirelight(seed);
        flame.position.y=1.65;
        hull.add(flame);
      }
      function update(t){
        const q=t*.84+seed*1.49;
        hull.position.set(x-sin(yaw)*speed*t,.062*sin(q)+.052*cos(q*1.33),z-cos(yaw)*speed*t);
        hull.rotation.set(.014*sin(q),yaw+.012*cos(q*.62),.025*sin(q*1.32),'YXZ');
        hull.userData.animate(t);
        people.forEach((actor,i)=>{
          actor.userData.animate(t,0,.12+.1*sin(q+i));
          actor.rotation.y=(i%2?-.42:.4)+.26*sin(q*.4+i);
        });
        if(flame)flame.userData.animate(t,smoothstep(t,lightStart,lightStart+3.2));
      }
      fleet.push({hull,update});
      return hull;
    }
    let lead;
    if(cover || id==='fleet'){
      const speed=cover?0:1.55, front=cover?0:16;
      lead=add(cover?'south':'north',4,front,.53,speed,false,4);
      for(const [x,z] of [[-18,-7],[1,-35],[29,-16],[-31,-41],[37,21],[41,-46],[-26,26]])
        add('north',x,z,.43,speed,false,1);
      add('south',-6,-10,.62,cover?0:1.4,true,1);
    }else if(id==='banks'){
      lead=add('south',0,19,.14,1.14,false,4);
      add('south',17,13,.14,1.18,false,2);
      add('south',-24,8,.14,.78,false,2);
      add('south',34,25,.1,1.4);
      for(const [x,z] of [[-10,-38],[11,-53],[-36,-59],[36,-33],[-46,-30]]){
        add('north',x,z,PI-.15,.45,false,1);
      }
      add('south',-11,0,-.22,.93,true,1);
    }else if(night){
      lead=add('south',2,20,.25,.64,false,3);
      add('north',-2,-17,-.88,.05,false,0,6.1);
      add('north',-21,-29,-1.1,0,false,0,8.5);
      add('north',20,-22,-1.3,.11,false,0,10.7);
      add('north',32,-48,-.94,0);
      add('north',-31,-54,-1.18,0);
      add('south',-13,2,.37,.87,true);
      add('south',11,8,-.71,1.46,true);
    }else if(rain){
      lead=add('north',0,12,.12,1.55,false,3);
      add('north',-17,-21,.14,1.8,false,1);
      add('north',21,-12,.2,1.3,false,1);
      add('north',12,9,.29,1.62,true,1);
      add('north',-11,16,.3,1.74,true,1);
      scene.fog.density=.026;
    }else{
      lead=add('south',-26,13,.19,1.14,false,4);
      add('south',-43,-28,.31,.37,false,2);
      add('south',-47,23,.1,.11,true,1);
      add('south',2,9,.14,1.18,true,1);
      add('south',25,-36,-.28,1.38,false,1);
    }
    const eye=V(),target=V(),arm=V();
    function pose(t,camera,view){
      fleet.forEach(ship=>ship.update(t));
      port?.userData.animate(t);
      const p=lead.position;
      const part=Math.min(2,Math.floor(t/6)),s=clamp((t-part*6)/6,0,1);
      const narrow=smoothstep(1.4-camera.aspect,0,.86);
      let fov=43,shift=0;
      function relative(position,look){
        eye.set(...position).add(p);
        target.set(...look).add(p);
      }
      if(cover){
        relative([-11+1.4*sin(t*.13),3.85+.43*cos(t*.11),25+1.5*cos(t*.15)],[-1,5.46,0]);
        shift=.175*(1-narrow);
      }else if(id==='fleet'){
        if(part===0)relative([-26+s*8,15-s*9,31-s*6],[0,5.1,-4]);
        if(part===1)relative([10+s*3,2.4+s*2,-8-s*7],[0,4,-2]);
        if(part===2)relative([-9-3*s,3.9,1-6*s],[0,2.7,-4]);
      }else if(id==='banks'){
        if(part===0)relative([15-7*s,6-s*3.1,17-s*6],[0,4,-5]);
        if(part===1)relative([-4-3*s,16-4*s,5],[1,4.7,-25]);
        if(part===2)relative([-8+2*s,2.1+s*2,-14],[1,5.5,-48]);
      }else if(night){
        if(part===0)relative([-9+4*s,5.3+s*1.6,-2],[0,3,-26]);
        if(part===1){eye.set(11-s*6,2+s*1.6,6-6*s);target.set(-4,5.1,-19);}
        if(part===2){eye.set(-13+s*17,6+s*9,5+s*5);target.set(-1,5.4,-21);}
      }else if(rain){
        if(part===0)relative([17-5*s,3.2,18-5*s],[0,4,0]);
        if(part===1)relative([-6.7-.77*s,3.36+.2*s,-8+6*s],[-.7,2.98,-4.2]);
        if(part===2)relative([3+s*7,9+s*10,25+s*7],[-2,3,-9]);
      }else{
        if(part===0)relative([12,7+s*6,12-s*8],[-25,4,-2]);
        if(part===1)relative([-11+5*s,3.2+.6*s,-23+s],[0,5,-1]);
        if(part===2)relative([8+10*s,10+s*16,23+s*19],[0,3,-12]);
      }
      let deck=view.follow&&!cover;
      if(deck){
        eye.set(.16,3.26,-2.64).applyQuaternion(lead.quaternion).add(p);
        target.set(-.56,3.15,-18).applyQuaternion(lead.quaternion).add(p);
        if(night)target.set(-2,4,-19);
        fov=64;
      }
      if(deck){
        arm.subVectors(target,eye).applyAxisAngle(V(0,1,0),view.yaw*PI/180);
        arm.y+=Math.tan(clamp(view.pitch,-25,32)*PI/180)*arm.length();
        target.copy(eye).add(arm);
        fov=clamp(fov*view.zoom,35,83);
      }else{
        arm.subVectors(eye,target);
        const polar=new T.Spherical().setFromVector3(arm);
        polar.theta+=view.yaw*PI/180;
        polar.phi=clamp(polar.phi-view.pitch*PI/180,.24,1.86);
        polar.radius*=view.zoom*(1+narrow*(cover?.56:.23));
        eye.copy(target).add(arm.setFromSpherical(polar));
        eye.y=Math.max(1.18,eye.y);
      }
      camera.position.copy(eye);
      camera.lookAt(target);
      camera.fov=fov+6*narrow;
      camera.setViewOffset(camera.aspect*1000,1000,-shift*camera.aspect*1000,
        cover?narrow*150:48,camera.aspect*1000,1000);
      rain?.(t,camera);
      world.tick(t,camera,target);
    }
    return {scene,pose,dispose:world.dispose};
  }
  window.atlasEpisodes.find(film=>film.id==='chibi').build=build;
})();
