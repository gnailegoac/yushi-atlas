/* A single continuous 3D space per subject. Each stop also identifies
 * the chapter whose primary sources are most useful at this viewpoint. */
(() => {
  'use strict';
  const chart={
    'zhang-qian':{
      name:'张骞西行',create:renderer=>window.createSilkJourney(renderer),
      stops:[
        ['远望山口','frontier','张骞带着百余人离开长安。要去西方寻找盟友，他们得先穿过匈奴控制的土地。'],
        ['随队西行','departure','同行的甘父熟悉沿途的风土。十三年后回到长安，原使团只剩他和张骞两人。'],
        ['俯瞰绿洲','bactria','在大夏的市集，张骞见到了蜀地的布。汉使初到的地方，商人的货物早已辗转而来。']
      ],
      drawings:[
        'M1 28h54M3 24l10-11 4 5L28 4l9 14 6-8 11 14M21 14l5-2 2 3 4-5M4 25l13-4 7 4 8-5 11 4 6-2',
        'M2 27h51M3 20l7-4 6 2 10-5 8 4 7-2 11 6M18 25l2-6 4-1 4 2 3-5 3 4-3 1-2 6m-3-1-1-4-4 1-1 3m4-7 1-5 4 3M24 11h2m-8 9-3 3m13-9V4l7 2-7 2',
        'M2 27h52M6 26V15h3v2h3v-2h3v11m0-6h6m14 0h7M21 26V12h4v2h5v-2h4v14M25 26v-4a3 3 0 0 1 6 0v4M21 18h13m11 8V11m-4 8q-2-5 4-12 5 8 3 12m3 7V16'
      ]
    },
    chibi:{
      name:'赤壁之战',create:renderer=>window.createRiverJourney(renderer),
      stops:[
        ['江峡全景','meeting','建安十三年冬，曹军退到长江北岸。隔江相望的南岸，驻扎着孙权和刘备的联军。'],
        ['随舟入江','flotilla','曹操接收荆州水军后，也有了大批船只。江东人向来倚仗的长江，还能挡住他吗？'],
        ['火照乌林','light','《周瑜传》记下江上的大火，《武帝纪》提到军中的疫病。火光远去后，曹操率军北还。']
      ],
      drawings:[
        'M2 23l11-14 4 7 7-9 9 13 9-9 11 11M6 24l12-4 8 1 10-4 10 5M3 28h17m3-3h11m2 3h17M40 5a4 4 0 1 0 4 4',
        'M4 28h12m3 0h15m6 0h10M10 20l5 5h24l7-6-12 2H18zM25 21V2l10 2-10 2M23 6q-4 9-10 12h10zM28 6l12 11H28zM15 14h7m6-2h5m-5 3h8',
        'M3 27h12m3-2h14m3 3h17M11 19l6 4h19l8-5-13 1H19zM19 17c-3-4 1-6 0-9l5 4q5-5 2-10 9 6 6 13l6-5q-2 4-2 7m-10 0 2-4 2 4M12 9l2 2m26-4 2-3'
      ]
    },
    galileo:{
      name:'伽利略的星空',create:renderer=>window.createStarJourney(renderer),
      stops:[
        ['星夜观测台','rooftop','在威尼斯，伽利略用望远镜辨认远船。回到帕多瓦，他把镜筒对准了月亮。'],
        ['月面晨昏线','moonlight','拖动观测时间，盯住明暗交界处。山顶先亮，谷底随后才见光。阴影的变化显出了月面的起伏。'],
        ['木星与四卫','satellites','推移几夜，数一数木星两边的光点。它们时而分开，时而被遮住，却始终伴着木星。']
      ],
      drawings:[
        'M11 20l25-14 3 6-26 10zM36 6l3-2 4 8-4 2m-26 6-5 2 1 2 5-2m12-5-9 11m10-11 10 11m-10-9v10M14 3v6m-3-3h6m28 11v6m-3-3h6M31 10l2 4',
        'M40 16a12 12 0 1 1-24 0 12 12 0 1 1 24 0M29 4q-10 12 0 24M21 14h1m-1 5 1 1m8-11 1 2m4 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 8v5m-2-3h4m33 8v4m-2-2h4',
        'M38 16a10 10 0 1 1-20 0 10 10 0 1 1 20 0M19 13q9 3 18-2M19 18q11 3 18-2M21 21q6 3 15-1M14 10h1m-5 9h1m33-5h1m5 6h1M18 16C-3 21 2 26 29 20q34-8 8-8'
      ]
    }
  };
  const $=id=>document.getElementById(id);
  function setupJourney({event,episodes,view,reduced,reset,refresh,soundscape}){
    const data=chart[event.id],stars=event.id==='galileo',river=event.id==='chibi';
    const silk=event.id==='zhang-qian';
    const interval=stars?28:river?16:65;
    const action=stars?'推演时间':river?'重演江火':'沿路前行';
    const buttonLabel=stars?'模拟观测':river?'江上火光':'驿路行程';
    const query=new URL(location.href);
    const bound=THREE.MathUtils.clamp;
    let stop=bound(Math.round(Number(query.searchParams.get('stop'))||0),0,2);
    let flight,advancing=false;
    view.step=stop;view.advancing=false;
    const phaseParam=parseFloat(query.searchParams.get('phase'));
    view.phase=Number.isFinite(phaseParam)?bound(phaseParam,0,1):river?1:.35;
    const buttons=[],beacons=[];
    $('observing').querySelector('label').textContent=buttonLabel;
    $('phase').setAttribute('aria-label',buttonLabel);
    $('advance').title=action;
    $('advance').setAttribute('aria-label',action);
    for(const item of episodes){
      const a=document.createElement('a'),url=new URL(query);
      if(item!==event){
        url.searchParams.set('event',item.id);
        for(const key of ['node','stop','phase'])url.searchParams.delete(key);
      } else {
        a.setAttribute('aria-current','page');
        a.onclick=e=>{e.preventDefault();move(0);};
      }
      a.href=url.href;
      a.textContent=chart[item.id].name;
      a.title=item.title;
      $('worlds').append(a);
    }
    data.stops.forEach(([name],i)=>{
      const button=document.createElement('button');
      button.innerHTML='<svg aria-hidden="true" viewBox="0 0 56 32"><path d="'+data.drawings[i]+'"/></svg><span></span>';
      button.querySelector('span').textContent=name;
      button.onclick=()=>move(i);
      $('waypoints').append(button);
      buttons.push(button);
      const point=document.createElement('button');
      point.innerHTML='<i></i><span></span>';
      point.querySelector('span').textContent=name;
      point.title='前往'+name;
      point.hidden=true;
      point.tabIndex=-1;
      point.onclick=button.onclick;
      $('beacons').append(point);
      beacons.push(point);
    });
    function store(){
      if(location.protocol==='file:')return;
      if(stop)query.searchParams.set('stop',stop);
      else query.searchParams.delete('stop');
      query.searchParams.set('phase',String(+view.phase.toFixed(4)));
      if(query.href!==location.href)history.replaceState(null,'',query);
    }
    function describe(){
      const [name,scene,blurb]=data.stops[stop];
      $('observing').hidden=silk && stop!==1;
      $('title').textContent=stop===0?event.title:name;
      $('hook').textContent=blurb;
      $('dates').textContent=stop===0?event.dates:event.chapters.find(c=>c.id===scene).date;
      buttons.forEach((el,i)=>el.setAttribute('aria-current',String(i===stop)));
      $('prevStop').disabled=stop===0;
      $('nextStop').disabled=stop===2;
      soundscape(scene);
    }
    function move(index){
      if(index<0 || index>2)return;
      if(advancing && silk)run(false);
      const start=view.step;
      stop=index;
      flight=reduced||Math.abs(start-stop)<.001?null:{
        start,elapsed:0,duration:1.42+.42*Math.abs(start-stop),
        yaw:view.yaw,pitch:view.pitch,zoom:view.zoom
      };
      if(!flight){view.step=stop;reset();}
      describe();store();refresh();
    }
    $('prevStop').onclick=()=>move(stop-1);
    $('nextStop').onclick=()=>move(stop+1);
    function phase(value){
      view.phase=value;
      $('phase').value=value;
      $('days').textContent=stars?'+'+(value*16.689).toFixed(1)+' 天':
        river?(value<.04?'未燃':value<.32?'初起':value<.68?'渐盛':'连天'):
          (value===0?'山口':value===1?'城门':Math.round(value*100)+'%');
      $('phase').setAttribute('aria-valuetext',$('days').textContent);
      $('phase').style.setProperty('--elapsed',value*100+'%');
      refresh();
    }
    function run(on){
      advancing=view.advancing=on;
      $('advance').setAttribute('aria-pressed',String(on));
      $('advance').title=on?'暂停':action;
      $('advance').setAttribute('aria-label',$('advance').title);
      $('advance').querySelector('use').setAttribute('href',on?'#pause':'#play');
      if(!on)store();
    }
    $('advance').onclick=()=>{
      if(!advancing && view.phase>=1)phase(0);
      run(!advancing);refresh();
    };
    $('phase').oninput=e=>{if(advancing)run(false);phase(+e.target.value);};
    $('phase').onchange=store;
    phase(view.phase);
    describe();
    function tick(dt){
      if(flight){
        const f=flight;
        f.elapsed+=Math.min(dt,.36);
        const ratio=bound(f.elapsed/f.duration,0,1);
        const blend=ratio*ratio*(3-2*ratio);
        view.step=f.start+(stop-f.start)*blend;
        view.yaw=f.yaw*(1-blend);view.pitch=f.pitch*(1-blend);
        view.zoom=1+(f.zoom-1)*(1-blend);
        if(ratio===1){flight=null;reset();}
        refresh();
      }
      if(advancing){
        phase(Math.min(1,view.phase+dt/interval));
        if(view.phase>=1)run(false);
      }
    }
    function locate(world,camera){
      const width=innerWidth,height=innerHeight,narrow=width<=740||width<height;
      let previous;
      for(let i=0;i<beacons.length;i++){
        const el=beacons[i];
        const point=!flight && i>stop && world.anchor?.(i);
        if(!point){el.hidden=true;continue;}
        const p=point.clone().project(camera),x=(p.x+1)*width*.5,y=(1-p.y)*height*.5;
        const outside=p.z<0||p.z>1||x<width*(narrow?.1:.41)||x>width*.92||
          y<Math.max(105,height*.14)||y>height*(narrow?.46:.755)||
          previous && Math.abs(x-previous.x)<152 && Math.abs(y-previous.y)<62;
        el.hidden=!!outside;
        if(outside)continue;
        previous={x,y};
        el.classList.toggle('west',x>width-(stars?255:168));
        el.classList.toggle('lunar',stars && i===1);
        el.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)';
      }
    }
    return {create:data.create,tick,locate,
      get scene(){return data.stops[stop][1];},
      get traveling(){return !!flight;},
      step:offset=>move(stop+offset),
      settle(){flight=null;view.step=stop;reset();if(advancing)run(false);}
    };
  }
  window.setupJourney=setupJourney;
  window.journeyChart=chart;
})();
