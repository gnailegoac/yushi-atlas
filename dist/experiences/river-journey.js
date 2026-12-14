// A continuous river journey, independent of the chapter clock and the film
// camera. Both banks, all vessels and the three focal points stay in one world.
(() => {
  'use strict';
  const T=THREE,{sin,cos,PI}=Math,{clamp,smoothstep,lerp}=T.MathUtils;
  const V=(...p)=>new T.Vector3(...p);
  const randomFrom=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

  function riverTowns(world,lamps){
    const {scene,shore}=world,rand=randomFrom(521);
    const vertices=[],colors=[];
    function quad(a,b,c,d,tone){
      const color=new T.Color(tone).multiplyScalar(.76+.24*rand());
      for(const v of [a,b,c,a,c,d]){
        vertices.push(...v);colors.push(color.r,color.g,color.b);
      }
    }
    function platform(x,y,z,w,h,d,top,side){
      const p=(a,b,c)=>[x+a*w/2,y+h*b,z+c*d/2];
      quad(p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1),top);
      for(const s of [-1,1]){
        quad(p(s,0,-1),p(s,0,1),p(s,1,1),p(s,1,-1),side);
        quad(p(1,0,s),p(-1,0,s),p(-1,1,s),p(1,1,s),side);
      }
    }
    function pavilion(x,z,levels,scale){
      for(let level=0;level<levels;level++){
        const y=1.4+level*3.74*scale;
        const w=scale*(1-level*.1);
        platform(x,y,z,5*w,3.14*scale,6.43*w,0x5f3936,0x873f2b);
        for(const side of [-1,1]){
          for(let j=-2;j<=2;j++){
            if(rand()>.12)lamps.push([x+side*2.54*w,y+1.78*scale,z+j*1.14*w,.57]);
          }
          for(const j of [-1,0,1])lamps.push([x+j*1.54*w,y+1.81*scale,z+side*3.26*w,.54]);
          const pt=(u,v)=>[x+side*u*3.84*w,y+scale*(2.89+1.57*(1-u)**2+.64*u*v**4),z+v*(3+u*1.54)*w];
          for(let k=0;k<3;k++)for(let j=0;j<6;j++){
            const a=k/3,b=(k+1)/3,c=j/3-1,d=(j+1)/3-1;
            quad(pt(a,c),pt(b,c),pt(b,d),pt(a,d),0x182536);
          }
        }
      }
    }
    for(const side of [-1,1]){
      let last;
      const beach=z=>shore(z,side)-side*16;
      for(let i=0;i<=56;i++){
        const z=-181+i*5.9;
        const x=beach(z);
        const shoreRow=[[x-side*3,-1,z],[x,1.4,z],[x+side*15,1.4,z],[x+side*28,5,z]];
        if(last)for(let j=0;j<3;j++)quad(last[j],shoreRow[j],shoreRow[j+1],last[j+1],[0x484042,0x725338,0x3d3329][j]);
        last=shoreRow;
        if(i%7===0){
          pavilion(x+side*6,z,2+(i%3===0),1.11+rand()*.43);
          platform(x-side*4,.57,z,11,.56,3.65,0x725335,0x3c2630);
          for(let j=0;j<4;j++)for(const s of [-1,1]){
            platform(x-side*(2+j*2.42),-.61,z+s*1.72,.29,2.58,.29,0x6e4930,0x5c422a);
            if(j%2===0)lamps.push([x-side*(2+j*2.42),2.38,z+s*1.72,.91]);
          }
        }else if(i%7!==1&&i%7!==6){
          for(const lane of [4.4,9.7]){
            const a=x+side*lane,h=3.05+rand()*.97;
            const linen=[0xa27a50,0x8b6247,0x905b39][i%3];
            for(const wing of [-1,1]){
              const b=a+wing*2.2;
              quad([a,h,z-2],[a,h,z+2],[b,1.43,z+2],[b,1.43,z-2],linen);
              quad([a,h,z-2],[a,1.43,z-2],[b,1.43,z-2],[a,h,z-2],0x4d3023);
            }
          }
        }
        for(let k=0;k<4;k++){
          const z1=z+rand()*4;
          lamps.push([beach(z1)+side*(.8+rand()*2.61),1.65+rand(),z1,.46+rand()*.91]);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    scene.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})));
  }

  // Overlapping intervals give each vessel its own onset. The deck lights,
  // smoke, reflected colour and drifting embers all use the same progression.
  const flareDuration=.24;
  function air(scene,lamps,flames){
    const rand=randomFrom(369),time={value:0},spread={value:1},duration={value:flareDuration};
    function dust(points,embers){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(p=>p.slice(0,3)),3));
      geometry.setAttribute('source',new T.Float32BufferAttribute(points.flatMap(p=>[p[3],rand(),rand(),p[4]??0]),4));
      const material=new T.ShaderMaterial({
        depthWrite:false,transparent:true,blending:T.AdditiveBlending,uniforms:{time,spread,duration},defines:embers?{FLY:1}:{},
        vertexShader:`
          uniform float time,spread,duration;
          attribute vec4 source;
          varying float power;
          void main(){
            vec3 p=position;
            float f=fract(source.y+time*(.043+.086*source.z));
            float a=f*16.+source.z*18.;
            float size=source.x;
            power=.92+.15*sin(4.*time+source.y*6.)+.13*cos(9.*time+source.z*28.);
            #ifdef FLY
              float intensity=smoothstep(source.w,source.w+duration,spread);
              p.xz+=vec2(.81,.56)*(f*36.)+vec2(sin(a),cos(a*.63))*1.76;
              p.y+=f*(19.+18.*source.z)*intensity+1.91*sin(a*.38);
              power*=intensity*sin(f*3.14159)*(.49+.36*cos(a));
            #endif
            vec4 eye=modelViewMatrix*vec4(p,1.);
            float d=max(1.,-eye.z);
            power*=1.-smoothstep(101.,244.,d);
            gl_Position=projectionMatrix*eye;
            #ifdef FLY
              gl_PointSize=clamp(size*191./d,1.3,9.);
            #else
              gl_PointSize=clamp(size*3600./d,4.,146.);
            #endif
          }`,
        fragmentShader:`
          varying float power;
          void main(){
            vec2 q=gl_PointCoord-.5;
            float r=dot(q,q);
            #ifdef FLY
              float a=1.-smoothstep(.02,.24,r);
              vec3 tint=vec3(1.,.35,.046);
            #else
              float a=.19*exp(-14.*r)+.54*exp(-111.*r)+1.92*exp(-510.*r);
              vec3 tint=vec3(1.,.206,.014)+vec3(.0,.29,.081)*exp(-420.*r);
            #endif
            gl_FragColor=vec4(tint,power*a);
            #include <colorspace_fragment>
          }`
      });
      const cloud=new T.Points(geometry,material);
      cloud.frustumCulled=false;cloud.renderOrder=6;
      scene.add(cloud);
      return cloud;
    }
    dust(lamps,false);
    const motes=[];
    for(let j=0;j<1530;j++){
      const {x,z,onset}=flames[j%flames.length];
      motes.push([x+rand()*16-8,3+rand()*3,z+rand()*11-5,.43+rand()*.69,onset]);
    }
    for(let j=0;j<460;j++)motes.push([rand()*105-70,-1,rand()*80-26,.37+rand()*.4,(1-flareDuration)*j/460]);
    const embers=dust(motes,true);
    return (t,progress)=>{time.value=t;spread.value=progress;embers.visible=progress>0;};
  }

  window.createRiverJourney=function createRiverJourney(renderer){
    const world=createRiver(renderer,'journey');
    const {scene}=world,lamps=[],updates=[],ships=[];
    const flames=[[7,-19,-1.34,1.49],[-18,-35,-1.16,1.21],[32,-7,-.79,1.61],
      [46,-34,-1.59,1.29],[-39,-63,-1.12,1.26],[15,-57,-1.32,1.53]]
      .map(([x,z,yaw,flame],i,rows)=>({x,z,yaw,flame,onset:(1-flareDuration)*i/(rows.length-1)}));
    riverTowns(world,lamps);
    const horizon=makeHorizonSails('north',29);
    scene.add(horizon);
    const distant=makeHorizonSails('south',16);
    distant.scale.setScalar(.61);
    distant.position.set(4,0,-25);distant.rotation.y=-.05;scene.add(distant);
    const rand=randomFrom(901);
    for(let i=0;i<96;i++)lamps.push([rand()*131-66,1.35+rand()*2.32,-79-rand()*91,.43+rand()*.51]);

    let serial=0;
    function vessel(side,x,z,yaw,{small=false,wake=false,people=0,flame=0,onset=0}={}){
      const seed=++serial;
      const hull=makeRiverShip({side,small,seed,far:seed>5});
      ships.push({hull,small});
      if(seed>5||small)hull.traverse(node=>{node.castShadow=false;});
      scene.add(hull);
      if(wake)world.attachWake(hull,small,true);
      const crew=[];
      for(let j=0;j<people;j++){
        const person=createEnvoy({role:j%2?side:'escort',riding:false,seed:seed*7+j});
        person.position.set(...(small?[0,.85,-1]:[[-1.42,1.65,-4.63],[1.41,1.65,-5.91],[.91,1.65,-2.56]][j]));
        person.rotation.y=j*.51-.35;
        hull.add(person);crew.push(person);
      }
      let glow;
      if(flame){
        glow=makeFirelight(seed,world.noise,seed<=5);
        glow.position.y=1.63;glow.scale.set(1,flame,1);hull.add(glow);
      }
      const phase=seed*1.83;
      updates.push((t,progress)=>{
        const drift=(wake?1.74:.4)*sin(.27*t+phase);
        hull.position.set(x-sin(yaw)*drift,.084*sin(t*1.18+phase),z-cos(yaw)*drift);
        hull.rotation.set(.011*cos(t*.83+phase),yaw+.027*sin(t*.51+phase),.021*sin(t*.87+phase),'YXZ');
        hull.userData.animate(t);
        crew.forEach((person,j)=>person.userData.animate(t,0,.15+.12*sin(t*.86+j)));
        if(glow){
          const intensity=smoothstep(progress,onset,onset+flareDuration);
          glow.userData.animate(t,intensity*(.92+.08*cos(t*1.33+phase)));
        }
      });
      return hull;
    }
    const hero=vessel('south',-3,15,.21,{people:3,wake:true});
    vessel('south',-29,8,.36,{people:1,wake:true});
    vessel('south',27,28,.59,{wake:true});
    for(const {x,z,yaw,flame,onset} of flames)vessel('north',x,z,yaw,{flame,onset});
    vessel('north',-45,-20,-.17);
    vessel('north',52,4,.72);
    vessel('south',24,58,.42);
    for(const [x,z,a] of [[-13,-5,-.41],[11,5,.26],[10,34,.59],[-41,25,-.74],[40,19,.21]]){
      vessel('south',x,z,a,{small:true,wake:true});
    }
    const cabin=new T.PointLight(0xffac55,49,11,1.67);
    cabin.position.set(-2.47,3.84,3.03);
    hero.add(cabin);
    const wind=air(scene,lamps,flames);
    const curve=p=>new T.CatmullRomCurve3(p.map(v=>V(...v)),false,'catmullrom',.42);
    const route=curve([[-38,31,74],[-24,13,47],[-15.5,3.85,36],[-15,6.4,13],[-10,6.7,5]]);
    const sight=curve([[1,11,-20],[0,5.6,1],[-3,5.67,14],[-1,5,-2],[7,5.89,-19]]);
    const axis=V(),eye=V(),target=V(),polar=new T.Spherical();
    // During free orbit the camera can cross moving decks and both banks.
    // Blend up over each hull's local outline before reaching its surface.
    function clearObstacles(){
      const side=Math.sign(eye.x);
      const margin=side*world.shore(eye.z,side)-25;
      const dx=Math.abs(eye.x)-margin;
      if(dx>0)eye.x=side*(margin+7*Math.tanh(dx/7));
      for(const {hull,small} of ships){
        const x=eye.x-hull.position.x,z=eye.z-hull.position.z;
        if(x*x+z*z>480||eye.y>15)continue;
        const s=sin(hull.rotation.y),c=cos(hull.rotation.y);
        const u=Math.abs(c*x-s*z),v=s*x+c*z;
        function above(w,at,length,h,buffer){
          const distance=Math.hypot(Math.max(0,u-w),Math.max(0,Math.abs(v-at)-length));
          eye.y=Math.max(eye.y,h*(1-smoothstep(distance,0,buffer)));
        }
        if(small){
          above(1.68,0,5.23,2.35,3);
          above(.44,3.1,.49,4.12,3);
        }else{
          above(3.12,0,10.31,4.19,5);
          above(2.85,6,3.19,7.1,5);
          above(4.9,.31,1.91,14.5,7);
        }
      }
    }
    function pose(t,camera,view){
      const s=clamp(view.step??0,0,2),u=s*.5;
      const narrow=smoothstep(1.5-camera.aspect,0,.91);
      const progress=clamp(view.phase??1,0,1);
      updates.forEach(update=>update(t,progress));wind(t,progress);
      route.getPoint(u,eye);sight.getPoint(u,target);
      eye.x+=1.29*sin(t*.126);eye.y+=.22*cos(t*.39);eye.z+=.57*sin(t*.17);
      polar.setFromVector3(axis.subVectors(eye,target));
      polar.theta+=view.yaw*PI/180;
      polar.phi=clamp(polar.phi-view.pitch*PI/180,.22,1.81);
      polar.radius*=view.zoom*(1+narrow*(.24+.23*sin(PI*u)**2));
      eye.copy(target).add(axis.setFromSpherical(polar));eye.y=Math.max(1.04,eye.y);
      clearObstacles();
      camera.position.copy(eye);camera.lookAt(target);
      camera.fov=lerp(49,45,smoothstep(s,0,.95))+narrow*11;
      const frameWidth=camera.aspect*1000;
      // Leave space below the mobile navigation for the moon at the overlook.
      const rise=15+narrow*lerp(57,111,smoothstep(s,0,.82));
      camera.setViewOffset(frameWidth,1000,-frameWidth*.145*(1-narrow),rise,frameWidth,1000);
      world.tick(t,camera,target);
    }
    function anchor(index){
      if(index===1)return hero.localToWorld(V(0,8,0));
      return index===2?V(6,7,-19):V(28,6,-70);
    }
    return {scene,pose,anchor,dispose:world.dispose};
  };
})();
