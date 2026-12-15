#!/usr/bin/env node
// Original procedural sound effects for the three historical films.
// node tools/reels-foley.cjs [chibi|zhang-qian|galileo]
// Optional environment overrides: FFMPEG, FOLEY_DIR. No samples are used.
// All event times are on the absolute 24 fps film clock, in seconds.
'use strict';
const fs=require('node:fs');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
const {spawnSync}=require('node:child_process');
const ffmpeg=process.env.FFMPEG || 'ffmpeg';
const folder=process.env.FOLEY_DIR || join(tmpdir(),'yushi-masters');
const {PI,sin,cos,exp,sqrt,floor,max,min,round}=Math;
const tau=PI*2,rate=44100;
const smooth=x=>{x=max(0,min(x,1));return x*x*(3-2*x)};
const decibels=x=>20*Math.log10(max(x,1e-10));

// Locate contact events by following unwrapped motion phase. Resolve a
// landing to a fraction of a frame, including during changes of speed.
function contacts(start,end,turns,land){
  let previous=turns(0);
  for(let j=1;j<=Math.ceil((end-start)*240);j++){
    const t=j/240,next=turns(t);
    if(floor(next)>floor(previous)){
      const sec=start+(j-1+(floor(next)-previous)/(next-previous))/240;
      if(sec<end)land(sec,floor(next));
    }
    previous=next;
  }
}

