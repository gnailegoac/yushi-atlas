import {add,mix,sin,cos,PI,tau,abs} from './atelier.js';

export const deck=.98;
// A punt with a woven awning or a tall river carrier with a second sail.
// The deck uses true cross-sections, relief seams and tapered, rising ends.
export function boat(M,parent,style,red,lite=false){
  const {T,batch}=M,g=new T.Group();parent.add(g);
  const {face,rod,box,mesh}=batch();
  const wood=0x775139,trim=0xc09862,tar=0x2f2522,paint=red?0x9f3a23:0x27545c;
  const rails=[[-6.17,.81,.91],[-5.73,1.23,.43],[-4.45,1.61,.085],[-2.51,1.79,0],
    [1.81,1.76,0],[3.85,1.5,.076],[5.36,.99,.27],[6.47,.43,.69],[6.94,.094,1.11]];
  const skin=([x,w,h],s,u,e=0)=>[x*(.91+.09*u),-.48+(1.46+h)*u,s*(e+w*(.53+.47*(2*u-u*u)))];
  const plank=[0x29211d,0x48332a,0x634230,0x70482f,0x59372a,0x77513a];
  for(let j=1;j<rails.length;j++){
    const a=rails[j-1],b=rails[j];
    for(const s of [-1,1]){
      for(let k=0;k<6;k++){
        const u=k/6,v=(k+1)/6;
        face(plank[k],skin(a,s,u),skin(a,s,v),skin(b,s,v),skin(b,s,u));
        if(!lite&&k>1)rod(tar,skin(a,s,u,.013),skin(b,s,u,.013),.019,3);
      }
      for(const [u,v,c,e] of [[.69,.77,tar,.012],[.76,.78,trim,.016],[.83,1,paint,.022],[.94,.96,trim,.025]]){
        face(c,skin(a,s,u,e),skin(a,s,v,e),skin(b,s,v,e),skin(b,s,u,e));
      }
      const p=skin(a,s,1),q=skin(b,s,1);
      rod(trim,p,q,.068,5);
      let h=style==='tall'?.51:.29;
      rod(wood,add(p,0,h,0),add(q,0,h,0),.049,4);
      if(!lite)rod(trim,add(p,0,h+.031,0),add(q,0,h+.031,0),.017,3);
      const count=lite?1:Math.ceil((b[0]-a[0])/.91);
      for(let k=0;k<count;k++){
        const b0=p.map((v,i)=>mix(v,q[i],k/count));
        rod(wood,add(b0,0,-.21,0),add(b0,0,h+.09,0),.072,5,.057,0,true);
        if(!lite)rod(trim,add(b0,0,h+.04,0),add(b0,0,h+.11,0),.073,6,.053,1,true);
      }
    }
    const count=lite?1:Math.ceil((b[0]-a[0])/.28);
    for(let k=0;k<count;k++){
      const edge=(u,s)=>[mix(a[0],b[0],u),deck,s*mix(a[1],b[1],u)];
      const lo=k/count,hi=(k+1)/count;
      face([0x92684a,0xa17755,0x825b40,0x8a6446][(k+j)%4],edge(lo,-1),edge(lo,1),edge(hi,1),edge(hi,-1));
      if(!lite)face(tar,add(edge(lo,1),0,.003,0),add(edge(lo,-1),0,.003,0),
        add(edge(lo,-1),.014,.003,0),add(edge(lo,1),.014,.003,0));
    }
  }
  for(const edge of [rails[0],rails.at(-1)]){
    face(wood,skin(edge,-1,0),skin(edge,-1,1),skin(edge,1,1),skin(edge,1,0));
    rod(paint,skin(edge,-1,1),skin(edge,1,1),.13);
  }
  function line(a,b,sag,r=.016){
    let p=a;
    const n=lite?2:7;
    for(let i=1;i<=n;i++){
      const t=i/n,q=a.map((v,j)=>mix(v,b[j],t)-(j===1?sag*sin(PI*t):0));
      rod(0xba9e71,p,q,r,3);p=q;
    }
  }
  function flag(x,h,z,l){
    rod(tar,[x,deck,z],[x,h+.09,z],.048,5,.035);
    const pt=(u,v)=>[x-l*u,h-l*.33*v,z,u*l*.49,u*2.12];
    for(let i=0;i<12;i++){
      const a=i/12,b=(i+1)/12;
      for(const [lo,hi,c] of [[0,.08,trim],[.08,.92,paint],[.92,1,trim]])face(c,pt(a,lo),pt(b,lo),pt(b,hi),pt(a,hi),3);
    }
  }
  function canvas(x,h,size){
    rod(tar,[x,deck,0],[x,h+.3,0],.135,8,.072,0,true);
    flag(x,h+.45,0,2.67*size);
    const panel=(u,v)=>{
      const z=(u-.5)*(5.2-.77*v)*size;
      return [x+z*.64+.036*size*abs(sin(PI*v*8)),h-(1-v)*(h-2.65)+z*.29,z,
        size*sin(u*PI)*(.37+.54*sin(PI*v)),v*2.4];
    };
    for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8;
      for(let i=0;i<10;i++){
        const u=i/10,v=(i+1)/10;
        for(const f of [0,1]){
          const lo=a+f*.0625,hi=lo+.0625;
          const c=i===0||i===9||(!j&&!f)||j===7&&f?paint:[0xe3c58f,0xe0bd83,0xdaba86,0xedd09d][(i+j)%4];
          face(c,panel(u,lo),panel(v,lo),panel(v,hi),panel(u,hi),2);
        }
        for(const s of [-1,1]){
          const strut=(u,h)=>{const p=panel(u,h);p[0]+=.032*s;return p;};
          face(tar,strut(u,a),strut(v,a),strut(v,a+.008),strut(u,a+.008),2);
        }
      }
    }
    for(const s of [-1,1]) {
      line([x,h+.08,0],[x+s*3.2,1.3,1.29],.22);
      line([x,h+.09,0],[x+s*3.2,1.3,-1.26],.2);
      if(!lite)for(const y of [1.31,1.53,2.96,h-.37])rod(trim,[x,y,0],[x,y+.061,0],.152,8);
    }
  }
  if(style!=='punt')canvas(.35,8.77,1);
  if(style==='tall')canvas(-3.34,6.64,.67);
  const front=style==='punt'?.36:-.84;
  if(style!=='tall'){
    function arch(x,i){let a=i*PI/14;return [x,1.42+1.44*sin(a),1.32*cos(a)];}
    for(let i=0;i<14;i++){
      face(i%2?0x9c7445:0xb18b59,arch(-4.94,i),arch(front,i),arch(front,i+1),arch(-4.94,i+1));
      for(const x of [-4.94,-3.91,-2.79,-1.82,front])rod(tar,arch(x,i),arch(x,i+1),.034,4);
    }
    for(const s of [-1,1])box(wood,(front-4.94)/2,1.22,1.32*s,front+4.94,.47,.061);
    for(const x of [-4.84,front])for(const s of [-1,1]){
      rod(tar,[x,2.39,s*.98],[x,1.95,s*.98],.012,3);
      rod(0xffb857,[x,1.76,s*.98],[x,2.04,s*.98],.116,7,.117,4,true);
      for(const y of [1.74,2.04])rod(tar,[x,y,s*.98],[x,y+.036,s*.98],.12,7);
    }
  }
  flag(-5.57,3.95,.43,1.91);
  if(!lite){
    for(const x of [-4.1,-3.3,-2.5]){
      rod(0x855331,[x,deck,.51],[x,1.71,.51],.365,11,.31,0,true);
      for(const y of [1.06,1.52])rod(tar,[x,y,.51],[x,y+.066,.51],.374,11);
    }
    for(const s of [-1,1]){
      rod(wood,[5.3,deck,.61*s],[5.3,1.68,.61*s],.12,6,.097,0,true);
      for(let i=0;i<5;i++)rod(0xbd9d67,[5.3,1.25+i*.05,.61*s],[5.3,1.29+i*.05,.61*s],.133,8);
    }
    for(let i=0;i<3;i++) {
      let p;
      for(let j=0;j<=22;j++){
        const r=.44-.074*i,q=[4.39+cos(j*tau/22)*r,1.02,.44+sin(j*tau/22)*r];
        if(p)rod(0xb58f5d,p,q,.033,4);p=q;
      }
    }
  }
  mesh(g);return g;
}

