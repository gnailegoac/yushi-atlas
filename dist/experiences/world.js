(() => {
  'use strict';
  const T = THREE, PI = Math.PI, TAU = 2*PI;
  const {sin, cos, min, max, abs, pow} = Math;
  const {smoothstep} = T.MathUtils;
  const V = (...xyz) => new T.Vector3(...xyz);
  const C = color => new T.Color(color);

  // Draw large collections of rigid, flat-coloured props in one call, in their parent's space.
  window.mergeStatic = function mergeStatic(group) {
    group.updateWorldMatrix(true, true);
    const inverse = group.matrixWorld.clone().invert();
    const matrix = new T.Matrix4(), vertex = V(), rgb = C();
    const source = [], geometries = new Set(), materials = new Set();
    let count = 0;
    group.traverse(node => {
      if (!node.isMesh || node.isSkinnedMesh || node.isInstancedMesh || node.material.transparent ||
          node.material.map || !node.material.color) return;
      source.push(node);
      count += node.geometry.index?.count || node.geometry.attributes.position.count;
    });
    if (!count) return group;
    const points = new Float32Array(3*count), colours = new Float32Array(3*count);
    let cursor = 0;
    for (const mesh of source) {
      matrix.multiplyMatrices(inverse, mesh.matrixWorld);
      const {index, attributes: {position, color}} = mesh.geometry;
      for (let n = 0; n < (index?.count || position.count); n++) {
        const i = index ? index.getX(n) : n;
        vertex.fromBufferAttribute(position,i).applyMatrix4(matrix).toArray(points,cursor);
        rgb.copy(mesh.material.color);
        if (color) rgb.setRGB(rgb.r*color.getX(i), rgb.g*color.getY(i), rgb.b*color.getZ(i));
        rgb.toArray(colours,cursor);
        cursor += 3;
      }
      geometries.add(mesh.geometry);
      materials.add(mesh.material);
      mesh.removeFromParent();
    }
    for (const item of [...geometries,...materials]) item.dispose();
    const combined = triangles(points, colours, true);
    combined.castShadow = true;
    group.add(combined);
    return group;
  };
  function triangles(vertices, colours, lit) {
    const mesh = new T.BufferGeometry();
    mesh.setAttribute('position', new T.Float32BufferAttribute(vertices,3));
    mesh.setAttribute('color', new T.Float32BufferAttribute(colours,3));
    if (lit) mesh.computeVertexNormals();
    const material = lit ? new T.MeshStandardMaterial({flatShading:true}) : new T.MeshBasicMaterial();
    material.vertexColors = true;
    material.side = T.DoubleSide;
    const body = new T.Mesh(mesh,material);
    body.receiveShadow = lit;
    return body;
  }
  function randomSource(seed) {
    return () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296);
  }

  const palettes = {
    // zenith, horizon, sunlight, solar bearing, skylight, bounce, ground, range, snow, key, ambient
    pass:   [0x103451,0xffb16a,0xffc46d,[60,19,41],0xc8e1ff,0xa58376,0xc48047,0x31405c,0xffe6d2,4.15,1.15],
    gate:   [0x4e95ae,0xffdfac,0xffdda1,[-20,17,13],0xfff6eb,0x988385,0xb78c60,0x587787,0xffefcc,3.0,1.56],
    camp:   [0x131e42,0xc27e76,0xffb068,[-33,6,-80],0x9eb8ee,0x5b4756,0x726d43,0x313c5a,0x9a93a9,1.25,1.3],
    pasture:[0x295a83,0xffeacd,0xffda92,[-55,36,29],0xe1eeff,0x827876,0xb29756,0x345675,0xfff8ec,3.0,1.6],
    escape: [0x23557e,0xf7bc86,0xffcf93,[68,19,-24],0xf7f2ed,0x8d7a8d,0xb68b55,0x465672,0xffecd2,3.3,1.55],
    oasis:  [0x3a86aa,0xffecc1,0xffedc3,[35,43,-4],0xdff5ff,0xb79d76,0xc19d6d,0x4a6c78,0xfffbeb,2.96,1.42],
    market: [0x439ab0,0xffe2b8,0xffdfaf,[-25,29,16],0xfcf2de,0xaf8a74,0xc49565,0x677a82,0xfff5ca,3.05,1.7],
    snow:   [0x476381,0xe1eff8,0xffddbc,[25,18,-54],0xe6f7ff,0x9eafc4,0xc0d2e4,0x4c6587,0xffffff,2.18,1.83],
    hall:   [0xb5795a,0xffe3ab,0xffcd8e,[-20,6,5],0xffebcc,0x664459,0x9e7d53,0x716978,0xffdbb0,3.6,1.4]
  };
  // The sky is evaluated in camera space at infinity. Sun, cirrus and fog share one light direction.
  function skyDome(palette,night,texture) {
    const [zenith,haze,light,sun] = palette;
    const mat = new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      uniforms:{fieldMap:{value:texture},windTime:{value:0},topSky:{value:C(zenith)},horizon:{value:C(haze)},sun:{value:V(...sun).normalize()},
        tint:{value:C(light)},night:{value:night?1:0}},
      vertexShader: 'varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: [
        'uniform sampler2D fieldMap; uniform float windTime; uniform vec3 topSky,horizon,sun,tint; uniform float night; varying vec3 ray;',
        'float hash(vec2 p){ vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}',
        'float noise(vec2 p){vec2 i=floor(p),v=fract(p);v=v*v*(3.-2.*v);return mix(mix(hash(i),hash(i+vec2(1,0)),v.x),mix(hash(i+vec2(0,1)),hash(i+1.),v.x),v.y);}',
        'void main(){vec3 d=normalize(ray);float y=max(0.,d.y);float r=distance(d,sun);',
        'vec3 c=mix(horizon,topSky,1.-exp(-y*(4.8+night*4.)));',
        'vec2 p=d.xz/(y+.075)*vec2(.081,.21)+vec2(windTime*.0025,0.);',
        'float wisps=texture2D(fieldMap,p*2.7+windTime*.0009).r;',
        'float w=.68*texture2D(fieldMap,p+wisps*.022).r+.24*wisps+.08*texture2D(fieldMap,p*8.).r;',
        'vec3 cloud=mix(tint,vec3(.32,.18,.26),night)*(.61+.38*wisps+.45*exp(-r*5.));',
        'c=mix(c,cloud,.65*smoothstep(.47,.73,w)*smoothstep(.0,.15,y));',
        'c+=tint*(.49*exp(-r*4.)+1.2*exp(-r*23.)+3.*(1.-smoothstep(.031,.033,r)));',
        'if(night>0.){vec2 s=d.xz/(y+.2)*270.;c+=step(.997,hash(floor(s)))*smoothstep(.2,.45,y)*(1.-smoothstep(.05,.43,length(fract(s)-.5)));}',
        'gl_FragColor=vec4(c,1.);',
        '#include <colorspace_fragment>',
        '}'
      ].join('\n')
    });
    const mesh = new T.Mesh(new T.SphereGeometry(460,40,24),mat);
    mesh.renderOrder=-2;
    return mesh;
  }

  // A tileable fractal field shared by the cloud layers, rock strata and
  // wind-scoured ground. Mipmapping keeps distant grain stable in motion.
  let field;
  function terrainField() {
    const size=256;
    if (!field) {
      const rand=randomSource(991), data=new Uint8Array(size*size*4);
      const grid=Float32Array.from({length:size*size},rand);
      for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
        const k=j*size+i;
        let sum=0;
        for(let s=32;s>=1;s/=2) {
          const x=i-i%s,y=j-j%s,x1=(x+s)%size,y1=(y+s)%size;
          const u=smoothstep(i-x,0,s),v=smoothstep(j-y,0,s);
          const a=grid[y*size+x]*(1-u)+grid[y*size+x1]*u;
          const b=grid[y1*size+x]*(1-u)+grid[y1*size+x1]*u;
          sum+=((a*(1-v)+b*v)-.5)*Math.sqrt(s/32);
        }
        data[k*4]=Math.min(255,max(0,128+sum*107));
        data[k*4+1]=grid[k]*255;
        data[k*4+2]=Math.min(255,max(0,128+sum*70+(rand()-.5)*104));
        data[k*4+3]=255;
      }
      field=data;
    }
    const map=new T.DataTexture(field,size,size);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.generateMipmaps=true;
    map.magFilter=T.LinearFilter;
    map.minFilter=T.LinearMipmapLinearFilter;
    map.needsUpdate=true;
    return map;
  }

  function surface(mesh,texture,rock=false) {
    const mat=mesh.material;
    mat.customProgramCacheKey=()=>rock?'stone':'trail';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.fieldMap={value:texture};
      shader.vertexShader='varying vec3 land;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nland=position;');
      shader.fragmentShader='varying vec3 land; uniform sampler2D fieldMap;\n'+shader.fragmentShader.replace(
        '#include <color_fragment>', '#include <color_fragment>\n'+(rock?`
          vec2 st=vec2(land.x+land.z*.6,land.y+land.z*.17-land.x*.26);
          vec3 slate=texture2D(fieldMap,st*vec2(.08,.13)).rgb;
          float cut=texture2D(fieldMap,land.xz*.067+slate.r*.034).r;
          diffuseColor.rgb*=.54+.53*cut+.29*slate.r+.14*slate.b;
        `:`
          vec3 soil=texture2D(fieldMap,land.xz*.093).rgb;
          vec3 sand=texture2D(fieldMap,land.xz*vec2(.44,.83)+.026*soil.rr).rgb;
          float wind=texture2D(fieldMap,land.xz*vec2(.041,.49)+vec2(0.,soil.r*.21)).r;
          float mark=min(abs(abs(land.x+.045*sin(.51*land.z))-.86),.45);
          float rut=(1.-smoothstep(.045,.16,mark))*(.32+.68*soil.r);
          diffuseColor.rgb*=.57+.41*soil.r+.21*sand.b+.18*wind+.125*soil.g-.146*rut;
          diffuseColor.rgb+=vec3(.05,.029,.018)*(soil.r-.5);
        `));
    };
    return mesh;
  }

  // Ridgelines have a shared, continuous profile, with narrow spurs
  // descending from the snow line into the warmer, hazier valleys.
  function mountains(palette, texture, high, snowPass) {
    const points=[], colours=[], faces=[], sun=V(...palette[3]).normalize();
    const base=C(palette[7]), snow=C(palette[8]), mist=C(palette[1]), tint=C(palette[2]);
    const cols=896,rows=12,rand=randomSource(41074);
    const rough=Float32Array.from({length:1024},rand);
    // Fractal displacement along a closed contour. Every octave wraps
    // exactly once at the seam and the two distant ranges are independent.
    function ridge(f,period,offset){
      const x=f*period;
      const i=Math.floor(x),j=((i%period)+period)%period;
      return rough[offset+j]*(1-x+i)+rough[offset+(j+1)%period]*(x-i);
    }
    for(let ring=0;ring<3;ring++) {
      const start=points.length/3,phase=ring*4.17;
      const ridgeHeight=[high?19:13,high?(snowPass?61:38):30,high?(snowPass?89:66):44][ring];
      for(let j=0;j<=rows;j++) {
        const u=j/rows;
        for(let i=0;i<cols;i++){
          const theta=i*TAU/cols;
          const a=theta+.009*sin(u*3+theta*9+phase)+.002*sin(u*8+theta*24);
          const offset=ring*89;
          const t=i/cols+.0012*sin(theta*14+phase+u*5.2)+.0005*sin(theta*67+u*7);
          const bulk=.43*ridge(t,22,offset)+.26*ridge(t,55,offset+24);
          const crags=.145*ridge(t,125,offset+83)+.083*ridge(t,251,offset+191)+.048*ridge(t,534,offset+278);
          const r=[79,143,197][ring]+u*54+6*sin(theta*14+phase)+3.8*cos(t*TAU*39+u*1.1);
          const h=pow(u,1.35)*ridgeHeight*(.13+.96*(bulk+crags))-4+u*.65*sin(321*t*TAU+u*8);
          points.push(r*sin(a),h,-r*cos(a));
          if(!j)continue;
          const p=start+j*cols+i,q=start+j*cols+(i+1)%cols;
          faces.push(p-cols,p,q,p-cols,q,q-cols);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    const normal=V(),v=V(),shade=C(),face=C();
    for(let i=0;i<points.length/3;i++){
      const ring=Math.floor(i/(cols*(rows+1)));
      v.fromBufferAttribute(geo.attributes.position,i);
      normal.fromBufferAttribute(geo.attributes.normal,i);
      if(normal.y<0)normal.negate();
      const glow=pow(max(0,v.normalize().dot(sun)),14);
      const h=points[i*3+1], lit=max(0,normal.dot(sun));
      const frost=ring?smoothstep(h+normal.y*15+3*sin(points[i*3]*1.4+h*.7),snowPass?39:36,snowPass?55:48):0;
      const veil=.039+.105*ring+.28*glow+.24*max(0,1-h/32);
      shade.copy(base).lerp(snow,.60*frost).multiplyScalar(.39+.48*normal.y+.17*ring);
      face.copy(tint).multiply(snow).multiplyScalar(.17+.64*frost);
      shade.add(face.multiplyScalar(.89*lit)).lerp(mist,veil);
      colours.push(shade.r,shade.g,shade.b);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    return surface(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})),texture,true);
  }
  function landscape(id,palette,rand,texture) {
    const group=new T.Group();
    const green=['gate','camp','oasis','pasture'].includes(id), snow=id==='snow', pass=id==='pass';
    const rolling=['pass','snow','escape'].includes(id);
    const river=id==='oasis';
    const pathWidth=rolling?1.9:id==='gate'?5.5:3.4;
    const height=(x,z)=>{
      const distance=abs(x);
      const swell=.52*sin(.23*x+.12*z)+.36*cos(z*.27-x*.32)+.16*sin(.62*x+z*.56);
      const side=smoothstep(distance,pathWidth,pathWidth+12);
      const dune=smoothstep(distance,10,70)*(6+5*sin(.17*x+.064*z)+2*cos(.11*z-.06*x));
      if(river && x<-5) return -smoothstep(-x,5,9)*smoothstep(x,-23,-14)*1.6;
      if(id==='market' || id==='hall' || id==='pasture' || id==='camp' && distance<15) return 0;
      return side*(.7+swell)*(rolling?1:.21)+(rolling?dune:0);
    };
    const dirt=C(palette[6]), verge=C(snow?0xf1f7fc:green?(id==='camp'?0x6f7240:0x8d9848):0xdeaa69);
    let positions=[], colours=[];
    function face(a,b,c,tone) {
      positions.push(...a,...b,...c);
      for(let j=0;j<3;j++) colours.push(tone.r,tone.g,tone.b);
    }
    const points=[],terrain=[],faces=[];
    const span=[-189,-149,-121,-100,-88,-77,-68,-61,-55,-50,-46,-42,-38,-34,-30,-27,-24,-21,-19,-17,-15,-13,-11,-9,-8,-7,-6,-5,-4,-3,-2,-1,0];
    const columns=span.concat(span.slice(0,-1).reverse().map(x=>-x));
    const step=columns.length;
    for(let z=-116;z<=120;z+=1.5) {
      for(let j=0;j<step;j++){
        const x=columns[j]+(rand()-.5)*.54,d=z+rand()*.81;
        const edgeDistance=abs(x)+.37*sin(d*.76)+.49*sin(d*.31+x*.251);
        const fade=smoothstep(edgeDistance,pathWidth-1+rand()*.74,pathWidth+2);
        const shade=dirt.clone().lerp(verge,fade).multiplyScalar(.91+rand()*.105);
        const n=points.length/3;
        points.push(x,height(x,d)-.018,d);
        terrain.push(shade.r,shade.g,shade.b);
        if(n>=step && j)faces.push(n-step-1,n-1,n-step,n-step,n-1,n);
      }
    }
    const ground=new T.BufferGeometry();
    ground.setAttribute('position',new T.Float32BufferAttribute(points,3));
    ground.setAttribute('color',new T.Float32BufferAttribute(terrain,3));
    ground.setIndex(faces);
    ground.computeVertexNormals();
    const soil=new T.Mesh(ground,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
    soil.receiveShadow=true;
    group.add(surface(soil,texture));
    if (river) {
      const water = new T.Mesh(new T.PlaneGeometry(13,125),new T.MeshStandardMaterial({color:0x488e8c,roughness:.26}));
      water.material.onBeforeCompile=shader=>{
        shader.uniforms.fieldMap={value:texture};
        const time=shader.uniforms.waveTime={value:0};
        water.userData.ripple=t=>time.value=t;
        shader.vertexShader='varying vec2 stream;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nstream=position.xy;');
        shader.fragmentShader='varying vec2 stream; uniform float waveTime; uniform sampler2D fieldMap;\n'+shader.fragmentShader.replace(
          '#include <color_fragment>',`
          #include <color_fragment>
          vec2 uv0=stream*vec2(.094,.46);
          float ripple=texture2D(fieldMap,uv0+waveTime*.037).r;
          float crest=texture2D(fieldMap,uv0*1.37+vec2(ripple*.052,-waveTime*.061)).r;
          float shore=smoothstep(3.,6.2,abs(stream.x)+.64*ripple);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.43,.27),shore);
          diffuseColor.rgb*=.59+.71*ripple+.27*crest;
          diffuseColor.rgb+=vec3(.58,.74,.79)*smoothstep(.61,.79,ripple*.4+crest*.6);
          `);
      };
      water.name='stream';
      water.rotation.x=-PI/2;water.position.set(-13,-.22,18);water.receiveShadow=true;
      group.add(water);
    }
    positions=[];colours=[];
    const stone=C(snow?0x566176:green?0x797044:0x99653f),grass=C(green?0xaeb457:0xd4a059);
    for (let i=0;i<(green?6200:2700);i++) {
      const x=(rand()-.5)*52, z=rand()*103-43;
      const y=height(x,z)-.009;
      const edge=abs(x)>pathWidth-.32+rand()*.72;
      if ((!edge && rand()>.075) || (snow && rand()>.17)) continue;
      if (river && y<-.22) continue;
      if (edge && !snow && rand()<(green?.92:.27)) {
        const h=(.08+.32*rand())*(green?1:.7);
        const tone = grass.clone().multiplyScalar(.47+rand()*.95);
        for(let n=0;n<4;n++){
          const a=n*1.6;
          face([x-.027,y-.08,z-.03],[x+.027,y-.08,z+.03],
            [x+h*(.13+.38*cos(a)),y+h*(.54+rand()*.46),z+h*.38*sin(a)],tone);
        }
      } else {
        const s=(edge?.082:.031)*(.2+rand()*1.6);
        const tint=stone.clone().lerp(verge,snow?.54:.27).multiplyScalar(rand()*.7+.64);
        const b=[x+s,y-.026,z-s],d=[x-s*.7,y-.026,z],tip=[x,y+s*.53,z];
        face(d,b,tip,tint);face(b,[x+s,y-.026,z+s],tip,tint);face([x+s,y-.026,z+s],d,tip,tint);
      }
    }
    group.add(triangles(positions,colours,true));
    if (id!=='market' && id!=='hall') {
      const grove=new T.Group();
      const rock=new T.DodecahedronGeometry(1), trunk=new T.CylinderGeometry(.09,.18,1,7);
      const prop=(geo,color,x,y,z,w,h,l)=>{
        const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color}));
        obj.scale.set(w,h,l);obj.position.set(x,y,z);obj.rotation.y=rand()*6;
        grove.add(obj);
        return obj;
      };
      positions=[];colours=[];
      for (let i=0;i<139;i++) {
        const x=(rand()>.5?-1:1)*(pathWidth+2+rand()*49),z=rand()*100-42;
        const y=height(x,z);
        if ((id==='camp' && abs(x)<17) || y<-.22 || (id==='gate' && (abs(z)<12 || (z<0 && abs(x)<19))))continue;
        if (green && id!=='camp' && rand()<.55) {
          const h=2.2+rand()*5.4;
          prop(trunk,0x604636,x,y+.29*h,z,h*.18,h*.84,h*.18);
          const leaves=C([0x879448,0x788041,0xa09646,0x608041][i%4]);
          for(let j=0;j<9;j++) {
            const a=2.4*j, f=j/9, w=h*(.125-.066*f)*(.85+.36*rand());
            const dx=cos(a)*w,dz=sin(a)*w,py=y+h*(.39+.56*f);
            const branch=prop(trunk,0x544138,x+dx*.5,py-w*.5,z+dz*.5,w*.44,w*1.5,w*.44);
            branch.quaternion.setFromUnitVectors(V(0,1,0),V(dx,w,dz).normalize());
            const tone=leaves.clone().multiplyScalar(.45+.54*f);
            prop(rock,tone,x+dx,py,z+dz,w,w*1.47,w);
            for(let k=0;k<72;k++) {
              const angle=k*2.4,lift=rand()*2-1,r=w*(.73+rand()*.34)*Math.sqrt(1-lift*lift);
              const u=x+dx+cos(angle)*r,v=py+lift*w*1.55,q=z+dz+sin(angle)*r;
              const scale=w*(.09+.14*rand());
              face([u-scale,v,q],[u+scale,v+.24*scale,q+.5*scale],[u+scale*cos(angle),v+2*scale,q+scale*sin(angle)],
                tone.clone().multiplyScalar(.74+.82*rand()+.31*lift));
            }
          }
        } else {
          const s=(.11+pow(rand(),2))*min(2.8,abs(x)*.069);
          for(let j=0;j<4;j++){
            const u=x+s*rand(),v=z+s*rand(),r=s*(1-.24*j);
            prop(rock,stone.clone().lerp(verge,snow?.47:.21).multiplyScalar(.65+rand()*.52),u,height(u,v)-r*.21,v,r,r*.65,r*.82).rotation.z=.65*(rand()-.5);
          }
        }
      }
      group.add(mergeStatic(grove));
      if(positions.length)group.add(triangles(positions,colours,true));
    }
    return group;
  }
  function createWorld(renderer,id,seed=131,terrainBuilder) {
    const palette=palettes[id], rand=randomSource(seed), scene=new T.Scene();
    const [top,haze,key,sun,sky,bounce,,,,power,fill]=palette;
    const night=id==='camp', inside=id==='hall', snow=id==='snow';
    scene.fog=new T.FogExp2(haze,night?.007:inside?.012:.0044);
    scene.background=C(haze);
    const texture=terrainField(), dome=skyDome(palette,night,texture);
    const main=new T.DirectionalLight(key,power);
    main.castShadow=true;
    const resolution=renderer.capabilities.maxTextureSize<2048 || renderer.getPixelRatio()<1?1024:2048;
    const span=inside?17:id==='market'?11:23;
    main.shadow.mapSize.set(resolution,resolution);
    Object.assign(main.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.2,far:130});
    main.shadow.camera.updateProjectionMatrix();
    main.shadow.bias=-.00018;
    main.shadow.normalBias=.026;
    main.shadow.radius=2;
    const direction=V(...sun).normalize().multiplyScalar(58);
    const rim=new T.DirectionalLight(inside?0xffebcd:0xffede4,night?.42:inside?.76:id==='pass'?1.19:.66);
    if(id==='pass')rim.position.set(-5,3,-4);
    else rim.position.set(2,3,5);
    scene.add(main,main.target,dome,new T.HemisphereLight(sky,bounce,fill),rim);
    if (!inside) {
      const peaks=mountains(palette,texture,['pass','escape','snow','oasis','pasture'].includes(id),snow);
      if(terrainBuilder)peaks.scale.setScalar(1.28);
      scene.add(peaks,terrainBuilder?terrainBuilder(texture):landscape(id,palette,rand,texture));
    }
    if(inside||night){
      const lamp=new T.PointLight(inside?0xffbe69:0xff7a32,inside?27:29,12,1.75);
      lamp.position.set(...(inside?[0,4,-3]:[-3,1.03,0]));scene.add(lamp);
      if(night) lamp.name='fire';
    }
    const count=snow?1750:230;
    const particles=new T.BufferGeometry();
    const initial=new Float32Array(3*count);
    for(let i=0;i<initial.length;i++)initial[i]=rand();
    const pos=new T.BufferAttribute(initial.slice(),3).setUsage(T.DynamicDrawUsage);
    particles.setAttribute('position',pos);
    const dust=new T.Points(particles,new T.PointsMaterial({
      color:snow?0xffffff:0xffdf95,size:snow?.049:.026,transparent:true,opacity:snow?.76:.56,depthWrite:false
    }));
    dust.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
        'diffuseColor.a*=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));\n#include <opaque_fragment>');
    };
    dust.frustumCulled=false;
    scene.add(dust);
    const fire=scene.getObjectByName('fire'),stream=scene.getObjectByName('stream');
    function tick(t,camera,focus){
      dome.position.copy(camera.position);
      dome.material.uniforms.windTime.value=t;
      stream?.userData.ripple?.(t);
      main.target.position.copy(focus);
      main.position.copy(focus).add(direction);
      if (fire) fire.intensity=32+3*sin(18*t)+4*cos(7*t);
      dust.position.copy(focus);
      for(let i=0;i<count;i++){
        const [a,b,c]=[initial[i*3],initial[i*3+1],initial[i*3+2]];
        pos.setXYZ(i,((a+t*(snow?.09:.024))%1-.5)*32,
          ((b+1+t*(snow?-.19:.027))%1+1)%1*10-1,(c-.5)*30+.31*sin(t+b*12));
      }
      pos.needsUpdate=true;
    }
    function dispose() {
      const resources=new Set([texture]);
      scene.traverse(node=>{
        if(node.geometry)resources.add(node.geometry);
        if(node.material) for(const material of [].concat(node.material)){
          resources.add(material);
          for(const key of ['map','bumpMap','normalMap','alphaMap'])if(material[key])resources.add(material[key]);
        }
        if(node.shadow)resources.add(node.shadow);
        if(node.skeleton)resources.add(node.skeleton);
        if(node.isInstancedMesh)resources.add(node);
      });
      for(const resource of resources)resource.dispose();
      scene.clear();
    }
    return {scene, tick, dispose};
  }
  window.createWorld = createWorld;
})();