function studio(duration,seed){
  const tape=new Float32Array(rate*duration);
  const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const vary=(lo=.88,hi=1.12)=>lo+(hi-lo)*rng();
  const bands=new Map(),size=1<<17;
  // Constant peak-gain biquad with gain matched to unit RMS. Each layer
  // starts at an independent offset to avoid correlated noise cancellation.
  function band(freq,q){
    const key=freq+':'+q;
    if(bands.has(key))return bands.get(key);
    const w=tau*freq/rate,a=sin(w)/(2*q);
    const b=a/(1+a),d=2*cos(w)/(1+a),e=(a-1)/(a+1);
    const data=new Float32Array(size);
    let x1=0,x2=0,y1=0,y2=0,sum=0;
    for(let i=0;i<size;i++){
      const x=rng()-.5,y=b*(x-x2)+d*y1+e*y2;
      data[i]=y;sum+=y*y;x2=x1;x1=x;y2=y1;y1=y;
    }
    const k=sqrt(size/sum);
    for(let i=0;i<size;i++)data[i]*=k;
    bands.set(key,data);
    return data;
  }
  function hiss(at,dur,freq,gain,attack=.09,q=.87){
    const p=round(at*rate),n=round(dur*rate),source=band(freq,q),offset=floor(size*rng());
    const m=max(1,n*attack),decay=1/max(1,n-m);
    for(let i=max(-p,0);i<n&&p+i<tape.length;i++){
      const env=i<m?i/m:1-(i-m)*decay;
      tape[p+i]+=gain*env*env*source[(i+offset)&(size-1)];
    }
  }
  // A damped resonator. Slightly descending modes give wood and leather a
  // short attack while brass and glass keep a stable overtone structure.
  function ring(at,hz,life,gain,drop=.09){
    const p=round(at*rate),n=round(rate*life*6.6);
    let phase=0,tension=drop,amplitude=gain;
    const damping=exp(-1/(life*rate)),fall=exp(-4/(life*rate)),step=tau*hz/rate;
    for(let i=0;i<n&&p+i<tape.length;i++){
      if(p+i>=0)tape[p+i]+=sin(phase)*amplitude*min(1,i/18);
      phase+=step*(1+tension);tension*=fall;amplitude*=damping;
    }
  }
  function bed(a,b,hz,level,speed=.87,q=.7){
    const spacing=.58*speed;
    for(let t=a-speed;t<b;t+=spacing*vary(.81,1.14)){
      const clip=max(a,t),end=min(t+speed*2.43,b);
      if(end>clip+.16)hiss(clip,end-clip,hz,level*vary(.74,1.16),vary(.4,.6),q);
    }
  }
  function wood(t,g,k=1){
    const pitch=k*vary(.96,1.05);
    ring(t,119*pitch,.042,g*.61,.15);
    ring(t,376*pitch,.019,g*.62);
    ring(t,863*pitch,.012,g*.29);
    hiss(t,.028,2350,g*.26,.044);
    hiss(t+.005,.069,668,g*.18);
  }
  function cloth(t,g,length=.36){
    hiss(t,length,644,g*.48,.39);
    hiss(t+.02,length*.71,2040,g*.42,.48);
    hiss(t+.08,length*.42,4170,g*.16,.35);
  }
  function feet(start,end,phase,level,mud=false){
    contacts(start,end,u=>phase(u)/PI,(t,i)=>{
      const g=level*vary(.7,1.15);
      ring(t,i%2?128:114,.032,g*.79,.42);
      hiss(t,.142,270,g*.48,.038,.75);
      hiss(t+.013,.136,mud?1050:1880,g*.24,.1);
      hiss(t+.065,.117,4020,g*(mud?.041:.065),.26);
      if(mud)hiss(t+.127,.145,911,g*.17,.23,1.53);
    });
  }
  function splash(t,g){
    hiss(t-.012,.253,342,g*.39,.11,.64);
    hiss(t,.39,891,g*.51,.17,.59);
    hiss(t+.047,.64,2530,g*.245,.12);
    hiss(t+.16,.54,5610,g*.099,.33);
    for(let i=0;i<19;i++){
      const s=rng()**1.4;
      ring(t+.042+.48*s,vary(690,3360),vary(.005,.019),g*vary(.049,.179)*(1-s),-.54);
    }
  }
  function metal(t,g,f=1000){
    for(const [ratio,amplitude,sec] of [[1,.66,.089],[2.617,.37,.068],[4.36,.125,.052],[6.54,.041,.08]]){
      ring(t,f*ratio,sec*vary(),g*amplitude,.001);
    }
    hiss(t,.024,4230,g*.19,.025);
  }
  function breeze(a,b,amt){
    bed(a,b,148,.0031*amt,1.12);
    bed(a,b,440,.00139*amt,1.79);
    bed(a,b,1730,.00064*amt,2.07);
  }
  function room(a,b){
    bed(a,b,225,.00151,1.31);
    bed(a,b,733,.00069,1.14);
  }
  function print(id){
    const indoor=id==='galileo';
    const trim=indoor?2.7:2.01;
    // Short early reflections, then a low-passed room return. Keep the dry
    // transient for sync and leave the centre of the mix clear for speech.
    const taps=(indoor?[.0281,.0447,.0631,.0884,.1276,.193]:[.0177,.0321,.0788,.1041]).map(t=>round(t*rate));
    const dry=tape.slice();
    let lp=0,peak=0,sum=0;
    for(let i=0;i<tape.length;i++){
      let v=0;
      for(let j=0;j<taps.length;j++)if(i>=taps[j])v+=dry[i-taps[j]]*(j%2?-.67:1)/(1+.38*j);
      lp+=.34*(v-lp);
      const gain=indoor?.221:.127;
      const linear=trim*(dry[i]+gain*lp);
      const output=linear/sqrt(1+34*linear*linear)*min(1,i/(.028*rate),(tape.length-i)/(.32*rate));
      tape[i]=output;peak=max(peak,Math.abs(output));sum+=output*output;
    }
    fs.mkdirSync(folder,{recursive:true});
    const path=join(folder,id+'-foley.mp3');
    const encoded=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','f32le','-ar',String(rate),
      '-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','128k','-write_xing','1',path],
      {input:Buffer.from(tape.buffer),windowsHide:true});
    if(encoded.error)throw encoded.error;
    if(encoded.status!==0)throw new Error(encoded.stderr.toString());
    console.log(id,duration+' s','peak',decibels(peak).toFixed(1),'dBFS, RMS',decibels(sqrt(sum/tape.length)).toFixed(1),'dBFS');
  }
  return {hiss,wood,ring,metal,cloth,feet,splash,bed,breeze,room,print,rng,vary};
}

