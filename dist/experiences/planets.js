(() => {
  'use strict';
  const T=THREE;
  const {PI,cos,sin,sqrt,max,min,floor,ceil,asin,atan2,imul}=Math;
  function randomSource(seed) {
    return ()=>((seed=(imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  function texture(data,width,height) {
    const map=new T.DataTexture(data,width,height);
    map.wrapS=T.RepeatWrapping;
    if(width===height)map.wrapT=T.RepeatWrapping;
    map.magFilter=T.LinearFilter;
    map.minFilter=T.LinearMipmapLinearFilter;
    map.generateMipmaps=true;
    map.needsUpdate=true;
    return map;
  }

  // Four periodic noise fields. A single filtered sample supplies several
  // scales of detail, including the finely sheared filaments in Jupiter's belts.
  let noise;
  function grain() {
    if(!noise) {
      const rand=randomSource(1642);
      noise=new Uint8Array(256*256*4);
      for(let c=0;c<4;c++) {
        const n=16<<c,field=new Float32Array(n*n);
        for(let i=0;i<field.length;i++)field[i]=rand();
        for(let y=0;y<256;y++) {
          const v=y*n/256,row=floor(v)*n,next=(row+n)%field.length;
          const fy=v-floor(v),b=fy*fy*(3-2*fy);
          for(let x=0;x<256;x++) {
            const u=x*n/256,i=floor(u),j=(i+1)%n,fx=u-i,a=fx*fx*(3-2*fx);
            noise[(y*256+x)*4+c]=255*((field[row+i]*(1-a)+field[row+j]*a)*(1-b)+
              (field[next+i]*(1-a)+field[next+j]*a)*b);
          }
        }
      }
    }
    return texture(noise,256,256);
  }

  // Rasterize impacts once on a longitude/latitude grid. Red carries signed
  // elevation; green records the albedo of the rim and excavated material.
  // Larger basins have flat floors and central peaks. Newer pits overlap them.
  let impacts;
  function lunarRelief() {
    const w=2048,h=w/2,scale=h/PI;
    if(!impacts) {
      const rand=randomSource(1609);
      const pixels=impacts=new Uint8ClampedArray(w*h*4);
      pixels.fill(128);
      function crater(x,y,r,fresh) {
        const aspect=max(.15,sin(y/scale)),range=1.5*r,dx=range/aspect;
        const depth=min(r,21)*(.085+.17*fresh),peak=min(1,max(0,(r-5)*.18));
        const left=floor(x-dx),right=ceil(x+dx);
        const end=min(h,ceil(y+range));
        for(let j=max(0,floor(y-range));j<end;j++) {
          const dy=(j-y)/r;
          for(let i=left;i<right;i++) {
            const u=(i-x)*aspect/r,d2=u*u+dy*dy;
            if(d2>2.25)continue;
            const d=sqrt(d2),offset=4*(j*w+((i+w)%w));
            const rim=max(0,1-5.1*(d-1)*(d-1));
            const wall=max(0,min(1,(1-d)*2.1));
            const central=max(0,1-d*3.5)*peak;
            const profile=.36*rim*rim*rim-wall*wall*(3-2*wall)+.72*central;
            const age=1-.56*fresh*wall;
            pixels[offset]=128+(pixels[offset]-128)*age+16*depth*profile;
            pixels[offset+1]=128+(pixels[offset+1]-128)*age+
              (fresh+.22)*(rim*rim*75-21*wall+68*central);
          }
        }
      }
      // The long rays of some young craters cross much older terrain.
      function basin(x,y,r,rayLength=0) {
        const lon=atan2(x,sqrt(1-x*x-y*y)),lat=asin(y);
        const cx=w/2+lon*scale,cy=h/2+lat*scale;
        crater(cx,cy,r,rayLength?.98:.52);
        if(!rayLength)return;
        for(let j=0;j<44;j++) {
          const a=2*PI*rand(),dx=cos(a)/cos(lat),dy=sin(a);
          const length=rayLength*(.1+.9*rand()),spread=.006+.018*rand();
          for(let i=0;i<length*6;i++) {
            const d=rand(),dist=r+d*length,side=(rand()+rand()-1)*(5+spread*dist);
            const u=floor(cx+dx*dist-dy*side),v=floor(cy+dy*dist+dx*side);
            if(u>=0&&v>=0&&u<w&&v<h)pixels[(u+v*w)*4+1]+=26*(1-d);
          }
        }
      }
      for(const [r,count] of [[19,50],[9,480],[4.5,1800],[2.3,8200],[1.2,27500]]) {
        for(let i=0;i<count;i++) {
          const x=w*rand(),y=h*rand();
          if(rand()<sin(y/scale))crater(x,y,r*(.55+.65*rand()),.18+.82*rand());
        }
      }
      basin(-.15,-.69,9,380); // Tycho
      basin(-.34,.17,10,142); // Copernicus
      basin(-.59,.14,4,88);
      basin(-.67,.39,5,65);
      basin(-.15,.78,12);
      basin(-.17,-.84,22);
      basin(-.29,-.58,13);
      basin(-.04,-.21,14);
      basin(-.63,.48,12);
      basin(.37,-.24,11);
    }
    return texture(new Uint8Array(impacts.buffer),w,h);
  }

  const vertexShader=`
    varying vec2 st;
    varying vec3 sphere,eye;
    void main() {
      st=uv;
      sphere=normal;
      vec4 p=modelViewMatrix*vec4(position,1.);
      eye=-p.xyz;
      gl_Position=projectionMatrix*p;
    }`;
  const common=`
    varying vec2 st;
    varying vec3 sphere,eye;
    uniform sampler2D grain;
    uniform mat3 normalMatrix;
    vec4 field(vec2 p) {return texture2D(grain,p)-.5;}
    float cloud(vec4 f) {return dot(f,vec4(.74,.46,.27,.18));}
    float oval(vec2 p,vec2 center,vec2 size) {
      vec2 d=(p-center)/size;
      return dot(d,d);
    }
    void outputColor(vec3 c) {
      gl_FragColor=vec4(pow(max(vec3(.0),c),vec3(2.2)),1.);
      #include <colorspace_fragment>
    }`;

  const jupiter=common+`
    const float turn=6.2831853;
    // Twist the band coordinates around a planetographic oval while
    // preserving their continuity at the back meridian.
    vec2 swirl(vec2 p,vec2 center,vec2 size,float spin) {
      vec2 d=p-center;
      d.x=mod(d.x+3.14159265,turn)-3.14159265;
      d/=size;
      float a=spin*exp(-dot(d,d));
      float c=cos(a),s=sin(a);
      return p+(mat2(c,s,-s,c)*d-d)*size;
    }
    float belt(float y,float center,float halfWidth,float softness) {
      return 1.-smoothstep(halfWidth-softness,halfWidth+softness,abs(y-center));
    }
    void main() {
      vec3 n=normalize(sphere);
      vec3 N=normalize(normalMatrix*n);
      vec3 L=normalize(mat3(viewMatrix)*vec3(-.47,.37,.96));
      vec2 p=vec2((st.x-.5)*turn,n.y);
      vec4 eddy=field(st*vec2(17.,10.));
      vec4 wake=field(st*vec2(5.,3.)+.037*eddy.ba);
      vec2 redSpot=vec2(.18,-.37);
      vec2 q=p+vec2(.028,.008)*wake.rg+.003*eddy.rg;
      q=swirl(q,redSpot,vec2(.204,.115),3.15);
      q=swirl(q,vec2(-.47,.14),vec2(.15,.057),-3.2);
      q=swirl(q,vec2(-.19,-.31),vec2(.114,.057),3.4);
      q=swirl(q,vec2(.48,.32),vec2(.088,.055),-3.);
      q=swirl(q,vec2(-.65,-.51),vec2(.10,.055),3.7);
      q=swirl(q,vec2(-.21,.54),vec2(.095,.046),2.7);
      q=swirl(q,vec2(.56,-.57),vec2(.088,.036),-4.1);

      // Differential rotation stretches successively smaller eddies.
      vec2 uv=vec2(q.x/turn,q.y*.53);
      vec4 drift=field(uv);
      uv+=vec2(.035,.016)*vec2(cloud(drift),cloud(drift.gbar));
      vec4 f=field(uv*vec2(2.,1.5));
      uv+=vec2(.022,.012)*vec2(cloud(f.barg),cloud(f));
      vec4 fine=field(uv*vec2(6.,4.));
      float ripples=cloud(fine);
      float y=q.y+.024*cloud(drift.gbar)+.024*cloud(f)+.009*ripples;
      vec4 bands=field(vec2(uv.x,y*1.6));
      float waves=dot(bands,vec4(.54,.29,.24,.15));
      float polar=smoothstep(.41,.96,abs(y));
      float tinted=belt(y,.202,.070,.023)+belt(y,-.234,.088,.027);
      tinted+=.58*belt(y,.377,.028,.012)+.59*belt(y,-.482,.022,.012);
      tinted+=.25*belt(y,.517,.053,.027)+.27*belt(y,-.568,.039,.016);
      float graininess=cloud(field(uv*vec2(21.,17.)));
      float filament=.174*waves+.141*ripples+.068*graininess+.021*eddy.g;
      float curls=sin(125.*y+7.*waves+2.*f.r);
      vec3 ivory=vec3(.965,.928,.844)+filament*.78;
      vec3 ochre=mix(vec3(.61,.365,.244),vec3(.86,.63,.441),.51+.48*waves);
      ochre+=filament+.045*curls+.116*smoothstep(.12,.55,ripples+waves);
      vec3 color=mix(ivory,ochre,clamp(tinted*(.95+.33*waves),0.,1.));
      color=mix(color,vec3(.948,.818,.617)+filament,belt(y,-.012,.054,.023)*.64);
      color=mix(color,vec3(.448,.459,.491)+filament,
          belt(y,.10,.025,.02)*smoothstep(-.33,.51,cloud(drift)+ripples*.4)*.8);
      color=mix(color,vec3(.482,.42,.38)+filament*1.38+.043*curls,polar*.91);
      color+=.051*sin(195.*y+6.*waves)*smoothstep(.31,.6,abs(y));

      // The Red Spot's bright collar curves back into the southern jet.
      vec2 delta=(p-redSpot)/vec2(.18,.099);
      float r=length(delta)+.057*ripples+.043*waves;
      float arc=atan(delta.y,delta.x)+r*9.;
      float spiral=.5+.5*sin(arc*2.+17.*filament);
      color=mix(color,vec3(.989,.898,.733)+filament,.86*(1.-smoothstep(1.12,1.42,r)));
      vec3 storm=mix(vec3(.67,.263,.157),vec3(.99,.58,.335),.18+.31*spiral+.33*r);
      color=mix(color,storm+filament*.93,1.-smoothstep(.86,1.08,r));
      float whiteSpots=min(oval(p,vec2(-.44,.155),vec2(.071,.032)),
                           oval(p,vec2(-.19,-.316),vec2(.049,.021)));
      whiteSpots=min(whiteSpots,oval(p,vec2(-.645,-.507),vec2(.043,.021)));
      whiteSpots=min(whiteSpots,oval(p,vec2(.552,-.570),vec2(.043,.022)));
      color=mix(color,ivory,.84*(1.-smoothstep(.38,1.47,whiteSpots+filament)));
      float mu=max(0.,dot(N,normalize(eye)));
      float direct=max(0.,dot(N,L));
      color*=.18+.91*pow(direct,.54);
      color*=.76+.24*sqrt(mu);
      color+=vec3(.36,.53,.70)*pow(1.-min(mu,1.),4.)*(.24+.65*direct);
      outputColor(color);
    }`;

  const moon=common+`
    uniform sampler2D relief;
    const vec2 texel=vec2(1./2048.,1./1024.);
    // The principal near-side lava plains, broken up by younger highlands.
    float maria(vec3 p) {
      float d=oval(p.xy,vec2(-.28,.51),vec2(.315,.268));
      d=min(d,oval(p.xy,vec2(-.59,.175),vec2(.284,.38)));
      d=min(d,oval(p.xy,vec2(-.269,-.216),vec2(.192,.217)));
      d=min(d,oval(p.xy,vec2(-.542,-.34),vec2(.124,.119)));
      d=min(d,oval(p.xy,vec2(.264,.444),vec2(.205,.191)));
      d=min(d,oval(p.xy,vec2(.503,.165),vec2(.249,.195)));
      d=min(d,oval(p.xy,vec2(.737,-.107),vec2(.129,.194)));
      d=min(d,oval(p.xy,vec2(.817,.306),vec2(.097,.151)));
      d=min(d,oval(p.xy,vec2(-.029,.125),vec2(.164,.075)));
      d=min(d,oval(p.xy,vec2(-.137,.835),vec2(.405,.064)));
      return (1.-smoothstep(.74,1.19,d))*smoothstep(.04,.31,p.z);
    }
    float heightAt(vec2 p) {return (texture2D(relief,p).r-.502)*16.;}
    void main() {
      vec3 n=normalize(sphere);
      vec3 N=normalize(normalMatrix*n);
      vec3 L=normalize(mat3(viewMatrix)*vec3(-.88,.33,.305));
      vec3 east=normalize(normalMatrix*vec3(n.z,0.,-n.x));
      vec3 north=cross(N,east);
      float polar=max(.14,length(n.xz));
      vec4 mottling=field(st*vec2(2.,1.));
      vec4 ground=field(st*vec2(6.,3.));
      vec4 dust=field(st*vec2(19.,9.));
      vec4 rock=field(st*vec2(31.,17.));
      vec4 gravel=field(st*vec2(69.,36.));
      vec3 coast=n+(.101*mottling.rgb+.047*ground.rgb+.028*dust.rgb);
      float sea=maria(coast);
      vec2 offset=texel*(.63*ground.rg+.4*dust.rg);
      vec2 tc=st+offset;
      float elevation=heightAt(tc);
      float albedo=texture2D(relief,tc).g-.502;
      float rugged=1.-sea*.88;
      vec2 dx=vec2(texel.x,0.),dy=vec2(0.,texel.y);
      vec2 slope=vec2((heightAt(tc+dx)-heightAt(tc-dx))/polar,
                       heightAt(tc+dy)-heightAt(tc-dy))*.51;
      slope+=.27*ground.rg+.28*dust.rg+.21*rock.rg+.16*gravel.rg;
      slope*=rugged;
      vec3 normal=normalize(N-slope.x*east-slope.y*north);
      float base=dot(N,L);
      float direct=dot(normal,L);
      direct=.5*(direct+sqrt(direct*direct+.013));
      // Low-angle sunlight leaves the floor of a crater in shadow until
      // the local horizon clears its raised rim.
      vec2 ray=texel*vec2(dot(east,L)/polar,dot(north,L));
      float blocked=0.;
      for(int i=0;i<4;i++) {
        float distanceToSample=1.6*exp2(float(i));
        float rise=(heightAt(tc+ray*distanceToSample)-elevation)*rugged;
        blocked=max(blocked,smoothstep(.01,.26,rise/distanceToSample-base));
      }
      float edge=smoothstep(-.052,.079,base+elevation*.009);
      float diffuse=pow(direct,.51)*edge*(1.-.73*blocked);
      float value=.84-.345*sea+.20*cloud(mottling)+.15*cloud(ground)+.13*cloud(dust)+.10*cloud(rock)+.09*cloud(gravel);
      value+=.21*albedo*rugged+.26*max(0.,albedo);
      vec3 lit=mix(vec3(1.05,1.032,.973),vec3(.985,1.,1.029),sea);
      vec3 color=value*(lit*diffuse+vec3(.093,.112,.148)*(.8+.2*direct));
      outputColor(color);
    }`;

  function limb(radius) {
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
      vertexShader,fragmentShader:`
        varying vec3 sphere,eye;
        uniform mat3 normalMatrix;
        void main() {
          vec3 N=normalize(normalMatrix*sphere);
          float cosine=dot(N,normalize(eye));
          float intensity=clamp(10.*cosine*cosine,0.,1.);
          float sun=dot(N,normalize(mat3(viewMatrix)*vec3(-.47,.37,.96)));
          gl_FragColor=vec4(.63,.78,1.,pow(intensity,4.)*(.075+.22*max(.0,sun)));
        }`
    });
    return new T.Mesh(new T.SphereGeometry(radius*1.055,128,64),material);
  }

  window.makePlanet=(kind,radius)=>{
    const gas=kind==='jupiter';
    const uniforms={grain:{value:grain()}};
    if(!gas)uniforms.relief={value:lunarRelief()};
    const surface=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:gas?jupiter:moon});
    surface.addEventListener('dispose',()=>{
      for(const map of Object.values(uniforms))map.value.dispose();
    });
    // Shift the seam to the unseen far side so the front meridian has u=0.5.
    const body=new T.Mesh(new T.SphereGeometry(radius,144,80,-PI/2),surface);
    if(gas) {
      body.scale.y=.942;
      body.add(limb(radius));
    }
    const group=new T.Group();
    group.add(body);
    group.userData.animate=t=>{body.rotation.y=t*(gas?.018:.007);};
    return group;
  };
})();