export function paddle(M,parent){
  const {box,rod,mesh}=M.batch();
  rod(0x986435,[0,0,-.42],[0,0,2.79],.031,8,.049,0,true);
  box(0x714126,0,0,2.55,.19,.05,.79);
  box(0xb28858,0,.031,2.59,.047,.021,.72);
  return mesh(parent);
}
export function trail(M,parent){
  const {T,U,common,end}=M;
  const g=new T.PlaneGeometry(19,7);
  g.rotateX(-PI/2);
  const mat=new T.ShaderMaterial({uniforms:U,depthWrite:false,transparent:true,
    vertexShader:`varying vec2 coords;
    void main(){coords=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:common+`
    varying vec2 coords;
    void main(){
      vec2 p=vec2(coords.x,abs(coords.y-.5));
      float side=.473-p.x*.263-.213*smoothstep(.81,1.,p.x);
      vec2 uv=vec2(p.x+time*.119,p.y);
      float n=texture2D(dust,uv*vec2(.43,.14)).x;
      float m=texture2D(dust,uv*vec2(1.27,.6)).g;
      float foam=sat(1.-abs(p.y-side+.052*(n-.5))/(.018+.12*(1.-p.x)));
      float hull=(1.-smoothstep(.16,.26,p.y)) *smoothstep(.12,.51,p.x)*(1.-smoothstep(.8,1.,p.x));
      float mist=(1.-smoothstep(.075,.39,p.y))*(1.-smoothstep(.25,.49,p.x));
      float wake=foam*smoothstep(.12,.73,n*.7+.3*m)*.85+.41*mist*n*m;
      gl_FragColor=film(mix(vec3(.043,.061,.083),haze+.25,sat(wake*2.6)),sat(wake+hull*.61)*smoothstep(0.,.38,p.x)*(1.-smoothstep(.947,1.,p.x)));`+end
  });
  const w=new T.Mesh(g,mat);w.position.set(-2.99,.086,0);parent.add(w);return w;
}
