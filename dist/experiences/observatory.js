// Padua, after dark. All models and surface patterns are built locally,
// including the ink drawings. No images, fonts or canvas are needed.
(() => {
  'use strict';
  const T=THREE, {sin,cos,PI,abs,sqrt,max,min}=Math, TAU=2*PI;
  const xyz=(x,y,z)=>new T.Vector3(x,y,z);
  const mix=(a,b,t)=>a+(b-a)*t;
  const offset=([x,y,z],u,v,w)=>[x+u,y+v,z+w];
  const bronze=0xb57537, gold=0xe2af63, rim=0xffdb91, patina=0x583224;
  const wood=0x6a351e, woodLight=0x94552d, walnut=0x431d15, ink=0x20161a;
  const ruby=0xb43d26, wine=0x611f1a, black=0x170f0c;

  function randomNumbers(seed){
    return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }

  // The workshop uses batched geometry. Project the surface grain in local
  // space so it follows a moving instrument without a UV seam at every join.
  window.finishGalileoSet=(scene,noise)=>{
    scene.traverse(object=>{
      const mat=object.material;
      if(!mat?.isMeshStandardMaterial)return;
      const finish=mat.userData.finish || (mat.metalness>.45?'iron':'mixed');
      mat.customProgramCacheKey=()=>'padua-v2-'+finish;
      mat.onBeforeCompile=shader=>{
        shader.uniforms.speckle={value:noise};
        shader.vertexShader='varying vec3 modelPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n modelPoint=position;');
        shader.fragmentShader=`
          varying vec3 modelPoint;
          uniform sampler2D speckle;
          float grain(vec2 uv){
            return dot(texture2D(speckle,uv)-.5,vec4(.72,.51,.26,.17));
          }
        `+shader.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 P=modelPoint;
          vec2 uv=P.xz+P.y*vec2(.635,.941);
          vec4 pits=texture2D(speckle,uv*3.9);
          float grit=dot(pits-.5,vec4(.54,.43,.37,.41));
          float clouds=grain(uv*.22);
          vec3 C=diffuseColor.rgb;
          // The timber stock and red leather are stained in separate baths.
          float timber=step(C.g,C.r*.35)*step(C.b,C.g*.64)*step(.031,C.r)*step(C.r,.43);
          float varnish=step(C.g,C.r*.083)*step(.13,C.r);
          float g=grain(vec2(uv.x*.09,uv.y*1.14+.05*clouds));
          float veins=sin(uv.y*327.+16.*g+6.*clouds);
          float wood=clamp(timber-varnish,0.,1.);
          float brass=0.;
          #ifdef PADUA_BRASS
            brass=1.;wood=0.;
          #endif
          #ifdef PADUA_IRON
            brass=1.;
          #endif
          #ifdef PADUA_MIXED
            brass=step(.5,C.r)*step(.151,C.g)*step(C.g,.492)*step(C.b,.169);
          #endif
          float mottle=1.+.39*clouds+.22*grit;
          #ifdef PADUA_STONE
            mottle+=.22*grain(uv*1.29);
          #endif
          float worn=clamp(mottle-.095*varnish,.48,1.4);
          float oak=.87+.115*veins+.28*g+.125*grit;
          diffuseColor.rgb*=mix(worn,oak,wood);
          // Texture on the near objects fades naturally through mip levels.
          float etch=smoothstep(.12,.31,grit)*brass;
        `)
        .replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          roughnessFactor=clamp(mix(roughnessFactor-.105*wood,.283+.17*etch,brass)+.14*grit,.17,1.);
        `)
        .replace('#include <metalnessmap_fragment>',`
          #include <metalnessmap_fragment>
          metalnessFactor=mix(metalnessFactor,.64,brass);
        `)
        .replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          normal=normalize(normal+(pits.rgb-.5)*mix(.092,.039,brass));
        `)
        .replace('#include <opaque_fragment>',`
          // Warm window reflections, a cool sky and a dark horizon give the
          // polished steel and lathed brass an environment even inside the loggia.
          vec3 E=normalize(vViewPosition);
          vec3 R=inverseTransformDirection(reflect(-E,normal),viewMatrix);
          float rim=pow(1.-clamp(dot(E,normal),0.,1.),3.);
          float daylight=smoothstep(-.1,.52,R.y);
          float arch=smoothstep(.08,.14,R.y)*(1.-smoothstep(.69,.8,R.y));
          float windowLight=arch*smoothstep(.23,.55,-R.z)*
            smoothstep(.21,.32,abs(sin(8.*R.x)));
          vec3 reflection=mix(vec3(.12,.045,.023),vec3(.32,.52,.79),daylight);
          reflection+=vec3(1.28,1.01,.67)*windowLight;
          reflection*=.81+.23*grit;
          #ifdef PADUA_IRON
            outgoingLight+=reflection*(.109+.425*rim)+vec3(.024,.02,.014)*grit;
          #else
            outgoingLight+=brass*sqrt(max(C,vec3(0.)))*reflection*(.31+.6*rim);
          #endif
          #include <opaque_fragment>
        `);
      };
      mat.defines={...mat.defines,['PADUA_'+finish.toUpperCase()]:1};
    });
  };

  // One indexed mesh per finish. The surface of revolution also works
  // around arbitrary axes, e.g. the tube and its concentric ornaments.
  function batch(){
    const points=[],colors=[],uvs=[],indices=[],palette=new Map();
    function vertex(p,tint,uv){
      if(!palette.has(tint))palette.set(tint,new T.Color(tint));
      const c=palette.get(tint);
      points.push(...p);
      colors.push(c.r,c.g,c.b);
      uvs.push(...(uv||[p[0],p[2]]));
      return points.length/3-1;
    }
    function face(tint,a,b,c,d,uv=[]){
      const i=vertex(a,tint,uv[0]);
      vertex(b,tint,uv[1]); vertex(c,tint,uv[2]);
      indices.push(i,i+1,i+2);
      if(d){vertex(d,tint,uv[3]);indices.push(i,i+2,i+3);}
    }
    function box(tint,x,y,z,w,h,l){
      const p=(i,j,k)=>[x+i*w*.5,y+j*h*.5,z+k*l*.5];
      for(const d of [-1,1]){
        face(tint,p(-1,d,-1),p(-1,d,1),p(1,d,1),p(1,d,-1));
        face(tint,p(d,-1,-1),p(d,1,-1),p(d,1,1),p(d,-1,1));
        face(tint,p(-1,-1,d),p(1,-1,d),p(1,1,d),p(-1,1,d));
      }
    }
    function spindle(tint,base,axis,profile,count=20){
      const n=xyz(...axis).normalize();
      const v=(abs(n.x)<.96?xyz(1,0,0):xyz(0,1,0)).cross(n).normalize();
      const u=n.clone().cross(v);
      const start=points.length/3;
      for(const [j,[height,radius,c=tint]] of profile.entries()){
        for(let i=0;i<count;i++){
          const a=i*TAU/count;
          const p=xyz(...base).addScaledVector(n,height)
            .addScaledVector(u,radius*cos(a)).addScaledVector(v,-radius*sin(a));
          const k=vertex(p.toArray(),c);
          if(j){
            const m=i===count-1?start+j*count:k+1;
            indices.push(k-count,m-count,k,k,m-count,m);
          }
        }
      }
    }
    function turn(tint,x,y,z,profile,count){
      spindle(tint,[x,y,z],[0,1,0],profile,count);
    }
    function rod(tint,a,b,radius,segments=8,r2=radius){
      const n=xyz(...b).sub(xyz(...a));
      spindle(tint,a,n.toArray(),[[0,radius],[n.length(),r2]],segments);
    }
    function paint(owner,properties={},unlit=false){
      if(!points.length)return;
      const geom=new T.BufferGeometry();
      geom.setIndex(indices);
      for(const [key,data,size] of [['position',points,3],['color',colors,3],['uv',uvs,2]]){
        geom.setAttribute(key,new T.Float32BufferAttribute(data,size));
      }
      geom.computeVertexNormals();
      const options={side:T.DoubleSide,vertexColors:true,...properties};
      const mesh=new T.Mesh(geom,unlit?new T.MeshBasicMaterial(options):new T.MeshStandardMaterial(options));
      mesh.castShadow=mesh.receiveShadow=!unlit;
      owner.add(mesh);
      return mesh;
    }
    return {face,box,turn,spindle,rod,paint};
  }

  function telescope(body,metal,glints){
    // Red leather, wood and gilt tooling inspired by Museo Galileo inv. 2428.
    // The tabletop mount and scale are artistic reconstructions.
    const angle=22*PI/180, s=sin(angle), c=cos(angle);
    const eye=[0,1.38,.55], direction=[0,s,-c];
    const at=(t,x=0,r=0)=>[x,eye[1]+t*s+r*c,eye[2]-t*c+r*s];
    function profile(part,color,sections){
      part.spindle(color,eye,direction,sections,36);
    }
    function band(t,width,r,color=gold){
      const d=min(.002,width*.23);
      const inner=min(r-.004,t<.12?.024:.041);
      profile(metal,color,[[t,inner,bronze],[t+d,r,rim],[t+width-d,r,color],[t+width,inner,bronze]]);
    }
    profile(body,ruby,[[.014,.025],[.118,.025],[.121,.042,wine],[.915,.042],[.918,.054,wine],[1.007,.054]]);
    profile(body,walnut,[[.003,.017],[.003,.036],[.011,.039],[.05,.039],[.06,.035],[.06,.026]]);
    profile(metal,bronze,[[0,.017],[0,.033,rim],[.003,.036],[.006,.036],[.007,.034]]);
    profile(metal,bronze,[[1.001,.055],[1.014,.056,gold],[1.02,.052,rim],[1.02,.041,bronze],[1.013,.037,patina]]);
    for(const [t,w,r] of [[.017,.006,.04],[.047,.006,.04],[.064,.01,.031],[.107,.022,.045],
      [.139,.004,.043],[.173,.007,.044],[.182,.002,.043],[.45,.004,.043],
      [.575,.004,.043],[.847,.002,.043],[.852,.006,.044],[.896,.003,.043],
      [.913,.022,.057],[.951,.004,.055],[.983,.004,.055],[.992,.009,.056]])band(t,w,r);
    // Punched gilt lozenges, fine fillets and tiny four-petalled flowers.
    for(const t of [.155,.878,.966]){
      const r=t>.9?.0544:.0424;
      for(let i=0;i<20;i++){
        const a=i*TAU/20;
        const p=(h,u)=>at(t+h,r*cos(a+u),r*sin(a+u));
        metal.face(gold,p(-.008,0),p(0,.097),p(.008,0),p(0,-.097));
        metal.face(rim,p(-.001,.128),p(.002,.158),p(-.001,.191));
      }
    }
    for(const t of [.224,.408,.618,.803])for(let i=0;i<8;i++){
      const a=i*PI/4;
      const p=(h,u)=>at(t+h,.0425*cos(a+u),.0425*sin(a+u));
      for(const sign of [-1,1]){
        metal.face(gold,p(0,0),p(sign*.008,.064),p(sign*.021,0),p(sign*.008,-.064));
        metal.face(gold,p(0,0),p(.003,sign*.126),p(0,sign*.23),p(-.003,sign*.126));
      }
    }
    for(const [t,r,d] of [[.001,.017,-1],[1.014,.038,1]]){
      profile(glints,0x0d1827,[[t,r,0x345564],[t+d*.00025,.8*r],[t+d*.0004,0,0x162233]]);
      for(const [x,y,size] of [[-.35,.43,.18],[.49,-.34,.066]]){
        const p=(u,v)=>at(t+d*.00062,(x+u*size)*r,(y+v*size)*r);
        glints.face(0xcbe4ef,p(-1,0),p(.1,.69),p(.91,.34),p(-.19,-.38));
      }
    }
    // Fine longitudinal seams in the leather sleeve and chasing at each end.
    for(const sign of [-1,1]){
      for(const angle of [-.55,.55]){
        const edge=t=>at(t,sign*.0422*cos(angle),.0422*sin(angle));
        body.rod(0x591f14,edge(.184),edge(.847),.0011,4);
      }
      for(let j=0;j<38;j++){
        const a=.24+j*.014;
        const edge=t=>at(t,sign*.0421,-.0008);
        metal.rod(0xd89f4d,edge(a),edge(a+.006),.00063,4);
      }
    }
    const center=at(.51), z=center[2], y=center[1];
    body.turn(wood,0,1,z,[[0,0],[0,.155],[.014,.16],[.028,.148],[.036,.122],[.042,.122],
      [.052,.11],[.071,.098],[.084,.065],[.11,.05],[.119,.057],[.132,.053],[.14,.04],
      [.165,.049],[.29,.032],[.305,.044],[.316,.043],[.326,.036],[.39,.029],[.405,.063],[.425,.068],[.428,0]],32);
    for(const [h,r] of [[.011,.16],[.042,.124],[.112,.061],[.309,.047],[.414,.07]]){
      metal.turn(gold,0,1+h,z,[[-.007,r-.006],[0,r,rim],[.006,r],[.009,r-.004]],32);
    }
    band(.467,.087,.052,bronze);
    band(.466,.011,.056);
    band(.544,.011,.056);
    metal.box(bronze,0,1.434,z,.171,.023,.049);
    const axle=[1,0,0];
    for(const sign of [-1,1]){
      const x=sign*.072;
      metal.box(gold,x,(1.435+y)/2,z,.023,y-1.435,.047);
      metal.spindle(bronze,center,axle,[[.045*sign,.026],[.063*sign,.042],[.084*sign,.042],
        [.09*sign,.037,gold],[.091*sign,.026,patina],[.097*sign,.026,gold],[.102*sign,.018,rim],[.102*sign,0]],24);
      body.box(patina,.1024*sign,y,z,.001,.004,.025);
    }
  }

  function desk(body,metal,grain){
    body.box(walnut,0,.932,0,2.19,.098,1.2);
    for(let i=0;i<8;i++){
      grain.box([0x914a28,0x834323,0x854223][i%3],0,.978,(i-3.5)*.155,2.24,.044,.154);
    }
    for(const [y,d,h,color] of [[.956,0,.009,woodLight],[.938,-.02,.012,gold],[.924,-.028,.018,wood],[.887,-.033,.029,walnut]]){
      (color===gold?metal:body).box(color,0,y,0,2.24+d,h,1.24+d);
    }
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const x=.936*sx,z=.48*sz;
      body.turn(wood,x,0,z,[[0,.08],[.044,.081],[.074,.052],[.105,.074],[.12,.086],[.15,.072],
        [.188,.053],[.5,.037],[.546,.074],[.585,.081],[.633,.07],[.697,.043],[.71,.068],[.76,.07]],14);
      body.box(wood,x,.813,z,.14,.174,.14);
      metal.turn(bronze,x,.715,z,[[0,.066],[.013,.074],[.021,.066]],14);
    }
    for(const s of [-1,1]){
      body.box(wood,0,.818,.481*s,1.84,.132,.092);
      body.box(wood,.937*s,.818,0,.098,.132,.957);
      body.box(walnut,.937*s,.243,0,.078,.076,.93);
    }
    body.box(walnut,0,.24,0,1.91,.083,.1);
  }

  function woodMap(){
    const w=512,h=256,data=new Uint8Array(w*h*4),random=randomNumbers(1592);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=TAU*x/w, b=TAU*y/h;
      const wave=sin(3*a+1.3*sin(b*7))*.41+1.8*sin(a-3*b);
      const level=220+13*sin(47*b+wave)+8*sin(86*b+2*wave)+18*random();
      const i=4*(y*w+x);
      data[i]=data[i+1]=data[i+2]=min(255,level);data[i+3]=255;
    }
    const map=new T.DataTexture(data,w,h);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.colorSpace=T.SRGBColorSpace;
    map.magFilter=T.LinearFilter;
    map.minFilter=T.LinearMipMapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
    return map;
  }

  // Draw ink and paper into a small sRGB texture. Coordinates follow the
  // page from its top edge. Planet positions illustrate successive views.
  function manuscript(){
    const random=randomNumbers(1610), w=768,h=512, data=new Uint8Array(w*h*4);
    const sepia=[56,30,21], red=[139,45,24];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=4*(y*w+x);
      const edge=min(x,abs(x-384),767-x,y,511-y);
      const q=11*random()-min(47,max(0,21-edge)*1.6)-max(0,29-abs(x-384))*2;
      data[i]=235+q;data[i+1]=212+q;data[i+2]=161+q;data[i+3]=255;
    }
    function dot(x,y,r=1,color=sepia,alpha=.92){
      for(let j=Math.floor(y-r);j<=y+r;j++)for(let k=Math.floor(x-r);k<=x+r;k++){
        if((k-x)*(k-x)+(j-y)*(j-y)>r*r)continue;
        const i=(j*w+k)*4;
        for(let n=0;n<3;n++)data[i+n]=mix(data[i+n],color[n],alpha);
      }
    }
    function line(x,y,u,v,r=1,color=sepia,alpha=.9){
      const steps=max(abs(u-x),abs(v-y),1);
      for(let i=0;i<=steps;i++)dot(mix(x,u,i/steps),mix(y,v,i/steps),r,color,alpha);
    }
    function ring(x,y,radius,r=1){
      for(let j=0;j<radius*7;j++){
        const a=TAU*j/(radius*7);
        dot(x+radius*cos(a),y+radius*sin(a),r);
      }
    }
    const letters={
      L:'000666',V:'003660',N:'06006660',A:'063066 1454',I:'1050 3036 1656',
      O:'204062644626040220',S:'601002645606',X:'0066 0660',
      M:'0600336066',D:'00064664624000',C:'601002041666',T:'0060 3036',E:'60000666 0353'
    };
    function title(word,x,y,scale=1){
      for(const [i,char] of Array.from(word).entries())for(const path of letters[char].split(' ')){
        const px=j=>x+((i-word.length*.5)*26+4+3*Number(path[j]))*scale;
        const py=j=>y+3*scale*Number(path[j+1]);
        for(let j=2;j<path.length;j+=2)line(px(j-2),py(j-2),px(j),py(j),.56+scale*.77,red);
      }
    }
    for(const x of [192,576]){
      for(const d of [-1,1]){
        line(x+d*163,27,x+d*163,485,.7,red,.67);
        line(x-162,256+d*226,x+162,256+d*226,.74,red,.71);
        for(const y of [30,482])dot(x+d*163,y,3,red);
      }
      for(const y of [77,79])line(x-149,y,x+149,y,.8,red);
      line(x-143,389,x+143,389,.86,red);
      for(const d of [-1,1]){
        line(x+62*d,432,x+130*d,432,.8,red);
        dot(x+57*d,432,2.24,red);
      }
    }
    title('LVNA',192,44);title('IOVIS',576,44);
    title('MONTES',192,426,.68);title('MDCX',576,425,.82);
    const cx=192,cy=230,r=121;
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
      const d=r*r-x*x-y*y;
      if(d<0)continue;
      const z=sqrt(d);
      const light=(x+.27*z+.16*y)/r;
      const grain=.08*random()+.073*sin(x*.087+sin(y*.13))*cos(.08*y);
      const shade=light<0?.78+.09*sin((x-y)*1.25):max(0,.48-.46*light);
      dot(cx+x,cy+y,.65,sepia,min(.95,max(0,shade+grain)));
    }
    for(let i=0;i<101;i++){
      const x=(random()-.5)*217,y=(random()-.5)*211,l=2+12*random()**3;
      if(Math.hypot(x,y)+l>118)continue;
      dot(cx+x+1,cy+y,l+1,[255,234,195],.36);
      dot(cx+x,cy+y,l,sepia,.5);
      dot(cx+x-1,cy+y,l*.64,[226,193,149],.55);
    }
    ring(cx,cy,r,1.35);ring(cx,cy,r+3,.76);
    // 7, 8, 10 and 13 January 1610, east on the left. Distances are
    // illustrative. The counts follow Sidereus Nuncius, figs. 1–3 and 6.
    for(const [j,moons] of [[-74,-43,69],[36,68,100],[-36,-67],[-82,43,75,105]].entries()){
      const x=600,y=125+j*71;
      title(['VII','VIII','X','XIII'][j],449,y-5,.51);
      line(x-104,y,x+122,y,.64,sepia,.28);
      ring(x,y,17,1.5);ring(x,y,14,.78);
      for(let i=-1;i<2;i++)line(x-12,y+i*6,x+12,y+i*6,.85,sepia,.63);
      for(const dx of moons){
        for(let k=0;k<4;k++){
          const a=k*PI/4,l=k%2?6:9;
          line(x+dx-l*sin(a),y-l*cos(a),x+dx+l*sin(a),y+l*cos(a),1.48);
        }
      }
    }
    const map=new T.DataTexture(data,w,h);
    map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.anisotropy=4;
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
    return map;
  }

  function books(room,body,metal){
    const page=batch(),x=.54,z=.23;
    body.box(wine,x,1.007,z,.555,.014,.384);
    for(const side of [-1,1]){
      const X=x+side*.135;
      body.box(0xd8b375,X,1.023,z,.266,.023,.36);
      for(let i=0;i<4;i++)body.box(0x966b43,X,1.017+i*.004,z,.267,.0008,.361);
      for(let j=0;j<22;j++){
        const a=j/22,b=(j+1)/22;
        const p=(u,v)=>[x+side*u*.27,1.034+.014*sin(u**.61*PI),z+v*.18];
        const U=u=>.5+u*.5*side;
        page.face(0xffffff,p(a,-1),p(a,1),p(b,1),p(b,-1),[[U(a),0],[U(a),1],[U(b),1],[U(b),0]]);
      }
    }
    body.box(ruby,x,1.015,.449,.017,.002,.094);
    const leaf=page.paint(room,{map:manuscript(),roughness:.89});
    leaf.castShadow=false;
    leaf.receiveShadow=false;
    for(const [i,tint] of [wine,0x224e4b].entries()){
      const X=-.765+i*.043,Y=1+i*.084,Z=-.289+i*.017,W=.451-.052*i;
      for(const dy of [.005,.079])body.box(tint,X,Y+dy,Z,W,.01,.352);
      body.box(0xdab580,X,Y+.042,Z,W-.019,.065,.327);
      body.box(tint,X,Y+.042,Z+.164,W,.069,.033);
      for(const d of [-.44,-.39,-.19,.19,.39,.44])metal.box(bronze,X+d*W,Y+.042,Z+.18,.009,.077,.009);
      metal.box(gold,X,Y+.042,Z+.182,.131,.039,.003);
      body.box(walnut,X,Y+.042,Z+.184,.12,.029,.002);
      for(const d of [-1,1]){
        metal.box(gold,X,Y+.085,Z+d*.148,W-.053,.002,.003);
        metal.box(gold,X+d*(W*.5-.026),Y+.085,Z,.003,.002,.298);
      }
    }
    // Inkwell and a split, curved goose quill.
    body.turn(0x17312e,.888,1,-.503,[[0,.061],[.015,.073],[.073,.067],[.094,.044],[.128,.043],[.128,.029],[.108,.028],[.108,0,ink]],12);
    for(const y of [1.013,1.116])metal.turn(bronze,.888,y,-.503,[[0,y>1.1?.049:.075],[.012,y>1.1?.049:.075]],12);
    const quill=t=>[.888+t*.096+.04*t*t,1.1+t*.412,-.503-.186*t];
    for(let i=0;i<32;i++){
      const a=i/32,b=(i+1)/32;
      body.rod(0xd6ab6f,quill(a),quill(b),.004-.0024*a,5);
      if(i<8)continue;
      for(const d of [-1,1]){
        const edge=t=>offset(quill(t),d*.038*sin(PI*(t-.25)/.75)**.68,.043*(1-t),.018*d*(1-t));
        body.face(d<0?0xffeabc:0xc8ac78,quill(a),edge(a),edge(b-(i%4?.002:.019)),quill(b));
      }
    }
  }

  function starChart(body,metal){
    const x=.48,z=-.259;
    body.turn(0x1d3a49,x,1,z,[[0,.207],[.016,.206],[.016,0]],56);
    metal.turn(bronze,x,1,z,[[0,.213],[.006,.219],[.018,.218,rim],[.023,.206],[.021,.198,gold],[.014,.197]],56);
    const p=(r,a)=>[x+r*cos(a),1.0163,z+r*sin(a)];
    for(let j=0;j<72;j++){
      const a=j*TAU/72,b=(j+1)*TAU/72;
      for(const r of [.071,.126,.18]){
        metal.face(gold,p(r,a),p(r,b),p(r+.0014,b),p(r+.0014,a));
      }
      const r=j%6?.19:.182;
      metal.face(rim,p(.198,a),p(.198,a+.009),p(r,a+.009),p(r,a));
    }
    const random=randomNumbers(110);
    for(let i=0;i<141;i++){
      const star=p(.175*sqrt(random()),TAU*random());
      const d=.0013+.0031*random()**4;
      metal.face(rim,offset(star,-d,0,0),offset(star,0,0,-d),offset(star,d,0,0),offset(star,0,0,d));
    }
    const a=offset(p(.182,2.62),0,.006,0),b=offset(p(.182,2.62+PI),0,.006,0);
    metal.rod(gold,a,b,.0055,6);
    metal.turn(gold,x,1.016,z,[[0,.013],[.012,.013],[.017,.009,rim],[.019,0]],12);
  }

  const candleX=-.666,candleZ=.336;
  function candlestick(body,metal){
    const x=candleX,z=candleZ;
    metal.turn(bronze,x,1,z,[[0,0],[0,.109],[.011,.121,gold],[.026,.114],[.036,.098],
      [.052,.057],[.057,.024],[.129,.018],[.139,.039,gold],[.154,.043],[.169,.027],
      [.19,.023],[.195,.076],[.207,.078,rim],[.205,.025]],28);
    body.turn(0xffde99,x,1.199,z,[[0,.025],[.038,.031],[.201,.029],[.209,.027],[.198,.015],[.195,0]],24);
    for(let i=0;i<8;i++){
      body.turn(0xf6c781,x+.028*cos(i*2.4),1.403,z+.028*sin(i*2.4),
        [[-.055-.042*sin(i*3.7),0],[-.049-.042*sin(i*3.7),.005],[0,.003]],6);
    }
    body.rod(black,[x,1.395,z],[x+.002,1.418,z],.002);
  }

  function candlelight(room){
    const x=candleX,z=candleZ;
    const fire=batch();
    fire.turn(0xffea78,0,0,0,[[0,.002,0xff7031],[.012,.012],[.024,.014,0xfffede],
      [.043,.009,0xfff7ac],[.074,.001,0xff9c39]],16);
    const flame=fire.paint(room,{},true);
    flame.position.set(x,1.407,z);
    const glow=new T.PointLight(0xffae56,2.3,3.5,1.82);
    glow.position.set(x,1.449,z);
    // The wick is fixed. Only brightness changes, so the six faces need one
    // render per cut. Keep the wax itself outside the shadow near plane.
    glow.castShadow=true;
    glow.shadow.mapSize.set(256,256);
    glow.shadow.camera.near=.098;
    glow.shadow.camera.far=3.5;
    glow.shadow.camera.updateProjectionMatrix();
    glow.shadow.autoUpdate=false;
    glow.shadow.needsUpdate=true;
    glow.shadow.normalBias=.0018;glow.shadow.bias=-.0034;
    const halo=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const d=Math.hypot((i%64)-31.5,Math.floor(i/64)-31.5)/32;
      halo.set([255,146,41,184*max(0,1-d)**4],i*4);
    }
    const map=new T.DataTexture(halo,64,64);
    map.magFilter=T.LinearFilter;map.needsUpdate=true;
    const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    sprite.position.copy(glow.position);
    room.add(glow,sprite);
    return t=>{
      const flicker=1+.051*sin(11.2*t)+.042*sin(15.13*t)+.029*cos(31*t);
      glow.intensity=2.9*flicker;
      sprite.scale.setScalar(.64*flicker);
      flame.rotation.z=.14*sin(4.34*t)+.082*cos(12*t);
      flame.scale.y=flicker;
    };
  }

  function terrace(stone){
    const random=randomNumbers(1630),sand=0xc8a98b,edge=0xd4b99a;
    const tile=[0x976454,0xab7055,0xaa6c4e,0x9e6351,0x995d4a];
    stone.box(0x745141,0,-8.02,0,8,16,8);
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
      const x=(i-7.5)*.5,z=(j-7.5)*.5;
      stone.box(tile[Math.floor(random()*tile.length)],x,-.023,z,.493,.046,.493);
    }
    for(const s of [-1,1])for(const swap of [false,true]){
      const block=(color,x,y,w,h,d)=>{
        const z=s*3.87;
        if(swap)stone.box(color,z,y,x,d,h,w);
        else stone.box(color,x,y,z,w,h,d);
      };
      block(0x997565,0,.15,7.85,.34,.25);
      block(edge,0,.33,7.86,.068,.3);
      block(sand,0,.664,7.86,.09,.26);
      block(edge,0,.728,7.89,.052,.336);
      for(let i=-10;i<=10;i++){
        const a=i*.366;
        if(i%5===0){
          block(sand,a,.52,.24,.34,.31);
          block(edge,a,.749,.31,.056,.37);
        }else{
          const x=swap?s*3.87:a,z=swap?a:s*3.87;
          stone.turn(sand,x,.36,z,[[0,.079],[.035,.078],[.103,.049],[.16,.06],[.216,.038],[.27,.076]],8);
        }
      }
      stone.box(sand,3.87*s,.41,3.87*(swap?1:-1),.39,.84,.39);
    }
  }

  // Keep the roofline beneath the optical axis. Beyond the parapet the
  // houses recede in broken rings, with a separate unlit batch for windows.
  function skyline(room){
    const city=batch(),lights=batch(),random=randomNumbers(1545),flares=[];
    const plaster=[0xc2977c,0xd4aa7d,0xa1796a,0xb78464,0x997474], stone=0xc8a087;
    const roof=[0x804137,0x93492c,0x713735,0x995343];
    function windowGlass(p,x,y,w,h,lit){
      const batch=lit?lights:city, color=lit?(random()<.42?0xffdfa3:0xf69340):0x14161b;
      const loc=p(x,y+h/2);
      // Deep window surrounds and thin cross-mullions in the glass.
      const frame=0x402e27;
      for(const d of [-1,1])city.rod(frame,p(x+d*w,y),p(x+d*w,y+h),.045,4);
      city.rod(stone,p(x-w-.071,y),p(x+w+.071,y),.064,5);
      for(const d of [-1,1]){
        const a=x+.021*d,b=x+(w-.021)*d;
        batch.face(color,p(a,y),p(b,y),p(b,y+h*.61),p(a,y+h*.61));
        batch.face(color,p(a,y+h*.642),p(b,y+h*.642),p(b,y+h),p(a,y+h));
      }
      if(lit)flares.push(loc[0]*.977,loc[1],loc[2]*.977);
      if(w>.22){
        for(let k=0;k<5;k++){
          const q=i=>p(x+w*cos(i*PI/5),y+h+w*sin(i*PI/5));
          batch.face(color,p(x,y+h),q(k),q(k+1));
        }
      }
    }
    function house(x,z,y,w,d){
      const tile=roof[Math.floor(random()*roof.length)];
      city.box(plaster[Math.floor(random()*plaster.length)],x,y-7,z,w,14,d);
      const ridge=y+.29*d;
      for(const s of [-1,1]){
        const u=x-w*.5-.13,v=x+w*.5+.13,k=z+s*(d*.5+.18);
        city.face(tile,[u,y,k],[v,y,k],[v,ridge,z],[u,ridge,z]);
        if(Math.hypot(x,z)<32){
          for(let j=0;j<13;j++){
            const a=mix(u,v,j/13);
            city.rod(0x582f29,[a,y,k],[a,ridge,z],.038,4);
          }
          city.rod(0xd49a76,[u,ridge,z],[v,ridge,z],.082,5);
        }
        const a=x+s*w*.5;
        city.face(stone,[a,y,z-d*.5],[a,ridge,z],[a,y,z+d*.5]);
      }
      city.box(0x6c4338,x,y-.09,z,w+.25,.2,d+.26);
      city.box(0xc5836d,x,y-.25,z,w+.106,.149,d+.14);
      city.box(0xb29381,x,y-2.561,z,w+.142,.117,d+.141);
      if(random()>.57){
        city.box(0xa37362,x+w*.24,ridge-.26,z-.51,.49,1.8,.55);
        city.box(stone,x+w*.24,ridge+.53,z-.51,.65,.21,.71);
      }
      const front=abs(z)>abs(x),span=front?w:d,count=Math.floor(span/1.23);
      const p=(u,v)=>front?[x+u,v,z-Math.sign(z)*(d*.5+.02)]:[x-Math.sign(x)*(w*.5+.02),v,z+u];
      for(let j=0;j<2;j++)for(let i=0;i<count;i++){
        windowGlass(p,span*((i+.5)/count-.5),y-1.8-j*2.12,.218,1.04,random()<.38);
      }
    }
    for(const [radius,count,level] of [[14,13,-4.22],[24,23,-2.58],[36,35,-1.96],[52,48,-.76]]){
      for(let j=0;j<count;j++){
        const a=(j+.48)*TAU/count,r=radius+random()*3.2;
        house(sin(a)*r,-cos(a)*r,level+random()*2.56,4+random()*2.61,4+random()*2.9);
      }
    }
    function tower(x,z,y){
      city.box(0xbe8060,x,y-7,z,2.92,14,2.92);
      for(const h of [y-3.8,y-.53,y-.33,y+1.84,y+2.04]){
        city.box(stone,x,h,z,3.26,.164,3.26);
      }
      for(const d of [-1,1]){
        for(const swap of [true,false]){
          const front=(u,v)=>swap?[x+1.48*d,v,z+u]:[x+u,v,z+1.48*d];
          for(const i of [-1,0,1]){
            windowGlass(front,.868*i,y+.02,.304,1.18,true);
            const [a,b,c]=front(.868*i-.4,y+.8);
            city.box(stone,a,b,c,.15,1.97,.15);
            city.box(stone,a,b+.75,c,.23,.184,.23);
            city.box(stone,a,b-.72,c,.227,.175,.227);
          }
        }
        const u=x+d*1.68;
        city.face(0x494343,[u,y+2.13,z-1.68],[u,y+2.13,z+1.68],[x,y+4.76,z]);
        city.face(0x54433c,[x-1.68,y+2.13,z+d*1.68],[x+1.68,y+2.13,z+d*1.68],[x,y+4.76,z]);
      }
      city.turn(gold,x,y+4.64,z,[[0,.13],[.18,.17],[.26,.048],[.88,.041]],8);
      const Y=y-2.05,Z=z+1.5;
      city.spindle(stone,[x,Y,Z],[0,0,1],[[0,1.08],[.054,1.08],[.072,.89,gold],[.076,.88,0x263746],[.077,0,0x263746]],24);
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        city.rod(gold,[x+.69*sin(a),Y+.69*cos(a),Z+.09],[x+.83*sin(a),Y+.83*cos(a),Z+.09],.036,4);
      }
      city.rod(gold,[x-.15,Y-.08,Z+.1],[x+.56,Y+.32,Z+.1],.054,4);
      city.rod(gold,[x,Y,Z+.1],[x-.37,Y+.25,Z+.1],.064,4);
    }
    function dome(x,z,y,r){
      const copper=0x57847b;
      city.turn(stone,x,y,z,[[-14,r*.87],[0,r*.87],[.16,r*.96],[.25,r*.98]],16);
      const arc=[];
      for(let i=0;i<=8;i++){
        const a=i*PI/16;
        arc.push([.22+1.03*r*sin(a),r*cos(a)]);
      }
      city.turn(copper,x,y,z,arc,24);
      for(let i=0;i<12;i++){
        const a=TAU*i/12;
        const at=j=>[x+cos(a)*arc[j][1],y+arc[j][0],z+sin(a)*arc[j][1]];
        for(let j=0;j<8;j++)city.rod(0x9b9777,at(j),at(j+1),.047,4);
        const side=(u,v)=>[x+.882*r*cos(a)-u*sin(a),v,z+.882*r*sin(a)+u*cos(a)];
        windowGlass(side,0,y-1.36,.185,.9,random()<.8);
      }
      city.turn(stone,x,y+1.03*r,z,[[0,.13*r],[.28,.145*r],[.9,.145*r],[.96,.2*r],[1.34,.04],[1.84,.024]],12);
    }
    tower(-10,-29,3.8);tower(23,-15,2.2);tower(-28,13,1.9);tower(8,37,3.8);
    dome(11,-32,2.64,3.67);dome(6.7,-29,1.33,2.26);dome(15.7,-30,1.17,2.42);
    dome(-34,-13,2,3.74);dome(21,17,1.12,3.2);
    const distant=city.paint(room,{roughness:.95,color:0x6b80a4});
    distant.material.userData.finish='stone';
    distant.castShadow=distant.receiveShadow=false;
    lights.paint(room,{color:0xffe8bd,fog:false},true);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(flares,3));
    room.add(new T.Points(geo,new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*p;
          gl_PointSize=clamp(2350./max(.01,-p.z),8.,165.);
        }`,
      fragmentShader:`
        void main(){
          float r=length(gl_PointCoord-.5);
          gl_FragColor=vec4(1.,.156,.0057,.355*exp(-r*10.));
          #include <colorspace_fragment>
        }`
    })));
  }

  // Soft contact under props keeps the scene grounded with shadows disabled.
  function contact(room){
    const areas=batch(),data=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const d=Math.hypot((i%64)-31.5,Math.floor(i/64)-31.5)/32;
      data[i*4+3]=182*max(0,1-d*d)**2;
    }
    const map=new T.DataTexture(data,64,64);
    map.magFilter=T.LinearFilter;map.needsUpdate=true;
    const spot=(x,z,w,h,y=1.001)=>areas.face(0x000000,
      [x-w,y,z-h],[x-w,y,z+h],[x+w,y,z+h],[x+w,y,z-h],[[0,0],[0,1],[1,1],[1,0]]);
    spot(0,.08,.274,.274);spot(candleX,candleZ,.204,.204);spot(.888,-.503,.14,.14);
    spot(.48,-.259,.34,.34);
    spot(.54,.23,.434,.331);spot(-.765,-.29,.389,.316);
    for(const x of [-.936,.936])for(const z of [-.48,.48])spot(x,z,.218,.218,.002);
    spot(0,0,1.73,1.07,.001);
    areas.paint(room,{map,transparent:true,depthWrite:false,side:T.FrontSide},true);
  }

  function rooftop(){
    const room=new T.Group(),body=batch(),metal=batch(),grain=batch(),glints=batch();
    desk(body,metal,grain);
    telescope(body,metal,glints);
    books(room,body,metal);
    starChart(body,metal);
    candlestick(body,metal);
    const stone=batch();
    terrace(stone);
    stone.paint(room,{roughness:.91}).material.userData.finish='stone';
    skyline(room);
    contact(room);
    body.paint(room,{roughness:.81});
    metal.paint(room,{roughness:.32,metalness:.41}).material.userData.finish='brass';
    grain.paint(room,{map:woodMap(),roughness:.63});
    glints.paint(room,{},true);
    return room;
  }

  // The same terrace appears on the cover and in two chapters. Keep the CPU
  // geometry and drawings between cuts. Only the candle is time-dependent.
  let pattern;
  window.galileoWorkshop={batch,skyline,woodMap,manuscript};
  window.makeObservatory=function makeObservatory(){
    if(!pattern)pattern=rooftop();
    const room=pattern.clone();
    room.userData.animate=candlelight(room);
    room.userData.animate(0);
    return room;
  };
})();
