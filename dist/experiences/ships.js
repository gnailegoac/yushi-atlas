// River vessels for the Han river sequence. The keel runs down -Z.
// Waterline y=0, main deck y=1.65 (launch y=.85), all distances in metres.
(() => {
  'use strict';
  const { PI, sin, cos, abs } = Math;
  const T = THREE, sides = [-1,1];
  const wood = 0x714531, edge = 0xaf804a, shadow = 0x291b1b, dark = 0x3b2622, rope = 0xac885c;
  const timber = [0x94694b,0x956742,0x825439,0x936945,0x745037];
  const move = ([x,y,z],a,b,c)=>[x+a,y+b,z+c];
  const mix = (a,b,x)=>a+(b-a)*x;

  // Object-space grain remains anchored as the ship heels. The square tile
  // is filtered with mipmaps so closely spaced fibres fade at a distance.
  function fibres(){
    let seed=2391;
    const n=128,data=new Uint8Array(n*n*4);
    for(let i=0;i<data.length;i++)data[i]=(seed=(Math.imul(1664525,seed)+1013904223)>>>0)>>>24;
    const texture=new T.DataTexture(data,n,n,T.RGBAFormat);
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.magFilter=T.LinearFilter;
    texture.minFilter=T.LinearMipmapLinearFilter;
    texture.generateMipmaps=texture.needsUpdate=true;
    return texture;
  }
  const grain=fibres();
  const strakes=`
    vec3 a=localSurface;
    vec3 axis=abs(normalize(cross(dFdx(a),dFdy(a))));
    vec2 p=vec2(a.z+a.x*axis.z,a.y+a.x*axis.y);
    vec4 knots=texture2D(map,p*vec2(.013,.049));
    p.y+=(knots.r-.5)*.025+sin(p.x*3.)*.008;
    vec4 warp=texture2D(map,p*vec2(.044,.48));
    float pores=texture2D(map,p*vec2(.13,1.17)).g;
    float weather=.95+.46*(knots.b-.5)+.48*(warp.r-.5)+.34*(pores-.5);
    weather*=1.-.32*smoothstep(.59,.87,warp.g);
    float damp=1.-smoothstep(.09,.79,a.y+.15*(knots.a-.5));
    float eave=(1.-smoothstep(1.74,2.95,abs(a.x)))*(1.-smoothstep(2.1,2.83,abs(a.z-5.8)));
    float shelter=1.-.44*eave*(1.-smoothstep(1.65,2.14,a.y));
    float chine=.58+.42*smoothstep(.0,.31,2.81-abs(a.x));
    diffuseColor.rgb*=weather*shelter*(1.-.54*damp)*mix(1.,chine,axis.y);
    diffuseColor.rgb+=vec3(.046,.031,.017)*smoothstep(.68,.88,knots.g);
  `;
  const canvas=`
    vec3 a=localSurface;
    float v=clamp((a.y-3.9)/7.8,0.,1.);
    float u=(a.x+3.82-1.75*v)/(8.39-2.2*v);
    vec2 q=vec2(a.x-.76,a.y-7.63-.12*a.x);
    float r=length(q);
    float angle=atan(q.y,q.x);
    vec4 stain=texture2D(map,vec2(u,v)*.077);
    vec4 weave=texture2D(map,vec2(u,v)*vec2(.63,1.42)+.004*stain.rg);
    float grain=.95+.29*(stain.r-.5)+.38*(weave.b-.5);
    float seam=fract(v*13.+.058*stain.r);
    grain*=.83+.17*smoothstep(.01,.07,seam);
    if(vColor.g>.19&&vColor.r>.38){
      // Painted cloud discs and the narrow stepped hem share the cloth's
      // deformation. The ribs and perimeter cords stay unpainted.
      float a1=angle+1.38*r;
      float cloud=sin(a1*3.)+.39*sin(a1*6.+.65)+.16*sin(a1*9.-.2);
      float aa=max(.027,fwidth(r));
      float ring=1.-smoothstep(.024,.024+aa,abs(r-2.01));
      ring+=1.-smoothstep(.056,.056+aa,abs(r-1.84));
      float stamp=1.-smoothstep(1.63-aa,1.63+aa,r);
      float coil=smoothstep(-.03,.07,cloud+.37)*smoothstep(.33,.53,r)*(1.-smoothstep(1.28,1.48,r));
      float heart=1.-smoothstep(.28,.28+aa,r);
      float border=1.-smoothstep(.004,.009,abs(abs(u-.5)-.392));
      float paint=clamp(border+ring+stamp*(1.-.91*coil-.87*heart),0.,1.);
      vec3 pigment=CREST_COLOR;
      diffuseColor.rgb=mix(diffuseColor.rgb,pigment,paint*(.91+.12*weave.r));
      diffuseColor.rgb*=1.01+.087*sin((a.x+a.y*.14)*13.+stain.g*.9);
    }
    diffuseColor.rgb*=grain;
  `;
  function finishSurface(mesh,cloth,south){
    const mat=mesh.material;
    if(cloth)mesh.geometry.setAttribute('weaveLocation',mesh.geometry.attributes.position.clone());
    mat.map=grain;
    mat.customProgramCacheKey=()=>cloth?(south?'redCloud':'blueCloud'):'riverWood';
    mat.onBeforeCompile=shader=>{
      const varying='varying vec3 localSurface;\n';
      shader.vertexShader=(cloth?'attribute vec3 weaveLocation;\n':'')+varying+
        shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n localSurface='+(cloth?'weaveLocation':'position')+';');
      const tint=south?'vec3(.49,.043,.009)':'vec3(.004,.068,.087)';
      const effect=cloth?canvas.replace('CREST_COLOR',tint):strakes;
      shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>','')
        .replace('#include <color_fragment>','#include <color_fragment>\n'+effect);
      if(cloth)shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        #if NUM_DIR_LIGHTS > 0
          float back=max(.0,-dot(normal,directionalLights[0].direction));
          totalEmissiveRadiance+=diffuseColor.rgb*directionalLights[0].color*(.033+.089*back);
        #endif
      `);
      else shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n roughnessFactor=mix(.28,.81,1.-damp);');
    };
  }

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

  function shipPattern(side,small,far){
    const hull=new T.Group();
    hull.name=(small?'launch-':'vessel-')+side;
    const south=side!=='north';
    const paint=south?0x913121:0x244752;
    const vivid=south?0xbe3d24:0x3f6d74;
    const darkPaint=south?0x571f19:0x122933;
    const gold=south?0xe7ac58:0xcbb988;
    const roof=south?0x293333:0x223443;
    const k=small ? .5 : 1, deck=small ? .85 : 1.65;
    const body=batch(), light=batch(), flag=batch(), cloth=batch();
    const {face,bar,box}=body;
    const stations=[[-10,.24,1.05],[-9.45,1.16,.61],[-8.4,1.86,.22],[-7.45,2.29,.055],
      [-5.2,2.62,0],[-2,2.79,0],[2,2.81,0],[5.2,2.74,.025],[7.6,2.6,.20],[9.7,2.33,.60]];
    const plank=[0x392c26,0x423129,0x533a2b,0x64422c,0x6e4d38,0x62422f,0x79523c,0x74452b];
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
        for(let n=4;n<8;n++){
          const y=n/8;
          face(0x2e201e,at(a,y),at(b,y),at(b,y+.006),at(a,y+.006));
        }
        for(const f of far?[.76]:[.5,.76,.94])bar(f===.76?edge:dark,at(a,f),at(b,f),.085*k);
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
      const count=far?1:Math.ceil((b[0]-a[0])/(small ? .62 : .37));
      function interpolate(t){return a.map((value,j)=>mix(value,b[j],t));}
      for(let j=0;j<count;j++){
        const p=interpolate(j/count),q=interpolate((j+1)/count);
        board(p,q,shade(i+j));
        if(!small){
          const [z,w]=p;
          face(0x5e3827,[-w,deck+.001,z],[w,deck+.001,z],[w,deck+.001,z+.013],[-w,deck+.001,z+.013]);
        }
      }
      const posts=far?1:Math.ceil((b[0]-a[0])/1.42);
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
          if(!small&&!far){
            for(const f of [.59,.853]){
              const pin=outside(row,s,f,.034);
              bar(0x302320,pin,move(pin,s*.012,0,0),.051,5,true);
            }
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
      if(!small&&!far){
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
        for(let i=-9;i<=9;i+=far?3:1){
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
          const tiles=far?5:14;
          for(let i=-tiles;i<tiles;i++){
            const p=i/tiles,q=(i+1)/tiles;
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
        // Slack lines interval-sampled along a hanging catenary.
        for(const [x,y,z] of [[1.61,2.12,-8.11],[2.03,3.74,8.28]]){
          let last=[s*x,y,z];
          for(let i=1;i<=12;i++){
            const t=i/12;
            const next=[s*x*(1-t),mix(y,13.1,t)-.66*sin(PI*t),mix(z,.65,t)];
            bar(rope,last,next,.025);last=next;
          }
        }
        if(!far)for(let j=0;j<3;j++){
          const r=.39-.062*j;
          let last;
          for(let i=0;i<=16;i++){
            const a=i*PI/8,p=[s*1.6+cos(a)*r,deck+.038,sin(a)*r-6.7];
            if(last)bar(rope,last,p,.042,5);
            last=p;
          }
        }
        if(!far)for(let i=0;i<3;i++){
          const x=s*(1.61-i*.52),z=2.07+.07*i;
          box(shade(2+i),x,deck+.26,z,.46,.51,.83);
          for(const band of [-.25,.25])box(0x44312b,x,deck+.26,z+band,.47,.54,.051);
        }
      }
      pennant(0,13.64,.65,3.04,.68);
      // The convex sail and bamboo battens are tessellated together so their
      // shared wind deformation does not separate them as the camera moves.
      function sail(u,v){
        const left=-3.82+1.75*v, right=4.57-.45*v;
        const x=mix(left,right,u);
        const y=3.82+v*(6.54+2.29*u)+u*.12;
        const z=.42+x*.222-.82*sin(PI*u)*sin(PI*v)-.143*Math.abs(sin(v*8*PI));
        return [x,y,z];
      }
      for(let j=0;j<8;j++){
        const a=j/8,b=(j+1)/8;
        for(let i=0;i<12;i++){
          const u=i/12,v=(i+1)/12;
          for(const half of [0,1]){
            const lo=(2*j+half)/16,hi=lo+.0625;
            const tint=i===0 || i===11 || (j===7 && half===1) || (!j&&!half) ?
              paint:[0xe0c396,0xe6c89e,0xe4c899,0xdabc93][(i+3*j)%4];
            const a=sail(u,lo), b=sail(v,lo), c=sail(v,hi), d=sail(u,hi);
            cloth.face(tint,a,b,c,d);
          }
          if(!i || i===11)cloth.bar(darkPaint,sail(i===0?u:v,a),sail(i===0?u:v,b),.049);
          if(!far||i%3===0)for(const h of j===7?[a,b]:[a]){
            cloth.bar(j===0||h===1?wood:0x855127,sail(u,h),sail(far?u+.25:v,h),.057);
          }
        }
      }
    }
    for(const params of banners)banner(...params);
    finishSurface(body.finish(hull),false,south);
    light.finish(hull,false);
    const sailMesh=cloth.finish(hull);
    if(sailMesh)finishSurface(sailMesh,true,south);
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
  function lights(){
    const points=[];
    for(const x of [-2.06,2.06])for(const z of [3.35,8.25])points.push(x,3.78,z);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
    const material=new T.ShaderMaterial({
      depthWrite:false,transparent:true,blending:T.AdditiveBlending,
      vertexShader:`
        void main(){
          vec4 eye=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*eye;
          gl_PointSize=clamp(1620./max(1.,-eye.z),5.,260.);
        }`,
      fragmentShader:`
        void main(){
          vec2 q=gl_PointCoord-.5;
          float r=dot(q,q);
          float alpha=.36*max(0.,exp(-18.*r)-.012)+.51*exp(-135.*r);
          gl_FragColor=vec4(1.,.25,.029,alpha);
          #include <colorspace_fragment>
        }`
    });
    return new T.Points(geometry,material);
  }
  window.makeRiverShip = function makeRiverShip({side='south',small=false,seed=0,far=false}={}){
    const key=(side==='north'?1:0)+(small?2:0)+(far?4:0);
    if(!patterns.has(key))patterns.set(key,shipPattern(side,small,far));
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
    if(!small)hull.add(lights());
    const clothHeight=seed===1?1:.70+.30*(.5+.5*sin(seed*3.61));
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
          panel.array[i+1]=12.83-(12.83-y)*clothHeight;
          panel.array[i+2]=panelRest[i+2]+x*(swell+.023*sin(y*1.33-q))-.076*sin(y*2.27-q*.71);
        }
        panel.needsUpdate=true;
      }
    };
    hull.userData.animate(0);
    return hull;
  };

  // Smaller craft occupy the atmospheric distance in one shared draw.
  // Their staggered decks and independently scaled sails break up the
  // regimented foreground silhouettes without additional cloth simulations.
  window.makeHorizonSails=function makeHorizonSails(side,count){
    const group=new T.Group(),distant=batch();
    const {face,bar}=distant;
    let state=83241;
    const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const warm=side==='south';
    for(let i=0;i<count;i++){
      const row=Math.floor(i/6),slot=i%6;
      const x=-62+slot*23+random()*9;
      const z=-81-row*26+random()*7;
      const k=.56+.53*random(),yaw=.21+random()*.86;
      const p=(u,v,w)=>[x+k*(u*cos(yaw)+w*sin(yaw)),k*v,z+k*(w*cos(yaw)-u*sin(yaw))];
      for(const s of sides){
        face(0x4c3229,p(s*2.6,-.3,-7),p(s*.35,2.4,-10),p(s*2.8,1.78,-6));
        face(0x513326,p(s*2.6,-.3,-7),p(s*2.8,1.78,-6),p(s*2.51,2.14,9),p(s*1.9,-.3,8));
        face(0x692f19,p(s*1.93,1.83,4),p(s*1.93,4,4),p(s*1.93,4,8),p(s*1.93,1.83,8));
        face(0x28333c,p(s*2.53,4,3),p(0,5.32,3),p(0,5.32,8.9),p(s*2.53,4,8.9));
      }
      face(0x352722,p(-2.45,2,9),p(2.45,2,9),p(1.92,-.4,8),p(-1.92,-.4,8));
      bar(0x392218,p(0,1,.58),p(0,13.7,.58),.14);
      const color=warm?0x96391a:0x184960;
      const up=2.9+random()*3.7,linen=[0xd2b27b,0x9f825f,0xeee0bb,0xc2a578][i%4];
      const edge=(s,f)=>p(s*(4.45-f)+.72,f*(11.47+s*1.03-up)+up,s*.94);
      for(let j=0;j<6;j++){
        const a=j/6,b=(j+1)/6;
        face(j===0||j===5?color:linen,edge(-1,a),edge(1,a),edge(1,b),edge(-1,b));
        bar(0x895b37,edge(-1,a),edge(1,a),.071);
      }
      face(color,p(0,13.55,.58),p(0,12.85,.58),p(4,12.77,2.4));
    }
    const hull=distant.finish(group);
    hull.castShadow=hull.receiveShadow=false;
    return group;
  };
})();
