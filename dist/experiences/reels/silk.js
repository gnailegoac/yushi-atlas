// The wind carries the same swallows, seeds and threads across the eleven tableaux.
// Positions are measured in frame heights, with positive Z towards the viewer.
export function createSilk(THREE, renderer) {
  const T = THREE, PI = Math.PI, TAU = 2*PI;
  const {sin,cos,max,min,abs,pow}=Math;
  const {smoothstep,lerp,clamp}=T.MathUtils;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(2*Math.atan(.5)*180/PI,16/9,.1,40);
  const viewport = new T.Vector4(), tick=[], resources=new Set();
  const color=c=>new T.Color(c);
  const frac=x=>x-Math.floor(x);
  const fixed=(x,y)=>({x,y});
  let seed=2449, aspect=16/9, chapter, time, local, project=fixed;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const group=p=>{const o=new T.Group();p.add(o);return o;};
  const timeUniform={value:0}, aspectUniform={value:aspect};
  function place(o,x,y,depth,size=1) {
    o.position.set((x-.5)*aspect*depth,(.5-y)*depth,-depth);
    o.scale.setScalar(size*depth);
  }
  function paint(p,g,m){
    const mesh=new T.Mesh(g,m);
    p.add(mesh);
    resources.add(g);resources.add(m);
    return mesh;
  }
  const basic=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  // Tiny painted faces are batched by moving joint. The local colour also
  // encodes the silhouette ink and the light on the undersides of feathers.
  function shapes(){
    const xyz=[], ink=[];
    function triangle(a,b,c,tint){
      xyz.push(...a,...b,...c);
      const {r,g,b:blue}=tint.isColor?tint:color(tint);
      for(let i=0;i<3;i++)ink.push(r,g,blue);
    }
    function panel(a,b,c,d,tint){
      triangle(a,b,c,tint);triangle(c,d,a,tint);
    }
    function stroke(a,b,w,tint){
      const dx=b[0]-a[0],dy=b[1]-a[1],s=w/Math.max(.0001,Math.hypot(dx,dy));
      const edge=(q,r)=>[q[0]-dy*s*r,q[1]+dx*s*r,q[2]];
      panel(edge(a,1),edge(b,1),edge(b,-1),edge(a,-1),tint);
    }
    function build(p,m=basic){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(ink,3));
      return paint(p,g,m);
    }
    return {triangle,panel,stroke,build,count:()=>xyz.length/3};
  }

  // A swift in profile, with a forked tail, copper throat and swept primaries.
  // The wrists articulate separately so the feathers fold on the upstroke.
  function swift(){
    const body=group(scene), s=shapes(), ink=0x24253a, breast=0xf8d7a8, rim=0xe9ad6e;
    const bands=[[-.23,.008,.018],[-.122,.027,.041],[-.023,.059,.061],[.074,.072,.071],
      [.112,.054,.064],[.156,.043,.044],[.175,.039,.02]];
    const ring=([x,y,r],j)=>[x,y+.69*r*cos(j*PI/6),r*sin(j*PI/6)];
    for(let i=1;i<bands.length;i++){
      for(let j=0;j<12;j++){
        const a=bands[i-1],b=bands[i],shade=cos((j+.5)*PI/6);
        const tint=shade<-.22?(i>4?0xba5434:breast):shade>.86?0x565166:ink;
        s.panel(ring(a,j),ring(a,j+1),ring(b,j+1),ring(b,j),tint);
      }
    }
    for(const side of [-1,1]){
      s.triangle([.167,.061,side*.011],[.226,.045,0],[.155,.029,side*.014],0x402c2b);
      s.triangle([-.09,.042,0],[-.398,.021,side*.114],[-.174,.012,side*.012],ink);
      s.triangle([-.131,.032,side*.013],[-.308,.024,side*.067],[-.207,.015,side*.039],breast);
      s.triangle([.135,.054,side*.057],[.147,.054,side*.055],[.142,.063,side*.055],0xffebbb);
    }
    s.build(body);
    const inner=shapes(), outer=shapes();
    inner.panel([.087,.041,0],[.108,.066,.229],[-.042,.064,.237],[-.126,.031,0],ink);
    inner.triangle([.079,.047,.012],[.111,.071,.234],[.08,.07,.193],rim);
    for(let i=0;i<7;i++){
      const z=i*.031;
      inner.triangle([.013,.047,z],[-.089,.03,z+.023],[-.037,.05,z+.055],0x3d384e);
    }
    for(let i=0;i<8;i++){
      const u=i/8,v=(i+1)/8;
      const tip=t=>[-.222+.087*t-.027*sin(t*PI),.05-.09*t,.345*pow(1-t,.61)];
      const root=t=>[.111-t*.153,0,0];
      const c=tip(v), b=tip(u);
      outer.panel(root(u),b,c,root(v),i%2?0x343349:ink);
      outer.triangle(root(u),[b[0]-.019,b[1],b[2]+.022],c,i%2?0x33314a:0x27283e);
    }
    outer.triangle([.118,.002,0],[-.222,.053,.344],[.089,.003,.013],rim);
    const arm=inner.build(body), hand=outer.build(arm);
    hand.position.set(0,.064,.227);
    const rear=arm.clone();
    rear.scale.z=-1;
    body.add(rear);
    return body;
  }
  const prototype=swift(), flock=[prototype];
  for(let i=1;i<10;i++){
    flock.push(prototype.clone());
  }
  scene.remove(prototype);
  function instances(base,n){
    const batch=new T.InstancedMesh(base.geometry,base.material,n);
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.frustumCulled=false;resources.add(batch);scene.add(batch);
    return batch;
  }
  const bodies=instances(prototype.children[0],10), arms=instances(prototype.children[1],20);
  const hands=instances(prototype.children[1].children[0],20);
  const migrations={
    // departure, seconds aloft, number, start and end height, direction
    0:[-1.36,15.7,8,.21,.04,1],
    1:[4.3,10.8,5,.136,.049,-1],
    3:[1,12.5,6,.18,.293,-1],
    7:[.51,14.6,7,.28,.108,1],
    8:[7.34,10.4,5,.173,.238,1],
    9:[1.51,8.86,4,.24,.123,-1],
    10:[.1,17.74,9,.194,.233,1]
  };
  tick.push(()=>{
    const flight=migrations[chapter];
    let drawn=0;
    for(let i=0;i<flock.length;i++){
      const o=flock[i];
      if(!flight)continue;
      const [begin,duration,count,from,to,dir]=flight;
      const close=i===9 && (chapter===0 || chapter===10);
      if(i>=count&&!close)continue;
      const rank=Math.ceil(i/2), s=i%2?1:-1;
      const u=close?(local-10.25)/5.3:(local-begin)/duration*1.39-.084-rank*.051-.011*sin(34*i);
      if(u<-.12||u>1.12)continue;
      const x=dir===1?u:1-u;
      const d=close?3.08-2.04*sin(PI*u):7.17+rank*.65+s*.63-2.2*sin(PI*u);
      const y=close?.16+.18*sin(u*4.28):lerp(from,to,u)+rank*s*.019+.025*sin(5*u+.27*i)-.017*sin(PI*u);
      place(o,x,y,d,(close?.246:.272)/d);
      const phase=time*(9.6+.31*i)+i*1.653;
      const strokes=.18+.82*smoothstep(sin(1.96*time+.69*i),-.53,.41);
      const beat=strokes*sin(phase);
      o.position.y+=.0027*d*strokes*cos(phase);
      o.rotation.set(.48+.37*sin(u*5+i*.61),close?.66-.27*sin(8.6*u):dir===1?0:PI,
        close?-.21*cos(u*4.28):.065*cos(u*TAU));
      for(let k=1;k<=2;k++){
        o.children[k].rotation.x=(k===1?-1:1)*(.268+.87*beat);
        o.children[k].children[0].rotation.x=.14-strokes*.45*sin(phase-.96);
      }
      o.updateMatrixWorld(true);
      bodies.setMatrixAt(drawn,o.children[0].matrixWorld);
      for(let k=1;k<=2;k++){
        arms.setMatrixAt(drawn*2+k-1,o.children[k].matrixWorld);
        hands.setMatrixAt(drawn*2+k-1,o.children[k].children[0].matrixWorld);
      }
      drawn++;
    }
    bodies.count=drawn;
    arms.count=hands.count=drawn*2;
    for(const batch of [bodies,arms,hands]){
      batch.visible=drawn>0;
      batch.instanceMatrix.needsUpdate=true;
    }
  });

  // Flexible stems and seed heads. Each leaf keeps the same root, and
  // wind strength grows quadratically along the stem, from root to tip.
  function meadow(sign){
    const s=shapes(), attrs=[],attrsFoliage=[];
    for(let j=0;j<81;j++){
      const u=rand(),x=sign*(.5-.295*u);
      const depth=1.52+5.4*rand(), near=1.52/depth;
      const h=(.078+.176*rand())*pow(1.06-u,.62)*(.42+.73*near);
      const lean=-sign*(.13+.59*rand()), z=.29*rand()-.14;
      const w=h*(.012+.043*rand());
      const shade=rand(), stem=color(0x725f43).lerp(color(0xd1b562),shade);
      const foliage=color(0x315d43).lerp(color(0x9cae57),shade);
      const path=(f,r=0,k=0)=>[lean*h*f*f+r,h*f,z*h*f+k];
      const first=attrs.length/4;
      for(let i=0;i<5;i++){
        const a=i/5,b=(i+1)/5;
        const edge=(f,q)=>path(f,w*q*(1-f*f),q>0?-.2*w:0);
        s.panel(edge(a,-1),edge(b,-1),path(b),path(a),stem);
        s.panel(path(a),path(b),edge(b,1),edge(a,1),color(0xffcd67));
      }
      if(j%3===0){
        for(let k=0;k<10;k++){
          const side=k%2?1:-1,f=.76+k*.026,spread=(1.2-f)*side*h;
          const end=path(f+.054,.088*spread);
          s.triangle(path(f),path(f+.04,.021*spread),end,0xffdfa2);
          s.triangle(path(f),end,path(f+.023,.105*spread),0xe7963e);
          s.stroke(end,path(f+.133,.16*spread),.0013*h,0xffedb2);
        }
      }
      if(sign===-1&&j%7===2&&u<.71){
        const petal=h*.106,center=path(1,0,.003);
        const at=(a,r,d)=>[center[0]+cos(a)*r*petal,center[1]+sin(a)*r*petal*.77,
          center[2]+petal*(.34*sin(a)*r+d)];
        for(let i=0;i<12;i++){
          const a=i*TAU/12,r=.74+.23*sin(i*34.9+j);
          s.panel(at(a,0,0),at(a-.192,r,.03),at(a,r+.071,.08),at(a+.206,r,.073),0xffeed8);
          s.triangle(at(a,0,.15),at(a,.31,.19),at(a+PI/6,.31,.19),0xf69418);
        }
      }
      const count=s.count();
      for(let k=first;k<count;k++){
        attrs.push(x,depth,h,j%3===0||j%7===2?1:0);
        const c=foliage;
        attrsFoliage.push(c.r,c.g,c.b);
      }
    }
    const m=new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true,
      uniforms:{wind:timeUniform,frame:aspectUniform,green:{value:0},evening:{value:0},fade:{value:0}},
      vertexShader:`
        attribute vec4 plant;
        attribute vec3 chlorophyll;
        varying vec4 pigment;
        uniform float wind,frame,green,evening,fade;
        void main(){
          float x=plant.x,d=plant.y, h=plant.z;
          float f=position.y/h;
          float a=wind*2.12-12.*x+d*1.21;
          float breeze=.22*sin(a)+.08*sin(a*2.29)+.26*sin(wind*.88+4.*x);
          vec3 q=vec3(x*frame,-.518,-1.)+position;
          q.x+=breeze*h*f*f;
          q.y-=.26*abs(breeze)*position.y*f;
          vec3 tone=mix(color,chlorophyll,green*(1.-plant.w*step(.75,f)));
          float lum=.38+.74*f+.13*sin(a*2.);
          tone*=lum*mix(vec3(1.),vec3(.23,.19,.32),evening);
          pigment=vec4(tone,fade*(.64+.34*smoothstep(1.2,3.4,d)));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(q*d,1.);
        }`,
      fragmentShader:`
        varying vec4 pigment;
        void main(){
          gl_FragColor=pigment;
          #include <colorspace_fragment>
        }`
    });
    const blades=s.build(scene,m);
    blades.frustumCulled=false;
    blades.geometry.setAttribute('plant',new T.Float32BufferAttribute(attrs,4));
    blades.geometry.setAttribute('chlorophyll',new T.Float32BufferAttribute(attrsFoliage,3));
    tick.push(()=>{
      blades.visible=[0,2,3,8].includes(chapter)&&(chapter!==0||sign<0)&&(chapter!==2||local<12);
      m.uniforms.fade.value=blades.visible?smoothstep(local,0,.62)*(1-smoothstep(local,17.31,18)):0;
      m.uniforms.green.value=chapter===0?.64:1;
      m.uniforms.evening.value=chapter===2?1:0;
    });
  }
  meadow(-1);meadow(1);

  // Silk has an actual rolled hem. Cross sections both twist and change
  // direction, so the glints pass from front to back as the wind turns it.
  function silk(side,thread){
    const cuts=88, across=10;
    const g=new T.PlaneGeometry(1,1,cuts,across);
    const cloth=g.attributes.position;
    cloth.setUsage(T.DynamicDrawUsage);
    const m=new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,
      uniforms:{
        dye:{value:color(0xc6342a)},trim:{value:color(0xffcc68)},
        shine:{value:0},opacity:{value:1}
      },
      vertexShader:`
        varying vec2 weave;
        varying vec3 point;
        void main(){
          weave=uv;
          point=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 weave;
        varying vec3 point;
        uniform vec3 dye,trim;
        uniform float shine,opacity;
        void main(){
          vec3 n=normalize(cross(dFdx(point),dFdy(point)));
          vec2 f=weave;
          float e=min(f.y,1.-f.y);
          float width=max(.005,fwidth(f.y)*.53);
          float piping=1.-smoothstep(.015,.015+width,abs(e-.074));
          piping=max(piping,1.-smoothstep(.012,.012+width,e));
          vec2 knot=vec2(fract(f.x*9.)-.5,f.y-.5);
          float theta=atan(knot.y,knot.x+.001);
          float petal=abs(length(knot)-.206-.058*cos(6.*theta));
          float line=1.-smoothstep(.013,.013+width,petal);
          float circle=1.-smoothstep(.012,.012+width,abs(length(knot)-.104));
          float lozenge=abs(knot.x)+abs(knot.y);
          float centre=1.-smoothstep(.052,.075+width,lozenge);
          float vine=1.-smoothstep(.012,.012+width,abs(e-.158-.027*cos(f.x*114.)));
          float leaf=1.-smoothstep(.024,.038+width,length(vec2(.417-abs(knot.x),knot.y*.54)));
          float rows=max(max(line,max(centre,circle)),max(vine*.69,leaf))*(1.-smoothstep(.036,.13,width));
          float glow=.39+.73*abs(dot(n,normalize(vec3(-.4,.74,.54))));
          float wave=.35+.68*pow(abs(dot(n,normalize(vec3(.09,.68,.68)))),8.);
          float flash=.66*exp(-pow(9.*abs(f.x-shine),2.));
          float fibre=.038*sin(f.y*167.+cos(f.x*19.))*(1.-smoothstep(.01,.04,fwidth(f.y)));
          vec3 textile=dye*(glow+fibre)+vec3(.12,.043,.028)*wave;
          vec3 gold=trim*(.47+wave+flash);
          vec3 rgb=mix(textile,gold,max(piping,rows));
          rgb+=vec3(.18,.09,.035)*pow(abs(dot(n,normalize(vec3(.1,-.35,.94)))),22.);
          gl_FragColor=vec4(rgb,opacity);
          #include <colorspace_fragment>
        }`
    });
    const ribbon=paint(scene,g,m);
    ribbon.frustumCulled=false;
    ribbon.renderOrder=3;
    const configurations={
      1:[1,.056,.052,.043,.265,0xba2524,0xffc75c,2.6,11.45],
      4:[1,.071,.088,.073,.33,0x10486c,0xffc775,1.15,11.8],
      9:[-1,.073,.043,.056,.249,0xb22928,0xf1aa4c,1.2,10.71]
    };
    tick.push(()=>{
      const cfg=configurations[chapter];
      ribbon.visible=Boolean(cfg)&&cfg[0]===side&&local>cfg[7]&&local<cfg[8];
      if(!ribbon.visible)return;
      const [,level,drop,width,reach,base,edge,on,off]=cfg;
      const push=smoothstep(local,on,on+2.65)*(1-smoothstep(local,off-2.73,off));
      const t=local*(chapter===4?1.91:2.7)+thread*.33;
      const d=thread?2.64:2.1;
      const span=min(reach*aspect,.79)*(.66+.34*push)*(thread?.78:1);
      m.uniforms.dye.value.setHex(thread&&chapter===4?0x982c35:base);
      m.uniforms.trim.value.setHex(edge);
      m.uniforms.opacity.value=.99*smoothstep(push,0,.16);
      m.uniforms.shine.value=frac(local*.24)*1.52-.26;
      for(let i=0;i<=cuts;i++){
        const u=i/cuts, gust=sin(u*9.3-t);
        const angle=.44+u*(1.11*sin(u*8.18-t*.86)+.792*cos(u*4.12-t*.64));
        const half=width*.5*(thread?.498:1);
        for(let j=0;j<=across;j++){
          const v=j/across*2-1;
          const notch=(1-abs(v))*.038*pow(u,22);
          const extension=span*(u-notch-.092-(1-push)*.916);
          const x=-side*(extension-.5*aspect);
          const wave=u*(.039*gust+.018*sin(16.24*u-t*1.48));
          const y=.5-level-drop*sin(u*2.9)-thread*.074+wave+(cos(angle)*v-.109*v*v)*half;
          const z=-1+.116*u*sin(6.11*u-.654*t)+half*v*sin(angle);
          cloth.setXYZ(j*(cuts+1)+i,x*d,y*d,z*d);
        }
      }
      cloth.needsUpdate=true;
    });
  }
  for(const side of [-1,1])for(const thread of [0,1])silk(side,thread);

  function butterfly(blue){
    const insect=group(scene), p=shapes();
    const edge=0x342238,field=blue?0x26bcb7:0xff992d,violet=blue?0x325cab:0xd85d33;
    const outline=[[.01,.065,0],[.16,.314,.021],[.407,.361,.027],[.466,.305,.019],
      [.423,.16,.008],[.365,.047,0],[.253,-.037,0],[.317,-.139,-.021],
      [.265,-.223,-.042],[.268,-.377,-.064],[.187,-.236,-.043],[.083,-.22,-.025],
      [.014,-.074,0]];
    const hub=[.02,-.01,.022];
    function inset(v,f,z){
      return [lerp(hub[0],v[0],f),lerp(hub[1],v[1],f),lerp(hub[2],v[2],f)+z];
    }
    for(let j=0;j<outline.length-1;j++){
      const a=outline[j],b=outline[j+1];
      p.triangle(hub,a,b,edge);
      const u=j>=8&&j<10?.51:.8;
      p.triangle([.024,0,.026],inset(a,u,.004),inset(b,u,.004),j%3===0?violet:field);
      p.stroke([.023,0,.032],inset(a,u,.009),.0042,edge);
      p.triangle(inset(a,.83,.009),inset(a,.915,.008),inset(b,.846,.009),0xffeda1);
    }
    const left=p.build(insect);
    const right=left.clone();right.scale.x=-1;
    insect.add(right);
    const body=shapes();
    body.triangle([-.031,.139,.034],[.031,.139,.034],[0,-.235,.029],edge);
    for(const s of [-1,1])body.stroke([0,.092,.034],[s*.083,.226,.023],.0047,edge);
    body.build(insect);
    return insect;
  }
  const pair=[butterfly(true),butterfly(false)];
  tick.push(()=>{
    for(let i=0;i<2;i++){
      const o=pair[i], meadow=chapter===3||chapter===8;
      const duration=chapter===8?13.1:11.6, phase=local-1.28-i*1.73;
      o.visible=meadow&&phase>=0&&phase<duration;
      if(!o.visible)continue;
      const u=phase/duration, left=chapter===8;
      const branch=left?1:-1,x=left?.134:.866;
      const y=.846-.284*sin(3.7*u)-1.24*pow(u,5);
      const depth=2.31+.87*cos(u*8.54)+.33*i;
      place(o,x+branch*(-.221*cos(u*7.22)+.037*cos(phase*2.72)),y+.06*sin(phase*2.13+i)+.017*cos(time*5),depth,(.153-.021*i)/depth);
      const beat=1.32*(.54+.46*sin(phase*(20.4+i*3.43)+.54*sin(4*phase)));
      o.children[0].rotation.y=-beat;
      o.children[1].rotation.y=beat;
      o.rotation.set(.29*sin(phase*3.1),.54*cos(phase*2),-.63*branch*sin(7*u)+.3*cos(phase*3.8));
    }
  });

  // The first and last scenes share a single long down feather. The outer
  // vanes separate in pairs and the shaft catches a fine rim of light.
  function feather(){
    const p=shapes(), n=49;
    const center=f=>[.064*sin(f*PI),f-.5,.062*f*f];
    for(let j=0;j<n;j++){
      const f=j/n, v=(j+1)/n;
      p.stroke(center(f),center(v),.007*(1-.64*f),0xefbe75);
      for(const sign of [-1,1]){
        if(j<7||j>44)continue;
        const tip=a=>{
          const [x,y,z]=center(a);
          const spread=.142*pow(max(0,sin((a-.13)*PI*1.26)),.61);
          const gap=j%9===0?.79:1;
          return [x+sign*spread*gap*(sign>0?.73:1),y+spread*.53,z+.36*spread];
        };
        p.panel(center(f),tip(f),tip(v),center(v),sign<0?(j%4?0xffefcc:0xe9dbbd):(j%5?0xcecccd:0xe0dacc));
      }
    }
    const o=p.build(scene);
    tick.push(()=>{
      const returning=chapter===10;
      const u=(local-(returning?7.13:.56))/8.71;
      o.visible=(returning||chapter===0)&&u>0&&u<1;
      if(!o.visible)return;
      const start=returning?.864:.173;
      const d=2.13+.81*cos(u*5);
      place(o,start+.095*sin(u*TAU)+.031*cos(12*u),-.17+1.41*u+.058*sin(18.7*u),d,.223/d);
      o.rotation.set(.81*sin(u*15.1),.98*cos(u*26.72),-1.24+.89*sin(u*15.3)+u*PI);
    });
  }
  feather();

  function flurries(){
    const seedShape=shapes(),flakeShape=shapes();
    seedShape.stroke([0,-.25,0],[.027,.19,0],.013,0xffe3b6);
    seedShape.triangle([-.025,-.201,0],[.037,-.21,0],[-.048,-.489,.043],0xd39c5b);
    const radial=(a,r,z)=>[cos(a)*r,sin(a)*r,z];
    for(let k=0;k<17;k++){
      const a=k*TAU/17,r=.231+.086*rand();
      const end=[r*cos(a),.342+.071*rand(),r*sin(a)];
      seedShape.stroke([.027,.19,0],end,.0085,0xfff7e4);
      seedShape.triangle(end,[end[0]+.022,end[1]+.067,end[2]],[end[0]+.031,end[1],end[2]+.031],0xfffdf6);
    }
    for(let k=0;k<6;k++){
      const a=k*TAU/6, c=k%2?0xd3ebff:0xfffcf4;
      flakeShape.stroke([0,0,0],radial(a,.46,0),.023,c);
      for(const j of [-1,1]){
        flakeShape.stroke(radial(a,.216,0),radial(a+.29*j,.366,.014),.019,c);
        flakeShape.stroke(radial(a,.337,0),radial(a+.18*j,.452,.029),.016,c);
      }
    }
    function batch(shape,opacity){
      const base=shape.build(scene,new T.MeshBasicMaterial({
        vertexColors:true,transparent:true,opacity,depthWrite:false,side:T.DoubleSide
      }));
      scene.remove(base);
      return instances(base,14);
    }
    const seeds=batch(seedShape,.87),crystals=batch(flakeShape,.66),poise=new T.Object3D();
    tick.push(()=>{
      seeds.visible=chapter===0&&local<9||chapter===3||chapter===8;
      crystals.visible=chapter===5;
      if(!seeds.visible&&!crystals.visible)return;
      const snow=crystals.visible, batch=snow?crystals:seeds;
      batch.count=0;
      const gust=local-(chapter===0?1.36:chapter===3?6.45:2.14);
      for(let i=0;i<(snow?14:7);i++){
        const u=snow?frac(i*.387+time*(.15+.047*sin(i*7))):(gust-i*.43)/9.76;
        if(u<0||u>1)continue;
        const d=1.25+(i*7%19)*.192;
        const x=snow?frac(i*.37+.55*u):-.08+.83*u+.16*sin(i*6.97+1.76*u);
        const y=snow?1.16*u-.08:1.093-1.21*u+.072*sin(13*u+i*.84);
        place(poise,x,y,d,(snow?.039:.086)/d);
        poise.rotation.set(.56*sin(time+i),.61*cos(i+2*time),snow?i+time*1.23:.71*sin(time*1.78+i)-.66);
        poise.updateMatrix();
        batch.setMatrixAt(batch.count++,poise.matrix);
      }
      batch.instanceMatrix.needsUpdate=true;
    });
  }
  flurries();
  function flowerWind(){
    const s=shapes();
    const root=[0,-.56,0],a=[-.32,-.19,.08],b=[.32,-.19,.08],c=[0,.017,-.04];
    const one=[-.26,.274,.12],two=[.29,.316,.09],notch=[.017,.322,.043];
    s.triangle(root,a,c,0xe68087);s.triangle(root,c,b,0xf7ac99);
    s.panel(a,one,notch,c,0xffd3c3);
    s.panel(c,notch,two,b,0xffb5aa);
    s.triangle(one,[-.116,.486,.07],notch,0xffdfc6);
    s.triangle(notch,[.107,.493,.067],two,0xffdfd4);
    const temp=s.build(scene);scene.remove(temp);
    const n=36, petals=new T.InstancedMesh(temp.geometry,basic,n);
    petals.frustumCulled=false;
    scene.add(petals);resources.add(petals);
    const samples=Array.from({length:n},()=>[rand(),rand(),rand(),rand()]);
    const o=new T.Object3D();
    tick.push(()=>{
      petals.visible=chapter===1||chapter===3||chapter===8||chapter===9;
      if(!petals.visible)return;
      petals.count=chapter===1?36:chapter===9?24:15;
      for(let i=0;i<petals.count;i++){
        const [phase,lift,roll,dist]=samples[i];
        const d=1.21+dist*6.7, u=frac(phase+time*(.053+.168/d));
        const whirl=sin(5.6*u+roll*TAU);
        const dir=chapter===9?-1:1;
        const x=.5+dir*(1.24*u-.62+.039*whirl);
        const y=lift*.97-.139+.36*u+.123*whirl+.052*cos(31*u+roll*7);
        const edge=smoothstep(abs(x-.5),.06,.38);
        place(o,x,y,d,(.016+roll*.034)/d*(.49+.62*edge));
        o.rotation.set(time*(1.39+roll)+i,roll*7+time*2.18,sin(time*2+i)*1.48+time+roll*12);
        o.updateMatrix();petals.setMatrixAt(i,o.matrix);
      }
      petals.instanceMatrix.needsUpdate=true;
    });
  }
  flowerWind();

  // Draw the snowfall in three-dimensional space, using soft circles of
  // confusion for the close flakes. Reuse the field for pollen and sparks.
  function weather(){
    const n=432, coords=[];
    for(let i=0;i<n;i++)coords.push(rand(),rand(),rand());
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    const m=new T.ShaderMaterial({
      uniforms:{clock:timeUniform,frame:aspectUniform,pixels:{value:720},weather:{value:0},fade:{value:1},
        hearth:{value:new T.Vector2()}},
      transparent:true,depthWrite:false,
      vertexShader:`
        uniform float clock,frame,pixels,weather;
        uniform vec2 hearth;
        varying float alpha;
        varying float seed;
        varying float nearField;
        void main(){
          seed=position.z;
          float d=1.12+7.2*seed;
          nearField=1.12/d;
          float breeze=sin(1.63*clock+33.*position.x);
          vec2 drift=position.xy;
          float rate=.27+nearField;
          float size;
          if(weather==1.){
            float t=clock+1.92*sin(position.y*4.);
            drift+=vec2(.23,.28)*rate*t;
            drift.x+=.039*breeze+.081*sin(.9*t+position.x*8.);
            size=(.004+.021*nearField)*(.47+.6*position.x);
            alpha=(.47+.35*breeze*breeze)*(1.-.43*nearField);
          }else if(weather==2.){
            float progress=fract(position.y+.16*clock*(.41+rate));
            drift=(hearth+vec2(.017*(position.x-.5)+.064*progress+(.007+.021*progress)*breeze,-progress*.24)+.045)/1.09;
            alpha=(1.-smoothstep(.36,.92,progress))*(.58+.37*sin(clock*5.+seed*61.));
            size=.018*rate;
          }else{
            drift.x+=.041*rate*clock+.039*breeze;
            drift.y+=.08*cos(position.z*15.+.94*clock)-.039*rate*clock;
            alpha=.21+.68*pow(.5+.5*sin(4.13*clock+seed*52.),2.);
            size=(.004+.025*nearField)*(.52+position.x);
            if(weather==3.){
              size*=1.97;
              alpha*=smoothstep(.48,.96,fract(drift.y));
            }else alpha*=.61;
          }
          drift=fract(drift)*1.09-.045;
          gl_Position=projectionMatrix*modelViewMatrix*vec4((drift.x-.5)*frame*d,(.5-drift.y)*d,-d,1.);
          gl_PointSize=max(1.3,size*pixels);
        }`,
      fragmentShader:`
        uniform float weather,fade;
        varying float seed;
        varying float alpha;
        varying float nearField;
        void main(){
          vec2 uv=gl_PointCoord-.5;
          float r=length(uv);
          if(r>.5)discard;
          vec3 tint;
          float opacity;
          if(weather==1.){
            float blur=.021+.271*nearField;
            float edge=length(uv*vec2(1.09,.94));
            opacity=1.-smoothstep(.337-blur,.37+blur*.39,edge);
            tint=mix(vec3(.75,.89,1.),vec3(1.),seed);
          }else{
            float core=1.-smoothstep(.021,.165,r);
            float halo=pow(max(0.,1.-r*2.),2.6);
            opacity=clamp(core+.72*halo,0.,1.);
            tint=mix(weather==2.?vec3(1.,.213,.043):vec3(1.,.62,.14),vec3(1.,.986,.737),core);
          }
          gl_FragColor=vec4(tint,opacity*alpha*fade);
          #include <colorspace_fragment>
        }`
    });
    const stars=new T.Points(g,m);
    stars.renderOrder=4;stars.frustumCulled=false;
    resources.add(g);resources.add(m);scene.add(stars);
    tick.push(()=>{
      const mode=chapter===5?1:chapter===2?(local<12?2:3):chapter===8?3:0;
      if(mode===2){
        const p=project(.637,.623);
        m.uniforms.hearth.value.set(p.x,p.y);
      }
      m.uniforms.weather.value=mode;
      m.uniforms.fade.value=smoothstep(local,0,.73)*(1-smoothstep(local,17.35,18));
      m.uniforms.pixels.value=viewport.w;
      g.setDrawRange(0,[31,12,25,17,31,432,49,12,53,32,24][chapter]);
    });
  }
  weather();

  // A meteor vanishes among the stars. Its persistent train is a tapered
  // strip in space, brightest immediately behind the moving nucleus.
  function nightSky(){
    const trail=new T.ShaderMaterial({
      uniforms:{flare:{value:0}},blending:T.AdditiveBlending,
      transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 p;
        void main(){
          p=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 p;
        uniform float flare;
        void main(){
          float tail=smoothstep(.02,.93,p.x)*(1.-smoothstep(.917,.938,p.x));
          float d=abs(p.y-.5),r=length(vec2(10.*(p.x-.93),p.y-.5));
          float head=exp(-r*11.);
          float line=exp(-d*55.)+.17*exp(-d*9.);
          gl_FragColor=vec4(.56,.86,1.,flare*(2.25*head+line*tail));
        }`
    });
    const body=paint(scene,new T.PlaneGeometry(1,1),trail);
    const glimmer=new T.ShaderMaterial({
      uniforms:{flicker:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        varying vec2 d;
        void main(){d=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `,
      fragmentShader:`
        varying vec2 d;
        uniform float flicker;
        void main(){gl_FragColor=vec4(1.,.43,.081,flicker*pow(max(0.,1.-length(d)*2.),3.));}
      `
    });
    const fire=paint(scene,new T.PlaneGeometry(1,1),glimmer);
    tick.push(()=>{
      const u=(local-3.64)/1.92;
      body.visible=chapter===2&&u>0&&u<1;
      fire.visible=chapter===2&&local<12;
      if(body.visible){
        place(body,.325+.43*u,.012+.177*u,10);
        body.rotation.z=-.238;
        body.scale.set(2.57,.235,1);
        trail.uniforms.flare.value=smoothstep(u,0,.15)*(1-smoothstep(u,.4,1));
      }
      if(fire.visible){
        const p=project(.637,.622);
        place(fire,p.x,p.y,8,.211);
        glimmer.uniforms.flicker.value=.57+.146*sin(13*local)+.084*cos(21*local);
      }
    });
  }
  nightSky();

  function incense(){
    // Two intertwining sheets start just inside the burner. Progress along
    // their centre lines is time-delayed, so the eddies travel upwards.
    const steps=54, cloths=[];
    for(let j=0;j<2;j++){
      const g=new T.PlaneGeometry(1,1,1,steps);
      const m=new T.ShaderMaterial({
        side:T.DoubleSide,transparent:true,depthWrite:false,
        uniforms:{seconds:timeUniform,seed:{value:j*2.19}},
        vertexShader:`
          varying vec2 p;
          void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
        `,
        fragmentShader:`
          uniform float seed,seconds;
          varying vec2 p;
          void main(){
            float y=1.-p.y;
            float rolling=y*24.-seconds*1.83+seed;
            float x=p.x-.5+.116*sin(rolling*1.56);
            float tendril=exp(-x*x*76.);
            float eddy=exp(-pow(abs(x-.17*cos(rolling))*7.,2.));
            float fade=smoothstep(.0,.059,y)*(1.-smoothstep(.21,1.,y));
            gl_FragColor=vec4(.91,.874,.928,(.21*tendril+.124*eddy)*fade);
          }`
      });
      const wisp=paint(scene,g,m);
      wisp.frustumCulled=false;
      cloths.push(wisp);
    }
    tick.push(()=>{
      for(let j=0;j<cloths.length;j++){
        const o=cloths[j];
        o.visible=chapter===6;
        if(!o.visible)continue;
        const source=project(.796,.634);
        const pos=o.geometry.attributes.position;
        for(let i=0;i<=steps;i++){
          const u=i/steps, phase=u*13.21-time*1.28+j*.51;
          const x=source.x+.07*u+u*(.041*sin(phase)+.013*cos(phase*2.1+j))-.005*j;
          const y=source.y-.327*u-.011*u*cos(phase*1.58);
          const d=3.14+.29*u*sin(phase);
          const spread=.008+.055*u;
          for(let k=0;k<=1;k++){
            pos.setXYZ(i*2+k,((x-.5)*aspect+(2*k-1)*spread)*d,(.5-y)*d,-d+.016*u*k);
          }
        }
        pos.needsUpdate=true;
      }
    });
  }
  incense();

  function glints(){
    const points=new T.BufferGeometry();
    const dots=new T.BufferAttribute(new Float32Array(54),3).setUsage(T.DynamicDrawUsage);
    points.setAttribute('position',dots);
    const phase=new T.ShaderMaterial({
      uniforms:{clock:timeUniform,height:{value:720}},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        uniform float clock,height;
        varying float light;
        void main(){
          float t=position.z*5.+clock*3.71;
          light=pow(max(0.,sin(t)),5.);
          gl_PointSize=max(1.,height*(.008+.025*light));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying float light;
        void main(){
          vec2 q=abs(gl_PointCoord-.5);
          float glint=exp(-q.x*7.-q.y*61.)+.8*exp(-q.y*13.-q.x*64.);
          gl_FragColor=vec4(1.,.957,.72,glint*light);
        }`
    });
    const sun=new T.Points(points,phase);
    resources.add(points);resources.add(phase);
    sun.frustumCulled=false;
    scene.add(sun);
    const sites=[
      [[.489,.55],[.512,.551],[.474,.594],[.456,.516],[.378,.488],[.392,.477],[.317,.436],[.477,.564]],
      [[.83,.568],[.859,.546],[.909,.53],[.935,.499],[.789,.471],[.733,.449],[.688,.479],[.87,.726],[.796,.775]],
      [[.275,.275],[.225,.347],[.155,.288],[.073,.808],[.108,.743],[.083,.477]],
      [[.789,.68],[.718,.726],[.849,.715],[.277,.408],[.059,.443],[.758,.42]],
      [[.051,.898],[.117,.883],[.206,.796],[.314,.766],[.244,.875],[.351,.756],[.445,.74]],
      [[.259,.494],[.301,.475],[.247,.542],[.251,.555],[.185,.586],[.303,.456]]
    ];
    tick.push(()=>{
      const cluster=sites[chapter===0&&local<9?0:chapter===3?1:chapter===4?2:chapter===6?3:chapter===8?4:chapter===10?5:-1];
      sun.visible=!!cluster;
      if(!cluster)return;
      points.setDrawRange(0,cluster.length);
      phase.uniforms.height.value=viewport.w;
      cluster.forEach(([x,y],i)=>{
        const p=project(x,y),d=4+i*.79;
        dots.setXYZ(i,(p.x-.5)*aspect*d,(.5-p.y)*d,-d);
      });
      dots.needsUpdate=true;
    });
  }
  glints();

  // A dry shrub breaks away and rolls down the verge. The distance
  // travelled determines its angular phase, and each hop loses height.
  function tumble(){
    const s=shapes();
    for(let i=0;i<43;i++){
      const angle=TAU*i*.382;
      const slope=rand()*1.86-.93;
      const f=(d,twist)=>{
        const a=angle+twist+sin(d*6+i)*.27;
        const r=d*(.69+.31*rand())*Math.sqrt(1-slope*slope);
        return [cos(a)*r,sin(a)*r,d*slope];
      };
      let a=f(.04,0);
      for(let k=0;k<5;k++){
        const b=f((k+1)*.086,0);
        s.stroke(a,b,.008-.001*k,k>=3?0xb87836:0x733d23);
        for(const side of [-1,1]){
          const c=f((k+1)*.094,side*(.14+.19*rand()));
          s.stroke(a,c,.0047,side===1?0x9d5b27:0xd19a51);
          if(k>1&&i%2===0)s.triangle(c,[c[0]+.016,c[1],c[2]],b,0xeeb263);
        }
        a=b;
      }
    }
    const weed=s.build(scene);
    const shadow=paint(scene,new T.PlaneGeometry(1,1),new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{opacity:{value:.5}},
      vertexShader:`
        varying vec2 p;
        void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `,
      fragmentShader:`
        varying vec2 p;
        uniform float opacity;
        void main(){
          float s=1.-smoothstep(.04,.494,length(p-.5));
          gl_FragColor=vec4(.23,.071,.039,opacity*s);
        }`
    }));
    tick.push(()=>{
      const u=(local-1.68)/9.46;
      weed.visible=shadow.visible=chapter===7&&u>=0&&u<1;
      if(!weed.visible)return;
      const x=1.11-1.22*u,ground=.982+.019*sin(7*u);
      const arc=frac(u*6);
      const jump=4*arc*(1-arc)*(.033*(1-u)+.009);
      const size=.109, depth=2.7+.63*u;
      place(weed,x,ground-size*.39-jump,depth,size);
      weed.rotation.set(.27*sin(u*19),1.13*u,(1.11-x)*aspect/(size*.39));
      place(shadow,x+.014,ground,depth+.39);
      shadow.scale.x*=.22+jump;
      shadow.scale.y*=.046+.43*jump;
      shadow.material.uniforms.opacity.value=.54-jump*3.45;
    });
  }
  tumble();

  // Dust stays low on the trail. The nearer veils move more quickly across
  // the image and rise in response to a gust before falling away.
  function sand(){
    const g=new T.PlaneGeometry(1,1,40,4);
    const m=new T.ShaderMaterial({
      transparent:true,side:T.DoubleSide,depthWrite:false,
      uniforms:{clock:timeUniform,fade:{value:0}},
      vertexShader:`
        uniform float clock;
        varying vec2 sheet;
        void main(){
          vec3 p=position;
          p.y+=.074*cos(7.*p.x+clock*.96)+.101*sin(18.*p.x+clock*2.13);
          p.z+=.18*sin(13.*p.x+clock*.79);
          sheet=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        uniform float clock,fade;
        varying vec2 sheet;
        float gust(vec2 u){
          vec2 id=floor(u),f=fract(u);
          f=f*f*(3.-2.*f);
          vec4 p=vec4(id.x+61.*id.y)+vec4(0.,1.,61.,62.);
          p=fract(sin(p)*5713.14);
          return mix(mix(p.x,p.y,f.x),mix(p.z,p.w,f.x),f.y);
        }
        void main(){
          vec2 p=sheet*vec2(6.,3.)+clock*vec2(.41,-.19);
          float flow=gust(p);
          float cloud=.59*flow+.28*gust(2.1*p+flow*.71)+.13*gust(p*4.3);
          float veil=1.-smoothstep(.03,.499,length((sheet-.5)*vec2(1.,1.13)));
          gl_FragColor=vec4(1.,.784,.486,fade*veil*cloud*.49);
        }`
    });
    const layers=[paint(scene,g,m),paint(scene,g,m),paint(scene,g,m)];
    tick.push(()=>{
      const desert=chapter===7||chapter===10;
      for(let i=0;i<layers.length;i++){
        const o=layers[i];
        o.visible=desert;
        if(!desert)continue;
        const d=2.61+i*1.62;
        place(o,1.49-frac(i*.34+local*.097)*2.08,.935-.087*i+.026*sin(local*.87+i),d);
        o.scale.set(1.65*d,.234*d,.4*d);
      }
      m.uniforms.fade.value=smoothstep(local,0,1.27)*(1-smoothstep(local,16.6,18));
    });
  }
  sand();

  function shafts(){
    const g=new T.PlaneGeometry(1,1);
    const m=new T.ShaderMaterial({
      depthWrite:false,transparent:true,blending:T.AdditiveBlending,
      uniforms:{clock:timeUniform,fade:{value:0}},
      vertexShader:`
        varying vec2 q;
        void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `,
      fragmentShader:`
        uniform float clock,fade;
        varying vec2 q;
        void main(){
          float ray=(q.x+.095+.027*sin(clock*.67)-.41*q.y)/(1.36-.37*q.y);
          float column=sin(ray*61.+.58*sin(clock*.53))*.19+sin(123.*ray+1.2)*.052;
          float fan=exp(-pow(abs(ray-.167)*4.5,2.));
          float stripes=.34+.26*sin(19.*ray)+column;
          float amplitude=max(0.,stripes*fan)*smoothstep(.094,.92,q.y);
          gl_FragColor=vec4(1.,.74,.41,.234*amplitude*fade);
        }
      `
    });
    const light=paint(scene,g,m);
    light.renderOrder=-1;
    tick.push(()=>{
      light.visible=[0,1,3,4,6,9].includes(chapter);
      if(!light.visible)return;
      light.scale.set(aspect*12,12,1);
      light.position.z=-12;
      m.uniforms.fade.value=smoothstep(local,0,1.8)*(1-smoothstep(local,16,18))*(chapter===6?1:.59);
    });
  }
  shafts();

  // On the nearer dune the caravan climbs towards the light. Each section
  // describes a continuous cross-section of hide, including both humps.
  function caravans(){
    const ink=0x251926, hide=0x44262b, hair=0x342028, sun=0xf5ac52;
    const brass=0x985332, dark=0x301c24;
    const part=shapes();
    function loft(s,sections,vertical,base){
      const ring=(r,a)=>{
        const [u,c,b,w]=r;
        return vertical?[c+b*cos(a),u,w*sin(a)]:[u,c+b*cos(a),w*sin(a)];
      };
      const n=16;
      for(let j=1;j<sections.length;j++){
        const left=sections[j-1],right=sections[j];
        for(let k=0;k<n;k++){
          const a=TAU*k/n,b=TAU*(k+1)/n;
          const lit=(vertical?-1:1)*cos((a+b)/2);
          const tint=color(base).lerp(color(ink),.71-.27*lit)
            .lerp(color(0xfa893b),.085*pow(max(0,lit),5));
          s.panel(ring(left,a),ring(right,a),ring(right,b),ring(left,b),tint);
        }
      }
    }
    // X, underside, crest and half-width.
    const profile=[[-1.04,1.36,1.39,.03],[-.98,1.17,1.53,.164],
      [-.86,.998,1.592,.25],[-.69,.931,1.67,.304],[-.558,.942,1.81,.31],
      [-.437,.979,2.071,.283],[-.359,.973,2.17,.262],[-.288,.97,2.194,.245],
      [-.19,.94,2.132,.259],[-.079,.932,1.871,.32],[.03,.938,1.759,.33],
      [.107,.951,1.794,.316],[.231,.962,2.094,.282],[.303,.983,2.159,.278],
      [.381,1.01,2.174,.261],[.476,1.02,2.123,.28],[.64,1.064,1.801,.315],
      [.784,1.116,1.639,.287],[.927,1.243,1.497,.216],[.971,1.37,1.39,.021]];
    const contours=new T.CatmullRomCurve3(profile.map(([x,a,b])=>new T.Vector3(x,a,b)));
    const hull=[];
    for(let i=0;i<=(profile.length-1)*3;i++){
      const {x,y,z}=contours.getPoint(i/((profile.length-1)*3));
      const a=Math.floor(i/3),b=min(a+1,profile.length-1);
      hull.push([x,(y+z)*.5,(z-y)*.5,lerp(profile[a][3],profile[b][3],frac(i/3))]);
    }
    loft(part,hull,false,hide);
    const neck=shapes();
    loft(neck,[[1.125,-.843,.123,.16],[1.227,-.969,.171,.191],
      [1.327,-1.077,.207,.184],[1.456,-1.177,.19,.154],[1.596,-1.227,.147,.123],
      [1.788,-1.249,.124,.108],[1.95,-1.282,.129,.106],[2.029,-1.322,.11,.091]],true,hide);
    loft(neck,[[-1.723,1.916,.026,.05],[-1.702,1.945,.069,.082],
      [-1.642,1.949,.082,.099],[-1.538,1.98,.078,.102],[-1.428,2.019,.104,.119],
      [-1.349,2.025,.122,.117],[-1.274,2.035,.106,.104],[-1.189,2.022,.024,.013]],false,hair);
    for(let j=0;j<hull.length-1;j++){
      const [x,y,r]=hull[j],[x1,y1,r1]=hull[j+1];
      const edge=[x,y+r,.008],next=[x1,y1+r1,.008];
      part.stroke(edge,next,.006,x<-.27||x>.06&&x<.32?sun:brass);
      if(j%2)part.triangle(edge,next,[x1+.026,y1+r1+.021*rand(),0],brass);
    }
    for(let j=0;j<19;j++){
      const v=j/19;
      const x=-1.198+.232*v*v,y=2.07-.657*v;
      neck.triangle([x-.056,y+.047,0],[x-.036,y-.077,0],[x+.094*rand(),y-.081,0],hair);
    }
    for(let j=0;j<8;j++){
      const x=-1.675+.029*j;
      neck.triangle([x-.042,1.943,.01],[x+.047,1.929,.01],[x+.034,1.844-rand()*.066,.01],ink);
    }
    const pack=shapes();
    for(const side of [-1,1]){
      const z=.115*side;
      neck.triangle([-1.365,2.108,z],[-1.227,2.212,z*1.46],[-1.243,2.052,z],hair);
      neck.stroke([-1.453,2.053,z],[-1.402,2.066,z],.008,sun);
      neck.stroke([-1.703,2.008,z*.67],[-1.396,2.132,z*.39],.005,brass);
      neck.stroke([-1.605,1.875,.105*side],[-1.658,2.025,.105*side],.013,brass);
      neck.stroke([-1.605,1.88,.104*side],[-1.289,2.117,z],.008,brass);
      neck.stroke([-1.606,1.913,.106*side],[-1.34,1.805,.132*side],.009,dark);
      for(let j=0;j<10;j++){
        const reins=t=>[-1.554+.866*t,1.923-.223*t-.372*sin(PI*t),side*.199];
        neck.stroke(reins(j/10),reins((j+1)/10),.005,0x572e21);
      }
      const d=.386*side;
      for(const x of [-.34,.34]){
        part.stroke([x,1.078,.286*side],[x*.21,1.797,.22*side],.035,ink);
        part.stroke([x,1.078,.29*side],[x*.21,1.797,.227*side],.009,brass);
      }
      // The bottom edge sways from a pair of loops at the saddle.
      pack.panel([-.421,.04,d],[.433,.053,d],[.408,-.555,d],[-.39,-.561,d],0x51212a);
      pack.panel([-.421,.04,d*.67],[.433,.053,d*.67],[.433,.053,d],[-.421,.04,d],dark);
      for(const q of [-1,1]){
        pack.panel([q*.421,.04,d*.67],[q*.421,.04,d],[q*.398,-.55,d],[q*.393,-.55,d*.68],dark);
      }
      for(const v of [.081,.37,.42,.467]){
        pack.stroke([-.41,-v,d*1.02],[.423,-v,d*1.02],.012,brass);
      }
      for(let i=0;i<6;i++){
        const x=-.344+i*.139;
        pack.panel([x-.061,-.216,d*1.026],[x,-.127,d*1.026],[x+.061,-.216,d*1.026],[x,-.302,d*1.026],brass);
        pack.stroke([x,-.56,d],[x-.01,-.64,d],.006,brass);
      }
      for(const q of [-1,1])pack.stroke([q*.227,.057,d*1.034],[q*.258,-.576,d*1.034],.021,ink);
      for(const q of [-1,1]){
        pack.stroke([q*.204,.028,d],[q*.048,.27,d*.54],.019,0x502327);
      }
      pack.stroke([-.465,.061,d],[.46,.061,d],.063,0x593134);
      pack.stroke([-.46,.118,d],[.46,.118,d],.006,brass);
    }
    const body=part.build(scene),head=neck.build(scene),load=pack.build(scene);
    const segment=new T.SphereGeometry(1,10,7);
    const pieces=new T.InstancedMesh(segment,basic,84);
    // Give the joint ellipsoids a light-catching edge like the hide.
    const shades=[];
    for(let i=0;i<segment.attributes.position.count;i++)shades.push(1,1,1);
    segment.setAttribute('color',new T.Float32BufferAttribute(shades,3));
    pieces.frustumCulled=false;
    scene.add(pieces);resources.add(segment);resources.add(pieces);
    const herd=[0,1,2].map(i=>{
      const frame=group(scene);
      const torso=body.clone(),skull=head.clone(),baggage=load.clone();
      frame.add(torso,skull,baggage);
      if(i===1){
        baggage.material=basic.clone();
        baggage.material.color.setHex(0x90b5cc);
        resources.add(baggage.material);
      }
      return {frame,torso,skull,baggage};
    });
    scene.remove(body,head,load);
    const a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0);
    const pose=new T.Object3D(),matrix=new T.Matrix4();
    let count=0;
    // A sharp, backlit near ridge gives the animals a separate baseline.
    const floor=x=>.927+.026*x+.012*cos(7.14*x);
    const sand=shapes();
    for(let j=0;j<100;j++){
      const x=(j-3)/94,u=(j-2)/94;
      const y=floor(x),v=floor(u);
      const a=[(x-.5)*16/9,.5-y,0],b=[(u-.5)*16/9,.5-v,0];
      sand.panel(a,b,[b[0],-.66,0],[a[0],-.66,0],0x57312d);
      sand.stroke(a,b,.0015,0xc2763d);
      for(let k=0;k<10;k++){
        const px=a[0]+.014*rand(),py=a[1]-rand()*.073;
        const tint=k%2===0?0x69392a:0x49282a;
        sand.triangle([px,py,.018],[px+.017*rand(),py-.0014,.018],[px+.001,py+.003,.018],tint);
      }
      if(j%4===0){
        const py=a[1]+.012*rand();
        sand.panel(a,[a[0]+.006,py,.03],[a[0]+.017,py-.001,.03],b,0x532925);
      }
      if(rand()>.73)for(let k=0;k<10;k++){
        const px=a[0]+rand()*.026,py=a[1]-.004;
        sand.triangle([px,py,.055],[px-.017*rand(),py+.024*rand(),.055],
          [px+.003,py,.055],k%2?0x4d2823:0x8f4e29);
      }
    }
    const ridge=sand.build(scene);
    ridge.position.z=-5;
    ridge.scale.setScalar(5);
    const shade=ridge.geometry.attributes.color, vertices=ridge.geometry.attributes.position;
    for(let k=0;k<shade.count;k++){
      const factor=.48+smoothstep(vertices.getY(k),-.513,-.439)*.68+.148*rand();
      shade.setXYZ(k,shade.getX(k)*factor,shade.getY(k)*factor,shade.getZ(k)*factor);
    }
    const shadows=herd.map(()=>{
      const shadow=paint(scene,new T.PlaneGeometry(1,1),new T.ShaderMaterial({
        transparent:true,depthWrite:false,
        vertexShader:`
          varying vec2 p;
          void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
        `,
        fragmentShader:`
          varying vec2 p;
          void main(){gl_FragColor=vec4(.083,.021,.042,.74*(1.-smoothstep(.06,.498,length(p-.5))));}
        `
      }));
      return shadow;
    });
    function limb(frame,x,y,z,u,v,r,tone){
      a.set(x,y,z);b.set(u,v,z);
      pose.position.lerpVectors(a,b,.5);
      pose.scale.set(r,.5*a.distanceTo(b)+.41*r,r*.94);
      pose.quaternion.setFromUnitVectors(up,b.sub(a).normalize());
      pose.updateMatrix();
      matrix.multiplyMatrices(frame.matrix,pose.matrix);
      pieces.setMatrixAt(count,matrix);
      pieces.setColorAt(count++,color(tone));
    }
    tick.push(()=>{
      pieces.visible=ridge.visible=chapter===10;
      count=0;
      for(let i=0;i<herd.length;i++){
        const {frame,torso,skull,baggage}=herd[i];
        const u=(local-.69-i*3.07)/10.43;
        shadows[i].visible=frame.visible=chapter===10&&u>=0&&u<1;
        if(!frame.visible)continue;
        const x=1.21-1.44*u,ground=floor(x)+.024;
        const size=.164+.013*sin(i*2.1),depth=2.28+i*.21;
        place(shadows[i],x+.024,ground,4.2);
        shadows[i].scale.set(2.34,.284,1);
        place(frame,x,ground,depth,size);
        frame.rotation.y=-.038;
        frame.rotation.z=-(floor(x+.1)-floor(x-.1))/(.2*aspect);
        frame.updateMatrix();
        const distance=u*1.44*aspect/size,beat=distance/2.36+.411*i;
        const bob=.035*sin(beat*TAU*2);
        torso.position.y=bob;
        skull.rotation.z=.021*sin(beat*TAU*2+.7);
        skull.position.y=bob;
        baggage.position.set(.057*sin(beat*TAU+.82),1.524+bob*.68,0);
        baggage.rotation.x=.123*cos(beat*TAU+.91);
        baggage.rotation.z=.044*sin(beat*TAU*2-.71);
        for(const side of [-1,1])for(const front of [false,true]){
          // The feet on a side advance almost together. The foreknees
          // flex forwards while the hock folds behind the hind leg.
          const f=frac(beat+(side>0?.5:0)+(front?.108:0));
          const lift=clamp((f-.56)/.44,0,1);
          const reach=f<.56?(f/.56-.5)*1.32:.66*cos(PI*lift);
          const hip=front?-.691:.694,ankle=hip+reach, pad=.046+.198*sin(PI*lift)**2;
          const z=side*.196,h=1.312+bob;
          const dir=front?-1:1;
          const knee=lerp(hip,ankle,.58)+dir*(.071+.17*sin(PI*lift));
          const shin=.58+pad*.64;
          const tint=side>0?0x301c26:ink;
          limb(frame,hip,h,z,knee,shin,front?.089:.109,tint);
          limb(frame,hip,h+.06,z,lerp(hip,knee,.53),.893,.119,tint);
          limb(frame,knee,shin,z,knee,shin+.052,.063,tint);
          limb(frame,knee,shin,z,ankle+.04,pad+.079,.043,tint);
          limb(frame,ankle+.04,pad+.098,z,ankle-.027,pad,.048,tint);
          limb(frame,ankle-.121,pad,z,ankle+.023,pad,.049,ink);
        }
        const tx=1.014+.078*cos(beat*TAU);
        limb(frame,.882,1.453+bob,0,tx,.91,.033,hair);
        limb(frame,tx,.911,0,tx+.064,.71,.055,ink);
      }
      pieces.count=count;
      if(count){pieces.instanceMatrix.needsUpdate=true;pieces.instanceColor.needsUpdate=true;}
    });
  }
  caravans();


  return {
    draw(t,projection){
      project=projection||fixed;
      time=clamp(t,0,197.9999);
      chapter=Math.floor(time/18);
      local=time-18*chapter;
      renderer.getCurrentViewport(viewport);
      if(viewport.w<=0||viewport.z<=0)return;
      aspect=viewport.z/viewport.w;
      camera.aspect=aspect;camera.updateProjectionMatrix();
      aspectUniform.value=aspect;
      timeUniform.value=time;
      for(const update of tick)update();
      const clear=renderer.autoClear;
      renderer.autoClear=false;
      try{renderer.render(scene,camera);}
      finally{renderer.autoClear=clear;}
    },
    dispose(){
      scene.clear();
      for(const item of resources)item.dispose();
      resources.clear();
      tick.length=0;
    }
  };
}
