// The plate is registered to an optical camera, then projected onto a
// depth mesh. All lens positions are evaluated from absolute soundtrack time.
const planes={
  'zhang-qian':[[0,'zhang-qian'],[9,'S1-0'],[18,'S1-1'],[36,'S1-2'],[48,'S1-3'],[54,'S2-0'],[72,'S2-1'],[90,'S2-2'],[108,'S2-3'],[126,'S3-0'],[144,'S3-1'],[162,'S3-2'],[180,'S3-3'],[198]],
  galileo:[[0,'G1-0'],[18,'G1-1'],[36,'G1-2'],[54,'galileo'],[64,'G1-3'],[72,'space'],[126,'G2-0'],[138,'space'],[144,'space'],[162,'G2-1'],[180,'G2-2'],[198,'G2-3'],[208,'space'],[216]]
};
const asset=(key,ext)=>new URL(key+'.'+ext,import.meta.url).href;
const width=192,height=108;
const unit=x=>Math.max(0,Math.min(1,x));
async function buildSet(T,key){
  const [texture,buffer]=await Promise.all([
    new T.TextureLoader().loadAsync(asset(key,'webp')),
    fetch(asset(key,'bin')).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
  ]);
  const d=new Uint8Array(buffer);
  if(d.length!==width*height)throw Error('Invalid depth for '+key);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const vertices=new T.PlaneGeometry(1,1,width-1,height-1);
  const p=vertices.attributes.position;
  const depth=new Float32Array(d.length);
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const idx=j*width+i;
    let sum=0,weight=0;
    for(let y=Math.max(0,j-2);y<=Math.min(height-1,j+2);y++){
      for(let x=Math.max(0,i-2);x<=Math.min(width-1,i+2);x++){
        const w=(3-Math.abs(j-y))*(3-Math.abs(i-x));
        sum+=w*d[y*width+x];weight+=w;
      }
    }
    const z=depth[idx]=18/(1+2*sum/weight/255);
    p.setXYZ(idx,(i/(width-1)-.5)*z*16/9,(.5-j/(height-1))*z,-z);
  }
  vertices.computeBoundingSphere();
  const material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false});
  const mesh=new T.Mesh(vertices,material);
  return {mesh,material,depth,dispose(){texture.dispose();material.dispose();vertices.dispose()}};
}

// Float suspended motes in the shafts of light inside the university and
// instrument workshop. The same camera photographs foreground and background.
function lamplight(T){
  const count=670,points=new T.BufferGeometry();
  const values=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    const f=x=>x-Math.floor(x);
    values.set([f(i*.618033)*18-9,f(i*.317023)*10-5,-2-f(i*.790134)*10],i*3);
  }
  points.setAttribute('position',new T.BufferAttribute(values,3));
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{clock:{value:0},resolution:{value:720},amount:{value:1}},
    vertexShader:`
      uniform float clock,resolution; varying float a;
      void main(){
        vec3 p=position;
        float q=position.z*18.+position.y*3.;
        p.xy+=vec2(sin(clock*.43+q)*.26,sin(clock*.6+q)*.2+cos(q*.8+clock*.21)*.49);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        float blur=abs(1./max(1.,-eye.z)-.15);
        gl_PointSize=max(1.5,resolution*(.002+blur*.04));
        a=(.2+.8*pow(abs(sin(q*7.+clock*.72)),4.))/(1.+blur*15.);
      }`,
    fragmentShader:`
      varying float a; uniform float amount;
      void main(){
        float dist=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(1.,.81,.5,amount*a*(1.-smoothstep(.22,1.,dist)));
      }`
  });
  const object=new T.Points(points,material);object.frustumCulled=false;
  return {object,draw(t,h){material.uniforms.clock.value=t;material.uniforms.resolution.value=h;
    material.uniforms.amount.value=(t>=36&&t<72)?.16:.67;},
    dispose(){material.dispose();points.dispose()}};
}

