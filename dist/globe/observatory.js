// Screen-space ornaments are independent of the map projection and never take pointer events.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function drawSky(canvas) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(1.6,devicePixelRatio,Math.sqrt(3200000/(w*h)));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const c=canvas.getContext('2d');
    c.scale(dpr,dpr);
    let seed=37599;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    // Layer small, seeded star fields across a soft, oblique band of dust.
    const diameter=Math.max(w,h);
    c.globalCompositeOperation='lighter';
    function glow(x,y,r,color){
      const gradient=c.createRadialGradient(x,y,0,x,y,r);
      gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');
      c.fillStyle=gradient;c.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<140;i++){
      const x=random()*w,y=h*.94-x*h*.73/w+(random()+random()-1)*h*.36;
      glow(x,y,diameter*(.014+random()*.085),i%4?'#367dc00a':'#8b7ecb0b');
    }
    for(let i=0;i<Math.min(7200,w*h/300);i++){
      const x=random()*w;
      const y=i%3?h*random():h*.94-x*h*.73/w+(random()+random()+random()-1.5)*h*.28;
      const power=random()**7;
      const r=.21+power*.83;
      c.globalAlpha=.24+random()*.54;
      c.fillStyle=i%5?'#badcff':'#ffe4bb';
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
      if(power>.68)glow(x,y,4+power*4,'#64bdff52');
      if(power>.978){
        c.fillStyle='#fff7de';c.fillRect(x-.31,y-3.7,.62,7.4);c.fillRect(x-3.7,y-.31,7.4,.62);
      }
    }
  }
  function drawLimb(){
    let fine='',major='';
    for(let i=0;i<360;i++){
      const a=i*Math.PI/180;
      const point=r=>[(500+r*Math.cos(a)).toFixed(1),(500+r*Math.sin(a)).toFixed(1)].join(' ');
      const path='M'+point(470)+'L'+point(i%30===0?491:i%5===0?481:475);
      if(i%30===0)major+=path;else fine+=path;
    }
    $('graduations').setAttribute('d',fine);
    $('bearings').setAttribute('d',major);
  }
  const coordinate=(angle,positive,negative)=>Math.abs(angle).toFixed(2)+'° '+(angle<0?negative:positive);
  window.createAtlasInstruments=()=>{
    const main=$('space').closest('main'),limb=$('limb'),sky=$('nightSky');
    let lastRadius=0,timer;
    drawLimb();
    new ResizeObserver(()=>{
      clearTimeout(timer);
      timer=setTimeout(()=>drawSky(sky),sky.width===300?0:130);
    }).observe(main);
    function immersive(on){
      main.classList.toggle('immersive',on);
      $('focusMap').setAttribute('aria-pressed',String(on));
      $('focusMap').title=on?'退出沉浸模式 (Esc)':'沉浸模式';
      $('focusMap').querySelector('use').setAttribute('href',on?'#i-collapse':'#i-expand');
    }
    $('focusMap').onclick=()=>immersive(!main.classList.contains('immersive'));
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!document.querySelector('dialog[open]'))immersive(false);
    });
    return {
      reveal:()=>immersive(false),
      move(view){
        const {lat,lon,radius,zoom}=view;
        const coords=coordinate(lat,'N','S')+'   '+coordinate(lon,'E','W');
        if($('coordinates').textContent!==coords)$('coordinates').textContent=coords;
        $('space').classList.toggle('closeup',zoom>1.06);
        if(radius===lastRadius)return;
        lastRadius=radius;
        limb.style.opacity=String(Math.max(0,Math.min(1,(1.08-zoom)*14)));
        if(zoom<1.08)limb.style.width=limb.style.height=radius/.45+'px';
        // Orthographic projection. Measure a great-circle arc across the centre.
        const length=[5000,3000,2000,1000,500,300,200,100,50,20,10].find(k=>2*radius*Math.sin(k/12742)<=108)||10;
        $('scaleText').textContent=length.toLocaleString('zh-CN')+' km';
        $('scaleBar').style.width=2*radius*Math.sin(length/12742)+'px';
      }
    };
  };
})();
