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
  function skyDome(palette,night) {
    const [zenith,haze,light,sun] = palette;
    const mat = new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      uniforms:{topSky:{value:C(zenith)},horizon:{value:C(haze)},sun:{value:V(...sun).normalize()},
        tint:{value:C(light)},night:{value:night?1:0}},
      vertexShader: 'varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: [
        'uniform vec3 topSky,horizon,sun,tint; uniform float night; varying vec3 ray;',
        'float hash(vec2 p){ vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}',
        'float noise(vec2 p){vec2 i=floor(p),v=fract(p);v=v*v*(3.-2.*v);return mix(mix(hash(i),hash(i+vec2(1,0)),v.x),mix(hash(i+vec2(0,1)),hash(i+1.),v.x),v.y);}',
        'void main(){vec3 d=normalize(ray);float y=max(0.,d.y);float r=distance(d,sun);',
        'vec3 c=mix(horizon,topSky,1.-exp(-y*(4.8+night*4.)));',
        'vec2 p=d.xz/(y+.065)*vec2(.72,2.0);float w=noise(p)*.56+noise(p*2.2)*.25+noise(p*4.7)*.13+noise(p*10.)*.06;',
        'c=mix(c,mix(tint,vec3(.4,.25,.28),night),.42*smoothstep(.5,.79,w)*smoothstep(.0,.15,y));',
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

  // An irregular ring of triangulated ridgelines surrounds the set, including behind the camera.
  function mountains(palette, random, high) {
    const p=[], c=[], sun=V(...palette[3]).normalize();
    const base = C(palette[7]), snow=C(palette[8]), mist=C(palette[1]);
    const triangle=(a,b,d,j)=>{
      const normal=V().subVectors(b,a).cross(V().subVectors(d,a)).normalize();
      if (normal.y<0) normal.negate();
      const lit=normal.dot(sun);
      const height=(a.y+b.y+d.y)/3;
      const frost=smoothstep(height+normal.y*14+8*random(),j?51:36,j?61:49);
      const colour=base.clone().lerp(snow,frost)
        .multiplyScalar(.53+max(0,lit)*.69+random()*.105)
        .lerp(mist,.045+.17*max(0,1-height/40));
      for (const v of [a,b,d]) {
        p.push(v.x,v.y,v.z);
        c.push(colour.r,colour.g,colour.b);
      }
    };
    for(let ring=0;ring<3;ring++) {
      const cols=224, rows=8;
      let last;
      for (let j=0;j<=rows;j++) {
        const line=[], u=j/rows;
        for(let i=0;i<cols;i++){
          const theta=i*TAU/cols;
          const a=theta+.015*(random()-.5)+.03*sin(u*3+theta*9);
          const ridge=abs(sin(theta*5.5+ring*.9+sin(theta*7)))*.55 + abs(cos(theta*14+ring))*.25+.2*random();
          const radius=[84,150,198][ring] + u*48 + 8*sin(theta*14+ring) + 7*random();
          const elev=[high?21:15,high?68:42,high?80:60][ring];
          const height=pow(u,1.28)*elev*(.16+.86*ridge)-4+u*(random()-.45)*9;
          line.push(V(radius*sin(a),height,-radius*cos(a)));
        }
        if(last)for(let i=0;i<cols;i++){
          const k=(i+1)%cols;
          triangle(last[i],line[i],line[k],ring);
          triangle(last[i],line[k],last[k],ring);
        }
        last=line;
      }
    }
    return triangles(p,c,false);
  }
  function landscape(id,palette,rand) {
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
    const point=(x,z)=>[x,height(x,z)-.018,z];
    const span=[-189,-115,-71,-53,-40,-30,-24,-19,-15,-12,-10,-8,-6,-5,-4,-3,-2,-1,0];
    const columns=span.concat(span.slice(0,-1).reverse().map(x=>-x));
    let previous;
    for(let z=-116;z<=120;z+=2) {
      const row=columns.map(x=>point(x+(rand()-.5)*.86,z+rand()*1.35));
      if(previous)for(let j=1;j<columns.length;j++){
        const x=abs((row[j-1][0]+row[j][0])*.5);
        const fade=smoothstep(x,pathWidth-1+rand()*1.4,pathWidth+3);
        const shade=dirt.clone().lerp(verge,fade).multiplyScalar(.91+rand()*.105);
        face(previous[j-1],row[j-1],previous[j],shade);
        face(previous[j],row[j-1],row[j],shade.multiplyScalar(.97+rand()*.063));
      }
      previous=row;
    }
    group.add(triangles(positions,colours,true));
    if (river) {
      const water = new T.Mesh(new T.PlaneGeometry(13,125),new T.MeshStandardMaterial({color:0x43949b,roughness:.36}));
      water.rotation.x=-PI/2;water.position.set(-13,-.22,18);water.receiveShadow=true;
      group.add(water);
    }
    positions=[];colours=[];
    const stone=C(snow?0x566176:green?0x797044:0x99653f),grass=C(green?0xaeb457:0xd4a059);
    for (let i=0;i<(green?6200:2700);i++) {
      const x=(rand()-.5)*52, z=rand()*103-43;
      const y=height(x,z)-.009;
      const edge=abs(x)>pathWidth-.32+rand()*.72;
      if (!edge && rand()>.22) continue;
      if (river && y<-.22) {
        const t=rand()*.9;
        face([x,-.211,z],[x+t,-.211,z+.033],[x+.5*t,-.211,z+.11],C(0xb0e4d8));
      } else if (edge && !snow && rand()<(green?.92:.27)) {
        const h=(.08+.32*rand())*(green?1:.7);
        const tone = grass.clone().multiplyScalar(.47+rand()*.95);
        for(let n=0;n<4;n++){
          const a=n*1.6;
          face([x-.027,y-.08,z-.03],[x+.027,y-.08,z+.03],
            [x+h*(.13+.38*cos(a)),y+h*(.54+rand()*.46),z+h*.38*sin(a)],tone);
        }
      } else {
        const s=(edge?.11:.045)*(.2+rand()*1.6);
        const tint=stone.clone().multiplyScalar(rand()*.83+.55);
        const b=[x+s,y-.026,z-s],d=[x-s*.7,y-.026,z],tip=[x,y+s*.53,z];
        face(d,b,tip,tint);face(b,[x+s,y-.026,z+s],tip,tint);face([x+s,y-.026,z+s],d,tip,tint);
      }
    }
    group.add(triangles(positions,colours,true));
    if (id!=='market' && id!=='hall') {
      const grove=new T.Group();
      const rock=new T.DodecahedronGeometry(1), trunk=new T.CylinderGeometry(.09,.18,1,6);
      const prop=(geo,color,x,y,z,w,h,l)=>{
        const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color}));
        obj.scale.set(w,h,l); obj.position.set(x,y,z); obj.rotation.y=rand()*6;
        grove.add(obj);
      };
      for (let i=0;i<145;i++) {
        const x=(rand()>.5?-1:1)*(pathWidth+2+rand()*49),z=rand()*100-42;
        const y=height(x,z);
        if ((id==='camp' && abs(x)<17) || y<-.22 || (id==='gate' && (abs(z)<12 || (z<0 && abs(x)<19))))continue;
        if (green && id!=='camp' && rand()<.55) {
          const h=2.2+rand()*5.4;
          prop(trunk,0x604636,x,y+.25*h,z,1,h*.62,1);
          for(let j=0;j<3;j++) {
            const w=h*(.13+rand()*.12);
            prop(rock,[0x425532,0x688044,0x91a14f][j],x+.6*sin(j*3),y+h*(.46+.17*j),z+.42*cos(j*3),w,h*(river?.33:.23),w);
          }
        } else {
          const s=(.1+pow(rand(),2))*min(4,abs(x)*.096);
          prop(rock,stone.clone().multiplyScalar(.7+rand()*.52),x,y-s*.24,z,s,.74*s,s*.8);
        }
      }
      group.add(mergeStatic(grove));
    }
    return group;
  }
  function createWorld(renderer,id,seed=131) {
    const palette=palettes[id], rand=randomSource(seed), scene=new T.Scene();
    const [top,haze,key,sun,sky,bounce,,,,power,fill]=palette;
    const night=id==='camp', inside=id==='hall', snow=id==='snow';
    scene.fog=new T.FogExp2(haze,night?.007:inside?.012:.0044);
    scene.background=C(haze);
    const dome=skyDome(palette,night);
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
    const rim=new T.DirectionalLight(inside?0xffebcd:0xb5dbf3,night?.34:inside?.76:.52);
    rim.position.set(2,3,5);
    scene.add(main,main.target,dome,new T.HemisphereLight(sky,bounce,fill),rim);
    if (!inside) {
      scene.add(mountains(palette,rand,['pass','escape','snow','oasis','pasture'].includes(id)),landscape(id,palette,rand));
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
    dust.frustumCulled=false;
    scene.add(dust);
    const fire=scene.getObjectByName('fire');
    function tick(t,camera,focus){
      dome.position.copy(camera.position);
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
      const resources=new Set();
      scene.traverse(node=>{
        if(node.geometry)resources.add(node.geometry);
        if(node.material) for(const material of [].concat(node.material))resources.add(material);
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
