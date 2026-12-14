// A separate depth pass lets the cinematographer focus the same optical
// setup on a hand, the open notebook, or the hull entering the lagoon.
const grade=`
  varying vec2 uv0;
  uniform sampler2D colorTexture,depthMap;
  uniform vec2 pixel;
  uniform float focus,dof,clock,scope,night,exposure,taps;
  float depth(vec2 p){
    const float n=.034,f=208.;
    return n*f/(f-texture2D(depthMap,p).r*(f-n));
  }
  float hash(vec2 p){
    vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yxz+33.33);
    return fract((q.x+q.y)*q.z);
  }
  void main(){
    vec2 mid=(uv0-.5)*vec2(pixel.y/pixel.x,1.);
    float radial=dot(mid,mid);
    vec2 uv=(uv0-.5)*(1.+.083*radial*scope)+.5;
    float z=depth(uv);
    float radius=min(10.,abs(1.-focus/z)*dof)*(.00084+pixel.y*.314);
    vec2 stretch=vec2(pixel.x/pixel.y,1.);
    vec3 original=texture2D(colorTexture,uv).rgb;
    vec3 blurred=original*.68,highlights=vec3(0.);
    float total=.68;
    float angle=hash(gl_FragCoord.xy)*.64;
    for(int i=0;i<12;i++){
      if(float(i)>=taps)break;
      float t=float(i),a=t*2.399963+angle;
      vec2 dir=stretch*vec2(cos(a),sin(a))*sqrt((t+.48)/taps);
      vec2 p=uv+dir*radius;
      float sampleZ=depth(p);
      float cover=mix(.08,1.,smoothstep(-.093,.0,sampleZ/z-1.));
      vec3 s=texture2D(colorTexture,p).rgb;
      float weight=cover*(.954+.163*min(3.,max(max(s.r,s.g),s.b)));
      blurred+=s*weight;total+=weight;
      vec3 h=texture2D(colorTexture,uv+dir*.0143).rgb;
      highlights+=max(vec3(.0),h-.79)*.018;
    }
    vec3 c=(blurred/total+highlights*(12./taps))*exposure;
    float l=dot(c,vec3(.265,.657,.078));
    c*=mix(vec3(.81,.931,1.098),vec3(1.091,1.006,.931),smoothstep(.0,.642,l));
    c*=mix(vec3(1.),vec3(.866,.966,1.068),night);
    c*=1.-.46*radial;
    c=(c*(2.052*c+.086))/(c*(2.126*c+.619)+.153);
    c+=vec3(.0027,.0041,.0062);
    float stop=length(mid);
    float edge=smoothstep(.421,.482,stop);
    c=mix(c,c*(1.-edge)+vec3(.146,.066,.017)*exp(-abs(stop-.469)*176.),scope);
    c+=.0068*(hash(gl_FragCoord.xy+floor(clock*24.))-.5);
    gl_FragColor=vec4(max(vec3(0.),c),1.);
    #include <colorspace_fragment>
  }`;