export async function createStage(canvas,id,onReady){
  const T=window.THREE,anime=id==='zhang-qian';
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(2*Math.atan(.5)*180/Math.PI,16/9,.1,50);
  const shots=planes[id],cache=new Map();
  const extra=anime?(await import('./silk.js')).createSilk(T,renderer):lamplight(T);
  if(!anime)scene.add(extra.object);
  let space,orbital,active,lastKey,lastDraw,stopped=false;
  function load(key){
    if(!key)return;
    if(key==='space'){
      orbital ||= import('./galileo.js').then(module=>{
        if(stopped)return;
        space=module.createSpace(T,renderer);
        return space.ready;
      });
      return orbital;
    }
    if(!cache.has(key))cache.set(key,buildSet(T,key));
    return cache.get(key);
  }
  function release(keep){
    for(const [key,promise] of cache){
      if(!keep.includes(key)){
        cache.delete(key);
        promise.then(set=>set.dispose()).catch(()=>{});
      }
    }
  }
  function frame(t){
    const i=shots.findIndex((_,j)=>!shots[j+1]||shots[j+1][0]>t);
    return Math.min(i,shots.length-2);
  }
  async function prepare(t){
    const i=frame(t),key=shots[i][1];
    lastKey=key;
    let next;
    try{next=await load(key);}catch(e){cache.delete(key);throw e;}
    if(stopped||lastKey!==key)return;
    if(active)scene.remove(active.mesh);
    active=key==='space'?null:next;
    if(active)scene.add(active.mesh);
    const following=shots[i+1][1];
    release([key,following,shots[i-1]?.[1]]);
    if(following&&following!==key)load(following).catch(()=>cache.delete(following));
    lastDraw=key;
    onReady?.();
  }
  let previousAt,previousKey,slow=0,fast=0;
  const budgets={space:1,plate:1};
  function size(t,key,live){
    // A 24fps cut has 41.7 ms to complete. Scale only the busy pass and
    // retain a full-resolution cover. Never sample pauses or seeks.
    const tier=key==='space'?'space':'plate';
    const delta=t-previousAt;
    if(live&&previousKey===key&&delta>0&&delta<2){
      slow=delta>.052?slow+1:0;
      fast=delta<.028?fast+1:0;
      if(slow>=4){
        budgets[tier]=Math.max(.42,budgets[tier]*.71);slow=0;
      }else if(fast>=90){
        budgets[tier]=Math.min(1,budgets[tier]*1.15);fast=0;
      }
    }else slow=fast=0;
    previousAt=t;previousKey=key;
    const width=Math.max(canvas.clientWidth,canvas.clientHeight*16/9)*Math.min(2,devicePixelRatio);
    const target=Math.min(1920,width);
    const w=Math.max(2,Math.round(Math.min(target,Math.max(640,target*(live?budgets[tier]:1)))));
    const h=Math.round(w*9/16);
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
  }
  const corner=new T.Vector3();
  function project(x,y){
    const z=active.depth[Math.round(unit(y)*(height-1))*width+Math.round(unit(x)*(width-1))];
    corner.set((x-.5)*z*16/9,(.5-y)*z,-z).project(camera);
    return {x:(corner.x+1)/2,y:(1-corner.y)/2};
  }
  function draw(t,live=false){
    const i=frame(t),[start,key]=shots[i],end=shots[i+1][0];
    if(stopped||lastDraw!==key)return false;
    size(t,key,live);
    if(key==='space'){
      // The brief insert at the end of the notebook sequence looks out again
      // across the Jovian system, before cutting to the phases of Venus.
      space.draw(t>=138&&t<144?116.6+(t-138)*1.48:t);
      return true;
    }
    const p=unit((t-start)/(end-start)),s=(p-.5)*2;
    const arc=s*(1.15-.15*s*s),sign=i%2?1:-1;
    const longLens=key==='zhang-qian'||key==='S1-3';
    camera.position.set(sign*arc*(longLens?.13:.28),.102*Math.sin(s*1.2+i*1.65),.25+sign*arc*.36);
    camera.zoom=longLens?1.105:1.132;
    camera.lookAt(-sign*.23*s,.12*s*(i%3-1),-11);
    camera.updateProjectionMatrix();
    const candle=['S1-2','S2-3','G1-1','G2-0','G2-1','G2-2'].includes(key);
    const k=candle?(.972+.023*Math.sin(t*4.7)+.012*Math.sin(t*9.2)) : 1;
    active.material.color.setRGB(k,k*k,k*k*k);
    if(!anime)extra.draw(t,canvas.height);
    renderer.render(scene,camera);
    if(anime){renderer.clearDepth();extra.draw(t,project);}
    return true;
  }
  return {prepare,draw,dispose(){stopped=true;release([]);space?.dispose();extra.dispose();renderer.dispose()}};
}
