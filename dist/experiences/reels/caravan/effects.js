import {solids,weave,dice} from './geometry.js';

// A length of woven cloth changes hands at the stall, then appears in court.
export function bundle(T,scene){
  const b=solids(T),lagoon=0x168993,blue=0x164566,gold=0xffc54b,cherry=0x9e2738;
  const {sin,cos,PI}=Math;
  const roll=(c,x,h,z,r)=>b.pole(c,[x,0,0],[x+h,0,0],r,28);
  roll(lagoon,-.373,.746,0,.087);
  for(const side of [-1,1]){
    for(let j=0;j<4;j++)roll(j%2?gold:blue,(.198+j*.019)*side,.018*side,0,.089);
    roll(blue,.371*side,.005*side,0,.085);
    roll(gold,.374*side,.006*side,0,.065);
    roll(cherry,.379*side,.009*side,0,.055);
    roll(0x613531,.386*side,.074*side,0,.023);
  }
  for(let j=0;j<24;j++){
    const p=(k,x)=>[x,.089*cos(k*PI/12),.089*sin(k*PI/12)];
    b.face(gold,p(j,0),p(j+1,.07),p(j+2,0),p(j+1,-.07));
  }
  const spool=b.mesh();spool.name='silk';scene.add(spool);
  const cloth=weave(T,28,28,lagoon,gold);spool.add(cloth.mesh);
  // Work in the moving fabric's own weave coordinates. Woven lozenges
  // keep sharp boundaries even in the close shot of the exchange.
  cloth.mesh.material.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec2 textile;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntextile=uv;');
    sh.fragmentShader='varying vec2 textile;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
      vec2 q=textile;
      vec2 edge=min(q,1.-q);
      float hem=min(edge.x,edge.y*1.43);
      vec2 p=vec2(q.x*5.,q.y*4.);
      vec2 c=abs(fract(p)-.5);
      float d=c.x+c.y;
      float wave=abs(c.y-.331+.082*sin(p.x*6.283));
      vec3 lake=vec3(.006,.243,.254);
      vec3 indigo=vec3(.013,.035,.083);
      vec3 gilt=vec3(.982,.593,.117);
      vec3 red=vec3(.565,.023,.038);
      vec3 motif=lake;
      if(abs(d-.284)<.048)motif=gilt;
      if(abs(d-.416)<.037)motif=indigo;
      if(d<.176)motif=red;
      if(d<.1||abs(d-.572)<.027||abs(d-.768)<.031)motif=gilt;
      if(hem<.134){
        motif=indigo;
        if(hem<.112&&hem>.09||hem<.057&&hem>.038)motif=gilt;
        if(hem<.031)motif=red;
        if(abs(hem-.073)<.009&&fract((q.x+q.y)*32.)<.5)motif=lake*2.48;
      }
      vec2 threads=sin(q*vec2(979.,1131.));
      diffuseColor.rgb=motif*(.966+.031*threads.x+.04*threads.y);
    `);
  };
  return {hide(){spool.visible=false},show(t,x,y,z,yaw,extent,tilt=0){
    spool.visible=true;spool.position.set(x,y,z);spool.rotation.set(.035*sin(4*t),yaw,tilt,'YXZ');
    cloth.bend((u,v)=>{
      const fold=.023*sin(u*17+v*3+t*2)+.016*sin(u*26+t*5);
      return [(u-.5)*.721+.067*v*sin(5*t-6*v),-.047-v*extent+.025*v*sin(u*18+v*5),.079+v*(.122+fold+.1*sin(4*t-v*6))];
    });
    return spool;
  }};
}

export function atmosphere(T,scene){
  const rand=dice(4198),{sin,cos,PI}=Math;
  const geo=new T.BufferGeometry();
  const capacity=1592;
  const pos=new T.BufferAttribute(new Float32Array(capacity*3),3),size=new T.BufferAttribute(new Float32Array(capacity*2),2);
  geo.setAttribute('position',pos);geo.setAttribute('attributesAtTime',size);
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{hue:{value:new T.Color(0xffedad)}},
    vertexShader:`attribute vec2 attributesAtTime; varying float opacity;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(attributesAtTime.x*880./max(.2,-p.z),1.,192.);opacity=attributesAtTime.y;}`,
    fragmentShader:`uniform vec3 hue;varying float opacity;
    void main(){
      float r=length(gl_PointCoord-.5);
      gl_FragColor=vec4(hue,opacity*(1.-smoothstep(.036,.496,r)));
      #include <colorspace_fragment>
    }`});
  const points=new T.Points(geo,material);points.frustumCulled=false;points.renderOrder=33;scene.add(points);
  const seeds=Array.from({length:capacity},()=>[rand(),rand(),rand(),rand()]);
  let n=0;
  function grain(x,y,z,r,a){pos.setXYZ(n,x,y,z);size.setXY(n++,r,a)}
  function begin(){n=0}
  function trail(t,x,z,yaw,speed,seed=0){
    if(speed<.47)return;
    const u=sin(yaw),v=cos(yaw);
    for(let j=0;j<34;j++){
      const [a,b,c,d]=seeds[j+seed*34],age=(t*1.61+a)%1;
      const X=(b-.5)*(.53+age),Z=(j%2?.58:-.37)+speed*age*.635;
      grain(x+X*v+Z*u,.038+c*age*.704,z+Z*v-X*u,.066+(.63+.391*d)*age,(.45+d*.24)*(1-age)**2*Math.min(speed/4.6,1));
    }
  }
  function show(t,look,goal){
    if(look.snow){
      for(let j=0;j<1024;j++){
        const [u,v,w,r]=seeds[j];
        grain(goal.x+((u+t*.31)%1-.5)*19,((v+t*.37)%1)*-9+8.32,goal.z+(w-.5)*19,.026+.091*r,.943);
      }
    }
    if(look.set==='camp'){
      for(let j=0;j<72;j++){
        const [u,v,w,r]=seeds[j],a=(t*(.46+w*.29)+u)%1;
        grain(1.291+v*.43-.23+.36*a*sin(4*a+w),.267+2.62*a,1.093+(r-.5)*.56,.014+r*.033,1-a);
      }
    }
    points.visible=n>0;
    if(!n)return;
    material.uniforms.hue.value.set(look.snow?0xe5fbff:look.set==='camp'?0xffa945:look.sky===2?0x7783b2:0xffda99);
    pos.needsUpdate=size.needsUpdate=true;geo.setDrawRange(0,n);
  }
  return {begin,trail,show};
}

// A compact flock. Instances have their own cadence, position and stride.
// The vertex motion is also used when rendering the directional shadow.
export function livestock(T,scene){
  const {sin,cos}=Math,rand=dice(71);
  const b=solids(T),wool=0xffdeaa,head=0x53373a;
  b.oval(wool,0,.617,0,.294,.277,.49,10,7,.04);
  for(let i=0;i<13;i++){
    const a=i*2.4;
    b.oval(wool,.146*cos(a),.71+.047*sin(2*a),.32*sin(a),.157,.173,.179,7,4,.142);
  }
  b.oval(head,0,.796,-.499,.138,.139,.171);
  b.oval(head,0,.715,-.628,.108,.112,.106);
  b.oval(wool,0,.911,-.472,.152,.091,.164);
  for(const s of [-1,1]){
    b.oval(head,s*.162,.856,-.477,.114,.04,.055);
    b.oval(0x1a1523,s*.117,.818,-.558,.023,.024,.024);
    for(const k of [-1,1]){
      b.drum(head,s*.144,.257,k*.277,.035,.497,.061,7);
      b.drum(0x34232b,s*.144,.04,k*.277,.05,.074,.039,7);
      b.oval(wool,s*.148,.449,k*.252,.1,.124,.118,8,5);
    }
  }
  const src=b.mesh(),n=21,flock=new T.InstancedMesh(src.geometry,src.material,n);
  scene.add(flock);flock.frustumCulled=false;flock.castShadow=true;flock.receiveShadow=true;
  const wave={value:0};
  function inject(sh){
    sh.uniforms.walk=wave;
    sh.vertexShader='uniform float walk;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float phase=walk+instanceMatrix[3].x*7.33;
    if(position.y<.4){
      float swing=phase+step(0.,position.z*position.x)*3.14159;
      transformed.z+=.194*cos(swing)*(1.-position.y/.4);
      transformed.y+=.157*max(0.,sin(swing))*(1.-position.y/.4);
    } else if(position.z<-.415)transformed.y+=.046*cos(phase);
    `);
  }
  flock.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  flock.material.onBeforeCompile=flock.customDepthMaterial.onBeforeCompile=inject;
  const body=new T.Object3D(),data=Array.from({length:n},(_,i)=>[i%3*1.227-1.358+rand()*.38,Math.floor(i/3)*1.786+rand()*.61,.73+.291*rand()]);
  return {hide(){flock.visible=false},show(t,z){
    wave.value=t*8.25;flock.visible=true;
    data.forEach(([x,d,h],i)=>{
      body.scale.setScalar(h);
      body.position.set(x+.129*sin(t*2+i),.023*(1+sin(t*16.5+i)),z+d+.17*cos(i+t));
      body.rotation.y=.097*sin(i+t);body.updateMatrix();flock.setMatrixAt(i,body.matrix);
    });
    flock.instanceMatrix.needsUpdate=true;
  },dispose(){flock.dispose();flock.customDepthMaterial.dispose()}};
}
