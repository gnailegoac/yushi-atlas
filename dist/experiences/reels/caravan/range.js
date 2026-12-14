import {solids,dice} from './geometry.js';

// These plates contain only high clouds, sky and the far mountain skyline.
// The perspective camera supplies each ray's elevation above the horizon.
// All nearer scenery is in metres, with the track running along the Z axis.
export async function range(T,scene,camera,renderer){
  const {cos,sin,PI,abs,min,max,sqrt}=Math,rand=dice(90321),V=(...p)=>new T.Vector3(...p);
  const textures=await Promise.all([0,1,2,3].map(i=>new T.TextureLoader().loadAsync(new URL('../caravan/sky'+i+'.webp',import.meta.url).href)));
  for(const tex of textures){tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.MirroredRepeatWrapping}
  const time={value:0},snow={value:0},sand={value:0},paved={value:0},water={value:0};
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{map:{value:textures[0]},step:{value:0},eye:{value:0},width:{value:1}},
    vertexShader:`
    varying vec2 v;
    void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}
    `,
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D map;
    uniform float step,eye,width;
    void main(){
      vec3 ray=normalize(vec3(v*vec2(1.777778,1.)*width,-1.));
      float elevation=asin(ray.y*cos(eye)-ray.z*sin(eye));
      vec2 uv=vec2(.5+v.x*.468+step,.052+elevation*1.136);
      uv.y=clamp(uv.y,.004,.997);
      gl_FragColor=texture2D(map,uv);
      #include <colorspace_fragment>
    }
    `,depthTest:false,depthWrite:false}));
  sky.renderOrder=-500;sky.frustumCulled=false;scene.add(sky);
  const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight(),fill=new T.DirectionalLight(0xffedd4,.62);scene.add(fill,fill.target);
  scene.add(sun,sun.target,hemi);
  scene.fog=new T.FogExp2(0xbcdbea,.012);
  const originalShadow=renderer.shadowMap.enabled;
  renderer.shadowMap.enabled=true;
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-10,top:10,near:1,far:70});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00048;sun.shadow.normalBias=.027;
  sun.shadow.radius=2.8;
  // A small repeating value-noise tile supplies independent scales from
  // grain-sized grit to kilometre-wide shifting patches of cloud shadow.
  const bits=new Uint8Array(128*128*4);
  for(let i=0;i<bits.length;i++)bits[i]=rand()*255;
  const noise=new T.DataTexture(bits,128,128);
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true;
  const uniforms={clock:time,arid:sand,ice:snow,stone:paved,flow:water,seeds:{value:noise}};
  const groundMaterial=new T.MeshLambertMaterial({color:0xffffff});
  groundMaterial.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,uniforms);
    sh.vertexShader='varying vec3 worldSite;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworldSite=position;');
    sh.fragmentShader=`
    varying vec3 worldSite;
    uniform sampler2D seeds;
    uniform float arid,ice,stone,flow,clock;
    float grain(vec2 p){ return texture2D(seeds,p/128.).r; }
    `+sh.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=worldSite.xz;
      float x=abs(p.x);
      float dust=grain(p*53.),silt=grain(p*3.8),rock=grain(p*.65);
      float pooled=grain(p*.103),field=grain(p*.036+vec2(clock*.012,0.));
      float variation=.2*dust+.3*silt+.24*rock+.26*pooled-.5;
      float stipple=grain(vec2(p.x*5.75,p.y*1.85));
      float moss=.28*grain(vec2(p.x*1.187,p.y*2.126));
      float blend=smoothstep(1.7,3.65,x+variation*3.6+.42*sin(p.y*.321));
      float rut=.078*(1.-smoothstep(.0,.23,abs(x-1.16+.1*sin(p.y*.53)+variation*.14)));
      float crest=.52+.13*sin(p.x*2.5+p.y*4.+rock+pooled*16.);
      vec3 grass=mix(vec3(.071,.25,.117),vec3(.711,.74,.206),clamp(variation*1.61+pooled-.273+.21*stipple,0.,1.));
      vec3 clay=mix(vec3(.603,.367,.206),vec3(.876,.623,.318),pooled);
      vec3 earth=mix(clay,grass,blend);
      earth=mix(earth,mix(clay,vec3(.862,.51,.243),.44)*(.83+.33*crest),arid);
      earth=mix(earth,mix(vec3(.584,.723,.913),vec3(.998,.992,.906),pooled+variation),ice);
      earth*=.91+variation*.453-rut+stipple*.137+moss*.241;
      earth+=blend*(1.-arid)*(1.-ice)*.11*smoothstep(.623,.732,stipple);
      float track=.073*(1.-smoothstep(.015,.052,abs(x-.634+.2*sin(p.y*.128))));
      earth-=track;
      if(stone>.01){
        vec2 tile=p*vec2(.74,1.62);
        tile.x+=floor(tile.y)*.5;
        float joint=min(abs(fract(tile.x)-.5)*2.,abs(fract(tile.y)-.5));
        float pavement=.62+.27*grain(floor(tile))-.37*(1.-smoothstep(.0,.028,joint));
        earth=mix(earth,vec3(.44,.354,.303)*pavement+variation*.134,stone*(1.-smoothstep(4.,6.,x)));
      }
      if(flow>.5){
        float bank=p.x-10.+1.6*sin(p.y*.082)+pooled*.83;
        vec2 uv=p*vec2(1.2,5.2)+vec2(clock*.22,clock*.8);
        float ripples=grain(uv+grain(uv*.58-vec2(0.,clock)));
        vec3 river=mix(vec3(.03,.386,.476),vec3(.27,.835,.742),ripples);
        river+=.623*smoothstep(.74,.864,ripples)+.36*(1.-smoothstep(.23,1.,bank));
        earth=mix(earth,river,smoothstep(-.29,.08,bank+variation*.72)*(1.-smoothstep(20.,21.,bank)));
      }
      earth*=.673+.401*smoothstep(.21,.63,field+rock*.10);
      diffuseColor.rgb=earth;
    `);
  };
  const terrain=new T.PlaneGeometry(394,562,88,93);
  terrain.rotateX(-PI/2);
  const heights=terrain.attributes.position;
  function height(x,z){
    const q=max(0,abs(x)-34);
    return min(1,q*.034)*(1.18+sin(x*.16+z*.12)+.38*cos(z*.32)+2.116*abs(sin(x*.091+z*.027)))+q*.038;
  }
  for(let i=0;i<heights.count;i++)heights.setY(i,height(heights.getX(i),heights.getZ(i)));
  terrain.computeVertexNormals();
  const floor=new T.Mesh(terrain,groundMaterial);floor.receiveShadow=true;scene.add(floor);
  function bank(seed,far){
    const batch=solids(T);
    const random=dice(seed);
    for(let i=0;i<162;i++){
      const s=i%2?1:-1;
      const x=s*(far?33+random()*85:4.3+random()*18),z=random()*342-171;
      const size=.058+random()**3*(far?2.85:.538),y=height(x,z);
      batch.oval(i%2?0x948076:0x718185,x,y-.05,z,size*1.22,size*(.36+random()*.36),size*.91,6,4,.277);
    }
    const m=batch.mesh();m.castShadow=false;scene.add(m);return m;
  }
  bank(351,true);const pebbles=bank(3198,false);
  function trees(dry){
    // Keep the distant groves in short bands along the road so a close
    // tracking shot only submits bands within the camera frustum.
    const batches=new Map(),group=new T.Group();
    scene.add(group);
    // Compact the opaque crown at each branch tip. Individual leaf sprays
    // form a porous rim and cast broken silhouettes on the grass.
    for(let i=0;i<(dry?22:98);i++){
      const side=i%3===0?1:-1,z=-92+rand()*211;
      const key=(side>0?20:0)+Math.floor(z/31);
      if(!batches.has(key))batches.set(key,solids(T));
      const b=batches.get(key);
      const edge=z<22&&z>-46||z>54&&z<75?21:7;
      const x=side*(edge+(side===1?27:0)+rand()**1.6*36);
      const h=dry?1.2+rand()*2.9:2.75+3.84*rand(),r=h*.014,y=height(x,z);
      const crown=rand()>.22&&i%2?0x388364:i%4?0x94b63c:0xe49822;
      const lean=(rand()-.5)*h*.27;
      b.pole(0x674a37,[x,y-.24,z],[x+lean,y+.771*h,z],r,5);
      const count=dry?3:6;
      for(let j=0;j<count;j++){
        const a=j*2.4,w=(1-j/count),u=x+lean+cos(a)*w*h*.187,v=z+sin(a)*w*h*.197;
        const p=y+h*(.474+.473*j/count);
        b.pole(0x78523b,[x+lean*.63,y+.294*h,z],[u,p,v],r*.52,4);
        const color=new T.Color(crown).multiplyScalar(.618+.39*rand()+.73*j/count);
        b.oval(color,u,p,v,h*.121,h*.162,h*.124,7,5,.237);
        for(let k=0;k<29;k++){
          const phi=k*2.4,tt=rand()*2-1,rho=sqrt(1-tt*tt);
          const X=u+cos(phi)*h*rho*.135,Y=p+h*.196*tt,Z=v+sin(phi)*h*rho*.153;
          const R=h*(.011+rand()*.031);
          const c=color.clone().multiplyScalar(.98+.47*tt+.366*rand());
          b.face(c,[X-R,Y,Z],[X,Y+R*.883,Z-R],[X+R,Y+.34*R,Z],[X,Y-R*.714,Z+.82*R]);
          b.face(c,[X,Y-R,Z-R],[X-R,Y+.316*R,Z],[X+R,Y-.613*R,Z+.667*R]);
        }
      }
    }
    const foliage=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
    foliage.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,uniforms);
      sh.vertexShader='uniform float clock;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed.x+=.019*position.y*sin(clock*2.1+position.z*.738+position.y*.27);
      `);
    };
    for(const b of batches.values()){
      const m=b.mesh(foliage);m.castShadow=m.receiveShadow=false;
      group.add(m);
    }
    return group;
  }
  const orchard=trees(false),scrub=trees(true);
  const meadows=Array.from({length:10},()=>solids(T)),swatches=[0xc5c936,0xfcc44c,0x82a742,0x86c958,0xc5cd61];
  for(let i=0;i<6838;i++){
    const z=rand()*263-127,x=(i%2?1:-1)*(2.921+rand()**2*16.35);
    const meadow=meadows[Math.floor((z+127)/26.31)];
    const h=.091+rand()**2*.293;
    for(let j=0;j<6;j++){
      const a=rand()*2*PI,r=.07+rand()*.217;
      const u=x+r*cos(a),v=z+r*sin(a),f=rand()*.018+.013;
      meadow.face(swatches[(i+j)%5],[u-f,0,v-f*.719],[u+f,0,v+f*.719],[u+.114*cos(a),h*(.35+.83*rand()),v+.274*sin(a)]);
    }
    if(i%3===0){
      const c=i%5===0?0xf04427:0xffefac;
      meadow.face(c,[x-.049,h*.713,z],[x,h*.821,z-.058],[x+.049,h*.782,z],[x,h*.657,z+.063]);
    }
  }
  const greens=new T.Group(),grassMaterial=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  for(const batch of meadows){
    const mesh=batch.mesh(grassMaterial);
    mesh.castShadow=mesh.receiveShadow=false;greens.add(mesh);
  }
  grassMaterial.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,uniforms);
    sh.vertexShader='uniform float clock,flow;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=position.y*(sin(clock*3.+position.z+position.x*.294)*.38+.24);
      transformed.z+=position.y*.248*sin(position.x+clock*2.);
      if(flow>.5&&position.x>7.)transformed.y-=2.;
    `);
  };
  scene.add(greens);
  const eye=V(),lightVec=V();
  const hues=[
    [0xffffff,0xffe5b9,0xcdeaff,0xc49c9d,0xb6dcf3,2.15,1.439],
    [0xf8c6ad,0xffbb58,0xffd9d5,0xaa6963,0xffb279,2.2,1.07],
    [0x67718c,0xb5cbff,0x869de5,0x644a8d,0x4756a3,.81,.669],
    [0xffd5b1,0xffcb79,0xffe3ed,0xbd8488,0xf8c3aa,1.92,1.16]
  ];
  function draw(t,look,target){
    const index=look.sky??0,pal=hues[index];
    time.value=t;
    snow.value=look.snow?1:0;sand.value=look.sand?1:0;paved.value=look.stone||0;water.value=look.river?1:0;
    orchard.visible=!(look.snow||look.sand||look.bare||look.open);
    greens.visible=!look.snow&&!look.sand&&!look.bare&&!look.stone;
    scrub.visible=!!look.sand;pebbles.visible=!look.river&&!look.stone&&!look.open;
    grassMaterial.color.set(pal[0]);
    sky.material.uniforms.map.value=textures[index];
    sky.material.uniforms.step.value=.024*sin(.216*t)+.033*cos(.119*t)+camera.getWorldDirection(eye).x*.058;
    sky.material.uniforms.eye.value=Math.asin(camera.getWorldDirection(eye).y);
    sky.material.uniforms.width.value=Math.tan(camera.fov*PI/360);
    scene.fog.color.set(pal[4]);scene.fog.density=look.snow?.042:index===2?.027:.01537;
    hemi.color.set(pal[2]);hemi.groundColor.set(pal[3]);hemi.intensity=pal[6];
    fill.target.position.copy(target);
    fill.position.copy(camera.position);
    fill.position.y+=3.42;fill.position.x+=2.512;
    fill.intensity=index===2?.29:look.set==='hall'?1.18:.56;
    fill.color.set(index===2?0x8caffe:0xfff2d9);
    sun.color.set(pal[1]);sun.intensity=pal[5];
    lightVec.set(-.85,index===0?1.18:.52,-.486).normalize().multiplyScalar(31);
    sun.target.position.copy(target);sun.position.copy(target).add(lightVec);
  }
  return {draw,dispose(){renderer.shadowMap.enabled=originalShadow;sun.shadow.dispose();textures.forEach(tex=>tex.dispose());noise.dispose()}};
}
