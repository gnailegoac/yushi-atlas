import {seed,sin,cos,mix,sat,PI,tau} from './atelier.js';

export function environment(M,parent){
  const {T,common,U,end}=M;
  const reflection=new T.WebGLRenderTarget(320,180);
  U.image={value:reflection.texture};
  U.reflectivity={value:.79};
  U.riverLens={value:new T.Matrix4()};
  // Cloud optical density in a moving horizontal layer. Foreground geometry
  // draws first so the horizon fragment program runs only in visible sky.
  const sky=new T.Mesh(new T.SphereGeometry(411,24,12),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:U,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:common+`
      varying vec3 ray;
      uniform sampler2D skyline;
      uniform float trim;
      void main(){
        vec3 r=normalize(ray);
        float y=max(.001,r.y);
        vec2 uv=vec2(trim+(trim>.6?.23:.405)*atan(r.x,-r.z),.027+.92*asin(r.y));
        vec3 color=texture2D(skyline,uv).rgb;
        float d=length(r-sun);
        color+=light*(.33*exp(-12.*d)+.071*exp(-3.3*d))*power;
        color+=glow*vec3(.39,.067,.009)*exp(-8.*y);
        color=mix(haze*.86,color,smoothstep(-.029,.017,r.y));
        gl_FragColor=film(color,1.);`+end
  }));
  sky.frustumCulled=false;sky.renderOrder=6;parent.add(sky);
  const sea=new T.PlaneGeometry(540,392,96,56);
  sea.rotateX(-PI/2);
  const water=new T.Mesh(sea,new T.ShaderMaterial({
    uniforms:U,vertexShader:common+`
    varying vec3 world;
    uniform mat4 riverLens;
    varying vec4 reflected;
    void main(){
      vec3 p=position;
      p.y=sin(p.x*1.82+p.z*.63-time*2.1)*.025+cos(p.z*3.+p.x*.22+time*2.4)*.029;
      world=(modelMatrix*vec4(p,1.)).xyz;
      reflected=riverLens*vec4(world.x,0.,world.z,1.);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader:common+`
    varying vec3 world;
    varying vec4 reflected;
    uniform sampler2D image;
    uniform float reflectivity;
    void main(){
      vec2 p=world.xz;
      vec2 a=texture2D(dust,p*vec2(.009,.016)-vec2(.006,.003)*time).rg-.5;
      vec2 b=texture2D(dust,p*vec2(.022,.047)+a*.009+time*vec2(.008,-.002)).ba-.5;
      vec2 c=texture2D(dust,p*vec2(.073,.114)-time*.011+.007*b).gr-.5;
      vec2 slope=.215*a+.131*b+.081*c;
      slope+=.044*cos(p.xy*vec2(1.82,3.)+p.yx*vec2(.63,.22)+time*vec2(-2.1,2.4));
      vec3 normal=normalize(vec3(slope.x,1.,slope.y)),eye=normalize(cameraPosition-world);
      vec3 bounce=reflect(-eye,normal);
      float face=sat(dot(normal,eye));
      float fresnel=.105+.8*pow(1.-face,3.1);
      vec3 base=vec3(.055,.175,.213)*(.75+a.x*.29+.26*b.y)*power+haze*.065;
      vec3 reflection=mix(haze*.82,zenith,smoothstep(.0,.53,bounce.y));
      reflection*=.57+.42*smoothstep(-.02,.21,bounce.y);
      if(reflectivity>0.){
        vec2 sampleAt=reflected.xy/reflected.w*.5+.5+slope*vec2(.2,.55);
        vec3 mirror=sqrt(texture2D(image,clamp(sampleAt,vec2(.0),vec2(1.))).rgb);
        reflection=mix(reflection,.83*mirror,reflectivity);
      }
      vec3 rgb=mix(base,reflection,fresnel);
      float shine=sat(dot(sun,bounce));
      rgb+=light*power*(.33*pow(shine,27.)+.76*pow(shine,197.)+1.4*pow(shine,783.));
      if(glow>.002){
        float dx=(p.x+(p.y+25.)*bounce.x/max(.14,-bounce.z))+slope.y*5.;
        float fx=abs(fract((dx+5.)/17.)-.5);
        float flame=(1.-smoothstep(.055,.47,fx))*smoothstep(-.04,.38,bounce.y);
        rgb+=vec3(.94,.39,.05)*flame*glow*(.69+1.31*b.x+.77*a.y);
      }
      gl_FragColor=film(air(world,rgb),1.);`+end
  }));
  parent.add(water);
  const virtual=new T.PerspectiveCamera();
  const flip=new T.Matrix4().makeScale(1,-1,1);
  virtual.matrixAutoUpdate=false;
  return {water,reflection,reflect(renderer,camera,light){
    U.reflectivity.value=light?0:.79;
    if(light)return;
    camera.updateMatrixWorld();
    virtual.matrix.multiplyMatrices(flip,camera.matrixWorld).multiply(flip);
    virtual.updateMatrixWorld(true);
    virtual.projectionMatrix.copy(camera.projectionMatrix);
    U.riverLens.value.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse);
    const target=renderer.getRenderTarget();
    water.visible=false;
    try{renderer.setRenderTarget(reflection);renderer.render(parent,virtual);}
    finally{renderer.setRenderTarget(target);water.visible=true;}
  }};
}

export function downpour(M,parent){
  const {T,U,common,end}=M,rand=seed(1309);
  const p=[];
  for(let i=0;i<3100;i++){
    const x=rand()*42-21,y=rand()*14,z=rand()*42-21;
    p.push(x,y,z,x,y+.39+rand()*.47,z);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const ob=new T.LineSegments(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:U,
    vertexShader:common+`
      varying float alpha;
      void main(){
        vec3 p=position;
        p.y=mod(p.y-time*9.84,14.)-1.;
        p.z+=cameraPosition.z-8.;
        p.x=mod(p.x+time*2.73-cameraPosition.x,42.)-21.+cameraPosition.x-.27*p.y;
        alpha=.185*(1.-smoothstep(11.,12.9,p.y))*smoothstep(.0,.5,p.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:common+`
      varying float alpha;
      void main(){gl_FragColor=film(vec3(.69,.79,.89),alpha);`+end
  }));
  ob.frustumCulled=false;parent.add(ob);return ob;
}

// Local-space buoyant plumes. The flame mesh bends along the velocity field;
// the emitted soot, cinders and spark streaks each have a separate lifetime.
export function inferno(M,parent,number){
  const {T,U,common,end}=M,rand=seed(13897+number);
  const group=new T.Group();parent.add(group);
  const strength={value:0};
  const uniforms={...U,strength};
  const g=new T.InstancedBufferGeometry(),v=[],tri=[],motif=[];
  for(let i=0;i<=7;i++){
    v.push(-1,i/7,0,1,i/7,0);let k=i*2;
    if(i)tri.push(k-2,k-1,k,k-1,k+1,k);
  }
  for(let i=0;i<59;i++)motif.push((i+rand())/59,rand(),rand(),rand());
  g.setIndex(tri);g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('source',new T.InstancedBufferAttribute(new Float32Array(motif),4));
  g.instanceCount=59;
  const flame=new T.Mesh(g,new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,uniforms,
    vertexShader:common+`
      uniform float strength;
      attribute vec4 source;
      varying vec3 q;
      void main(){
        float h=position.y,cycle=source.w*24.+time*(4.91+1.6*source.z);
        float lift=strength*h*(1.94+3.41*source.z)*(.95+.12*sin(cycle)+.13*cos(1.87*cycle));
        float x=(source.x-.5)*10.3+.24*sin(cycle+4.*h)+lift*(.54+.26*sin(cycle*.58-3.2*h));
        float z=(source.y-.5)*2.58+.23*sin(cycle-3.33*h);
        vec4 eye=modelViewMatrix*vec4(x,.88+lift,z,1.);
        eye.x+=position.x*(.66+.65*source.w)*(1.-h*.53)*strength;
        gl_Position=projectionMatrix*eye;
        q=vec3(position.xy,source.w);
      }`,
    fragmentShader:common+`
      uniform float strength;
      varying vec3 q;
      void main(){
        vec2 p=vec2(q.x*.021+q.z,q.y*.038-time*.058);
        vec2 flow=texture2D(dust,p*.48).rg;
        p+=.011*flow;
        float n=.55*texture2D(dust,p).r+.28*texture2D(dust,p*2.47).b+.17*texture2D(dust,p*5.93).g;
        float f=1.01-q.y-.76*abs(q.x)+(n-.53)*1.72;
        float alpha=smoothstep(-.08,.43,f)*smoothstep(.0,.18,1.-abs(q.x))*(1.-smoothstep(.66,.99,q.y));
        vec3 c=mix(vec3(.91,.19,.022),vec3(1.,.65,.09),sat(f*1.8));
        c=mix(c,vec3(1.05,1.,.81),smoothstep(.42,.88,f));
        gl_FragColor=film(c,alpha*strength*.86);`+end
  }));
  flame.renderOrder=3;flame.frustumCulled=false;group.add(flame);
  for(const smoke of [true,false]){
    const p=[];
    for(let i=0;i<(smoke?19:426);i++)p.push(rand(),rand(),rand());
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    const particles=new T.Points(g,new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms,
      defines:smoke?{SMOKE:1}:{},blending:smoke?T.NormalBlending:T.AdditiveBlending,
      vertexShader:common+`
        uniform float strength;
        varying float age,offset;
        void main(){
          #ifdef SMOKE
            float life=fract(position.x+.113*time);
          #else
            float life=fract(position.x+(.19+.31*position.z)*time);
          #endif
          float lift=life*strength*(9.+8.*position.y);
          float phase=life*11.+position.y*23.;
          vec3 p=vec3((position.z-.5)*9.8+lift*(.31+.43*life)+.55*sin(phase),1.64+lift,
               (position.y-.5)*2.63+.61*sin(phase*.72));
          vec4 eye=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*eye;
          float dist=max(1.,-eye.z);
          #ifdef SMOKE
            gl_PointSize=clamp((1980.+4730.*life)*strength/dist,2.,306.);
          #else
            gl_PointSize=clamp(54./dist,1.,6.);
          #endif
          age=life;offset=position.z;
        }`,
      fragmentShader:common+`
        uniform float strength;
        varying float age,offset;
        void main(){
          vec2 p=gl_PointCoord-.5;
          #ifdef SMOKE
            vec2 q=p*.029+vec2(offset,age*.16);
            float n=texture2D(dust,q).r*.67+.33*texture2D(dust,q*3.).g;
            float d=sat(1.-4.27*dot(p,p)+.83*(n-.53));
            vec3 c=mix(vec3(.084,.071,.077),vec3(.233,.207,.202),n);
            c+=vec3(.84,.28,.041)*exp(-age*8.);
            float alpha=.68*d*d*smoothstep(.005,.17,age)*(1.-smoothstep(.53,.99,age));
          #else
            float alpha=sat(1.-4.*dot(p,p))*sin(3.14159*age);
            vec3 c=vec3(1.,.62,.19);
          #endif
          gl_FragColor=film(c,strength*alpha);`+end
    }));
    particles.frustumCulled=false;particles.renderOrder=smoke?4:5;group.add(particles);
  }
  return n=>{group.visible=n>.01;strength.value=n};
}
