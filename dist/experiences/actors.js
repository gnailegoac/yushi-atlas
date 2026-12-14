/* Y-up, facing -Z. The whole envoy, horse, tack and cloth share one skinned mesh.
 * All vertices are authored in metres in the bind pose. No external assets. */
(() => {
  'use strict';
  const T = window.THREE;
  const tau = 2*Math.PI, {sin, cos, sqrt, atan2, hypot} = Math;
  const point = (x,y,z) => new T.Vector3(x,y,z);
  const ellipsoids = [0,1].map(n => new T.IcosahedronGeometry(1,n).attributes.position);
  const colorCache = new Map();
  function rgb(hex) {
    if (!colorCache.has(hex)) colorCache.set(hex,new T.Color(hex));
    return colorCache.get(hex);
  }

  window.createEnvoy = function createEnvoy({role='hero',riding=true,seed=0}={}) {
    const hero=role==='hero', woman=role==='wife', trader=role==='merchant';
    const group = new T.Group();
    group.name = 'envoy-'+role;
    const vertices=[], colors=[], normals=[], finish=[], indices=[], weights=[], bones=[], updates=[];
    const phase = (seed*2.413)%tau;
    const dark=0x271e21, hair=trader?0x422d26:0x221e22, gilt=0xdda963, pale=0xf6d69a;
    const leather=0x583326, hide=0x894b32, boot=0x322829, scarlet=0xb83024;
    const main=role==='south'?0x993c2a:role==='north'?0x31576a:hero?0x29374a:woman?0x9c3f37:trader?0x287877:0x486067;
    const trim=role==='south'?0x372b30:role==='north'?0x1a2a39:hero?0xbf3d29:woman?0x326365:trader?0xce8542:0x82442e;
    const linen=trader?0xf4d49f:0xe8be83;
    const skin=woman?0xe5a579:trader?0xb86e46:hero?0xd58c5c:0xc58052;
    const shade=woman?0xba7453:0x975533;
    const waist=riding?1.525:.934;
    const stanceRatio=fast=>riding?(fast ? .402:.572):(fast ? .306:.492);
    const P=(x,y,z)=>[x,waist+y,z];
    const sides=[-1,1];

    function joint(parent,[x,y,z]) {
      const b=new T.Bone();
      b.bind=point(x,y,z);
      b.position.copy(b.bind);
      if (parent) {b.position.sub(parent.bind);parent.add(b);}
      b.slot=bones.length;
      bones.push(b);
      return b;
    }
    const root=joint(null,[0,0,0]);
    const trunk=joint(root,[0,0,0]);
    const torso=joint(trunk,P(0,0,0));
    // Smooth each curved surface in its own bind space. End caps, stitched
    // edges and adjacent parts keep their separate vertex normals.
    const bodyTone=hero?0x9f5031:[0x643f34,0xbe8154,0x503934,0xcfaf88][Math.abs(seed|0)%4];
    const brass=rgb(gilt),coat=rgb(bodyTone),silks=[rgb(main),rgb(trim),rgb(0xc02c24),rgb(0x911b1c)];
    function vertex(b,p,c,normal) {
      if(normal)normals.push(normal.x,normal.y,normal.z);
      else normals.push(0,0,0);
      finish.push(c===brass?3:c===coat?2:silks.includes(c)?1:0);
      vertices.push(p.x,p.y,p.z);
      colors.push(c.r,c.g,c.b);
      indices.push(b.slot,0,0,0);
      weights.push(1,0,0,0);
    }
    function triangle(b,c,p,q,r) {
      const color=rgb(c);
      vertex(b,p,color);vertex(b,q,color);vertex(b,r,color);
    }
    // Successive elliptical sections, optional color per band and bone per ring.
    function loft(b,c,sections,axis='y',n=10) {
      const direction=axis==='y'?point(0,1,0):axis==='z'?point(0,0,1):point(...axis).normalize();
      const v=direction.clone().cross(Math.abs(direction.x)<.95?point(1,0,0):point(0,1,0)).normalize();
      const u=v.clone().cross(direction);
      let last,prev,previousNormals;
      sections.forEach(([x,y,z,rx,ry=rx,band=c,bone=b],i)=>{
        const center=point(x,y,z), ring=[], ringNormals=[];
        const before=sections[Math.max(0,i-1)],after=sections[Math.min(i+1,sections.length-1)];
        const lengthwise=point(after[0]-before[0],after[1]-before[1],after[2]-before[2]);
        for(let k=0;k<n;k++) {
          const a=tau*k/n;
          ring.push(center.clone().addScaledVector(u,rx*cos(a)).addScaledVector(v,ry*sin(a)));
          const along=lengthwise.clone().addScaledVector(u,(after[3]-before[3])*cos(a))
            .addScaledVector(v,((after[4]??after[3])-(before[4]??before[3]))*sin(a));
          ringNormals.push(u.clone().multiplyScalar(-rx*sin(a)).addScaledVector(v,ry*cos(a)).cross(along).normalize());
        }
        const color=rgb(band);
        for(let k=0;k<n;k++) {
          const j=(k+1)%n;
          if(!i) triangle(bone,band,center,ring[j],ring[k]);
          else {
            vertex(prev,last[k],color,previousNormals[k]); vertex(prev,last[j],color,previousNormals[j]); vertex(bone,ring[k],color,ringNormals[k]);
            vertex(prev,last[j],color,previousNormals[j]); vertex(bone,ring[j],color,ringNormals[j]); vertex(bone,ring[k],color,ringNormals[k]);
          }
          if(i===sections.length-1) triangle(bone,band,center,ring[k],ring[j]);
        }
        last=ring;prev=bone;previousNormals=ringNormals;
      });
    }
    function rod(b,c,start,end,r,tip=r,n=6) {
      const axis=end.map((x,k)=>x-start[k]);
      loft(b,c,[[...start,r],[...end,tip]],axis,n);
    }
    function oval(b,c,x,y,z,rx,ry,rz,tilt=0,smooth=false) {
      const template=ellipsoids[+smooth], color=rgb(c);
      for(let i=0;i<template.count;i++){
        const a=rx*template.getX(i), d=ry*template.getY(i), e=rz*template.getZ(i);
        const ny=d/(ry*ry),nz=e/(rz*rz);
        const normal=point(a/(rx*rx),ny*cos(tilt)-nz*sin(tilt),nz*cos(tilt)+ny*sin(tilt)).normalize();
        vertex(b,point(x+a,y+d*cos(tilt)-e*sin(tilt),z+e*cos(tilt)+d*sin(tilt)),color,normal);
      }
    }
    function line(b,c,path,r) {
      for(let i=1;i<path.length;i++) rod(b,c,path[i-1],path[i],r,r,5);
    }
    // A limb segment is modelled hanging vertically. Orient it between animated joints.
    const down=point(0,-1,0);
    function span(b,a,d,length) {
      b.position.copy(a).sub(b.parent.bind);
      const vector=d.clone().sub(a);
      b.scale.y=vector.length()/length;
      b.quaternion.setFromUnitVectors(down,vector.normalize());
    }

    const mane=hero?0x392221:0x2c2423;
    let neck, skull;
    if(riding) {
      // Withers, deep brisket, barrel, flank and rounded croup.
      loft(trunk,bodyTone,[
        [0,1.12,-.805,.123,.136],[0,1.113,-.724,.248,.262],
        [0,1.109,-.547,.337,.353],[0,1.082,-.32,.36,.38],
        [0,1.061,-.042,.371,.366],[0,1.098,.22,.318,.322],
        [0,1.134,.476,.345,.325],[0,1.122,.641,.312,.306],
        [0,1.129,.777,.216,.232],[0,1.142,.825,.105,.142]
      ],'z',hero?26:16);
      neck=joint(trunk,[0,1.21,-.53]);
      loft(neck,bodyTone,[
        [0,1.153,-.533,.29,.30],[0,1.337,-.647,.252,.311],
        [0,1.524,-.762,.189,.268],[0,1.704,-.909,.134,.191],
        [0,1.776,-.985,.115,.119]
      ],[0,.81,-.58],hero?20:14);
      loft(neck,mane,[
        [0,1.404,-.303,.07,.11],[0,1.513,-.464,.081,.127],
        [0,1.676,-.601,.073,.137],[0,1.805,-.786,.068,.124],
        [0,1.865,-.947,.046,.066]
      ],[0,.55,-.84],8);
      for(let i=0;i<9;i++){
        const f=i/8;
        rod(neck,mane,[-.044,1.48+f*.347,-.407-f*.47],[-.205+f*.091,1.302+f*.40,-.38-f*.456],.062,.006,5);
      }
      skull=joint(neck,[0,1.723,-1.014]);
      loft(skull,bodyTone,[
        [0,1.818,-.997,.093,.064],[0,1.739,-1.056,.151,.168],
        [0,1.621,-1.134,.143,.173],[0,1.552,-1.189,.112,.115],
        [0,1.448,-1.277,.093,.094],[0,1.39,-1.317,.103,.099,mane],
        [0,1.348,-1.338,.078,.058,dark]
      ],[0,-.774,-.633],hero?20:14);
      for(const s of sides){
        oval(skull,bodyTone,.088*s,1.596,-1.07,.075,.134,.12,-.56,true);
        // Dark eyes set in the cheek plane, soft nostrils and the inside of each ear.
        oval(skull,mane,s*.134,1.676,-1.183,.026,.026,.041,-.55,true);
        oval(skull,0x160f12,s*.154,1.677,-1.188,.012,.018,.023,-.5);
        oval(skull,0xffe4ae,s*.164,1.684,-1.194,.004,.004,.005);
        oval(skull,0x171518,s*.076,1.414,-1.366,.024,.025,.039,-.61);
        loft(skull,bodyTone,[
          [s*.078,1.79,-1.006,.036,.052],[s*.092,1.88,-1.025,.041,.033],
          [s*.128,1.981,-1.071,.004,.003,mane]
        ],'y',6);
        triangle(skull,0x663b31,point(s*.064,1.851,-1.064),point(s*.119,1.855,-1.059),point(s*.124,1.959,-1.072));
        line(skull,leather,[[s*.105,1.824,-1.005],[s*.167,1.638,-1.097],[s*.131,1.544,-1.20],[s*.108,1.437,-1.284]],.014);
        line(skull,hide,[[s*.128,1.748,-1.09],[s*.095,1.767,-1.182],[0,1.772,-1.23]],.018);
        line(skull,leather,[[s*.11,1.438,-1.284],[s*.072,1.5,-1.341],[0,1.52,-1.36]],.017);
        oval(skull,gilt,s*.166,1.635,-1.103,.022,.026,.026);
        oval(skull,gilt,s*.115,1.431,-1.276,.014,.028,.027);
        oval(skull,hide,s*.105,1.425,-1.34,.01,.013,.015);
      }
      if(hero){
        triangle(skull,0xf3dfbf,point(-.049,1.734,-1.249),point(.049,1.734,-1.249),point(0,1.537,-1.352));
        oval(skull,gilt,0,1.758,-1.237,.033,.041,.015);
      }
      rod(skull,mane,[0,1.811,-1.025],[.045,1.756,-1.225],.059,.019);
      // Woven saddle cloth, layered leather pad and girth.
      oval(trunk,leather,0,1.438,.015,.298,.131,.358,0,true);
      for(const s of sides){
        line(trunk,leather,[[s*.221,1.42,-.265],[s*.356,1.226,-.257],[s*.373,.98,-.252],[s*.278,.814,-.245],[0,.707,-.238]],.033);
        const panel=[
          [s*.395,1.004,.032,.012,.329,gilt],[s*.392,1.046,.032,.014,.363,gilt],
          [s*.387,1.079,.032,.014,.366,trim],[s*.35,1.276,.032,.023,.362,main],
          [s*.244,1.418,.035,.041,.336,main],[s*.11,1.464,.035,.065,.312,main]
        ];
        loft(trunk,main,panel,'y',8);
        for(const z of [-.211,.247]) {
          const a=point(s*.399,1.19,z),q=point(s*.409,1.135,z-.042),r=point(s*.403,1.078,z),p=point(s*.409,1.135,z+.042);
          triangle(trunk,gilt,a,q,p); triangle(trunk,gilt,p,q,r);
        }
        line(trunk,hide,[[s*.2,1.407,.293],[s*.361,1.269,.443],[s*.364,1.22,.56],[s*.277,1.216,.736],[0,1.236,.844]],.018);
        line(trunk,leather,[[s*.216,1.419,-.244],[s*.357,1.27,-.481],[s*.358,1.193,-.631],[s*.286,1.127,-.741],[0,1.021,-.804]],.025);
        oval(trunk,gilt,s*.285,1.121,-.749,.035,.04,.037);
      }
      oval(trunk,gilt,0,1.024,-.829,.061,.061,.022);
      oval(trunk,leather,0,1.497,.29,.231,.104,.086,.22,true);
      oval(trunk,hide,0,1.481,-.255,.205,.079,.085,-.22,true);
      const tail=joint(trunk,[0,1.306,.742]),tailTip=joint(tail,[0,.829,.987]);
      loft(tail,mane,[
        [0,1.321,.704,.053,.056],[0,1.247,.872,.078,.076],
        [0,1.071,.943,.092,.077],[0,.829,.987,.099,.067],
        [0,.533,1.051,.091,.058,mane,tailTip],[.007,.289,1.099,.041,.031,mane,tailTip]
      ],[0,-1,.22],9);
      for(let n=-2;n<=2;n++)rod(tailTip,mane,[n*.031,.66,1.026],[n*.03,.252+.038*cos(n*2),1.135+.05*cos(n)],.04,.003,5);
      updates.push((t,gait,fast,stride)=>{
        neck.rotation.x=.035*sin(t*1.71)+gait*(fast ? .048:.085)*cos(stride*2+.4);
        neck.rotation.y=.036*sin(t*1.19+phase);
        skull.rotation.x=.043*cos(t*1.48+.7)-neck.rotation.x*.62;
        skull.rotation.y=.052*sin(t*.8+1+phase);
        tail.rotation.x=-.11-gait*.31-.06*sin(t*4);
        tail.rotation.z=.18*sin(t*2.4+phase);
        tailTip.rotation.z=.24*sin(t*2.4+phase-.8);
        tailTip.rotation.x=-.14+.12*sin(t*3.1+phase);
      });
    }

    if(riding) for(const hind of [false,true]) for(const s of sides){
      const x=s*.205, z=hind ? .518:-.527, kneeZ=hind ? .624:-.53;
      const top=[x,1.188,z], elbow=[x,.833,hind ? .317:-.401], knee=[x,.466,kneeZ], ankle=[x,.145,z];
      const upper=joint(root,top),shin=joint(root,elbow),cannon=joint(root,knee),foot=joint(root,ankle);
      function section(anchor,y,rx,rz,color=bodyTone,offset=0) {
        return [x,anchor[1]+y,anchor[2]+offset,rx,rz,color];
      }
      loft(upper,bodyTone,[
        section(top,-.386,.083,.10),section(top,-.30,.109,hind ? .159:.136),
        section(top,-.14,.148,hind ? .246:.186),section(top,.012,.143,hind ? .251:.192),
        section(top,.122,.109,.158),section(top,.177,.034,.079)
      ],'y',10);
      loft(shin,bodyTone,[
        section(elbow,-.418,.049,.054),section(elbow,-.374,.057,.062),
        section(elbow,-.297,.049,.05),section(elbow,-.122,.076,.088),
        section(elbow,-.032,.092,.103),section(elbow,.054,.077,.078)
      ],'y',8);
      const sock=(hero&&(s===1)!==hind)?0xedd6ae:mane;
      loft(cannon,mane,[
        section(knee,-.351,.046,.045,sock),section(knee,-.318,.052,.056,sock),
        section(knee,-.275,.042,.046,sock),section(knee,-.226,.033,.039,sock),
        section(knee,-.102,.038,.044,mane),section(knee,-.02,.052,.062,mane),
        section(knee,.026,.049,.054,bodyTone)
      ],'y',8);
      loft(foot,sock,[
        section(ankle,-.142,.069,.078,dark,-.036),section(ankle,-.119,.068,.076,dark,-.034),
        section(ankle,-.071,.054,.055,0x51433a,-.023),section(ankle,-.033,.044,.047,sock,-.012),
        section(ankle,.026,.048,.047,sock,.006)
      ],'y',9);
      updates.push((t,gait,fast,stride,speed,freq)=>{
        // Four-beat walk, diagonal pairs in trot. The stance phase cancels the
        // forward velocity of the parent so that a planted hoof stays in place.
        const f=(stride/tau+2+(s>0 ? .5:0)+(hind?(fast ? .5:.73):0))%1;
        const contact=stanceRatio(fast);
        const swing=Math.max(0,(f-contact)/(1-contact));
        const reach=speed*contact/(2*freq);
        const lift=gait*(fast ? .251:.164)*sin(Math.PI*swing)**1.5;
        const offset=swing?reach*cos(Math.PI*swing):reach*(2*f/contact-1);
        const az=z+offset,ay=.145+lift;
        const a=point(x,top[1]+trunk.position.y,z+offset*.07);
        const e=point(x,.832+trunk.position.y*.6-.39*lift,elbow[2]+offset*.48);
        const dY=ay-e.y,dZ=az-e.z,d=hypot(dY,dZ);
        // Two-link solve in the sagittal plane. Hocks fold oppositely to foreknees.
        const lenA=hind ? .443:.394,lenB=hind ? .376:.323;
        const k=(lenA*lenA-lenB*lenB+d*d)/(2*d);
        const h=Math.min(hind ? .253:.038+lift*.86,sqrt(Math.max(.0004,lenA*lenA-k*k)))*(hind?-1:1);
        const m=point(x,e.y+(dY*k-dZ*h)/d,e.z+(dZ*k+dY*h)/d);
        const fPos=point(x,ay,az);
        span(upper,a,e,.373);span(shin,e,m,.395);span(cannon,m,fPos,.327);
        foot.position.copy(fPos);
        foot.rotation.x=-lift*(2.4+cos(swing*Math.PI)*1.86);
      });
    }

    // Cross-collared robe. Contrasting lapels, waist sash and buckle remain
    // readable from both the close camera and distant travelling shots.
    const section=(y,x,z,c=main,d=0)=>[0,waist+y,d,x,z,c];
    loft(torso,main,[
      section(-.04,.178,.127),section(.12,.14,.117),
      section(.31,.175,.137),section(.421,.216,.125),
      section(.486,.172,.096),section(.507,.079,.076)
    ],'y',12);
    rod(torso,skin,P(0,.463,0),P(0,.587,-.005),.066,.068,9);
    for(const s of sides){
      const v=P(.084*s,.502,-.055),a=P(.061*s,.455,-.117),q=P(s===-1 ? .104:-.014,s===-1 ? .275:.391,-.142);
      line(torso,linen,[v,a,q],.026);
      line(torso,trim,[P(.112*s,.499,-.054),P(.087*s,.45,-.12),P(q[0]+.021*s,q[1]-waist-.016,q[2]-.001)],.015);
      if(s===-1)line(torso,trim,[q,P(.15,.225,-.06),P(.136,.117,-.033)],.017);
    }
    loft(torso,leather,[
      section(.038,.168,.134),section(.055,.17,.135,gilt),
      section(.115,.16,.126),section(.127,.156,.124,gilt)
    ],'y',12);
    oval(torso,gilt,0,waist+.085,-.137,.057,.038,.017);
    oval(torso,0x397064,0,waist+.085,-.149,.028,.019,.012);
    oval(torso,hide,-.168,waist+.014,-.04,.047,.086,.059);
    oval(torso,gilt,-.194,waist+.029,-.079,.014,.015,.013);
    const head=joint(torso,P(0,.53,0));
    loft(head,skin,[
      section(.523,woman ? .034:.048,.06,shade,-.052),section(.573,woman ? .072:.085,.094,skin,-.035),
      section(.654,.108,.109,skin,-.017),section(.72,.103,.111,skin,-.012),
      section(.77,.077,.087,skin,-.007)
    ],'y',12);
    oval(head,hair,0,waist+.74,.001,.119,.099,.134,0,true);
    oval(head,hair,0,waist+.667,.062,.105,.121,.067,0,true);
    for(const s of sides){
      oval(head,skin,s*.106,waist+.627,.002,.023,.036,.019);
      const brow=P(.063*s,woman ? .692:.689,-.11);
      rod(head,hair,P(.024*s,hero ? .68:.684,-.123),brow,woman ? .004:.006,woman ? .004:.006);
      rod(head,hair,brow,P(.081*s,.684,-.092),woman ? .004:.006,.002);
      const inner=P(.028*s,.659,-.121),outer=P(.072*s,.662,-.101);
      const top=P(.05*s,.668,-.116),lower=P(.052*s,.652,-.115);
      triangle(head,0xe8c7a1,point(...inner),point(...top),point(...lower));
      triangle(head,0xe8c7a1,point(...outer),point(...top),point(...lower));
      line(head,dark,[inner,top,outer],.0026);
      oval(head,dark,s*.049,waist+.659,-.117,.008,.008,.005);
      oval(head,pale,s*.046,waist+.662,-.122,.002,.002,.001);
      rod(head,hair,P(.091*s,.73,-.06),P(.098*s,.626,-.027),.021,.009);
      if(woman) oval(head,gilt,.115*s,waist+.581,.002,.01,.021,.01);
    }
    // A narrow planar nose and inset lip line.
    const nose=point(...P(0,.619,woman?-.145:trader?-.162:-.153)), bridge=point(...P(0,.677,-.126));
    for(const s of sides){
      const cheek=point(...P(.021*s,.61,-.124));
      triangle(head,skin,bridge,nose,cheek);
      triangle(head,shade,cheek,nose,point(...P(0,.606,-.13)));
    }
    for(const s of sides)rod(head,woman?0x993834:0x874435,P(0,.584,-.132),P(.024*s,woman ? .589:.586,-.127),woman ? .006:.004,.002);
    if(hero||trader){
      const beard=trader ? .472:.494;
      loft(head,hair,[
        section(beard,.022,.018,hair,-.113),section(.529,.064,.051,hair,-.087),
        section(.565,.079,.058,hair,-.067)
      ],'y',9);
      for(const s of sides){
        rod(head,hair,P(.084*s,.595,-.066),P(.042*s,.534,-.094),.014,.023);
        rod(head,hair,P(.005*s,.601,-.133),P(.051*s,.578,-.116),.009,.006);
      }
    }
    if(trader){
      for(let i=0;i<4;i++)oval(head,i===1?0xecd098:0xe6bd80,0,waist+.748+i*.028,0,.151-i*.009,.053,.159-i*.009,i%2 ? .23:-.18,true);
      oval(head,trim,0,waist+.746,-.142,.033,.035,.016);
    }else{
      oval(head,hair,0,waist+.84,.046,.066,.068,.074,.1,true);
      loft(head,trim,[section(.799,.073,.074,trim,.045),section(.818,.071,.073,gilt,.045)],'y',9);
      rod(head,gilt,P(-.11,.833,.057),P(.11,.86,.04),.007,.005);
      if(hero||!woman)loft(head,hero?dark:trim,[section(.709,.118,.14),section(.737,.119,.14),section(.747,.12,.139,hero?gilt:leather)],'y',12);
      if(woman){
        oval(head,hair,0,waist+.66,.129,.091,.131,.082,.21,true);
        rod(head,hair,P(0,.716,.157),P(.026,.24,.177),.061,.024);
      }
      if(hero)oval(head,gilt,0,waist+.731,-.145,.02,.025,.009);
    }

    if(riding){
      for(const s of sides){
        // Ankles hang free on either side of the pad.
        const leg=joint(trunk,P(.395*s,-.275,-.274));
        rod(trunk,main,P(.11*s,.008,.015),P(.399*s,-.248,-.272),.143,.104,10);
        oval(trunk,main,.39*s,waist-.247,-.265,.106,.113,.099,.2,true);
        loft(leg,main,[
          [...P(.435*s,-.417,-.185),.075,.077,trim],
          [...P(.428*s,-.378,-.21),.081,.081,trim],
          [...P(.397*s,-.272,-.269),.09,.087,main]
        ],'y',8);
        loft(leg,boot,[
          [...P(.437*s,-.672,-.163),.069,.126],
          [...P(.437*s,-.615,-.158),.065,.109,boot],
          [...P(.436*s,-.576,-.119),.046,.063,boot],
          [...P(.428*s,-.449,-.162),.062,.068,boot],
          [...P(.43*s,-.394,-.193),.079,.074,leather]
        ],'y',8);
        updates.push((t,gait,fast,stride)=>leg.rotation.x=.064*gait*sin(stride+.52*s)+.028*sin(t*1.42+s));
      }
      loft(trunk,main,[section(-.137,.242,.264,trim,-.014),section(-.105,.255,.252,trim,-.011),section(.055,.179,.16)],'y',12);
    }else{
      const hem=woman?-.825:trader?-.61:-.421;
      const skirt=joint(trunk,P(0,.047,0));
      loft(skirt,main,[
        section(hem,.278,.262,trim),section(hem+.024,.277,.253,gilt),
        section(hem+.066,.268,.246,trim),section(hem+.085,.267,.242,linen),
        section(hem*.58,.224,.192,main),section(.06,.159,.132,main)
      ],'y',15);
      updates.push((t,gait,fast,stride)=>{skirt.rotation.x=.034*sin(t*2.5)+gait*.112*sin(stride);});
      for(const s of sides){
        const origin=P(.082*s,-.038,0);
        const leg=joint(root,origin),shin=joint(root,P(.087*s,-.49,0)),foot=joint(root,[.091*s,.095,0]);
        rod(leg,main,origin,P(.082*s,-.50,.01),.1,.074,8);
        loft(shin,boot,[
          [...P(.087*s,-.877,.004),.052,.062],
          [...P(.087*s,-.79,.006),.051,.055],
          [...P(.087*s,-.633,0),.069,.073],
          [...P(.087*s,-.548,0),.073,.079,hide],
          [...P(.087*s,-.463,0),.078,.078,main]
        ],'y',8);
        loft(foot,boot,[
          [.091*s,.003,-.051,.065,.126],[.091*s,.026,-.051,.068,.13,dark],
          [.091*s,.069,-.051,.065,.126,boot],[.091*s,.11,.004,.054,.071,boot]
        ],'y',9);
        updates.push((t,gait,fast,stride,speed,freq)=>{
          const f=(stride/tau+(s>0 ? .5:0)+2)%1;
          const contact=stanceRatio(fast), swing=Math.max(0,(f-contact)/(1-contact));
          const extent=speed*contact/(2*freq);
          const z=swing?extent*cos(Math.PI*swing):extent*(2*f/contact-1);
          const y=.095+gait*(fast ? .24:.12)*sin(Math.PI*swing)**2;
          const a=point(...origin); a.y+=trunk.position.y;
          const hip=a.y-y,d=hypot(hip,z);
          const h=Math.min(.034+gait*.286,sqrt(Math.max(.001,.413*.413-d*d*.25)));
          const q=point(a.x,a.y-hip*.5-z*h/d,z*.5-hip*h/d),p=point(.091*s,y,z);
          span(leg,a,q,.451);span(shin,q,p,.383);foot.position.copy(p);
        });
      }
    }
    // Sleeves and hands. The greeting draws both hands inward as the torso bows.
    for(const s of sides){
      const hand=s===1;
      const staff=hero&&hand;
      const gripHeight=t=>waist+.254+.027*sin(t*1.9);
      const shoulder=P(.187*s,.424,0),mid=P(.264*s,.19,0),fist=P(.3*s,.25,-.313);
      const upper=joint(trunk,shoulder),lower=joint(trunk,mid),palm=joint(trunk,fist);
      oval(upper,main,shoulder[0],shoulder[1],0,.079,.088,.1,.13,true);
      rod(upper,main,shoulder,P(.187*s,.145,0),.084,.078,9);
      oval(lower,main,mid[0],mid[1],0,.082,.081,.087,0,true);
      loft(lower,main,[
        [...P(mid[0],-.079,0),.057,.064,linen],
        [...P(mid[0],-.054,0),.084,.08,linen],
        [...P(mid[0],-.026,0),.087,.087,trim],
        [...P(mid[0],.005,0),.089,.094,gilt],
        [...P(mid[0],.137,0),.09,.095,main],
        [...P(mid[0],.19,0),.075,.074,main]
      ],'y',9);
      oval(palm,skin,...fist,.043,.057,.061,.24,true);
      oval(palm,skin,fist[0]-.032*s,fist[1]+.028,fist[2]-.013,.019,.025,.034,.5);
      const reins=[];
      if(riding&&!hand){
        for(const side of sides){
          const start=[side*.125,1.431,-1.276],knot=[side*.301,1.458,-.703],loop=[side*.21,1.689,-.513];
          const a=joint(trunk,start),b=joint(trunk,knot),c=joint(trunk,loop);
          for(const [bone,base] of [[a,start],[b,knot],[c,loop]])rod(bone,leather,base,[base[0],base[1]-.5,base[2]],.009,.009,5);
          reins.push({a,b,c,start,side});
        }
      }
      if(staff){
        const at=(x,y,z)=>[fist[0]+x,waist+y,fist[2]+z];
        const offset=riding?-.65:-.918;
        const pole=joint(palm,fist);
        rod(pole,0x824128,at(0,offset,0),at(0,1.419,0),.0165,.015,8);
        for(const y of [offset+.023,-.273,.187,.512,.821,1.022,1.212,1.402]){
          rod(pole,gilt,at(0,y-.013,0),at(0,y+.012,0),.019,.019,8);
        }
        oval(pole,pale,...at(0,1.452,0),.045,.051,.045,0,true);
        for(let i=0;i<3;i++){
          const y=1.386-i*.191;
          const tassel=joint(pole,at(0,y,0));
          const fiber=i===1?0xe5c38c:scarlet;
          loft(tassel,fiber,[
            [...at(0,y-.158,.022),.055,.061],
            [...at(0,y-.123,.016),.059,.067],
            [...at(0,y-.052,.009),.036,.037],
            [...at(0,y,0),.022,.023,gilt]
          ],'y',12);
          for(let j=0;j<9;j++){
            const v=j*tau/9;
            rod(tassel,fiber,at(.041*sin(v),y-.101,.041*cos(v)+.016),
              at(.081*sin(v),y-.2+.026*sin(v*3),.077*cos(v)+.041),.022,.001,4);
          }
          oval(tassel,gilt,...at(0,y,0),.031,.032,.031);
          updates.push((t,gait)=>tassel.rotation.x=-.12-.13*gait-.064*sin(t*3+i));
        }
        updates.push((t,gait,fast,stride,speed,freq,gesture)=>{
          pole.rotation.x=.041*sin(t*1.24)+.046*gait*sin(stride)+.12*gesture;
          pole.rotation.z=-.052+.026*sin(t*1.85);
          // The lower end is kept clear of the ground during the bow.
          if(!riding)pole.position.y=Math.max(0,.009-(trunk.position.y+gripHeight(t)+offset-.25));
        });
      }
      updates.push((t,gait,fast,stride,speed,freq,gesture)=>{
        const start=point(...shoulder).sub(torso.bind).applyQuaternion(torso.quaternion).add(torso.bind);
        const swing=-cos(stride)*s*gait;
        const a=point(s*(riding ? .305:.23),waist+.194,(riding?-.091:.008+.094*swing)-.176*gesture);
        let p;
        if(staff) p=point(riding ? .478:.307,gripHeight(t),(riding?-.407:-.319)-gesture*.136);
        else if(riding) p=point(s*.081,waist+.194+.024*gait*cos(stride*2+.1*s),-.337);
        else p=point(s*.232,waist-.098+.051*Math.abs(swing),-.06+.223*swing);
        if(!staff)p.lerp(point(s*.027,waist+.217+.018*s,-.43),Math.min(1,gesture*1.4));
        a.y+=.036*gesture;
        span(upper,start,a,.263);
        span(lower,a,p,.28);
        palm.position.copy(p);
        for(const {a,b,c,start,side} of reins){
          const bit=point(...start).sub(skull.bind).applyQuaternion(skull.quaternion).add(skull.bind)
            .sub(neck.bind).applyQuaternion(neck.quaternion).add(neck.bind);
          const q=point(side*.304,1.456+.018*sin(t*3.1),-.703);
          const loop=point(side*.19,1.64+.014*sin(t*3.1),-.514);
          span(a,bit,q,.50);span(b,q,loop,.50);span(c,loop,p,.50);
        }
      });
    }

    if(hero){
      // A pleated cloak with a stitched edge. Movement propagates from the collar
      // to the free corners. The corner bones give each fold its own response.
      const silk=0xc02c24, shadow=0x911b1c;
      for(const s of sides) {
        rod(torso,silk,P(s*.063,.487,-.054),P(s*.216,.461,-.013),.052,.066,9);
        oval(torso,gilt,...P(.153*s,.464,-.077),.024,.027,.014,0,true);
      }
      const rows=riding?[
        [.491,.006,.235],[.43,.161,.258],[.257,.224,.28],[.112,.341,.311],
        [.026,.574,.341],[-.105,.836,.367],[-.227,1.064,.383],[-.245,1.091,.384],[-.272,1.13,.389]
      ]:[
        [.491,.006,.235],[.415,.153,.26],[.219,.181,.271],[.052,.194,.282],
        [-.13,.262,.302],[-.32,.342,.321],[-.546,.387,.375],[-.563,.396,.376],[-.591,.404,.378]
      ];
      const count=32;
      let last;
      rows.forEach(([y,z,width],i)=>{
        const f=i/(rows.length-1), row=[];
        const center=joint(i<2?torso:trunk,P(0,y,z));
        const corners=sides.map(s=>joint(center,P(s*.62*width,y,z)));
        updates.push((t,gait)=>{
          center.position.y=(waist+y)-center.parent.bind.y+f*f*(.048*sin(3.62*t-i*.85)+.119*gait);
          center.position.z=z-center.parent.bind.z+f*f*(.035*cos(t*4.07-i*.63)+.162*gait);
          center.position.x=f*f*.123*sin(t*1.9-i*.31);
          center.rotation.z=f*.113*sin(t*2.9-i*.78);
          corners.forEach((b,j)=>b.rotation.y=(j===0?-1:1)*f*.34*cos(4*t-i+j*.9));
        });
        for(let k=0;k<=count;k++){
          const u=k/count*2-1;
          const depth=.014*cos(3.4*Math.PI*u)+f*.052*cos(2.7*Math.PI*u);
          const b=Math.abs(u)<.56?center:corners[u<0?0:1];
          row.push({b,v:point(...P(width*u,y+f*.053*u*u,z+depth))});
        }
        if(i)for(let k=0;k<count;k++){
          const c=rgb(i===rows.length-2||k===1||k===count-2?0xf5b65d:
            k===0||k===count-1||i===rows.length-1?shadow:silk);
          for(const p of [last[k],last[k+1],row[k],row[k],last[k+1],row[k+1]])vertex(p.b,p.v,c);
        }
        last=row;
      });
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
    geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    vertices.length=colors.length=indices.length=weights.length=0;
    geometry.computeVertexNormals();
    const normal=geometry.attributes.normal;
    for(let i=0;i<normals.length;i+=3){
      if(normals[i]||normals[i+1]||normals[i+2])normal.setXYZ(i/3,normals[i],normals[i+1],normals[i+2]);
    }
    geometry.setAttribute('finish',new T.Uint8BufferAttribute(finish,1));
    normals.length=finish.length=0;
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide});
    // Surface detail is anchored to the undeformed mesh so the cloth weave
    // follows the rider rather than sliding over it during a camera move.
    material.onBeforeCompile=shader=>{
      const varying='varying vec3 weave; varying float textile;\n';
      shader.vertexShader=varying+'attribute float finish;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nweave=position; textile=finish;');
      shader.fragmentShader=varying+shader.fragmentShader
        .replace('#include <color_fragment>',[
          '#include <color_fragment>',
          'if(textile>.5 && textile<2.5){',
          '  vec2 p=vec2(weave.x+weave.z,weave.y+.23*weave.z);',
          '  float fiber=1.-smoothstep(.002,.008,length(fwidth(p)));',
          '  vec2 thread=sin(p*vec2(1530.,1990.));',
          '  float fold=sin(weave.x*92.+weave.z*57.+sin(weave.y*16.)*.72);',
          '  float stain=sin(weave.x*46.+weave.z*32.)*sin(weave.y*60.+weave.z*71.);',
          '  diffuseColor.rgb*=1.+(textile<1.5?.089*fold:.047*stain)+fiber*.074*thread.x*thread.y;',
          '}'
        ].join('\n'))
        .replace('#include <roughnessmap_fragment>',[
          '#include <roughnessmap_fragment>',
          'roughnessFactor=textile>2.5?.29:textile>1.5?.54:roughnessFactor;'
        ].join('\n'))
        .replace('#include <opaque_fragment>',[
          'float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);',
          'outgoingLight+=vec3(.125,.086,.051)*rim*(textile>.5?1.:.4);',
          '#include <opaque_fragment>'
        ].join('\n'));
    };
    const mesh=new T.SkinnedMesh(geometry,material);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.add(root);
    mesh.bind(new T.Skeleton(bones));
    mesh.boundingSphere=new T.Sphere(point(0,riding?1.48:1.22,0),riding?2.2:1.57);
    group.add(mesh);
    group.userData.animate=(t,speed=0,gesture=0)=>{
      const gait=Math.min(1,speed*1.8), fast=speed>3.1;
      const freq=riding?(fast?1.91:1.397):(fast?1.88:1.173);
      const stride=t*freq*tau+phase;
      // The body is lowest at mid-stance and rises during suspension.
      const step=-cos(2*stride-tau*stanceRatio(fast));
      trunk.position.y=.004*sin(t*2.03+phase)+gait*(fast ? .052:.021)*step;
      torso.rotation.x=-gesture*.524+.012*sin(t*1.56+phase)-gait*(fast ? .174:.081)+.041*gait*cos(2*stride+.36);
      torso.rotation.z=.008*cos(t*1.2+phase)+gait*.041*sin(stride);
      torso.rotation.y=gait*(riding ? .048:.098)*cos(stride);
      head.rotation.x=-gesture*.254+.032*cos(t*1.75+phase)-torso.rotation.x*.28;
      head.rotation.y=.126*sin(t*.91+phase)+.082*sin(t*.537+.7);
      for(const update of updates)update(t,gait,fast,stride,speed,freq,gesture);
    };
    group.userData.animate(0);
    return group;
  };
})();
