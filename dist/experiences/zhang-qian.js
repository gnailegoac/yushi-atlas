(() => {
  'use strict';
  const chapters = [
    {
      id:'departure', title:'出长安', date:'约公元前 138 年', place:'长安 · 西门',
      quote:'乃募能使者。',
      lines:[
        '匈奴杀了月氏王。长安收到消息，月氏人一直想报仇。',
        '汉武帝想联手月氏，从东西两面夹击匈奴。张骞应募出使。',
        '甘父和百余名随员一道向西。从陇西出塞，必经匈奴的领地。'
      ]
    },
    {
      id:'steppe', title:'十年持节', date:'出塞后十余年', place:'匈奴 · 草原营地',
      quote:'然骞持汉节不失。',
      lines:[
        '还没找到月氏，使团就被匈奴骑兵截住，押往单于的营地。',
        '这一留就是十多年。张骞在这里成了家，有了孩子，仍保存着出使的汉节。',
        '看守逐渐松懈。他抓住机会，带着随员逃出营地，继续向西。'
      ]
    },
    {
      id:'dayuan', title:'求盟未果', date:'约公元前 129 年', place:'大宛 · 费尔干纳盆地',
      quote:'殊无报胡之心。',
      lines:[
        '又走了几十天，大宛的城墙终于出现在眼前。大宛王也想同汉朝往来。',
        '大宛派出向导和译者，经康居接力护送，使团终于找到了大月氏。',
        '月氏人已在妫水一带安居。这里土地肥沃，远离战乱，也离汉地太远。他们无意再战。'
      ]
    },
    {
      id:'bactria', title:'异乡的蜀布', date:'在西域停留的一年多', place:'大夏 · 市集',
      quote:'见邛竹杖、蜀布。',
      lines:[
        '求盟迟迟没有结果。张骞来到大夏，却在市集里看见了来自汉地的货物。',
        '蜀地的布，邛山的竹杖，怎么会出现在这里？当地人说，商人从身毒买来。',
        '身毒就是古印度。张骞由此推想，从蜀地往西南，也许另有一条路通往大夏。'
      ]
    },
    {
      id:'return', title:'归汉', date:'公元前 126 年', place:'归途 · 南山一线',
      quote:'骞行时百余人，去十三岁，唯二人得还。',
      lines:[
        '使团想沿南山绕回汉地，却再次被扣了一年多。单于死后，匈奴内乱，归途才重新打开。',
        '十三年后，原使团只有张骞和甘父归汉。张骞的妻子也一起回来了。',
        '盟约没有签成。张骞向汉廷讲述亲历的城邦、物产与道路，后来一批批汉使循路西去。'
      ]
    }
  ];
  const cueLength=6, length=3*cueLength, duration=length*chapters.length;
  const shots=[
    [0,'gate'],[18,'camp'],[30,'escape','西行途中'],[36,'oasis'],
    [48,'river','大月氏 · 妫水流域'],[54,'market'],[72,'snow'],[78,'hall','长安 · 汉廷']
  ];
  function locate(seconds) {
    const time=THREE.MathUtils.clamp(seconds,0,duration-.001);
    const chapter=Math.floor(time/length);
    const index=shots.findIndex((_,i)=>!shots[i+1] || time<shots[i+1][0]);
    const [start,stage,place]=shots[index], end=shots[index+1]?.[0] ?? duration;
    return {
      chapter,stage,place:place || chapters[chapter].place, index, start,end,
      seconds:time-start, line:Math.floor(time/cueLength)%3
    };
  }

  const {sin,cos,PI}=Math;
  const {lerp,smoothstep}=THREE.MathUtils;
  const V=(...args)=>new THREE.Vector3(...args);
  // Every pose is evaluated from the playhead, so walking and camera moves survive arbitrary seeks.
  function build(renderer,id) {
    const world=createWorld(renderer,id==='river'?'oasis':id,id.length*293);
    const {scene}=world, cast=[], moving=[];
    const sets={gate:'makeHanGate',camp:'makeCamp',oasis:'makeOasis',market:'makeMarket',hall:'makeHanHall'};
    if(sets[id]){
      const set=window[sets[id]]();
      scene.add(set);
      if(set.userData.animate)moving.push(set.userData.animate);
    }
    // A fictional, anonymous member of the embassy is the point of view throughout.
    function person(role,x,z,angle,riding=false,speed=0,gesture,level=0) {
      const actor=createEnvoy({role,riding,seed:cast.length+1});
      actor.rotation.y=angle;
      scene.add(actor);
      const blob=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.ShaderMaterial({
        transparent:true,depthWrite:false,
        vertexShader:'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader:'varying vec2 p; void main(){ gl_FragColor=vec4(.085,.046,.04,.48*(1.-smoothstep(0.,1.,length(p)))); }'
      }));
      blob.rotation.x=-PI/2;
      blob.scale.set(riding?.74:.42,riding?1.48:.42,1);
      actor.add(blob);blob.position.y=.026;
      cast.push({actor,update(t){
        actor.position.set(x-sin(angle)*speed*t,level,z-cos(angle)*speed*t);
        actor.userData.animate(t,speed,gesture?.(t) || 0);
      }});
    }
    function caravan(speed,direction,z,total) {
      const a=direction>0?PI:0;
      person('hero',0,z,a,true,speed);
      for(let i=1;i<total;i++) {
        const offset=i%2?-1:1;
        const side=offset*(i%3===0?.48:1.34);
        const lag=(i%2===0?1.18:0)+Math.ceil(i/2)*3.95;
        person(id==='snow' && i===2?'wife':'escort',side,z-direction*lag,a,true,speed);
      }
    }
    const bow=(t,a)=>smoothstep(t,a,a+1.5)*(1-smoothstep(t,a+2.6,a+4.5));
    switch(id){
      case 'pass':caravan(0,-1,-3,7);break;
      case 'gate':
        caravan(2.2,1,.8,11);
        for(const side of [-1,1])for(let j=0;j<3;j++)
          person('escort',side*(4.22+j*.38),3+j*1.72,side*1.86);
        break;
      case 'camp':
        person('hero',-1.25,.42,1.22,false,0,t=>.46*bow(t,3.5));
        person('wife',-3.65,-1.95,-2.71);
        person('merchant',-4.5,.88,-1.2);
        person('escort',2.1,-4.4,2.67);
        person('escort',6,-9,1.2,true);
        break;
      case 'escape':caravan(4.4,-1,12,4);break;
      case 'oasis':caravan(2.2,-1,32,4);break;
      case 'river':
        person('hero',-.82,1,.1,false,0,t=>bow(t,0));
        person('merchant',0,-1.15,2.7,false,0,t=>.6*bow(t,2.1));
        person('merchant',1.6,-1.61,2.28);
        person('escort',.84,2.1,.54);
        person('escort',2,5.8,.9,true);
        break;
      case 'market':
        person('hero',-.94,1.03,-.42,false,0,t=>bow(t,4)+.45*bow(t,12));
        person('merchant',.35,-1.35,2.67,false,0,t=>.76*bow(t,7.5));
        person('escort',2.87,1.22,.85);
        person('merchant',-5.31,-1.93,PI);
        person('merchant',5.31,-1.93,PI);
        person('merchant',3.75,.94,-.28);
        person('wife',-3.78,1.45,.28);
        break;
      case 'snow':caravan(2.2,-1,7,3);break;
      case 'hall':
        person('escort',0,-6,PI,false,0,undefined,.552);
        person('hero',-.48,.35,0,false,0,t=>bow(t,1.7)+.6*bow(t,8));
        person('escort',.93,1.6,.09,false,0,t=>bow(t,2.16));
        for(const side of [-1,1])for(let i=0;i<5;i++)
          person('escort',side*3.33,-2.8+i*1.8,side*1.13);
        break;
    }
    const centre=V(), offset=V(), focus=V();
    // Orbit rig, in metres and degrees. No baked frames or fixed image planes.
    function pose(t,camera,view) {
      cast.forEach(member=>member.update(t));
      moving.forEach(fn=>fn(t));
      const lead=cast[id==='hall'?1:0].actor.position;
      let bearing,elevation,range,aim,shift=0,fov=40;
      const narrow=smoothstep(1.42-camera.aspect,0,.84);
      const rig=(angle,pitch,distance,y)=>{bearing=angle;elevation=pitch;range=distance;aim=y;};
      centre.copy(lead);
      switch(id){
        case 'pass':
          rig(-129+3*sin(t*.17),-6.6+sin(t*.18),7.1+.17*cos(.25*t),1.62);
          shift=.217*(1-narrow);
          break;
        case 'gate':
          if(t<6)rig(-13+t*3,1+t*.5,43-t*5.9,10.8-1.42*t);
          else if(t<12)rig(49+(t-6)*8,2+(t-6)*1.45,6.8-.3*(t-6),1.69);
          else rig(-20-(t-12)*3,10+2.27*(t-12),8.8+(t-12)*1.5,1.63);
          break;
        case 'camp':
          if(t<6)rig(-9+t*4.8,13-t,10-t*.84,1.11);
          else rig(-46+(t-6)*4.4,5+(t-6),3.28+.14*(t-6),1.32);
          centre.x-=.53;
          break;
        case 'escape':rig(-116+t*8.8,5+t*1.7,5.9+t*.58,1.55);break;
        case 'oasis':
          if(t<6)rig(14-t*2.4,6-t*.78,13.4-t*.94,2.72);
          else rig(-115+(t-6)*14.1,1.2+(t-6),5.53+.21*(t-6),1.84);
          break;
        case 'river':
          rig(70+t*6,9+t*2.7,4.45+t*.72,1.08);
          centre.set(-.1,0,0);
          break;
        case 'market':
          if(t<6)rig(-29+6.3*t,19-t*2.34,8.6-.74*t,1.16);
          else if(t<12)rig(-53+5.3*(t-6),18-1.2*(t-6),3.13+.14*(t-6),1.21);
          else rig(52-4.2*(t-12),9.2+(t-12),3.56+.53*(t-12),1.19);
          centre.set(-.44,0,-.05);
          break;
        case 'snow':rig(140-t*4.5,6+t*2.8,6.25+t*1.35,1.83);break;
        case 'hall':
          if(t<6)rig(-6+2*t,15-t,11-t*.96,1.64);
          else rig(31-5*(t-6),9+1.04*(t-6),4.8+1.1*(t-6),1.46);
          break;
      }
      if(view.follow && id!=='pass'){
        centre.copy(lead);
        const horse=['gate','escape','oasis','snow'].includes(id);
        rig((id==='gate'?180:0)+19+sin(t*.48)*4,horse?12:11,horse?4.1:2.52,horse?2.08:1.51);
        centre.x+=id==='market'?.53:-.35;
      }
      centre.y=aim;
      const focusY=centre.y;
      const a=(bearing+view.yaw)*PI/180;
      const pitch=THREE.MathUtils.clamp(elevation+view.pitch,-12,62)*PI/180;
      const radius=range*view.zoom*(1+.34*narrow);
      offset.set(sin(a)*cos(pitch),sin(pitch),cos(a)*cos(pitch)).multiplyScalar(radius);
      camera.position.copy(centre).add(offset);
      camera.position.y=Math.max(.53,camera.position.y);
      camera.lookAt(centre);
      camera.fov=fov+7*narrow;
      camera.setViewOffset(camera.aspect*1000,1000,-shift*camera.aspect*1000,
        id==='pass'?narrow*145:61, camera.aspect*1000,1000);
      focus.set(centre.x,focusY,centre.z);
      world.tick(t,camera,focus);
    }
    return {scene, pose, dispose:world.dispose};
  }
  window.atlasEpisodes=[{
    id:'zhang-qian', title:'张骞初使西域', era:'西汉', dates:'约公元前 138 — 前 126 年',
    hook:'百余人从长安出发。十三年后，原使团只有两人归来。',
    chapters, length, duration, locate, build, cover:'pass'
  }];
})();
