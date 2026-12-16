// node tools/terrain-smoke.cjs <built directory or URL> <output> [--before=<baseline>] [region ...]
// The optional Playwright dependency and Chrome match tools/browser-smoke.mjs.
// Examples:
// node tools/terrain-smoke.cjs _site ../before
// node tools/terrain-smoke.cjs https://example.org/atlas/ ../after --before=../before gorges alps
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {once} = require('node:events');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

const sites = [
  ['gorges', '长江三峡', 110.05, 30.98],
  ['sichuan', '四川盆地', 104.95, 30.45],
  ['hengduan', '川西横断山谷', 100.65, 29.68],
  ['delta', '长江三角洲', 120.72, 31.33],
  ['alps', '阿尔卑斯山', 9.54, 46.59],
  ['italy', '意大利中部', 12.04, 43.17],
  ['andes', '安第斯山', -72.39, -13.4],
  ['canyon', '科罗拉多大峡谷', -112.2, 36.1]
];
const viewport = {width:1440, height:1440};
const dpr = 2, zoom = 15, year = 2000;
const clip = {x:208, y:400, width:1024, height:640};

// Serve local snapshots read-only on an ephemeral loopback port. This keeps
// Chromium's normal image negotiation, JS loading and caching behavior.
async function serve(directory) {
  const root = fs.realpathSync(directory);
  assert(fs.statSync(path.join(root,'index.html')).isFile(), 'Expected a built atlas directory');
  const mime = {html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css',
    woff2:'font/woff2', svg:'image/svg+xml', webp:'image/webp', avif:'image/avif', png:'image/png'};
  const server = http.createServer((req,res) => {
    try {
      const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const file = fs.realpathSync(path.join(root, name === '/' ? 'index.html' : name));
      if (!file.startsWith(root+path.sep) || !fs.statSync(file).isFile()) throw Error();
      res.writeHead(200, {'Content-Type':mime[path.extname(file).slice(1)] || 'application/octet-stream'});
      fs.createReadStream(file).on('error', err=>res.destroy(err)).pipe(res);
    } catch {
      res.writeHead(404).end();
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server,'listening');
  return server;
}

async function capture(page, root, site, all, folder) {
  const [key, title, lon, lat] = site;
  const file = key + (all ? '-all.png' : '-water.png');
  const url = new URL(root);
  // Keep the historical markers out of the terrain-only comparison crops.
  url.search = new URLSearchParams({year, channels:'', camera:[lon,lat,zoom].join(',')});
  if (!all) url.searchParams.set('hide','regions,places,terrain');
  const began = Date.now();
  await page.goto(url.href, {waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.GLOBE_HISTORY && document.querySelector('#loadState').hidden &&
    !document.querySelector('.rail').inert && window.ATLAS_ONLINE?.globe);
  // Isolate the renderer for comparable, centred crops without a UI mode.
  await page.addStyleTag({content:`
    main .masthead,main .timeline,main .rail,main #coordinates,main .scale{visibility:hidden}
    main #mapFocus{inset:0!important}
    main .space::after{display:none}
  `});
  const regional = lon > 75 && lon < 135 && lat > 15 && lat < 55;
  await page.waitForFunction(({regional,lon,lat,zoom,all})=>{
    const v = window.ATLAS_ONLINE.globe.getView();
    if (v.textureError) throw Error('Terrain not available: '+v.textureError);
    // 6daff76 exposes a single East Asia detail raster. Newer builds stream
    // additional levels for the current viewport on every continent.
    const detail = 'reliefLevel' in v ? v.reliefLevel===2 && v.waterDetail===true : !regional || v.detailReady;
    return v.ready && v.textureQuality==='full' && detail &&
      window.GLOBE_RIVERS && window.GLOBE_LAKES && window.GLOBE_TERRAIN &&
      Math.abs(v.lon-lon)<.00001 && Math.abs(v.lat-lat)<.00001 && v.zoom===zoom &&
      v.cx===innerWidth/2 && v.cy===innerHeight/2 && v.layers.rivers &&
      ['regions','places','terrain'].every(k=>v.layers[k]===all);
  }, {regional,lon,lat,zoom,all});
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  await page.waitForLoadState('networkidle');
  const state = await page.evaluate(async ({x,y,width,height})=>{
    const globe = window.ATLAS_ONLINE.globe;
    // Wait for ResizeObserver, decoded texture upload and browser compositing.
    for (let i=0;i<3;i++) await new Promise(resolve=>requestAnimationFrame(resolve));
    const v = globe.getView(), canvas = document.querySelector('#earth');
    return {
      projection:{lon:v.lon,lat:v.lat,zoom:v.zoom,radius:v.radius,center:[v.cx,v.cy],
        topLeft:globe.unproject(x,y), bottomRight:globe.unproject(x+width,y+height),
        buffer:[canvas.width,canvas.height]},
      layers:v.layers, quality:v.textureQuality, regional:v.detailReady, reliefLevel:v.reliefLevel,
      waterDetail:v.waterDetail, error:v.textureError,
      images:performance.getEntriesByType('resource').map(e=>new URL(e.name).pathname)
        .filter(p=>/\.(avif|webp|png|jpe?g)$/i.test(p))
    };
  }, clip);
  assert(!state.error, file+' '+state.error);
  assert.deepEqual(state.projection.buffer,[viewport.width*dpr,viewport.height*dpr]);
  assert.equal(state.quality,'full');
  if (state.reliefLevel!==undefined) {
    assert.equal(state.reliefLevel,2,file);
    assert.equal(state.waterDetail,true,file);
  }
  const png = await page.screenshot({clip, type:'png', scale:'device'});
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[clip.width*dpr,clip.height*dpr]);
  fs.writeFileSync(path.join(folder,file),png);
  console.log(file, (png.length/1024).toFixed(0)+' KiB', Date.now()-began+' ms',
    state.reliefLevel ? 'relief '+state.reliefLevel+' · '+state.images.length+' images' : state.images.join(' '));
  return {file,title,all,url:url.href,...state};
}

// Both sides use the original PNGs. Only the browser's clipping edge moves.
function comparison(folder,before,shots) {
  const rel=path.relative(folder,before);
  const prefix=path.isAbsolute(rel) ? pathToFileURL(before).href : rel.split(path.sep).map(encodeURIComponent).join('/');
  const choices=shots.map(s=>'<option value="'+s.file+'">'+s.title+' · '+(s.all?'全部图层':'地形与水系')+'</option>');
  fs.writeFileSync(path.join(folder,'compare.html'),`<!doctype html>
<html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>舆时 · 地形对比</title>
<style>
*{box-sizing:border-box}
body{background:#081522;color:#f5f0e8;font:15px system-ui;margin:0 auto;width:min(96%,154vh,2048px);padding:18px 0}
header,footer,section{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header{justify-content:space-between;margin-bottom:14px}
h1{margin:0;font:600 23px Georgia,"Songti SC","SimSun",serif;letter-spacing:2px;color:#f8dba7}
small{display:block;margin-top:6px;font-size:13px;letter-spacing:.3px;color:#b8c6d4}
select{font:inherit;max-width:100%;color:inherit;border:1px solid #446076;border-radius:8px;background:#172b3c;padding:9px 12px}
footer{margin:15px 0 0;justify-content:space-between}
a{color:#d0e6f9;font-size:14px;text-underline-offset:4px}
input{flex:1;min-width:52px;accent-color:#f4d79d}
main{position:relative;isolation:isolate;--edge:50%;border-radius:10px;overflow:hidden;touch-action:pan-y;cursor:ew-resize;user-select:none}
img{display:block;width:100%;pointer-events:none}#old{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--edge)) 0 0)}
main::after,main::before{content:"";position:absolute;inset:0 auto 0 var(--edge);background:white;width:2px;box-shadow:0 0 5px #102438}
main::before{content:"◀   ▶";white-space:pre;z-index:1;font:12px/38px system-ui;text-align:center;width:38px;height:38px;top:50%;border-radius:50%;color:#18354c;transform:translate(-48%,-50%)}
b{position:absolute;top:14px;left:14px;padding:5px 10px;border-radius:6px;background:#0b213ad4;color:white;pointer-events:none;font-size:13px}
b:last-child{left:auto;right:14px}
@media(max-width:600px){body{width:96%}footer{gap:5px}a{font-size:12px}h1{font-size:20px}small{font-size:12px}b{top:8px;left:8px}b:last-child{right:8px}}
</style>
<header><div><h1>舆时 · 地形对比</h1><small>同一视角 · 15 倍缩放 · 拖动地图上的分界线查看变化</small></div>
<select id="choice" aria-label="地区和图层">${choices.join('')}</select></header>
<main><img id="current" alt="新版地图"><img id="old" alt="原版地图"><b>原版</b><b>新版</b></main>
<footer><a id="left" target="_blank">原版大图</a>
<input id="slider" type="range" aria-label="调整分界位置" value="50">
<a id="right" target="_blank">新版大图</a></footer>
<script>
const el=id=>document.getElementById(id);
el('choice').onchange=()=>{
  const file=el('choice').value;
  el('old').src=el('left').href="${prefix}/"+file;
  el('current').src=el('right').href=file;
};
el('choice').onchange();
const map=document.querySelector('main'),slider=el('slider');
slider.oninput=()=>map.style.setProperty('--edge',slider.value+'%');
function drag(e){
  const bounds=map.getBoundingClientRect();
  slider.value=100*(e.clientX-bounds.left)/bounds.width;
  slider.oninput();
}
map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag(e);};
map.onpointermove=e=>{if(map.hasPointerCapture(e.pointerId))drag(e);};
</script></html>`);
}

async function main() {
  const [site,folder,...args] = process.argv.slice(2);
  assert(site && folder,'Usage: node tools/terrain-smoke.cjs <directory or URL> <output> [--before=<baseline>] [region ...]');
  const before = args.find(a=>a.startsWith('--before='))?.slice(9);
  const keys = args.filter(a=>!a.startsWith('--before='));
  for (const key of keys) assert(sites.some(s=>s[0]===key),'Unknown region: '+key);
  const selected = sites.filter(s=>!keys.length || keys.includes(s[0]));
  fs.mkdirSync(folder,{recursive:true});
  const manifest = {site,year,viewport,dpr,clip,shots:[]};
  const baseline = before && JSON.parse(fs.readFileSync(path.join(before,'manifest.json'),'utf8'));
  if (baseline) {
    assert.notEqual(fs.realpathSync(before),fs.realpathSync(folder),'Use a separate output folder');
    for (const key of ['year','viewport','dpr','clip']) assert.deepEqual(manifest[key],baseline[key],key);
  }
  const local = /^https?:\/\//.test(site) ? null : await serve(site);
  const root = local ? 'http://127.0.0.1:'+local.address().port+'/' : site;
  let browser;
  try {
    browser = await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
    manifest.browser = browser.version();
    const page = await browser.newPage({viewport,deviceScaleFactor:dpr,reducedMotion:'reduce'});
    page.setDefaultTimeout(45000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
    for (const s of selected) {
      for (const all of [false,true]) {
        const shot = await capture(page,root,s,all,folder);
        assert.deepEqual(errors,[],errors.join('\n'));
        if (all) assert.deepEqual(shot.projection,manifest.shots.at(-1).projection,'Layer toggle changed map framing');
        if (baseline) {
          const ref=baseline.shots.find(p=>p.file===shot.file);
          assert(ref && fs.existsSync(path.join(before,ref.file)), 'Missing baseline for '+shot.file);
          for (const key of ['projection','layers']) assert.deepEqual(shot[key],ref[key],shot.file+' '+key);
        }
        manifest.shots.push(shot);
        fs.writeFileSync(path.join(folder,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
      }
    }
    if (baseline) comparison(folder,before,manifest.shots);
    console.log(manifest.shots.length+' screenshots in '+path.resolve(folder));
  } finally {
    await browser?.close();
    local?.close();
  }
}
main().catch(err=>{console.error(err);process.exitCode=1;});
