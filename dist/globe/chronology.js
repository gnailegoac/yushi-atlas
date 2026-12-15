(() => {
  'use strict';
  // Consecutive positions include -1 and +1 but no year zero.
  const index=y=>y>0?y-1:y;
  const year=x=>x<0?x:x+1;
  const bound=(x,min,max)=>Math.max(min,Math.min(x,max));
  const short=y=>(y<0?'前':'')+Math.abs(y);
  const stamp=y=>'公元'+short(y)+'年';
  function parseYear(value,min,max){
    const text=value.trim().normalize('NFKC').replace(/\s/g,'').replace(/^公元前|^前|^−/,'-').replace(/^公元/,'').replace(/年$/,'');
    const y=Number(text);
    return /^-?\d+$/.test(text)&&Number.isSafeInteger(y)&&y!==0&&y>=min&&y<=max?y:null;
  }
  function windowFor(y,width,step,min,max){
    const major=step===1?50:step*10;
    const count=bound(Math.floor(width/(major>=10000?92:74)),2,12);
    const span=Math.min(index(max)-index(min),major*count);
    const left=bound(index(y)-span/2,index(min),index(max)-span);
    return {left,span,major};
  }
  window.atlasDates={index,year,windowFor,parseYear};
  window.createAtlasTimeline=({min,max,events,current,choose,preview,setDial,goView,stopDial,compareRecords,atYear,updateLink})=>{
    const $=id=>document.getElementById(id);
    const ruler=$('ruler'),ticks=$('ticks'),tip=$('dateTip'),cursor=$('cursorYear');
    const interval=$('interval'),play=$('playYears');
    const dates=new Map();
    for(const item of events){
      if(!dates.has(item.year))dates.set(item.year,new Set());
      dates.get(item.year).add((item.approximate?'约 · ':'')+item.title);
    }
    const years=[...dates.keys()].sort((a,b)=>a-b);
    let tripAction,y,scale,drag,compared,timer,playing=false,session=0,customStep=false;
    ruler.setAttribute('aria-valuemin',min);ruler.setAttribute('aria-valuemax',max);
    function draw(){
      if(!y||!ticks.clientWidth)return;
      const w=ticks.clientWidth,h=ticks.clientHeight,pad=Math.min(34,w*.12);
      const dpr=Math.min(2,devicePixelRatio);
      const width=Math.round(w*dpr),height=Math.round(h*dpr);
      if(ticks.width!==width||ticks.height!==height){ticks.width=width;ticks.height=height;}
      const c=ticks.getContext('2d');
      c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
      const track=w-2*pad;
      const {left,span,major}=drag?.scale||windowFor(y,track,+interval.value,min,max);
      const xAt=pos=>pad+track*(pos-left)/span;
      const line=(x1,y1,x2,y2,color,weight=1)=>{
        c.strokeStyle=color;c.lineWidth=weight;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
      };
      const baseline=Math.round(h*.49)+.5;
      line(0,baseline,w,baseline,'#859ab07a');
      const pin=xAt(index(y));
      line(0,baseline,pin,baseline,'#efc987ba',1.4);
      c.textAlign='center';c.textBaseline='middle';
      c.font=(w<340?'11px':'12px')+' Arial, sans-serif';
      let lastEnd=-5;
      const minor=major/10;
      for(let n=Math.ceil((left-1)/minor)*minor;n<=left+span+1;n+=minor){
        const date=n||1,pos=index(date);
        if(pos<left||pos>left+span||date>max||date<min)continue;
        const x=Math.round(xAt(pos))+.5,big=n%major===0;
        line(x,baseline+2,x,baseline+(big?11:6),big?'#ccdbec':'#97b2cb85');
        if(!big)continue;
        const text=short(date),textWidth=c.measureText(text).width;
        if(x-textWidth/2<lastEnd+5||x+textWidth/2>w+1)continue;
        c.fillStyle='#b8c8db';c.fillText(text,x,h-10);lastEnd=x+textWidth/2;
      }
      // A gold diamond always points to a year for which there is a record.
      let last=-20;
      for(const date of years){
        const pos=index(date);
        if(pos<left)continue;
        if(pos>left+span)break;
        const x=xAt(pos);
        if(x-last<5||Math.abs(x-pin)<6)continue;
        last=x;
        c.fillStyle='#efc58b';c.beginPath();
        c.moveTo(x,baseline-3.5);c.lineTo(x+3.5,baseline);c.lineTo(x,baseline+3.5);c.lineTo(x-3.5,baseline);c.fill();
      }
      line(pin,19,pin,baseline+11,'#ffda98',1.5);
      c.fillStyle='#ffdb9e';c.shadowColor='#ffb338';c.shadowBlur=9;
      c.beginPath();c.arc(pin,baseline,4,0,Math.PI*2);c.fill();c.shadowBlur=0;
      cursor.textContent=short(y);
      cursor.style.left=bound(pin,cursor.offsetWidth/2,w-cursor.offsetWidth/2)+'px';
      scale={left,span,major,pad,track};
      ruler.setAttribute('aria-valuenow',y);ruler.setAttribute('aria-valuetext',stamp(y));
    }
    new ResizeObserver(draw).observe(ruler);
    function dateAt(e,s=scale,snap=false){
      const px=e.clientX-ruler.getBoundingClientRect().left;
      let pos=Math.round(s.left+bound((px-s.pad)/s.track,0,1)*s.span);
      if(snap){
        let best=4.5;
        for(const date of years){
          const n=index(date);
          if(n<s.left||n>s.left+s.span)continue;
          const diff=Math.abs(px-s.pad-(n-s.left)*s.track/s.span);
          if(diff<best){best=diff;pos=n;}
        }
      }
      return year(bound(pos,index(min),index(max)));
    }
    function hover(e){
      if(!scale)return;
      const next=dateAt(e,drag?.scale||scale,!drag||!drag.moved);
      if(drag&&next!==y){setDial(next);preview(next);}
      const notes=dates.get(next);
      tip.textContent=stamp(next)+(notes?' · '+[...notes].join('、'):'');
      tip.hidden=false;
      const rect=ruler.getBoundingClientRect();
      tip.style.left=bound(e.clientX,tip.offsetWidth/2+6,innerWidth-tip.offsetWidth/2-6)-rect.left+'px';
    }
    ruler.addEventListener('pointerdown',e=>{
      if(!scale||!e.isPrimary||e.button!==0||drag)return;
      stopDial();pause();
      drag={id:e.pointerId,start:e.clientX,scale};
      ruler.setPointerCapture(e.pointerId);hover(e);
    });
    ruler.addEventListener('pointermove',e=>{
      if(!e.isPrimary||!drag&&e.pointerType!=='mouse')return;
      if(drag&&Math.abs(e.clientX-drag.start)>3)drag.moved=true;
      hover(e);
    });
    ruler.addEventListener('pointerleave',()=>{if(!drag)tip.hidden=true;});
    function cancel(){
      if(!drag)return;
      const {id}=drag;
      drag=null;tip.hidden=true;
      if(ruler.hasPointerCapture(id))ruler.releasePointerCapture(id);
      preview(null);setYear(current());
    }
    ruler.addEventListener('pointercancel',cancel);
    ruler.addEventListener('lostpointercapture',cancel);
    ruler.addEventListener('pointerup',e=>{
      if(drag?.id!==e.pointerId)return;
      hover(e);drag=null;tip.hidden=true;choose(y);
    });
    ruler.addEventListener('keydown',e=>{
      const moves={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:scale.major,PageDown:-scale.major};
      if(e.key==='Escape'){cancel();return;}
      if(!Object.hasOwn(moves,e.key)&&!['Home','End'].includes(e.key))return;
      e.preventDefault();pause();cancel();
      choose(e.key==='Home'?min:e.key==='End'?max:year(bound(index(y)+moves[e.key],index(min),index(max))));
    });
    interval.onchange=()=>{customStep=true;draw();};
    function playState(value){
      playing=value;
      play.disabled=!playing&&y===max;
      play.setAttribute('aria-pressed',String(playing));
      play.title=playing?'暂停':y===max?'已到最后一年':'播放年代';
      play.setAttribute('aria-label',play.title);
      play.querySelector('use').setAttribute('href',playing?'#i-pause':'#i-play');
    }
    function pause(){
      if(!playing)return;
      session++;clearTimeout(timer);playState(false);
    }
    async function advance(id){
      if(id!==session||!playing)return;
      const next=year(Math.min(index(max),index(current())+Number(interval.value)));
      const committed=await choose(next);
      if(id!==session)return;
      if(!committed||next===max){pause();return;}
      timer=setTimeout(()=>advance(id),950);
    }
    play.onclick=()=>{
      if(tripAction){tripAction();return;}
      if(playing){pause();return;}
      if(y===max)return;
      stopDial();playState(true);advance(++session);
    };
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
    for(const event of ['pointerdown','keydown','wheel']){
      document.addEventListener(event,e=>{
        if(!play.contains(e.target)&&e.target!==interval)pause();
      },{capture:true,passive:true});
    }
    function setYear(value){
      if(!customStep&&(!y||Math.abs(value-y)>1000)){
        interval.value=value< -100000?'10000':value< -10000?'1000':value< -3400?'100':'1';
      }
      y=value;draw();
      if(!tripAction){
        play.disabled=!playing&&y>=max;
        if(y===max&&!playing)playState(false);
        else if(!playing&&play.title==='已到最后一年')playState(false);
      }
      if(compared){
        for(const [i,el] of [$('dateA'),$('dateB')].entries())el.setAttribute('aria-pressed',String(compared[i]===y));
      }
    }
    const dialog=$('compareDialog');
    function compare(a,b){
      compared=[a,b];
      if(dialog.open)dialog.close();
      updateLink();
      $('comparison').hidden=false;
      for(const [i,el] of [$('dateA'),$('dateB')].entries()){
        el.textContent=stamp(compared[i]);
        el.onclick=()=>choose(compared[i]);
      }
      setYear(current());
    }
    $('compare').onclick=()=>{
      $('compareNote').textContent='固定当前视角，在'+stamp(current())+'与另一个年份之间切换，或选择一组历史转折。';
      $('compareError').hidden=true;
      $('compareInput').value='';dialog.showModal();$('compareInput').focus();
    };
    $('compareForm').onsubmit=e=>{
      e.preventDefault();
      const other=parseYear($('compareInput').value,min,max);
      if(!other||other===current()){
        $('compareError').textContent='请另选公元前 170 万年至公元 2000 年之间的年份，纪年没有零年。';
        $('compareError').hidden=false;return;
      }
      compare(current(),other);choose(other);
    };
    for(const [a,b,view,label] of [[262,263,'china','魏灭蜀汉'],[1126,1127,'china','宋金形势'],[1420,1421,'china','明朝迁都'],[1989,1990,'europe','德国统一'],[1990,1991,'europe','苏联解体']]){
      const row=document.createElement('button');
      row.className='list-row';row.textContent=label;
      const dates=document.createElement('small');dates.textContent=a+' ↔ '+b;row.append(dates);
      row.onclick=async()=>{compare(a,b);if(await choose(a))goView(view);};
      $('comparePresets').append(row);
    }
    $('diffOpen').onclick=async()=>{
      if(!compared)return;
      const active=compared,dates=[...compared].sort((a,b)=>a-b);
      $('diffBody').textContent='正在核对两年的地图资料…';
      $('diffDialog').showModal();
      try{
        const online=window.ATLAS_ONLINE;
        if(online)await Promise.all(dates.filter(y=>!online.hasYear(y)).map(y=>online.loadYear(y)));
        if(active===compared&&$('diffDialog').open)compareRecords(...dates.map(y=>atYear(y)));
      }catch{
        $('diffBody').textContent='部分年份资料暂时无法载入，请关闭后重试。';
      }
    };
    $('endCompare').onclick=()=>{compared=null;$('comparison').hidden=true;$('compare').focus();updateLink();};
    return {
      setYear,pause,
      followTrip(action,running,label){
        tripAction=action;
        if(!action){playState(false);return;}
        pause();
        play.disabled=false;
        play.setAttribute('aria-pressed',String(running));
        play.title=label;play.setAttribute('aria-label',label);
        play.querySelector('use').setAttribute('href',running?'#i-pause':'#i-play');
      },
      restore(params){
        const pair=params.get('compare')?.split(',').map(s=>parseYear(s,min,max));
        if(pair?.length===2&&pair.every(Boolean)&&pair[0]!==pair[1])compare(...pair);
      },
      writeParams(params){
        if(compared)params.set('compare',compared.join(','));
        else params.delete('compare');
      }
    };
  };
})();
