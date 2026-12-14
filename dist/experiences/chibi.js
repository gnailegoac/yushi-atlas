(() => {
  'use strict';
  const T=THREE, {sin,cos,PI}=Math, {lerp,smoothstep,clamp}=T.MathUtils;
  const V=(...p)=>new T.Vector3(...p);

  // A staggered skein of river birds gives the ridges a sense of scale.
  // The flock and both sets of wing joints are sampled from absolute time.
  function birds(scene){
    const geometry=new T.BufferGeometry(),count=12;
    const points=new T.BufferAttribute(new Float32Array(count*6*3),3).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position',points);
    const flock=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x28262a,side:T.DoubleSide}));
    flock.frustumCulled=false;
    scene.add(flock);
    return t=>{
      const clock=t%66;
      for(let i=0;i<count;i++){
        const n=Math.floor((i+1)/2),z=-37+(i%2?1:-1)*n*2.4+sin(i*2);
        const x=-17-n*2.08+4.1*clock+.35*cos(1.33*i);
        const y=16.1+.67*sin(t*.73+i)+n*.37+.16*cos(i*3);
        const angle=.64*sin(7*t+i*2.31)*(.5+.5*cos(i+t*1.31))-.09;
        for(let j=0;j<2;j++){
          const side=j?1:-1,k=i*6+j*3;
          points.setXYZ(k,x+.25,y,z);
          points.setXYZ(k+1,x-.32,y,z);
          points.setXYZ(k+2,x-.2+.14*side,y+.86*sin(angle),z+side*1.02*cos(angle));
        }
      }
      points.needsUpdate=true;
    };
  }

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

  // The additional land and river scenes use the same absolute clock and
  // camera controls as the fleet. Everyone in view is an anonymous traveller,
  // ferryman or attendant. The council is shown from the map table.
  function shores(renderer,id) {
    const flight=id==='changban', council=id==='alliance', camp=id==='jiangling', night=id==='divide';
    const world=flight||council||camp
      ?createWorld(renderer,flight?'oasis':council?'hall':'camp',237)
      :createRiver(renderer,night?'lanterns':'mist');
    const {scene}=world, updates=[];
    const wood=0x543324,bronze=0xc39558,red=0x813729,tile=0x303c47;
    const lights=[],plumes=[];
    let seed=173;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    function workshop() {
      const group=new T.Group(),cube=new T.BoxGeometry(),materials=new Map();
      function mesh(geometry,color,x,y,z,w,h,d){
        if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color}));
        const piece=new T.Mesh(geometry,materials.get(color));
        piece.position.set(x,y,z);
        piece.scale.set(w,h,d);
        group.add(piece);
        return piece;
      }
      const box=(color,x,y,z,w,h,d)=>mesh(cube,color,x,y,z,w,h,d);
      function finish(){
        if(!group.children.length)return;
        const item=mergeStatic(group);
        scene.add(item);
        return item;
      }
      return {box,mesh,finish};
    }
    const {box,mesh,finish}=workshop();
    function patch(color,...vertices){
      const shape=new T.BufferGeometry();
      shape.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
      mesh(shape,color,0,0,0,1,1,1);
    }
    function tree(x,y,z,h){
      const leaves=new T.DodecahedronGeometry(1);
      box(wood,x,y+.24*h,z,.2,.56*h,.18);
      for(let j=0;j<4;j++) {
        const r=(.176+.06*random())*h;
        const hue=(night?[0x1c322a,0x27382e,0x273626,0x3e4025]:
            [0x434b2d,0x536238,0x897332,0xb18b3d])[j];
        mesh(leaves,hue,x+.14*h*cos(j*2),y+h*(.54+j*.09),z+h*.089*sin(j*4),
          r*1.15,r,r).rotation.y=3*random();
      }
    }
    // Narrow ribbons lie just above the silk. The river and its tributaries
    // share a single continuous ink edge, even at a grazing camera angle.
    function mapTable(){
      function water(path,r,color){
        let a,b;
        const curve=new T.CatmullRomCurve3(path.map(([x,z])=>V(x,.903,z)));
        for(let i=0;i<=72;i++){
          const center=curve.getPoint(i/72);
          const along=curve.getTangent(i/72);
          const normal=V(along.z,0,-along.x).multiplyScalar(r*(1+.26*sin(i*.39)));
          const left=center.clone().sub(normal).toArray(),right=center.add(normal).toArray();
          if(i)patch(color,a,b,left,b,right,left);
          a=left;b=right;
        }
      }
      for(const side of [-1,1]){
        for(const gap of [.012,.03]){
          box(0x916539,0,.898,side*(.72-gap),2.49,.002,.004);
          box(0x916539,(1.24-gap)*side,.898,0,.004,.002,1.4);
        }
        for(let i=0;i<3;i++){
          const color=i?0x8f6837:0x643522;
          box(color,side*.98,.899,side*.483+i*.034,.295,.003,.005);
          for(let j=0;j<16;j++)if(random()>.37)
            box(color,side*.98+(j-8)*.016,.899,side*.475+i*.034,.006,.003,.011+random()*.013);
        }
      }
      for(let i=0;i<95;i++){
        const x=random()*2.05-1.03;
        const z=(i%2?1:-1)*(.26+random()*.19+.14*sin(x*8));
        const size=.022+.058*random();
        const a=[x-size,.9,z],b=[x,.9,z-size*.67],c=[x+size,.9,z];
        patch(i%3?0x857747:0x617654,a,b,c);
        patch(0xb89a5c,[x-size*.6,.901,z],[x,.901,z-size*.51],[x+.004,.901,z]);
      }
      water([[-1.21,.23],[-.92,.12],[-.82,.01],[-.49,-.073],[-.32,-.044],
        [-.19,-.09],[.05,.014],[.33,.099],[.62,-.012],[.82,.02],[1.20,-.19]],.033,0x346577);
      water([[-.39,-.68],[-.241,-.46],[-.34,-.23],[-.25,-.19],[-.2,-.088]],.014,0x37606b);
      water([[.32,.09],[.4,.39],[.21,.47],[.24,.675]],.011,0x467275);
      water([[.8,.022],[.67,.16],[.63,.32],[.92,.672]],.012,0x37606b);
      water([[-.92,.12],[-1.05,.01],[-1.06,-.27],[-1.21,-.34]],.01,0x37606b);
      for(const [x,z] of [[-.86,.038],[-.485,-.149],[-.305,-.58],[.814,-.087],[.233,.397]]){
        box(0x643522,x,.906,z,.072,.009,.071);
        box(0xe2c384,x,.911,z,.04,.005,.037);
      }
      for(const side of [-1,1]){
        for(let j=0;j<7;j++){
          const x=side*(.068+j*.093+.018*random()),z=side*(.148+.063*sin(j*.65)+random()*.09);
          const color=side<0?0x29475a:0x8c3629;
          mesh(new T.CylinderGeometry(.033,.039,.022,10),bronze,x,.916,z,1,1,1);
          mesh(new T.CylinderGeometry(.022,.034,.045,10),color,x,.947,z,1,1,1);
          box(0x624c2b,x,1.001,z,.009,.081,.009);
          box(color,x-.028,1.026,z,.057,.038,.004);
        }
      }
      for(let i=0;i<6;i++){
        box(0x9c6438,-.984,.915,.34+i*.037,.396,.029,.035);
        for(const boundary of [-1,1])box(wood,-.984+.132*boundary,.93,.34+i*.037,.011,.006,.043);
      }
    }
    function moving(item,x,y,z,yaw,scale=1){
      item.position.set(x,y,z);
      item.rotation.y=yaw;
      item.scale.setScalar(scale);
      scene.add(item);
      if(item.userData.animate)updates.push(t=>item.userData.animate(t));
      return item;
    }
    function actor(role,x,y,z,yaw,speed=0,riding=false,scale=1) {
      const phase=random()*5;
      const person=createEnvoy({role,riding,seed:updates.length+3});
      person.scale.setScalar(scale);
      scene.add(person);
      updates.push(t=>{
        person.position.set(x-sin(yaw)*speed*t,y,z-cos(yaw)*speed*t);
        person.rotation.y=yaw+.036*sin(1.9*t+phase);
        const gesture=council?.24+.43*Math.pow(.5+.5*cos(1.7*t+phase),3):.07+.055*sin(t+phase);
        person.userData.animate(t,speed,gesture);
      });
      return person;
    }
    function point(x,y,z,power){
      const light=new T.PointLight(0xffa64a,power,10,1.7);
      light.position.set(x,y,z);
      scene.add(light);
      updates.push(t=>light.intensity=power*(1+.058*sin(t*8+x)+.044*cos(t*11+z)));
    }
    // Soft-edged billboard particles for drifting dust, cooking smoke and
    // pinpoints of light. The mirror camera also sees the moving lanterns.
    function particles(points,glow=false){
      if(!points.length)return;
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
      const material=new T.ShaderMaterial({
        transparent:true,depthWrite:false,blending:glow?T.AdditiveBlending:T.NormalBlending,
        uniforms:{clock:{value:0},light:{value:glow?1:0},dust:{value:flight?1:0}},
        vertexShader:`
          uniform float clock,light,dust;
          varying float strength;
          void main(){
            vec3 p=position;
            float seed=fract(dot(position,vec3(.711,18.11,.643)));
            float f=fract(seed+clock*(.084+.055*seed+.12*dust));
            float size=1.5;
            strength=.76+.17*sin(clock*3.+seed*24.);
            if(light<.5){
              p.y+=f*(7.4-6.*dust);
              p.x+=f*f*(6.+sin(seed*40.)*1.8)+.48*sin(f*7.+.7*clock);
              p.z+=f*(1.3+3.*dust);
              size=.8+2.1*f;
              strength=.12*sin(f*3.14159);
            }
            vec4 eye=modelViewMatrix*vec4(p,1.);
            gl_Position=projectionMatrix*eye;
            gl_PointSize=clamp(790.*size/max(.1,-eye.z),1.,122.);
          }`,
        fragmentShader:`
          uniform float light,dust;
          varying float strength;
          void main(){
            float r=2.*length(gl_PointCoord-.5);
            float edge=1.-smoothstep(0.,1.,r);
            vec3 tint=mix(vec3(.78,.75,.74),vec3(.91,.72,.47),dust);
            if(light>.5){
              tint=vec3(1.,.45,.11)+vec3(.55,.82,.74)*exp(-84.*r*r);
              edge=.31*edge*edge+1.4*exp(-52.*r*r);
            }
            gl_FragColor=vec4(tint,strength*edge);
          }`
      });
      const cloud=new T.Points(geometry,material);
      cloud.frustumCulled=false;
      scene.add(cloud);
      updates.push(t=>material.uniforms.clock.value=t);
    }
    function chimney(x,y,z,count=23){
      for(let i=0;i<count;i++)plumes.push(x+random()*.6,y+random()*.4,z+random()*.4);
    }
    function lantern(x,y,z){
      lights.push(x,y,z);
      box(wood,x,y+.28,z,.39,.082,.39);
      box(bronze,x,y-.28,z,.35,.08,.35);
      mesh(new T.CylinderGeometry(.17,.15,.5,8),0xffb53d,x,y,z,1,1,1);
    }
    function house(x,y,z,k,floors=1){
      const wall=random()<.5?0xc59769:0xd4b18a;
      box(0x605751,x,y+.16*k,z,6.5*k,.35*k,4.8*k);
      for(let floor=0;floor<floors;floor++){
        const h=y+k*(.22+3.17*floor);
        const w=k*(1-floor*.09);
        box(wall,x,h+1.32*k,z,5.6*w,2.55*k,4.25*w);
        for(const side of [-1,1]){
          const fx=x+side*2.77*w;
          box(red,fx,h+1.4*k,z,.21*k,2.72*k,4.37*w);
          patch(wall,[fx,h+2.61*k,z-2.63*w],[fx,h+2.61*k,z+2.63*w],[fx,h+3.94*k,z]);
          box(wood,fx,h+2.76*k,z,.34*k,.23*k,5.27*w);
          box(wood,fx,h+.54*k,z,.32*k,.17*k,4.51*w);
          for(const sign of [-1,1]){
            box(wood,fx,h+1.39*k,z+sign*2.09*w,.33*k,2.75*k,.18*w);
            box(wood,fx,h+3.27*k,z+sign*1.38*w,.32*k,.18*k,3.07*w).rotation.x=.398*sign;
          }
          for(let i=-1;i<=1;i++){
            box(0x281e1b,fx+side*.12*k,h+1.55*k,z+i*1.24*w,.09*k,1.27*k,1.04*w);
            for(let bar=-1;bar<=1;bar++)
              box(0x80523a,fx+side*.18*k,h+1.55*k,z+(i*1.24+bar*.26)*w,.061*k,1.26*k,.057*w);
            box(0x80523a,fx+side*.18*k,h+1.87*k,z+i*1.24*w,.061*k,.063*k,1.07*w);
            if(night && random()>.24)lights.push(fx+side*.22*k,h+1.57*k,z+i*1.24*w);
          }
          box(tile,x,h+3.27*k,z+side*1.38*w,7.31*w,.19*k,3.13*w).rotation.x=.398*side;
          box(0x1f2730,x,h+2.67*k,z+side*2.73*w,7.54*w,.18*k,.16*w);
          box(wood,x,h+1.35*k,z+side*2.15*w,1.35*w,2.48*k,.1*k);
        }
        box(0x697078,x,h+3.95*k,z,7.77*w,.22*k,.21*w);
      }
    }
    function town(side,center,scale=1,template){
      const offset=side*53;
      // Both banks share the roof and flag buffers. The first gate updates
      // the cloth vertices once, before either bank is drawn.
      const gate=moving(template?template.clone():makeHanGate(),offset,1.32,center,-side*PI/2,scale);
      gate.name='江岸城阙';
      box(0x74553e,side*72,-1,center,75,4.5,125);
      box(0xac8760,side*47,1.23,center,25,.18,121);
      for(let z=-59;z<=59;z+=3){
        box(wood,side*34.46,.42,center+z,.37,2.6,.38);
        if(night && z%4===0)lantern(side*34.4,1.9,center+z);
      }
      for(const z of [-41,-21,0,26,46]){
        const pier=center+z;
        for(let i=0;i<21;i++)box(i%3?0x93633d:0x885331,side*(34.27-i*.68),1.2,pier,.66,.22,4.9);
        for(let i=0;i<5;i++)for(const s of [-1,1]){
          const x=side*(21.25+3*i);
          box(0x503125,x,.57,pier+2.26*s,.31,2.9,.3);
          box(0x9f815b,x,1.69,pier+2.26*s,.34,.19,.34);
          if(night&&i%2===0)lantern(x,2.23,pier+2.26*s);
        }
        for(const dx of [37,41]){
          for(let j=0;j<9;j++){
            const size=.5+.74*random();
            const x=side*(dx+j%3*1.2),yy=1.31+size/2,zz=pier+3.6+Math.floor(j/3)*1.52;
            box(j%3?0x986640:0xb79160,x,yy,zz,size,size,size);
            for(const s of [-1,1])box(wood,x+s*size*.3,yy,zz,.075,size+.025,size+.025);
          }
        }
      }
      for(let i=-6;i<=6;i++){
        if(!i)continue;
        house(side*(41.5+random()*1.64),1.32,center+9*i,.88+random()*.29,i%4===0?2:1);
        house(side*64,1.3,center+9*i,1.35+random()*.24,i%3===0?3:2);
        tree(side*(39+random()*3),1.32,center+9*i+Math.sign(i)*4.41,3+4*random());
        if(night && i%2===0)tree(side*60,1.36,center+9*i-4.51,9+4*random());
      }
      if(night)for(const sign of [-1,1]){
        for(let i=sign>0?0:1;i<7;i++)lights.push(offset-side*5.58*scale,1.32+scale*10.3,center+sign*i*1.01);
        for(let j=0;j<2;j++)for(let i=-2;i<=2;i++)
          lights.push(offset-side*scale*(j?6.56:7.72),1.32+scale*(11.94+4.18*j),center+scale*(sign*11.95+i*1.07));
      }
      return gate;
    }
    function barge(side,x,z,speed,small=false){
      const hull=makeRiverShip({side,small,seed:updates.length+1});
      scene.add(hull);
      world.attachWake(hull,small,Math.abs(speed)>.3);
      const yaw=speed<0?PI:0;
      const phase=random()*5;
      const crew=actor(side,.52,small?.85:1.65,small?-.79:-4.3,.35);
      hull.add(crew);
      updates.push(t=>{
        hull.position.set(x+.3*sin(t*.43+phase),.056*sin(t*1.43+phase),z-speed*t);
        hull.rotation.set(.013*sin(t+phase),yaw+.016*sin(.72*t),.022*cos(1.07*t+phase),'YXZ');
        hull.userData.animate(t);
      });
      return hull;
    }
    let follow;
    if(flight){
      // The handcart, its wheels and the people move in a single road frame.
      scene.fog.density=.011;
      for(let i=0;i<10;i++){
        house(10.5+2.2*sin(2*i),0,-40+i*7.7,.85+.16*random());
        tree(5+.76*sin(i*33),0,-36+i*7.7,3.1+random()*4.6);
        // Keep both approaches to the bridge open for the crossing shots.
        if(i!==4)tree(i===5||i===6?-21.6:-4.91,0,-39+i*7.7,3.6+random()*3.8);
      }
      for(let i=0;i<4;i++)house(-23-i*1.6,0,-29+i*11,1.17);
      for(let i=0;i<30;i++)box(0x966040,-5.2-.52*i,.07,-6,.49,.17,3.9);
      for(const side of [-1,1])for(let i=0;i<8;i++){
        box(wood,-5.4-i*2,-.29,-6+side*1.77,.2,2.56,.2);
        box(wood,-6.4-i*2,.85,-6+side*1.77,2,.12,.16);
      }
      follow=actor('escort',0,0,-10,PI,1.35);
      const cart=workshop();
      cart.box(wood,0,.63,0,1.34,.19,1.71);
      for(const s of [-1,1]){
        cart.box(0x775038,.296*s,.806,1.29,.053,.052,1.85).rotation.x=-.134;
        for(let i=0;i<3;i++)cart.box(0x9c6c41,s*.63,.78+i*.16,0,.076,.127,1.73);
        for(let i=-1;i<=1;i++)cart.box(wood,s*.657,.96,i*.76,.09,.68,.082);
      }
      // Anchor the porter's hands to the two grips while preserving the walk
      // cycle. The elbow bends behind the shoulder as the cart moves forward.
      const limbs=follow.children[0].skeleton.bones;
      const down=V(0,-1,0);
      for(const hand of limbs.filter(b=>b.bind.z===-.313)){
        const lower=limbs[hand.slot-1];
        const side=Math.sign(hand.bind.x);
        updates.push(()=>{
          follow.rotation.y=PI;
          const y=.872-hand.parent.position.y;
          hand.position.set(side*.296,y,.065);
          const vector=V().subVectors(hand.position,lower.position);
          lower.scale.y=vector.length()/.28;
          lower.quaternion.setFromUnitVectors(down,vector.normalize());
        });
      }
      for(let i=0;i<7;i++){
        const bundle=cart.mesh(new T.DodecahedronGeometry(1,0),[0xd3b482,0x936545,0x436266][i%3],
          i%2?.28:-.28,i>4?1.34:.96,((i%3)-1)*.56,.36,.35,.38);
        bundle.rotation.y=i;
      }
      const body=cart.finish();
      for(const side of [-1,1]){
        const wheel=workshop();
        const hoop=wheel.mesh(new T.TorusGeometry(.517,.05,6,20),wood,0,0,0,1,1,1);
        hoop.rotation.y=PI/2;
        for(let i=0;i<6;i++)wheel.box(0x92623d,0,0,0,.067,1.06,.048).rotation.x=i*PI/6;
        wheel.box(wood,0,0,0,.36,.17,.17);
        const ring=wheel.finish();
        body.add(ring);ring.position.set(side*.82,.56,0);
        updates.push(t=>ring.rotation.x=t*1.35/.56);
      }
      updates.push(()=>body.position.set(0,0,follow.position.z-1.86));
      for(let i=0;i<14;i++){
        const side=i%2?1:-1;
        const person=actor(['north','wife','escort','south','wife','merchant'][i%6],side*(1.48+random()*.36),0,
          -20+Math.floor(i/2)*3.22+random(),PI,1.25+.14*random(),false,.89+random()*.15);
        if(i%3===2)person.scale.multiplyScalar(.78);
        if(i%3===0){
          const load=workshop();
          load.mesh(new T.DodecahedronGeometry(1),0xc39261,0,1.29,.24,.27,.2,.19);
          for(const sign of [-1,1])load.box(0x674732,.095*sign,1.29,.25,.03,.32,.36);
          person.add(load.finish());
        }
      }
      actor('escort',-2.91,0,-26,PI,2.23,true);
      actor('north',-2.89,0,-33,PI,2.22,true);
      for(let i=0;i<180;i++)plumes.push(-3+random()*4,.14,-31+random()*55);
    }else if(council){
      const hall=moving(makeHanHall(),0,0,0,0);
      hall.name='柴桑 · 堂议';
      point(1.15,1.36,-.72,2.9);
      box(wood,0,.797,0,2.98,.134,1.68);
      box(bronze,0,.867,0,2.96,.012,1.65);
      box(0xd6b37e,0,.884,0,2.55,.024,1.48);
      for(const side of [-1,1]){
        for(const sign of [-1,1])box(red,side*1.19,.38,sign*.62,.13,.76,.13);
        mesh(new T.CylinderGeometry(.048,.048,1.57,12),0x98613a,1.28*side,.908,0,1,1,1).rotation.x=PI/2;
      }
      mapTable();
      lantern(1.35,1.19,-.61);
      box(wood,1.35,.923,-.61,.32,.09,.32);
      for(const [x,z,role] of [[-.74,-1.28,'south'],[.57,-1.24,'north'],[-1.86,-.42,'south'],
        [-1.87,.82,'escort'],[1.89,.34,'south'],[1.56,-1.45,'escort']]){
        actor(role,x,.012,z,Math.atan2(x,z));
      }
      follow=actor('south',-2.96,.012,5.18,.02,.35);
    }else if(camp){
      const gate=moving(makeHanGate(),0,0,-23,0,.95);
      gate.name='江陵 · 城门';
      scene.fog.density=.012;
      scene.getObjectByName('fire').position.set(-4.5,1.08,6.65);
      box(0x431e17,0,3.52,-18.89,10.27,7.05,.41);
      for(let door=-10;door<=10;door++){
        const x=door*.477;
        box(door%2?0x713124:0x62241e,x,3.55,-18.64,.45,7.11,.15);
        for(let j=0;j<7;j++)
          box(0xb6753b,x,1.14+.84*j,-18.47,.087,.09,.064);
      }
      for(let j=0;j<7;j++)box(0x341f20,0,1.14+.84*j,-18.54,9.98,.25,.09);
      box(0x2b1918,0,3.5,-18.42,.17,7.05,.11);
      for(const side of [-1,1]){
        box(0xc89e58,side*.64,2.89,-18.39,.52,.62,.12);
        const ring=mesh(new T.TorusGeometry(.187,.045,6,16),0x785028,side*.64,2.87,-18.26,1,1,1);
        ring.rotation.x=-.18;
        lantern(side*5.03,4.6,-17.89);
      }
      for(const side of [-1,1]){
        for(let row=0;row<4;row++)for(let col=0;col<3;col++){
          const x=side*(6.6+col*5.75),z=7+row*7-1.69*col;
          const color=[0xb09b75,0xc0ae87,0x957457][(row+col)%3];
          for(const wing of [-1,1]){
            box(color,x+wing*1.04,1.42,z,.12,3.68,4.49).rotation.z=wing*.64;
            box(0x582f27,x+wing*1.86,.28,z,.093,.12,4.51);
            for(const edge of [-1,1]){
              const end=z+edge*2.19;
              patch(0xb29163,[x,2.87,end],[x+.47*wing,.024,end],[x+2.07*wing,.024,end]);
              box(wood,x+wing*1.12,1.41,end,.095,3.61,.085).rotation.z=wing*.64;
              box(0xa89160,x+wing*1.57,1.42,end,.023,4.22,.023).rotation.z=wing*.835;
              box(wood,x+wing*3.11,.13,end,.076,.38,.066);
            }
          }
          box(wood,x,1.36,z+1.91,.08,3.06,.094);
          box(wood,x,2.87,z,.106,.12,4.68);
          if(row%2===0)lantern(x,1.84,z+2.31);
        }
        for(let j=0;j<8;j++)lantern(side*(5.41+j*3.1),5.61,-17.95);
        chimney(side*11,1.4,3);
        chimney(side*21,9,-26);
        for(let j=0;j<3;j++)actor('south',side*3.45,0,5+j*5.8,-side*.7);
      }
      follow=actor('south',.83,0,10,0,.97,true);
      actor('escort',-.91,0,17.5,0,.96,true);
      actor('south',2.45,0,-7,PI,.83);
      for(let i=0;i<5;i++)box(0x574e43,-4.48,.19,6.63,.22,.31,1.26).rotation.y=i*1.23;
      lights.push(-4.5,.44,6.63,-4.29,.57,6.68);
      chimney(-4.48,.3,6.65);
      const sun=scene.children.find(n=>n.isDirectionalLight);
      const sky=scene.children.find(n=>n.material?.uniforms?.topSky).material.uniforms;
      const dusk=new T.Color(0xc27e76),late=new T.Color(0x403f5c);
      updates.push(t=>{
        const fade=smoothstep(t,2,17);
        sun.intensity=1.46-.74*fade;
        sky.horizon.value.lerpColors(dusk,late,fade);
        scene.fog.color.copy(sky.horizon.value);
      });
    }else{
      const west=town(-1,0,.92);
      if(night){
        town(1,-31,.75,west);
        point(-30,2.76,1.1,9);
        point(30,2.55,-30,9);
        actor('south',-25,1.32,.32,PI/2,.68);
        actor('merchant',-27.1,1.32,-.52,PI/2,.65);
        actor('north',26.6,1.32,-31.6,-PI/2,.71);
        actor('escort',-44.4,1.32,-1.16,-PI/2,.79);
      }else{
        scene.fog.density=.012;
        for(let i=0;i<5;i++)actor(i%2?'north':'merchant',-22-i*3.6,1.32,i%2?.88:-.78,PI/2,.84);
        actor('wife',-42,1.32,-1.67,-PI/2,.91);
        actor('merchant',-43.6,1.32,1.64,-PI/2,.85);
      }
      follow=barge(night?'south':'north',-13,19,1.23);
      barge('north',12,-15,.87);
      barge('south',-13,-23,.18,true);
      barge('north',-6,48,1.21);
      barge('south',9,21,-.47,true);
    }
    finish();particles(lights,true);particles(plumes);
    const eye=V(),target=V(),arm=V(),axis=V(0,1,0);
    function pose(t,camera,view){
      updates.forEach(fn=>fn(t));
      const part=Math.min(2,Math.floor(t/6)),s=clamp((t-6*part)/6,0,1);
      const z=follow.position.z;
      if(flight){
        if(part===0){eye.set(-10+3*s,7-3*s,z+13);target.set(-.7,1,z-3);}
        if(part===1){eye.set(3.7,1.04+.56*s,z+2.54-3.7*s);target.set(0,1.29,z-.68);}
        if(part===2){eye.set(-6-8*s,4+9*s,z-9-8*s);target.set(0,1,z-5);}
      }else if(council){
        if(part===0){eye.set(-2+s*2.3,2.16+.57*s,8.9-3*s);target.set(0,1.71,-1.4);}
        if(part===1){eye.set(1.04-1.97*s,2.02+.32*s,1.53);target.set(0,.92,-.12);}
        if(part===2){eye.set(3.46+1.23*s,1.38+.71*s,3.13+s);target.set(-.47,1.25,-.4);}
      }else if(camp){
        if(part===0){eye.set(11-6*s,11-5*s,30-7*s);target.set(0,4.5,-13);}
        if(part===1){eye.set(-2.61,1.2+.8*s,z+5-s*3);target.set(.11,2.16,z-.63);}
        if(part===2){eye.set(-11+7*s,3.11+s*5,-3+s*4);target.set(1.36,8.2,-22);}
      }else if(night){
        if(part===0){eye.set(-20-s*3,4.13+1.72*s,18-9*s);target.set(-46,6.9,-3);}
        if(part===1){eye.set(-7+9*s,3+s*4,2-4*s);target.set(43,6.4,-26);}
        if(part===2){eye.set(-3+6*s,15+24*s,47+24*s);target.set(0,8,-32-6*s);}
      }else{
        if(part===0){eye.set(-3-s*14,17-6*s,47-s*8);target.set(-44,5,-5);}
        if(part===1){eye.set(-22-5*s,2.55+.81*s,4.57-s);target.set(-43,4.57,0);}
        if(part===2){eye.set(-6+4*s,3.2+4*s,z+14+3*s);target.set(-15,4,z-4);}
      }
      const narrow=smoothstep(1.4-camera.aspect,0,.86);
      let fov=43;
      if(view.follow){
        if(council){eye.set(-.12,1.61,2.13);target.set(0,1.22,-.85);}
        else if(flight){eye.set(-.86,1.58,z+1.26);target.set(-.37,1.64,z+15);}
        else if(camp){eye.set(.83,2.33,z-.32);target.set(0,6,-21);}
        else {eye.set(-13,3.24,z-3.3);target.set(-25,4,z-25);}
        arm.subVectors(target,eye).applyAxisAngle(axis,view.yaw*PI/180);
        arm.y+=Math.tan(clamp(view.pitch,-25,32)*PI/180)*arm.length();
        target.copy(eye).add(arm);fov=clamp(62*view.zoom,31,84);
      }else{
        const polar=new T.Spherical().setFromVector3(arm.subVectors(eye,target));
        polar.theta+=view.yaw*PI/180;
        polar.phi=clamp(polar.phi-view.pitch*PI/180,.24,1.76);
        // In the two quayside shots, pulling back in portrait would put
        // the camera inside a passing ship. Widen the lens there instead.
        if(night&&part<2){polar.radius*=view.zoom;fov+=11*narrow;}
        else polar.radius*=view.zoom*(1+narrow*.29);
        eye.copy(target).add(arm.setFromSpherical(polar));
        eye.y=Math.max(council?1.23:.96,eye.y);
      }
      camera.position.copy(eye);
      camera.lookAt(target);
      camera.fov=fov+narrow*8;
      camera.setViewOffset(camera.aspect*1000,1000,0,47,camera.aspect*1000,1000);
      world.tick(t,camera,target);
    }
    return {scene,pose,dispose:world.dispose};
  }

  function build(renderer,id){
    if(['jingzhou','changban','alliance','jiangling','divide'].includes(id))return shores(renderer,id);
    const cover=id==='sunset',night=id==='blaze';
    const world=createRiver(renderer,cover?'fleet':id);
    const {scene}=world, fleet=[];
    const flight=cover||id==='fleet'||id==='dawn'?birds(scene):null;
    const horizon=makeHorizonSails(id==='dawn'?'south':'north',cover?20:night?23:26);
    scene.add(horizon);
    const port=id==='dawn'?harbor(scene):null;
    const rain=id==='mist'?rainfall(scene):null;
    // Anchors and speeds are in metres and seconds. State is evaluated from
    // absolute time, including cloth, reflections, the crew and drifting embers.
    function add(side,x,z,yaw,speed,small=false,crew=0,lightStart){
      const seed=fleet.length+1;
      const hull=makeRiverShip({side,small,seed});
      scene.add(hull);
      world.attachWake(hull,small,speed>.35);
      const people=[];
      for(let i=0;i<crew;i++){
        const actor=createEnvoy({role:i%3===2?'escort':side,riding:false,seed:seed*7+i});
        actor.position.set(...(small?[.25,.85,-.9]:[
          [-1.23,1.65,-4.47],[1.35,1.65,-5.78],[.96,1.65,-2.22],[-1.44,1.65,2.4]
        ][i]));
        actor.rotation.y=(i%2?-.4:.4);
        actor.scale.setScalar(.95+.079*Math.abs(cos(seed+i*1.73)));
        hull.add(actor);people.push(actor);
      }
      let flame;
      if(lightStart!==undefined){
        flame=makeFirelight(seed,world.noise);
        flame.position.y=1.65;
        hull.add(flame);
      }
      function update(t){
        const q=t*.84+seed*1.49;
        hull.position.set(x-sin(yaw)*speed*t,.062*sin(q)+.052*cos(q*1.33),z-cos(yaw)*speed*t);
        hull.rotation.set(.014*sin(q),yaw+.012*cos(q*.62),.025*sin(q*1.32),'YXZ');
        hull.userData.animate(t);
        people.forEach((actor,i)=>{
          actor.userData.animate(t,0,.09+.26*Math.pow(.5+.5*sin(q*.81+i*2.92),3));
          actor.rotation.y=[-.83,.65,1.73,-1.48][i]+.3*sin(q*.44+i);
        });
        if(flame)flame.userData.animate(t,smoothstep(t,lightStart,lightStart+3.2));
      }
      fleet.push({hull,update});
      return hull;
    }
    let lead;
    if(cover || id==='fleet'){
      const speed=cover?0:1.55, front=cover?0:16;
      lead=add(cover?'south':'north',4,front,cover?2.28:.53,speed,false,4);
      const group=cover?[[-35,3],[-20,-23],[38,-24],[-42,-43],[34,15],[59,-43],[6,-65]]:
        [[-18,-7],[1,-35],[29,-16],[-31,-41],[37,21],[41,-46],[-26,26]];
      for(const [x,z] of group)add('north',x,z,.45+.21*sin(x),speed,false,1);
      add('south',cover?-13:-6,-11,.62,cover?0:1.4,true,1);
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
      flight?.(t);
      horizon.position.set(1.3*sin(t*.13),.085*cos(t*.56),1.8*sin(t*.21));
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
        relative([-11+1.83*sin(t*.11),3.4+.33*cos(t*.15),26.9+1.25*cos(t*.12)],[-.25,5.84,0]);
        shift=.196*(1-narrow);
      }else if(id==='fleet'){
        if(part===0)relative([-20+s*4,18-s*9,43-s*8],[1,5.3,-10]);
        if(part===1)relative([13+s*5,1.52+s*1.59,-16-s*7],[0,4.67,-2]);
        if(part===2)relative([-16-4*s,4.6+s*2.8,-1-11*s],[1.8,4.1,-3]);
      }else if(id==='banks'){
        if(part===0)relative([14-4*s,5-s*2.21,25-s*6],[.6,5.6,-6]);
        if(part===1)relative([-10-5*s,22-6*s,13],[1,4.7,-25]);
        if(part===2)relative([-8+2*s,2.1+s*2,-14],[1,5.5,-48]);
      }else if(night){
        if(part===0)relative([-10+4*s,4.3+s*1.4,-2],[0,3.4,-26]);
        if(part===1){eye.set(12-s*6,1.6+s*1.63,10-3*s);target.set(-3,5.3,-19);}
        if(part===2){eye.set(-18+s*14,6+s*12,8+s*15);target.set(-1,5.7,-21);}
      }else if(rain){
        if(part===0)relative([17-5*s,3.2,18-5*s],[0,4,0]);
        if(part===1)relative([-9.8-1.23*s,4.13+.62*s,-13+6*s],[-.7,3.74,-3.2]);
        if(part===2)relative([3+s*7,9+s*10,25+s*7],[-2,3,-9]);
      }else{
        if(part===0)relative([21,14+s*7,25-s*8],[-29,6,-4]);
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
