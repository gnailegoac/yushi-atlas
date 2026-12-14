(() => {
  'use strict';
  const {sin,cos,PI}=Math;
  const {lerp,smoothstep}=THREE.MathUtils;
  const V=(...args)=>new THREE.Vector3(...args);
  // Every pose is evaluated from the playhead, so walking and camera moves survive arbitrary seeks.
  function build(renderer,id) {
    const landscapes={river:'oasis',frontier:'pass',home:'gate',secondGate:'gate',guests:'gate',
      hexi:'escape',wusun:'pasture',envoys:'pasture',audience:'hall',crossing:'pass'};
    const world=createWorld(renderer,landscapes[id]||id,id.length*293);
    const {scene}=world, cast=[], moving=[];
    const sets={gate:'makeHanGate',camp:'makeCamp',oasis:'makeOasis',market:'makeMarket',hall:'makeHanHall',
      pass:'makeSilkPass',river:'makeRiverVillage',
      frontier:'makeFrontier',home:'makeHanGate',secondGate:'makeHanGate',guests:'makeHanGate',
      hexi:'makeHerd',wusun:'makeWusun',audience:'makeHanHall',crossing:'makeFrontier'};
    if(sets[id]){
      const set=window[sets[id]]();
      if(id!=='hexi')finishSilkRoadSet(set);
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
        person((id==='snow'||id==='home') && i===2?'wife':'escort',side,z-direction*lag,a,true,speed);
      }
    }
    const bow=(t,a)=>smoothstep(t,a,a+1.5)*(1-smoothstep(t,a+2.6,a+4.5));
    switch(id){
      case 'pass':caravan(0,-1,-3,7);break;
      case 'frontier':
        caravan(3.3,-1,26,3);
        break;
      case 'home':
        caravan(1.78,-1,20,3);
        break;
      case 'secondGate':
        caravan(1.95,1,3,13);
        for (const side of [-1,1]) for(let j=0;j<5;j++)
          person('escort',side*3.34,2-j*3.32,PI,true,1.87);
        break;
      case 'hexi':
        caravan(1.52,1,3,5);
        for(const side of [-1,1]){
          person('escort',side*1.76,-22,PI,true,1.52);
          person('escort',side*.86,-26,PI,true,1.52);
        }
        break;
      case 'wusun':
        person('hero',-.48,.93,-.34,false,0,t=>.84*bow(t,3));
        person('merchant',.4,-1.32,2.8,false,0,t=>.46*bow(t,1));
        person('merchant',-.84,-1.93,-2.72);
        person('merchant',1.48,-1.71,2.51);
        person('escort',1,1.7,.08);
        person('escort',3.9,3.6,1.36,true);
        break;
      case 'envoys':
        for (const a of [0,-.55,.55])for(let i=0;i<3;i++)
          person(i?'escort':'hero',-3.5*sin(a),7+i*3.6,a,true,2.45);
        break;
      case 'guests':
        person('hero',-.86,23,0,true,1.8);
        for(let i=0;i<11;i++)
          person(i%4===3?'escort':'merchant',i%2?-1.13:1.14,23+Math.ceil(i/2)*3.88,0,true,1.8);
        for(const side of [-1,1])for(let i=0;i<4;i++)
          person('escort',side*4.1,7+i*1.86,side*1.87);
        break;
      case 'audience':
        person('merchant',-.87,.28,-.05,false,0,t=>bow(t,.3));
        person('merchant',.89,.39,.05,false,0,t=>bow(t,.63));
        person('hero',1.86,-2.78,2.72,false,0,t=>.72*bow(t,2.4));
        for(const side of [-1,1])for(let i=0;i<3;i++)
          person('escort',side*3.33,-.84+i*1.8,side*1.13);
        break;
      case 'crossing':
        for(let i=0;i<8;i++){
          person(i?'escort':'hero',-1.12,15+i*3.8,0,true,2.18);
          person('merchant',1.12,-15-i*4.18,PI,true,2.04);
        }
        break;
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
        case 'frontier':
          if(t<7){
            // The outpost holds the left third while the riders come up
            // the road. Ease the boom before handing off to the tracking shot.
            const u=smoothstep(t,-1,8);
            centre.x=-4.4+1.4*u;
            centre.z-=8*(1-u);
            rig(-24+24*u,7.2-4.5*u,42-22*u,4.96-2.6*u);
            fov=37;
          }
          else if(t<12)rig(126-(t-7)*3.3,4.5,7.2-(t-7)*.32,1.82);
          else rig(48-(t-12)*4.8,6+(t-12)*2.1,10+2.6*(t-12),1.74);
          break;
        case 'home':
          if(t<4.8)rig(-19+t*2.1,7+t*.85,5.9+t*.72,3.35);
          else rig(-27+(t-4.8)*2.4,17+t*.88,20+1.8*(t-4.8),3.11);
          break;
        case 'secondGate':
          if(t<3.7)rig(18-t*3.45,11,31-4.39*t,6.38-t*.8);
          else rig(53+(t-3.7)*7.6,6.6+(t-3.7)*3.2,9.66+.6*(t-3.7),1.8);
          break;
        case 'hexi':
          if(t<5){centre.z-=8;rig(118+t*4,18-t*2.2,17-t*1.77,1.34);}
          else if(t<8){centre.z-=14.8;rig(65-4*(t-5),9,5.93-.52*(t-5),.84);}
          else{centre.z-=7;rig(-73-5*(t-8),12+6.4*(t-8),19+4.8*(t-8),1.8);}
          break;
        case 'wusun':
          centre.set(0,0,0);
          if(t<5)rig(21-5*t,13-t*1.66,12-1.23*t,1.58);
          else rig(83+3.8*(t-5),7+2.4*(t-5),4.6+.32*(t-5),1.18);
          break;
        case 'envoys':
          if(t<3.2)rig(-171+6*t,2+t,7.62+t,1.71);
          else rig(-24+3.82*t,18+7.65*(t-3.2),18+3.95*(t-3.2),1.35);
          break;
        case 'guests':
          if(t<5.5)rig(154+3*t,6.6+t*.8,6.24-.48*t,1.99);
          else rig(-24+2*t,7+3*(t-5.5),8.73+3.4*(t-5.5),3.2);
          centre.x=0;
          break;
        case 'audience':
          centre.set(.37,0,-.81);
          rig(-54+6.8*t,10+t*2,6.1+.85*t,1.24);
          break;
        case 'crossing':
          if(t<5.8)rig(-138-4.7*t,10-.8*t,9.82-t*.89,1.89);
          else if(t<12){
            centre.set(0,0,0);
            rig(71+3.45*(t-5.8),6+2.9*(t-5.8),6.1+.46*(t-5.8),1.48);
          }else{
            centre.set(-2,0,0);
            rig(-125+3.1*(t-12),14+2.25*(t-12),36+6*(t-12),2.88);
          }
          break;
        case 'pass':
          // Leave the sun in the gap between the title and the standard.
          // The vertical poster needs clear space underneath its rider.
          rig(-139+2*sin(t*.14)+6*narrow,-4.1+.5*sin(t*.18),7.15+.18*cos(.21*t),1.65);
          fov=36+3*narrow;
          shift=.205*(1-narrow);
          break;
        case 'gate':
          if(t<6){
            const u=smoothstep(t,-.85,6.65);
            rig(-19+24*u,2.5+2.2*u,54-42.5*u,10.65-8.67*u);
          }
          else if(t<12)rig(49+(t-6)*8,2+(t-6)*1.45,6.8-.3*(t-6),1.69);
          else rig(-20-(t-12)*3,10+2.27*(t-12),8.8+(t-12)*1.5,1.63);
          break;
        case 'camp':
          if(t<6)rig(-9+t*4.8,13-t,10-t*.84,1.11);
          else rig(-46+(t-6)*4.4,5+(t-6),3.28+.14*(t-6),1.32);
          centre.x-=.53;
          break;
        case 'escape':rig(-116+t*8.8,5+t*1.7,5.9+t*.58,1.55);break;
        case 'oasis':rig(24-t*4.3,10.6-t*1.12,19.65-t*1.51,4.15-.25*t);break;
        case 'river':
          if(t<6)rig(73+t*4.3,5.1+t*1.21,5.6+t*.63,1.21);
          else rig(134+(t-6)*2.7,12+(t-6)*3.1,7.4+(t-6)*1.45,1.29);
          centre.set(-.1,0,0);
          break;
        case 'market':
          if(t<6)rig(-32+5.79*t,13-t*1.05,11.8-.96*t,1.92-.105*t);
          else if(t<12)rig(-53+5.3*(t-6),18-1.2*(t-6),3.13+.14*(t-6),1.21);
          else rig(52-4.2*(t-12),9.2+(t-12),3.56+.53*(t-12),1.19);
          centre.set(-.44,0,-.05);
          break;
        case 'snow':rig(140-t*4.5,6+t*2.8,6.25+t*1.35,1.83);break;
        case 'hall':
          if(t<6)rig(-5+1.6*t,8-t*.4,13.1-t*1.12,2.19-.105*t);
          else rig(31-5*(t-6),9+1.04*(t-6),4.8+1.1*(t-6),1.46);
          break;
      }
      if(view.follow && id!=='pass'){
        centre.copy(lead);
        const horse=['gate','escape','oasis','snow','frontier','home','secondGate','hexi','envoys','guests','crossing'].includes(id);
        rig((horse?cast[0].actor.rotation.y*180/PI:0)+19+sin(t*.48)*4,horse?12:11,horse?4.1:2.52,horse?2.08:1.51);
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
  window.atlasEpisodes.find(film=>film.id==='zhang-qian').build=build;
})();