export function cinema(A,renderer,scene,camera){
  const {T,V,shader,mesh}=A;
  const size=new T.Vector2(),pixel=new T.Vector2();
  const high=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float');
  const target=new T.WebGLRenderTarget(2,2,{
    type:high?T.HalfFloatType:T.UnsignedByteType,
    samples:renderer.capabilities.isWebGL2?Math.min(2,renderer.capabilities.maxSamples):0,
    depthTexture:new T.DepthTexture(2,2)
  });
  const display=new T.Scene(),flatEye=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const values={
    colorTexture:{value:target.texture},depthMap:{value:target.depthTexture},pixel:{value:pixel},
    taps:{value:12},focus:{value:1},dof:{value:1},scope:{value:0},clock:{value:0},night:{value:0},exposure:{value:1}
  };
  mesh(display,new T.PlaneGeometry(2,2),shader({uniforms:values,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:grade}));
  const sun=new T.DirectionalLight(0xffd797,2.631),rim=new T.DirectionalLight(0x74bfff,2.86);
  const lantern=new T.PointLight(0xff9b42,3.1,4.21,1.865);
  const bounce=new T.HemisphereLight(0xadc5e2,0x94562d,.713);
  const fill=new T.DirectionalLight(0xffc093,.73);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-2.7,right:2.7,top:2.34,bottom:-2.34,near:.1,far:18});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00026;sun.shadow.normalBias=.013;
  sun.target.position.set(0,1.03,0);rim.target.position.set(0,1.16,0);
  fill.position.set(-.4,1.62,2);
  scene.add(sun,sun.target,rim,rim.target,lantern,bounce,fill);
  scene.environment=A.reflection;scene.fog=new T.FogExp2(0x745541,.111);
  const sparks=new T.BufferGeometry(),points=[];
  let seed=421;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<1230;i++)points.push(random()*7.5-3.75,random()*3.71,random()*7-3.5);
  sparks.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const dustMaterial=shader({uniforms:{time:values.clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float time;varying float light;
      void main(){
        vec3 p=position;
        p.y+=.21*sin(position.x*7.+time*.82);
        p.z+=.31*sin(time*.286+position.y);
        p.x+=.18*cos(time*.762+position.z*3.);
        vec4 q=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*q;
        gl_PointSize=clamp(4.93/(-q.z),1.,12.);
        light=.407*pow(.5+.5*cos(position.x*7.+time*1.3),3.);
      }`,
    fragmentShader:`varying float light;
      void main(){
        gl_FragColor=vec4(1.,.714,.334,light*exp(-17.*dot(gl_PointCoord-.5,gl_PointCoord-.5)));
      }`
  });
  const flecks=new T.Points(sparks,dustMaterial);scene.add(flecks);
  const rays=A.group(scene);
  const shafts=shader({uniforms:{time:values.clock},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float time;
      void main(){
        float edge=pow(max(0.,sin(v.x*3.14159265)),3.);
        float light=edge*(.182+.069*cos(v.x*45.+.07*time))*.617*v.y;
        gl_FragColor=vec4(.971,.67,.299,light);
      }`
  });
  for(let i=0;i<5;i++){
    const ray=A.panel(rays,shafts,-2.29,2.166,-4.641+i*1.912,2.05,9.22);
    ray.rotation.z=.94;ray.castShadow=false;
  }
  const targetPoint=V();
  function aim(position,look,angle,stop=4.6,roll=0,focusPosition){
    camera.position.set(...position);targetPoint.set(...look);camera.lookAt(targetPoint);
    camera.rotateZ(roll);camera.fov=angle;camera.updateProjectionMatrix();
    if(focusPosition)targetPoint.set(...focusPosition);
    values.focus.value=targetPoint.distanceTo(camera.position);
    values.dof.value=stop;
  }
  const samples=target.samples;
  function render(t,light){
    const outside=t>=36&&t<72,night=t>=54&&t<72;
    const study=t>=126&&t<180,court=t>=180&&t<198;
    const scope=t>=50.2&&t<54||t>=69.84&&t<72;
    const dark=night||study||court;
    renderer.getDrawingBufferSize(size);
    if(!size.x||!size.y)return;
    const msaa=light?0:samples;
    if(msaa!==target.samples){
      target.dispose();
      target.samples=msaa;
    }
    values.taps.value=light?4:12;
    target.setSize(size.x,size.y);pixel.set(1/size.x,1/size.y);
    camera.aspect=size.x/size.y;camera.updateProjectionMatrix();
    values.scope.value=+scope;values.clock.value=t;values.night.value=+night;
    values.exposure.value=night?1.08:study?.856:outside?.783:.862;
    flecks.visible=!outside;rays.visible=!outside&&!dark;
    sun.position.set(-4.57,4.11,outside?1.074:2.366);
    sun.color.set(night?0x9ac7fc:study?0xffaf65:0xffdcac);
    sun.intensity=night?1.967:study?1.061:court?1.444:2.667;
    rim.position.set(2.73,3.31,-4.431);
    rim.color.set(court?0xffcd8c:outside&&!night?0xffbf80:0x8ac4ff);
    rim.intensity=night?2.372:outside?3.041:study?1.46:1.841;
    bounce.intensity=dark?.477:.912;fill.intensity=dark?.342:.567;
    lantern.position.set(outside?1.358:.934,outside?1.534:1.314,outside?.592:.15);
    lantern.intensity=(dark?1.916:.792)*(1+.029*Math.sin(t*13)+.024*Math.cos(t*21));
    scene.fog.color.set(outside?(night?0x152445:0xf8ae74):(court?0x352b2c:study?0x352f32:0x967755));
    scene.fog.density=outside?(scope?.008:night?.028:.022):.087;
    const before=renderer.getRenderTarget(),shadow=renderer.shadowMap;
    const enabled=shadow.enabled,type=shadow.type;
    try{
      shadow.enabled=true;shadow.type=T.PCFSoftShadowMap;
      renderer.setRenderTarget(target);renderer.render(scene,camera);
      renderer.setRenderTarget(before);renderer.render(display,flatEye);
    }finally{
      renderer.setRenderTarget(before);
      shadow.enabled=enabled;shadow.type=type;
    }
  }
  return {render,aim,dispose(){sun.dispose();sparks.dispose();target.dispose();display.clear();}};
}
