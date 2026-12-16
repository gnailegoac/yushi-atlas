import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
const channelFiles = new Set(['war-tracks', 'person-tracks', 'campaign-context', 'collective-events',
  'disasters', 'disasters-china', 'disasters-seismic', 'disasters-storms', 'disasters-climate',
  'annual-people', 'biography-stops', 'channel-additions', 'channel-catalog', 'routes', 'trip'].map(name=>'globe/'+name+'.js'));
const modernPlaceFiles = new Set(['globe/modern-facts-data.js','globe/modern-places.js']);
const hydroFiles = new Set(['assets/geo/globe/hydro.js', 'globe/world-physical.js']);
const inline = source => source.replace(/<\/script/gi,'<\\/script');

// Old bookmarks may include a saved map as well as the requested journey.
// Only inherit map state from this same deployment, never a redirect target.
function redirectJourney() {
  const legacy = new URL(location.href), home = new URL('../', legacy);
  const from = legacy.searchParams, to = home.searchParams;
  if (from.has('return')) {
    try {
      const back = new URL(from.get('return'), legacy);
      if (back.origin === home.origin &&
          [home.pathname, home.pathname + 'index.html', home.pathname.slice(0, -1)].includes(back.pathname)) {
        for (const key of ['year', 'view', 'channels', 'node', 'track', 'compare', 'camera', 'hide']) {
          if (back.searchParams.has(key)) to.set(key, back.searchParams.get(key));
        }
      }
    } catch { /* Ignore malformed return URLs. */ }
  }
  const hash = legacy.hash.slice(1);
  const fallback = ['zhang-qian', 'chibi', 'galileo'].includes(hash) ? hash : 'zhang-qian';
  to.set('journey', from.get('event') || from.get('track') || fallback);
  if (from.get('mode') === 'tour') to.set('mode', 'tour');
  for (const key of ['track', 'stop', 'chapter', 'node']) {
    if (from.has(key)) to.set(key === 'node' ? 'journeyNode' : key, from.get(key));
  }
  location.replace(home.href);
}

function writeRedirects(out) {
  const dir = path.join(out, 'experiences');
  mkdirSync(dir, {recursive:true});
  const html = '<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><title>舆时 · 历史轨迹</title>' +
    '<script id="journey-redirect">(' + redirectJourney + ')()</script></html>';
  for (const name of ['index.html', 'interactive.html', 'offline.html']) {
    writeFileSync(path.join(dir, name), html);
  }
}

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
  renderer.unshift(read('globe/relief.js'));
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

  writeRedirects(outputDir);
}

if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw Error('Usage: node tools/build-online.mjs <output-dir>');
  buildOnline(process.argv[2]);
}
