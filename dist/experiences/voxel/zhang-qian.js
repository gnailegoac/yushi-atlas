// The unfinished map. Anonymous couriers, caravan hands and townspeople only.
// Brick proportions, sky, palette and directional light follow the third market scene.
window.VOXEL_SCENES=window.VOXEL_SCENES||{}
window.VOXEL_SCENES['zhang-qian']=function(T,scene,chapter){
 const id=chapter.id
 const {PI,sin,cos,min,max,abs,floor,round}=Math;
 let seed=681;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const sat=x=>max(0,min(1,x)),S=x=>(x=sat(x),x*x*(3-2*x)),start=(t,a,b)=>S((t-a)/(b-a));
 const white=0xfff0ce,marble=0xffe3a6,peach=0xe9b973,beige=0xe1a977,clay=0xcb4c24,rose=0xf33819,red=0xb31319,
 ochre=0xab7033,ink=0x351e27,blue=0x124a70,bronze=0xa73c17,gold=0xffbc12,olive=0x508522,sea=0x009683;
 const V=(...p)=>new T.Vector3(...p);
 scene.background=new T.Color(0x70d7ff);scene.fog=new T.FogExp2(0xb6ebff,.019);
 scene.add(new T.HemisphereLight(0xfffaff,0xe2b09e,1.91));
 const sun=new T.DirectionalLight(0xffecd0,2.48);sun.position.set(13,24,10);sun.castShadow=true;
 sun.shadow.mapSize.set(1280,1280);sun.shadow.bias=-.00024;sun.shadow.normalBias=.015;
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:14,bottom:-14,near:.25,far:68});sun.shadow.camera.updateProjectionMatrix();scene.add(sun);
 const geom=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),tmp=new T.Object3D();
 const anchors=new T.InstancedBufferAttribute(new Float32Array(5200*4),4).setUsage(T.DynamicDrawUsage)
 const focus=V();let owner=null
 const color=new T.Color();
 function batch(n,dynamic=false){
  let body=new T.InstancedMesh(geom,mat,n),k=0;body.frustumCulled=false;body.castShadow=body.receiveShadow=true;scene.add(body);
  if(dynamic)body.instanceMatrix.setUsage(T.DynamicDrawUsage);
  function brick(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,light=1){
    if(dynamic){
     if(owner)anchors.setXYZW(k,owner[0],owner[1],owner[2],owner[3])
     else anchors.setXYZW(k,x,y,z,0)
    }
    tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();body.setMatrixAt(k,tmp.matrix);body.setColorAt(k++,color.setHex(c).multiplyScalar(light))
  }
  function done(){if(k>n)throw Error('capacity '+k);body.count=k;body.instanceMatrix.needsUpdate=true;if(body.instanceColor)body.instanceColor.needsUpdate=true;k=0}
  return [brick,done,body]
 }
 const roof=0x284454,teal=0x008f83,plum=0x922752,wine=0xb1262d,cobalt=0x195a9d,
       apricot=0xe6a14f,forest=0x255c30,skyblue=0x78d7f2,snow=0xf2fcff,hazel=0x6a3a27,
       pine=0x1a7453,moss=0x80af31,sand=0xe7b469,cinnamon=0x954527,earth=0xac6640;
 const tau=PI*2,half=PI/2,mix=(a,b,s)=>a+(b-a)*s,gauss=(t,u,k)=>Math.exp(-((t-u)**2)*k)
 const acts={
   frontier:[[0,'border']], departure:[[0,'gate'],[9,'dunes']],
   steppe:[[0,'camp'],[12,'escape']], dayuan:[[0,'orchard'],[6,'river']],
   bactria:[[0,'bazaar']],return:[[0,'snow'],[5,'home']],report:[[0,'hall']],
   secondMission:[[0,'muster'],[7,'pass']],wusun:[[0,'pasture'],[10,'fork']],
   reception:[[0,'street'],[11,'audience']],trade:[[0,'crossing']]
 }[id]
 // Nested local coordinate systems for heads, scenery and pack saddles.
 function frame(draw,x,y,z,angle=0,scale=1){
  const c=cos(angle)*scale,s=sin(angle)*scale
  function point(i,j,k){return [x+c*i+s*k,y+scale*j,z+c*k-s*i]}
  function put(col,i,j,k,w,h,l,rx=0,ry=0,rz=0,L=1){
   draw(col,x+c*i+s*k,y+j*scale,z+c*k-s*i,w*scale,h*scale,l*scale,rx,ry+angle,rz,L)
  }
  put.point=point
  return put
 }
 function link(draw,c,a,b,w,d=w){
   let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],h=Math.hypot(x,y,z)
   draw(c,a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,w,h+.031,d,Math.atan2(Math.hypot(x,z),y),Math.atan2(x,z))
 }
 function trees(draw,x,z,size,type){
  const q=frame(draw,x,0,z,0,size)
  q(hazel,0,1.29,0,.333,2.58,.33)
  if(type==='pine'){
   for(let k=0;k<5;k++){
    let w=2.411-.412*k
    q(k%2?forest:pine,0,1.445+.62*k,0,w,.71,w)
    if(id==='return')q(snow,0,1.846+.621*k,0,w*.96,.19,w*.96)
   }
  }else{
   const col=type==='gold'?[0xfaa418,0xffca25,0xf68719,0xc15515]:[forest,olive,moss,0xabc737]
   for(let i=0;i<13;i++){
    let r=i<6?1.03:.64
    q(col[i<6?i%2:i<9?1:2],r*sin(i*2.4),1.866+i*.111,r*cos(i*2.4),1.03,.9,1.07)
   }
   q(col[3],0,3.556,0,1.28,.67,1.219)
   if(type==='fruit')for(let j=0;j<9;j++)q(j%2?rose:gold,1.43*sin(j*2.4),1.642+j%3*.36,1.45*cos(j*2.4),.212,.25,.197)
  }
 }
 function tower(q,w,y,d,tint=roof){
   q(ink,0,y-.25,0,w-.81,.523,d-.91)
   q(gold,0,y-.127,0,w-.72,.097,d-.83)
   for(let j=0;j<6;j++){
    const f=j/6
    q(j%2?tint:roof,0,y+j*.224,0,w-1.99*f,.227,d*(1-f))
   }
   q(teal,0,y+1.346,0,w-1.312,.213,.365)
   for(let d0 of [-1,1]){
    q(tint,d0*(w*.5-.64),y+1.47,0,.475,.415,.393)
    q(gold,d0*(w*.5-.58),y+1.76,0,.214,.224,.211)
    for(let l of [-1,1]){
     q(tint,d0*(w*.5-.351),y+.185,l*(d*.5-.348),.687,.271,.71)
     q(tint,d0*(w*.5-.15),y+.397,l*(d*.5-.143),.391,.24,.42)
    }
   }
 }
 function lantern(q,x,y,z){
   q(ink,x,y+.38,z,.04,.6,.04)
   q(rose,x,y,z,.318,.413,.315)
   for(let d of [-1,1])q(gold,x,y+d*.191,z,.258,.081,.257)
   q(wine,x,y-.355,z,.074,.269,.071)
 }
 function building(q,w,d,y,levels){
  for(let j=0;j<levels;j++){
   let h=y+j*3.61,a=w-j*1.9,b0=d-j*.89
   q(red,0,h+1.17,0,a,2.33,b0)
   for(let s of [-1,1]){
    q(marble,0,h+.294,s*b0*.5,a,.55,.165)
    q(ink,0,h+1.58,s*b0*.5,a,.976,.16)
    const r=floor(a*.888)
    for(let k=-r;k<=r;k++){
     let x=k*(a-.4)/(2*r)
     q(k%4===0?rose:ochre,x,h+1.236,s*(b0*.5+.072),k%4===0?.237:.071,2.12,.181)
    }
    q(gold,0,h+1.399,s*(b0*.5+.17),a,.055,.054)
    for(let l of [-1,1]){
     q(rose,l*(a*.5-.09),h+1.11,s*b0*.5,.316,2.351,.31)
     q(ochre,l*(a*.5-.09),h+2.054,s*b0*.5,.542,.201,.49)
     lantern(q,l*(a*.5-.232),h+1.693,s*(b0*.5+.651))
    }
   }
   tower(frame(q,0,0,0),a+1.823,h+2.577,b0+1.681,j%2?teal:blue)
  }
 }
 function gate(draw,z){
  let q=frame(draw,0,0,z)
  for(let l of [-1,1]){
   q(0xce8f50,l*11.4,1.871,0,16.11,3.741,2.37)
   q(peach,l*11.4,3.799,0,16.14,.265,2.542)
   q(beige,l*4.169,2.204,0,1.46,4.411,3.433)
   for(let k=0;k<17;k++)q(ochre,l*(4.99+k*.889),4.224,0,.678,.673,2.38)
   for(let k=0;k<6;k++)q(hazel,l*3.32,1.91,k*.515-1.19,.264,3.82,.503)
   q(red,l*3.271,1.983,-.041,.317,3.996,3.661)
   for(let k=0;k<6;k++)q(gold,l*3.07,.471+k*.552,1.523,.141,.14,.136)
   building(frame(q,l*10.65,3.891,0,0,.757),4.639,3,0,1)
   lantern(q,l*2.7,3.683,1.72)
  }
  q(peach,0,4.413,0,10,.978,3.42);q(red,0,4.759,0,11,.219,4.13)
  building(frame(q,0,0,0),10.65,3.71,4.746,2)
 }
 function stall(q,a,b,kind=0){
   q(ochre,0,.418,0,2.627,.839,1.14);q(bronze,0,.856,0,2.763,.146,1.267)
   for(let k of [-1,1]){
    q(ink,1.173*k,1.643,-.276,.145,2.34,.15)
    q(hazel,1.173*k,2.427,0,.135,.119,2.088)
   }
   for(let j=-4;j<=4;j++){
    const x=j*.332
    q(j%2?a:b,x,2.645,-.121,.329,.173,2.12,.153)
    q(j%2?a:b,x,2.342,.932,.329,.266,.099)
   }
   for(let i=-1;i<=1;i++){
    const x=i*.852
    q(hazel,x,.996,.04,.82,.105,.933)
    if(kind===1){
     for(let k=0;k<4;k++)q([cobalt,gold,rose,plum,teal][(k+i+2)%5],x,1.08+k*.112,.04,.678,.114,.65)
     q(gold,x+.14,1.286,.04,.094,.495,.663)
    }else for(let k=0;k<13;k++)q(i===1?gold:i?rose:moss,x+rnd()*.56-.26,1.106+.19*rnd(),rnd()*.66-.266,.196,.194,.192)
   }
 }
 function hut(q,w=4){
  q(earth,0,1.481,0,w,2.962,3.083);q(sand,0,2.994,0,w+.371,.333,3.435)
  q(hazel,0,.99,1.56,1,1.98,.137)
  for(let d of [-.318,.318]){
   q(blue,d*w,1.727,1.55,.533,.864,.1)
   q(ochre,d*w,1.265,1.65,.775,.144,.27)
  }
  for(let i=-2;i<=2;i++)q(clay,w*i*.21,3.316,0,.47,.388,3.138)
 }
 function tent(q,tint){
  for(let j=0;j<10;j++){
   let w=[4.36,4.45,4.41,4.41,4.41,4.31,3.27,2.31,1.27,.842][j]
   q([1,4,8].includes(j)?tint:white,0,.137+j*.277,0,w,.28,w*.743)
   q(j===1||j===4||j===8?tint:white,0,.137+j*.277,0,w*.812,.28,w*.907)
  }
  q(hazel,0,.746,1.981,1.357,1.514,.195);q(ink,0,.668,2.079,.929,1.337,.098)
  for(let d of [-1,1])q(tint,d*.545,.693,2.111,.174,1.403,.131)
 }
 function flag(q,tint){
  q(hazel,0,2,0,.124,4,.13);q(gold,0,4.173,0,.237,.239,.241)
  q(tint,.581,3.269,0,1.14,1.444,.108);q(gold,.544,3.321,.009,.392,.388,.151,0,0,.763)
 }
 // Each hard cut has separate terrain but shares the same light and live cast.
 function terrain([startTime,place]){
  const [far,finishFar,farMesh]=batch(4100),[b,finish,nearMesh]=batch(7400)
  farMesh.castShadow=farMesh.receiveShadow=false
  const any=(...p)=>p.includes(place)
  const city=any('gate','home','hall','muster','street','audience')
  const desert=any('border','dunes','pass','crossing'),winter=place==='snow',river=place==='river',market=place==='bazaar'
  const ground=city?peach:desert||market?sand:winter?snow:any('orchard','river')?0x88c84c:0x8aba3c
  far(ground,0,-.594,0,123,1,123)
  for(let j=0;j<49;j++){
   const a=j*2.4,x=sin(a)*48,z=cos(a)*48
   for(let k=0;k<4;k++)far(winter?snow:0xffffef,x+k*1.351,9+j%6*2+k%2,z,4+rnd()*3,1+rnd()*2,3+rnd()*3)
  }
  for(let i=0;i<121;i++){
   const a=i*2.4,r=24+rnd()*18,x=sin(a)*r,z=cos(a)*r
   if(city){
    let y=2+rnd()*5,w=3+rnd()*3
    far(i%3?marble:beige,x,y/2-.26,z,w,y,4.18)
    for(let k=0;k<4;k++)far(k%2?blue:roof,x,y-.311+k*.344,z,w+.65-.22*k,.346,5.238-k*1.273)
    far(wine,x,y-1.16,z+2.11,w*.776,.621,.127)
   }else{
    const snowy=winter||(!market&&(!desert||i%4===0))
    const y=1.83+(winter?19:desert?8:14)*rnd()**1.46,w=5.675+rnd()*6.221
    for(let k=0;k<7;k++){
     const h=y/7
     let c=snowy?(k>=5&&y>8?snow:k>2?0x7799ae:0x688597):[0xc77645,0xd89052,0xe5a967][i%3]
     far(c,x+.27*k,h*(k+.5)-.12,z,w*(1-.127*k),h+.022,w*(1-.121*k),0,0,0,.711+rnd()*.287)
    }
   }
  }
  if(city){
   for(let d of [-1,1])for(let i=-2;i<=2;i++)building(frame(far,d*(13.96+rnd()*2),0,i*6.3,-d*half),5,4,0,1)
  }
  finishFar()
  // A walkable road, stepped shoulders and relief beyond the route.
  b(ground,0,-.279,0,49,.385,51)
  const path=any('pasture','camp','orchard','river')?2:desert?3:4
  const road=winter?0xd5f0f8:city?white:market?peach:desert?0xf1bc75:0xe3bb76
  for(let i=-10;i<=10;i++)for(let j=-13;j<=13;j++){
   const x=i*1.138,z=j*1.084
   if(river&&j< -3)continue
   let on=abs(i)<=path
   if(place==='fork')on=abs(i)<=1||z<0&&abs(abs(x)+z*.831)<1.5
   const paved=city||market
   let c=on?road:ground
   if(paved)c=abs(i)===path?j%2===0?red:rose:abs(i)>path?peach:(j%3?white:marble)
   let top=on||paved?0:rnd()*.169
   b(c,x,top-.107,z,1.135,.213,1.081,0,0,0,.873+rnd()*.166)
   if(!on&&!paved&&rnd()<.574){
    const size=.119+rnd()*.288
    if(!desert&&!winter){
     b(rnd()<.5?olive:moss,x+.024,top+.174,z,.076,.377,.066)
     b(j%4?gold:0xfa7793,x+.04,top+.343,z,.162,.156,.163)
     b(pine,x-.097,top+.187,z,.154,.058,.121)
    }else b(winter?0xb7d4e1:i%2?peach:earth,x,top+.039,z,size*1.63,size*.62,size)
   }
  }
  if(city&&!any('hall','audience')){
    gate(b,any('street')?-5.312:-7.51)
    for(let d of [-1,1]){
     for(let j=-1;j<3;j++){
      let x=d*(9.633+.333*rnd()),z=j*4.34+2.281
      building(frame(b,x,0,z,-d*half,.794),4.58,3,0,j===2?2:1)
      trees(b,d*6.78,z+1.829,.97,place==='home'?'gold':'fruit')
      if(any('street','home')||j%2===0)stall(frame(b,d*5.63,0,z,-d*half),d<0?wine:teal,white,j%2)
     }
     for(let k=0;k<4;k++)flag(frame(b,3.786*d,0,-5.72+k*4.82,-d*half),place==='muster'?rose:red)
    }
  }
  if(any('hall','audience')){
   for(let d of [-1,1]){
    for(let i=0;i<5;i++)b(hazel,d*4.636,1.011,(i-2)*4.19,.43,2.036,.43)
    for(let k=-2;k<=2;k++){
     let z=k*3.874
     b(red,d*4.889,2.486,z,.62,4.972,.628)
     b(gold,d*4.889,4.861,z,.838,.276,.833)
     b(roof,d*4.889,.301,z,.87,.607,.874)
     lantern(frame(b,d*4.23,0,z),0,4.011,0)
     trees(b,d*7.636,z,.951,'gold')
    }
    tower(frame(b,d*5.232,0,0,half),19,5.362,3.221)
   }
   building(frame(b,0,0,-10,0),12.29,4.371,0,2)
   for(let i=0;i<5;i++)b(white,0,i*.171+.079,-5.79-i*.277,11.84-i*.398,.173,4.27-i*.581)
   b(red,0,.006,-.848,2.43,.015,11.59)
   for(let d of [-1,1])b(gold,1.091*d,.016,-.848,.064,.013,11.49)
   if(place==='hall'){
    for(let i of [-1,1])for(let d of [-1,1])b(hazel,i*1.534,.424,d*.711,.187,.861,.156)
    b(hazel,0,.857,0,3.644,.188,1.883);b(bronze,0,.911,0,3.714,.056,1.931)
    b(white,0,.972,0,3.39,.043,1.664)
    for(let j=-7;j<=7;j++){
     let z=.296*sin(j*.759)
     b(0x2d9fd2,j*.188,1.011,z,.224,.036,.21)
     b(moss,j*.182,1.071,z-.39,.198,.143+.121*cos(j*3),.198)
     if(j%3===0)b(roof,j*.182,1.181,z-.391,.183,.08,.181)
    }
    for(let d of [-1,1])for(let j=0;j<3;j++)b(j%2?rose:gold,d*1.487,1.063+.091*j,.359,.31,.089,.49)
   }
  }
  if(market){
   for(let d of [-1,1])for(let j=-2;j<=2;j++){
    const z=j*3.981-.728
    hut(frame(b,d*7.637,0,z,-d*half),4.161)
    stall(frame(b,d*4.631,0,z,-d*half),[teal,plum,rose,gold,blue][2+j],white,j%2===0?1:0)
    if(j%2===0)trees(b,d*5.58,z+2.134,1.237,'fruit')
   }
   for(let k=-2;k<=2;k++)hut(frame(b,k*4.622,0,-9.63),4.369)
   stall(frame(b,.03,0,-2.37),plum,gold,1)
   for(let d of [-1,1])for(let i=0;i<3;i++){
    let q=frame(b,d*(1.761+i*.492),0,-2.686)
    q([clay,cobalt,teal][i],0,.45,0,.447,.681,.452);q(gold,0,.663,0,.458,.12,.459)
    q(bronze,0,.839,0,.304,.101,.319)
   }
   for(let k=-5;k<=5;k++){
    const x=k*.966,h=4.739+.065*k*k
    b(hazel,x,h,-1.71,1,.061,.08,0,0,.134*k)
    b([rose,blue,teal,gold,plum][(5+k)%5],x,h-.383,-1.71,.703,.777,.067)
    b(gold,x,h-.689,-1.73,.717,.093,.097)
   }
  }
  if(any('border','dunes','pass','crossing','escape')){
   for(let j=-3;j<=3;j++)for(let d of [-1,1]){
    const q=frame(b,d*(7.25+rnd()*4),-.114,j*5.19,0)
    for(let k=0;k<5;k++)q(desert?k%2?apricot:beige:olive,k*.155,k*.524,0,5.17-k*.791,.569,4.623-k*.833)
   }
   if(any('crossing','dunes')){
    for(let d of [-1,1])for(let k=0;k<6;k++){
     const x=d*(4.887+1.135*rnd()),z=-11+k*4.079
     const a=frame(b,x,0,z,0,.788+.384*rnd())
     a(hazel,0,1.55,0,.266,3.062,.261)
     for(let i=0;i<6;i++){
      const r=i*tau/6
      for(let j=0;j<3;j++)a(j===2?forest:olive,(1+j)*sin(r)*.519,3.166-j*.196,(1+j)*cos(r)*.516,.392,.267,.712,0,r)
     }
     for(let j=-1;j<=1;j++)a(earth,.264*j,2.756,.246,.189,.351,.219)
    }
    if(place==='crossing')for(let d of [-1,1]){
     stall(frame(b,d*5.581,0,-2.265,-d*half),d>0?cobalt:red,white,1)
     hut(frame(b,d*8.156,0,-2.381,-d*half),4.861)
     for(let k=0;k<4;k++){
      b(ochre,4.19*d,.344,-5.668+.756*k,.811,.688,.721)
      b(gold,4.19*d,.693,-5.668+.756*k,.848,.116,.743)
     }
    }
   }
   if(any('border','pass')){
    for(let d of [-1,1]){
     const q=frame(b,d*5.326,0,-5.16)
     for(let i=0;i<5;i++)q(i%2?earth:ochre,0,.643+1.088*i,0,3.41-.174*i,1.095,3.41-.171*i)
     building(frame(q,0,0,0,0,.79),3.976,3.63,7.003,1)
     flag(frame(q,d*2,0,2.11,d*half),wine)
    }
   }
  }
  if(any('pasture','camp','fork','escape')){
   for(let j=0;j<8;j++){
    let a=tau*(j+1)/9
    if(place==='fork'&&cos(a)<.15)continue
    tent(frame(b,8*sin(a),0,8*cos(a),a+PI,.83+.241*rnd()),j%2?wine:cobalt)
   }
   if(place==='camp'){
    for(let d of [-1,1])for(let j=-6;j<7;j++){
     b(hazel,d*4.69,.721,j*1.139,.126,1.442,.131)
     b(ochre,d*4.69,.955,j*1.139,.129,.137,1.147)
    }
   }
  }
  if(river){
   b(0x2cbbe1,0,.028,-8.93,34,.141,10.268)
   for(let k=0;k<35;k++)b(0xe5b972,k*.964-16.3,.096,-3.861,.966,.11,.431+.408*rnd())
   for(let k=-8;k<=8;k++)b(moss,k*2,.246,-16,2,1.15,5.88)
   for(let i=-2;i<=2;i++){
    hut(frame(b,i*4.63,.796,-15.6),4.07)
    trees(frame(b,0,.75,0),i*4.63+2.123,-14.87,1.217,'fruit')
   }
  }
  if(place==='fork'){
   for(let d of [-1,1])for(let k=0;k<6;k++)trees(b,d*(6.31+k%3*1.221),-9.33-1.41*k,.831+.158*(k%3),'pine')
   for(let d of [-1,1])flag(frame(b,d*4.971,0,-.901,d*-.68),d>0?wine:cobalt)
  }
  if(any('orchard','river','snow')){
   for(let j=0;j<52;j++){
    let x=(j%2?1:-1)*(3.522+rnd()*11.274),z=-13+rnd()*26
    if(river&&z< -3.12)continue
    trees(b,x,z,.48+.949*rnd(),winter?'pine':'fruit')
   }
   if(winter)for(let i=-29;i<=23;i++)for(let d of [-1,1])b(0x83accc,.254*d+sin(i*.275),.006,i*.523,.192,.03,.29)
  }
  finish()
  nearMesh.material=mat.clone()
  nearMesh.material.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(length(vViewPosition)<1.66)discard;
    ${market?'if(vViewPosition.z<3.55 && cameraPosition.z<-.937)discard;':''}
   `)
  }
  return {startTime,place,nearMesh,farMesh}
 }
 const stages=acts.map(terrain)
 const [p,done,live]=batch(5200,true)
 // Orbiting into a pack animal should not fill the entire viewport with
 // disconnected boxes. Exclude complete near-camera actors as a unit.
 live.geometry=geom.clone()
 live.geometry.setAttribute('anchor',anchors);live.material=mat.clone()
 live.material.onBeforeCompile=s=>{
  s.uniforms.focus={value:focus}
  s.vertexShader='attribute vec4 anchor;uniform vec3 focus;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec3 look=(viewMatrix*vec4(focus,1.)).xyz;
   vec3 pivot=(viewMatrix*vec4(anchor.xyz,1.)).xyz;
   if(anchor.w>0. && pivot.z>look.z+1.27 && pivot.z>-anchor.w && abs(pivot.x)<anchor.w)
      gl_Position=vec4(-3.,0.,0.,1.);
  `)
 }
 // All dialogue envelopes are sampled from the chapter's recorded take.
 function lips(role,t){
  if(!role)return 0
  const j=chapter.roles.findIndex((who,i)=>who===role&&t>=chapter.cues[i]&&t<chapter.ends[i])
  if(j<0)return 0
  const row=chapter.mouth[j]||''
  return +(row[floor((t-chapter.cues[j])*24)]||0)/9
 }
 const coats=[teal,0xf58219,plum,0x4a8bd7,0xffebc4,red,0x738c2a,ochre]
 const skins=[0xe1a16d,0xbf7847,0xf5b682,0xb4613d]
 const young= {cloth:teal,trim:gold,skin:skins[0],hair:ink,emblem:gold}
 const elder= {cloth:0x9d4333,trim:white,skin:0xd49055,hair:0xc1beb5,beard:1,cap:blue}
 const brother={cloth:cobalt,trim:gold,skin:skins[2],hair:ink,emblem:gold,scarf:rose}
 const trader= {cloth:plum,trim:marble,skin:skins[1],hair:0x472722,beard:1,cap:0xffddb4,west:true}
 const guest={cloth:rose,trim:marble,skin:0xc37a46,hair:0x402623,cap:0x286780,west:true,beard:1}
 const clerk={cloth:0x487f75,trim:marble,skin:skins[0],hair:ink,hat:true,beard:1}
 const extras=Array.from({length:18},(_,j)=>({cloth:coats[(j+3)%8],trim:j%2?white:gold,skin:skins[j%4],hair:j%4?ink:hazel,west:j%3===2,beard:j%4===2,cap:j%3===2?j%2?white:cobalt:0}))
 let t=0
 // A stylised but articulated Han robe. Feet, head and hands rotate in
 // local space, so the courier can keep his eyes on a companion while moving.
 function person(who,x,y,z,a,opts={}){
  let {role,walk=0,cycle=t*6.939,turn=0,look=0,reach=0,point=0,wave=0,fold=0,scale=1,ride=false,map=0,sad=0,handL,handR}=opts
  let swing=sin(cycle),hip=walk*.061*abs(swing),q=frame(p,x,y+hip,z,a,scale)
  const {cloth,skin,trim,hair}=who,voice=lips(role,t)
  let from=owner;if(!owner)owner=[x,y+scale*1.345,z,1.856]
  for(let d of [-1,1]){
   const off=walk*d*swing
   let sy=.094+.173*walk*max(0,cos(cycle)*d),toe=.343*off
   if(ride){
    q(cloth,.39*d,.453,.066,.197,.457,.211,-.172)
    q(ink,.449*d,.211,.195,.202,.178,.33)
    q(hazel,.447*d,.074,.179,.22,.08,.329)
   }else{
    q(ink,d*.172,sy-hip/scale,toe+.043,.223,.144,.327)
    link(q,0x4b3944,[d*.169,.486,-.026],[d*.168,sy-hip/scale,toe],.179,.186)
    q(ochre,d*.168,.243+sy*.29,toe*.621,.193,.064,.212)
   }
  }
  q(cloth,0,.59,0,.659,.432,.488)
  q(trim,0,.468,0,.673,.059,.506)
  q(cloth,0,1.019,0,.599,.723,.43)
  q(hazel,0,.851,0,.628,.096,.461);q(gold,.02,.856,.245,.114,.097,.041)
  q(skin,0,1.391,0,.237,.168,.249)
  for(let i=0;i<6;i++)q(trim,.204-i*.067,1.365-i*.083,.224,.147,.109,.047)
  q(white,-.12,1.307,.22,.103,.249,.049,0,0,.716)
  q(trim,.196,1.31,0,.137,.141,.457)
  if(who.emblem) {
   q(hazel,-.291,.718,.16,.188,.211,.136);q(who.emblem,-.284,.775,.241,.079,.073,.049)
   q(hazel,0,1.016,-.274,.365,.293,.132)
   q(gold,0,1.143,-.357,.367,.053,.027)
  }
  if(who.scarf){
   q(who.scarf,0,1.377,.031,.704,.113,.466)
   for(let i=0;i<4;i++)q(who.scarf,-.26-.085*i,1.301+.104*sin(7*t-i),-.326-.141*i,.139,.136,.176)
  }
  let breathe=.028*cos(t*2.873+z)+voice*.026
  const H=1.744+.013*cos(t*4.236+x)+breathe-sad*.051
  const face=frame(q,0,H,.044*sad,turn)
  face(skin,0,0,0,.622,.611,.557);face(hair,0,.286,-.036,.684,.199,.626)
  face(hair,0,.087,-.249,.66,.408,.15)
  for(let d of [-1,1]){
   face(hair,d*.278,.124,.122,.107,.211,.241)
   const eye=.043+look*.113-sad*.052
   face(ink,d*.132,eye,.288,.071,((t+.162*z+25)%3.87<.087)?.02:.088,.036)
   if(role)face(white,d*.132-.011,eye+.018,.309,.02,.023,.008)
   face(ink,d*.132,eye+.111+voice*.021,.299,.134,.04,.03,0,0,d*(-.181*sad+.042))
   face(skin,d*.331,-.023,.006,.091,.133,.131)
  }
  face(skin,0,-.048+look*.112-sad*.05,.306,.087,.091,.074)
  face(ink,0,-.163+look*.112-sad*.048,.291,.131,.034+.087*voice,.034)
  if(who.beard){
   face(hair,0,-.247,.221,.316,.092,.177)
   face(hair,0,-.319,.24,.189,.091,.143)
   for(let j of [-1,1])face(hair,.091*j,-.108,.29,.116,.044,.055)
  }
  if(who.west||who.cap){
   face(who.cap||marble,0,.343,-.024,.764,.184,.686)
   face(who.trim,0,.432,-.027,.676,.063,.6)
   face(who.cap||marble,0,.51,-.044,.581,.131,.509)
   face(gold,0,.349,.326,.109,.106,.048,0,0,.776)
   if(who.west)face(who.cap||marble,-.305,.051,-.31,.116,.614,.171)
  }else{
   face(hair,0,.425,-.101,.276,.134,.259)
   face(who.hat?ink:trim,0,.479,-.101,.303,.055,.269)
   face(hair,0,.559,-.113,.218,.141,.232)
   if(who.hat)face(ink,0,.441,0,.718,.292,.433)
  }
  const grips=[]
  for(let j=0;j<2;j++){
   const d=j?1:-1,h=j?wave:point,reachAmount=max(reach,map,fold)
   const E=[d*(.404+.173*h),1.013+h*.289,.049+.126*reachAmount-.184*swing*d*walk]
   const W=(j?handR:handL)||[d*(.406+.353*h-.104*reachAmount-.235*fold),
     .858+.297*reachAmount+h*(j?.757+.091*sin(9*t):.386)+.068*abs(swing*walk)+breathe,
     .091+.394*reachAmount+.263*h-.337*swing*d*walk*(1-reachAmount)]
   link(q,cloth,[.349*d,1.312,0],E,.206,.265)
   const near=E.map((v,i)=>mix(v,W[i],.792))
   link(q,cloth,E,near,.183,.204)
   link(q,trim,E.map((v,i)=>mix(v,W[i],.622)),near,.196,.212)
   q(skin,...W,.157,.172,.178)
   grips.push(q.point(...W))
  }
  if(map>.01)mapRoll(q,.006,1.168+breathe,.527,.985*map,opts.progress||0)
  owner=from;return grips
 }
 function mapRoll(q,x,y,z,s,progress){
  const pane=frame(q,x,y,z,0,s)
  pane(white,0,0,0,.69,.416,.044)
  for(let d of [-1,1]){
   pane(ochre,d*.352,0,0,.073,.509,.086)
   pane(gold,d*.352,.262,0,.077,.054,.089)
  }
  for(let j=0;j<9;j++){
   const x=j*.064-.26,y=.048*sin(j*1.47)+.025
   if(j<5+progress*4)pane(j%4?wine:red,x,y,.031,.051,.041,.025)
   if(j%3===1)pane(teal,x,-.081,.032,.082,.043,.022)
  }
 }
 const horseColors=[0x8e4323,0x65321d,0xf7e9c3,0xb9622e,0x443038,0xc27f46]
 function mount(x,z,a,style=0,opts={}){
  const {v=1,gallop=false,pack=false,camel=false,size=1,role,who,head=0,turn=0,wave=0,point=0,map=0,y=0}=opts
  let phase=t*(gallop?10.437:6.71)+style*1.781,leap=gallop?.17:.065,hop=v*leap*abs(cos(phase))
  const q=frame(p,x,y,z,a,size),lift=camel?.153:0
  owner=[x,y+1.362*size,z,2.38*size]
  const h=1.093+hop+lift,coat=camel?style%2?0xc18343:0xe4a75e:horseColors[style%6]
  const dark=camel?0x8e5126:style%3?0x39201c:0x542016
  q(coat,0,h,0,.723,.713,1.791)
  q(coat,0,h+.076,.72,.671,.763,.555)
  q(coat,0,h+.044,-.756,.714,.747,.544)
  for(let d of [-1,1])for(let l of [-1,1]){
   const ph=phase+(d*l<0?PI:0)+(l<0?.408:0)
   const toe=sin(ph)*v*(gallop?.546:.358),rise=max(0,cos(ph))*v*(gallop?.372:.181)
   const K=[d*.249,h*.504+rise*.571,l*.681+toe*.521+l*.108]
   const F=[d*.252,.131+rise,l*.681+toe]
   link(q,coat,[.249*d,h-.131,l*.658],K,.216)
   link(q,camel?dark:coat,K,F,.154)
   q(ink,F[0],F[1]-.043,F[2]+.023,.192,.175,.269)
  }
  const zz=1.054+.061*cos(phase),top=h+.766+.097*cos(phase)*v+lift*1.86+head
  link(q,coat,[0,h+.07,.732],[0,top,zz],camel?.322:.466,.495)
  q(coat,0,top,zz+.203,.437,.473,.683)
  q(camel?beige:dark,0,top-.109,zz+.591,.438,.271,.246)
  q(rose,0,top-.053,zz+.442,.463,.399,.071)
  q(camel?apricot:marble,0,top+.075,zz+.533,.076,.181,.039)
  for(let d of [-1,1]){
   q(ink,d*.226,top+.027,zz+.249,.033,.081,.077)
   q(ink,d*.147,top+.058,zz+.539,.066,.069,.033)
   q(ink,d*.141,top-.083,zz+.717,.062,.057,.027)
   q(gold,d*.224,top-.092,zz+.443,.051,.062,.076)
   q(coat,d*.137,top+.294,zz+.056,.109,.193,.114)
   link(q,bronze,[d*.234,top-.12,zz+.397],[d*.272,h+.222,.123],.031)
  }
  if(camel){
   for(let d of [-1,1])q(coat,0,h+.393,d*.411,.559,.407,.559)
  }else for(let i=0;i<4;i++)q(dark,0,top+.176-.17*i,zz-.146-.091*i,.212,.213,.214)
  for(let i=0;i<4;i++)q(dark,.115*sin(t*4-i*.38),h+.19-.179*i,-1.036-.107*i,.183,.246,.223)
  const cloth=[wine,cobalt,teal,plum][style%4]
  q(cloth,0,h+.201,0,.799,.334,.969)
  q(gold,0,h+.034,0,.829,.064,.971)
  q(hazel,0,h+.371,0,.696,.163,.809)
  if(pack){
   for(let d of [-1,1]){
    q(ochre,.454*d,h+.214,0,.338,.544,.862)
    q(cloth,.472*d,h+.483,0,.366,.141,.871)
    for(let s of [-1,1])q(hazel,.476*d,h+.267,.239*s,.351,.666,.079)
   }
   q(white,0,h+.669,0,1.134,.212,.362)
   q(rose,0,h+.67,0,.159,.231,.372)
  }
  if(who)person(who,x,y+(h+.099)*size,z,a,{ride:true,scale:.863*size,turn,role,reach:.658,wave,point,map})
  owner=null
 }
 function flock(x,z,a,j){
  const q=frame(p,x,0,z,a,.66+.133*(j%3))
  const f=.266*sin(t*2.881+j)
  q(white,0,.572,0,.68,.544,.912)
  q(hazel,0,.762+f,.554,.39,.391,.434)
  for(let d of [-1,1]){
   q(ink,d*.136,.809+f,.775,.071,.069,.031)
   for(let l of [-1,1])q(hazel,d*.219,.222,l*.288+.071*sin(t*6+j)*l*d,.118,.412,.127)
  }
 }
 function birds(x,z,N,h){
  for(let j=0;j<N;j++){
   let k=t*1.294+j*.287,a=k*.298
   let u=sin(a)*7.822+x,y=h+.379*sin(k)+j*.21,w=z+cos(a)*5.85
   p(white,u,y,w,.246,.189,.461,0,a)
   for(let d of [-1,1])p(white,u+d*.256,y+.128*sin(t*12.838+j),w,.353,.061,.244,0,0,d*sin(t*12.838+j))
  }
 }
 // Small actions are keyed to the spoken beats, including pauses between lines.
 function beat(a,b,r=.39){return start(t,a-r,a)*(1-start(t,b,b+r))}
 function village(place){
  for(let d of [-1,1])for(let i=0;i<5;i++){
   const n=(d>0?1:0)+i*2,z=-5+i*2.52
   let stallKeeper=place==='bazaar'||place==='street'
   person(extras[n],d*(stallKeeper?3.298:4.15),0,z+.113*sin(t+n),-d*1.25,
    {scale:.792+i%2*.122,reach:.433+.27*cos(t*2.132+i),turn:.231*sin(t*1.637+n),wave:.611*gauss(t,3+i*3,.5)})
  }
 }
 function train(n,x,z,a,spacing=3.02,size=1,camel=false,canter=false){
  for(let j=0;j<n;j++){
   let u=x-spacing*j*sin(a),v=z-spacing*j*cos(a)
   if(abs(u)>20||abs(v)>21)continue
   mount(u,v,a,j+2,{size,camel:camel&&j%3!==1,gallop:canter,pack:j%3!==1,who:j%3===1?extras[(j+3)%17]:null})
  }
 }
 function company(z,n){
  for(let j=0;j<n;j++){
   let d=j%2?-1:1,h=floor(j/2),u=z-2.685-3.33*h
   if(u< -19||u>21)continue
   if(h%3===0)person(extras[(j+2)%17],d*(1.73+.166*sin(t+j)),0,u,.097*d,{walk:1,scale:.893,cycle:t*6.381+j})
   else mount(1.592*d,u,0,j,{who:h%3===2?extras[(j+1)%17]:null,camel:h%3===1,pack:h%3===1,size:.89})
  }
 }
 function grassland(place){
  for(let j=0;j<13;j++){
   let d=j%2?-1:1,x=(place==='camp'?3.172:4.287)+cos(j*3.16+t*.42)*1.14
   flock(x*d,-4.53+.81*j+.682*cos(j+t*.42),j*2.512+t*.142,j)
  }
 }
 // Resolve a desired object-space grip against the body's yaw. This keeps
 // both hands in contact with the fabric and the map through the exchange.
 function hold(x,z,a,X,Y,Z,u=1,d=1){
  const i=X-x,j=Z-z
  return [mix(d*.402,i*cos(a)-j*sin(a),u),mix(.935,Y,u),mix(.17,i*sin(a)+j*cos(a),u)]
 }
 function action(place){
  if(place==='border'){
   const z=-6.913+1.145*t,open=beat(4.52,7.62)+beat(13.116,17.393)
   train(7,0,z-3.81,0,3.16,.917,true,true)
   mount(.974,z,0,0,{who:young,role:'a',gallop:true,map:open,turn:-.58*(beat(.491,4.385)+beat(12.88,16.962)),wave:.39*beat(7.737,8.131)})
   mount(-1.137,z-.755,0,2,{who:elder,role:'b',gallop:true,turn:.72*(beat(.263,4.371)+beat(12.868,16.299)),wave:.414*beat(1.42,2.433)})
   birds(-2,z-6.6,6,5.22)
  }else if(place==='gate'){
   let z=-5.893+1.181*t
   company(z,18);village(place)
   person(young,.763,0,z,-.104,{walk:1,role:'a',map:beat(4.01,9.48),turn:-.656*beat(4.487,7.804)})
   person(elder,-.829,0,z-.234,.09,{walk:.97,cycle:t*6.833+.73,role:'b',turn:.759*beat(4.56,8.662)})
   birds(1,-7.88,7,6.32)
  }else if(place==='dunes'){
   const w=1-start(t,9.22,10.436),z=-1.65+1.419*(1-w)+1.084*max(0,t-15.349)
   let m=1-start(t,13.574,14.824)
   company(-1.116+.886*start(t,9,10.933)+max(0,t-15.93),12)
   person(young,.811,0,z,-.42,{walk:w+start(t,15.281,16.076),role:'a',map:m,turn:-.433+.909*beat(10.91,12.82),wave:.614*beat(14.897,15.731)})
   person(elder,-.796,0,z+.036,.55,{walk:w+start(t,15.15,15.791),role:'b',point:.882*beat(9.478,11.955),turn:.48-.913*beat(10.231,12.293)})
   for(let d of [-1,1])mount(d*4.392,-5.717+1.323*(t-9),-d*.369,d+2,{who:extras[d+4],size:.92})
  }else if(place==='camp'){
   grassland(place)
   const flee=start(t,10.92,12)
   person(elder,-.92,0,.148+.143*cos(t*2.09),.704,{role:'b',turn:.401-.95*beat(7.761,9.63),point:beat(7.01,9.57),wave:.259*beat(5.719,6.61)})
   person(young,.937+.622*flee,0,.19,-.208+flee*1.731,{role:'a',turn:-.729+.958*beat(10.23,11.96),wave:.969*beat(10.293,11.683),walk:flee})
   for(let j=0;j<2;j++)person(extras[j+2],-2.844+j*5.31,0,-2.977-max(0,t-3)*.966,PI,{walk:.91,scale:.876})
   // Ten winter turns compressed into the opening of the camp shot.
   for(let i=0;i<270;i++){
    let x=sin(i*31.112)*9,y=(12+6*sin(i*29.33)-t*2.86+36)%7,z=cos(i*7.881)*7
    let h=.101*beat(.84,3.172,.76)
    if(h>.003)p(snow,x,y,z,h,h,h)
   }
   mount(-2.413,-2.53,1.32,5,{size:.847,v:0,head:-.478-.19*cos(t*1.816)})
  }else if(place==='escape'){
   const x=(t-15)*2.17
   person(elder,x-1.337,0,.538,1.32,{walk:1,role:'b',cycle:t*11.123,wave:.419*beat(13.421,14.799),turn:-.44})
   person(young,x+.861,0,-.338,1.37,{walk:1,role:'a',cycle:t*11.381,turn:-1.464*beat(13.051,15.255)})
   train(3,x-3.938,-1.411,half,3.06,.881,false,true)
   birds(x,-4,7,4.71)
  }else if(place==='orchard'){
   const z=-4.18+1.891*t
   train(6,0,z-3.319,0,3.037,.912,false,true)
   mount(-.97,z,0,2,{who:extras[5],gallop:true,point:.562*beat(1.711,4.134)})
   mount(.963,z-.812,0,1,{who:young,role:'a',gallop:true,turn:-.563})
   birds(-1,z-4,5,4.15)
  }else if(place==='river'){
   for(let j=0;j<83;j++){
    let x=-12+(j*2.132+t*.78)%24,z=-4.506-(j*5.171)%8.19
    p(j%3?skyblue:white,x,.106,z,.409+.221*(j%3),.027,.108)
   }
   for(let j=0;j<2;j++){
    const z=-7.966-j*2.531,x=-6.69+.823*(t-6)+j*5.33
    p(earth,x,.236,z,3.11,.23,.998)
    for(let d of [-1,1]){
     p(hazel,x+1.384*d,.476,z,.383,.42,.962)
     p(ochre,x,.362,z+d*.431,2.522,.289,.159)
    }
    person(extras[8+j],x,.328,z,1.14,{scale:.653,wave:.47+.201*sin(t*2.14),point:.481})
   }
   for(let j=-2;j<=2;j++)person(extras[6+j],j*3.113+1.17*sin(.37*t+2.643*j),.831,-13.361-.217*cos(j*3),.411*j,{walk:.5,scale:.833+.183*(j%2),wave:.382*sin(t*1.623+j)+.48})
   const far=start(t,9.399,11.451)
   person(young,-.776,0,-1.812,.541-2.782*far,{role:'a',wave:.47*beat(6.153,8.637),turn:.493-sin(t*.786)*.218})
   person(elder,.994,0,-1.246,-.627-1.428*far,{role:'b',point:.845*beat(10.581,13.68),turn:-.54})
   birds(0,-8,9,3.729)
  }else if(place==='bazaar'){
   village(place)
   const buy=start(t,4.36,6.733),south=beat(11.93,14.05)
   const z=2.306-2.708*start(t,0,4.28),ax=-.872,bx=.939,az=.578,bz=-.647
   const cx=.446-.877*buy,cy=1.071+.136*buy+.042*sin(2.616*t),cz=.081
   const left=hold(ax,z,az,cx-.497,cy,cz+.083,start(t,3.71,4.58))
   const release=start(t,6.62,7.421)
   const right=hold(bx,-.459,bz,cx+.497,cy,cz+.083,1-release,-1)
   person(young,ax,0,z,az,{role:'a',walk:1-start(t,3.18,4.164),turn:.222-.407*beat(5.601,7.883),reach:.216*buy,handR:left,handL:hold(ax,z,az,cx-.278,cy-.07,cz+.09,release,-1)})
   person(trader,bx,0,-.459,bz,{role:'c',wave:.796*south,turn:-.284+.976*south,handL:right})
   person(elder,-2.341,0,-.44,1.306,{role:'b',turn:.282*sin(t*1.614)})
   let q=frame(p,cx,cy,cz,0)
   for(let j=0;j<9;j++){
    let l=(j-4)*.112
    q(j%2?teal:0x10babb,l,0,0,.115,.452,.137)
    q(gold,l,.177,.077,.113,.042,.031)
    q(gold,l,-.172,.077,.113,.036,.03)
    if(j%2===0)q(rose,l,0,.081,.086,.085,.028,0,0,.781)
   }
   train(3,-8+.941*t,-5.437,half,3.47,.867,true)
  }else if(place==='snow'){
   // The returning principals are kept outside the frame: the trail and
   // an unmounted baggage animal lead into the family waiting at the gate.
   mount(.44,-2.9+1.21*t,0,0,{pack:true,camel:true,size:1.077})
   for(let j=0;j<544;j++){
    let x=sin(j*7.132)*10+sin(t*2.04+j),y=(9+8*sin(j*29.48)-t*3.11+27)%9,z=cos(j*5.662)*9
    p(snow,x,y,z,.066,.066,.066)
   }
  }else if(place==='home'){
   village(place)
   const w=start(t,5.06,8.491),wait=start(t,10.39,13.719)
   person(brother,-.681,0,-3.862+4.311*w,.446-3.377*wait+2.629*start(t,14.212,16.531),{role:'a',walk:1-start(t,7.92,8.664),wave:.449*beat(8.473,10.01),turn:sin(t*2.793)*.647*(1-wait),look:-.872*start(t,15.676,16.718),sad:wait,map:.932*start(t,15.171,16.74)})
   person(extras[4],1.107,0,.729,-.763,{role:'b',wave:.824*beat(5.13,6.932),turn:-.386-.679*wait,sad:wait})
   for(let i=-2;i<=2;i++)if(i)person(extras[7+i],i*1.022,0,-4.551-.17*sin(i),2.911,{wave:.371*beat(6.39,8.133)})
   birds(0,-5.411,9,2.693)
  }else if(place==='hall'){
   const trace=start(t,8.551,13.872)
   person(clerk,-.741,0,-1.436,.184,{role:'b',turn:.729+.216*sin(t*2.131),wave:.361*beat(5.06,7.931),reach:.882})
   person(brother,.792,0,-1.478,-.196,{role:'a',turn:-.48-.39*cos(t*.843),handL:[-.211-.761*trace,1.023,.682],reach:.747,wave:.577*beat(10.84,12.354)})
   for(let k=0;k<4;k++)person(extras[k+3],(k%2?1:-1)*(2.769+.362*(k%2)),0,-3.773+floor(k/2)*4.14,k%2?-.822:.934,{fold:.862,turn:.236*sin(t*1.927+k)})
   for(let j=0;j<=15*trace;j++)p(rose,1.23-j*.146,1.028,.471+.21*sin(j*.911),.097,.043,.104)
   if(t>13.919)for(let j=0;j<6;j++)p(earth,-1.123,.986+start(t,13.932,14.926)*.174,j*.131-.026,.207,.298,.139)
  }else if(place==='muster'){
   const w=start(t,4.112,5.313)
   company(-4.965+t*.79,18)
   person(brother,.81,0,1.511,-.425,{role:'a',turn:-.482*beat(.57,4.18),map:w,progress:start(t,5.911,6.992)})
   person(elder,-.983,0,1.46,.627,{role:'b',reach:.841*beat(1.03,3.87),turn:.493})
   birds(0,-9.211,12,6.78)
  }else if(place==='pass'){
   const z=(t-12)*1.42
   for(let j=-1;j<=1;j++)train(9,j*2.42,z+3.3*abs(j),0,3.196,.917,j!==0,true)
   mount(.054,z+3.076,0,0,{who:brother,gallop:true,map:beat(7.09,8.012),role:'a',wave:.579*beat(13.871,16.313)})
   birds(0,z,11,6.5)
  }else if(place==='pasture'){
   grassland(place)
   person(brother,-.984,0,.13,.745,{role:'a',point:.696*beat(1.173,3.731),turn:.576-.686*beat(2.15,3.54),reach:.687})
   person(guest,.984,0,.287,-.769,{role:'c',turn:-.626+.947*beat(5.021,6.702),wave:.749*beat(4.527,6.521),sad:.688*beat(6.333,8.773)})
   mount(2.329,-2.416,-.81,4,{v:0,head:-.412-.304*cos(t*2.281)})
   mount(-2.332,-2.485,.86,2,{v:0,head:-.212-.261*cos(t*1.76)})
  }else if(place==='fork'){
   let m=t-10,h=1.48*m
   for(let d of [-1,0,1]){
    let a=PI-.616*d
    for(let i=0;i<2;i++){
     const u=h-3.184*i
     mount(2.816*d+sin(a)*max(0,u),-2.481+cos(a)*u,a,d+4+i,{pack:i===0,camel:i===0,size:.914,who:i?extras[5+d]:null,gallop:true})
    }
   }
   person(brother,-.81,0,2.244-.188*m,1.983,{role:'a',wave:.952*beat(14.198,17.626),turn:.533*sin(m*.876)-.585,walk:.44})
  }else if(place==='street'){
   const z=-3.963+1.166*t
   village(place)
   for(let k=0;k<12;k++)person(k%2?guest:trader,(k%3-1)*1.524,0,z-2.15-floor(k/3)*1.681,.071*sin(k+t),{walk:1,turn:.629*sin(t*1.705+k),cycle:t*6.932+k})
   mount(-2.883,z-3.423,0,1,{pack:true,camel:true,size:.814})
   mount(2.796,z-3.416,0,3,{pack:true,camel:true,size:.854})
   person(brother,.749,0,z,-.182,{role:'a',walk:1,turn:-.545*beat(4.883,8.483),map:start(t,8.419,9.657)})
   person(guest,-.815,0,z+.116,.265,{role:'c',walk:1,look:.671,cycle:t*6.921+.981,turn:.841*cos(t*1.677),wave:.614*beat(5.453,7.216)})
  }else if(place==='audience'){
   for(let j=0;j<10;j++){
    let w=j%2?1:-1
    person(j%2?clerk:extras[j],w*2.806,0,-3.772+floor(j/2)*1.841,-w*1.291,{fold:1,look:-.51*beat(13.416+j*.18,15.774+j*.18)})
   }
   const z=2.642-.892*(t-11)
   person(brother,.731,0,z,.764*start(t,11.33,13.127)+2.163,{role:'a',map:1-start(t,12.13,13.671),turn:.84,walk:1})
   person(guest,-.681,0,z+.096,3.55,{walk:1,role:'c',turn:-.817})
  }else{
   const approach=start(t,4.029,7.158),handoff=start(t,9.416,10.81),go=start(t,15.692,17.99)
   const take=start(t,8.677,9.569),letGo=start(t,10.55,11.391)
   const az=-2.371+2.527*approach+go,cz=3.483-3.162*approach+go*.26
   const ax=-.784,cx=1.134-.256*approach,A=.69-.65*go,C=-2.211+1.598*approach+.583*go
   const u=start(t,7.109,8.714),w=.286+.642*handoff
   const X=.142-.079*u-.422*handoff-.418*go,Y=1.126+.122*sin(PI*handoff)+.079*letGo,Z=.723+go
   const pass=hold(cx,cz,C,X+.32*w,Y,Z-.033,u*(1-letGo),-1)
   const right=hold(ax,az,A,X-.32*w+.64*w*letGo,Y,Z-.015,take)
   person(brother,ax,0,az,A,{role:'a',walk:1-approach+.737*go,turn:.51-.962*beat(10.972,13.673),look:-.68*beat(10.379,12.36),handR:take<.02?undefined:right,handL:hold(ax,az,A,X-.32*w,Y,Z-.015,letGo,-1)})
   const Cgrips=person(trader,cx,0,cz,C,{role:'c',walk:1-approach+.39*go,turn:-.364,wave:.814*beat(14.918,16.934),handL:pass})
   const M=Cgrips[0]
   mapRoll(p,mix(M[0]-.081,X,u),mix(M[1],Y,u),mix(M[2]+.114,Z,u),w,handoff)
   train(5,-2.926,(t-5)*1.527,0,3.289,.939,true)
   train(5,2.944,(10-t)*1.28,PI,3.03,.941,true)
   birds(.3,-2,7,5.16)
  }
 }
 // The track coordinates are offsets from each procession. Close-ups are
 // interpolated in shot space so a paused orbit retains its target.
 const shots={
  border:[[0,2.49,2.729,7.39,0,1.962,-.82,42],[3,-1.8,2.756,4.78,-.32,2.578,-.116,42],[6,1.98,2.89,4.9,.41,2.721,-.24,37],[11.5,7.44,5.55,4.68,0,1.59,-2.897,49],[14,-1.976,3.059,5.11,-.088,2.337,-.091,42],[17.9,2.38,3.211,4.648,.679,2.559,.121,39]],
  gate:[[0,2.735,6.739,12.65,0,3.532,-1.324,48],[4.41,1.011,2.679,6.144,0,1.191,-.096,43],[8.98,-1.344,1.987,4.761,.229,1.377,.193,39]],
  dunes:[[9,3.363,2.798,5.834,0,1.084,-.38,41],[12.99,-2.216,1.725,3.716,-.312,1.427,.014,41],[17.99,.818,3.816,7.48,0,1.201,-1.722,46]],
  camp:[[0,-1.311,6.143,9.915,0,1.396,-1.427,48],[4.84,2.126,2.22,5.741,0,1.23,.071,42],[8.671,1.976,1.803,3.517,-.513,1.416,.081,42],[11.97,-1.786,1.821,3.923,.679,1.415,.142,41]],
  escape:[[12,-.554,2.336,6.071,-.344,1.116,0,43],[15,-1.482,1.422,4.2,-.36,1.263,.168,42],[17.99,2.992,4.003,8.861,-1.56,1.173,0,43]],
  orchard:[[0,-2.716,5.261,8.732,0,1.714,-1.961,44],[5.99,1.631,1.652,4.729,0,1.959,-1.102,46]],
  river:[[6,1.966,2.323,2.478,-.53,1.374,-1.529,41],[9.67,-1.631,2.427,3.429,.179,1.31,-1.521,39],[13.82,2.338,3.556,3.453,.017,1.234,-4.394,43],[18,-1.981,5.962,6.542,.246,1.431,-6.13,45]],
  bazaar:[[0,-.842,5.461,8.411,0,1.34,-1.904,49],[4.823,1.773,2.232,4.87,0,1.19,-.34,42],[7.113,.822,1.937,2.893,-.524,1.542,-.163,39],[10.897,-1.331,2.067,3.862,0,1.438,-.721,41],[13.425,-1.724,1.934,3.193,.549,1.456,-.33,39],[17.95,1.88,2.893,5.32,-.179,1.358,-.833,41]],
  snow:[[0,-2.755,2.674,4.414,0,1.254,0,45],[5,2.821,7.194,7.842,0,.976,-2.367,46]],
  home:[[5,-1.821,3.116,6.29,0,1.281,-.309,47],[8.369,1.338,1.878,4.873,-.303,1.387,.228,43],[10.718,.671,1.886,3.193,-.608,1.536,.383,39],[13.691,-1.424,1.979,4.318,-.224,1.259,-1.39,42],[14.621,-3.31,4.251,8.092,0,2.113,-2.372,46],[17.989,-1.593,1.94,3.91,-.701,1.37,.182,39]],
  hall:[[0,1.567,4.78,6.427,0,1.268,-.85,41],[5.667,-2.484,2.24,3.663,-.339,1.366,-.733,39],[9.741,2.044,2.35,3.58,.424,1.322,-.812,38],[13.057,1.317,4.071,1.812,.107,1.02,-.191,39],[17.96,-.638,3.026,2.856,-.536,1.081,-.267,41]],
  muster:[[0,1.631,3.735,8.691,-.2,1.818,.941,41],[3.49,1.404,1.906,5.151,-.314,1.369,1.391,41],[6.99,-1.364,1.912,4.663,.648,1.438,1.38,39]],
  pass:[[7,2.53,2.421,8.441,0,2.012,2.138,45],[11.359,.385,3.947,9.754,0,1.783,.317,43],[17.976,6.614,8.714,9.876,0,1.921,-3.21,47]],
  pasture:[[0,-1.226,3.24,6.781,0,1.136,0,43],[2.922,1.448,1.921,3.479,-.579,1.434,.172,39],[6.108,-1.526,1.992,3.65,.622,1.481,.216,39],[9.996,1.091,3.611,7.114,.363,1.349,-.74,45]],
  fork:[[10,-.321,6.46,8.596,0,1.251,-1.31,46],[13.67,1.727,8.017,7.355,0,1.021,-3.294,53],[15,3.67,2.627,3.164,-.451,1.273,1.117,43],[17.97,2.591,4.786,6.133,0,1.88,-1.369,45]],
  street:[[0,3.189,4.97,8.242,0,2.65,-1.227,45],[4.771,.657,2.415,5.788,0,1.31,-.089,43],[7.437,1.456,1.881,3.929,-.466,1.362,.02,38],[10.99,-.81,1.843,3.775,.458,1.382,.163,39]],
  audience:[[11,1.71,2.844,7.356,.121,1.386,.375,43],[15.246,-2.211,3.842,5.854,.033,1.891,-1.63,46],[18,1.345,6.663,8.44,.213,2.139,-3.577,45]],
  crossing:[[0,1.72,6.692,9.147,0,1.34,-1.316,44],[5.73,-.672,2.846,7.081,0,1.048,0,43],[8.751,-1.631,1.983,3.731,.583,1.48,.324,41],[10.712,.191,2.016,3.002,0,1.31,.226,42],[13.765,1.379,1.812,3.273,-.439,1.411,.198,38],[15.948,-1.211,2.248,4.787,.265,1.431,.305,42],[18,-3.402,5.16,7.869,0,1.433,.121,44]]
 }
 const phase=t=>stages[stages.length>1&&t>=stages[1].startTime?1:0]
 function camera(t){
  const {place}=phase(t),path=shots[place]
  let j=1
  while(j<path.length-1&&path[j][0]<t)j++
  let A=path[j-1],B=path[j],r=start(t,A[0],B[0])
  const f=i=>mix(A[i],B[i],r)
  let x=place==='escape'?(t-15)*2.17:0,z=0
  if(place==='border')z=-6.913+1.145*t
  if(place==='gate')z=-5.893+1.181*t
  if(place==='dunes')z=-1.65+1.419*start(t,9.22,10.436)+1.084*max(0,t-15.349)
  if(place==='orchard')z=-4.18+1.891*t
  if(place==='pass')z=(t-12)*1.42
  if(place==='snow')z=-2.9+1.21*t
  if(place==='street')z=-3.963+1.166*t
  return {eye:[x+f(1),f(2),z+f(3)],target:[x+f(4),f(5),z+f(6)],fov:f(7)}
 }
 function update(time){
  t=time
  const active=phase(t)
  for(const q of stages)q.nearMesh.visible=q.farMesh.visible=q===active
  const snowTime=active.place==='snow'?1:active.place==='camp'?beat(.84,3.172,.76):0
  scene.background.setHex(0x70d7ff).lerp(color.setHex(0xb7d3e7),snowTime)
  const evening=active.place==='home'?.64*start(t,10.438,16.7):active.place==='pass'?.52*start(t,10.1,17.61):0
  scene.background.lerp(color.setHex(0xffaf7e),evening)
  sun.color.setHex(0xffecd0).lerp(color.setHex(0xffb35b),evening)
  sun.intensity=2.48-.579*snowTime
  focus.fromArray(camera(time).target)
  action(active.place)
  done();anchors.needsUpdate=true
 }
 update(0)
 return {camera,update,floor:.21,radius:[2.064,19.43]}
};
