// The film clock is the only source of time. A seek can reconstruct any
// actor, prop, lens and orbit without simulating the preceding chapters.
export function sequence(id,t){
  if(id==='zhang-qian')return 'caravan';
  if(id==='chibi')return 'fleet';
  if(id!=='galileo')throw new RangeError('Unknown episode '+id);
  return (t>=72&&t<126)||(t>=138&&t<162)||t>=208?'space':'apprentice';
}
const create={
  fleet:async(T,r)=>(await import('./fleet.js?v=voice1')).createFleet(T,r),
  apprentice:async(T,r)=>(await import('./apprentice.js?v=voice1')).createApprentice(T,r),
  space:async(T,r)=>(await import('./galileo.js')).createSpace(T,r)
};
export async function createStage(canvas,id){
  if(id==='zhang-qian')return (await import('./caravan.js?v=ink1')).createCaravan(canvas);
  const T=window.THREE;
  // In the astronomy film both sets already render to multisampled
  // targets. Its final screen quad needs no additional antialiasing.
  // The Windows WebKit port can draw a valid GL buffer but present a
  // black compositor layer. Blit that port's frames into a visible canvas.
  // Apple devices and Chromium keep the direct WebGL presentation path.
  const needsBlit=navigator.platform.startsWith('Win')&&/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium/.test(navigator.userAgent);
  const surface=needsBlit?document.createElement('canvas'):canvas;
  const output=needsBlit?canvas.getContext('2d',{alpha:false}):null;
  const renderer=new T.WebGLRenderer({canvas:surface,antialias:id!=='galileo',alpha:false,powerPreference:'high-performance'});
  const loaded=new Map(),pending=new Map();
  let stopped=false,previousAt,previousKey,slow=0,fast=0;
  const quality={},attempted=new Set();
  async function load(key){
    if(stopped||loaded.has(key))return;
    if(!pending.has(key))pending.set(key,(async()=>{
      let scene;
      try{
        scene=await create[key](T,renderer);
        await scene.ready;
        if(stopped)scene.dispose();
        else loaded.set(key,scene);
      }catch(error){
        scene?.dispose();
        throw error;
      }finally{pending.delete(key);}
    })());
    return pending.get(key);
  }
  const prepare=t=>load(sequence(id,t));
  function size(t,key,live){
    const delta=t-previousAt;
    let budget=quality[key]??1;
    // When a whole stroke would elapse between frames, reduce work
    // immediately. Seek and export still use the full native picture.
    if(live&&previousKey===key&&delta>0&&delta<8){
      slow=delta>.052?slow+1:0;
      fast=delta<.028?fast+1:0;
      if(slow>=4||delta>.105){
        budget=Math.max(.245,budget*(delta>.105?.58:.73));slow=0;
      }else if(fast>=90){
        budget=Math.min(1,budget*1.15);fast=0;
      }
    }else slow=fast=0;
    quality[key]=budget;
    previousAt=t;previousKey=live?key:null;
    const width=Math.max(canvas.clientWidth,canvas.clientHeight*16/9)*Math.min(2,devicePixelRatio);
    const target=Math.min(1920,width);
    const w=Math.max(2,Math.round(Math.min(target,Math.max(480,target*(live?budget:1)))));
    const h=Math.round(w*9/16);
    if(surface.width!==w||surface.height!==h){
      renderer.setSize(w,h,false);
      if(output){canvas.width=w;canvas.height=h;}
    }
    return live&&budget<.8;
  }
  function draw(t,live=false){
    const key=sequence(id,t),scene=loaded.get(key);
    if(stopped||!scene)return false;
    if(live&&id==='galileo'){
      const next=sequence(id,t+10);
      if(key!==next&&!loaded.has(next)&&!attempted.has(next)){
        attempted.add(next);
        load(next).catch(()=>{}); // prepare() can retry at the cut
      }
    }
    const light=size(t,key,live);
    // Cut from the notebook to Jupiter again before turning to Venus.
    try{
      scene.draw(id==='galileo'&&t>=138&&t<144?116.6+(t-138)*1.48:t,light);
      if(output)output.drawImage(surface,0,0);
    }catch(error){
      renderer.setRenderTarget(null);
      loaded.delete(key);
      scene.dispose();
      throw error;
    }
    return true;
  }
  function dispose(){
    stopped=true;
    for(const scene of loaded.values())scene.dispose();
    loaded.clear();renderer.dispose();
  }
  return {prepare,draw,dispose};
}
