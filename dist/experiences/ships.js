// River vessels for the Han river sequence. The keel runs down -Z.
// Waterline y=0, main deck y=1.65 (launch y=.85), all distances in metres.
(() => {
  'use strict';
  const { PI, sin, cos, abs } = Math;
  const T = THREE, sides = [-1,1];
  const wood = 0x723d27, edge = 0xb37a45, shadow = 0x311e22, dark = 0x452024, rope = 0xc49960;
  const timber = [0x875335,0x985e36,0x81482d,0xa1663a,0x764229];
  const move = ([x,y,z],a,b,c)=>[x+a,y+b,z+c];
  const mix = (a,b,x)=>a+(b-a)*x;

  // One geometry for the entire rigid vessel, another for cloth and spars.
  function batch(){
    const points=[], indices=[], colors=[], painted=new Map();
    function face(color,a,b,c,d){
      if(!painted.has(color))painted.set(color,new T.Color(color));
      const rgb=painted.get(color);
      const n=points.length/3;
      points.push(...a,...b,...c);
      indices.push(n,n+1,n+2);
      if(d){points.push(...d);indices.push(n,n+2,n+3);}
      for(let i=0;i<(d?4:3);i++)colors.push(rgb.r,rgb.g,rgb.b);
    }
    function box(color,x,y,z,w,h,l){
      const p=(u,v,r)=>[x+u*w*.5,y+v*h*.5,z+r*l*.5];
      for(const d of sides){
        face(color,p(d,-1,-1),p(d,-1,1),p(d,1,1),p(d,1,-1));
        face(color,p(-1,d,-1),p(1,d,-1),p(1,d,1),p(-1,d,1));
        face(color,p(-1,-1,d),p(1,-1,d),p(1,1,d),p(-1,1,d));
      }
    }
    function bar(color,a,b,radius,n=4,cap=false,tip=radius){
      const u=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
      const v=abs(u.y)>.975 ? new T.Vector3(1,0,0) : new T.Vector3(0,1,0);
      v.cross(u).normalize();
      const w=u.cross(v);
      function point(start,j,r){
        const angle=PI*(2*j+1)/n, c=cos(angle)*r, s=sin(angle)*r;
        return move(start,v.x*c+w.x*s,v.y*c+w.y*s,v.z*c+w.z*s);
      }
      let p=point(a,0,radius), q=point(b,0,tip);
      for(let j=1;j<=n;j++){
        const m=point(a,j,radius), l=point(b,j,tip);
        face(color,p,q,l,m);
        if(cap)face(color,b,q,l);
        p=m;q=l;
      }
    }
    function finish(group,lit=true){
      if(!points.length)return;
      const geo=new T.BufferGeometry();
      geo.setIndex(indices);
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.computeVertexNormals();
      const opts={side:T.DoubleSide,vertexColors:true};
      const mesh=new T.Mesh(geo,lit ?
        new T.MeshStandardMaterial({...opts,roughness:.84,flatShading:true}):new T.MeshBasicMaterial(opts));
      mesh.castShadow=mesh.receiveShadow=lit;
      group.add(mesh);
      return mesh;
    }
    return {face,box,bar,finish};
  }

  function shipPattern(side,small){
    const hull=new T.Group();
    hull.name=(small?'launch-':'vessel-')+side;
    const south=side!=='north';
    const paint=south?0xa42e22:0x215366;
    const vivid=south?0xd44125:0x347d8e;
    const darkPaint=south?0x63232a:0x102f46;
    const gold=south?0xe7ac58:0xcbb988;
    const roof=south?0x293333:0x223443;
    const k=small ? .5 : 1, deck=small ? .85 : 1.65;
    const body=batch(), light=batch(), flag=batch(), cloth=batch();
    const {face,bar,box}=body;
    const stations=[[-10,.24,1.05],[-9.45,1.16,.61],[-8.4,1.86,.22],[-7.45,2.29,.055],
      [-5.2,2.62,0],[-2,2.79,0],[2,2.81,0],[5.2,2.74,.025],[7.6,2.6,.20],[9.7,2.33,.60]];
    const plank=[0x382326,0x472825,0x58322a,0x643925,0x76432b,0x69402d,0x81452b,0x753b27];
    const shade=i=>timber[(i*7)%timber.length];
    // Raised ends above a flat crew deck. The tapered outer strakes lean outwards.
    function outside([z,w,lift],s,f,extra=0){
      const breadth=w*(.55+.45*Math.pow(f,.55));
      return [s*(k*breadth+extra),deck+k*((f-1)*2.8+lift*f),k*(z-z*(1-f)*.095)];
    }
    function trim(a,b,s,y,h,tint,extra=.012){
      const p=outside(a,s,1,extra*k),q=outside(b,s,1,extra*k);
      face(tint,move(p,0,y*k,0),move(q,0,y*k,0),move(q,0,(y+h)*k,0),move(p,0,(y+h)*k,0));
    }
    function board(u,v,tint){
      const a=outside(u,-1,1), b=outside(v,-1,1), c=outside(v,1,1), d=outside(u,1,1);
      for(const p of [a,b,c,d])p[1]=deck;
      face(tint,a,b,c,d);
    }
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1], b=stations[i];
      for(const s of sides){
        for(let j=0;j<8;j++){
          const at=(row,dy)=>outside(row,s,(j+dy)/8);
          face(plank[j],at(a,0),at(b,0),at(b,1),at(a,1));
        }
        const at=(row,t)=>outside(row,s,t,.014*k);
        for(const f of [.5,.76,.94])bar(f===.76?edge:dark,at(a,f),at(b,f),.085*k);
        // Lacquered wale with two fine brass rules.
        trim(a,b,s,-.12,.42,darkPaint);
        trim(a,b,s,.015,.195,paint,.023);
        for(const t of [-.005,.218])trim(a,b,s,t,.037,gold,.031);
        for(const t of [.28,.97]){
          if(small&&t>.3)continue;
          const top=r=>move(outside(r,s,1),0,t*k,0);
          bar(t>.3?paint:wood,top(a),top(b),.106*k);
          bar(t>.3?gold:edge,move(top(a),0,.068*k,0),move(top(b),0,.068*k,0),.031*k);
        }
        if(!small){
          bar(wood,move(outside(a,s,1),0,.62,0),move(outside(b,s,1),0,.62,0),.05);
        }
      }
      const count=Math.ceil((b[0]-a[0])/(small ? .62 : .37));
      function interpolate(t){return a.map((value,j)=>mix(value,b[j],t));}
      for(let j=0;j<count;j++){
        const p=interpolate(j/count),q=interpolate((j+1)/count);
        board(p,q,shade(i+j));
        if(!small){
          const [z,w]=p;
          face(0x5e3827,[-w,deck+.001,z],[w,deck+.001,z],[w,deck+.001,z+.013],[-w,deck+.001,z+.013]);
        }
      }
      const posts=Math.ceil((b[0]-a[0])/1.42);
      for(let j=0;j<posts;j++){
        const row=interpolate(j/posts);
        for(const s of sides){
          const p=outside(row,s,1),h=(small ? .45 : 1.14)*k;
          const offset=[p[0],deck-.48*k,p[2]];
          bar(dark,offset,move(p,0,h,0),.124*k,4,true);
          bar(gold,move(p,0,h-.105*k,0),move(p,0,h+.03*k,0),.14*k,4,true,.106*k);
          if(!small && (j+i)%2){
            const [x,y,z]=p;
            face(paint,[x,y+.33,z],[x,y+.93,z],[x,y+.72,z-.43],[x,y+.41,z-.21]);
          }
        }
      }
    }
    for(const row of [stations[0],stations.at(-1)]){
      for(let j=0;j<8;j++){
        const p=(s,f)=>outside(row,s,(j+f)/8);
        face(plank[j],p(-1,0),p(1,0),p(1,1),p(-1,1));
      }
      const [z,w,lift]=row;
      box(wood,0,deck+lift*k*.45,z*k,2*w*k,lift*k,.13*k);
      box(paint,0,deck+lift*k,z*k,2*w*k,.48*k,.16*k);
      box(gold,0,deck+(lift+.235)*k,z*k,2*w*k,.062*k,.175*k);
      if(!small){
        const y=deck+lift;
        box(wood,0,y+.62,z,w*2,.085,.095);
        box(paint,0,y+.97,z,w*2,.14,.14);
        box(gold,0,y+1.04,z,w*2,.04,.132);
        if(z>0)for(const x of [-w,-w/2,0,w/2,w]){
          box(dark,x,y+.54,z,.18,1.15,.18);
          box(gold,x,y+1.14,z,.205,.075,.205);
        }
      }
    }
    // Geometric eye ornament painted on each cheek of the prow.
    for(const s of sides){
      const p=(x,y,d)=>[(1.51+x*.56+d)*k*s,deck+(.524-x*.312+y)*k,(-8.925+x*.84-d*.667)*k];
      face(gold,p(-.52,0,.032),p(-.06,.225,.032),p(.51,.006,.032),p(.045,-.162,.032));
      face(shadow,p(-.29,0,.04),p(-.04,.163,.04),p(.32,.01,.04),p(.04,-.119,.04));
      face(0xffde8b,p(-.09,0,.05),p(0,.09,.05),p(.106,.011,.05),p(.012,-.066,.05));
      if(!small){
        for(let i=0;i<2;i++){
          const x=s*(1.65-.46*i);
          bar(wood,[x,deck,-8.18],[x,deck+.64,-8.18],.125,7,true);
          for(let j=0;j<3;j++)bar(rope,[x,deck+.19+.07*j,-8.18],[x,deck+.24+.07*j,-8.18],.156,7);
        }
      }
    }
    function banner(x,y,z,length,height){
      bar(dark,[x,deck,z],[x,y+.09,z],.062*k,6,true);
      bar(gold,[x,y+.06,z],[x,y+.31*k,z],.105*k,6,true,.025*k);
      const p=(u,t)=>[x+u*length*.81,y-height*(t+.22*u*u),z+u*length*.56];
      for(let j=0;j<9;j++){
        const u=j/9,v=(j+1)/9;
        for(const [start,end,tint] of [[0,.09,gold],[.09,.46,vivid],[.46,.9,paint],[.9,1,gold]]){
          const endPoint=t=>p(v*(j===8 && t>.2 && t<.8 ? .74 : 1),t);
          flag.face(tint,p(u,start),endPoint(start),endPoint(end),p(u,end));
        }
      }
    }
    const banners=[];
    function pennant(x,y,z,l,h){banners.push([x,y,z,l,h]);}
    if(small){
      for(const z of [-1.90,-.33,1.06])box(edge,0,deck+.032,z,2.6,.065,.18);
      for(const side of sides)bar(wood,[side*1.15,deck,4.85],[side*1.15,1.53,4.85],.06,5,true);
      pennant(0,3.46,3.1,1.67,.68);
    }else{
      // A wooden gallery and shuttered openings under swept eaves.
      const mid=5.8;
      box(dark,0,3.13,mid,3.54,2.96,4.39);
      box(darkPaint,0,2.10,mid,3.62,.72,4.47);
      box(paint,0,2.56,mid,3.86,.21,4.56);
      box(edge,0,2.7,mid,3.88,.06,4.62);
      for(const s of sides){
        box(0xcb9258,s*1.79,3.39,mid,.04,1.13,4.18);
        box(0xd49755,0,3.39,mid+s*2.215,3.36,1.13,.04);
        for(let i=-9;i<=9;i++){
          box(wood,s*1.84,3.39,mid+i*.226,.09,1.18,.057);
          box(wood,i*.182,3.39,mid+s*2.26,.054,1.18,.09);
        }
        for(const y of [2.84,3.13,3.77,3.97]){
          box(wood,s*1.84,y,mid,.12,.075,4.23);
          box(wood,0,y,mid+s*2.26,3.43,.075,.12);
        }
        for(const x of [-1.79,0,1.79]){
          box(paint,x,3.12,mid+s*2.21,.2,2.98,.22);
          box(gold,x,4.17,mid+s*2.21,.265,.13,.31);
          box(paint,x,4.34,mid+s*2.21,.39,.21,.44);
        }
        for(const z of [mid-.75,mid+.75])box(paint,s*1.79,3.12,z,.23,2.98,.2);
        for(const u of sides){
          const x=s*2.06,z=mid+u*2.45;
          bar(edge,[x,3.94,z],[x,4.67,z],.022);
          for(const y of [3.51,3.96])bar(gold,[x,y,z],[x,y+.075,z],.167,8,true);
          light.bar(0xffae56,[x,3.58,z],[x,3.96,z],.183,8);
        }
      }
      box(dark,0,4.33,mid,4.0,.29,4.96);
      box(gold,0,4.47,mid,4.31,.073,5.02);
      box(wood,0,4.56,mid,4.49,.1,5.25);
      const tile=(s,u,v)=>[s*2.57*u,4.53+1.44*(1-u)*(1-u)+.43*u*Math.pow(abs(v),4),mid+v*(2.1+.85*u)];
      for(const s of sides){
        for(let j=0;j<4;j++){
          const a=j/4,b=(j+1)/4;
          for(let i=-14;i<14;i++){
            const p=i/14,q=(i+1)/14;
            face(i%2?roof:0x354844,tile(s,a,p),tile(s,b,p),tile(s,b,q),tile(s,a,q));
            if(j===3){
              bar(south?0xbb7840:0x9c916e,tile(s,b,p),tile(s,b,q),.061);
              bar(darkPaint,move(tile(s,b,p),0,-.12,0),move(tile(s,b,q),0,-.12,0),.109);
            }
          }
          for(const v of sides){
            const d=tile(s,a,v),e=tile(s,b,v);
            bar(roof,d,e,.12);bar(gold,move(d,0,.084,0),move(e,0,.084,0),.04);
            face(darkPaint,d,e,[e[0],4.46,e[2]],[d[0],4.46,d[2]]);
          }
        }
        bar(gold,[0,5.98,mid+s*1.83],[0,6.25,mid+s*2.46],.096,5,true,.044);
      }
      bar(roof,[0,6.06,mid-2.15],[0,6.06,mid+2.15],.137,8,true);
      bar(wood,[0,deck,.65],[0,13.68,.65],.24,9,true,.105);
      for(const y of [1.86,2.33,3.14,4.33,8.63,12.02,13.55]){
        const r=.259-(y-1.86)*.011;
        bar(gold,[0,y,.65],[0,y+.12,.65],r,9,true);
      }
      for(const s of sides){
        for(const [x,z] of [[2.62,-5.2],[2.81,2]]){
          for(const offset of [0,.62]){
            const start=[s*x,2.32,z+offset];
            bar(dark,[s*x,1.87,z+offset],[s*x,2.51,z+offset],.081);
            bar(rope,[s*x,2.24,z+offset],[s*x,2.43,z+offset],.084,6);
            bar(rope,start,[0,offset?10.5:11.81,.65],offset ? .017 : .024);
          }
        }
        pennant(s*2.07,7.2,8.27,2.22,1.02);
      }
      pennant(0,13.64,.65,3.04,.68);
      // The convex sail and bamboo battens are tessellated together so their
      // shared wind deformation does not separate them as the camera moves.
      function sail(u,v){
        const left=-3.82+1.75*v, right=4.57-.45*v;
        const x=mix(left,right,u);
        const y=3.82+v*(6.54+2.29*u)+u*.12;
        const z=.42+x*.222-.49*sin(PI*u)*sin(PI*v)-.078*sin(v*8*PI);
        return [x,y,z];
      }
      for(let j=0;j<8;j++){
        const a=j/8,b=(j+1)/8;
        for(let i=0;i<12;i++){
          const u=i/12,v=(i+1)/12;
          for(const half of [0,1]){
            const lo=(2*j+half)/16,hi=lo+.0625;
            const tint=i===0 || i===11 || (j===7 && half===1) || (!j&&!half) ?
              paint:[0xe3bb85,0xeac68e,0xf3cf97,0xdcb57c][(i+3*j)%4];
            const a=sail(u,lo), b=sail(v,lo), c=sail(v,hi), d=sail(u,hi);
            const x=i-5.5, y=2*j+half-7.5;
            const radius=abs(x)+abs(y);
            // Follow diagonal seams for a woven lozenge. Its colours distinguish
            // the two fleets at a distance even when their pennants are edge-on.
            const pattern=[vivid,paint,tint,paint,darkPaint,tint];
            const inside=pattern[radius-1]??tint, outside=pattern[radius]??tint;
            if(x*y>0){
              cloth.face(x>0?inside:outside,a,b,d);
              cloth.face(x>0?outside:inside,b,c,d);
            }else{
              cloth.face(x<0?inside:outside,a,b,c);
              cloth.face(x<0?outside:inside,a,c,d);
            }
          }
          if(!i || i===11)cloth.bar(darkPaint,sail(i===0?u:v,a),sail(i===0?u:v,b),.049);
          for(const h of j===7?[a,b]:[a]){
            cloth.bar(j===0||h===1?wood:0x855127,sail(u,h),sail(v,h),.057);
          }
        }
      }
    }
    for(const params of banners)banner(...params);
    body.finish(hull);
    light.finish(hull,false);
    const sailMesh=cloth.finish(hull);
    const flagMesh=flag.finish(hull);
    const flagRest=flagMesh.geometry.attributes.position.array;
    const weights=[];
    for(let i=0;i<flagRest.length;i+=3){
      const z=flagRest[i+2];
      const anchor=small?banners[0]:(z<4?banners[2]:banners[0]);
      weights.push(Math.max(0,(z-anchor[2])/.56));
    }
    return {hull,sailMesh,flagMesh,flagRest,weights};
  }

  // A fleet shares each rigid hull and its lit cabin. Give every ship a
  // separate geometry for animated parts so nearby sails never move in lockstep.
  const patterns=new Map();
  window.makeRiverShip = function makeRiverShip({side='south',small=false,seed=0}={}){
    const key=(side==='north'?1:0)+(small?2:0);
    if(!patterns.has(key))patterns.set(key,shipPattern(side,small));
    const {hull:source,sailMesh,flagMesh,flagRest,weights}=patterns.get(key);
    const hull=source.clone(false);
    let panel,flags;
    for(const part of source.children){
      const instance=part.clone(false);
      if(part===sailMesh || part===flagMesh){
        instance.geometry=part.geometry.clone();
        const position=instance.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
        if(part===sailMesh)panel=position;
        else flags=position;
      }
      hull.add(instance);
    }
    const panelRest=sailMesh?.geometry.attributes.position.array;
    const phase=seed*2.071;
    hull.userData.animate=t=>{
      const q=t*2.8+phase;
      // Inverse yaw keeps the wind blowing downriver even on opposing headings.
      const yaw=hull.rotation.y, c=cos(yaw), s=sin(yaw);
      const wx=.81*c-.56*s, wz=.56*c+.81*s;
      for(let i=0;i<weights.length;i++){
        const d=weights[i],f=.19*sin(q*1.58-4.5*d+flagRest[i*3+1]);
        flags.array[i*3]=flagRest[i*3]+d*(wx-.81-wz*f);
        flags.array[i*3+1]=flagRest[i*3+1]+.04*d*sin(q-2.5*d);
        flags.array[i*3+2]=flagRest[i*3+2]+d*(wz-.56+wx*f);
      }
      flags.needsUpdate=true;
      if(panel){
        const swell=.024*sin(q*.52);
        for(let i=0;i<panel.array.length;i+=3){
          const x=panelRest[i],y=panelRest[i+1];
          panel.array[i+2]=panelRest[i+2]+x*(swell+.013*sin(y*1.33-q));
        }
        panel.needsUpdate=true;
      }
    };
    hull.userData.animate(0);
    return hull;
  };
})();
