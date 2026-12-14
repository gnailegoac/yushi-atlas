// Stylized Western Han architecture. Local axes: +Z faces the visitor, +Y is up.
(() => {
  'use strict';

  const { abs, cos, sin, PI } = Math;
  const ink = 0x231920, wood = 0x472226, cinnabar = 0x9c3221, lacquer = 0x6c2020;
  const brass = 0xbb8039, gold = 0xeab465, jade = 0x2e5252, slate = 0x30414b;
  const sides = [-1, 1];
  const plus = (p, dx, dy, dz) => [p[0] + dx, p[1] + dy, p[2] + dz];

  // Three spatial scales in one repeatable tile. The CPU copy survives a
  // chapter change, the GPU copy belongs to one set, even in the offline film.
  let grain;
  function surfaceTile() {
    const n=256;
    if (!grain) {
      let seed=303391;
      const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
      const field=Float32Array.from({length:n*n},random);
      grain=new Uint8Array(n*n*4);
      function sample(x,y,period) {
        const u=x/period, v=y/period, ix=Math.floor(u), iy=Math.floor(v);
        const mask=n/period-1;
        const at=(i,j)=>field[(j&mask)*n+(i&mask)];
        let a=u-ix, b=v-iy;
        a=a*a*(3-2*a); b=b*b*(3-2*b);
        return (1-b)*((1-a)*at(ix,iy)+a*at(ix+1,iy))+b*((1-a)*at(ix,iy+1)+a*at(ix+1,iy+1));
      }
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const i=y*n+x;
        grain[4*i]=255*(sample(x,y,64)*.45+sample(x,y,32)*.26+sample(x,y,16)*.18+sample(x,y,8)*.11);
        grain[4*i+1]=255*(sample(x,y,4)*.44+sample(x,y,2)*.28+field[i]*.28);
        grain[4*i+2]=255*field[i];
        grain[4*i+3]=255;
      }
    }
    const texture=new THREE.DataTexture(grain,n,n);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.generateMipmaps=true;
    texture.minFilter=THREE.LinearMipmapLinearFilter;
    texture.magFilter=THREE.LinearFilter;
    texture.needsUpdate=true;
    return texture;
  }

  // The workshops batch thousands of coloured faces. Project in the local
  // plane of each face so rammed earth, lacquer, wool and silk retain their
  // scale and relief as the viewer moves, without one draw call per object.
  window.finishSilkRoadSet=function(set) {
    const surfaces=new Set();
    set.traverse(m=>{
      if(m.isMesh && m.material.isMeshStandardMaterial && m.material.vertexColors)surfaces.add(m.material);
    });
    if (!surfaces.size)return set;
    const tile=surfaceTile();
    let left=surfaces.size;
    for (const material of surfaces){
      material.addEventListener('dispose',()=>{if(!--left)tile.dispose();});
      material.onBeforeCompile=shader=>{
        shader.uniforms.wearTile={value:tile};
        shader.vertexShader='varying vec3 objectPoint; varying vec2 fiberPlane;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          objectPoint=position;
          vec3 axis=abs(normal);
          fiberPlane=axis.y>max(axis.x,axis.z)?position.xz:(axis.z>axis.x?position.xy:position.zy);
        `);
        shader.fragmentShader='uniform sampler2D wearTile; varying vec3 objectPoint; varying vec2 fiberPlane;\n'+shader.fragmentShader
          .replace('#include <color_fragment>',`
            #include <color_fragment>
            vec3 pigment=diffuseColor.rgb;
            float saturation=max(pigment.r,max(pigment.g,pigment.b))-min(pigment.r,min(pigment.g,pigment.b));
            float cloth=max(smoothstep(.14,.32,pigment.r-pigment.g*2.9),smoothstep(.015,.14,pigment.b-pigment.r));
            float felt=smoothstep(.28,.64,pigment.g);
            float loam=(1.-max(cloth,felt))*smoothstep(.11,.42,pigment.r);
            float timber=(1.-cloth)*(1.-smoothstep(.06,.26,pigment.r));
            vec3 grain=texture2D(wearTile,fiberPlane*.245).rgb-.5;
            vec3 flecks=texture2D(wearTile,fiberPlane*1.37+grain.r*.037).rgb-.5;
            vec2 along=fiberPlane*vec2(2.8,.18)+.18*grain.r;
            float veins=texture2D(wearTile,along).g-.5;
            float wash=texture2D(wearTile,fiberPlane*.049).r-.5;
            float weather=wash*.76+grain.r*.31+grain.g*.45+flecks.r*.35+flecks.g*.34;
            float coarse=smoothstep(.12,.35,-grain.y-.4*flecks.x);
            float chips=smoothstep(.15,.42,grain.g+flecks.b*.35);
            vec2 weave=cos(320.*fiberPlane+3.*grain.r)*(1.-smoothstep(vec2(.002),vec2(.014),fwidth(fiberPlane)));
            float spun=.09*(weave.x+weave.y)+.38*flecks.b+.17*grain.g;
            float seam=sin(23.*objectPoint.y+1.7*grain.r+.27*flecks.r);
            float strata=smoothstep(.66,1.,seam)*(1.-smoothstep(.024,.16,fwidth(objectPoint.y)));
            float wear=weather*(.21+.73*loam+.24*felt)+timber*(.51*veins+.28*flecks.r);
            wear+=loam*(.17*chips-.28*coarse-.09*strata)+max(cloth,felt)*spun;
            float stain=smoothstep(.08,.95,objectPoint.y+.36*grain.r);
            diffuseColor.rgb*=max(.4,1.+wear)*mix(.6,1.,stain);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.215,.118),(.04+.055*coarse)*(1.-stain)+.045*loam);
            diffuseColor.rgb*=1.-.07*saturation;
          `)
          .replace('#include <roughnessmap_fragment>',`
            #include <roughnessmap_fragment>
            roughnessFactor=clamp(roughnessFactor-.34*timber+.19*grain.g-.11*cloth,.4,1.);
          `)
          .replace('#include <normal_fragment_maps>',`
            #include <normal_fragment_maps>
            float bump=grain.g+.52*flecks.g;
            normal=normalize(normal+vec3(dFdx(bump),dFdy(bump),0.)*(.11+.54*loam+.23*felt));
          `);
      };
    }
    return set;
  };

  // Batch all opaque surfaces directly. Even the tilework and lattice cast
  // shadows in a single draw call. Colors are stored in linear light.
  function workshop() {
    const points = [], colors = [], palette = new Map();
    let seed = 922;
    function random() {
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      return (seed >>> 0) / 4294967296;
    }

    function face(tint, a, b, c, d) {
      if (!palette.has(tint)) palette.set(tint, new THREE.Color(tint));
      const {r, g, b: blue} = palette.get(tint);
      points.push(...a, ...b, ...c);
      if (d) points.push(...a, ...c, ...d);
      for (let i = d ? 6 : 3; i > 0; i--) colors.push(r, g, blue);
    }

    // A block with optional battered sides, measured from its bottom face.
    function block(tint, x, y, z, w, h, depth, top = w, topDepth = depth) {
      const corners = (w, d, y) => [[x-w/2, y, z-d/2], [x+w/2, y, z-d/2],
        [x+w/2, y, z+d/2], [x-w/2, y, z+d/2]];
      const a = corners(w, depth, y), b = corners(top, topDepth, y+h);
      face(tint, ...a);
      for (let i = 0; i < 4; i++) face(tint, a[i], b[i], b[(i+1)%4], a[(i+1)%4]);
      face(tint, ...b.reverse());
    }

    // Low-sided round posts or caps. A zero top radius yields a pointed finial.
    function post(tint, x, y, z, r, h, top = r, n = 10) {
      const at = (i, r, dy) => [x + r*cos(i*2*PI/n), y+dy, z+r*sin(i*2*PI/n)];
      for (let i = 0; i < n; i++) {
        face(tint, at(i,r,0), at(i,top,h), top ? at(i+1,top,h) : at(i+1,r,0), top ? at(i+1,r,0) : null);
        if (top) face(tint, [x,y+h,z], at(i+1,top,h), at(i,top,h));
      }
    }

    // Square section between arbitrary endpoints, used for corner ridges and braces.
    function bar(tint, a, b, width) {
      const dir = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
      const u = new THREE.Vector3(0,1,0);
      if (abs(dir.y) > .99) u.set(1,0,0);
      u.cross(dir).normalize().multiplyScalar(width/2);
      const v = dir.cross(u);
      const corner = (p, i) => {
        const h = i % 4 < 2 ? 1 : -1, k = (i+1) % 4 < 2 ? 1 : -1;
        return plus(p, h*u.x+k*v.x, h*u.y+k*v.y, h*u.z+k*v.z);
      };
      for (let i=0; i<4; i++) face(tint, corner(a,i), corner(a,i+1), corner(b,i+1), corner(b,i));
      face(tint, corner(b,0), corner(b,1), corner(b,2), corner(b,3));
    }

    // A broad capital with a pair of bearing blocks and a crossing arm.
    function bracket(x, y, z, k) {
      block(wood, x,y,z, .69*k,.29*k,.69*k, .98*k,.98*k);
      block(cinnabar, x,y+.28*k,z, 1.1*k,.29*k,.36*k, 2.15*k,.36*k);
      block(lacquer, x,y+.28*k,z, .4*k,.29*k,1.1*k, .4*k,2.15*k);
      for (const s of sides) {
        block(jade, x+s*.8*k,y+.57*k,z, .38*k,.27*k,.39*k, .57*k,.51*k);
        block(0x914122, x,y+.57*k,z+s*.8*k, .42*k,.27*k,.3*k, .52*k,.56*k);
      }
      block(brass, x,y+.23*k,z, 1.01*k,.052*k,1.01*k);
    }

    function finish(name, glowing = false) {
      const group = new THREE.Group();
      group.name = name;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.computeVertexNormals();
      const paint = {vertexColors:true, side:THREE.DoubleSide};
      const material = glowing ? new THREE.MeshBasicMaterial(paint)
        : new THREE.MeshStandardMaterial({...paint, roughness:.84, flatShading:true});
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = mesh.receiveShadow = !glowing;
      group.add(mesh);
      return group;
    }
    return { face, block, bar, post, bracket, random, finish };
  }

  window.makeHanGate = function () {
    const { face, block, bar, post, bracket, random, finish } = workshop();
    const textiles = workshop();

    // Four slopes share a hip curve. The clay barrel tiles sit on shallow
    // concave planes and flare gently at the outer corners.
    function roof(x, y, z, w, d, rise) {
      const ridge = w * .49, sweep = rise*.22;
      const tile = [0x334959, 0x374e5b, 0x324754, 0x3c5260];
      for (const s of sides) {
        for (const end of [false, true]) {
          function at(u, t, h = 0) {
            const low = 1-t;
            const lift = sweep * u**4 * low*low;
            const dy = y + rise * t**1.4 + lift + h;
            if (end) return [x+s*(w*low+ridge*t)/2, dy, z+u*d/2*low];
            return [x+u*(w*low+ridge*t)/2, dy, z+s*d/2*low];
          }
          const count = Math.ceil((end ? d : w) / .4);
          for (let i=0; i<count; i++) {
            const a = i*2/count-1, b = (i+1)*2/count-1, c = a + .5/count;
            const color = tile[Math.floor(random()*tile.length)];
            for (let j=0; j<4; j++) {
              const t = j/4, v = (j+1)/4;
              const apex = end && v===1;
              face(color, at(a,t), at(b,t), at(b,v), apex ? null : at(a,v));
              face(0x4b6370, at(a,t,.045), at(c,t,.045), at(c,v,.045), apex ? null : at(a,v,.045));
            }
            face(slate, at(a,0), at(b,0), at(b,0,-.16), at(a,0,-.16));
            face(wood, at(a,0,-.16), at(b,0,-.16), at(b,0,-.39), at(a,0,-.39));
            face(brass, at(a,0,-.32), at(b,0,-.32), at(b,0,-.37), at(a,0,-.37));
            const point = at(a,0,-.065);
            const rim = (dx,dy) => plus(point, end ? s*.014 : dx, dy, end ? dx : s*.014);
            face(0xa1a29a, rim(-.09,0),rim(0,-.094),rim(.09,0),rim(0,.08));
            face(0x512326, at(a,0,-.39), at(b,0,-.39), at(b,.34,-.39), at(a,.34,-.39));
          }
          if (!end) {
            for (const u of sides) {
              for (let j=0; j<4; j++) bar(slate, at(u,j/4,.1), at(u,(j+1)/4,.1), .24);
              bar(brass, at(u,.04,.1), plus(at(u,0,.19),u*.19,.11,s*.15),.21);
            }
          }
        }
        const cap = [x+s*ridge/2, y+rise+.16, z];
        bar(slate, cap, plus(cap,s*.47,.15,0),.38);
        bar(0x3c5158, plus(cap,s*.47,.15,0), plus(cap,s*.71,.61,0),.28);
        post(brass, cap[0]+s*.71, cap[1]+.6, z,.155,.17,.08,6);
      }
      block(slate, x,y+rise-.08,z,ridge,.43,.44);
      block(0x64777a, x,y+rise+.35,z,ridge,.06,.49);
    }

    function gallery(x, y, z, w, d, h, bays) {
      block(ink, x,y,z,w-.52,h,d-.53);
      block(wood, x,y,z,w+.62,.28,d+.62);
      for (const s of sides) {
        const front = z+s*d/2;
        for (let i=0; i<=bays; i++) {
          const px = x+w*(i/bays-.5);
          block(cinnabar, px,y,front,.38,h-.6,.38);
          bracket(px,y+h-.83,front,.81);
          if (i===bays) continue;
          for (let slot=1; slot<5; slot++) {
            block(0x6e3c31,px+w*slot/(5*bays),y+.6,front-.16*s,.073,h-1.57,.1);
          }
        }
        block(lacquer,x,y+.18,front,w,.53,.32);
        block(brass,x,y+.68,front,w,.05,.35);
        block(jade,x,y+h-.22,front+s*.6,w+.84,.27,.38);
        block(wood,x,y+h-.28,front,w+1,.35,.52);
        block(brass,x,y+h-.23,front+s*.61,w+.94,.052,.43);
        for (const t of [-.22,.22]) {
          block(cinnabar,x+s*w/2,y,z+t*d,.37,h-.7,.37);
          bracket(x+s*w/2,y+h-.83,z+t*d,.81);
        }
      }
      block(wood,x,y+h-.14,z,w+1,.35,d+1);
    }

    // Rammed earth lifts, occasional spalls and stone footings break up the
    // two long walls. Each flanking pier projects beyond the curtain wall.
    function earthwork(x, z, y, w, d, h, inset) {
      const strata = [0xad7e55,0xb58b60,0xbe9162,0xc39b71,0xc49a6c,0xc29364];
      const n = Math.ceil(h/.37);
      const width = v => w-inset*v*2;
      const depth = v => d-inset*v*2;
      for (let i=0; i<n; i++) {
        const t = i/n, v = (i+1)/n;
        const layer = Math.floor(t*3.7+random()*2.3);
        for (const s of sides) {
          const front = (a,t) => [x + a*width(t)/2, y+h*t, z+s*depth(t)/2];
          const side = (a,t) => [x+s*width(t)/2, y+h*t, z + a*depth(t)/2];
          for (const point of [front, side]) {
            face(strata[layer], point(-1,t),point(1,t),point(1,v),point(-1,v));
            const steps = point===front ? w/1.8 : d/1.8;
            for (let j=0;j<steps;j++) {
              const a = random()*1.96-1, b = t+random()*.7/n;
              const chip = (a,b) => point===front ? plus(point(a,b),0,0,s*.012) : plus(point(a,b),s*.012,0,0);
              face(strata[Math.floor(random()*6)],chip(a,b),chip(a+.025,b+.18/n),chip(a+.05,b));
            }
          }
        }
      }
      block(0x735749, x,y-.1,z,w+.13,.42,d+.13);
      block(0x8a674e, x,y+.31,z,w+.025,.17,d+.025);
      block(0x81533c, x,y+h-.27,z,width(1)+.28,.27,depth(1)+.28);
      block(0x654434, x,y+h,z,width(1)+.51,.16,depth(1)+.51);
    }

    function standard(x, y, z, s) {
      post(wood,x,y,z,.078,5.85,.06,7);
      post(gold,x,y+5.84,z,.144,.45,0,7);
      bar(brass,[x-s*.16,y+5.57,z],[x+s*1.64,y+5.57,z],.062);
      const cloth = (u,v) => [x+s*(u*1.25+.16+.45*v*v), y+5.53-v*3.62-.22*u*v,
        z+.29*v*sin(5*u+5*v)+.13*sin(u*11)];
      const rows = [0,.06,.1,.33,.57,.82,.86,.91,1];
      for (let j=1;j<rows.length;j++) {
        const a = rows[j-1], b = rows[j];
        for (let i=0;i<9;i++) {
          if (b===1 && i%2) continue;
          const tone = i===0 || i===8 || j===1 || j===7 ? ink : j===2 || j===6 ? brass : cinnabar;
          textiles.face(tone,cloth(i/9,a),cloth((i+1)/9,a),cloth((i+1)/9,b),cloth(i/9,b));
        }
      }
    }

    function innerStreet(s) {
      // The avenue continues beyond the caravan. These distant timber bays
      // have simple gables, a covered walkway and a few hanging shop cloths.
      for (let i=0; i<4; i++) {
        const x=s*11.6, z=-22-16*i+(i%2 ? s : 0), y=[4.4,5.8,4.7,6.4][i]+.27*s;
        block(i%2 ? 0xd5ae83 : 0xb88760,x,-.2,z,8,y+.3,14.6);
        block(wood,x,y-.47,z,8.4,.54,14.85);
        block(0x755448,s*10.7,.02,z,10,.24,14.9);
        const near=s*6;
        for (let k=-2;k<=2;k++) {
          const px=z+k*3.38;
          block(lacquer,near,.22,px,.31,y-.47,.31);
          block(wood,near,y-.42,px,.96,.39,.58);
          block(wood,s*7.54,.26,px, .27, y-1.36,2.09);
          block(0x906246,s*7.38,1.22,px, .18,.11,2.12);
          if (k%2) block(k===1 ? 0xb3512d : 0xb58031,near,y-1.53,px-1.43,.03,1.61,2.16);
        }
        block(wood,near,y-.24,z,.68,.23,15.5);
        for (const side of sides) {
          const ridge=[x,y+2.58,z], eave=[x+side*6.2,y,z];
          for (const end of sides) {
            const endZ=z+end*7.34;
            if (side===1) face(lacquer,[x,y+2.57,endZ],[x+6.18,y,endZ],[x-6.18,y,endZ]);
            bar(brass,[x,y+2.59,endZ+end*.6],[x+side*6.18,y,endZ+end*.6],.14);
          }
          face(slate,plus(ridge,0,0,8),plus(eave,0,0,8),plus(eave,0,0,-8),plus(ridge,0,0,-8));
          block(ink,eave[0],y-.18,z,.21,.25,16);
        }
        block(slate,x,y+2.55,z,.35,.24,16.62);
      }
    }

    for (const s of sides) {
      innerStreet(s);
      earthwork(s*30.5,0,0,49,10,8,.8);
      for (let i=0; i<17; i++) {
        block(0xb58b60, s*(15.5+i*2.34),8.14,3.62,1.66,.97,.96);
        block(0x483739, s*(15.5+i*2.34),9.1,3.62,1.76,.12,1.04);
      }
      // A pair of que towers with double eaves.
      const x = s*11.95;
      earthwork(x,3.3,0,9.35,11.38,10.67,1.1);
      gallery(x,10.78,3.3,7.04,8.54,2.76,3);
      roof(x,13.79,3.3,11.7,11.8,2.9);
      gallery(x,15.05,3.3,6.5,6.35,2.72,3);
      roof(x,18.03,3.3,10.86,10.52,3.62);
      standard(s*18.7,8.15,2,s);
      standard(s*27.8,8.15,2,s);
      standard(s*8.26,0,9.67,s);

      // The doors rest open against the reveals. The full central bay is clear.
      const px = s*5.52;
      block(0x57322a,s*6.47,0,0,1.39,7.81,10.02);
      block(0x5b2920,px,.09,1.76,.38,6.78,5.46);
      for (let i=0; i<9; i++) {
        block(i%2 ? lacquer : 0x872e20,px-s*.18,.12,-.64+i*.601,.083,6.56,.58);
      }
      for (let row=0; row<5; row++) {
        const h = .58+row*1.42;
        block(0x382329,px-s*.239,h,1.76,.115,.22,5.46);
        for (let i=0;i<7;i++) block(brass,px-s*.299,h+.035,-.53+i*.76,.13,.15,.15,.084,.094);
      }
      for (const z of [-5.12,-2.5,4.9]) {
        post(0x695650,px,0,z,.57,.53,.48);
        post(cinnabar,px,.52,z,.4,6.52,.366);
        post(brass,px,.56,z,.42,.085);
        bracket(px,6.85,z,1.13);
      }
      block(wood,s*5.66,7.64,0,1.01,.46,11);
    }
    block(ink,0,7.81,0,16.54,.64,10.8);
    for (let i=-6;i<=6;i++) block(wood,0,7.62,i*.84,11.4,.32,.33);
    block(cinnabar,0,7.33,5.25,14.99,.64,.61);
    block(brass,0,7.91,5.37,15.15,.07,.5);
    block(jade,0,8.02,5.34,15.35,.38,.51);
    for (let i=-5;i<=5;i++) {
      const u=i*1.18;
      for (const s of sides) {
        bar(brass,[u-.45,7.64,5.57],[u,7.64+s*.18,5.57],.056);
        bar(brass,[u,7.64+s*.18,5.57],[u+.45,7.64,5.57],.056);
      }
      block(ink,u-.063,7.58,5.56,.126,.126,.064);
    }
    gallery(0,8.41,0,15.12,10.22,3.15,6);
    roof(0,11.83,0,18.84,14.84,4.05);
    const gate=finish('长安 · 城阙'), flags=textiles.finish('旌旗');
    const position=flags.children[0].geometry.attributes.position;
    position.setUsage(THREE.DynamicDrawUsage);
    const rest=position.array.slice();
    gate.userData.animate = t => {
      for (let i=0; i<position.count; i++) {
        const x=rest[3*i], y=rest[3*i+1], z=rest[3*i+2];
        const drop=(abs(x)<12 ? 5.53 : 13.68)-y;
        const wave=sin(4*t-drop*1.75+x*.83);
        position.setXYZ(i,x+.039*drop*wave,y+.016*drop*wave,z+drop*(.052+.109*sin(3*t+x-drop)));
      }
      position.needsUpdate=true;
    };
    gate.add(flags);
    return gate;
  };

  window.makeHanHall = function () {
    const { face, block, bar, post, bracket, random, finish } = workshop();
    const glow = workshop(), halos=[];

    // Light comes through actual open latticework. The bright sky planes
    // behind the windows are kept out of the shadow pass.
    function windowBay(x, z, back = false) {
      const at = (u,y,v) => back ? [x+u,y,z+v] : [x+v,y,z+u];
      const slat = (tone,u,y,w,h,d) => {
        const [px,,pz] = at(u,y,0);
        block(tone,px,y,pz,back ? w:d,h,back ? d:w);
      };
      slat(0x452629,0,0,5.25,1.27,.39);
      slat(lacquer,0,1.26,5.3,.18,.48);
      slat(wood,0,6.8,5.24,2.6,.45);
      for (const s of sides) slat(lacquer,s*2.48,1.4,.23,5.57,.37);
      for (let i=-7;i<=7;i++) slat(wood,i*.318,1.4,.052,5.45,.096);
      for (const h of [1.57,2.46,5.64,6.58]) slat(wood,0,h,4.93,.09,.16);
      for (const h of [2.04,6.17]) {
        for (let i=-2;i<=2;i++) {
          const c = i*.95;
          for (const s of sides) {
            bar(brass,at(c-.47,h,0), at(c,h+s*.47,0),.072);
            bar(brass,at(c,h+s*.47,0), at(c+.47,h,0),.072);
          }
        }
      }
      const v = back ? -.4 : Math.sign(x)*.4;
      glow.face(back ? 0xffcc8b : x<0 ? 0xffeac3 : 0xf4c793,
        at(-2.66,1,v),at(2.66,1,v),at(2.66,7.9,v),at(-2.66,7.9,v));
    }

    // Piecewise pleated sheets gathered by a bronze clasp.
    function curtain(x,z,side,scale=1) {
      const rings = [
        [7.8,1.55,-.47], [6.83,1.46,-.41], [5.76,1.37,-.29], [4.8,1.24,-.12],
        [3.84,.98,.17], [3.04,.53,.42], [2.95,.53,.42], [2.18,.79,.36],
        [1.08,1.1,.26], [.04,1.29,.12]
      ];
      function fold(i,j) {
        const [h,w,dx]=rings[j];
        const u=i/16, ripple = sin(PI*i*.54+.13*j)+.42*cos(PI*i*.25+.32*j);
        return [x+side*(dx+(u-.5)*w)*scale, h,
          z+.11*ripple*w-.18*sin(h*.86)+.31*(1-u)**3];
      }
      for (let j=1;j<rings.length;j++) {
        for(let i=0;i<16;i++) {
          const tone = i===0 || i===15 || j===6 ? brass : i===1 || i===14 ? 0x531722 : i%4===1 ? 0xb74329 : 0x912422;
          face(tone,fold(i,j-1),fold(i+1,j-1),fold(i+1,j),fold(i,j));
        }
      }
      const clasp=x+side*.42*scale;
      bar(brass,[clasp,3,z+.2],[clasp-side*.31,2.61,z+.24],.039);
      post(gold,clasp-side*.31,2.22,z+.24,.086,.35,.04,7);
      post(brass,clasp-side*.31,2.57,z+.24,.072,.11,.053,7);
    }

    // Oil lamps are free-standing bronze vessels with a raised central cup.
    function lamp(x,y,z) {
      const bronze=0x956438;
      post(ink,x,y,z,.39,.08);
      post(bronze,x,y+.07,z,.38,.16,.18);
      post(brass,x,y+.22,z,.15,.13,.081);
      post(jade,x,y+.34,z,.074,.93,.048);
      post(brass,x,y+.8,z,.155,.13,.071);
      for (const s of sides) {
        bar(bronze,[x,y+.67,z],[x+s*.34,y+.94,z],.069);
        bar(brass,[x+s*.34,y+.94,z],[x+s*.34,y+1.08,z],.076);
      }
      for (const i of [-1,0,1]) {
        const px=x+i*.34, base=y+(i===0 ? 1.26:1.07);
        post(bronze,px,base,z,.073,.09,.167);
        post(gold,px,base+.09,z,.167,.033);
        glow.post(0xffb549,px,base+.12,z,.056,.112,.067,6);
        glow.post(0xfff6c5,px,base+.23,z,.065,.171,0,6);
        halos.push([px,base+.225,z+.055]);
      }
    }

    // A shared, untextured glow for the oil flames. No extra point lights.
    function lampLight() {
      const points=[], rgba=[];
      function vertex([x,y,z], i, r, alpha) {
        const theta=i*PI/6;
        points.push(x+r*cos(theta),y+r*sin(theta),z);
        rgba.push(1,.3,.046,alpha);
      }
      for (const p of halos) {
        for (let i=0;i<12;i++) {
          vertex(p,i,0,.46); vertex(p,i,.19,.121); vertex(p,i+1,.19,.121);
          vertex(p,i,.19,.121); vertex(p,i,.52,0); vertex(p,i+1,.52,0);
          vertex(p,i,.19,.121); vertex(p,i+1,.52,0); vertex(p,i+1,.19,.121);
        }
      }
      const geom=new THREE.BufferGeometry();
      geom.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geom.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4));
      const material=new THREE.MeshBasicMaterial({
        vertexColors:true, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false
      });
      return new THREE.Mesh(geom,material);
    }

    // Black lacquer screen, gilt cloud scrolls and a sun-bird roundel.
    function screen() {
      const z = -7.65, cy=3.33;
      block(ink,0,.57,z,6.95,5.03,.26);
      block(0x661d20,0,.86,z+.145,6.38,4.42,.076);
      block(0x271b21,0,.98,z+.182,6.13,4.19,.049);
      for (const s of sides) {
        block(brass,s*3.23,.8,z+.2,.065,4.63,.09);
        block(gold,s*3.03,.93,z+.219,.027,4.3,.06);
        block(lacquer,s*3.42,.54,z,.19,5.18,.39);
        post(gold,s*3.42,5.72,z,.136,.13,.095);
        for (let i=0;i<5;i++) {
          const px=s*(i%2===0 ? 2.07:2.46), h=1.49+i*.79;
          const cloud = (dx,dy) => [px+s*dx, h+dy, z+.248];
          const stroke = [[.49,.23],[.12,.23],[-.03,.07],[.13,-.09],[.25,-.09],
            [.32,-.01],[.22,.08],[.13,.08]];
          for (let j=1;j<stroke.length;j++) {
            bar(i%2 ? brass : 0xb65332,cloud(...stroke[j-1]),cloud(...stroke[j]),.036);
          }
          bar(0x985737,cloud(-.53,-.2),cloud(-.1,-.2),.038);
          bar(0x985737,cloud(-.1,-.2),cloud(.12,.02),.038);
        }
      }
      for (const y of [.58,5.38]) {
        block(wood,0,y,z,7.4,.26,.49);
        block(brass,0,y+.07,z+.24,7.48,.049,.056);
      }
      for (const [r,dy,tone] of [[1.64,.23,brass],[1.57,.25,ink],[1.48,.27,0x9c3123],[1.3,.29,gold]]) {
        const rim = i => [r*cos(i*PI/24),cy+r*sin(i*PI/24),z+dy];
        for (let i=0;i<48;i++) face(tone,[0,cy,z+dy],rim(i),rim(i+1));
      }
      const bird = (x,y) => [x,cy+y,z+.32];
      const feathers = [
        [[-.36,.09],[.1,-.24],[.47,-.09],[.42,.18]],
        [[.04,-.13],[.43,-.09],[.56,.51],[.35,.46]],
        [[.34,.45],[.6,.4],[.81,.49],[.43,.61]],
        [[-.18,-.02],[.15,.03],[-.24,.58],[-.9,.85]],
        [[.01,-.09],[-.25,.4],[-.87,.54],[-.51,.1]],
        [[.12,-.21],[-.32,.05],[-.95,-.17]],
        [[.19,-.17],[-.14,-.04],[-.97,-.56]],
        [[.21,-.15],[-.03,-.13],[-.59,-.89]]
      ];
      for (const shape of feathers) face(ink,...shape.map(([x,y])=>bird(x,y)));
      for (const x of [.11,.31]) {
        bar(ink,bird(x,-.1),bird(x+.05,-.48),.047);
        bar(ink,bird(x+.04,-.49),bird(x+.23,-.53),.047);
      }
    }

    // Kneeling-height writing desk with bamboo slips, dark thread bindings,
    // an inkstone and a shallow bronze bowl. Space behind it stays clear.
    function desk() {
      const z=-5.37;
      for (const s of sides) {
        const x=s*1.04;
        block(ink,x,.552,z,.28,.067,.68);
        block(cinnabar,x,.619,z,.21,.303,.55,.16,.54);
        block(brass,x,.663,z,.217,.023,.557);
        block(ink,x,.849,z,.32,.099,.614);
      }
      block(lacquer,0,.89,z,2.61,.1,.62);
      block(ink,0,.965,z,2.75,.107,.73);
      block(gold,0,1.014,z,2.76,.016,.744);
      for (const s of sides) {
        block(cinnabar,1.34*s,1.069,z,.054,.055,.721);
        block(brass,1.34*s,1.119,z,.056,.01,.725);
      }
      for (let i=0;i<16;i++) {
        const x=-.43+i*.043;
        block(i%2 ? 0xd79f5f:0xeabd73,x,1.073,z,.041,.019,.386);
        for (let j=0;j<6;j++) {
          face(wood,[x-.008,1.093,z-.113+j*.04],[x+.009,1.093,z-.11+j*.04],
            [x+.007,1.093,z-.096+j*.04],[x-.005,1.093,z-.086+j*.04]);
        }
      }
      for (const s of sides) {
        block(wood,-.11,1.093,z+s*.142,.69,.006,.009);
        const x=-.649+s*.087;
        block(0xc28a4a,x,1.072,z,.157,.129,.385);
        for (let i=0;i<5;i++) block(0xe6af67,x-.059+i*.03,1.2,z,.024,.012,.385);
        for (const t of sides) block(wood,x,1.072,z+t*.093,.161,.15,.022);
      }
      block(slate,.574,1.072,z+.047,.33,.061,.217);
      post(ink,.611,1.133,z+.045,.077,.005);
      bar(brass,[.358,1.091,z-.087],[.78,1.144,z+.189],.021);
      post(brass,1.015,1.072,z-.034,.113,.04,.079);
      post(jade,1.015,1.11,z-.034,.08,.132,.178);
      post(gold,1.015,1.242,z-.034,.178,.019);
      post(wood,1.015,1.261,z-.034,.154,.005);
    }

    // Glazed dark paving with irregular tones; the handwoven runner is 1cm
    // above the floor so the party can stand directly on the central axis.
    const paving = [0x473735,0x4a3938,0x493638,0x513c39,0x483538];
    block(0x221b20,0,-.34,3,21,.327,26);
    for (let x=-10;x<10;x++) {
      for (let z=-10;z<16;z++) {
        const tone=paving[Math.floor(random()*paving.length)];
        face(tone,[x,0,z],[x,0,z+.991],[x+.991,0,z+.991],[x+.991,0,z]);
      }
    }
    block(0x751b1f,0,.001,5.7,4.06,.009,20.6);
    for (const s of sides) {
      for (const [x,w,tone] of [[2,.047,brass],[1.806,.3,ink],[1.606,.043,brass],[1.53,.021,0xc26739]]) {
        block(tone,x*s,.01,5.7,w,.003,20.6);
      }
      for (let i=0;i<57;i++) {
        const x=s*1.806, z=-4.36+i*.36;
        face(i%2 ? brass:0xae4a2b,[x,.015,z-.163],[x-.128,.015,z],[x,.015,z+.163],[x+.128,.015,z]);
      }
    }
    for (let level=0;level<3;level++) {
      const h=level*.18, width=8.05-level*.48;
      block(wood,0,h,-6.46-level*.16,width,.18,4.16-level*.32);
      block(brass,0,h+.119,-6.46-level*.16,width+.034,.024,4.2-level*.32);
      block(ink,0,h+.143,-6.46-level*.16,width+.08,.037,4.24-level*.32);
    }
    block(0x8c2b1d,0,.54,-6.43,2.82,.012,2.81);
    screen();
    desk();
    // Hall envelope and carved transoms.
    block(ink,0,8.74,3,21.2,.32,26.4);
    block(wood,0,0,-10,10.7,9.05,.61);
    for (const s of sides) {
      windowBay(s*7.78,-10,true);
      curtain(s*4.29,-7.25,s,1.56);
      lamp(s*2.83,.54,-5.68);
      for (let i=0;i<5;i++) windowBay(s*10.32,-7.4+i*5.2);
    }
    for (let i=0;i<5;i++) {
      const z=-8+i*5.65;
      for (const s of sides) {
        const x=s*5.57;
        block(0x44353a,x,0,z,1.4,.14,1.4);
        post(0x67514c,x,.14,z,.68,.25,.51,12);
        post(ink,x,.39,z,.52,.47,.467,12);
        post(cinnabar,x,.86,z,.47,6.34,.423,16);
        for (const [y,r] of [[.46,.514],[.77,.493],[.87,.483],[6.8,.446],[7.07,.452]]) {
          post(brass,x,y,z,r,.055,r,12);
        }
        bracket(x,7.19,z,1.43);
        if (i>0) {
          curtain(s*7.31,z-.35,-s,1.71);
          lamp(s*4.92,0,z-1.15);
        }
        if (i===0) {
          block(wood,x,8.09,3,1.2,.62,26.3);
          block(jade,x,7.97,3,.85,.14,26.4);
        }
      }
      block(lacquer,0,7.82,z,20.82,.89,.61);
      block(jade,0,7.95,z,20.81,.59,.68);
      for (const y of [7.89,8.5]) block(brass,0,y,z,20.74,.045,.72);
      for (let j=-8;j<=8;j++) {
        if (abs(j)===5) continue;
        for (const s of sides) {
          bar(brass,[j*1.11-.49,8.24,z+.35],[j*1.11,8.24+s*.224,z+.35],.051);
          bar(brass,[j*1.11,8.24+s*.224,z+.35],[j*1.11+.49,8.24,z+.35],.051);
        }
      }
    }
    for (let i=-10;i<=10;i++) block(wood,i,8.49,3,.22,.28,26);
    const hall=finish('长安 · 朝堂');
    const amber=lampLight();
    hall.add(glow.finish('窗光与灯火',true),amber);
    hall.userData.animate = t => {
      amber.material.opacity=.86+.074*sin(t*7)+.048*cos(t*13)+.017*sin(t*21);
    };
    return hall;
  };
})();
