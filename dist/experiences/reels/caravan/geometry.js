// Combine solid set pieces into a single static vertex-colour batch.
export function solids(T){
  const positions=[],colours=[],indices=[];
  const {cos,sin,PI}=Math,turn=2*PI;
  function vertex(p,c){
    const color=c.isColor?c:new T.Color(c);
    colours.push(color.r,color.g,color.b);
    positions.push(...p);
    return positions.length/3-1;
  }
  function face(c,...points){
    const ids=points.map(p=>vertex(p,c));
    for(let i=2;i<ids.length;i++)indices.push(ids[0],ids[i-1],ids[i]);
  }
  function wedge(c,x,y,z,w,h,d,r=w,q=d,dx=0,dz=0){
    const points=(a,b,H,X,Z)=>[[-a,b],[a,b],[a,-b],[-a,-b]].map(([u,v])=>[x+X+u*.5,y+H,z+Z+v*.5]);
    const low=points(w,d,-h*.5,0,0),top=points(r,q,h*.5,dx,dz);
    face(c,...top);face(c,...low.slice().reverse());
    for(let i=0;i<4;i++){const j=(i+1)%4;face(c,low[i],low[j],top[j],top[i])}
  }
  function drum(c,x,y,z,r,h,q=r,n=12){
    const ring=(w,u)=>Array.from({length:n},(_,i)=>[x+w*cos(turn*i/n),y+u*h/2,z+w*sin(turn*i/n)]);
    const bot=ring(r,-1),top=ring(q,1);
    face(c,...bot);face(c,...top.slice().reverse());
    for(let i=0;i<n;i++){const j=(i+1)%n;face(c,bot[j],bot[i],top[i],top[j])}
  }
  function oval(c,x,y,z,w,h,d,n=8,m=6,lumpy=0){
    for(let j=0;j<=m;j++){
      const u=j*PI/m;
      const tint=new T.Color(c).multiplyScalar(.85-.24*cos(u));
      for(let i=0;i<n;i++){
        const a=turn*i/n,r=sin(u)*(1+lumpy*sin(417.33*x+128*i+53*j));
        const id=vertex([x+w*r*cos(a),y-h*cos(u),z+d*r*sin(a)],tint);
        if(j){const k=i?id-1:id+n-1;indices.push(k-n,k,id,k-n,id,id-n)}
      }
    }
  }
  function pole(c,a,b,r,n=6){
    const start=new T.Vector3(...a),end=new T.Vector3(...b),axis=end.clone().sub(start).normalize();
    const u=axis.clone().cross(Math.abs(axis.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().multiplyScalar(r);
    const v=axis.clone().cross(u);
    const p=(o,j)=>o.clone().addScaledVector(u,cos(j*turn/n)).addScaledVector(v,sin(j*turn/n)).toArray();
    for(let j=0;j<n;j++)face(c,p(start,j),p(start,j+1),p(end,j+1),p(end,j));
  }
  function mesh(material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const obj=new T.Mesh(geo,material);obj.castShadow=true;obj.receiveShadow=true;
    return obj;
  }
  return {face,wedge,drum,oval,pole,mesh};
}

export function dice(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}

// A subdivided flowing strip with painted selvage. Analytic wind phase keeps
// the same silhouette when the player seeks backwards across a cut.
export function weave(T,wide,long,color,trim){
  const geo=new T.PlaneGeometry(1,1,wide,long),rgb=[];
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const u=(i%(wide+1))/wide,v=Math.floor(i/(wide+1))/long;
    const border=u===0||u===1||v===1||v>.856&&v<.88;
    rgb.push(...new T.Color(border?trim:color).multiplyScalar(.9+.13*Math.sin(u*24.4)).toArray());
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  mesh.frustumCulled=false;mesh.castShadow=true;
  return {mesh,bend(fun){
    for(let i=0;i<pos.count;i++)pos.setXYZ(i,...fun((i%(wide+1))/wide,Math.floor(i/(wide+1))/long));
    pos.needsUpdate=true;geo.computeVertexNormals();
  }};
}
