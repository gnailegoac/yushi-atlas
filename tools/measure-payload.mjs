// Run `node tools/measure-payload.mjs` or pass individual years, e.g. -260 250 1991.
// Each file is compressed separately at Node's default gzip level. These are
// reproducible payload sizes, not estimates of real-world page load times.
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';
import {gzipSync} from 'node:zlib';
import {buildOnline} from './build-online.mjs';

export function measurePayload(dir,years=[-1700000,-260,-104,250,1644,1949,1991,2000]){
  if(!years.length)throw Error('At least one startup year is required');
  const html=readFileSync(path.join(dir,'index.html'),'utf8');
  const head=html.match(/<script>(window\.ATLAS_ASSETS=[\s\S]*?)<\/script>/)[1];
  const sizes=new Map();
  const read=file=>readFileSync(path.join(dir,file));
  function size(file){
    if(!sizes.has(file)){
      const source=read(file);
      sizes.set(file,{bytes:source.length,gzipBytes:gzipSync(source).length});
    }
    return sizes.get(file);
  }
  function sum(files){
    const payload={requests:files.length,bytes:0,gzipBytes:0};
    for(const file of files){
      const counts=size(file);
      payload.bytes+=counts.bytes;
      payload.gzipBytes+=counts.gzipBytes;
    }
    return payload;
  }
  // Ask the deployed bootstrap for its own preload list so the measurement
  // follows future changes to the loader's filenames and year routing.
  let assets;
  const startup=years.map(year=>{
    const files=['index.html'],window={};
    runInNewContext(head,{
      window,URLSearchParams,location:{search:'?year='+year},
      document:{createElement:()=>({}),head:{append(node){
        if(node.rel==='preload' && node.as==='script')files.push(node.href);
      }}},
    });
    if(!Number.isInteger(year)||year!==window.ATLAS_ONLINE.year)throw Error('Unsupported year '+year);
    assets=window.ATLAS_ASSETS;
    return {year,...sum(files)};
  });
  const boot=file=>'boot/'+file;
  const plan=read(boot(assets.warmup)).toString('utf8');
  const batches=JSON.parse(plan.match(/\nwindow\.startAtlasYearWarmup\(([^\n]+)\);$/)[1]);
  return {
    scope:'HTML and startup scripts only. No channels, font, icon, texture upgrades or HTTP headers.',
    startup,
    html:size('index.html'),
    application:size(boot(assets.app)),
    deferredPhysical:assets.physical ? size(boot(assets.physical)) : null,
    optionalChannels:size(boot(assets.channels)),
    warmupPlan:size(boot(assets.warmup)),
    allWarmupPayloadsBeforeCacheHits:sum(batches.map(([file])=>boot(file))),
  };
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dir=mkdtempSync(path.join(tmpdir(),'yushi-payload-'));
  try{
    buildOnline(dir);
    const args=process.argv.slice(2);
    console.log(JSON.stringify(measurePayload(dir,args.length?args.map(Number):undefined),null,2));
  }finally{
    rmSync(dir,{recursive:true,force:true});
  }
}
