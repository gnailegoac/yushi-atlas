// Object studies for Galileo. All motion is an absolute function of shot time.
(() => {
  'use strict';
  const T=THREE,{sin,cos,PI,abs}=Math,TAU=PI*2;
  const v=(...p)=>new T.Vector3(...p), {lerp,smoothstep}=T.MathUtils;
  const gold=0xd6a158,brass=0xb87934,cream=0xffdf98,stone=0xe5c89c,marble=0xf7e7cc;
  const oak=0x884b2c,wood=0x633321,dark=0x371e1c,red=0x8b2319,green=0x265752,ink=0x261c19;
  const paper=0xf7db9d,blue=0x21354c,tile=0xa24d31;

  // Static architectural pieces are merged per moving assembly.
  function kit(){
    const root=new T.Group(),boxGeo=new T.BoxGeometry(),mats=new Map();
    function mesh(g,c,x,y,z){
      if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));
      const m=new T.Mesh(g,mats.get(c));
      m.position.set(x,y,z);root.add(m);return m;
    }
    function box(c,x,y,z,w,h,d){const m=mesh(boxGeo,c,x,y,z);m.scale.set(w,h,d);return m;}
    function post(c,x,y,z,r,h,r2=r,n=14){
      return mesh(new T.CylinderGeometry(r2,r,h,n),c,x,y,z);
    }
    function ball(c,x,y,z,r,n=16){return mesh(new T.SphereGeometry(r,n,n/2),c,x,y,z);}
    function bar(c,a,b,r,n=7){
      const axis=v(...b).sub(v(...a)),p=v(...a).addScaledVector(axis,.5);
      const m=post(c,p.x,p.y,p.z,r,axis.length(),r,n);
      m.quaternion.setFromUnitVectors(v(0,1,0),axis.normalize());return m;
    }
    function ring(c,x,y,z,r,thick,rx=PI/2,ry=0){
      const m=mesh(new T.TorusGeometry(r,thick,6,48),c,x,y,z);
      m.rotation.set(rx,ry,0);return m;
    }
    function face(c,a,b,d,e){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d,...e],3));
      g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
      return mesh(g,c,0,0,0);
    }
    function finish(parent){
      if(window.mergeStatic)window.mergeStatic(root);
      parent.add(root);return root;
    }
    return {box,post,ball,bar,ring,face,finish};
  }

  // Stroke capitals on title pages and wax-sealed briefs. Grid origin at top left.
  const letters={
    A:'063066 1454',B:'06004061534303 43644606',C:'601002041666',D:'00064664624000',
    E:'60000666 0353',F:'600006 0353',G:'6010020416666333',H:'0006 6066 0363',I:'1050 3036 1656',
    L:'000666',M:'0600336066',N:'06006660',O:'204062644626040220',P:'06005061635303',
    R:'06005061635303 3366',S:'601002645606',T:'0060 3036',V:'003660',X:'0066 0660'
  };
  function label(k,text,x,y,z,w,color=ink){
    const u=w/(text.length*9);
    for(let i=0;i<text.length;i++){
      const p=(a,b)=>[x-w/2+(9*i+1.5+Number(a))*u,y,z+(Number(b)-3)*u];
      for(const path of (letters[text[i]]||'').split(' ')){
        for(let j=2;j<path.length;j+=2)k.bar(color,p(path[j-2],path[j-1]),p(path[j],path[j+1]),.52*u,5);
      }
    }
  }
  function book(k,x,z,y,w,d,h,c){
    k.box(paper,x,y+h*.5,z,w-.018,h-.012,d-.024);
    for(const a of [.005,h-.005])k.box(c,x,y+a,z,w,.01,d);
    k.box(c,x,y+h*.5,z+d*.48,w,h,.026);
    for(const a of [-.43,-.31,.31,.43])k.box(gold,x+w*a,y+h*.5,z+d*.489,.011,h*.93,.029);
    for(const s of [-1,1]){
      k.box(gold,x,y+h+.001,z+s*(d*.5-.028),w-.059,.002,.003);
      k.box(gold,x+s*(w*.5-.031),y+h+.001,z,.003,.002,d-.055);
    }
  }
  function titlePage(k,x,z,title,date){
    const y=1.082;
    book(k,x,z,1,.518,.663,.077,red);
    k.box(paper,x,y-.002,z,.482,.005,.632);
    for(const s of [-1,1]){
      k.box(brass,x,y+.002,z+s*.29,.432,.002,.002);
      k.box(brass,x+s*.215,y+.002,z,.002,.002,.581);
    }
    label(k,title,x,y+.004,z-.196,.379);
    label(k,'GALILEO',x,y+.004,z-.116,.181,red);
    label(k,date,x,y+.004,z+.226,.152);
    for(const h of [-.253,-.148,-.078,.178])k.box(brass,x,y+.002,z+h,.361,.002,.002);
    if(title==='DIALOGO'){
      for(let i=1;i<=3;i++)k.ring(brass,x,y+.002,z+.052,.031*i,.0014);
      for(const a of [0,1.24,3.3])k.post(ink,x+.09*cos(a),y+.002,z+.052+.09*sin(a),.006,.002);
      k.post(red,x,y+.002,z+.052,.015,.003);
    }else{
      const a=[x-.126,y+.002,z-.029],b=[x-.126,y+.002,z+.126],c=[x+.126,y+.002,z+.126];
      k.bar(ink,a,b,.0017);k.bar(ink,b,c,.0017);k.bar(ink,c,a,.0017);
      for(let i=1;i<6;i++){
        const f=(i/6)**2;
        k.post(red,x-.126+.252*f,y+.004,z-.029+.155*f,.006,.004);
      }
    }
    for(const sx of [-1,1])for(const sz of [-1,1]){
      k.post(red,x+.215*sx,y+.002,z+.29*sz,.008,.002);
      k.ring(brass,x+.215*sx,y+.002,z+.29*sz,.016,.0017);
    }
  }
  function sealedLetter(k,x,z,year){
    k.box(0xc49057,x,1.013,z,.472,.025,.571);
    k.box(paper,x,1.027,z,.47,.004,.566);
    label(k,'ROMA',x-.107,1.031,z-.209,.131,red);
    label(k,year,x+.089,1.031,z-.209,.178,red);
    k.box(brass,x,1.03,z-.176,.395,.002,.0032);
    for(let i=0;i<13;i++){
      for(let j=0;j<8;j++){
        if(i===12&&j>3)continue;
        const w=.038+.008*sin(i*8.51+j*4.16);
        const X=x-.173+j*.049,Y=z-.151+i*.018;
        k.box(0x855130,X,1.0301,Y,w,.001,.0033);
        for(let a=-1;a<=1;a++){
          k.box(0x79503a,X+w*.335*a,1.0301,Y-.001,.0027,.001,.006+.0037*cos(j*13+a+i)).rotation.y=-.391;
        }
      }
    }
    for(const side of [-1,1])k.box(red,x+side*.02,1.034,z+.209,.028,.006,.144).rotation.y=-side*.165;
    k.post(0xbb3725,x,1.041,z+.151,.061,.017,.056,14);
    k.ring(0xe16738,x,1.05,z+.151,.044,.0029);
    for(let i=0;i<8;i++){
      const a=i*PI/4;k.bar(0x872318,[x,1.05,z+.151],[x+.029*cos(a),1.05,z+.151+.029*sin(a)],.0028);
    }
  }

  function candle(scene,k,x,z,animate){
    k.post(brass,x,1.018,z,.104,.036,.085);
    k.ring(gold,x,1.019,z,.099,.008);
    k.post(gold,x,1.121,z,.04,.17,.023);
    k.ball(brass,x,1.133,z,.048);
    for(const d of [-1,1])k.ring(gold,x,1.133+d*.036,z,.037,.007);
    k.post(brass,x,1.218,z,.033,.046,.081);
    k.ring(gold,x,1.241,z,.081,.005);
    k.post(paper,x,1.348,z,.031,.23,.029);
    const f=new T.Mesh(new T.SphereGeometry(.018,12,8),new T.MeshBasicMaterial({color:0xffef99}));
    const glow=new T.Sprite(new T.SpriteMaterial({map:flareTexture(),color:0xffac4c,blending:T.AdditiveBlending,transparent:true,opacity:.68,depthWrite:false}));
    const light=new T.PointLight(0xffac55,1.6,3.9,1.72);
    scene.add(f,light,glow);
    animate.push(t=>{
      const h=1+.07*sin(t*14+x)+.052*sin(t*21+z);
      f.position.set(x+.004*sin(t*7),1.464+.031*h,z);f.scale.y=2.04*h;
      light.position.copy(f.position);light.intensity=1.48*h;
      glow.position.copy(f.position);glow.scale.setScalar(.366*h);
    });
  }
  function flareTexture(){
    const data=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const d=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
      data.set([255,255,255,255*Math.max(0,1-d)**3],4*i);
    }
    const texture=new T.DataTexture(data,64,64);
    texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
    return texture;
  }
  function studio(scene,k,id,animate){
    const court=id==='trial',darkRoom=court||id==='dialogue',late=id==='arcetri';
    const wall=darkRoom?0x74554f:0xd8b288,floor=darkRoom?0x583735:0x997159;
    const cover=court?0x721a20:late?green:id==='padua'?0x1a4344:0x7b261d;
    // A loggia with deep coffers, round arches and inset stone capitals.
    k.box(floor,0,-.152,0,15,.28,17);
    for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
      const color=(i+j)%2?floor:darkRoom?0x917364:0xcb926d;
      k.box(color,.85*i,-.026,.85*j,.84,.05,.84);
    }
    for(const d of [-1,1]){
      k.box(wall,d*6.96,3,0,.34,6.6,14);
      k.box(dark,d*6.72,1,0,.17,2,14);
      k.box(brass,d*6.61,1.96,0,.05,.06,14);
      for(let i=-3;i<=3;i++){
        k.box(wood,d*6.75,2.78,2*i,.25,5.68,.22);
        k.box(cover,d*6.7,3.61,2*i+.97,.08,2.78,1.12);
      }
    }
    k.box(wall,0,3,7.11,14,6.6,.32);
    k.box(wood,0,5.74,0,14,.23,14);
    for(let i=-4;i<=4;i++){
      k.box(dark,0,5.51,i*1.5,14,.27,.24);
      k.box(oak,i*1.5,5.51,0,.23,.26,14);
    }
    k.box(wall,0,5.21,-5.26,14,1.25,.66);
    k.box(wall,0,.29,-5.26,14,.58,.57);
    k.box(marble,0,.601,-5.26,14,.076,.75);
    for(let i=-2;i<=2;i++){
      const x=i*3.16;
      k.post(stone,x,1.67,-5.26,.258,3.34,.195,24);
      for(const y of [.14,.38,3.13,3.31])k.box(marble,x,y,-5.26,.657,.16,.71);
      for(const y of [.71,.79,2.921,2.998])k.post(marble,x,y,-5.26,y>2?.252:.29,.067,y>2?.267:.287,24);
      for(let j=0;j<=10;j++){
        const a=PI*j/10;
        k.bar(0xc6a079,[x+.243*cos(a),.796,-5.26+.243*sin(a)],
          [x+.204*cos(a),2.928,-5.26+.204*sin(a)],.015,5);
      }
      if(i===2)continue;
      for(let j=0;j<16;j++){
        const a=PI*(j+.5)/16;
        k.box(j%2?marble:stone,x+1.58+1.53*cos(a),3.3+1.53*sin(a),-5.26,.43,.309,.79+.003*(j%2)).rotation.z=a;
        for(const r of [1.296,1.779]){
          const p=t=>[x+1.58+r*cos(t),3.3+r*sin(t),-4.851];
          k.bar(j%2?stone:marble,p(PI*j/16),p(PI*(j+1)/16),.054);
        }
      }
      if(darkRoom){
        k.box(cover,x+1.58,2.48,-5.49,2.74,4.93,.18);
        for(let j=0;j<10;j++)k.post(j%2?cover:0x752623,x+.33+j*.276,2.47,-5.31,.125,4.94,.157,8);
        for(const s of [-1,1])k.box(gold,x+1.58+s*1.128,2.48,-5.13,.039,4.6,.009);
        // A braid follows the actual fall of the velvet over the archivolt.
        const cord=(u,offset)=>[x+.304+2.55*u,3.661+1.123*(2*u-1)**2+offset,-5.043];
        for(let j=0;j<24;j++){
          const a=j/24,b=(j+1)/24;
          for(const offset of [0,.096])k.bar(gold,cord(a,offset),cord(b,offset),.014,5);
          if(j%2)k.bar(brass,cord(a,0),cord(a,-.113),.011,5);
        }
      }else{
        k.box(marble,x+1.58,.968,-5.26,2.774,.106,.316);
        for(let j=1;j<10;j++){
          const X=x+.146+j*.286;
          k.post(marble,X,.795,-5.26,.069,.31,.046,9);
          for(const y of [.681,.897])k.post(stone,X,y,-5.26,.096,.052,.096,8);
        }
      }
    }
    if(!darkRoom){
      k.box(0x7c9149,0,-5.771,-32,110,.194,80);
      for(let i=-12;i<=12;i++){
        const x=i*4.43,z=-23-3.76*cos(i*2.31),y=late?-.47+.75*cos(i):1.1+.71*sin(2.62*i);
        if(id==='pisa'&&abs(x+5.9)<5.73)continue;
        k.box(i%2?stone:wall,x,y-3.48,z,4.43,7,5);
        k.box(wood,x,y,z,4.61,.18,5.14);
        k.post(tile,x,y+.672,z,3.61,1.38,0,4).rotation.y=PI/4;
        k.box(wall,x-.84,y+.9,z+.49,.356,1.58,.4);
        k.box(marble,x-.84,y+1.663,z+.49,.48,.21,.57);
        for(const d of [-1,0,1])for(const h of [y-1.1,y-3.0]){
          k.box(dark,x+d*1.21,h,z+2.514,.49,1.17,.06);
          k.box(marble,x+d*1.21,h-.663,z+2.585,.64,.09,.18);
          k.box(green,x+d*1.21+.35,h,z+2.515,.177,1.132,.06);
        }
        if(late||Math.abs(i)%3===1){
          const h=1+.146*sin(i);
          k.post(wood,x-.5,-2,z+3,.14,6);
          for(const [base,r] of [[-2.8,.84],[-.5,.748],[1,.5]]){
            k.post(base>0?0x54683c:0x38532f,x-.5,base*h,z+3,r*h,4.12*h,.078,9);
          }
        }
      }
      for(let i=-6;i<=6;i++){
        k.ball(late?0xb68b57:0xbfa382,i*12,-8.61,-47-3.52*cos(i),9.31+3*sin(i*1.13),11).scale.x=1.6;
      }
    }
    // The same desk height anchors the three instrument close-ups.
    const wide=court?4.55:3.08;
    for(let i=-4;i<=4;i++)k.box(i%2?oak:0x995635,0,.96,i*.16,wide,.08,.158);
    k.box(wood,0,.84,0,wide-.06,.168,1.33);
    k.box(gold,0,.895,0,wide-.026,.023,1.389);
    for(const d of [-1,1])for(const j of [-1,1]){
      const x=(wide/2-.18)*j,z=d*.52;
      k.post(wood,x,.46,z,.097,.88,.064);
      for(const y of [.062,.15,.67,.73])k.post(oak,x,y,z,.114,.052);
    }
    const cloth=court?3.99:.86;
    k.box(cover,0,.996,0,cloth,.012,1.448);
    k.box(cover,0,.766,.724,cloth,.464,.02);
    k.box(gold,0,.57,.739,cloth,.016,.012);
    for(const sign of [-1,1]){
      for(const offset of [.023,.061,.077]){
        const x=sign*(cloth/2-offset);
        k.box(offset>.07?brass:gold,x,1.003,0,.004,.001,1.448);
        k.box(gold,x,.781,.736,.004,.443,.003);
      }
      for(let j=0;j<27;j++){
        const x=sign*(cloth/2-.042);
        const z=-.67+j*.051;
        k.box(0xc99445,x,1.003,z,.012,.0013,.012).rotation.y=PI/4;
      }
    }
    for(let i=0;i<cloth*31;i++)k.bar(i%2?brass:gold,
      [-cloth/2+(i+.5)/31,.537,.725],[-cloth/2+(i+.5)/31,.49+.015*sin(1.47*i),.725],.0036,4);
    if(!late){
      book(k,-1.196,-.312,1,.449,.41,.091,green);
      book(k,-1.154,-.309,1.091,.387,.376,.088,red);
    }
    if(id!=='arcetri')candle(scene,k,-.835,.315,animate);
    candle(scene,k,1.261,-.313,animate);
    if(court)candle(scene,k,-1.786,-.19,animate);
    if(id==='pisa'||id==='padua'||court){
      for(const side of [-1,1])for(let j=0;j<4;j++){
        const x=side*(3.31+.073*j),z=-1.32+1.38*j;
        k.box(wood,x,.559,z,2.42,.116,.48);
        k.box(oak,x,.875,z-.255,2.42,.451,.111);
        for(const d of [-1,1])k.box(dark,x+d*.955,.264,z,.147,.526,.416);
      }
    }
    // Local bounced light and soft contact underneath the props are visible
    // even in shots parallel to the tabletop where a shadow map is grazing.
    const shade=new T.MeshBasicMaterial({map:flareTexture(),transparent:true,opacity:.87,
      color:0x140807,depthWrite:false});
    const plane=new T.PlaneGeometry(1,1).rotateX(-PI/2);
    function contact(x,z,w,d){
      const patch=new T.Mesh(plane,shade);
      patch.scale.set(w,1,d);patch.position.set(x,1.004,z);scene.add(patch);
    }
    if(id==='pisa'){
      for(const sign of [-1,1])contact(sign*.29,.127,sign<0?.66:.88,sign<0?.51:.666);
    }
    if(id==='padua')contact(.672,-.049,1.29,1.03);
    if(court)contact(.826,.047,1.18,1.041);
    if(!late){contact(-1.196,-.312,.922,.858);contact(-.835,.315,.513,.434);}
    contact(1.261,-.313,.572,.436);
  }

  function leaningTower(k){
    const part=kit();
    part.post(stone,0,7.7,0,2.48,15.4,2.38,32);
    for(let j=0;j<7;j++){
      const y=j*2.12+.49;
      part.post(marble,0,y,0,3.082,.238,3.08,40);
      part.post(stone,0,y+.18,0,2.96,.113,2.94,40);
      for(let i=0;i<24;i++){
        const a=TAU*i/24;
        part.post(marble,2.818*sin(a),y+1.108,2.818*cos(a),.095,1.94,.082,6);
        part.box(stone,2.82*sin(a),y+1.938,2.82*cos(a),.282,.245,.31).rotation.y=a;
        part.box(dark,2.48*sin(a),y+.919,2.48*cos(a),.42,1.34,.051).rotation.y=a;
        if(cos(a)>.0){
          const arc=(u,r)=>[2.82*sin(a)+cos(a)*(.367-r*cos(u)),
            y+1.61+r*sin(u),2.82*cos(a)-sin(a)*(.367-r*cos(u))];
          for(let n=0;n<5;n++){
            const start=n*PI/5,end=(n+1)*PI/5;
            part.face(n%2?marble:stone,arc(start,.271),arc(start,.39),arc(end,.39),arc(end,.271));
          }
          part.post(stone,2.818*sin(a),y+1.59,2.818*cos(a),.129,.132,.159,8);
        }
      }
    }
    part.post(marble,0,15.331,0,3.122,.329,3.153,40);
    part.post(stone,0,16.2,0,1.916,1.614,1.9,24);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      part.box(dark,1.9*sin(a),16.21,1.9*cos(a),.534,.899,.054).rotation.y=a;
    }
    part.post(marble,0,17,0,2.106,.251,2.084,32);
    const tower=part.finish(k);tower.rotation.z=-.085;tower.position.set(-6.8,-5.69,-27);
  }

  function ironPair(scene,k,x,z,scale=1){
    const pair=[];
    for(const s of [-1,1]){
      const r=(s===1?.19:.118)*scale,X=x+.29*s*scale;
      k.post(wood,X,1.021,z,r*.935,.039,r*.73,32);
      k.post(brass,X,1.049,z,r*.747,.021,r*.81,32);
      k.ring(gold,X,1.06,z,r*.79,.0057);
      const ball=new T.Mesh(new T.SphereGeometry(r,64,40),
        new T.MeshStandardMaterial({color:0x373b43,metalness:.66,roughness:.327}));
      ball.position.set(X,1.051+r,z);
      ball.castShadow=ball.receiveShadow=true;
      scene.add(ball);
      pair.push({ball,height:ball.position.y});
    }
    return pair;
  }

  function geometryBench(scene,k,animate){
    k.box(paper,-.249,1.007,.057,1.01,.008,.818);
    for(const r of [.112,.19,.266])k.ring(ink,-.259,1.011,.125,r,.00176);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      k.bar(brass,[-.259,1.012,.125],[-.259+.296*sin(a),1.012,.125+.296*cos(a)],.00147);
    }
    for(const sign of [-1,1]){
      const tool=kit();
      tool.box(gold,0,0,.337,.058,.022,.68);
      for(let j=0;j<37;j++){
        tool.box(ink,-.009,.012,.047+j*.017,j%5?.015:.033,.002,.003);
      }
      const limb=tool.finish(scene);limb.position.set(-.263,1.044+.01*sign,-.25);
      animate.push(t=>{limb.rotation.y=sign*(.39+.183*sin(t*1.33));});
    }
    k.post(brass,-.263,1.049,-.25,.06,.06);
    k.post(gold,-.263,1.087,-.25,.023,.019);
    const x=.672,z=-.049;
    k.post(wood,x,1.044,z,.283,.086,.19);
    k.post(brass,x,1.21,z,.052,.296);
    k.ring(gold,x,1.687,z,.431,.019,0);
    k.ring(brass,x,1.687,z,.431,.015);
    const globe=kit();
    for(let i=0;i<3;i++)globe.ring(gold,0,0,0,.368,.011,0,i*PI/3);
    globe.ring(brass,0,0,0,.381,.023,1.24);
    for(let i=0;i<72;i++){
      const a=i*TAU/72;
      globe.bar(i%6?brass:cream,[.351*cos(a),.351*sin(a),.006],
        [.376*cos(a),.376*sin(a),.006],i%6?.0019:.0044,4);
    }
    globe.bar(gold,[0,-.401,0],[0,.401,0],.008);
    globe.bar(brass,[0,0,0],[.291,0,0],.0053);
    globe.ball(green,0,0,0,.093);
    globe.ball(cream,.291,0,0,.036);
    const armillary=globe.finish(scene);armillary.position.set(x,1.687,z);
    animate.push(t=>{armillary.rotation.set(.26,t*.413,.291);});
  }

  function ramp(scene,k,animate){
    // An idealised equal-height comparison in the study, unrelated to the
    // tower. Both spheres traverse the same vertical distance in slow motion.
    const diagram=kit(),rig=new T.Group();
    scene.add(rig);
    const pair=ironPair(rig,diagram,0,.275,.861);
    diagram.box(wood,0,1.608,.019,1.239,1.212,.119);
    diagram.box(0x223e3d,0,1.615,.085,1.158,1.141,.028);
    for(const d of [-1,1]){
      diagram.box(gold,.567*d,1.62,.103,.008,1.081,.012);
      diagram.box(gold,0,1.61+.538*d,.103,1.143,.011,.012);
    }
    const fall=.718;
    for(let i=0;i<=4;i++){
      const y=1.051+fall*(1-(i/4)**2);
      diagram.box(0x9fb09a,0,y,.105,.925,.005,.011);
      for(const d of [-1,1])diagram.box(gold,d*.443,y,.105,.015,.031,.012);
    }
    diagram.finish(rig);
    const support=kit();
    const center=v(.39,1.259,.233),slope=.196,length=1.875;
    const rail=kit();
    rail.box(oak,0,0,0,length,.075,.246);
    for(const d of [-1,1]){
      rail.box(brass,0,.044,d*.104,length,.041,.028);
      for(let j=0;j<=16;j++)rail.box(gold,(j-8)*.114,.037,d*.081,.009,.005,.026);
    }
    const track=rail.finish(scene);track.rotation.z=-slope;track.position.copy(center);
    for(const x of [-.469,1.21]){
      const h=center.y-1-.035-(x-center.x)*Math.tan(slope);
      support.box(wood,x,1+h*.5,.23,.112,h,.267);
    }
    const feet=support.finish(scene);
    titlePage(k,-.964,.089,'DISCORSI','MDCXXXVIII');
    const sphere=new T.Mesh(new T.SphereGeometry(.061,32,20),new T.MeshStandardMaterial({color:0xe2ae51,roughness:.23,metalness:.46}));
    scene.add(sphere);sphere.castShadow=true;
    // Rolling without slipping, a = (5/7) g sin(theta), slowed for inspection.
    const travel=.5*(5/7)*9.81*sin(slope)*1.576**2;
    const markers=[];
    const axis=v(0,0,1);
    for(let i=0;i<=4;i++){
      const marker=new T.Mesh(new T.BoxGeometry(.02,.046,.015),
        new T.MeshStandardMaterial({color:gold,emissive:0xe35914,emissiveIntensity:0}));
      marker.position.set(travel*(i/4)**2-.862,.028,.126).applyAxisAngle(axis,-slope).add(center);
      marker.rotation.z=-slope;
      scene.add(marker);markers.push(marker);
    }
    animate.push(t=>{
      const before=t<8.5;
      const elapsed=T.MathUtils.clamp((t-4.054)/3.223,0,1);
      rig.visible=before;
      for(const {ball,height} of pair)ball.position.y=height+fall*(1-elapsed*elapsed);
      feet.visible=track.visible=sphere.visible=!before;
      const u=T.MathUtils.clamp((t-12.5)/4.84,0,1);
      const d=travel*u*u;
      sphere.position.set(d-.862,.099,0).applyAxisAngle(axis,-slope).add(center);
      sphere.rotation.z=-d/.061;
      markers.forEach((m,i)=>{
        m.visible=!before;
        m.material.emissiveIntensity=t>=12.5&&u>=i/4?1.84:0;
      });
    });
  }

  function law(scene,k,trial,animate){
    if(trial){
      sealedLetter(k,0,.14,'MDCXXXIII');
      book(k,.826,.047,1,.587,.612,.113,green);
      for(const x of [-1.625,0,1.625]){
        k.box(dark,x,1.24,-1.535,1.084,2.497,.21);
        k.box(red,x,1.569,-1.419,.899,1.613,.034);
        k.box(wood,x,.585,-1.061,1.103,.135,.916);
        for(const d of [-1,1]){
          k.post(oak,x+d*.55,1.283,-1.547,.064,2.558);
          k.ball(gold,x+d*.55,2.555,-1.547,.092);
          k.post(dark,x+d*.465,.304,-.661,.069,.625);
        }
      }
      for(const x of [-1.625,0,1.625]){
        k.box(oak,x,2.532,-1.52,1.148,.096,.228);
        k.box(brass,x,2.342,-1.388,.836,.027,.022);
        for(const d of [-1,1])k.box(gold,x+d*.394,1.577,-1.388,.018,1.511,.023);
        k.ring(brass,x,1.987,-1.383,.192,.012,0);
        k.box(gold,x,1.966,-1.364,.036,.317,.034);
        k.box(gold,x,2.017,-1.364,.201,.036,.034);
      }
    }else{
      sealedLetter(k,-.482,.068,'MDCXVI');
      titlePage(k,.172,.112,'DIALOGO','MDCXXXII');
      const x=.817,z=-.11;
      k.post(wood,x,1.031,z,.235,.062,.194);
      k.post(gold,x,1.257,z,.027,.458);
      k.ball(cream,x,1.526,z,.102);
      for(const r of [.181,.291]){
        k.ring(brass,x,1.526,z,r,.006);
        const world=kit();
        world.bar(gold,[0,0,0],[r,0,0],.004);
        world.ball(r<.2?0xbd6739:green,r,0,0,.043);
        const pivot=world.finish(scene);pivot.position.set(x,1.526,z);
        animate.push(t=>{pivot.rotation.y=t*(r<.2?1.29:.749);});
      }
    }
    const handle=kit();
    handle.bar(cream,[0,0,0],[.20,.34,-.08],.006);
    for(let i=0;i<25;i++){
      const a=i/25;
      handle.box(i%2?paper:marble,.083+.121*a,.14+.201*a,-.032-a*.048,
        .085*sin(PI*a)**.5+.002,.01,.011).rotation.z=-.148;
    }
    const pen=handle.finish(scene);pen.position.set(trial?-.51:-.96,1.109,.032);
    k.post(blue,pen.position.x,1.062,.032,.071,.122,.046);
    animate.push(t=>{pen.rotation.z=.027*cos(2*t);});
  }

  function lagoon(scene,animate){
    const mirror=new T.WebGLRenderTarget(560,320);
    const uniforms={clock:{value:0},mirror:{value:mirror.texture},reflectMatrix:{value:new T.Matrix4()}};
    const material=new T.ShaderMaterial({uniforms,
      vertexShader:`
        varying vec3 p;
        varying vec4 reflected;
        uniform mat4 reflectMatrix;
        void main(){
          p=position;
          reflected=reflectMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        uniform float clock;
        uniform sampler2D mirror;
        varying vec3 p;
        varying vec4 reflected;
        void main(){
          vec2 q=p.xz*vec2(.85,2.4);
          vec3 a=sin(vec3(q.x+clock*.82,q.y-clock*1.97,q.y*.76+q.x*.52-clock));
          vec3 b=sin(vec3(q.x*3.3+clock+a.y,q.y*2.13+a.z-clock*2.1,q.y*4.+a.x+clock));
          vec2 chop=sin(vec2(q.x*6.+4.*b.z-clock*3.4,q.y*5.+4.*b.y+clock*3.06));
          vec3 n=normalize(vec3(.052*(a.x+b.x)+.029*b.z+.016*chop.x,1.,.068*(a.y+a.z)+.048*(b.y+b.z)+.031*chop.y));
          vec3 view=normalize(cameraPosition-p);
          vec2 st=.5+.5*reflected.xy/reflected.w;
          vec3 reflectedColor=texture2D(mirror,clamp(st+n.xz*vec2(.046,.18),.006,.994)).rgb;
          float sun=max(0.,dot(reflect(-view,n),normalize(vec3(-.41,.28,-1.))));
          float edge=.189+.482*pow(1.-max(0.,dot(view,n)),2.);
          vec3 col=mix(vec3(.009,.136,.161)*(1.+n.z),reflectedColor,edge);
          col+=vec3(1.,.65,.25)*(.25*pow(sun,36.)+1.83*pow(sun,670.));
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    });
    const sea=new T.Mesh(new T.PlaneGeometry(560,560).rotateX(-PI/2),material);
    const reflection=new T.PerspectiveCamera();
    const flip=new T.Matrix4().makeScale(1,-1,1);
    reflection.matrixAutoUpdate=false;
    sea.onBeforeRender=(renderer,world,camera)=>{
      reflection.matrix.multiplyMatrices(flip,camera.matrixWorld).multiply(flip);
      reflection.updateMatrixWorld(true);
      reflection.projectionMatrix.copy(camera.projectionMatrix);
      reflection.projectionMatrix.elements[9]*=-1;
      reflection.projectionMatrixInverse.copy(reflection.projectionMatrix).invert();
      uniforms.reflectMatrix.value.multiplyMatrices(reflection.projectionMatrix,reflection.matrixWorldInverse);
      const last=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate;
      renderer.shadowMap.autoUpdate=false;sea.visible=false;
      try{
        renderer.setRenderTarget(mirror);
        renderer.render(world,reflection);
      }finally{
        renderer.setRenderTarget(last);renderer.shadowMap.autoUpdate=shadows;sea.visible=true;
      }
    };
    material.addEventListener('dispose',()=>mirror.dispose());
    scene.add(sea);animate.push(t=>{uniforms.clock.value=t;});
  }

  function merchantShip(scene,animate,x,z,scale,phase){
    const k=kit(),bones=[[-6.47,.052,2.38],[-5.864,.74,1.983],[-4.4,1.2,1.54],
      [-2.41,1.35,1.361],[-1,1.39,1.31],[1.747,1.384,1.38],[3.62,1.32,1.59],[5.48,1.1,2.15]];
    const hull=(row,d,f)=>{
      const [z,w,h]=row;
      return [d*w*(.633+.367*f),h*f-.048,z*(.877+.123*f)];
    };
    for(let i=1;i<bones.length;i++){
      const [a,w,h]=bones[i-1],[b,r,y]=bones[i];
      const start=bones[i-1],end=bones[i];
      k.face(oak,hull(start,-1,1),hull(end,-1,1),hull(end,1,1),hull(start,1,1));
      for(const d of [-1,1]){
        const A=f=>hull(start,d,f),B=f=>hull(end,d,f);
        for(let j=0;j<8;j++){
          const f=j/8,g=(j+1)/8;
          const color=[dark,wood,0x79472c,wood,0x885438,0x623526,green,green][j];
          k.face(color,A(f),B(f),B(g),A(g));
        }
        for(const f of [.124,.469,.746,.972])k.bar(f>.7?gold:dark,A(f),B(f),.046,5);
        k.bar(oak,[w*d,h+.409,a],[r*d,y+.409,b],.052);
        k.bar(dark,[w*d,h,a],[w*d,h+.413,a],.051);
        for(const u of [.22,.71]){
          const x=lerp(w,r,u)*d,z=lerp(a,b,u),height=lerp(h,y,u);
          k.bar(brass,[x,height-.035,z],[x,height+.423,z],.026);
          k.ball(gold,x,height+.444,z,.067,8);
        }
      }
    }
    for(const row of [bones[0],bones.at(-1)]){
      k.face(wood,hull(row,-1,0),hull(row,1,0),hull(row,1,1),hull(row,-1,1));
    }
    k.box(red,0,2.203,4.164,2.31,1.062,2.29);
    k.box(gold,0,2.768,4.164,2.481,.152,2.438);
    for(const s of [-1,1])for(let i=0;i<4;i++){
      k.box(blue,1.164*s,2.371,3.52+i*.453,.04,.364,.278);
      k.box(gold,1.184*s,2.371,3.52+i*.453,.04,.376,.031);
      k.box(gold,1.186*s,2.371,3.52+i*.453,.04,.043,.294);
    }
    const winds=[];
    for(const [j,[z0,height,length]] of [[-2.7,8.42,4.125],[.783,10.45,5.626],[3.96,7.076,3.46]].entries()){
      k.post(wood,0,height/2,z0,.098,height,.056,9);
      k.ball(gold,0,height,z0,.113);
      k.bar(wood,[-1.25,height-3.387,z0-length*.54],[1.12,height-.61,z0+length*.46],.077);
      for(const d of [-1,1])k.bar(dark,[0,height-.202,z0],[1.275*d,1.653,z0-.716],.021,5);
      const flag=new T.Mesh(new T.PlaneGeometry(2,.621,12,4),new T.MeshStandardMaterial({color:j===1?red:0xffbd55,side:T.DoubleSide}));
      flag.geometry.translate(1,0,0);flag.rotation.y=-PI/2;flag.position.set(0,height-.437,z0);
      const geo=new T.BufferGeometry(),pts=[],tri=[],colors=[];
      for(let i=0;i<=12;i++)for(let n=0;n<=8;n++){
        const u=i/12,b=n/8;
        const hi=height-3.373+2.751*u;
        pts.push(lerp(-1.25,1.12,u)+.836*sin(PI*b)*sin(PI*u*.79),lerp(hi,3.036+.24*u,b),z0+length*(u-.54)+length*(1-u)*.08*b);
        const c=new T.Color(!i||i===12||n===0||n===8?0xdfac65:i%3===1?0xeedbbd:0xffedca);
        colors.push(c.r,c.g,c.b);
        const m=i*9+n;
        if(i&&n)tri.push(m-10,m-1,m,m-10,m,m-9);
      }
      geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.setIndex(tri);geo.computeVertexNormals();
      const cloth=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1}));
      cloth.frustumCulled=false;
      winds.push({flag,cloth});
    }
    const ship=k.finish(scene);ship.scale.setScalar(scale);
    for(const {flag,cloth} of winds)ship.add(flag,cloth);
    animate.push(t=>{
      ship.position.set(x+(9-t)*1.362*scale,.095*sin(t*1.7+phase),z-2.23*sin(.096*t));
      ship.rotation.set(.019*sin(t+phase),1.398+.071*sin(.649*t+phase),.053*sin(1.374*t));
      winds.forEach(({flag,cloth},i)=>{
        const pos=flag.geometry.attributes.position;
        for(let j=0;j<pos.count;j++){
          const u=pos.getX(j);
          pos.setZ(j,.135*u*sin(5.812*t-4.18*u+phase+i));
        }
        pos.needsUpdate=true;cloth.scale.x=1+.05*sin(1.73*t+i);
      });
    });
    return ship;
  }

  function harbor(scene,k,animate){
    lagoon(scene,animate);
    const main=merchantShip(scene,animate,0,-66,1.13,0);
    merchantShip(scene,animate,33,-41,.743,2);
    merchantShip(scene,animate,-28,-82,.915,4);
    for(let i=-23;i<=23;i++){
      const x=i*6.23,z=-118+7.13*sin(i*7.42),h=7+2*sin(i*1.71);
      k.box([stone,0xcc7d59,marble,0xeab371][(i+24)%4],x,h/2,z,6.21,h,9.811);
      k.post(tile,x,h+.98,z,5.72,2.12,.15,4).rotation.y=PI/4;
      for(const y of [h*.25,h*.63,h])k.box(stone,x,y,z,6.31,.149,10.136);
      k.box(ink,x,1.4,z+4.92,1.46,2.71,.16);
      k.box(marble,x,2.86,z+4.92,1.85,.167,.32);
      k.box(oak,x-1.26,h+.784,z+2.25,.581,2.91,.619);
      k.box(stone,x-1.26,h+2.26,z+2.25,.831,.137,.82);
      for(let u=-1;u<=1;u++)for(let j=0;j<3;j++){
        k.box(blue,x+u*1.662,h*(j+.5)/3,z+4.93,.758,1.29,.086);
        k.box(marble,x+u*1.662,h*(j+.5)/3-.681,z+4.96,.909,.156,.212);
      }
    }
    k.box(0xb87c4e,0,.32,-106,300,.84,11);
    k.box(marble,0,.801,-106,302,.148,11.31);
    for(let i=-40;i<=40;i++)k.post(wood,i*3.816,.646,-99.836,.137,1.73);
    for(const [x,z] of [[-35,-106],[32,-113],[46,-105]]){
      k.box(stone,x,3.56,z,11.205,7.332,11.853);
      k.post(0xe0ba87,x,9.57,z,4.54,5.24,4.33,20);
      for(const y of [7.191,7.619,11.953])k.post(marble,x,y,z,4.923,.424,4.925,20);
      for(let i=0;i<18;i++){
        const a=i*TAU/18;
        k.box(blue,x+4.45*sin(a),9.848,z+4.45*cos(a),.75,2.434,.139).rotation.y=a;
        k.post(marble,x+4.53*sin(a+.174),9.56,z+4.53*cos(a+.174),.184,4.153,.163,8);
      }
      for(let j=-2;j<=2;j++){
        k.box(wood,x+j*1.96,3.192,z+5.981,1.166,5.16,.14);
        k.post(marble,x+j*1.96+.98,3.81,z+6.019,.251,6.821);
      }
      k.ball(0x699387,x,11.92,z,4.356,24);
      k.post(gold,x,16.49,z,.257,2.129,.048);
    }
    k.box(tile,-21,11,-107,4,22,4);
    k.box(stone,-21,21,-107,4.921,4,4.919);
    for(const y of [1,1.51,16.19,18.84,23.06])k.box(marble,-21,y,-107,4.75,.315,4.75);
    for(let j=-1;j<=1;j++)for(let i=0;i<5;i++)k.box(wood,-21+j,3.65+2.765*i,-104.96,.408,1.547,.183);
    for(let j=-1;j<=1;j++)k.box(blue,-21+1.293*j,21,-104.525,.722,2.624,.091);
    k.post(green,-21,27,-107,3.319,8,.071,4).rotation.y=PI/4;
    // Loggia, carved stone columns and an early drawtube facing the lagoon.
    k.box(stone,0,4.962,0,11,9.963,7.216);
    k.box(stone,0,9.948,0,11.273,.119,7.362);
    for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++){
      k.box((i+j)%2?0xcd9c71:0xe4c396,i,10.002,j,.991,.019,.991);
    }
    k.box(stone,0,10.48,-3.362,11,.973,.347);
    k.box(marble,0,10.99,-3.366,11,.114,.464);
    for(let i=-2;i<=2;i++){
      if(!i)continue;
      const x=i*2.54;
      k.post(marble,x,12.736,-3.36,.218,5.49,.155,16);
      for(const h of [10.04,10.28,15.136,15.44])k.box(stone,x,h,-3.36,.632,.264,.632);
    }
    k.box(stone,0,15.892,-3.36,11,.773,.752);
    k.post(wood,0,10.79,-2.14,.065,1.573,.043);
    k.post(brass,0,11.437,-2.14,.128,.126,.079,24);
    k.post(gold,0,11.356,-2.14,.139,.039,.139,24);
    for(let i=0;i<3;i++){
      const a=i*TAU/3;
      k.bar(oak,[0,11.374,-2.14],[.52*cos(a),10,.522*sin(a)-2.14],.052);
      for(const h of [.038,.646]){
        k.bar(gold,[.52*cos(a)*(1-h),10+1.374*h,.522*sin(a)*(1-h)-2.14],
          [.52*cos(a)*(.972-h),10+1.374*(h+.028),.522*sin(a)*(.972-h)-2.14],.058);
      }
      k.bar(brass,[0,10.406,-2.14],[.358*cos(a),10.429,.363*sin(a)-2.14],.019);
    }
    const lens=t=>[0,11.64-.103*t,-1.493-t];
    k.bar(dark,lens(0),lens(.274),.054,24);
    k.bar(0x75291b,lens(.27),lens(1.377),.068,24);
    for(const t of [0,.055,.231,.281,.624,.708,1.153,1.221,1.346]){
      k.bar(gold,lens(t),lens(t+.02),t<.23?.06:.078,24);
    }
    k.bar(brass,lens(.635),lens(.714),.09,24);
    k.bar(gold,[-.104,11.561,-2.177],[.104,11.561,-2.177],.03,18);
    k.bar(blue,lens(-.001),lens(.002),.042,22);
    k.ball(0xcee6fa,-.013,11.651,-1.491,.006,8);
    k.ball(0x8fb8d1,.013,11.63,-1.491,.003,8);
    return main;
  }

  function daylight(scene,id,animate){
    const venue=id==='venice',night=id==='trial'||id==='dialogue',autumn=id==='arcetri';
    const noon=venue||id==='padua';
    const haze=night?0x2a212b:venue?0xedceac:noon?0xc1d7db:0xfac89c;
    scene.background=new T.Color(haze);
    scene.fog=new T.FogExp2(haze,venue?.0078:night?.057:.0215);
    const skyMat=new T.ShaderMaterial({
      uniforms:{time:{value:0},top:{value:new T.Color(noon?0x326f9e:0x595e8b)},base:{value:new T.Color(haze)}},
      side:T.BackSide,depthWrite:false,
      vertexShader:`
        varying vec3 ray;
        void main(){
          ray=position;
          gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
        }`,
      fragmentShader:`
        varying vec3 ray;
        uniform vec3 top,base;
        uniform float time;
        void main(){
          vec3 d=normalize(ray);
          float f=smoothstep(-.059,.517,d.y);
          float sun=max(0.,dot(d,normalize(vec3(-.41,.28,-1.))));
          vec2 p=d.xz*3.3/(.12+abs(d.y))+vec2(time*.077,0.);
          float a=.5*sin(p.x+.95*cos(p.y*1.9))+.35*cos(1.7*p.y+p.x*.3)+.13*sin(p.y*6.-p.x*4.);
          vec3 cloud=mix(mix(base,top,f),vec3(1.,.881,.762),.46*smoothstep(.38,.86,a)*smoothstep(.0,.31,d.y));
          gl_FragColor=vec4(cloud+vec3(1.,.76,.52)*(.25*pow(sun,42.)+1.23*pow(sun,1380.)),1.);
          #include <colorspace_fragment>
        }`
    });
    const sky=new T.Mesh(new T.SphereGeometry(310,28,18),skyMat);
    sky.frustumCulled=false;sky.renderOrder=-12;scene.add(sky);
    const main=new T.DirectionalLight(noon?0xffe0a7:0xffb36a,night?.72:3.66);
    const fill=new T.DirectionalLight(0xaacfff,night?.36:.51);
    const hemi=new T.HemisphereLight(night?0x738da9:0xc2d7ed,autumn?0xad7153:0x84665d,night?.62:1.12);
    // Window light from the open colonnade, with a colder fill from the nave.
    main.position.set(venue?-13:-6,venue?17:7,venue?-12:-19);
    fill.position.set(6,8,9);
    main.castShadow=!venue;
    if(!venue){
      Object.assign(main.shadow.camera,{left:-5.4,right:5.4,top:4.6,bottom:-4.6,near:.25,far:33});
      main.shadow.camera.updateProjectionMatrix();
      main.shadow.mapSize.set(1024,1024);
      main.shadow.bias=-.00051;main.shadow.normalBias=.009;
    }
    scene.add(main,fill,hemi);
    if(night){
      const shaft=new T.SpotLight(0xffdb9e,id==='trial'?71:37,12,.475,.76,1.84);
      shaft.position.set(-3.26,4.916,1.05);
      shaft.target.position.set(.18,1.18,id==='trial'?-.95:.082);
      scene.add(shaft,shaft.target);
    }
    const dust=new Float32Array(432*3);
    for(let i=0;i<dust.length;i+=3){
      dust[i]=5.7*sin(i*4.167);dust[i+1]=2.5+2.451*sin(i*9.013);dust[i+2]=4.43*cos(i*3.385);
    }
    const grains=new T.BufferGeometry();
    grains.setAttribute('position',new T.BufferAttribute(dust,3));
    const specks=new T.Points(grains,new T.PointsMaterial({
      size:.006,transparent:true,opacity:.27,color:0xffdf9a,depthWrite:false,blending:T.AdditiveBlending
    }));
    if(!venue)scene.add(specks);
    else {grains.dispose();specks.material.dispose();}
    animate.push(t=>{
      skyMat.uniforms.time.value=t;
      main.position.x=(venue?-13:-6)+.43*sin(.18*t);
      specks.position.set(.434*sin(.31*t),.38*cos(.67*t),.28*sin(.221*t));
      specks.rotation.y=.052*t;
    });
  }

  window.makeGalileoStudy=function makeGalileoStudy(scene,id){
    if(!['pisa','padua','venice','dialogue','trial','arcetri'].includes(id))return null;
    const k=kit(),updates=[];
    daylight(scene,id,updates);
    let ship;
    if(id==='venice')ship=harbor(scene,k,updates);
    else{
      studio(scene,k,id,updates);
      if(id==='pisa'){leaningTower(scene);ironPair(scene,k,0,.127);}
      if(id==='padua')geometryBench(scene,k,updates);
      if(id==='arcetri')ramp(scene,k,updates);
      if(id==='dialogue'||id==='trial')law(scene,k,id==='trial',updates);
    }
    k.finish(scene);
    function frame(part,s,follow,aim){
      if(id==='pisa'){
        if(follow)aim([.22,1.54,1.42],[0,1.32,-.07]);
        else if(part===0)aim([.512-.948*s,1.364+.178*s,1.523-.208*s],[.05,1.235,.119]);
        else if(part===1)aim([-1.276+1.037*s,1.935-.361*s,2.081+1.296*s],[0,1.312,-.088]);
        else aim([-.696+.423*s,1.992+.13*s,1.873-2.36*s],[-5.93,4.43,-27]);
      }else if(id==='padua'){
        if(follow)aim([-.231,1.987,.744],[-.21,1.035,.058]);
        else if(part===0)aim([1.935-2.091*s,2.08-.377*s,4.727-1.158*s],[0,1.446,-.24]);
        else if(part===1)aim([-.527+.573*s,2.173-.283*s,.58],[-.253,1.041,.067]);
        else aim([1.493-.84*s,1.94-.511*s,1.673-.251*s],[.612,1.632,-.078]);
      }else if(id==='venice'){
        const {x,z}=ship.position;
        if(follow)aim([0,11.58,-3.825],[x,5.32,z]);
        else if(part===0)aim([-2.03+1.39*s,12.312-.681*s,.516-.47*s],[0,11.43,-2.37]);
        else if(part===1)aim([-.216+.419*s,11.68-.612*s,-3.851],[x,5.35,z]);
        else aim([x-13+16*s,3.04+3.24*s,z+17+4*s],[x,5.32,z]);
        return follow?12:part===1?lerp(38,14,smoothstep(s,.01,.94)):40;
      }else if(id==='dialogue'){
        if(follow)aim([.24,2.235,.726],[.166,1.04,.114]);
        else if(part===0)aim([-.172-.428*s,2.04-.135*s,.862-.23*s],[-.457,1.062,.085]);
        else if(part===1)aim([.061+.323*s,2.151-.089*s,.791-.401*s],[.18,1.062,.118]);
        else aim([1.416-.891*s,1.88-.231*s,.925+.576*s],[.738-.342*s,1.451-.115*s,-.018]);
      }else if(id==='trial'){
        if(follow)aim([-.779,1.643,1.748],[0,1.32,-.45]);
        else if(part===0)aim([-1.963+2.145*s,1.383+.277*s,6.075-2.378*s],[0,1.727,-1.285]);
        else if(part===1)aim([1.747-1.094*s,2.52-.621*s,2.319-.427*s],[0,1.19,-.1]);
        else aim([-.352+.665*s,1.875+.366*s,.894-.528*s],[0,1.061,.118]);
      }else{
        const t=(part+s)*6;
        if(t<8.5&&follow)aim([-.14,1.579,2.112],[0,1.613-.016*t,.192]);
        else if(t<8.5){
          const u=t/8.5;
          aim([.485-.771*u,1.572+.146*u,2.535-.397*u],[0,1.607-.118*u,.184]);
        }
        else if(follow)aim([.41,2.071,1.861],[.384,1.35,.219]);
        else if(t<12.5)aim([-.708-.093*(t-8.5),2.278-.045*(t-8.5),.555],[-.951,1.07,.091]);
        else{
          const q=(t-12.5)/5.5;
          aim([-.04+1.12*q,1.533+.407*q,2.375+.333*q],[.077+.492*q,1.313,.181]);
        }
      }
      return id==='pisa'&&part===2&&!follow?45:40;
    }
    return {animate(t){for(const update of updates)update(t);},frame};
  };
})();
