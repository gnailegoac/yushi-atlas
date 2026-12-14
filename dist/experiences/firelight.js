// The only fire in the film is on empty, distant craft. Particles live in
// deck space; both the audience and the mirror see the same animated volume.
(() => {
  'use strict';
  const T=THREE;
  const common=`
    uniform float clock, strength;
    uniform vec2 wind;
    float cycle(float p,float w){return fract(p+clock*w);}
  `;
  const turbulence=`
    uniform sampler2D tile;
    // The two advected domains drift at different speeds. Coarser billows
    // distort the fast filaments, so a cell never looks like a static sprite.
    float curls(vec2 p,float phase){
      vec2 q=p+vec2(phase,-phase*.41);
      vec2 flow=texture2D(tile,q*.014).rg-.5;
      vec2 uv=(q+.43*flow)*.027;
      float a=texture2D(tile,uv).b;
      float b=texture2D(tile,uv.yx*1.97+.005*flow).a;
      float c=texture2D(tile,uv*4.07).r;
      return .54*a+.30*b+.16*c;
    }
  `;
  // Each rising column has its own base, height, lean and lifetime. It bends
  // in 3D along the wind, with the thin cross-section facing the viewer.
  function columns(uniforms,random,ash){
    const geometry=new T.InstancedBufferGeometry();
    const rows=ash?1:6,positions=[],indices=[],sources=[];
    for(let j=0;j<=rows;j++){
      positions.push(-1,j/rows,0,1,j/rows,0);
      const i=j*2;
      if(j)indices.push(i-2,i-1,i,i,i-1,i+1);
    }
    geometry.setIndex(indices);
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    const count=ash?35:46;
    for(let i=0;i<count;i++)sources.push(random(),random(),random(),(i+random())/count);
    geometry.instanceCount=count;
    geometry.setAttribute('source',new T.InstancedBufferAttribute(new Float32Array(sources),4));
    const material=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
      defines:ash?{ASH:1}:{},
      vertexShader:common+`
        attribute vec4 source;
        varying vec2 local;
        varying float phase,age;
        void main(){
          float y=position.y;
          local=position.xy;
          phase=source.x*27.;
          float z=(source.w-.5)*16.4;
          float x=(source.z-.5)*3.25;
          float deck=step(3.4,z)*step(z,7.9)*3.04;
          vec3 center=vec3(x,deck,z);
          float width;
          #ifdef ASH
            age=cycle(source.x,.081+.033*source.y);
            center.y+=(1.9+age*19.5)*strength;
            center.xz+=wind*(.6+age*(5.+age*8.))+.78*vec2(sin(phase+age*7.),cos(phase-age*6.));
            width=(2.6+age*5.6)*(.74+.42*source.y)*strength;
            center.y+=(y-.5)*2.*width;
          #else
            float beat=clock*(3.8+source.y)+phase;
            float len=(3.8+4.3*source.y)*(1.+.16*sin(beat)+.10*cos(beat*2.02));
            age=source.y;
            float rise=y*len*strength;
            center.y+=rise-.23;
            center.xz+=rise*(wind*(.31+.14*sin(clock+z*.38))+.13*vec2(sin(beat-y*6.),cos(beat*.93-y*7.)));
            width=(1.18+1.22*source.y)*strength;
          #endif
          vec4 eye=modelViewMatrix*vec4(center,1.);
          eye.x+=width*position.x;
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:common+turbulence+`
        varying vec2 local;
        varying float phase,age;
        void main(){
          vec2 p=local;
          vec3 tint;
          float alpha;
          #ifdef ASH
            p.y=p.y*2.-1.;
            float r=dot(p,p);
            if(r>1.)discard;
            float soot=curls(p*.84+vec2(.02,-.071)*clock,phase);
            float density=1.-smoothstep(.05,.95,r+.7*(.52-soot));
            float light=clamp(1.-age*2.65-.28*p.y,0.,1.);
            float heat=light*light;
            tint=mix(vec3(.008,.012,.023),vec3(.067,.08,.11),soot*soot+.17*r);
            tint+=vec3(.93,.13,.009)*heat*(.64+soot);
            alpha=.72*density*smoothstep(.015,.11,age)*(1.-smoothstep(.49,1.,age))*strength;
          #else
            float h=p.y;
            float speed=.72+age*.41;
            float thermal=curls(vec2(p.x*.88,h*1.38-clock*speed),phase);
            float envelope=1.-smoothstep(.0,1.,h);
            float d=.81*envelope-abs(p.x)*.76+(thermal-.51)*1.45;
            float energy=clamp(.15+.92*d-h*.19+.19*thermal,0.,1.);
            tint=mix(vec3(.62,.018,.002),vec3(1.,.205,.008),smoothstep(.02,.58,energy));
            tint=mix(tint,vec3(1.,.81,.24),smoothstep(.38,.95,energy));
            tint=mix(tint,vec3(1.,.98,.78),smoothstep(.83,1.,energy));
            alpha=smoothstep(-.15,.26,d)*smoothstep(0.,.16,1.-abs(p.x))*
              (1.-smoothstep(.68,1.,h))*smoothstep(.0,.065,h)*strength;
          #endif
          if(alpha<.006)discard;
          gl_FragColor=vec4(tint,alpha);
          #include <colorspace_fragment>
        }`
    });
    const cloud=new T.Mesh(geometry,material);
    cloud.renderOrder=ash?3:2;
    return cloud;
  }

  function flecks(uniforms,random,halo){
    const data=[];
    for(let i=0;i<(halo?7:310);i++)data.push(random(),random(),halo?(i+.5)/7:random());
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(data,3));
    const material=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      defines:halo?{HALO:1}:{},
      vertexShader:common+`
        varying float light;
        void main(){
          float life=cycle(position.x,.17+position.y*.21);
          float q=position.z*15.+life*9.;
          float height=life*(9.+7.*position.y)*strength;
          vec3 p=vec3((position.x-.5)*4.+sin(q),height,(position.z-.5)*15.+cos(q*.7));
          p.xz+=wind*height*.56;
          #ifdef HALO
            p=vec3(.7,2.45*strength,(position.z-.5)*16.);
          #endif
          vec4 view=modelViewMatrix*vec4(p,1.);
          light=strength*(1.-life*life)*(.64+.36*sin(2.*q));
          gl_Position=projectionMatrix*view;
          #ifdef HALO
            gl_PointSize=clamp(9900.*strength/max(1.,-view.z),1.,460.);
            light=.21*strength*(1.+.16*sin(clock*4.+q));
          #else
            gl_PointSize=clamp(99./max(1.,-view.z),1.35,4.2);
          #endif
        }`,
      fragmentShader:`
        varying float light;
        void main(){
          vec2 q=gl_PointCoord-.5;
          #ifdef HALO
            float d=dot(q,q);
            gl_FragColor=vec4(1.,.31,.043,light*max(0.,exp(-19.*d)-.01));
          #else
            gl_FragColor=vec4(1.,.53,.096,light*(1.-smoothstep(.05,.5,length(q*vec2(1.6,.94)))));
          #endif
          #include <colorspace_fragment>
        }`
    });
    const points=new T.Points(geometry,material);
    points.renderOrder=4;
    return points;
  }

  window.makeFirelight=function makeFirelight(seed,noise,lit=true){
    let state=(seed+27)*947;
    const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const group=new T.Group();
    const uniforms={clock:{value:0},strength:{value:0},wind:{value:new T.Vector2()},tile:{value:noise}};
    const glow=new T.PointLight(0xff7725,0,24,1.62);
    const effects=new T.Group();
    effects.add(columns(uniforms,random,false),columns(uniforms,random,true),
      flecks(uniforms,random,false),flecks(uniforms,random,true));
    for(const child of effects.children)child.frustumCulled=false;
    group.add(effects);
    if(lit)group.add(glow);
    group.userData.animate=(t,intensity=1)=>{
      const u=t+seed*1.723;
      const yaw=group.parent?.rotation.y||0,c=Math.cos(yaw),s=Math.sin(yaw);
      uniforms.wind.value.set(.81*c-.56*s,.56*c+.81*s);
      uniforms.clock.value=u;
      const strength=uniforms.strength.value=T.MathUtils.clamp(intensity,0,1);
      effects.visible=strength>.001;
      glow.position.set(.44*Math.sin(u*4.5),2.84+.49*Math.cos(3.5*u),-1.1+1.6*Math.sin(u*1.46));
      glow.intensity=strength*(174+21*Math.sin(u*9.21)+22*Math.cos(u*5.3));
    };
    group.userData.animate(0,0);
    return group;
  };
})();
