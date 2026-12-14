import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBoundaryBuckets } from './build-boundary-buckets.mjs';
import { buildYearWarmupPlan } from './build-year-warmup.mjs';
import { packHydro } from './pack-hydro.mjs';
import { officeFiles, packKeyframes } from './build-dated-records.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const read = file => readFileSync(path.join(dist, file), 'utf8').replace(/\r\n/g, '\n');
const boundaries = new Set(['annual-boundaries', 'qin-boundaries', 'later-boundaries', 'dated-corrections', 'world-boundaries', 'modern-boundaries'].map(n=>'globe/'+n+'.js'));
const shell = new Set(['globe/world-navigation.js', 'globe/globe.js']);
const channelFiles = new Set(['globe/war-tracks.js', 'globe/person-tracks.js', 'globe/channel-catalog.js']);
const modernPlaceFiles = new Set(['globe/modern-facts-data.js','globe/modern-places.js']);
const hydroFiles = new Set(['assets/geo/globe/hydro.js', 'globe/world-physical.js']);
const inline = source => source.replace(/<\/script/gi,'<\\/script');

export function buildOnline(outputDir) {
  if (path.resolve(outputDir)===path.resolve(dist)) throw Error('Choose an output directory separate from the source dist.');
  const dir=path.join(outputDir,'boot');
  mkdirSync(dir,{recursive:true});
  let modernData;
  const manifest=buildBoundaryBuckets(dir,{externalRanges:true,onModernPlaces:source=>{modernData=source;}});
  let html=read('index.html');
  const app=[], renderer=[], channels=[], places=[], physical=[];
  let indexed=false, offices=0;
  html=html.replace(/<script defer src="\.\/([^"?]+)(?:\?[^"]*)?" type="application\/x-atlas-script"><\/script>\n?/g,(_,file)=>{
    if (boundaries.has(file)) {
      if (!indexed) app.push(readFileSync(path.join(dir,'boundary-index.js'),'utf8'));
      indexed=true;
    } else if (officeFiles.has(file) || file==='globe/ruler-facts.js') offices++;
    else if (file==='atlas-data.js') app.push(packKeyframes(read(file)));
    else if (modernPlaceFiles.has(file)) places.push(file==='globe/modern-facts-data.js'?modernData:read(file));
    else if (channelFiles.has(file)) channels.push(read(file));
    else if (shell.has(file)) renderer.push(read(file));
    else if (hydroFiles.has(file)) physical.push(packHydro(read(file)));
    else app.push(read(file));
    return '';
  });
  if (!indexed || places.length!==modernPlaceFiles.size || renderer.length!==shell.size || channels.length!==channelFiles.size ||
    physical.length!==hydroFiles.size || offices!==officeFiles.size+1)
    throw Error('Online and offline script lists disagree');
  function bundle(name,parts) {
    const source=parts.join('\n;\n');
    const hash=createHash('sha256').update(source).digest('hex').slice(0,16);
    const file=name+'-'+hash+'.js';
    writeFileSync(path.join(dir,file),source);
    return file;
  }
  manifest.app=bundle('atlas',app);
  manifest.physical=bundle('physical',physical);
  manifest.channels=bundle('channels',channels);
  manifest.modernPlaces=bundle('modern-places',places);
  const warmup=buildYearWarmupPlan(dir,manifest,source=>bundle('year-batch',[source]));
  manifest.warmup=bundle('year-warmup',[read('globe/year-warmup.js'),'window.startAtlasYearWarmup('+JSON.stringify(warmup)+');']);
  let css='';
  html=html.replace(/<link rel="stylesheet" href="\.\/(globe\/[^"?]+)(?:\?[^"]*)?">\n?/g,(_,file)=>{
    css+=read(file).replaceAll('url("../assets/','url("./assets/')+'\n';
    return '';
  });
  const loader=read('globe/online-loader.js');
  html=html.replace('</head>',()=>'<style>\n'+css+'\n</style>\n<script>window.ATLAS_ASSETS='+JSON.stringify(manifest)+';\n'+inline(loader)+'</script>\n</head>');
  html=html.replace(/<script id="atlas-boot">[\s\S]*?<\/script>/,()=>'<script>'+inline(renderer.join('\n;\n'))+'\nwindow.ATLAS_ONLINE.start();</script>');
  writeFileSync(path.join(outputDir,'index.html'),html);

  // Keep film scripts and styles in step when a returning viewer has an
  // earlier version cached. The atlas itself never requests these resources.
  const films=path.join(outputDir,'experiences');
  mkdirSync(films,{recursive:true});
  const byFilm={
    'zhang-qian':['actors','architecture','silk-road','zhang-qian','silk-journey'],
    chibi:['actors','architecture','ships','river','firelight','chibi','river-journey'],
    galileo:['observatory','planets','studies','galileo','star-journey']
  };
  const shared=new Set(['world','stories','sound','journeys','cinema','player']);
  const ordered=[];
  const shellHTML=read('experiences/interactive.html').replace(/  <script defer src="\.\/([\w.-]+)\.js"><\/script>\n/g,(tag,name)=>{
    if (name==='three.min'||name==='score')return tag;
    if(!shared.has(name) && !Object.values(byFilm).some(parts=>parts.includes(name)))throw Error('Unassigned set script '+name);
    ordered.push(name);
    return '';
  });
  const scenes={};
  for (const [id,parts] of Object.entries(byFilm)) {
    const modules=ordered.filter(name=>shared.has(name)||parts.includes(name));
    if (modules.length!==shared.size+parts.length)throw Error('Missing set scripts for '+id);
    const code=modules.map(name=>read('experiences/'+name+'.js')).join('\n;\n');
    const hash=createHash('sha256').update(code).digest('hex').slice(0,16);
    const file=id+'-'+hash+'.js';
    writeFileSync(path.join(films,file),code);
    scenes[id]='./'+file;
  }
  // Preload only the requested set alongside Three.js. Wait for the shared
  // deferred libraries and the document before initializing the viewer.
  const bootstrap=`<script>
    (()=>{
      const sets=${JSON.stringify(scenes)};
      const key=new URLSearchParams(location.search).get('event');
      const src=Object.prototype.hasOwnProperty.call(sets,key)?sets[key]:sets['zhang-qian'];
      const hint=document.createElement('link');
      hint.rel='preload';hint.as='script';hint.href=src;
      document.head.append(hint);
      document.addEventListener('DOMContentLoaded',()=>{
        const scene=document.createElement('script');
        scene.src=src;
        scene.onerror=()=>{
          const boot=document.getElementById('boot');
          boot.querySelector('p').textContent='场景载入中断，请检查网络。';
          const retry=document.createElement('a');
          retry.href=location.href;retry.textContent='重新加载';boot.append(retry);
        };
        document.head.append(scene);
      },{once:true});
    })();
  </script>`;
  const player=shellHTML.replace('</head>',bootstrap+'\n</head>').replace(/(src|href)="\.\/([\w.-]+\.(?:js|css))"/g,(_,attr,file)=>{
    const hash=createHash('sha256').update(read('experiences/'+file)).digest('hex').slice(0,12);
    return attr+'="./'+file+'?v='+hash+'"';
  });
  // A revised recording must not get paired with captions from another cut.
  const audio={};
  for (const file of readdirSync(path.join(dist,'experiences/audio'))) {
    if (!file.endsWith('.mp3')) continue;
    const bytes=readFileSync(path.join(dist,'experiences/audio',file));
    const hash=createHash('sha256').update(bytes).digest('hex').slice(0,12);
    audio[file.slice(0,-4)]='./audio/'+file+'?v='+hash;
  }
  const archivalAudio=Object.fromEntries(Object.entries(audio).filter(([key])=>!key.endsWith('-foley')));
  const media={};
  for(const file of readdirSync(path.join(dist,'experiences/reels'))){
    if(file!=='stage.js'&&!/\.(?:webp|mp4)$/.test(file))continue;
    const bytes=readFileSync(path.join(dist,'experiences/reels',file));
    const hash=createHash('sha256').update(bytes).digest('hex').slice(0,12);
    media[file]='./reels/'+file+'?v='+hash;
  }
  // Keep the archival interactive version on a separate entry point. Only the
  // cinema player loads on direct map links. Its effects are imported on demand.
  const theatre=read('experiences/index.html').replace(/(src|href)="\.\/([\w./-]+\.(?:js|css))"/g,(_,attr,file)=>{
    const hash=createHash('sha256').update(read('experiences/'+file)).digest('hex').slice(0,12);
    return attr+'="./'+file+'?v='+hash+'"';
  });
  writeFileSync(path.join(films,'index.html'),theatre.replace('</head>',
    '<script>window.ATLAS_AUDIO='+JSON.stringify(audio)+';window.ATLAS_REELS='+JSON.stringify(media)+'</script>\n</head>'));
  writeFileSync(path.join(films,'interactive.html'),player.replace('</head>',
    '<script>window.ATLAS_AUDIO='+JSON.stringify(archivalAudio)+'</script>\n</head>'));
}

if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw Error('Usage: node tools/build-online.mjs <output-dir>');
  buildOnline(process.argv[2]);
}
