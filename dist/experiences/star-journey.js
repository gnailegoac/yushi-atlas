// An imaginary Renaissance loggia. The instrument, meridian circles, terrace
// and moving skies are geometry, independent of the narrated film's camera.
(() => {
  'use strict';
  const T=THREE,{sin,cos,PI}=Math,{clamp,smoothstep,lerp}=T.MathUtils;
  const tau=2*PI,V=(...args)=>new T.Vector3(...args);
  const gold=0xe9af50, edge=0xffdb92,bronze=0xa35d23,ebony=0x271816,oxblood=0x8d251a;
  const slate=0x253745,marble=0xd8bf99,shadow=0x5e5455;
  const point=(r,a,h)=>[r*sin(a),h,r*cos(a)];
  const paint=(part,group,finish,options={})=>{
    const mesh=part.paint(group,options);
    mesh.material.userData.finish=finish;
    return mesh;
  };
  function arc(batch,tint,point,from,to,n,width){
    let start=point(from);
    for(let i=1;i<=n;i++){
      const end=point(lerp(from,to,i/n));
      batch.rod(tint,start,end,width,6);start=end;
    }
  }

  function instrument(parent){
    const {batch}=window.galileoWorkshop;
    const timber=batch(),metal=batch(),glass=batch();
    // The weight is carried by three splayed legs and a circular azimuth table.
    for(let j=0;j<3;j++){
      const a=.842+j*tau/3;
      const p=t=>point(.949-.614*t,a,.288+1.274*t);
      timber.rod(0x73361e,p(0),p(1),.069,12,.109);
      for(const t of [0,.091,.672,.91])metal.rod(gold,p(t),p(t+.046),.085+.04*t,16);
      metal.rod(bronze,p(.242),[0,.861,0],.029,8);
      metal.rod(edge,p(.612),[0,1.25,0],.017,8);
      timber.turn(ebony,...p(0),[[-.028,0],[-.027,.113],[.039,.098],[.062,.054]],18);
    }
    timber.turn(ebony,0,0,0,[[.768,0],[.766,.139],[.819,.213],[.923,.151],[1.31,.081],
      [1.46,.193],[1.492,.389],[1.583,.434],[1.602,0]],48);
    for(const [h,r] of [[.824,.214],[1.345,.122],[1.528,.422],[1.602,.471],[1.684,.41]]){
      metal.turn(gold,0,h,0,[[-.028,r-.029],[0,r,edge],[.031,r,bronze],[.042,r-.026],[.042,0]],64);
    }
    for(let i=0;i<80;i++){
      const a=tau*i/80;
      metal.rod(i%5?bronze:edge,point(.472,a,1.607),point(.472,a,i%5?1.62:1.639),.005,4);
    }
    const y=2.331;
    for(const d of [-1,1]){
      const z=d*.219;
      metal.turn(bronze,0,1.703,z,[[0,.103],[.047,.098],[.087,.075],[.445,.048],[.512,.082],[.625,.091]],24);
      for(const h of [1.824,2.09,2.208])metal.turn(gold,0,h,z,[[0,.082],[.022,.082],[.028,.064]],20);
      metal.spindle(bronze,[0,y,0],[0,0,d],[[.143,.076],[.205,.102],[.212,.169,edge],[.252,.168],
        [.27,.127,gold],[.288,.092],[.29,.065,ebony],[.306,.047,gold],[.31,0]],36);
      metal.rod(edge,[0,1.75,z],[d*.699,1.396,-.058],.021,8);
    }
    const angle=.513,axis=[cos(angle)*.929,sin(angle),-cos(angle)*.37];
    const along=(t,r=0)=>[t*axis[0],y+t*axis[1]+r,t*axis[2]];
    const barrel=(part,tint,profile)=>part.spindle(tint,[0,y,0],axis,profile,48);
    barrel(timber,ebony,[[-1.56,.053],[-1.56,.119],[-1.404,.119],[-1.39,.084],[-.855,.084],
      [-.842,.138,oxblood],[.984,.138],[1.012,.169],[1.415,.17],[1.415,.141]]);
    barrel(timber,oxblood,[[-.858,.126],[-.842,.141],[.988,.143],[1.013,.139]]);
    for(const [t,w,r] of [[-1.587,.059,.129],[-1.426,.032,.132],[-1.334,.033,.094],[-1.246,.013,.092],
      [-1.12,.051,.103],[-.883,.066,.156],[-.75,.014,.149],[-.678,.023,.149],[-.21,.032,.151],
      [-.138,.276,.163],[.187,.031,.152],[.827,.013,.15],[.863,.032,.15],[.969,.093,.183],
      [1.129,.016,.179],[1.279,.036,.183],[1.378,.082,.19]]){
      barrel(metal,gold,[[t,r-.029,bronze],[t+.005,r,edge],[t+w*.77,r,gold],[t+w,r-.015,bronze]]);
    }
    for(const t of [-.569,-.304,.336,.57,.718])for(let j=0;j<10;j++){
      const a=tau*j/10,tip=along(t);
      const pos=(u,d)=>{
        const s=.144*sin(a+d),c=.144*cos(a+d);
        return [tip[0]+axis[0]*u+.37*c-axis[1]*.929*s,tip[1]+axis[1]*u+cos(angle)*s,
          tip[2]+axis[2]*u+.929*c+axis[1]*.37*s];
      };
      metal.face(edge,pos(-.056,0),pos(0,.104),pos(.056,0),pos(0,-.104));
    }
    for(const [t,r] of [[-1.568,.084],[1.427,.165]]){
      barrel(glass,0x36637f,[[t,0,0x89bcbd],[t,r*.73,0x15324b],[t,r,0x10202d]]);
    }
    // Graduated altitude quadrant, index arm and bearing pivot.
    const pos=(a,r=1.121,z=-.132)=>[r*cos(a),y+r*sin(a),z];
    for(const r of [1.09,1.19])arc(metal,gold,a=>pos(a,r),-2.69,.34,98,.021);
    for(let j=0;j<=96;j++){
      const angle=-2.69+3.03*j/96;
      metal.rod(j%6?bronze:edge,pos(angle,1.099),pos(angle,j%6?1.145:1.222),j%6?.004:.009,5);
    }
    for(const a of [-2.69,-2.04,-1.19,-.53,.34])metal.rod(bronze,[0,y,-.12],pos(a),.017,8);
    paint(timber,parent,'mixed');
    paint(metal,parent,'brass',{roughness:.236,metalness:.67});
    glass.paint(parent,{},true);

    const ring=new T.Group(),ruler=batch();
    const circle=(r,a)=>[r*cos(a),r*sin(a),0];
    for(const r of [1.45,1.538])arc(ruler,gold,a=>circle(r,a),0,tau,160,.014);
    for(let j=0;j<120;j++){
      const a=j*tau/120;
      ruler.rod(j%5?bronze:edge,circle(1.45,a),circle(j%5?1.488:1.554,a),j%5?.0038:.008,4);
      if(j%10===0){
        const head=(r,da)=>circle(r,a+da);
        ruler.face(edge,head(1.438,0),head(1.374,.021),head(1.301,0),head(1.374,-.021));
      }
    }
    paint(ruler,ring,'brass',{metalness:.62,roughness:.31});
    ring.position.set(0,y,-.24);parent.add(ring);
    return phase=>ring.rotation.set(.14,-.386,.078+phase*.416);
  }

  function gallery(parent){
    const {batch}=window.galileoWorkshop;
    const stone=batch(),inlay=batch(),metal=batch(),stairs=batch();
    stone.turn(slate,0,0,0,[[-4,6.33],[-.018,6.33],[0,0]],96);
    for(const [r,h] of [[2.458,.071],[2.224,.147],[2.035,.256]]){
      stairs.turn(0x433938,0,h,0,[[-.13,r],[-.034,r,0x9b7853],[-.01,r+.018,marble],[0,r],[0,0,slate]],80);
      metal.turn(gold,0,h,0,[[.001,r-.033],[.001,r-.056]],80);
    }
    for(let i=0;i<64;i++){
      const a=tau*i/64,b=a+tau/64-.002;
      for(const [r0,r1,h] of [[2.49,3.54,.005],[3.62,5.78,.005],[1.34,1.86,.258]]){
        const tile=i%2?0x3c4951:0x61737b;
        inlay.face(tile,point(r0,a,h),point(r1,a,h),point(r1,b,h),point(r0,b,h));
      }
      if(i%4===0){
        const h=.262,r=i%8?1.521:1.838;
        metal.face(gold,point(.23,a,h),point(.661,a-.112,h),point(r,a,h),point(.65,a+.105,h));
        metal.rod(bronze,point(2.5,a,.012),point(5.7,a,.012),.005,4);
      }
    }
    for(const r of [1.012,1.86,2.55,3.59,5.79]){
      const h=r<2?.263:.015;
      metal.turn(edge,0,h,0,[[0,r],[0,r+.012]],96);
    }
    for(let i=0;i<56;i++){
      const a=tau*i/56,b=a+tau/56;
      for(const h of [.134,.776])stone.rod(marble,point(6.03,a,h),point(6.03,b,h),h>.5?.087:.163,8);
      stone.turn(0xaf9272,...point(6.03,a,0),[[0,.147],[.24,.125],[.371,.078],[.464,.094],[.61,.052],[.702,.105],[.742,.123]],10);
    }
    // A colonnade wraps around the viewer with a wider opening to the sky.
    for(const a of [-1.975,-1.151,1.151,1.975]){
      const [x,,z]=point(5.74,a,0);
      stone.turn(marble,x,0,z,[[0,.667],[.306,.637],[.363,.546],[.594,.528],[.683,.372],
        [4.79,.293],[4.85,.427],[5.03,.436],[5.16,.572],[5.42,.572]],24);
      for(let j=0;j<16;j++){
        const u=tau*j/16;
        stone.rod(0xb59473,[x+.369*cos(u),.673,z+.369*sin(u)],[x+.297*cos(u),4.826,z+.297*sin(u)],.024,6);
      }
      for(const h of [.457,.634,4.819,5.021])metal.turn(gold,x,h,z,[[0,.538],[.03,.542],[.039,.469]],24);
      stone.box(marble,x,5.47,z,1.39,.22,1.39);
    }
    const arch=(t,h=0,d=.31)=>[5.27*cos(t),5.49+2.712*sin(t)+h,-2.26+d];
    for(let j=0;j<64;j++){
      const a=PI*j/64,b=PI*(j+1)/64;
      stone.face(j%2?shadow:marble,arch(a),arch(b),arch(b,.836),arch(a,.836));
      stone.face(marble,arch(a),arch(b),arch(b,0,-.31),arch(a,0,-.31));
      metal.rod(gold,arch(a,.048),arch(b,.048),.042,6);
    }
    paint(stone,parent,'stone',{roughness:.859});
    paint(stairs,parent,'stone',{roughness:.56});
    paint(inlay,parent,'stone',{roughness:.401,metalness:.176});
    paint(metal,parent,'brass',{roughness:.442});
  }

  function lamps(parent){
    const {batch}=window.galileoWorkshop;
    const brass=batch(),light=batch(),flames=[];
    for(const [x,z,s] of [[-2.712,.79,1.01],[2.72,-.112,.94],[-4.87,-2.24,.828],[4.87,-2.24,.828]]){
      const y=1.19*s;
      brass.turn(bronze,x,0,z,[[0,.322],[.087,.305],[.119,.211],[.246,.158],[.292,.096],
        [y-.214,.054],[y-.172,.142],[y-.091,.184],[y,.247],[y+.034,.247,edge]],18);
      brass.turn(0x654331,x,y,z,[[.416,.263],[.445,.274,edge],[.617,.092],[.683,.042],[.768,0]],8);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        brass.rod(gold,[x+.219*cos(a),y,z+.219*sin(a)],[x+.245*cos(a),y+.422,z+.245*sin(a)],.015);
      }
      light.turn(0xffa43d,x,y,z,[[.03,.191],[.216,.204,0xffe99c],[.415,.217,0xffb444]],8);
      const flame=new T.PointLight(0xff992f,6,5.86,1.725);
      flame.position.set(x,y+.219,z);
      const halo=window.galileoGlow(2.06,0xff982c,.644);
      flame.add(halo);parent.add(flame);flames.push(flame);
    }
    paint(brass,parent,'brass');
    light.paint(parent,{fog:false},true);
    return t=>flames.forEach((flame,i)=>{flame.intensity=6.1+.31*sin(t*5.76+i*27)+.21*sin(t*9.13+i);});
  }

  window.createStarJourney=renderer=>{
    const scene=new T.Scene(),deck=new T.Group(),jovian=new T.Group(),city=new T.Group();
    const noise=window.galileoNoise();
    const sky=window.galileoSky(scene,true,false,noise);
    const sun=new T.DirectionalLight(0x98cdfc,2.764);
    sun.position.set(4,5,-6);
    const fill=new T.DirectionalLight(0xffcd8c,1.652);
    fill.position.set(-3,3,4);
    const candle=new T.PointLight(0xffad4f,8.56,5.8,1.679);
    candle.position.set(-1.63,1.91,1.88);
    deck.add(candle,sun,sun.target,fill,fill.target,new T.HemisphereLight(0x9ec7ff,0x71483b,.621));
    sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.31,far:18});
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);
    sun.shadow.bias=-.00034;sun.shadow.normalBias=.006;
    gallery(deck);
    const tilt=instrument(deck),light=lamps(deck);
    window.galileoWorkshop.skyline(city);city.rotation.y=-.017;city.position.y=-3.28;
    deck.add(city);
    window.finishGalileoSet(deck,noise);
    const moon=window.makePlanet('moon',2.65);
    moon.position.set(-28,0,0);
    const glow=window.galileoGlow(17.2,0x92bdff,.69);
    moon.add(glow);
    const orbit=window.galileanSystem(jovian,noise,true);
    scene.add(deck,moon,jovian);
    scene.fog=new T.FogExp2(0x3e5778,.024);
    const ground=V(),target=V(),arm=V(),destination=V(),polar=new T.Spherical();
    function pose(t,camera,view){
      const step=clamp(view.step??0,0,2),phase=clamp(view.phase??.35,0,1);
      const up=smoothstep(step,0,1),right=smoothstep(step,1,2);
      const tall=smoothstep(1.33-camera.aspect,0,.78);
      // Compensate for the short, oblique terrestrial sight line. Leaving the
      // terrace must not turn a thin crescent into a new Moon mid-flight.
      const correction=lerp(.211,.039,tall)*(1-up);
      const angle=tau*(phase*16.689+2.44)/29.53+correction;
      const zoom=view.zoom??1;
      const yaw=(view.yaw??0)*PI/180,pitch=(view.pitch??0)*PI/180;
      deck.position.set(-28-lerp(12.94,2.74,tall),-lerp(12.38,13.65,tall),51);
      ground.copy(deck.position);ground.y+=2.37;
      deck.visible=step<.92;
      moon.visible=step<1.93;
      jovian.visible=step>1.046;
      tilt(phase);light(t);
      moon.scale.setScalar(lerp(2.28-.464*tall,1,up));
      moon.userData.animate(0);
      moon.userData.sun.set(sin(angle),.135,-cos(angle)).normalize();
      glow.material.opacity=.71*(1-up);
      orbit(phase*16.689/.32);
      scene.fog.density=.023*(1-up);
      camera.fov=lerp(43+7*tall,38,up);
      const spread=camera.aspect*Math.tan(camera.fov*PI/360);
      const lunarDistance=Math.max(10.56+6.58*tall,3.22/spread);
      const orbitDistance=Math.max(16.34,(11.31-2.9*tall)/spread);
      const passage=sin(PI*right)**2;
      const distance=lerp(lunarDistance,orbitDistance,right)+passage*9.64/spread;
      target.copy(moon.position).lerp(jovian.position,right);
      arm.set(.042+right*.21,.06+right*(.391+.206*tall),1).normalize().multiplyScalar(distance);
      polar.setFromVector3(arm);polar.theta+=yaw;polar.phi-=pitch;
      polar.radius*=zoom;
      destination.copy(target).add(arm.setFromSpherical(polar));
      if(step<1){
        const radius=lerp(8.378,9.771,tall)*zoom;
        polar.set(radius,PI*.49-pitch,yaw+.019*sin(t*.106)+.062);
        arm.setFromSpherical(polar);
        target.copy(ground).lerp(moon.position,1-(1-up)**3);
        camera.position.copy(ground).add(arm).lerp(destination,up);
        const lift=3.14*sin(PI*up);
        camera.position.y+=lift;
        target.y+=lift;
        camera.position.y=Math.max(camera.position.y,deck.position.y+.952);
      }else camera.position.copy(destination);
      camera.lookAt(target);
      const shift=lerp(.123,.137-.036*right-.094*passage,up)*(1-tall);
      camera.setViewOffset(camera.aspect*1e3,1e3,-shift*camera.aspect*1e3,lerp(53,148,up)*tall,camera.aspect*1e3,1e3);
      sky(t,camera,-.796+(phase-.35)*.287+.027*sin(t*.052),1-up);
    }
    function dispose(){
      const resources=new Set([noise]);
      scene.traverse(o=>{
        if(o.geometry)resources.add(o.geometry);
        if(o.isLight&&o.dispose)resources.add(o);
        if(o.material)for(const material of [].concat(o.material)){
          if(material.map)resources.add(material.map);
          resources.add(material);
        }
      });
      for(const item of resources)item.dispose();
      scene.clear();
    }
    return {scene,pose,dispose,anchor:index=>[ground,moon.position,jovian.position][index].clone()};
  };
})();