function caravan(){
  const {hiss,wood,ring,metal,cloth,feet,bed,breeze,room,print,rng,vary}=studio(198,57841);
  // Same stride frequency, hoof offsets and rider seed as drawn/mounts.js.
  function ride(a,b,speed,count,amount,surface='earth',seed=.85){
    const ground=surface==='stone'?1:surface==='snow'?.13:.49;
    const run=smooth((speed-.31)/.57);
    const rate=(.7+speed*.746)*(1-run)+(1.236+speed*.724)*run;
    for(let h=0;h<count;h++)for(let foot=0;foot<4;foot++){
      const front=foot<2,side=foot%2;
      const offset=side*(.5-.368*run)+(front?.239+.148*run:0);
      contacts(a,b,u=>(a+u)*rate+.1573*(seed+h*1.7)-offset,t=>{
        const gain=amount*(h===0?1:h===1?.32:.14)*vary(.72,1.16);
        const g=gain*(front?1:.86);
        const scale=vary(.9,1.07)*(front?1.1:.92);
        ring(t,85*scale,.038,g*.72,.32);
        ring(t+.002,182*scale,.029,g*.63,.18);
        hiss(t,.103,287,g*.39,.072);
        wood(t+.007,g*.68*ground,1.48*scale);
        hiss(t+.016,.079,2190,g*(.057+ground*.149));
        hiss(t+.023,.207,840,g*.137,.14);
        if(!h && foot===1){
          cloth(t+.052,g*.14,.216);
          if(rng()>.68)metal(t+.121,g*.087,1350*vary());
        }
      });
    }
  }
  for(const args of [
    [0,7.22,1,2,.044,'earth',.2],[7.22,9.28,1,2,.043,'earth',.27],
    [9.28,18,.31,3,.02,'earth',1.08],[18,25.83,.31,3,.027,'stone'],
    [25.83,27.09,.31,2,.027,'earth',3],[33.15,36,1,2,.048,'earth',.2],
    [50.7,54,1,2,.048,'earth',.2],[54,59.8,.31,2,.025],
    [66.38,68.15,.31,2,.022],[90,94.91,.21,2,.03,'snow',1.33],
    [101.2,105.07,.31,2,.022,'snow',1.08],[122.96,126,.31,3,.023,'snow'],
    [134.73,139.62,.31,4,.025],[139.62,144,.68,2,.031,'earth',1.9],
    [153.07,158.08,1,3,.032,'earth',1.3],[160.03,162,.68,2,.03,'earth',1.9],
    [162,167.32,.31,4,.03,'stone'],[176.65,180,.31,3,.025,'stone'],
    [180,183.81,.31,4,.02,'earth',1.08],[183.81,186.36,.31,2,.03,'stone'],
    [196.18,198,.68,2,.033,'earth',1.9]
  ])ride(...args);
  for(const span of [[0,36,1.07],[36,54,.88],[54,72,.63],[72,90,.53],[90,97,1.73],[97,108,.57],
    [126,144,1.04],[144,162,.69],[162,173.28,.73],[180,198,1.16]])breeze(...span);
  for(const [a,b,step] of [[36,39.413,4.537],[72,75.62,5.674],[108.32,111.91,6.25],[173.28,176.4,4.78]])
    feet(a,b,u=>step*u,.021);
  room(108,122.96);room(173,176.65);
  for(const t of [10.2,11.97,18.72,36.64,57.28,72.37,73.57,136.26,137.71,163.77,181.57,183.26])
    metal(t,.008,vary(.93,1.15)*892);
  for(const t of [74.24,75.77,77.41,108.23,110.87,132.6,173.36,188.71,189.96,193.18,197.26])
    cloth(t,.018,vary(.47,.89));
  for(const t of [120.12,132.81,173.31])
    for(let i=0;i<6;i++)hiss(t+i*.227,.21,1560,.004,.23);
  for(const t of [15.49,24.66,39.18,45.87,62.4,68.23,75.87,78.14,80.67,82.78,85.94,88.03,
    112.96,114.17,117.13,119.51,123.74,145.07,147.93,151.69,175.83,187.22])
    cloth(t,.009,vary(.34,.84));
  for(const t of [37.446,40.133,62.71,77.84,113.47,119.46,174.92])wood(t,.018,vary());
  bed(54,71.99,836,.00194,.81);
  bed(90,96.08,791,.0032,1.18,1.94);
  print('zhang-qian');
}

