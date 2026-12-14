// All distances are metres. The horse stands at the origin and faces -Z.
// A continuous skin joins the shoulder, trunk, neck and each articulated leg.
export function stallion(T,coat,seed,paint) {
  const {sin,cos,sqrt,PI,pow,abs,max,min}=Math;
  const turn=2*PI,vec=(...v)=>new T.Vector3(...v),group=new T.Group();
  const root=new T.Bone(),bones=[],weights=[],slots=[],vertices=[],rgb=[],faces=[];
  const up=vec(0,1,0),side=vec(0,0,1);
  const colour=h=>new T.Color(h),shade=(c,f)=>colour(c).multiplyScalar(f);
  const mane=0x251a2b, nose=0x372531, ivory=0xffe5ab, tack=0x48242a, gold=0xf1ae45;
  const blanket=seed===0?0x8a2031:seed%2?0x225a65:0x433857;
  function pivot(x=0,y=0,z=0,parent=root){
    const b=new T.Bone();
    b.rest=vec(x,y,z);
    b.position.copy(b.rest).sub(parent.rest||vec());
    b.binding=b.position.clone();
    b.slot=bones.length;
    parent.add(b);bones.push(b);
    return b;
  }
  const chest=pivot(0,1.19,-.464),rump=pivot(0,1.184,.536);
  const throat=pivot(0,1.337,-.594,chest),skull=pivot(0,1.849,-1.006,throat);
  const vertex=(b,c,p)=>{
    const tint=c.isColor?c:colour(c);
    const [left,right,mix]=Array.isArray(b)?b:[b,b,0];
    vertices.push(...p);rgb.push(tint.r,tint.g,tint.b);
    weights.push(1-mix,mix,0,0);
    slots.push(left.slot,right.slot,0,0);
    return vertices.length/3-1;
  };
  function face(b,c,...points){
    const ids=points.map(p=>vertex(b,c,p));
    for(let i=2;i<ids.length;i++)faces.push(ids[0],ids[i-1],ids[i]);
  }
  // Sections across consecutive joints share a ring. The radial profile
  // narrows at the tendon and widens at the two ends of each long bone.
  function form(rows,vertical,c,n=14){
    let prev;
    for(const [x,y,z,w,h,b,tint=c] of rows){
      const ring=[];
      for(let j=0;j<n;j++){
        const a=j*turn/n,co=cos(a),si=sin(a);
        const p=vertical?[x+w*co,y,z+h*si]:[x+w*co,y+h*si,z];
        ring.push(vertex(b,shade(tint,vertical?.959-.084*si:.85+.18*si),p));
      }
      if(prev)for(let j=0;j<n;j++){
        const k=(j+1)%n;
        faces.push(prev[j],prev[k],ring[k],prev[j],ring[k],ring[j]);
      }
      prev=ring;
    }
  }
  function oval(b,c,x,y,z,w,h,d,n=12){
    const rows=[];
    for(let j=0;j<=8;j++){
      const k=PI*j/8;
      rows.push([x,y-h*cos(k),z,w*sin(k),d*sin(k),b]);
    }
    form(rows,true,c,n);
  }
  function strap(b,c,a,d,r){
    const start=vec(...a),end=vec(...d),t=end.clone().sub(start).normalize();
    const u=t.clone().cross(abs(t.y)>.95?side:up).normalize().multiplyScalar(r);
    const v=t.clone().cross(u);
    const at=(p,i)=>p.clone().addScaledVector(u,cos(i*PI/3)).addScaledVector(v,sin(i*PI/3)).toArray();
    for(let k=0;k<6;k++)face(b,c,at(start,k),at(start,k+1),at(end,k+1),at(end,k));
  }
  const trunk=t=>[chest,rump,t];
  form([[-.928,1.22,.02,.05],[-.863,1.196,.164,.216],[-.733,1.212,.263,.32],
    [-.562,1.238,.295,.353],[-.416,1.231,.328,.346],[-.21,1.186,.358,.329],
    [.019,1.168,.369,.357],[.269,1.201,.34,.317],[.441,1.252,.31,.284],
    [.611,1.296,.316,.282],[.76,1.317,.293,.243],[.874,1.31,.203,.181],
    [.943,1.334,.026,.031]].map(([z,y,w,h])=>[0,y,z,w,h,trunk(T.MathUtils.smoothstep(z,-.63,.61))]),false,coat,22);
  form([[0,1.17,-.692,.205,.219,chest],[0,1.353,-.728,.242,.221,[chest,throat,.36]],
    [0,1.475,-.751,.215,.247,[chest,throat,.74]],[0,1.622,-.788,.185,.229,throat],
    [0,1.761,-.831,.157,.21,throat],[0,1.874,-.893,.146,.179,throat],
    [0,1.971,-.988,.139,.163,[throat,skull,.33]],[0,2.026,-1.064,.105,.104,skull],
    [0,2.047,-1.098,.029,.04,skull]],true,coat,20);
  form([[0,1.889,-.912,.062,.078,skull],[0,1.885,-.988,.129,.144,skull],
    [0,1.877,-1.073,.148,.177,skull],[0,1.854,-1.172,.129,.156,skull],
    [0,1.802,-1.242,.103,.113,skull],[0,1.74,-1.317,.089,.093,skull],
    [0,1.679,-1.394,.094,.099,skull,shade(coat,.66)],
    [0,1.636,-1.458,.092,.086,skull,nose],[0,1.62,-1.503,.067,.053,skull,nose],
    [0,1.617,-1.526,.026,.024,skull,nose]],false,coat,18);
  const ears=[],eyes=[],locks=[];
  for(const s of [-1,1]){
    oval(skull,shade(coat,.9),.067*s,1.822,-1.109,.082,.127,.114);
    const eye=pivot(s*.127,1.911,-1.178,skull);eyes.push(eye);
    oval(eye,0x170f1e,s*.127,1.911,-1.178,.022,.028,.039);
    oval(eye,0xfef3c7,s*.147,1.923,-1.192,.007,.008,.009,7);
    oval(skull,0x140f1a,s*.081,1.67,-1.455,.016,.016,.026,9);
    const ear=pivot(.071*s,1.985,-1.021,skull);ears.push(ear);
    form([[.072*s,1.98,-1.03,.031,.053,ear],[.082*s,2.064,-1.009,.048,.042,ear],
      [.099*s,2.123,-.997,.029,.032,ear],[.117*s,2.179,-.991,.003,.005,ear]],true,coat,10);
    face(ear,nose,[s*.05,2.041,-1.061],[s*.113,2.148,-1.013],[s*.111,2.056,-1.059]);
    strap(skull,tack,[s*.107,1.637,-1.382],[s*.157,1.987,-1.026],.014);
    strap(skull,shade(gold,.5),[s*.108,1.634,-1.397],[s*.161,1.984,-1.043],.005);
    strap(skull,tack,[s*.11,1.636,-1.386],[s*.09,1.684,-1.475],.016);
    strap(skull,tack,[s*.09,1.684,-1.475],[0,1.756,-1.438],.016);
    strap(skull,tack,[s*.137,1.975,-1.074],[0,2.027,-1.164],.016);
    for(const [x,y,z] of [[.129,1.65,-1.382],[.156,1.908,-1.117],[.145,1.963,-1.069]]){
      oval(skull,gold,s*x,y,z,.011,.027,.027,8);
    }
    strap(chest,tack,[s*.312,1.424,-.426],[s*.264,1.237,-.77],.025);
    strap(chest,tack,[s*.264,1.237,-.77],[0,1.124,-.926],.025);
    for(let j=0;j<6;j++)oval(chest,gold,s*(.268-j*.039),1.241-.02*j,-.779-.026*j,.019,.02,.024,7);
  }
  if(seed===0||seed%3===2){
    face(skull,ivory,[-.041,2.006,-1.176],[.042,2.006,-1.176],[0,1.889,-1.289]);
    face(skull,ivory,[0,1.762,-1.414],[-.019,1.911,-1.274],[.019,1.911,-1.274]);
  }
  // The crest and forelock are individual tapered locks rather than a solid fin.
  for(let j=0;j<19;j++){
    const f=j/18, y=1.482+f*.557,z=-.51-.19*f-.286*f**4;
    const b=pivot(0,y,z,throat);locks.push(b);
    const s=j%2?1:-1,l=.126+.097*(.5+.5*cos(91*j));
    form([[0,y-.03,z-.062,.075,.057,throat],[s*.031,y+.053,z+.017,.064,.069,b],
      [s*.094,y+.05,z+l*.62,.043,.044,b],[s*.138,y-.006,z+l,.021,.026,b],
      [s*.149,y-.066,z+l+.08,.001,.001,b]],false,j%4?mane:0x422738,8);
  }
  for(let j=-2;j<=2;j++){
    const x=j*.024;
    form([[x,2.051,-1.036,.044,.07,skull],[x,2.064,-1.114,.033,.039,skull],
      [x+.022,1.996,-1.213,.026,.027,skull],[x+.043,1.935-.043*cos(j),-1.276,.001,.001,skull]],false,mane,8);
  }
  const tail=pivot(0,1.389,.856,rump), tip=pivot(0,1.01,1.184,tail);
  for(let j=-3;j<=3;j++){
    const q=j/3;
    form([[0,1.408,.849,.052,.059,tail],[q*.051,1.327,1.045,.06,.091,tail],
      [q*.096,1.09,1.171,.052,.106,[tail,tip,.46]],[q*.098,.848,1.217,.046,.093,tip],
      [q*.126,.633+.09*q*q,1.319,.029,.061,tip],[q*.147,.437+.14*cos(51*j),1.407,.003,.002,tip]],true,j%2?mane:0x392130,9);
  }
  const saddle=pivot(0,1.412,.022);
  oval(saddle,tack,0,1.498,.017,.329,.122,.426);
  for(const s of [-1,1]){
    for(const end of [-1,1]){
      strap(saddle,0x59322b,[0,1.643,end*.32],[s*.295,1.458,end*.348],.049);
      strap(saddle,gold,[0,1.678,end*.32],[s*.294,1.491,end*.348],.011);
    }
    const c=(u,v)=>[s*(.241+.155*sin(v*1.83)),1.536-v*.453,u*.836-.394];
    for(let j=0;j<12;j++){
      const t=j/12,u=(j+1)/12;
      face(saddle,blanket,c(0,t),c(1,t),c(1,u),c(0,u));
    }
    for(let j=0;j<4;j++){
      strap(saddle,j%2?gold:0x321a2e,c(0,.829+j*.051),c(1,.829+j*.051),.01);
    }
    for(let j=0;j<8;j++){
      const f=j/8+.062;
      face(saddle,gold,[s*.404,1.256,c(f,1)[2]],[s*.404,1.199,c(f+.052,1)[2]],
        [s*.404,1.143,c(f,1)[2]],[s*.404,1.199,c(f-.052,1)[2]]);
    }
  }


  const legs=[];
  for(const front of [true,false])for(const s of [-1,1]){
    const x=s*.17,z=front?-.562:.579;
    const hip=pivot(x,1.282,z),elbow=pivot(x,.924,front?-.423:.387);
    const knee=pivot(x,.536,front?-.535:.704),foot=pivot(x,.145,z+.043);
    legs.push({hip,elbow,knee,foot,s,front});
    const sock=(s===1||(!front&&seed===0))?ivory:shade(coat,.55);
    const row=(b,h,w,d,bone=b,c=coat,off=0,xoff=0)=>[x+s*xoff,b.rest.y+h,b.rest.z+off,w,d,bone,c];
    form([row(hip,.237,.03,.074),row(hip,.146,.126,.175,hip,coat,0,.011),
      row(hip,.037,front?.139:.164,front?.215:.258,hip,coat,.005,.02),
      row(hip,-.096,front?.136:.155,.206,hip,coat,front?0:.027,.024),
      row(hip,-.214,.115,.171,hip,coat,front?.029:-.006,.022),
      row(elbow,.046,.097,front?.132:.162,[hip,elbow,.27],coat,front?-.043:.083,.004),
      row(elbow,-.027,.091,.11,[hip,elbow,.67],coat,.004),row(elbow,-.103,.084,.088,elbow,coat,front?-.04:.066),
      row(elbow,-.202,.063,.073,elbow,coat,front?-.064:.174),
      row(knee,.077,.043,.06,elbow,shade(coat,.76),front?.016:-.049),
      row(knee,.011,.058,.066,[elbow,knee,.47],shade(coat,.77),.006),
      row(knee,-.035,.05,.053,knee,shade(coat,.75)),row(knee,-.109,.032,.045,knee,shade(coat,.58),front?.021:-.021),
      row(knee,-.21,.033,.041,knee,sock,front?.041:-.042),row(foot,.038,.043,.049,knee,sock),
      row(foot,0,.056,.059,[knee,foot,.48],sock),row(foot,-.056,.045,.045,foot,sock,-.022),
      row(foot,-.103,.049,.049,foot,sock,-.045)],true,coat,12);
    form([row(foot,-.146,.073,.1,foot,nose,-.067),row(foot,-.126,.074,.101,foot,0x302232,-.066),
      row(foot,-.066,.054,.065,foot,0x5f4242,-.041),row(foot,-.059,.03,.034,foot,0x715951,-.041)],true,nose,12);
  }
  const geo=new T.BufferGeometry();
  for(const [key,arr,n] of [['position',vertices,3],['color',rgb,3],['skinWeight',weights,4]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,n));
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(slots,4));
  geo.setIndex(faces);geo.computeVertexNormals();
  const mesh=new T.SkinnedMesh(geo,paint);
  mesh.add(root);mesh.bind(new T.Skeleton(bones));mesh.castShadow=true;mesh.frustumCulled=false;
  group.add(mesh);
  const rest=vec(),dir=vec();
  function align(b,from,to,original){
    rest.copy(original.rest).sub(b.rest);
    dir.copy(to).sub(from);
    b.position.copy(from);
    b.scale.y=sqrt(max(.001,dir.lengthSq()-rest.z**2))/abs(rest.y);
    rest.y*=b.scale.y;
    b.quaternion.setFromUnitVectors(rest.normalize(),dir.normalize());
  }
  const reins=[];
  for(const s of [-1,1]){
    const path=new T.TubeGeometry(new T.LineCurve3(vec(),vec(0,1,0)),15,.01,5,false);
    const cord=new T.Mesh(path,new T.MeshBasicMaterial({color:0x482631,side:T.DoubleSide}));
    group.add(cord);cord.frustumCulled=false;reins.push({s,cord});
  }
  const sample={bob:0,roll:0,stride:0};
  function pose(t,d,speed,pull=0,cycle=d/3.84){
    const fast=T.MathUtils.smoothstep(speed,2.1,6.1),move=min(1,speed/.86),v=cycle+seed*.173;
    const a=turn*v,tick=t+seed*1.377;
    const bob=move*(fast*.075*sin(a+.67)+(1-fast)*.027*sin(2*a))+.009*cos(2*tick);
    const roll=move*(1-.55*fast)*.034*cos(a);
    const pitch=move*.065*fast*sin(a-1.63)-pull*.081;
    chest.position.y=chest.rest.y+bob-.42*pitch;
    rump.position.y=rump.rest.y+bob+.5*pitch;
    saddle.position.y=saddle.rest.y+bob;saddle.rotation.set(-pitch,0,roll);
    throat.rotation.x=-.246*fast+pull*.298+move*.119*sin(a-.75)+.055*sin(tick*2.72)-.097;
    throat.rotation.y=.056*sin(1.537*tick)+.092*(1-move)*sin(2*tick);
    skull.rotation.x=.138*fast-.35*pull+.082*sin(2.03*tick+a);
    tail.rotation.set(-fast*.551+.129*sin(a+.9),.304*sin(3.22*tick),.147*sin(3*tick));
    tip.rotation.x=-.171*fast+.273*sin(a-1.23)+.074*cos(tick*5.13);tip.rotation.z=.379*sin(3*tick-1);
    eyes.forEach(b=>b.scale.y=1-.95*Math.exp(-(((tick+2.93)%4.19-.574)**2)/.003));
    ears.forEach((b,i)=>b.rotation.x=.43*fast+.179*sin(4*tick+3.57*i));
    locks.forEach((b,i)=>b.rotation.x=-.184*fast+.201*sin(2*a+i*.51+tick));
    for(const {hip,elbow,knee,foot,s,front} of legs){
      const f=(v+(s>0?.5-.362*fast:0)+(front?.247+.14*fast:0))%1;
      const contact=.584-.306*fast;
      const u=max(0,(f-contact)/(1-contact)),lift=move*pow(max(0,sin(u*PI)),1.46);
      const dz=move*(u?cos(u*PI):2*f/contact-1)*(.515+.026*fast);
      const A=hip.rest.clone(),B=elbow.rest.clone(),C=knee.rest.clone(),D=foot.rest.clone();
      A.y+=(front?chest.position.y-chest.rest.y:rump.position.y-rump.rest.y);A.z+=.106*dz;
      B.z+=.33*dz+(front?.076:-.148)*lift;B.y+=.68*bob+.11*lift;
      C.z+=.747*dz+(front?-.196:.124)*lift;C.y+=.279*lift+.4*bob-.069*dz*dz;
      D.z+=dz+lift*(front?.126:-.078);D.y+=lift*(.192+.178*fast);
      align(hip,A,B,elbow);align(elbow,B,C,knee);align(knee,C,D,foot);
      foot.position.copy(D);foot.rotation.x=lift*(-.95*cos(u*PI)-.258);
    }
    sample.bob=bob;sample.roll=roll;sample.stride=a;return sample;
  }
  const start=vec(),end=vec();
  function bridle(rider){
    for(const {s,cord} of reins){
      const attr=cord.geometry.attributes.position;
      start.set(.129*s,-.2,-.376);
      for(const b of [skull,throat,chest])start.applyQuaternion(b.quaternion).add(b.position);
      if(rider){
        (s>0?rider.rightHand:rider.leftHand).getWorldPosition(end);
        group.worldToLocal(end);
      }else end.set(.16*s,1.65+sample.bob,-.293);
      for(let k=0;k<16;k++){
        const f=k/15,w=sin(PI*f);
        const x=start.x+(end.x-start.x)*f+s*.136*w,y=start.y+(end.y-start.y)*f-.162*w,z=start.z+(end.z-start.z)*f;
        for(let j=0;j<6;j++)attr.setXYZ(k*6+j,x+.008*cos(turn*j/5),y+.009*sin(turn*j/5),z);
      }
      attr.needsUpdate=true;
    }
  }
  return {group,pose,bridle,dispose(){mesh.skeleton.dispose();}};
}
