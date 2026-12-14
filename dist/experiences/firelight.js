// A distant, unoccupied vessel. Local Y=0 is the deck, not the river.
(() => {
  'use strict';
  const T=THREE;
  const common=`
    uniform float clock, strength;
    uniform vec2 wind;
    float cycle(float p,float w){return fract(p+clock*w);}
  `;

  function plumes(uniforms,random){
    // Irregular swept sections keep each flame volumetric from every angle,
    // including the mirrored camera below the surface.
    const vertices=[], locations=[], profiles=[], indices=[];
    const slices=5, segments=8;
    for(let k=0;k<99;k++){
      const z=(random()-.5)*16.5;
      const x=(random()-.5)*(Math.abs(z)>7?2.4:3.75);
      const bottom=z>3.64 && z<7.97 ? 2.74 : -.02;
      const height=(1.25+random()*5.43)*(bottom>1?.82:1)*(1-.18*Math.abs(z)/8);
      const width=.34+height*.142*random();
      const angle=random()*Math.PI*2,temporal=random()*6.28;
      const start=vertices.length/3;
      for(let j=0;j<=segments;j++){
        const v=j/segments;
        for(let i=0;i<slices;i++){
          const a=angle+i*Math.PI*2/slices;
          vertices.push(Math.cos(a),v,Math.sin(a));
          locations.push(x,bottom,z);
          profiles.push(height,width,temporal);
          if(!j)continue;
          const n=start+j*slices+i, m=start+j*slices+(i+1)%slices;
          indices.push(n-slices,n,m-slices,m-slices,n,m);
        }
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setIndex(indices);
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('origin',new T.Float32BufferAttribute(locations,3));
    geometry.setAttribute('profile',new T.Float32BufferAttribute(profiles,3));
    const material=new T.ShaderMaterial({
      uniforms,side:T.DoubleSide,
      vertexShader: common+`
        attribute vec3 origin,profile;
        varying float heat;
        void main(){
          float v=position.y;
          float phase=profile.z;
          float f=clock*(5.5+2.*sin(phase))+phase-v*9.;
          float envelope=.92+.11*sin(f)+.14*cos(6.2*clock+phase);
          float radius=profile.y*(1.01-v)*(.96+.39*sin(f+position.z))*strength;
          vec3 p=vec3(position.x*radius,v*profile.x*envelope*strength,position.z*radius);
          p.xz+=p.y*(wind*(.27+.18*sin(.91*clock+origin.z*.69))+.114*vec2(sin(f),cos(f*.85)));
          heat=clamp(1.-v*1.03+.19*sin(f+position.x)+.13*cos(phase)-.096*abs(origin.x),0.,1.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(origin+p,1.);
        }`,
      fragmentShader:`
        varying float heat;
        void main(){
          vec3 c=mix(vec3(.84,.04,.004),vec3(1.,.26,.011),smoothstep(.0,.54,heat));
          c=mix(c,vec3(1.,.93,.42),smoothstep(.32,1.,heat));
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`
    });
    return new T.Mesh(geometry,material);
  }

  function smoke(uniforms,random){
    const geometry=new T.InstancedBufferGeometry();
    const sphere=new T.IcosahedronGeometry(1,1);
    geometry.setAttribute('position',sphere.attributes.position);
    sphere.dispose();
    const puffs=[];
    for(let i=0;i<61;i++)puffs.push(random(),random(),random(),random());
    // Diffuse light in the drifting haze above the planks.
    for(let i=0;i<7;i++)puffs.push(-1,random(),random(),(i+.5)/7);
    geometry.instanceCount=puffs.length/4;
    geometry.setAttribute('puff',new T.InstancedBufferAttribute(new Float32Array(puffs),4));
    const material=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,
      vertexShader:common+`
        attribute vec4 puff;
        varying float life,front,glow;
        void main(){
          life=cycle(puff.x,.103+.037*puff.y);
          float t=life*5.8+puff.x*12.;
          float size=(1.15+life*3.9)*(.8+.46*puff.y)*strength;
          vec3 center=vec3((puff.z-.5)*3.4+sin(t),
            (2.2+life*17.)*strength,(puff.w-.5)*14.+sin(t*1.74));
          center.xz+=wind*life*(2.8+life*6.);
          if(puff.x<0.){
            center=vec3(.53,2.8*strength,(puff.w-.5)*16.);
            size=(4.3+.48*sin(3.2*clock+puff.y*5.))*strength;
            life=-1.;
          }
          float r=size*(1.+.098*sin(dot(position,vec3(7.2,4.4,6.7))+t));
          vec3 p=center+position*vec3(1.3,1.,1.)*r;
          vec4 eye=modelViewMatrix*vec4(p,1.);
          front=max(0.,dot(normalize(normalMatrix*position),normalize(-eye.xyz)));
          glow=clamp(1.-(p.y-1.7)/7.8,0.,1.);
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:`
        varying float life,front,glow;
        void main(){
          float density=.73*front*front*smoothstep(.04,.22,life)*(1.-smoothstep(.48,1.,life));
          vec3 c=mix(vec3(.039,.033,.049),vec3(.01,.009,.015),front);
          c+=vec3(.76,.107,.013)*glow*glow;
          if(life<0.){
            density=.22*front*front*front;
            c=vec3(1.,.21,.014);
          }
          gl_FragColor=vec4(c,density);
          #include <colorspace_fragment>
        }`
    });
    return new T.Mesh(geometry,material);
  }

  function sparks(uniforms,random){
    const data=[];
    for(let i=0;i<226;i++)data.push(random(),random(),random());
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(data,3));
    const material=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:common+`
        varying float light;
        void main(){
          float life=cycle(position.x,.23+position.y*.26);
          float q=position.z*15.+life*9.;
          float height=life*(7.+5.*position.y)*strength;
          vec3 p=vec3((position.x-.5)*4.+sin(q),height,(position.z-.5)*14.+cos(q*.7));
          p.xz+=wind*height*.38;
          vec4 view=modelViewMatrix*vec4(p,1.);
          light=strength*(1.-life*life)*(.6+.4*sin(2.*q));
          gl_Position=projectionMatrix*view;
          gl_PointSize=clamp(90./max(1.,-view.z),1.5,4.);
        }`,
      fragmentShader:`
        varying float light;
        void main(){
          gl_FragColor=vec4(1.,.38,.061,light*(1.-smoothstep(.13,.5,length(gl_PointCoord-.5))));
          #include <colorspace_fragment>
        }`
    });
    return new T.Points(geometry,material);
  }

  window.makeFirelight=function makeFirelight(seed=0){
    let state=(seed+27)*947;
    function random(){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return state/4294967296;
    }
    const group=new T.Group();
    const uniforms={clock:{value:0},strength:{value:0},wind:{value:new T.Vector2()}};
    const glow=new T.PointLight(0xff601b,0,19,1.58);
    const effects=new T.Group();
    effects.add(plumes(uniforms,random),smoke(uniforms,random),sparks(uniforms,random));
    for(const child of effects.children)child.frustumCulled=false;
    group.add(effects,glow);
    group.userData.animate=(t,intensity=1)=>{
      const u=t+seed*1.723;
      const yaw=group.parent?.rotation.y || 0, c=Math.cos(yaw), s=Math.sin(yaw);
      uniforms.wind.value.set(.81*c-.56*s,.56*c+.81*s);
      uniforms.clock.value=u;
      const strength=uniforms.strength.value=T.MathUtils.clamp(intensity,0,1);
      effects.visible=strength>0;
      glow.position.set(.38*Math.sin(u*4.5),2.45+.37*Math.cos(3.5*u),-1.9);
      glow.intensity=strength*(91+9*Math.sin(u*9.21)+14*Math.cos(u*5.3));
    };
    group.userData.animate(0);
    return group;
  };
})();