function river(){
  const {hiss,wood,ring,cloth,feet,splash,bed,breeze,room,print,rng,vary}=studio(180,7291);
  for(const [a,b] of [[0,18],[36,54],[72,108],[126,144],[153,180]]){
    bed(a,b,276,.00338,.77);
    bed(a,b,1450,.00228,.93);
    bed(a,b,4900,.00074,.69);
    for(let t=a+.14;t<b-.3;t+=vary(.78,1.64)){
      hiss(t,vary(.61,1.15),771,.007,.28,.81);
      if(rng()>.47)wood(t+.11,.009,.78);
    }
  }
  // Both oars have their own stroke, accelerating after the fire is seen.
  // The blade tip falls below y=0 when its pitch reaches about .76 radians.
  for(const [a,b,g] of [[0,10.5,.029],[10.5,18,.01],[47.4,54,.009],[78.97,84.71,.009],
    [84.71,90,.023],[90,98.48,.028],[103,108,.021],[126,132.31,.021]]){
    for(const i of [0,1]){
      const phase=t=>(3.47*t+2.14*max(0,min(t-98,10))+.37*i)/tau;
      const amp=g*(i?.47:1);
      contacts(a,b,u=>phase(a+u)+.25,t=>{
        splash(t,amp*vary());
        wood(t+.013,amp*.58,.84);
        hiss(t+.109,.44,530,amp*.26,.54);
      });
      contacts(a,b,u=>phase(a+u)-.25,t=>splash(t,amp*.49));
    }
  }
  for(const [a,speed,rain] of [[18,1.14,false],[108,1.34,true]]){
    const wheel=u=>(u-9)*speed;
    for(let j=0;j<5;j++){
      const stride=u=>j?5.175*(wheel(u)+1)+j*2.78+(rain?0:2.82*max(0,u-8.4)):
        5.175*(wheel(u)+3.7);
      feet(a,a+18,stride,j?.009:.017,rain);
    }
    // Rim knocks coincide with spoke positions. One revolution also brings
    // a rough spot in the axle past the bearing, with an uneven wood groan.
    contacts(a,a+18,u=>wheel(u)/(.695*tau)*14,t=>wood(t,vary(.006,.019),vary(.59,.93)));
    contacts(a,a+18,u=>wheel(u)/(.695*tau),t=>{
      ring(t,352,.116,.007,.42);hiss(t,.26,526,.008,.34,5.4);
    });
    bed(a,a+18,151,.00418,.38);
    bed(a,a+18,540,.00222,.31);
  }
  feet(62.27,66.19,u=>u*4.58*5.15/3.92,.014);
  for(let i=0;i<5;i++)feet(144,153,u=>u*7.51+i*1.7,i?.011:.018);
  room(54,72);
  for(const t of [55.31,57.21,59.84,62.3,66.31,67.7,69.65])cloth(t,.009);
  for(const t of [57.61,61.731,66.457,68.91])wood(t,.013,1.46);

  // Dry crackle with a distant low-frequency roar and intermittent snaps.
  bed(98.48,108,108,.0095,.61);bed(98.48,108,644,.00437,.32);
  for(let t=98.5;t<107.94;t+=vary(.019,.126)){
    const s=rng()**3;
    hiss(t,.014+s*.026,2860,.004+s*.019,.04);
    if(s>.47){
      ring(t+.001,423*vary(.62,1.97),.015,.023,.36);
      hiss(t+.018,.071,1370,.014,.06);
    }
  }
  for(const t of [98.69,99.39,101.2,102.61,104.3,106.34])
    hiss(t,vary(.51,1.06),183,.014,.31,.81);
  bed(108,126,1510,.00492,.68);
  bed(108,126,4610,.00281,.38);
  for(let i=0;i<463;i++){
    const t=vary(108.03,125.94);
    hiss(t,.043,2840,vary(.001,.0065),.045);
    ring(t,1370*vary(.46,1.81),.011,rng()**3*.013,-.43);
  }
  for(const a of [109.19,110.48,111.87,113.18,116.08,118.95,121.71,124.19])splash(a,.0096);
  for(const [a,b,amt] of [[0,18,.77],[18,36,.72],[36,54,.68],[72,108,1.03],
    [108,126,1.41],[126,144,.82],[144,153,.46],[153,180,.72]])breeze(a,b,amt);
  for(const t of [3.2,6.04,13.98,39.55,42.44,45.94,49.51,73.45,75.01,81.44,91.73,97.63,
    139.13,144.69,148.7,154.46,159.14,164,170.71,174.66])cloth(t,.0084,.64);
  print('chibi');
}

