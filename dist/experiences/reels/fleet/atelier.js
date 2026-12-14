// Shared geometry and cinematography for the river picture.
// Coordinates are metres. Local vessel +X is the bow and +Z is starboard.
export const {PI,sin,cos,abs,sqrt,max,min,hypot}=Math;
export const tau=PI*2, mix=(a,b,t)=>a+t*(b-a),sat=a=>min(1,max(0,a));
export const seed=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
export const add=([x,y,z],a,b,c)=>[x+a,y+b,z+c];
export function workshop(T){
  const rand=seed(451),n=256,grain=new Uint8Array(n*n*4);
  for(let i=0;i<grain.length;i++)grain[i]=rand()*255;
  const noise=new T.DataTexture(grain,n,n);
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;
  noise.generateMipmaps=true;noise.needsUpdate=true;
  const vector=(x,y,z)=>new T.Vector3(x,y,z);
  const U={dust:{value:noise},time:{value:0},sun:{value:vector(.5,.4,-1)},
    light:{value:vector(1,.8,.6)},haze:{value:vector(.8,.77,.68)},zenith:{value:vector(.2,.4,.5)},
    range:{value:.009},glow:{value:0},power:{value:1},trim:{value:0}};
  const common=`
    uniform sampler2D dust;
    uniform vec3 sun,light,haze,zenith;
    uniform float time,range,power,glow;
    float sat(float f){return clamp(f,0.,1.);}
    vec3 air(vec3 p,vec3 rgb){
      vec3 delta=p-cameraPosition;
      float d=length(delta);
      float fog=1.-exp(-max(.0,d-5.)*range*(.82+.26*exp(-abs(p.y)*.12)));
      float shine=pow(sat(dot(delta/max(.01,d),sun)),6.);
      return mix(rgb,haze+light*shine*.23,fog)+light*shine*.052;
    }
    vec4 film(vec3 c,float alpha){return vec4(max(c,0.)*max(c,0.)*.95,alpha);}
  `;
  const end='\n #include <colorspace_fragment>\n }';
  const diffuse=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,
    vertexShader:common+`
      attribute vec3 tone;
      attribute vec3 travel;
      varying vec3 w,col,m,grain;
      varying float type;
      void main(){
        vec3 p=position;
        type=travel.x;
        if(type>1.5&&type<3.5){
          float q=time*2.91+travel.z*4.11+modelMatrix[3].x*.41;
          if(type<2.5) p.x+=travel.y*(.44+.13*sin(q)+.055*sin(q*1.81));
          else{
            p.z+=travel.y*(.22*sin(q*2.12)+.13*cos(q*1.51));
            p.y+=travel.y*(.09*sin(q*1.44)-.23*travel.y);
          }
        }
        w=(modelMatrix*vec4(p,1.)).xyz;
        m=normalize(mat3(modelMatrix)*normal);
        col=tone; grain=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      }`,
    fragmentShader:common+`
      varying vec3 w,col,m,grain;
      varying float type;
      void main(){
        vec3 normal=gl_FrontFacing?m:-m;
        vec3 v=normalize(cameraPosition-w);
        vec2 uv=vec2(grain.x+grain.z*.76,grain.y+grain.z*.49);
        vec4 flakes=texture2D(dust,uv*.075);
        float surface=.86+.21*flakes.x+.076*flakes.z;
        float lit=dot(normal,sun);
        vec3 tint=col;
        if(type<.5){
          float fibre=texture2D(dust,vec2(uv.x*.13,uv.y*.91+flakes.g*.021)).g;
          surface*=.71+.44*fibre+.16*flakes.w;
        }else if(type>1.5&&type<3.5){
          surface*=.85+.27*texture2D(dust,uv*.58).x;
          lit=.5+.36*abs(lit);
        }
        float ambient=.53+.15*normal.y;
        vec3 diffuse=tint*surface*(mix(vec3(.73,.83,1.06),haze,.22)*ambient+
                light*(.17+.74*max(.0,lit)))*power;
        float rim=pow(1.-sat(dot(normal,v)),3.);
        diffuse+=light*rim*max(.0,lit)*.12;
        if(type<.5){
          float spec=pow(sat(dot(normal,normalize(v+sun))),28.);
          diffuse+=light*spec*.24*surface;
          diffuse*=.53+.47*smoothstep(.0,.64,abs(w.y));
        }
        if(type>3.5&&type<4.5)diffuse=col*(1.15+.075*sin(time*3.6+w.x));
        if(type>1.5&&type<2.5){
          vec2 cord=vec2(grain.z,grain.y-5.71-grain.z*.29);
          float d=length(cord);
          float a=atan(cord.y,cord.x);
          float edge=fwidth(d)+.003;
          float disc=(1.-smoothstep(.90,.90+edge,d));
          float lines=1.-smoothstep(.038,.038+edge,abs(d-1.024));
          float woven=smoothstep(.21,.26,sin(a*4.+d*4.)+.45)*smoothstep(.23,.29,d)*(1.-smoothstep(.72,.81,d));
          vec3 pigment=vec3(.41,.123,.048);
          diffuse*=.81+.055*cos(grain.z*12.+flakes.x);
          if(col.r>.62&&col.g>.55&&grain.y>3.){
            diffuse=mix(diffuse,pigment*power,sat(disc+lines)*(1.-woven)*.75);
          }
        }
        if(type>4.5&&type<5.5){
          vec2 uv0=(w.xy+w.z*vec2(.22,.54))*.013;
          float leaves=.36*texture2D(dust,uv0*.31).g+.37*texture2D(dust,uv0).b+.27*texture2D(dust,uv0*3.43).a;
          if(leaves<.434)discard;
          diffuse=tint*(.37+1.6*(leaves-.4))*(.85+.21*lit)*power;
        }
        if(type>5.5&&type<6.5){
          vec4 clods=texture2D(dust,grain.xz*.009);
          vec4 grit=texture2D(dust,grain.xz*.067);
          float mud=.32*clods.x+.41*grit.y+.24*flakes.a;
          float rut=1.-smoothstep(.09,.47,abs(abs(grain.z)-.86));
          float shade=.4+.84*mud+.28*grit.z-.29*rut;
          diffuse*=shade;
          float wet=(1.-smoothstep(.6,1.,power))*smoothstep(.27,.72,clods.g+rut*.17-grit.x*.18);
          diffuse=mix(diffuse,zenith*.62+haze*.53,wet*.78);
          diffuse+=wet*.49*pow(max(.0,dot(normal,normalize(v+sun))),38.);
        }
        if(type>6.5){
          vec2 b=vec2((grain.x+grain.z)*1.52,grain.y*3.94);
          b.x+=mod(floor(b.y),2.)*.5;
          vec2 gap=min(fract(b),1.-fract(b));
          float joint=smoothstep(.0,.052,min(gap.x,gap.y)+fwidth(b.y)*.07);
          float dirt=texture2D(dust,floor(b)/256.).r;
          diffuse*=.62+.51*joint+.25*(dirt-.5);
        }
        if(glow>.01){
          vec2 d=vec2(w.z+25.,w.y-3.);
          diffuse+=glow*vec3(.79,.254,.04)*exp(-.13*length(d))*(.5+.4*fract(sin(w.x)*.1)+.22*sin(w.x*.51+time*8.));
        }
        gl_FragColor=film(air(w,diffuse),1.);`+end
  });
  // Batch arbitrary solid pieces with distinct pigments in a single draw.
  function batch(){
    const positions=[],colors=[],indices=[],flow=[];
    function face(c,a,b,d,e,type=0){
      const j=positions.length/3;
      function at(p){positions.push(p[0],p[1],p[2]);colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255);flow.push(type,p[3]||0,p[4]||0);}
      at(a);at(b);at(d);indices.push(j,j+1,j+2);
      if(e){at(e);indices.push(j,j+2,j+3);}
    }
    function box(c,x,y,z,w,h,l,type=0){
      const p=(a,b,d)=>[x+a*w*.5,y+b*h*.5,z+d*l*.5];
      for(const s of [-1,1]){
        face(c,p(s,-1,-1),p(s,1,-1),p(s,1,1),p(s,-1,1),type);
        face(c,p(-1,s,-1),p(1,s,-1),p(1,s,1),p(-1,s,1),type);
        face(c,p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s),type);
      }
    }
    function rod(c,a,b,r,n=5,tip=r,type=0,cap=false){
      const axis=vector(...b).sub(vector(...a)).normalize();
      const side=vector(0,abs(axis.y)>.92?0:1,abs(axis.y)>.92?1:0).cross(axis).normalize();
      const up=axis.cross(side);
      const pt=(o,i,w)=>{let x=cos(i*tau/n)*w,y=sin(i*tau/n)*w;return add(o,side.x*x+up.x*y,side.y*x+up.y*y,side.z*x+up.z*y)};
      let m=pt(a,0,r),k=pt(b,0,tip);
      for(let j=1;j<=n;j++){
        const p=pt(a,j,r),q=pt(b,j,tip);
        face(c,m,k,q,p,type);if(cap)face(c,b,k,q,null,type);
        m=p;k=q;
      }
    }
    function mesh(parent,x=0,y=0,z=0){
      const g=new T.BufferGeometry();
      for(const [name,list] of [['position',positions],['tone',colors],['travel',flow]])g.setAttribute(name,new T.Float32BufferAttribute(list,3));
      g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
      const obj=new T.Mesh(g,diffuse);obj.position.set(x,y,z);parent.add(obj);return obj;
    }
    return {face,box,rod,mesh};
  }
  return {T,U,batch,common,end,noise};
}
