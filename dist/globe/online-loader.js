// The online build embeds this loader in the head. Offline uses the same
// application modules with all geometry already present.
(() => {
  'use strict';
  const {app,ranges,channels,modernPlaces,physical}=window.ATLAS_ASSETS;
  const params=new URLSearchParams(location.search);
  const raw=params.get('year')||'';
  const year=/^-?\d+$/.test(raw) && +raw!==0 && +raw>=-1700000 && +raw<=ranges.at(-1)[1] ? +raw : 250;
  const slices=ranges.map(([from,to,files])=>({from,to,files:from>=1645?[...files,modernPlaces]:files}));
  function rangeFor(y){
    let low=0,high=slices.length-1;
    while(low<=high){
      const mid=(low+high)>>>1, slice=slices[mid];
      if(y<slice.from)high=mid-1;
      else if(y>slice.to)low=mid+1;
      else return slice;
    }
  }
  const empty=[],filesFor=y=>rangeFor(y)?.files||empty;
  const loads=new Map(), complete=new Set(), failed=new Set();
  const ready=Promise.resolve();
  let foreground=0, activePack=null;
  const url=file=>'./boot/'+file;
  // Prioritize the map on ordinary visits. The interface requests its default
  // channels asynchronously, while explicit channel and node links get a preload.
  const requestedChannels=params.get('channels')?.split(',');
  const preloadChannels=params.has('journey')||params.get('mode')==='tour'&&params.has('track')||
    requestedChannels?.some(kind=>['war','person','event'].includes(kind))||
    !requestedChannels&&params.has('node');
  const initialFiles=[app,...filesFor(year)];
  // Count each required file once, whether its preload or script finishes first.
  // The base globe and the interactive map are the two remaining milestones.
  const outstanding=new Set([...initialFiles,'preview']);
  const total=outstanding.size+1;
  let percent;
  function progress(step){
    if(step && !outstanding.delete(step))return;
    if(percent)percent.textContent=Math.floor(100*(total-1-outstanding.size)/total)+'%';
  }
  if(preloadChannels)initialFiles.push(channels);
  for (const file of initialFiles) {
    const hint=document.createElement('link');
    hint.rel='preload';hint.as='script';hint.href=url(file);
    if(outstanding.has(file))hint.onload=()=>progress(file);
    document.head.append(hint);
  }
  function download(file,retry,entry) {
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      entry.script=script;
      if (entry.background) script.fetchPriority='low';
      script.src=url(file)+(retry?'?retry='+Date.now():'');
      script.onload=resolve;
      script.onerror=()=>{script.remove();reject(Error(file));};
      document.head.append(script);
    });
  }
  function load(file,background=false) {
    let entry=loads.get(file);
    if(complete.has(file))return entry?.promise||ready;
    if(activePack?.provides.includes(file)){
      const pack=activePack;
      if(background)return pack.promise;
      const script=loads.get(pack.file)?.script;
      if(script)script.fetchPriority='auto';
      return pack.promise.catch(()=>load(file));
    }
    if (!entry) {
      entry={background};
      if(!background)foreground++;
      entry.promise=download(file,failed.has(file),entry).catch(error=>{
        if (entry.background) throw error;
        return download(file,true,entry);
      }).then(
        ()=>{complete.add(file);if(!interactive)progress(file);},
        error=>{failed.add(file);loads.delete(file);throw error;}
      ).finally(()=>{
        if(!entry.background)foreground--;
        entry.script.remove();
        entry.script=null;
      });
      loads.set(file,entry);
    } else if (!background && entry.background) {
      entry.background=false;
      foreground++;
      entry.script.fetchPriority='auto';
    }
    return entry.promise;
  }
  function warmGroup(file,provides){
    if(!provides.length)return load(file,true);
    if(provides.every(name=>complete.has(name))){
      // All of this batch's coordinates already arrived in foreground files.
      complete.add(file);
      return ready;
    }
    const pack={file,provides};
    pack.promise=load(file,true).then(()=>{
      for(const name of provides)complete.add(name);
    }).finally(()=>{activePack=null;});
    activePack=pack;
    return pack.promise;
  }
  function backgroundAllowed(){
    const nav=window.navigator, connection=nav?.connection;
    return document.visibilityState!=='hidden' && nav?.onLine!==false &&
      !connection?.saveData && !['2g','slow-2g'].includes(connection?.effectiveType);
  }
  let warmTicket=0, warmTimer, warming=false;
  function stopWarmup() {
    ++warmTicket;
    clearTimeout(warmTimer);
  }
  function warmAdjacent(y,direction) {
    stopWarmup();
    if (warming || !backgroundAllowed() || Math.abs(direction)!==1) return;
    const range=rangeFor(y);
    if (!range) return;
    const edge=direction>0 ? range.to : range.from;
    if (Math.abs(edge-y)>2) return;
    const files=filesFor(edge+direction || direction).filter(file=>!loads.has(file)&&!complete.has(file));
    if (!files.length || edge+direction>ranges.at(-1)[1]) return;
    const ticket=warmTicket;
    function run() {
      if (ticket!==warmTicket || !backgroundAllowed()) return;
      warming=true;
      Promise.allSettled(files.map(file=>load(file,true))).then(()=>{warming=false;});
    }
    warmTimer=setTimeout(()=>{
      if (window.requestIdleCallback) window.requestIdleCallback(run,{timeout:800});
      else run();
    },120);
  }
  let interactive=false, terrainReady=false, scheduled=false, finished=false;
  let quietUntil=0, planRetry=5000, reading;
  function scheduleWarmup(delay=1500){
    if(!interactive || !terrainReady || finished || scheduled || !backgroundAllowed())return;
    scheduled=true;
    async function run(){
      if(!backgroundAllowed()){scheduled=false;return;}
      let wait=350;
      if(foreground || warming || Date.now()<quietUntil){
        wait=Math.max(500,quietUntil-Date.now());
      }else{
        try{
          if(online.nextWarmGroup)wait=await online.nextWarmGroup();
          else await load(window.ATLAS_ASSETS.warmup,true);
        }catch{
          // Even the optional plan can fail to download on a flaky connection.
          wait=planRetry;
          planRetry=Math.min(300000,planRetry*2);
        }
      }
      scheduled=false;
      if(wait===null){
        finished=true;
        reading.abort();
        online.nextWarmGroup=null;
      }else scheduleWarmup(wait);
    }
    setTimeout(()=>{
      if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:1200});
      else run();
    },delay);
  }
  function terrainSettled(){
    if(terrainReady)return;
    terrainReady=true;
    scheduleWarmup();
  }
  // The political map is usable before the independent hydrography overlay.
  // A stalled or failed overlay must not hide the map or take over a year retry.
  function enhancePhysical(globe){
    if(!physical)return;
    const layers=document.getElementById('layers');
    const retry=document.createElement('button');
    retry.type='button';
    retry.className='layer';
    retry.textContent='重试加载河湖和地貌';
    let pending=false;
    async function request(){
      if(pending)return;
      pending=true;
      layers.setAttribute('aria-busy','true');
      retry.disabled=true;
      try {
        await load(physical);
        globe.updatePhysical({rivers:window.GLOBE_RIVERS,lakes:window.GLOBE_LAKES,terrainLabels:window.GLOBE_TERRAIN});
        window.performance?.mark?.('atlas:physical-ready');
        retry.remove();
        window.removeEventListener('online',request);
      } catch {
        retry.disabled=false;
        layers.append(retry);
        window.addEventListener('online',request);
      } finally {
        layers.setAttribute('aria-busy','false');
        pending=false;
      }
    }
    retry.onclick=request;
    request();
  }
  const online=window.ATLAS_ONLINE={
    year,
    warmGroup, hasFile:file=>complete.has(file),
    hasYear:y=>Number.isInteger(y) && y!==0 && y>=-1700000 && y<=ranges.at(-1)[1] &&
      filesFor(y).every(file=>complete.has(file)),
    loadYear(y) {stopWarmup();return Promise.all(filesFor(y).map(file=>load(file)));},
    warmAdjacent,
    loadChannels:()=>load(channels),
    loadModernPlaces:()=>load(modernPlaces),
    start() {
      const $=id=>document.getElementById(id);
      const controls=document.querySelectorAll('[data-atlas-control]');
      controls.forEach(el=>{el.inert=true;});
      if(requestedChannels){
        for(const button of document.querySelectorAll('.masthead [data-browse]'))
          button.hidden=!requestedChannels.includes(button.dataset.browse);
      }
      $('year').textContent=String(Math.abs(year));
      $('prefix').textContent=year<0?'公元前':'公元';
      $('timeOpen').setAttribute('aria-valuenow',String(year));
      $('timeOpen').setAttribute('aria-valuetext',$('prefix').textContent+Math.abs(year)+'年');
      const areas=window.WORLD_NAVIGATION.areas;
      const viewName=params.get('view');
      const box=$('loadState'),message=$('loadMessage'),retry=$('retryLoad');
      percent=$('loadPercent');
      percent.hidden=false;
      progress();
      const globe=online.globe=window.createAtlasGlobe({
        canvas:$('earth'),overlay:$('overlay'),framing:$('mapFocus'),home:areas.world.camera,
        previewTexture:$('terrainPreview'),deferTextureUpgrades:true,
        texture:'./assets/geo/globe/earth.webp',detailTexture:'./assets/geo/globe/earth-asia.webp',
        avifTextures:{world:'./assets/geo/globe/earth.avif',detail:'./assets/geo/globe/earth-asia.avif'},
        detailBounds:[75,15,135,55],onTerrainSettled:terrainSettled,
        onMove(view) {
          if (!view.ready) return;
          progress('preview');
          box.style.top='auto';box.style.bottom='8px';box.style.transform='translateX(-50%)';
        }
      });
      if (viewName && Object.hasOwn(areas,viewName)) globe.focus(...areas[viewName].camera,false);
      async function activate() {
        message.textContent='正在载入当年疆域…';
        retry.hidden=true;
        const slow=setTimeout(()=>{
          message.textContent='当年疆域仍在下载，可先转动地球。';retry.textContent='重新连接';
          retry.onclick=()=>location.reload();retry.hidden=false;
        },20000);
        try {
          await load(app);
          await online.loadYear(year);
        } catch {
          message.textContent='当年疆域下载中断。';retry.textContent='重试下载';
          retry.onclick=activate;retry.hidden=false;
          return;
        } finally {
          clearTimeout(slow);
        }
        online.startInterface();
        controls.forEach(el=>{el.inert=false;});
        window.performance?.mark?.('atlas:interactive');
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          window.performance?.mark?.('atlas:map-painted');
          enhancePhysical(globe);
          globe.startTextureUpgrades();
        }));
        interactive=true;
        const wake=()=>scheduleWarmup();
        reading=new AbortController();
        const options={signal:reading.signal,passive:true,capture:true};
        window.addEventListener('online',wake,options);
        document.addEventListener('visibilitychange',wake,options);
        window.navigator?.connection?.addEventListener?.('change',wake,options);
        const activity=()=>{quietUntil=Date.now()+650;};
        for(const event of ['pointerdown','wheel','keydown'])
          document.addEventListener(event,activity,options);
        document.addEventListener('pointermove',e=>{if(e.buttons)activity();},options);
        scheduleWarmup();
      }
      activate();
    }
  };
})();
