// Local +Z forward, +Y up, actor LEFT is +X. Height 1.78, pelvis y=.94,
// shoulders ±.205 at 1.445, grip reach .69. All points in local root coords.

// A single actor has one palette, articulated chains and a collection of
// rigidly attached, batched surfaces. The camera never enters the solver.
const PI=Math.PI,TAU=PI*2,{sin,cos,max,min,sqrt,abs,pow,exp}=Math;
const sat=x=>max(0,min(1,x)),mix=(a,b,f)=>a+(b-a)*f;
export function createActor(T,{style='han',coat,trim,hair,skin,sash,seed=1,lite=false}={}){
  const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=c=>new T.Color(c);
  const west=style==='italian'||style==='scholar',han=style==='han',court=style==='court',sailor=style==='sailor';
  const palette={
    han:[0x147172,0xffcf78,0x231d2a,0xffc49a,0xae2822],
    sailor:[0x416579,0xcfa96b,0x251d1b,0xc5825a,0x75332a],
    court:[0x833638,0xf0c781,0x211a18,0xde9d70,0x343040],
    italian:[0x264350,0xdca85d,0x482516,0xe8a67b,0x843c2a],
    scholar:[0x704029,0xe6b961,0x35201a,0xda986d,0x3b2530],
  }[style]||[];
  coat??=palette[0]??0x276370;trim??=palette[1]??0xf1cc81;hair??=palette[2]??0x24191a;skin??=palette[3]??0xfcb983;sash??=palette[4]??0x8c2a2a;
  const deep=C(coat).multiplyScalar(.35),pale=west?0xf3e6cb:0xe5dbc6;
  const leather=west?0x45231c:0x382523,shadow=0x15101b;
  const G=parent=>{const node=new T.Group();parent?.add(node);return node;};
  const root=G(),torso=G(root),head=G(torso),hem=G(root),locks=G(head),mouth=G(head),eyes=G(head);
  const bins=new Map(),surfaces=[];
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  // Keep cloth fibre, edge light and the small amount of reflected sky
  // attached to the moving surface, including on the reverse of a sleeve.
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 loom;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloom=position;');
    shader.fragmentShader='varying vec3 loom;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
      'float grazing=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);',
      'float edge=pow(grazing,3.5)*(.22+.78*max(0.,dot(normal,normalize(vec3(.52,.87,.04)))));',
      'float weave=sin(loom.y*950.)*sin((loom.x+loom.z)*842.);',
      'outgoingLight*=1.+.014*weave;',
      'outgoingLight+=edge*(.077*sqrt(diffuseColor.rgb)+.014)*vec3(1.1,.95,.84);',
      '#include <opaque_fragment>'
    ].join('\n'));
  };
  // Baker for elliptical sections. Ring coordinates are height, width-radius,
  // depth-radius, centre-Z, centre-X, local colour multiplier, pleat amplitude.
  function bake(parent,verts,colors,indices){
    if(!bins.has(parent))bins.set(parent,{p:[],c:[],f:[]});
    const b=bins.get(parent),k=b.p.length/3;
    for(const x of verts)b.p.push(x);
    for(const x of colors)b.c.push(x);
    for(const i of indices)b.f.push(k+i);
  }
  function lathe(parent,color,rings,n=lite?8:16,shape){
    const p=[],c=[],f=[],col=C(color);
    for(let j=0;j<rings.length;j++){
      const [y,rx,rz,oz=0,ox=0,tone=1,fold=0]=rings[j];
      for(let i=0;i<n;i++){
        const a=i*TAU/n,pleat=cos(a*8+y*3),d=1+fold*pleat;
        let x=ox+rx*sin(a)*d,z=oz+rz*cos(a)*d,lum=tone*(1+fold*pleat*1.4);
        if(shape)[x,z,lum]=shape(x,y,z,lum,a);
        p.push(x,y,z);c.push(col.r*lum,col.g*lum,col.b*lum);
        if(j){
          const k=(j-1)*n+i,q=(j-1)*n+(i+1)%n;
          f.push(k,q,k+n,q,q+n,k+n);
        }
      }
    }
    for(let i=1,b=(rings.length-1)*n;i<n-1;i++) f.push(0,i+1,i,b,b+i,b+i+1);
    bake(parent,p,c,f);
  }
  function oval(parent,color,x,y,z,w,h,d,n=lite?6:10,m=lite?4:6){
    const rings=[];
    for(let i=0;i<=m;i++){
      const a=PI*(i/m-.5),r=max(.005,cos(a));
      rings.push([y+h*sin(a),w*r,d*r,z,x,.94+.06*sin(a)]);
    }
    lathe(parent,color,rings,n);
  }
  function cord(parent,color,path,r,n=lite?4:6){
    const p=[],c=[],f=[],col=C(color);
    const vs=path.map(q=>vec(...q));
    let across=vec(1,0,0);
    for(let j=0;j<path.length;j++){
      const tangent=vs[min(j+1,vs.length-1)].clone().sub(vs[max(j-1,0)]).normalize();
      if(abs(tangent.dot(across))>.98)across=vec(0,1,0);
      const axis=vec().crossVectors(tangent,across).normalize();across.crossVectors(axis,tangent).normalize();
      const radius=path[j][3]??r;
      for(let i=0;i<n;i++){
        const a=i*TAU/n,b=vs[j].clone().addScaledVector(across,cos(a)*radius).addScaledVector(axis,sin(a)*radius);
        p.push(b.x,b.y,b.z);c.push(col.r,col.g,col.b);
        if(j){
          const k=(j-1)*n+i,q=(j-1)*n+(i+1)%n;
          f.push(k,q,k+n,q,q+n,k+n);
        }
      }
    }
    bake(parent,p,c,f);
  }
  function finish(){
    for(const [node,b] of bins){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
      geo.setIndex(b.f);geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,material);mesh.castShadow=!lite;mesh.receiveShadow=!lite;node.add(mesh);
      surfaces.push(geo);
    }
    bins.clear();
  }
  // Neck, cross-collar coat and waist. Seam piping follows the cut of the
  // garment rather than floating off the shoulder as the spine bends.
  lathe(torso,skin,[[.455,.066,.067,0,0,.5],[.551,.056,.06,.006,0,.65],[.615,.063,.063,.013,0,.72]]);
  lathe(torso,coat,[
    [-.056,.168,.117,0,0,.54],[.041,.171,.11,0,0,.71,.032],[.121,.141,.091,0,0,.71],
    [.159,.15,.102,.003,0,.88,.047],[.222,.151,.104,0,0,.94,.035],
    [.343,.187,.119,0,0,.93,.012],[.405,.205,.119,0,0,1,.013],
    [.474,.229,.093,-.007,0,.98],[.509,.196,.082,-.005,0,.96],
    [.529,.124,.076,0],[.544,.072,.065,0]
  ],lite?10:32);
  const belt=west?leather:sash;
  lathe(torso,belt,[[.058,.171,.12],[.074,.175,.12],[.116,.168,.115],[.139,.16,.112]],lite?10:24);
  for(const y of [.065,.131])lathe(torso,west?0xa8703f:trim,[[y,.176-(y-.065)*.17,.122-(y-.065)*.10],[y+.006,.176-(y-.065)*.17,.122-(y-.065)*.10]]);
  oval(torso,trim,0,.099,.122,.046,.034,.011,10,4);
  oval(torso,deep,0,.099,.132,.027,.019,.005,8,4);
  if(west){
    lathe(torso,pale,[[.468,.132,.122],[.492,.145,.125],[.531,.106,.093],[.555,.087,.077],[.559,.071,.065]],lite?9:28);
    if(!lite)for(let i=-5;i<=5;i++){
      const a=i*.26;
      oval(torso,pale,sin(a)*.136,.494,.119*cos(a),.019,.025,.017,6,4);
    }
    for(let i=0;i<(lite?2:7);i++){
      const y=.174+.044*i;
      oval(torso,trim,0,y,.109+.017*sat((y-.22)*6),.008,.008,.007,6,4);
    }
    for(const s of [-1,1])cord(torso,trim,[[s*.021,.16,.11],[s*.021,.38,.119],[s*.021,.46,.105]],.0035);
  }else{
    for(const s of [-1,1]){
      const seam=[[s*.052,.552,.043],[s*.108,.497,.072],[s*.073,.433,.11],[0,.347,.124]];
      if(s>0)seam.push([-.07,.26,.107],[-.137,.165,.06]);
      cord(torso,deep,seam,.024);
      cord(torso,pale,seam.map(([x,y,z])=>[x+.004,y,z+.012]),.015);
      cord(torso,trim,seam.map(([x,y,z])=>[x+.011,y,z+.024]),.005);
    }
    if(han){
      lathe(torso,sash,[[.477,.115,.115,.017],[.5,.172,.135],[.539,.132,.121],[.561,.101,.091]],24);
      cord(torso,C(sash).multiplyScalar(.62),[[-.123,.517,.056],[-.096,.49,.096],[.018,.476,.129],[.118,.524,.07]],.009);
    }
  }
  if(!lite){
    if(west){
      for(const s of [-1,1])for(let j=0;j<5;j++){
        const r=.092+.016*j;
        cord(torso,C(coat).lerp(C(0xf1d0a6),.085),[[s*r*.64,.141,.098],[s*r*.76,.305,.087],[s*r,.402,.12-.37*r],[s*r,.485,.068]],.0023);
      }
    }else if(han||court){
      // Folded cord and toggle across a woven lapel.
      for(let j=0;j<3;j++){
        const x=.068+j*.021,y=.447-j*.017;
        cord(torso,trim,[[x-.006,y,.101-j*.004],[x+.01,y+.018,.098-j*.007],[x+.027,y,.088-j*.009],[x+.01,y-.018,.101-j*.006],[x-.006,y,.101-j*.004]],.0026);
      }
    }
    for(let i=0;i<8;i++){
      const a=.51+i*.34;
      for(const s of [-1,1])oval(torso,trim,.173*sin(a)*s,.101,.121*cos(a),.007,.009,.006,6,3);
    }
    lathe(torso,leather,[[-.083,.062,.048,.01,-.172],[.04,.07,.065,.005,-.169],[.07,.065,.056,.005,-.166]],10);
    oval(torso,trim,-.18,.022,.073,.011,.011,.006,6,4);
  }
  const skirt=court?.416:west?.16:han?.27:.195;
  lathe(hem,coat,[[-skirt,.24,.169,0,0,.72,.056],[-skirt*.65,.217,.144,0,0,.88,.05],[-.045,.19,.134,0,0,.92,.034],[.064,.172,.118]],lite?12:32);
  lathe(hem,deep,[[-skirt-.005,.242,.172,0,0,.85,.055],[-skirt+.045,.243,.171,0,0,.95,.053]],lite?12:32);
  lathe(hem,trim,[[-skirt+.011,.244,.174,0,0,.95,.052],[-skirt+.018,.244,.174,0,0,.95,.052]],lite?12:32);
  const arms=[],legs=[],sides=['left','right'];
  for(let k=0;k<2;k++){
    const s=k?-1:1,upper=G(root),fore=G(root),hand=G(root),fingers=G(hand),thigh=G(root),shin=G(root),foot=G(root);
    upper.scale.x=upper.scale.z=.855;
    fore.scale.x=fore.scale.z=.887;
    thigh.scale.x=thigh.scale.z=.89;
    arms.push({upper,fore,hand,fingers});legs.push({thigh,shin,foot});
    // Taper the sleeves into rounded deltoids, keeping the shoulder joins
    // covered as a reaching arm rotates overhead.
    const cuff=west?leather:deep;
    // Segment geometry points down the bone's negative local Y axis.
    lathe(upper,coat,[[-.337,.069,.07],[-.291,.086,.082,0,0,.88,.057],[-.255,.078,.071,0,0,.91],[-.195,.09,.08,0,0,1,.028],[-.076,.098,.091,0,0,.96,.018],[-.019,.091,.089],[.04,.076,.078],[.061,.046,.05],[.068,.015,.019]]);
    lathe(upper,cuff,[[-.129,.098,.09],[-.047,.105,.099]]);
    lathe(upper,trim,[[-.118,.101,.093],[-.11,.101,.093]]);
    if(west&&!lite)for(let j=0;j<8;j++){
      const a=j*TAU/8;
      cord(upper,leather,[[.071*sin(a),.025,.076*cos(a)],[.107*sin(a),-.072,.105*cos(a)],[.082*sin(a),-.176,.079*cos(a)]],.009);
    }
    lathe(fore,coat,[[-.278,.048,.047],[-.235,.062,.06],[-.14,.066,.069],[-.1,.084,.082,0,0,1,.061],[-.066,.087,.085],[-.02,.072,.075],[.039,.061,.059],[.064,.024,.027]]);
    lathe(fore,cuff,[[-.289,.054,.048],[-.252,.064,.059],[-.144,.075,.074]]);
    for(const y of [-.271,-.166]){
      const radius=y<-.19?.062:.076;
      lathe(fore,trim,[[y,radius,radius],[y+.009,radius,radius]]);
    }
    // The hand origin lies in the curled fingers rather than at the wrist.
    lathe(hand,skin,[[-.025,.025,.032],[.008,.033,.046],[.052,.027,.038],[.102,.032,.034]]);
    oval(hand,skin,-s*.021,.02,.034,.021,.038,.019);
    if(!lite){
      for(let j=0;j<4;j++){
        const z=(j-1.5)*.019,len=[.055,.069,.075,.064][j];
        cord(fingers,skin,[[0,0,z,.011],[-s*.004,-len*.43,z,.011],[-s*.015,-len*.84,z,.009],[-s*.023,-len,z,.006]],.01,6);
      }
    }else oval(fingers,skin,0,-.025,0,.026,.037,.033);
    const wool=west?0x362c2b:C(coat).lerp(C(0x382c2b),.62).multiplyScalar(.72);
    lathe(thigh,wool,[[-.477,.056,.059],[-.417,.071,.078],[-.326,.086,.091],[-.114,.109,.118],[-.06,.107,.115],[.017,.096,.105],[.055,.071,.076]]);
    lathe(shin,wool,[[-.403,.047,.042],[-.246,.05,.056],[-.125,.07,.076],[-.041,.067,.074],[.033,.058,.059],[.057,.032,.037]]);
    lathe(shin,leather,[[-.404,.054,.063],[-.335,.049,.052],[-.231,.058,.063],[-.148,.073,.075],[-.098,.074,.075]]);
    lathe(shin,C(leather).multiplyScalar(1.4),[[-.149,.078,.082],[-.105,.081,.084]]);
    lathe(shin,trim,[[-.114,.082,.085],[-.107,.082,.085]]);
    lathe(foot,leather,[[.012,.061,.131,.052],[.038,.065,.134,.055],[.068,.061,.125,.052],[.089,.056,.093,.023],[.112,.049,.062,0]]);
    lathe(foot,shadow,[[0,.062,.132,.054],[.024,.065,.135,.055]]);
    if(!lite)cord(foot,C(leather).multiplyScalar(1.6),[[-.054,.044,.107],[0,.089,.088],[.054,.044,.107]],.008);
  }
  const down=vec(0,-1,0);
  function segment(node,start,end,rest){
    node.position.copy(start);
    const d=end.clone().sub(start),len=d.length();
    node.quaternion.setFromUnitVectors(down,d.multiplyScalar(1/max(1e-8,len)));
    node.scale.y=len/rest;
  }
  // Two-link inverse kinematics with a pole vector for the elbow or knee.
  function bend(start,target,pole,a,b,first,second){
    const axis=target.clone().sub(start);
    const raw=axis.length();
    if(raw<1e-5)axis.set(0,-1,0);else axis.divideScalar(raw);
    const d=max(abs(a-b)+.001,min(a+b-.0001,raw));
    const along=(a*a+d*d-b*b)/(2*d);
    const away=sqrt(max(0,a*a-along*along));
    pole.addScaledVector(axis,-axis.dot(pole));
    if(pole.lengthSq()<1e-6)pole.crossVectors(axis,vec(0,0,1));
    const hinge=start.clone().addScaledVector(axis,along).addScaledVector(pole.normalize(),away);
    const end=start.clone().addScaledVector(axis,d);
    segment(first,start,hinge,a);segment(second,hinge,end,b);
    return end;
  }
  function xyz(target,otherwise){
    if(!target)return otherwise;
    return target.isVector3?target.clone():vec(...target);
  }
  const phase=seed*1.837;
  function pose(t,p={}){
    const ride=!!p.ride,run=sat(p.run||0),move=max(run,sat(p.walk||0));
    const cycle=p.stride??t*(6+run*4);
    const lift=-move*(.027+.038*run)*cos(cycle*2),swing=sin(cycle)*move;
    const breath=sin(t*2.24+phase);
    const sit=xyz(p.seat,vec(.024*swing,.941+lift-.047*move+.003*breath,0));
    torso.position.copy(sit);
    torso.rotation.set((p.lean??0)+run*.224+.009*breath,(p.twist??0)-swing*.17,-(p.tilt??0)+swing*.036,'YXZ');
    torso.updateMatrix();
    hem.position.copy(sit);
    head.position.set(0,.594,.012);
    head.rotation.set((p.nod??0)-torso.rotation.x*.3+.017*sin(t*2.13+phase),
      (p.look??0)+.032*sin(t*1.17+phase)+swing*.08,.023*cos(t*1.61+phase),'YXZ');
    const blink=(t*1.07+phase)%4.3;
    eyes.scale.y=1-.96*exp(-((blink-2.55)**2)/.0013);
    const opening=p.viseme==null?sat(p.speech||0)*(.46+.4*cos(t*21)):sat(p.viseme);
    mouth.scale.y=1+opening*3.52;
    mouth.scale.x=1-.19*opening;
    mouth.position.y=.047-.0047*opening;
    locks.rotation.set(.12*move+.086*sin(t*6+phase)+(ride?.6+.13*sin(t*10):0),.087*sin(t*2.4+phase),.12*sin(t*3.7));
    for(let k=0;k<2;k++){
      const side=sides[k],s=k?-1:1;
      const q=cycle+k*PI;
      const u=((q/PI)%2+2)%2;
      // A planted heel moves back at constant speed relative to the hips.
      // The swing clears the floor and accelerates past the stance foot.
      const forward=u<=1?1-2*u:-cos(PI*(u-1)),up=max(0,-sin(q));

      const hip=sit.clone().add(vec(s*.101,0,.025*move*s*forward));
      const foot=legs[k].foot;
      const ankle=xyz(p[side+'Foot'],ride?sit.clone().add(vec(s*.375,-.686,.147)):
        vec(s*.113,move*((.118+.17*run)*up+.015*run),move*(.295+.122*run)*forward+s*.037));
      foot.position.copy(ankle);
      const heel=move*.39*up*-forward;
      foot.rotation.set(heel,s*(ride?.22:.1),0);
      foot.position.y+=max(.09*max(0,-sin(heel)),.18*max(0,sin(heel)));
      const joint=foot.position.clone().add(vec(0,.084,0).applyQuaternion(foot.quaternion));
      const actual=bend(hip,joint,vec(s*(ride?.47:.10),0,1),.439,.436,legs[k].thigh,legs[k].shin);
      foot.position.add(actual.sub(joint));
      const shoulder=vec(s*.197,.467,0).applyMatrix4(torso.matrix);
      const wrist=xyz(p[side+'Hand'],ride?vec(s*.136,.26,.484).applyMatrix4(torso.matrix):
        vec(s*(.271+.023*move),-.173+.039*move+.21*run,.079-move*forward*(.333+.113*run)+.119*run).applyMatrix4(torso.matrix));
      const arm=arms[k],elbow=vec(s*.42,-1,-.89).applyQuaternion(torso.quaternion);
      const palm=bend(shoulder,wrist,elbow,.321,.371,arm.upper,arm.fore);
      arm.hand.scale.set(.94,1,.94);
      arm.hand.position.copy(palm);arm.hand.quaternion.copy(arm.fore.quaternion);
      arm.fingers.position.set(0,-.014,0);
      arm.fingers.rotation.z=-s*sat(p[side+'Grip']??p.grip??(ride?.9:.22))*1.48;
    }
    clothPose(sit,ride,move,t);
    return actor;
  }
  buildFace();
  finish();
  const drape=hem.children[0].geometry;
  const cloth=drape.attributes.position, pattern=cloth.array.slice();
  // Sample the two femurs at each pleat, anchoring the waistband but
  // letting the lower edge follow the advancing knee and thigh.
  function clothPose(sit,ride,move,t){
    const knees=legs.map(({shin})=>shin.position);
    const sway=.008*sin(3.7*t+phase)*move;
    for(let i=0;i<pattern.length;i+=3){
      const x=pattern[i],y=pattern[i+1],z=pattern[i+2],knee=knees[x<0?1:0];
      const f=sat((.05-y)/(.05+skirt));
      const depth=ride?y*.42:y;
      const u=sat((.024-depth)/max(.22,sit.y-knee.y+.024));
      const side=x<0?-1:1,w=sat(abs(x)*9);
      const mid=.5*(knees[0].z+knees[1].z);
      const pitch=mix(mid,knee.z,w);
      cloth.array[i]=x*(1.13+f*.024)+sway*f+u*w*(knee.x-.101*side);
      cloth.array[i+1]=depth+f*.012*move*side;
      cloth.array[i+2]=z*(1.127+f*.076+.23*move+.16*ride)+u*(pitch-sit.z);
    }
    cloth.needsUpdate=true;
    if(!lite)drape.computeVertexNormals();
  }
  const actor={root,head,torso,leftHand:arms[0].hand,rightHand:arms[1].hand,
    leftFoot:legs[0].foot,rightFoot:legs[1].foot,pose,dispose(){material.dispose();surfaces.forEach(s=>s.dispose())}};
  for(const key of ['leftHand','rightHand','leftFoot','rightFoot','head'])actor[key].name=key;
  return pose(0);
  function buildFace(){
    // Head sections run chin to crown. The brow, nasal bridge, eye sockets
    // and the planes of the cheeks are sculpted into the same surface.
    const profile=[
      [-.008,.014,.024,.063,0,.85],[.001,.037,.042,.048,0,.8],[.016,.058,.063,.034,0,.86],
      [.032,.073,.083,.013,0,.91],[.048,.079,.093,.008,0,.94],[.059,.082,.098,.005,0,.94],
      [.069,.085,.104,0,0,.94],[.081,.091,.107,.001,0,.97],[.091,.096,.109,.001,0,1],
      [.108,.098,.112,0,0,1],[.122,.098,.113,0,0,.97],[.137,.097,.115,0,0,.95],
      [.147,.098,.116,0,0,.99],[.164,.102,.117,-.002],[.195,.099,.109,-.006],
      [.221,.082,.091,-.007],[.239,.056,.064,-.008],[.251,.02,.026,-.009]
    ];
    const bell=(a,r)=>exp(-a*a/(r*r));
    const bridge=(x,y)=>bell(x,.015)*(.012*bell(y-.11,.044)+.015*bell(y-.086,.013))
        +.005*bell(abs(x)-.047,.032)*bell(y-.095,.023)
        -.005*bell(abs(x)-.041,.025)*bell(y-.125,.013)
        +.004*bell(abs(x)-.033,.026)*bell(y-.144,.01);
    lathe(head,skin,profile,lite?12:52,(x,y,z,lum,a)=>{
      const shade=(1-.14*bell(abs(x)-.04,.03)*bell(y-.123,.016))*(1-.12*bell(y-.17,.026));
      return [x,z+(cos(a)>0?bridge(x,y):0),lum*shade];
    });
    const lip=C(skin).lerp(C(0x721d22),.52),blush=C(skin).lerp(C(0x912e20),.39);
    const iris=west?0x455856:han?0x704022:0x45271c;
    eyes.position.set(0,.121,0);mouth.position.set(0,.047,.103);
    const nose=C(skin).multiplyScalar(.92);
    if(!lite){
      lathe(head,nose,[[.072,.006,.007,.108,0,.76],[.078,.012,.013,.111,0,.86],
        [.085,.01,.017,.115],[.095,.009,.013,.116],[.11,.007,.009,.114]]);
      for(const s of [-1,1]){
        oval(head,nose,s*.009,.079,.113,.006,.005,.006);
        oval(head,blush,s*.009,.076,.119,.0029,.0013,.002,6,4);
      }
    }
    const ink=C(hair).multiplyScalar(.56);
    for(const s of [-1,1]){
      oval(head,skin,s*.095,.091,-.008,.016,.032,.021);
      if(!lite){
        oval(head,blush,s*.105,.093,.004,.008,.022,.013);
        cord(head,nose,[[s*.104,.11,.012],[s*.112,.095,.017],[s*.105,.084,.016]],.0045);
      }
      // Almond-shaped eyelids follow the cheek curvature, tapering at
      // both corners. Only the lids move vertically when the actor blinks.
      const lid=(i,y,z=0)=>[s*(.039+i*.026),y,.1053-i*.0109-i*i*.0048+z];
      const gap=han?.0125:.0092;
      if(!lite){
        const p=[],c=[],f=[];
        for(let j=0;j<=4;j++)for(let i=0;i<=12;i++){
          const u=i/6-1,v=j/2-1,curve=1-u*u;
          const pos=lid(u,gap*v*curve+u*.0026,curve*.0058-.003*v*v);
          p.push(...pos);c.push(.934-.36*max(0,v),.867-.38*max(0,v),.81-.38*max(0,v));
          const m=j*13+i;if(i&&j)f.push(m-14,m-13,m,m-14,m,m-1);
        }
        bake(eyes,p,c,f);
        const r=gap*.88;
        oval(eyes,shadow,s*.038,.001,.109,r*1.06,r,.004,12,6);
        oval(eyes,iris,s*.038,.0001,.110,r*.91,r*.91,.0038);
        oval(eyes,0x16101d,s*.038,.002,.113,r*.58,r*.69,.0016,10,4);
        oval(eyes,0xfff4d9,s*.038-.003,.005,.115,.0023,.0027,.0014,6,4);
        cord(eyes,blush,[lid(-.84,-.004),lid(-.32,-gap*.89,.002),lid(.27,-gap*.8,.003),lid(.88,-.001)],.0013);
      }
      cord(eyes,ink,[
        [...lid(-.94,-.003),.001],[...lid(-.54,gap*.62,.004),.0024],
        [...lid(-.11,gap*.88,.004),.0031],[...lid(.405,gap*.89,.003),.0038],
        [...lid(.81,gap*.54,.002),.0037],[...lid(1.09,.005),.0007]],.003);
      if(lite)oval(eyes,shadow,s*.039,0,.109,.009,.007,.004,6,4);
      const eyebrow=[[.014,.142,.115,.002],[.025,.146,.114,.005],[.046,.151,.107,.005],[.06,.15,.098,.0037],[.075,.143,.082,.0008]];
      cord(head,hair,eyebrow.map(([x,y,z,r])=>[x*s,y,z,r]),.004);
      if(han&&!lite)oval(head,trim,s*.104,.065,.008,.005,.006,.006);
    }
    oval(mouth,0x572724,0,0,.001,.023,.0025,.0028,12,4);
    cord(mouth,lip,[[-.026,.001,-.004,.001],[-.01,.002,.001,.0024],[0,.002,.002,.002],[.009,.002,.001,.0024],[.026,.001,-.004,.001]],.002);
    if(!lite)oval(head,C(skin).lerp(C(0xb13838),.33),0,.043,.104,.014,.0027,.0026,10,4);
    // Form the hairline by sweeping a cap down the back of the skull.
    const tone=C(hair),highlight=han?0x3c3547:west?0x633826:0x392d2b;
    lathe(head,hair,[[.025,.068,.045,-.073],[.075,.096,.075,-.061],[.135,.105,.085,-.051],[.193,.109,.096,-.032],[.228,.089,.07,-.026],[.251,.044,.031,-.016]],lite?10:22);
    lathe(head,hair,[[.172,.105,.12,-.01],[.191,.112,.127,-.008],[.226,.103,.111,-.015],[.253,.07,.081,-.011],[.267,.021,.033,-.022]],lite?12:24);
    const count=lite?10:26;
    for(let i=0;i<count;i++){
      const a=TAU*i/count,s=sin(a),c=cos(a),r=sin(phase+i*56.33);
      const z=.12*c,x=.107*s;
      const side=s>0?1:-1;
      const tip=c>.54?(sailor?.207+.004*r:han?.156+.041*r-.034*s:.176+.022*r-.017*s):west?.05+.019*r:.074+.018*r;
      const fringe=han&&c>.42?1:0;
      const col=tone.clone().lerp(C(highlight),.11+.18*(1+r));
      const path=[
        [x*.13,.252+.01*r,-.059,.017],[x*.56-.017,.246+.01*r,z*.63-.029,.029],
        [x*.88-.01,.213+.013*r,z*.928-.015,.028],
        [x,.179+.017*r,z-.005,.023],
        [x*.981+.009+fringe*.006,.188+(tip-.188)*.59,z*(c>.54?1.06:1.03)-.005,.01],
        [x+fringe*.026+.009*side,tip,z*(c>.54?1.115:1.14),.0007]];
      cord(head,col,path,.015,lite?4:8);
      if(!lite&&i%2===0)cord(head,C(highlight).multiplyScalar(.94),path.slice(1,5).map(([px,py,pz,r],j)=>[px+s*r*.97,py+.003,pz+c*r*.96,j===0?.0004:j===3?.0001:.0018]),.002,4);
    }
    if(west){
      for(let j=0;j<(lite?5:15);j++){
        const a=j*TAU/(lite?5:15),x=sin(a),z=cos(a);
        if(z>.57)continue;
        oval(head,j%2?tone:C(hair).lerp(C(highlight),.23),.091*x,.066+.019*sin(j*6.34),.113*z-.025,.029,.057,.039);
      }
      // A soft felt cap above the curls helps read the profile at distance.
      const hat=style==='scholar'?0x30242b:0x502027;
      lathe(head,hat,[[.194,.113,.133,-.007],[.201,.13,.147,-.007],[.211,.132,.149,-.006],[.229,.128,.14,-.014],[.246,.149,.157,-.015,.013],[.28,.141,.15,-.021,.023],[.301,.086,.091,-.026,.017],[.305,.035,.038]],lite?10:28);
      lathe(head,C(hat).multiplyScalar(.55),[[.2,.131,.15,-.006],[.22,.135,.147,-.009]],lite?10:22);
      if(!lite)oval(head,trim,-.094,.218,.098,.012,.012,.008);
    }else if(sailor){
      lathe(head,sash,[[.158,.124,.143,-.005],[.169,.138,.145,-.006],[.188,.14,.155,-.01],[.206,.144,.153,-.01],[.221,.131,.146,-.006]],20);
      cord(head,C(sash).multiplyScalar(.6),[[-.104,.196,.09],[-.062,.181,.136],[.016,.173,.145],[.097,.174,.099]],.004);
      oval(head,sash,0,.182,-.151,.039,.03,.03);
      locks.position.set(0,.175,-.151);
      for(const s of [-1,1])cord(locks,sash,[[0,0,0],[s*.048,-.066,-.04],[s*.055,-.124,-.043],[s*.056,-.17,-.06,.002]],.012);
    }else{
      oval(head,hair,0,.254,-.067,.064,.058,.064);
      lathe(head,trim,[[.249,.067,.067,-.066],[.267,.07,.066,-.067]],14);
      locks.position.set(0,.282,-.071);
      if(han&&!lite)for(const s of [-1,1]){
        cord(head,tone,[[s*.017,.241,.065,.031],[s*.057,.213,.1,.022],[s*.082,.171,.093,.012],[s*.081,.115,.088,.007],[s*.091,.059,.079,.0004]],.01);
        cord(head,highlight,[[s*.016,.208,.09,.003],[s*.081,.192,.099,.003],[s*.094,.102,.077,.0005]],.002);
      }
      if(han)for(let i=0;i<(lite?3:9);i++){
        const u=i/9-.5;
        cord(locks,i%3===0?C(hair).lerp(C(highlight),.29):tone,
          [[0,0,0,.027],[u*.065,.021,-.082,.036],[u*.11,-.033,-.146,.034],
            [u*.117,-.137,-.153,.026],[u*.107,-.269,-.151,.021],[u*.16,-.347+.062*sin(i),-.214,.001]],.022);
      }
      if(court)lathe(head,shadow,[[.18,.12,.142,-.01],[.219,.12,.127,-.017],[.325,.069,.088,-.034],[.336,.026,.066,-.026]],14);
    }
  }
}
