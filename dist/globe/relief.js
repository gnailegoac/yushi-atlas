// Online-only, shared by WebGL and the canvas fallback. All extents use pixel
// edges, north up. Longitudes stay unwrapped until looking up a server tile.
(() => {
  'use strict';
  const root = './assets/geo/';
  const rad = Math.PI / 180;
  const wrap = lon => ((lon + 540) % 360) - 180;

  function footprint(v, unproject) {
    let west=v.lon, east=v.lon, south=v.lat, north=v.lat;
    function include(x,y) {
      const p=unproject(x,y);
      if(!p)return;
      const lon=v.lon+wrap(p.lon-v.lon);
      west=Math.min(west,lon); east=Math.max(east,lon);
      south=Math.min(south,p.lat); north=Math.max(north,p.lat);
    }
    // The extrema on a curved globe can be in the middle of a screen edge.
    for(let i=0;i<=16;i++){
      include(v.width*i/16,0); include(v.width*i/16,v.height);
      include(0,v.height*i/16); include(v.width,v.height*i/16);
    }
    include(v.cx,0); include(v.cx,v.height);
    const pole=v.cy-Math.sign(v.lat)*v.radius*Math.cos(v.lat*rad);
    if(v.lat && pole>=0 && pole<=v.height){
      west=-180; east=180;
      if(v.lat>0)north=90;else south=-90;
    }
    return [west,south,east,north];
  }

  function cells(bounds,step) {
    const [west,south,east,north]=bounds, cols=360/step;
    const list=[];
    for(let y=Math.floor((90-north)/step);y<Math.ceil((90-south)/step);y++){
      for(let x=Math.floor((west+180)/step);x<Math.ceil((east+180)/step);x++){
        const id=((x+cols)%cols)+'-'+y;
        list.push({id,west:x*step-180,north:90-y*step});
      }
    }
    return list;
  }

  function plan(v,dpr,unproject,max,saveData) {
    if(v.zoom<3.6 || v.width<2 || v.height<2)return null;
    const [w,s,e,n]=footprint(v,unproject);
    const density=v.radius*rad*dpr;
    const high=!saveData && (v.zoom>=9 || (v.zoom>=7 && density>108));
    for(const step of high?[5,15]:[15]){
      // Leave a little room outside the viewport and snap to a stable grid.
      // Small camera nudges normally reuse the whole texture, not just its URLs.
      const unit=step/10;
      let west=Math.floor(w/unit-.5)*unit, east=Math.ceil(e/unit+.5)*unit;
      if(east-west>=360){west=-180;east=180;}
      const north=Math.min(90,Math.ceil(n/unit+.5)*unit);
      const south=Math.max(-90,Math.floor(s/unit-.5)*unit);
      const bounds=[west,south,east,north], tiles=cells(bounds,step);
      if(tiles.length>(saveData?12:36))continue;
      const level=step===5?2:1;
      // Project first, then cap each axis at the actual source resolution.
      // Applying the cap before cos(latitude) would discard half of a tile's
      // columns at 60° latitude, even when each texel spans several pixels.
      const scale=Math.ceil(density*1.25/20)*20;
      const width=east-west, height=north-south;
      const cos=Math.max(.16,Math.cos(Math.max(0,Math.min(Math.abs(south),Math.abs(north)))*rad));
      const xres=Math.min(1200/step,Math.ceil(scale*cos/10)*10,max/width);
      const yres=Math.min(1200/step,scale,max/height);
      const fit=Math.min(1,Math.sqrt(8e6/(width*xres*height*yres)));
      // Make every tile boundary an integer pixel to avoid hairlines. Crop to
      // the requested box, so even a 4x5 tile window fits in one mobile texture.
      const sx=Math.max(1,Math.floor(xres*fit*unit))/unit;
      const sy=Math.max(1,Math.floor(yres*fit*unit))/unit;
      return {level,step,tiles,bounds,sx,sy,key:[level,...bounds,sx,sy].join('/')};
    }
    return null;
  }

  async function eachLimit(items,limit,signal,work){
    let next=0;
    async function worker(){
      while(!signal.aborted && next<items.length)await work(items[next++]);
    }
    await Promise.all(Array.from({length:Math.min(limit,items.length)},worker));
  }

  async function decode(blob,signal,preferImageDecode){
    // WebKit's bitmap decoder reads a hidden blob URL, which can outlive
    // the document on navigation. Own that URL through Image.decode instead.
    if(!preferImageDecode && window.createImageBitmap){
      try{return await window.createImageBitmap(blob);}catch(error){
        if(signal.aborted)throw error;
      }
    }
    const url=URL.createObjectURL(blob);
    try{
      const img=new Image();
      img.src=url;
      await img.decode();
      return img;
    }finally{URL.revokeObjectURL(url);}
  }

  function createAtlasRelief({unproject,upload,updateWater,maxSize=4096,preferImageDecode=false}) {
    const cache=new Map();
    const save=!!navigator.connection?.saveData;
    let bytes=0, timer, active, current, requested, waterKey='', stamp='',suspended=false;
    function discard(path,entry){
      if(cache.get(path)!==entry)return;
      cache.delete(path);
      bytes-=entry.size;
    }
    async function load(path,signal){
      let entry=cache.get(path);
      if(entry)cache.delete(path);
      else{
        const response=await fetch(root+path,{signal});
        if(!response.ok)throw Error('Missing map tile '+path);
        // Read hydrography from the response stream. Blob.text() starts a
        // second internal URL load in WebKit, outside the fetch signal.
        if(path.endsWith('.json')){
          const text=await response.text();
          entry={size:2*text.length,data:text};
        }else{
          const data=await response.blob();
          entry={size:data.size,data};
        }
        if(signal.aborted)throw signal.reason||Error('Tile request cancelled');
        if(cache.has(path))discard(path,cache.get(path));
        bytes+=entry.size;
      }
      cache.set(path,entry);
      while(bytes>16*1024*1024 || cache.size>128){
        const first=cache.keys().next().value;
        discard(first,cache.get(first));
      }
      return entry;
    }
    async function readWater(path,signal){
      const entry=await load(path,signal);
      try{
        const value=JSON.parse(entry.data);
        const valid=path==='water/index.json' ? Array.isArray(value) :
          Array.isArray(value?.r) && Array.isArray(value?.l);
        if(!valid)throw Error('Invalid map tile '+path);
        return value;
      }catch(error){
        discard(path,entry);
        throw error;
      }
    }

    async function terrain(p,signal){
      const canvas=document.createElement('canvas');
      const {level,bounds,step,sx,sy}=p;
      const [west,south,east,north]=bounds;
      canvas.width=Math.round((east-west)*sx);
      canvas.height=Math.round((north-south)*sy);
      const ctx=canvas.getContext('2d',{alpha:false});
      ctx.imageSmoothingQuality='high';
      let complete=false;
      try{
        await eachLimit(p.tiles,4,signal,async tile=>{
          const path='relief/'+level+'/'+tile.id+'.webp';
          const entry=await load(path,signal);
          if(signal.aborted)return;
          let bitmap;
          try{
            bitmap=await decode(entry.data,signal,preferImageDecode);
            if(signal.aborted)return;
            if(bitmap.width!==1200 || bitmap.height!==1200)throw Error('Invalid map tile');
            ctx.drawImage(bitmap,Math.round((tile.west-west)*sx),Math.round((north-tile.north)*sy),
              Math.round(step*sx),Math.round(step*sy));
          }catch(error){
            if(!signal.aborted)discard(path,entry);
            throw error;
          }finally{bitmap?.close?.();}
        });
        if(!signal.aborted){
          upload(canvas,{bounds,level});
          current=p;
          complete=true;
        }
      }finally{
        if(!complete)canvas.width=canvas.height=1;
      }
    }

    async function water(list,key,signal){
      const index=new Set(await readWater('water/index.json',signal));
      // On WebKit the index can resolve during navigation, before pagehide
      // suspends the old document. Start the next batch in a live frame.
      if(preferImageDecode && !signal.aborted)await new Promise(resolve=>window.requestAnimationFrame(resolve));
      if(signal.aborted)return;
      const parts=new Map();
      await eachLimit(list.filter(tile=>index.has(tile.id)),2,signal,async tile=>{
        parts.set(tile.id,await readWater('water/'+tile.id+'.json',signal));
      });
      if(signal.aborted)return;
      const rivers=[],lakes=[];
      for(const tile of list){
        const part=parts.get(tile.id);
        if(!part)continue;
        for(const [level,name,coordinates] of part.r){
          rivers.push({properties:{level,name},geometry:{type:'LineString',coordinates}});
        }
        for(const [name,coordinates] of part.l){
          lakes.push({properties:{name},geometry:{type:'Polygon',coordinates}});
        }
      }
      waterKey=key;
      updateWater({rivers,lakes,key});
    }

    function stop(){
      clearTimeout(timer);
      active?.abort();
      active=null;
    }
    function update(v,version,dpr,busy,rivers){
      if(suspended)return;
      const next=[version,dpr,busy,rivers].join('/');
      if(stamp===next)return;
      stamp=next;
      if(busy){stop();requested=null;return;}
      const p=plan(v,dpr,unproject,Math.min(4096,maxSize),save);
      const list=p && rivers && v.zoom>=5.5 ? cells(p.bounds,15) : [];
      const key=list.map(tile=>tile.id).join(',');
      v.reliefLevel=p && current?.key===p.key ? p.level : 0;
      v.waterDetail=!!key && key===waterKey;
      const request=p && p.key+'|'+key;
      if(requested===request)return;
      stop();
      requested=request;
      if(!p || (v.reliefLevel && (!key || v.waterDetail)))return;
      timer=setTimeout(async()=>{
        const controller=active=new AbortController();
        const {signal}=controller;
        const timeout=setTimeout(()=>controller.abort(),25000);
        // Keep a complete previous map available if even one file is missing.
        // The hydrography and relief layers can each succeed independently.
        const tasks=[];
        if(current?.key!==p.key)tasks.push(terrain(p,signal).then(()=>{if(!signal.aborted)v.reliefLevel=p.level;}));
        if(key && key!==waterKey)tasks.push(water(list,key,signal).then(()=>{if(!signal.aborted)v.waterDetail=true;}));
        const results=await Promise.allSettled(tasks);
        clearTimeout(timeout);
        if(active!==controller)return;
        if(results.some(r=>r.status==='rejected') || signal.aborted)requested=null;
        controller.abort();
        active=null;
      },155);
    }
    return {
      update,
      retry(){requested=stamp='';},
      suspend(){suspended=true;stop();requested=stamp='';},
      resume(){suspended=false;},
      destroy(){stop();cache.clear();}
    };
  }

  window.createAtlasRelief=createAtlasRelief;
})();
