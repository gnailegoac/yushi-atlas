// North Italian school, bindery and tribunal. The six-bay loggia opens onto
// a lectern at the back. A different dais and hangings dress it for Rome.
export function hall(A,parent){
  const {T,P,TAU,group,box,panel,rod,ring,lathe,ball,material,flat,canvas,freeze,
    gold,aged,wood,oak,black,marble,onyx,stone,limestone,leather,ivory,velvet,linen}=A;
  const root=group(parent),shell=group(root),furniture=group(root),dais=group(root);
  const library=group(root),checkout=group(root);
  const gilt=material(0xb18546,{metalness:.462,roughness:.38});
  const books=[0x461f0e,0x34453b,0x80321a,0x693526,0x28272d,0x944422,0x533724].map(
    color=>A.finish('brown_leather',color));
  const crimson=material(0x5f0b0e,{side:T.DoubleSide}),green=material(0x174842,{side:T.DoubleSide});
  const windowTexture=canvas(512,1024,(c,w,h)=>{
    const glass=c.createLinearGradient(0,0,0,h);
    glass.addColorStop(0,'#accce1');glass.addColorStop(.52,'#fff6d5');glass.addColorStop(1,'#cf8b42');
    c.fillStyle=glass;c.fillRect(0,0,w,h);
    c.strokeStyle='#875633';c.lineWidth=7;
    for(let i=-13;i<=13;i++){
      c.beginPath();c.moveTo(i*81,0);c.lineTo(i*81+769,h);c.stroke();
      c.beginPath();c.moveTo(i*81,0);c.lineTo(i*81-769,h);c.stroke();
    }
    for(let j=0;j<2;j++){
      c.strokeStyle=j?'#a54e1a':'#372820';c.lineWidth=j?9:18;
      c.strokeRect(23+j*20,23+j*20,w-46-j*40,h-46-j*40);
      for(let i=0;i<3;i++){
        c.beginPath();c.moveTo(128*i+128,0);c.lineTo(128*i+128,h);c.stroke();
      }
    }
  });
  const glass=flat(0xffe8b7,{map:windowTexture,side:T.DoubleSide});
  const bishop=flat(0xc0c5e4,{map:windowTexture,side:T.DoubleSide});bishop.color.multiplyScalar(1.56);
  const mirror=flat(0xfbd283);mirror.color.multiplyScalar(2.4);
  function pillar(p,x,z,s=1){
    const shaft=group(p,x,0,z);shaft.scale.setScalar(s);
    for(const [y,w,h] of [[.136,.776,.272],[.336,.692,.122],[4.101,.761,.21],[4.238,.86,.091]]){
      box(shaft,marble,0,y,0,w,h,w);
    }
    lathe(shaft,limestone,0,0,0,[[.39,.325],[.462,.333],[.504,.253],[.68,.227],
      [3.618,.196],[3.69,.252],[3.791,.219],[3.851,.272],[4.07,.333]],24);
    for(let i=0;i<16;i++){
      const a=i*TAU/16,x=Math.sin(a),z=Math.cos(a);
      rod(shaft,marble,[.223*x,.613,.223*z],[.194*x,3.617,.194*z],.021,.019,5);
    }
    for(const [y,r] of [[.44,.34],[.572,.29],[3.657,.271],[3.813,.253],[3.987,.349]])
      rod(shaft,aged,[0,y,0],[0,y+.036,0],r,r,24);
  }
  function arch(g,r,h,depth,mat){
    for(let i=0;i<29;i++){
      const a=(i+.5)*P/29;
      const b=box(g,i%2===1?mat:marble,(r+.141)*Math.cos(a),h+(r+.141)*Math.sin(a),0,.286,(r+.144)*P/29*.981,depth);
      b.rotation.z=a;
    }
    for(const [rad,m] of [[r-.014,gilt],[r+.274,stone]])ring(g,m,0,h,.028,rad,.045,P,52);
    box(g,marble,0,h+r+.159,0,.274,.441,depth+.048);
  }
  function grille(p,x,y,z,s=1){
    const g=group(p,x,y,z);g.scale.setScalar(s);
    box(g,onyx,0,1.787,-.092,2.53,3.662,.119);
    panel(g,glass,0,1.751,-.022,2.222,3.517);
    const disk=panel(g,glass,0,3.54,-.052,2.224,2.239);
    disk.geometry=A.geo('circle',()=>new T.CircleGeometry(.5,56));
    for(const d of [-1,1]){
      for(const [x,r,m] of [[1.23,.189,marble],[1.081,.043,gilt],[.38,.054,onyx]])
        box(g,m,d*x,1.768,.036,r,3.535,.154);
    }
    for(const y of [.012,3.495])box(g,marble,0,y,.037,2.59,.122,.204);
    for(const y of [1.171,2.345])box(g,onyx,0,y,.04,2.21,.057,.087);
    arch(g,1.127,3.5,.284,limestone);
    for(let i=0;i<10;i++){
      const a=P*i/9;
      rod(g,onyx,[0,3.5,.044],[1.1*Math.cos(a),3.5+1.1*Math.sin(a),.044],.023);
    }
  }
  function stack(parent,x,y,z){
    const g=group(parent,x,y,z);
    box(g,black,0,1.461,-.194,2.319,2.926,.13);
    for(const d of [-1,1]){
      box(g,wood,d*1.133,1.421,0,.148,2.844,.377);
      for(const a of [1.09,1.17])box(g,aged,d*a,1.429,.196,.018,2.788,.037);
    }
    for(const [h,w] of [[.148,2.471],[.249,2.36],[2.879,2.424],[2.983,2.577]])
      box(g,wood,0,h,.04,w,.125,.52);
    for(let j=0;j<6;j++){
      const y=.282+.428*j;
      box(g,oak,0,y,0,2.214,.055,.441);
      box(g,aged,0,y+.009,.224,2.155,.013,.012);
      for(let i=0;i<19;i++){
        const k=(i*71+j*13+Math.floor(x*76)+9248)%83;
        if(k%19===0)continue;
        const h=.224+.0019*k,w=.075+.024*(k%5)/4;
        const v=group(g,.109*i-.974,y+.03,.047+.023*Math.sin(k));
        v.rotation.z=.034*Math.sin(k*2);
        box(v,books[k%books.length],0,h*.5,0,w,h,.238);
        for(const q of [.147,.223,.881])box(v,gilt,0,h*q,.118,w*.941,.008,.012);
      }
    }
  }
  function banner(parent,x,z,m){
    const g=group(parent,x,0,z);
    rod(g,gilt,[-.829,4.59,0],[.829,4.59,0],.039);
    for(let i=0;i<21;i++){
      const h=2.74+.468*(1-Math.abs(i-10)/10);
      const xpos=.061*(i-10);
      for(const [y,d,col] of [[4.544-h*.5,h,m],[4.572-h,.034,gold],[4.645-h,.019,gold]]){
        box(g,col,xpos,y,.072*Math.cos(i*1.19),.085,d,.059).rotation.y=.7*Math.sin(i*1.19);
      }
    }
    for(const r of [.31,.37])ring(g,gold,0,3.467,.145,r,.017);
    box(g,gold,0,3.34,.14,.061,.822,.063);box(g,gold,0,3.533,.14,.49,.059,.063);
    for(const d of [-1,1])rod(g,gilt,[d*.617,4.544,.119],[d*.617,1.835,.119],.012);
  }
  box(shell,onyx,0,-.158,0,15,.272,18);
  for(let j=-8;j<=8;j++)for(let i=-6;i<=6;i++)
    box(shell,(i+j)%2===0?marble:onyx,i*.97,-.037,j*.97,.965,.074,.965);
  for(const x of [-3.43,-3.31,3.31,3.43])box(shell,aged,x,.004,0,.035,.008,14.2);
  box(shell,velvet,0,.003,.18,2.468,.012,13.11);
  for(const d of [-1,1])for(const s of [.968,1.032,1.17])
    box(shell,gilt,d*s,.011,.18,.019,.004,13.07);
  for(const d of [-1,1]){
    const g=group(shell);g.rotation.y=d<0?0:P;
    for(let i=-2;i<=2;i++){
      const wall=group(g,i*2.744,0,-6.22);
      box(wall,stone,0,3.833,-.556,2.77,7.73,.48);
      if(i%2===0)grille(wall,0,1,-.106,.938);
      else stack(g,i*2.744,.107,-5.867);
      box(wall,limestone,0,.395,-.227,2.748,.829,.368);
    }
    for(const [y,h,w] of [[.878,.137,.51],[5.669,.329,.47],[5.884,.141,.61],[6.859,.223,.781]]){
      box(g,marble,0,y,-6.231,13.26,h,w);
      box(g,oak,0,y+h*.6,-6.202,13.263,.073,w+.04);
    }
    for(let k=0;k<5;k++){
      const wall=group(g,-5.523,0,(k-2)*2.723);wall.rotation.y=P/2;
      box(wall,limestone,0,3.733,-.408,2.79,7.772,.64);
      grille(wall,0,1.036,.13,.958);
      box(wall,wood,0,.492,.057,2.737,.982,.327);
    }
    for(let j=-2;j<=2;j++)pillar(g,-3.83,2.877*j);
    for(let j=-2;j<2;j++){
      const bay=group(g,-3.83,0,2.877*(j+.5));bay.rotation.y=P/2;
      arch(bay,1.281,4.12,.448,limestone);
    }
    box(g,limestone,-3.83,5.818,0,.77,.36,13.3);
    box(g,gilt,-3.83,5.574,0,.826,.09,13.3);
  }
  box(shell,wood,0,7.11,0,13.261,.328,13.263);
  for(let i=-5;i<=5;i++){
    box(shell,oak,i*1.122,6.882,0,.207,.264,13.41);
    box(shell,oak,0,6.921,i*1.122,13.41,.264,.207);
  }
  // Tables and stepped reading benches occupy the west end of the hall.
  for(let i=0;i<4;i++)for(const d of [-1,1]){
    const x=d*1.978,z=i*-.678-2.263,y=.788+i*.069;
    box(library,wood,x,.064*i+.12,z,2.87,.23,.647);
    box(library,oak,x,y,z,2.799,.102,.363);
    box(library,wood,x,y-.231,z+.165,2.78,.477,.085);
    box(library,aged,x,y-.039,z+.213,2.78,.018,.023);
    for(const u of [-1,1])box(library,wood,x+1.277*u,y*.5,z,.12,y,.139);
    box(library,ivory,x-.516,y+.059,z,.333,.025,.259).rotation.y=.346;
  }
  for(const d of [-1,1]){
    banner(library,d*2.38,-5.211,green);
    banner(dais,d*2.593,-4.759,crimson);
    pillar(dais,d*1.641,-4.97,1.262);
    for(let j=0;j<3;j++){
      const s=group(checkout,d*(2.466+.16*j),0,-3.72+.88*j);
      s.rotation.y=-d*1.047;stack(s,0,0,0);
    }
  }
  for(let i=0;i<4;i++){
    box(dais,marble,0,i*.173+.075,-4.044-.21*i,7.43,.194,3.917-.421*i);
    box(dais,onyx,0,i*.173+.11,-2.074-.42*i,7.41,.041,.035);
  }
  box(dais,wood,0,1.039,-3.519,5.997,.793,.513);
  box(dais,oak,0,1.481,-3.519,6.247,.15,.791);
  for(let i=-3;i<=3;i++){
    ring(dais,gilt,.808*i,1.041,-3.248,.24,.019);
    box(dais,wood,.808*i,2.072,-4.253,.676,1.29,.168);
    box(dais,crimson,.808*i,2.069,-4.149,.571,1.049,.087);
  }
  const rose=panel(dais,bishop,0,3.936,-5.831,2.289,2.289);
  rose.geometry=A.geo('church',()=>new T.CircleGeometry(.5,64));
  for(const r of [.233,1.101,1.163])ring(dais,gold,0,3.936,-5.761,r,.03);
  for(let i=0;i<16;i++){
    const a=TAU*i/16;
    rod(dais,onyx,[0,3.936,-5.772],[1.103*Math.cos(a),3.936+1.103*Math.sin(a),-5.772],.027);
  }
  box(dais,gilt,0,3.736,-5.699,.157,2.698,.134);
  box(dais,gilt,0,4.043,-5.699,1.693,.162,.134);
  for(const d of [-1,1]){
    const lamp=group(shell,3.021*d,0,-2.014);
    lathe(lamp,aged,0,0,0,[[0,.214],[.14,.218],[.183,.092],[.362,.078],[1.426,.036],[1.562,.175],[1.626,.156]]);
    for(const h of [1.73,1.79])ring(lamp,gilt,0,h,0,.172,.01).rotation.x=P*.5;
    rod(lamp,mirror,[0,1.592,0],[0,1.94,0],.143,.143,8);
    rod(lamp,aged,[0,1.938,0],[0,2.144,0],.217,.026,8);
    A.halo(root,3.021*d,1.77,-1.91,1.75,0xffaa46,.643);
  }
  freeze(shell,false);freeze(library,false);freeze(dais,false);freeze(checkout,false);
  function desk(){
    for(const x of [-1.045,1.045])for(const z of [-.033,.58]){
      box(furniture,oak,x,.057,z,.214,.114,.226);
      lathe(furniture,wood,x,0,z,[[.094,.117],[.151,.117],[.191,.073],[.242,.072],
        [.298,.108],[.358,.087],[.421,.049],[.616,.057],[.658,.103],[.718,.085],[.831,.109]]);
      for(const h of [.236,.424,.625])rod(furniture,aged,[x,h,z],[x,h+.017,z],.088);
    }
    box(furniture,wood,0,.733,.269,2.342,.215,.751);
    for(const [y,d,m] of [[.651,.781,aged],[.768,.808,oak],[.804,.894,gilt]])
      box(furniture,m,0,y,.269,2.372,y===.804?.016:.035,d);
    box(furniture,wood,0,.852,.269,2.53,.096,.898);
    for(const d of [-1,1]){
      for(let i=-7;i<=7;i++){
        const x=i*.145,z=.269+.385*d;
        box(furniture,aged,x,.713,z,.055,.055,.019).rotation.z=P/4;
      }
    }
    box(furniture,leather,0,.901,.219,1.683,.003,.686);
    for(const z of [-.109,.545])box(furniture,gilt,0,.904,z,1.616,.001,.003);
    for(let i=0;i<6;i++){
      const book=group(furniture,-.991,.925+i*.052,.304);
      book.rotation.y=.047*Math.sin(i*23)+.21;
      box(book,books[i],0,0,0,.327,.055,.346);
      box(book,ivory,.01,0,.006,.32,.038,.339);
      for(const x of [-.119,.109])box(book,gilt,x,0,.177,.011,.049,.006);
    }
    for(let i=0;i<3;i++){
      const z=.286+i*.061;
      rod(furniture,linen,[.516,.937,z],[.913,.937,z],.029,.028,20);
      for(const x of [.661,.72])rod(furniture,leather,[x,.937,z],[x+.023,.937,z],.032);
    }
    // A model of the celestial sphere stands on a lathed walnut foot.
    const arm=group(furniture,-.774,.904,-.044);
    lathe(arm,wood,0,0,0,[[0,.131],[.016,.127],[.024,.097],[.057,.062],[.107,.035],[.146,.051]]);
    const globe=group(arm,0,.304,0);globe.rotation.z=-.421;
    for(let i=0;i<4;i++)ring(globe,gold,0,0,0,.172,.005).rotation.y=i*P/4;
    ring(globe,aged,0,0,0,.206,.012).rotation.x=1.038;
    ring(globe,gold,0,0,0,.174,.008).rotation.x=P/2;
    rod(globe,gold,[0,-.187,0],[0,.201,0],.006);
    ball(globe,aged,0,.204,0,.017);ball(globe,onyx,0,0,0,.041);
    for(const [x,z,h] of [[.943,-.053,.257],[1.106,.012,.145],[.969,.555,.114]]){
      lathe(furniture,aged,x,.9,z,[[0,.073],[.021,.071],[.051,.033],[.123,.015],[.131,.042],[.162,.042]]);
      rod(furniture,ivory,[x,1.056,z],[x,1.056+h,z],.023,.021,16);
      const candle=ball(root,A.white,x,1.081+h,z,.014);
      candle.scale.y=.036;
      A.halo(root,x,1.085+h,z,.495,0xff8b26,.89);
    }
    freeze(furniture);
  }
  desk();
  return {root,glass,dress(index){
    library.visible=index===0||index===1;
    checkout.visible=index===2;
    dais.visible=index===3;
    glass.color.set(index===3?0x9eacbc:index===2?0x727e93:0xffd295).multiplyScalar(index<=1?3.1:1);
  }};
}
