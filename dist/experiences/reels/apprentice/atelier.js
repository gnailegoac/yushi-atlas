// The set is built at metre scale. Stock primitives are shared across shots
// and the non-moving architectural details are instanced by material.
export async function atelier(T){
  const V=(...p)=>new T.Vector3(...p),up=V(0,1,0),P=Math.PI,TAU=P*2;
  const mats=new Set(),geos=new Set(),maps=new Set(),registry=new Map();
  const material=(c,o={})=>{
    const m=new T.MeshStandardMaterial({color:c,roughness:.747,...o});
    mats.add(m);return m;
  };
  const flat=(c,o={})=>{
    const m=new T.MeshBasicMaterial({color:c,...o});mats.add(m);return m;
  };
  const shader=options=>{const m=new T.ShaderMaterial(options);mats.add(m);return m;};
  const map=(texture,color=true)=>{
    if(color)texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;maps.add(texture);return texture;
  };
  const canvas=(w,h,draw)=>{
    const el=document.createElement('canvas');el.width=w;el.height=h;
    draw(el.getContext('2d'),w,h);
    return map(new T.CanvasTexture(el));
  };
  const loader=new T.TextureLoader(),assets={};
  await Promise.all(['dark_wood','brown_leather','medieval_blocks_05','marble_01','plastered_wall_02','red_brick_03'].map(async name=>{
    const read=async suffix=>{
      const label=new URL(name+suffix+'.webp',import.meta.url);
      const m=map(await loader.loadAsync(label.href),!suffix);
      m.wrapS=m.wrapT=T.RepeatWrapping;return m;
    };
    const [color,normal]=await Promise.all([read(''),read('-n')]);
    assets[name]={map:color,normalMap:normal,normalScale:new T.Vector2(.648,.648)};
  }));
  const finish=(name,color,o={})=>material(color,{...assets[name],...o});
  const wood=finish('dark_wood',0xffd5a9,{roughness:.486});
  const oak=finish('dark_wood',0xfff5ca,{roughness:.421});
  const onyx=finish('marble_01',0x313335,{roughness:.356});
  const marble=finish('marble_01',0xffecc8,{roughness:.441});
  const limestone=finish('plastered_wall_02',0xe4cdab);
  const stone=finish('medieval_blocks_05',0xb3a089);
  const tile=finish('red_brick_03',0xd27f5f);
  const gold=material(0xf4b74f,{metalness:.816,roughness:.247});
  const aged=material(0x95531b,{metalness:.651,roughness:.341});
  const steel=material(0x888782,{metalness:.923,roughness:.242,
    normalMap:assets.brown_leather.normalMap,normalScale:new T.Vector2(.13,.13)});
  const leather=finish('brown_leather',0xad462c,{roughness:.567});
  const black=material(0x201b1b),linen=material(0xe8d7ab,{side:T.DoubleSide});
  const velvet=material(0x701d16,{side:T.DoubleSide,roughness:.86});
  const ivory=material(0xede2bb,{roughness:.469});
  const light=flat(0xffbc65);light.color.multiplyScalar(3.1);
  const white=flat(0xffe9a9);white.color.multiplyScalar(5);
  const smoke=canvas(128,128,(ctx,w,h)=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64);
    for(const [r,a] of [[0,1],[.08,.61],[.254,.193],[.51,.047],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  });
  // A reflection studio with narrow mullions and an amber key on one side.
  const reflection=canvas(1024,512,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,512);
    for(const [r,c] of [[0,'#303441'],[.42,'#596574'],[.51,'#1b1210'],[.63,'#61331b'],[1,'#150f0e']])g.addColorStop(r,c);
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    for(const [x,n,c] of [[64,8,'#ffbb67'],[232,6,'#fff6d8'],[477,11,'#e1efff'],[801,4,'#ffce81']]){
      ctx.fillStyle=c;
      for(let i=0;i<n;i++){
        ctx.fillRect(x+i*15,95,13,87);ctx.fillRect(x+i*15,184,13,56);
      }
    }
  });
  reflection.mapping=T.EquirectangularReflectionMapping;
  const geo=(key,fn)=>{
    if(!registry.has(key)){
      const data=fn();registry.set(key,data);geos.add(data);
    }
    return registry.get(key);
  };
  const unit=geo('box',()=>new T.BoxGeometry(1,1,1));
  const globe=geo('sphere',()=>new T.SphereGeometry(1,36,24));
  const quad=geo('panel',()=>new T.PlaneGeometry(1,1));
  function group(parent,x=0,y=0,z=0){
    const node=new T.Group();node.position.set(x,y,z);parent?.add(node);return node;
  }
  function mesh(parent,g,m,x=0,y=0,z=0){
    const o=new T.Mesh(g,m);geos.add(g);
    o.position.set(x,y,z);parent.add(o);
    o.castShadow=!m.isMeshBasicMaterial&&!m.transparent;
    o.receiveShadow=true;return o;
  }
  function box(parent,m,x,y,z,w,h,d){
    const o=mesh(parent,unit,m,x,y,z);
    o.scale.set(w,h,d);return o;
  }
  function panel(parent,m,x,y,z,w,h){
    const o=mesh(parent,quad,m,x,y,z);
    o.scale.set(w,h,1);return o;
  }
  function ball(parent,m,x,y,z,r){
    const o=mesh(parent,globe,m,x,y,z);o.scale.setScalar(r);return o;
  }
  const cylinder=(n,r)=>geo('bore'+n+'/'+r,()=>new T.CylinderGeometry(r,1,1,n));
  function rod(parent,m,a,b,r,tip=r,n=12){
    const p=V(...a),q=V(...b),len=q.distanceTo(p);
    const o=mesh(parent,cylinder(n,tip/r),m);
    o.position.copy(p).lerp(q,.5);o.scale.set(r,len,r);
    o.quaternion.setFromUnitVectors(up,q.sub(p).normalize());return o;
  }
  function ring(parent,m,x,y,z,r,tube,arc=TAU,n=48){
    const data=geo('ring'+[tube/r,arc,n],()=>new T.TorusGeometry(1,tube/r,8,n,arc));
    const o=mesh(parent,data,m,x,y,z);o.scale.setScalar(r);return o;
  }
  function lathe(parent,m,x,y,z,profile,n=24){
    const shape=geo('turn'+[n,...profile],()=>new T.LatheGeometry(profile.map(([h,r])=>new T.Vector2(r,h)),n));
    return mesh(parent,shape,m,x,y,z);
  }
  function halo(parent,x,y,z,r,color,power){
    const material=new T.SpriteMaterial({map:smoke,color,opacity:power,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false,fog:false});
    mats.add(material);const o=new T.Sprite(material);
    o.scale.setScalar(r);o.position.set(x,y,z);parent.add(o);return o;
  }
  function shadow(parent,x,y,z,w,d,opacity=.736){
    const m=flat(0x130904,{map:smoke,transparent:true,depthWrite:false,opacity});
    const o=panel(parent,m,x,y,z,w,d);o.rotation.x=-P/2;return o;
  }
  function freeze(root,casts=true){
    const byType=new Map();
    root.updateWorldMatrix(true,true);
    const inverse=root.matrixWorld.clone().invert();
    root.traverse(o=>{
      if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.material.isShaderMaterial)return;
      o.castShadow=casts&&o.castShadow;
      const k=o.geometry.id+'#'+o.material.id;
      if(!byType.has(k))byType.set(k,[]);
      byType.get(k).push(o);
    });
    for(const objects of byType.values()){
      if(objects.length<2)continue;
      const o=objects[0],batch=new T.InstancedMesh(o.geometry,o.material,objects.length);
      batch.castShadow=o.castShadow;
      batch.receiveShadow=true;
      const matrix=new T.Matrix4();
      objects.forEach((obj,i)=>{
        batch.setMatrixAt(i,matrix.multiplyMatrices(inverse,obj.matrixWorld));
        obj.removeFromParent();
      });
      root.add(batch);
    }
    return root;
  }
  // The paper grain and the engravings share coordinates, so ink stays
  // registered to a turning leaf or to the top of a moving book.
  const pages=new Map();
  function page(key,ink){
    if(pages.has(key))return pages.get(key);
    const texture=canvas(768,1024,(c,w,h)=>{
      const g=c.createRadialGradient(380,426,60,380,426,689);
      g.addColorStop(0,'#ffedbb');g.addColorStop(.75,'#dfbc84');g.addColorStop(1,'#9c693e');
      c.fillStyle=g;c.fillRect(0,0,w,h);
      const px=c.getImageData(0,0,w,h);
      let seed=99;
      for(let i=0;i<px.data.length;i+=4){
        seed=(1664525*seed+1013904223)>>>0;
        const n=(seed/4294967296-.5)*27;
        for(let j=0;j<3;j++)px.data[i+j]+=n;
      }
      c.putImageData(px,0,0);
      c.strokeStyle='#50311e';c.fillStyle='#39261d';c.textAlign='center';c.lineWidth=3;
      c.strokeRect(37,38,w-74,h-76);c.strokeRect(44,46,w-88,h-92);
      ink(c);
    });
    const mat=material(0xffffff,{map:texture,side:T.DoubleSide,roughness:.893});pages.set(key,mat);return mat;
  }
  function dispose(){
    for(const r of [...geos,...mats,...maps])r.dispose();
  }
  return {T,V,P,TAU,mesh,group,box,panel,ball,rod,ring,lathe,halo,shadow,freeze,
    material,flat,shader,canvas,page,geo,reflection,dispose,finish,metal:aged,gold,steel,
    aged,stone,marble,onyx,limestone,wood,oak,tile,leather,linen,velvet,black,ivory,light,white};
}