function observatory(){
  const {hiss,wood,ring,metal,cloth,feet,room,bed,breeze,print,vary}=studio(216,8911);
  function book(t,g){
    cloth(t-.12,g*.38,.27);
    wood(t,g*.74,.93);
    hiss(t+.011,.107,1210,g*.44,.083);
    hiss(t+.06,.241,3190,g*.108,.11);
  }
  function travel(a,b,k){
    feet(a,b,u=>{
      const f=u/(b-a),d=.122;
      const q=f<d?f*f/(2*d*(1-d)):f>1-d?1-(1-f)**2/(2*d*(1-d)):(f-d*.5)/(1-d);
      return q*k;
    },.021);
  }
  function focus(t,g){
    // Two nested brass sections rub, then seat against the stop.
    hiss(t,.392,1703,g*.22,.24,2.71);
    hiss(t+.016,.284,651,g*.48,.19);
    ring(t+.075,716,.041,g*.089,.27);
    metal(t+.296,g*.56,992);
    wood(t+.296,g*.43,1.3);
  }
  room(0,36);room(126,138);room(162,208);
  for(const t of [.4,1.85,3.04,5.66,8.71,11.67,13.39,20.31,22.28])cloth(t,.0104);
  wood(.57,.012,1.38);wood(1.935,.011,1.51);
  // Sphere/table contact, slightly different weight and ringing pitch.
  for(const [t,f,g] of [[10.21,591,.051],[10.75,944,.034]]){
    wood(t,g,.887);metal(t+.003,g*.47,f);
  }
  travel(18,23.18,20.437);
  metal(24.459,.011,1638);
  bed(24.47,29.22,2440,.00374,.194,1.41);
  cloth(29.496,.009,.31);
  metal(29.61,.012,1304);
  breeze(36,71.6,.58);bed(36,54,524,.00226,.82);
  for(const [t,g] of [[38.916,.014],[43.74,.018],[45,.012],[46.94,.015],
    [58.91,.009],[61.32,.014],[63.22,.019],[65.28,.018],[67.51,.011]])focus(t,g);
  travel(54,59.974,15.218);
  // The long astronomical inserts are intentionally quiet. Preserve the
  // score rather than introducing fictitious external sound in space.
  cloth(126.31,.012,.54);
  hiss(126.61,.811,2730,.0082,.64);
  hiss(127.27,.881,1210,.011,.36);
  hiss(128.04,.17,4570,.006,.17);book(128.216,.012);
  for(let t=128.42;t<132.11;t+=vary(.082,.286)){
    hiss(t,vary(.091,.21),3180,.0091,.18,1.317);
    hiss(t,.098,1330,.0044,.41);
  }
  // Passing the folios. A softer brush precedes the change of grip.
  for(const [a,b] of [[32.105,36],[133.41,138],[169.632,175.493],[180,184.786]]){
    cloth(a+.46,.0073,.71);book(a+(b-a)*.476,.012);cloth(a+(b-a)*.663,.009,.51);
  }
  for(const t of [162.72,164.91,166.88,168.19,175.94,177.83,185.27,187.48,190.529,192.78])cloth(t,.0098,.44);
  book(186.578,.033);wood(187.41,.016,1.27);
  wood(189.103,.061,.91);book(189.121,.026);
  wood(191.51,.03,1.33);
  travel(193.547,198.193,14.135);
  // The two balls start together and accelerate through the same 94.2 cm
  // at 2.4x slow motion. Surface noise and rail joints follow distance.
  const acceleration=5/7*9.80665*sin(Math.atan2(.222,1.15));
  const travelTime=2.4*sqrt(2*.942/acceleration);
  const roll=d=>201.19+travelTime*sqrt(d);
  wood(201.16,.027,1.68);
  for(let i=0;i<99;i++){
    const d=i/99,t=roll(d),speed=sqrt(d),g=.0023+.0051*speed;
    hiss(t,roll((i+1)/99)-t+.049,540,g,.37);
    hiss(t,.049,1583,g*.36,.46);
    ring(t,171+93*speed,.024,g*.52);
    if(i%19===0)wood(t,g*.96,1.71);
  }
  wood(roll(1),.048,.93);metal(roll(1),.014,558);metal(roll(1)+.002,.011,1060);
  print('galileo');
}

const films={'zhang-qian':caravan,chibi:river,galileo:observatory};
for(const id of process.argv[2]?[process.argv[2]]:Object.keys(films)){
  if(!Object.hasOwn(films,id))throw Error('Unknown film '+id);
  films[id]();
}
