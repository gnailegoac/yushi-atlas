import {solids,weave,dice} from './geometry.js';

// The gate has a carriageway on the central axis. The camp, council and
// stalls all leave space in front for the actors and the moving lens.
export function places(T,scene){
  const {sin,cos,PI,abs}=Math,rand=dice(5127);
  const sets={};
  const red=0x9e3327,lacquer=0x64211e,dark=0x40252c,beam=0x734432,cedar=0xa96943;
  const gilt=0xe4af50,tile=0x304653,slate=0x425763,jade=0x17686a,stone=0xb98863;
  const ochre=0xf8ca79,linen=0xffe3ac,brick=0xb86c46;
  const roof=(b,x,y,z,w,h,d)=>{
    b.wedge(dark,x,y-.093,z,w,.216,d);
    b.wedge(jade,x,y-.221,z,w-.65,.122,d-.5);
    b.wedge(gilt,x,y-.167,z,w-.23,.051,d-.16);
    const top=w*.66;
    for(let i=0;i<8;i++){
      const v=i/8,u=(i+1)/8;
      const W=f=>w-(w-top)*f,D=f=>d-(d-.16)*f,H=f=>h*(.48*f+.52*f*f);
      b.wedge(i%2?tile:slate,x,y+(H(v)+H(u))*.5,z,W(v)+.075,H(u)-H(v)+.036,D(v)+.086,W(u),D(u));
    }
    for(let j=-1;j<=1;j+=2)for(let k=-1;k<=1;k+=2){
      const edge=i=>[x+j*(w-(w-top)*i)*.5,y+h*(.48*i+.52*i*i)+.075,z+k*(d-(d-.16)*i)*.5];
      for(let n=0;n<6;n++)b.pole(slate,edge(n/6),edge((n+1)/6),.092);
      b.pole(gilt,edge(0),[x+j*(w*.5+.23),y+.27,z+k*(d*.5+.16)],.062);
    }
    b.wedge(slate,x,y+h+.062,z,top+.23,.17,.24);
    for(const s of [-1,1]){
      b.wedge(tile,x+s*top*.5,y+h+.238,z,.516,.326,.234,.217,.176,s*.145);
      b.oval(gilt,x+s*(top*.5+.153),y+h+.439,z,.099,.128,.101);
    }
    for(let i=0;i<w-.6;i++){
      for(const s of [-1,1]){
        b.wedge(red,x-w*.5+.61+i,y-.392,z+s*(d*.5-.546),.475,.297,.528,.627,.841);
        b.wedge(gilt,x-w*.5+.61+i,y-.435,z+s*(d*.5-.253),.116,.105,.105);
      }
    }
  };
  function pavilion(b,x,y,z,w,d,floors=1){
    for(let j=0;j<floors;j++){
      const y0=y+3.47*j;
      b.wedge(dark,x,y0+.125,z,w+.87,.25,d+.57);
      b.wedge(0xe8b374,x,y0+1.43,z,w-.72,2.64,d-.69);
      for(const side of [-1,1]){
        for(let i=0;i<=w;i++){
          const X=x-w*.5+i,Z=z+side*d*.5;
          b.drum(i%2?lacquer:red,X,y0+1.382,Z,.147,2.761,.142,8);
          b.wedge(dark,X,y0+2.52,Z,.302,.126,.299);
          if(i<w){
            b.wedge(jade,X+.5,y0+1.45,Z-side*.29,.82,1.452,.069);
            for(let k=0;k<4;k++)b.wedge(beam,X+.234+k*.182,y0+1.45,Z-side*.203,.048,1.492,.039);
          }
        }
        for(const v of [.37,.56,1.724,2.279,2.43])b.wedge(red,x,y0+v,z+side*d*.5,w+.14,.073,.133);
        b.wedge(red,x+side*w*.5,y0+1.469,z,.174,2.406,d);
      }
      roof(b,x,y0+2.96,z,w+1.95,1.36,d+1.85);
      w-=2;d-=1.22;
    }
  }
  function post(b,x,y,z,h){
    b.drum(red,x,y+h/2,z,.25,h,.218);
    for(const [v,r,l,c] of [[0,.343,.288,dark],[.28,.292,.074,gilt],[.32,.271,.039,slate],[h-.64,.274,.062,gilt],[h-.21,.298,.316,jade]]){
      b.drum(c,x,y+v,z,r,l);
    }
  }
  function gate(b){
    for(const s of [-1,1]){
      b.wedge(stone,s*30.94,2.987,0,55.88,5.984,6,54.66,4.239);
      b.wedge(0x826052,s*30.94,.38,0,55.96,.77,6.01,55.84,5.8);
      b.wedge(0xb6774a,s*30.94,5.948,0,54.834,.25,4.554);
      for(let i=0;i<36;i++){
        for(const side of [-1,1]){
          const x=s*(3.92+1.562*i),z=side*2.021;
          b.wedge(stone,x,6.28,z,1.56,.51,.364);
          b.wedge(0xb77e55,x,6.718,z,.81,.523,.413);
          b.wedge(0x67433d,x,6.97,z,.842,.076,.451);
        }
      }
      for(let j=0;j<3;j++)pavilion(b,s*(8.23+j*6.64),0,-14-5*(j%2),5,4);
      pavilion(b,s*16.34,6.054,0,7,3,2);
      for(const z of [-2.612,2.612])post(b,s*3.16,0,z,5.56);
      for(const z of [-2.857,2.857]){
        b.wedge(red,s*3.943,2.542,z,1.354,5.08,.373);
        for(let i=0;i<7;i++)for(let j=-1;j<=1;j++)
          b.oval(gilt,s*3.943+.366*j,.462+.698*i,z+Math.sign(z)*.184,.076,.078,.077,6,4);
      }
    }
    b.wedge(beam,0,5.752,0,9.841,1.228,6.26);
    b.wedge(red,0,5.318,0,9.288,.37,6.353);
    b.wedge(jade,0,5.569,0,8.954,.142,6.457);
    b.wedge(gilt,0,5.653,0,9.624,.05,6.466);
    for(const s of [-1,1]){
      b.wedge(gilt,0,5.978,s*3.294,2.81,.818,.162);
      b.wedge(dark,0,5.978,s*3.319,2.693,.725,.162);
      for(let i=-3;i<=3;i++){
        const p=(x,y)=>[i*.37+x,5.98+y,s*3.404];
        b.face(gilt,p(0,.184),p(.132,0),p(0,-.184),p(-.132,0));
      }
    }
    for(const s of [-1,1]){
      const x=4.614*s;
      b.pole(dark,[x-.672,5.164,-3.48],[x+.672,5.164,-3.48],.041);
      for(const q of [-1,1]){
        b.oval(gilt,x+q*.712,5.164,-3.48,.067,.067,.067);
        b.pole(gilt,[x+q*.316,5.166,-3.48],[x+q*.316,5.448,-2.717],.042);
      }
    }
    pavilion(b,0,6.31,0,13,4.9,2);
  }
  function yurt(b,x,z,h,side=1,tint=linen){
    b.drum(tint,x,h*.915,z,h*2.492,h*1.831,h*2.469,32);
    b.drum(tint,x,2.313*h,z,h*2.557,h*.996,h*.725,32);
    for(const [y,r,t,c] of [[.11,2.514,.214,dark],[.34,2.519,.066,red],[1.51,2.502,.186,jade],
      [1.694,2.521,.056,gilt],[1.787,2.587,.117,red],[2.838,.752,.122,beam],[2.978,.728,.157,red]]){
      b.drum(c,x,h*y,z,r*h,t*h,r*h,32);
    }
    for(let i=0;i<24;i++){
      const a=i*PI/12,u=cos(a),v=sin(a);
      b.pole(beam,[x+2.51*h*u,.19*h,z+2.51*h*v],[x+2.51*h*u,1.81*h,z+2.51*h*v],.017*h);
      b.pole(cedar,[x+2.567*h*u,1.845*h,z+2.567*h*v],[x+.68*h*u,2.875*h,z+.68*h*v],.019*h);
      const p=(a,y)=>[x+2.531*h*cos(a),h*y,z+2.531*h*sin(a)];
      b.face(gilt,p(a,1.59),p(a+.081,1.504),p(a,1.415),p(a-.081,1.504));
    }
    const Z=z+2.46*h*side;
    b.wedge(beam,x,.844*h,Z,1.39*h,1.764*h,.216*h);
    b.wedge(0x332132,x,.801*h,Z+.091*side,1.163*h,1.593*h,.188*h);
    for(const s of [-1,1]){
      b.wedge(red,x+.49*h*s,.862*h,Z+.184*side,.414*h,1.618*h,.082*h,.165*h,.079*h,s*.123*h);
    }
    b.wedge(ochre,x,1.753*h,Z+.157*side,1.421*h,.092*h,.169*h);
  }
  function camp(b){
    yurt(b,-1.031,-4.15,1.14);
    yurt(b,5.034,-6.322,1.18,1,0xc79f76);
    yurt(b,-8.15,-1.724,.974);
    for(let j=0;j<7;j++)yurt(b,7.33*(j-3),-13.514-4*cos(j*2),.91+.338*rand());
    for(let j=0;j<13;j++){
      const a=PI*j/6.5;
      b.oval(0x633f3c,1.294+.56*cos(a),.082,1.1+.56*sin(a),.142,.13,.163,7,4,.31);
      b.pole(0x402126,[1.294+.428*cos(a),.061,1.1+.428*sin(a)],[1.18,.39,1.1],.074);
    }
  }
  function city(b){
    for(let i=0;i<54;i++){
      const x=-15.36-rand()*28,z=rand()*58-28,h=2.4+4.38*rand(),w=3.2+3.1*rand();
      b.wedge(i%2?brick:stone,x,h/2,z,w,h,w,w-.375,w-.458);
      b.wedge(0xe7a862,x,h,z,w-.2,.213,w-.222);
      for(let j=0;j<3;j++)b.wedge(0x4f3536,x+w/2-.088,h-1.286,z+j-1,.089,.92,.473,.091,.332);
      if(i%6===0){
        b.drum(stone,x,h+1.32,z,1.59,2.68,1.381,14);
        b.drum(ochre,x,h+2.692,z,1.579,.25,1.579,14);
        for(let j=0;j<10;j++)b.wedge(brick,x+1.313*cos(PI*j/5),h+2.981,z+1.313*sin(PI*j/5),.412,.47,.449);
      }
    }
  }
  function council(b){
    city(b);
    for(let i=0;i<6;i++){
      const h=rand()*1.76+.712,z=-4.28+rand()*8;
      b.drum(beam,-8+.39*i,h*.5,z,.097,h,.137,8);
      for(let j=0;j<5;j++)b.oval(0x628d45,-8+cos(j*4.13)*.4+.39*i,h+.16*sin(j),z+.47*sin(j),.59,.968,.672,8,5,.192);
    }
    b.wedge(0x743646,.21,.012,.247,3.91,.024,4.56);
    for(const s of [-1,1])for(let i=0;i<3;i++){
      b.wedge(i%2?jade:ochre,.21+s*(1.74-.05*i),.026,.247,.043,.009,4.416);
      b.wedge(i%2?jade:ochre,.21,.026,.247+s*(2.148-.05*i),3.67,.008,.029);
    }
  }
  function market(b){
    city(b);
    const silk=[0x1a777c,0xb9442e,0xe48534,0xa65264,0xe4b558,0x4c506e];
    for(let k=0;k<9;k++){
      const X=k===0?0:(k%2?1:-1)*(3.614+rand()*3.36),Z=k===0?-3.59:2.64-Math.floor((k-1)/2)*5;
      for(const s of [-1,1]){
        for(const a of [-1,1])b.drum(beam,X+1.973*s,1.421,Z+a*1.556,.054,2.84,.044,9);
        b.wedge(beam,X,2.813,Z+s*1.543,4.213,.087,.111);
        b.wedge(beam,X+1.974*s,2.813,Z,.111,.087,3.151);
      }
      for(let i=0;i<16;i++){
        const x=X-2.271+i*.284,c=i%4<2?linen:silk[k%6];
        const p=(s,u)=>[x+.283*s,2.763+.883*(1-u)**1.443-.123*sin(u*PI),Z+.037+1.898*u];
        for(const v of [-1,1])for(let j=0;j<6;j++){
          const q=(s,u)=>{const a=p(s,u);a[2]=Z+(a[2]-Z)*v;return a};
          b.face(c,q(0,j/6),q(1,j/6),q(1,(j+1)/6),q(0,(j+1)/6));
        }
        b.face(c,p(0,1),p(1,1),[x+.142,2.434,Z+1.936]);
      }
      b.wedge(cedar,X,.397,Z+.87,3.871,.763,1.06);
      b.wedge(beam,X,.814,Z+.87,3.995,.116,1.113);
      for(let i=0;i<11;i++){
        const x=X-1.65+.32*i,y=.921+rand()*.143;
        b.drum(silk[(i+3*k)%6],x,y,Z+.852,.144,.383,.151,10);
        b.drum(ochre,x,y+.139,Z+.852,.153,.038,.153,10);
        b.drum(beam,x,y+.207,Z+.852,.072,.029,.072,10);
      }
    }
    for(let i=0;i<5;i++){
      const x=1.444+.111*i,z=-1.385+.088*sin(i);
      b.pole(0xb5af48,[x,.013,z],[x+.23,2.242+.169*sin(i),z],.045);
      for(let j=1;j<7;j++)b.drum(0x6f722d,x+.03*j,.328*j,z,.052,.038);
    }
  }
  function hall(b){
    b.wedge(0x74422b,0,-.026,0,23,.206,27);
    for(let i=-27;i<=27;i++)b.wedge(0x59322d,i*.417,.077,0,.012,.009,26.722);
    b.wedge(0x972b21,0,.081,0,3.473,.019,20);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)b.wedge(j===1?dark:gilt,s*(1.514+.063*j),.093,0,.05,.005,20);
      for(let j=0;j<7;j++)post(b,s*3.954,.07,-9.7+3.4*j,6.275);
      for(let j=0;j<16;j++){
        const z=-11.343+j*1.56;
        b.wedge(s===1?0xc58039:0xeeb655,s*7.717,2.723,z,.312,5.456,1.592);
        for(let k=0;k<5;k++)b.wedge(lacquer,s*7.506,2.759,z-.63+k*.323,.188,5.440,.047);
      }
      for(let j=0;j<14;j++)b.wedge(lacquer,s*7.451,.233+j*.388,0,.137,.064,25);
    }
    for(let i=0;i<7;i++){
      const z=-9.7+3.4*i;
      b.wedge(jade,0,5.854,z,16.13,.442,.591);
      b.wedge(gilt,0,5.624,z,16.13,.083,.61);
      b.wedge(red,0,6.331,z,16.13,.576,.76);
    }
    b.wedge(0x341f25,0,6.882,0,18,.405,26.59);
    // An abstract gilt screen marks the court, without a historical portrait.
    for(let j=0;j<5;j++)b.wedge(j%2?lacquer:brick,0,.204+.163*j,-6.184,8.291-.416*j,.177,5.784-.468*j);
    b.wedge(lacquer,0,3.294,-8.18,18.122,6.631,.472);
    for(let j=-3;j<=3;j++){
      b.wedge(0x6c2b27,j*1.223,2.842,-6.524,1.203,4.293,.271);
      b.wedge(gilt,j*1.223+.58,2.867,-6.361,.062,4.294,.042);
    }
    for(let j=0;j<64;j++){
      const p=(k,r)=>[r*cos(PI*k/32),3.186+r*sin(PI*k/32),-6.302];
      b.face(gilt,p(j,1.313),p(j+1,1.313),p(j+1,.97),p(j,.97));
      b.face(0xe6953c,p(j,.92),p(j+1,.92),p(0,0));
      if(j%2===0)b.face(ochre,p(j,1.354),p(j+1,1.354),p(j+.5,1.798));
    }
  }
  for(const [k,build] of Object.entries({gate,camp,council,market,hall})){
    const b=solids(T);build(b);
    sets[k]=b.mesh();scene.add(sets[k]);
  }
  const flame=new T.PointLight(0xff7029,1.65,7.26,1.67);scene.add(flame);flame.position.set(1.31,.831,1.119);
  const pennants=[];
  for(const side of [-1,1]){
    const sheet=weave(T,14,22,0xc02c1d,gilt);
    sheet.mesh.position.set(side*4.614,5.142,-3.396);
    scene.add(sheet.mesh);pennants.push(sheet);
  }
  const fire=[];
  const glow=new T.MeshBasicMaterial({color:0xff8532});
  for(let i=0;i<11;i++){
    const g=new T.SphereGeometry(.133,10,12),p=g.attributes.position;
    for(let k=0;k<p.count;k++){
      const h=p.getY(k)/.133,scale=.82-.716*h;
      p.setXYZ(k,p.getX(k)*scale+.028*h*h,p.getY(k),p.getZ(k)*scale);
    }
    const o=new T.Mesh(g,i%2?glow:new T.MeshBasicMaterial({color:0xffdf84}));
    scene.add(o);fire.push(o);
  }
  function show(t,key){
    for(const name in sets)sets[name].visible=name===key;
    for(const sheet of pennants){
      sheet.mesh.visible=key==='gate';
      if(sheet.mesh.visible)sheet.bend((u,v)=>{
        const shift=sin(5.1*t-7.4*v);
        return [1.041*(u-.5)+v*(.127+.126*shift),-v*(2.248+.381*(1-abs(2*u-1)))+.129*v*shift,
          -.127-.17*v+.092*sin(13*u+4*v+4*t)+v*.166*sin(4*t+4*u-7*v)];
      });
    }
    flame.intensity=key==='camp'?3.84+.57*cos(21*t)+.26*cos(45*t):0;
    for(let i=0;i<fire.length;i++){
      const o=fire[i];o.visible=key==='camp';
      const f=.41+.073*cos(8*t+i)+.172*sin(13*t+i*13.20);
      o.position.set(1.294+.218*cos(i*2.4),.247+f*.547,1.1+.19*sin(i*2.4));
      o.scale.y=4.513*f;o.rotation.z=.217*sin(t*9+i);
    }
  }
  return {show};
}
