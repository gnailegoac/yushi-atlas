export function instruments(A,scene){
  const {P,T,TAU,group,box,ring,rod,ball,material,flat,mesh,panel,lathe,freeze,
    aged,gold,leather,ivory,wood,oak,black,steel,velvet,linen}=A;
  const {sin,cos}=Math;
  const items=[];
  const prop=()=>{const node=group(scene);items.push(node);return node;};
  const pen=material(0x1a1011),ink=material(0x2d1d15);
  const pair=[.083,.054].map(radius=>{
    const item=prop(),sphere=mesh(item,new T.SphereGeometry(radius,96,56),steel);
    const shadow=A.shadow(scene,0,.906,0,radius*5.327,radius*4.184,.953);
    items.push(shadow);
    return {item,sphere,radius,shadow};
  });
  const lens=material(0x689eb2,{transparent:true,opacity:.618,roughness:.068,metalness:.81,side:T.DoubleSide});
  const lenses=[0,1].map(i=>{
    const part=prop(),r=i?.086:.063;
    ring(part,gold,0,0,0,r,.006);
    ring(part,aged,0,0,.004,r*.946,.003);
    const glass=ball(part,lens,0,0,0,r*.935);glass.scale.z=.011;
    rod(part,aged,[0,-r,0],[0,-r-.064,0],.009);
    rod(part,wood,[0,-r-.058,0],[0,-r-.147,0],.014);
    return part;
  });
  const tube=prop();
  function sleeve(start,depth,r,m,dr=0){
    return rod(tube,m,[0,0,start],[0,0,start+depth],r,r+dr,36);
  }
  sleeve(0,.993,.031,black,.026);
  sleeve(.211,.564,.042,leather,.012);
  sleeve(.774,.228,.062,wood,.005);
  sleeve(-.019,.035,.038,aged);sleeve(.994,.035,.074,aged);
  for(const [z,h,r] of [[.017,.016,.037],[.057,.008,.034],[.155,.017,.039],[.193,.051,.046],
    [.269,.012,.045],[.296,.005,.045],[.441,.012,.05],[.724,.018,.056],[.744,.052,.065],
    [.819,.012,.067],[.855,.006,.067],[.908,.018,.069],[.991,.031,.075]])
    sleeve(z,h,r,gold);
  for(let i=0;i<48;i++){
    const a=i*TAU/48;
    for(const z of [.201,.772,.992]){
      const r=z>.9?.075:z>.7?.065:.046;
      rod(tube,black,[r*cos(a),r*sin(a),z],[r*cos(a),r*sin(a),z+(i%4?.009:.019)],.00059);
    }
  }
  for(const [z,r] of [[-.021,.031],[1.031,.065]]){
    ring(tube,gold,0,0,z,r,.0038);
    const glass=ball(tube,lens,0,0,z,r*.934);glass.scale.z=.009;
  }
  freeze(tube);
  const quill=prop();
  rod(quill,aged,[0,0,0],[0,.029,0],.0004,.0043);
  rod(quill,ivory,[0,.024,0],[0,.327,.017],.0044,.0014);
  const feather=material(0xe9d8af,{side:T.DoubleSide,roughness:.878});
  for(let i=0;i<46;i++)for(const d of [-1,1]){
    const u=i/45;
    const length=.029*(1-u)**.48*(.814+.16*sin(i*.67));
    const y=.087+u*.223;
    rod(quill,feather,[0,y,.051*y],[d*length,y+.032*(1-u)+.011,.045*y+.0021*sin(i*.22)],.0028,.00057,5);
  }
  freeze(quill);
  const compass=prop(),legs=[];
  for(const d of [-1,1]){
    const leg=group(compass);
    rod(leg,gold,[0,0,0],[0,-.204,0],.012,.006);
    rod(leg,d>0?steel:ink,[0,-.202,0],[0,-.26,0],.006,.0003);
    for(let i=0;i<28;i++)
      box(leg,black,.003,-.036-.0056*i,.0091,i%5?.004:.009,.0009,.001);
    legs.push(leg);
  }
  rod(compass,gold,[0,0,-.018],[0,0,.018],.024,.024,24);
  rod(compass,aged,[0,0,.018],[0,0,.022],.013,.013,18);
  rod(compass,aged,[0,.007,0],[0,.054,0],.006,.011,12);
  const mathematics=prop();
  function print(ctx,title,x,y,size=42,italics=false){
    ctx.font=(italics?'italic ':'')+size+'px "Times New Roman",serif';ctx.fillText(title,x,y);
  }
  function arc(ctx,x,y,r,fill=false){
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(fill)ctx.fill();else ctx.stroke();
  }
  function line(ctx,x,y,a,b){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();}
  const compassChart=A.page('geometry',ctx=>{
    print(ctx,'ELEMENTA',384,132,67);print(ctx,'LIBER PRIMVS',384,186,35);
    for(let j=0;j<6;j++){
      const x=384+211*sin(j*P/3),y=529-211*cos(j*P/3);
      print(ctx,'ABCDEF'[j],384+238*sin(j*P/3),541-238*cos(j*P/3),34,true);
      line(ctx,x,y,384-211*sin(j*P/3),529+211*cos(j*P/3));
      line(ctx,x,y,384+211*sin(j*P/3+2*P/3),529-211*cos(j*P/3+2*P/3));
    }
    print(ctx,'Propositio prima',384,886,48,true);
  });
  const sheet=panel(mathematics,compassChart,0,.906,.141,.354,.472);
  sheet.rotation.x=-P/2;sheet.rotation.z=P;
  const circle=ring(mathematics,ink,0,.909,.149,.097,.00071,TAU,112);
  circle.rotation.x=-P/2;
  const evidence=prop();
  const notes=A.page('letters',ctx=>{
    print(ctx,'AD ACADEMIAM',384,161,51);
    print(ctx,'Patavii',384,238,43,true);
    ctx.lineWidth=5;
    for(let j=0;j<12;j++)for(let i=0;i<41;i++){
      if((i+j*3)%9===0)continue;
      const x=98+i*14,y=308+j*41;
      line(ctx,x,y,x+9,y-(8+13*(.5+.5*sin(i*93+j))));
      line(ctx,x,y,x+14,y-4);
    }
    print(ctx,'S. P. Q. V.',390,892,48,true);
  });
  box(evidence,ivory,0,0,0,.287,.349,.009);
  panel(evidence,notes,0,0,.005,.287,.349);
  rod(evidence,velvet,[.092,-.107,.006],[.092,-.107,.019],.028,.028,18);
  ring(evidence,gold,.092,-.107,.021,.014,.0012);
  function cover(title,subtitle,date){
    return A.page(title,ctx=>{
      print(ctx,title,384,164,title==='DIALOGO'?96:57);
      print(ctx,subtitle,384,245,32,true);
      print(ctx,'DI GALILEO GALILEI',384,302,32);
      for(let j=0;j<5;j++){
        arc(ctx,384,566,57+j*33);
        arc(ctx,384+(57+j*33)*sin(j*6.8),566+(57+j*33)*cos(j*6.8),j+4,true);
      }
      arc(ctx,384,566,26,true);
      for(let j=0;j<9;j++){
        line(ctx,384+33*sin(j*TAU/9),566+33*cos(j*TAU/9),384+46*sin(j*TAU/9),566+46*cos(j*TAU/9));
      }
      print(ctx,date,384,911,38);
    });
  }
  const titles=[cover('SIDEREVS NVNCIVS','Magna, longeque admirabilia','VENETIIS  ·  MDCX'),
    cover('DIALOGO','Sopra i due massimi sistemi del mondo','FIRENZE  ·  MDCXXXII'),
    cover('DISCORSI','Intorno a due nuove scienze','LEIDA  ·  MDCXXXVIII')];
  const volume=prop();
  box(volume,ivory,0,0,0,.314,.394,.047);
  for(const d of [-1,1])box(volume,leather,0,0,.027*d,.336,.416,.011);
  box(volume,leather,-.162,0,0,.017,.417,.061);
  for(const h of [-.188,-.161,.161,.188])box(volume,gold,-.166,h,0,.016,.006,.069);
  const title=panel(volume,titles[0],0,0,.033,.281,.373);
  for(const d of [-1,1]){
    box(volume,gold,.151*d,0,.034,.004,.394,.006);
    box(volume,gold,0,.196*d,.034,.301,.004,.006);
    for(const s of [-1,1])box(volume,aged,d*.146,s*.189,.037,.019,.02,.006).rotation.z=P/4;
  }
  const diary=prop();
  diary.position.set(0,.904,.139);diary.rotation.y=P;
  const notebook=A.page('observation',ctx=>{
    print(ctx,'MEDICEA SIDERA',384,156,48);
    print(ctx,'Anno MDCX',384,222,36,true);
    const rows=[[-238,-100,216],[-218,-137,-47],[-167,-56,189],[-239,-167,-79,117]];
    for(const [i,row] of rows.entries()){
      const y=317+i*124;
      print(ctx,['VII','VIII','X','XIII'][i],104,y+12,30,true);
      arc(ctx,425,y,23);
      for(const x of row)arc(ctx,425+x,y,7,true);
      ctx.strokeStyle='#b09160';line(ctx,74,y+59,695,y+59);ctx.strokeStyle='#442e19';
    }
    print(ctx,'Oriens',171,915,32,true);print(ctx,'Occidens',586,915,32,true);
  });
  const phases=A.page('phases',ctx=>{
    print(ctx,'L V N A',384,167,64);
    for(let i=0;i<4;i++){
      const x=i%2?542:225,y=i<2?382:679;
      arc(ctx,x,y,118);
      ctx.save();ctx.clip();
      for(let k=-132;k<132;k+=5){
        const span=Math.sqrt(Math.max(0,118**2-k*k));
        line(ctx,x-span,y+k,x+span*(.714-i*.38)+7*sin(k),y+k);
      }
      for(let j=0;j<83;j++)arc(ctx,x+sin(j*14)*104,y+cos(j*1.86)*101,3+2*sin(j*1.21));
      ctx.restore();
    }
    print(ctx,'Observationes',384,907,38,true);
  });
  for(const d of [-1,1]){
    box(diary,leather,.165*d,.008,0,.341,.014,.437);
    box(diary,ivory,.161*d,.025,0,.314,.024,.416);
    panel(diary,d<0?phases:notebook,.161*d,.0381,0,.314,.416).rotation.x=-P/2;
  }
  const leaf=mesh(diary,new T.PlaneGeometry(.314,.415,22,1),notes);
  const position=leaf.geometry.attributes.position,coords=leaf.geometry.attributes.uv;
  function turn(progress){
    const a=progress*P;
    for(let i=0;i<position.count;i++){
      const x=coords.getX(i),r=x*.313;
      const bend=a-.496*sin(a)*x;
      position.setXYZ(i,.005+r*cos(bend),.04+r*sin(bend)+.041*sin(a)*sin(x*P),(.5-coords.getY(i))*.413);
    }
    position.needsUpdate=true;leaf.geometry.computeVertexNormals();
    leaf.frustumCulled=false;
  }
  const trace=group(diary);
  for(let j=0;j<33;j++){
    const x=.048+j*.0071;
    rod(trace,ink,[x,.0396,.129],[x+.0072,.0396,.129-.006*sin(j*2.7)],.00084,.00052,4);
  }
  const stamp=prop();
  lathe(stamp,aged,0,0,0,[[0,0],[0,.049],[.024,.049],[.031,.037],[.046,.023],[.055,.02],[.055,0]],24);
  lathe(stamp,wood,0,0,0,[[.04,.024],[.075,.019],[.149,.036],[.168,.038],[.183,.026],[.187,0]]);
  const seal=prop();
  rod(seal,velvet,[0,0,0],[0,.012,0],.043,.045,18);
  ring(seal,aged,0,.014,0,.029,.002).rotation.x=P*.5;
  for(const d of [-1,1])box(seal,gold,0,.014,0,.006,.002,.038).rotation.y=P*(1+d)*.25;
  const rails=prop();
  const pitch=Math.atan2(.222,1.15);
  for(const z of [.05,.249]){
    const ramp=group(rails,0,1.076,z);ramp.rotation.z=-pitch;
    box(ramp,oak,0,-.026,0,1.237,.052,.192);
    for(const s of [-1,1])rod(ramp,aged,[-.62,0,.019*s],[.62,0,.019*s],.011,.011);
    for(let j=-29;j<30;j++)box(ramp,j%5===0?gold:ivory,j*.02,.001,.067,.002,.003,j%5?.015:.037);
  }
  for(const d of [-1,1]){
    const h=d<0?.251:.053;
    box(rails,wood,d*.517,.904+h*.5,.15,.053,h,.383);
  }
  box(rails,leather,.616,1.019,.15,.05,.189,.414);
  freeze(rails);
  const gate=prop();
  box(gate,wood,0,-.054,0,.026,.036,.283);
  box(gate,aged,0,-.054,0,.03,.032,.071);
  for(const [z,dx] of [[-.113,.004],[.086,-.026]]){
    box(gate,oak,dx,-.101,z,.029,.106,.037);
    box(gate,gold,dx,-.124,z,.031,.014,.04);
  }
  rod(gate,aged,[0,-.064,0],[0,.037,0],.014,.017);
  ball(gate,gold,0,.041,0,.022);
  return {pair,lenses,tube,quill,compass,legs,mathematics,circle,evidence,volume,title,titles,
    diary,leaf,turn,trace,stamp,seal,rails,gate,pitch,reset(){for(const prop of items)prop.visible=false;}};
}
