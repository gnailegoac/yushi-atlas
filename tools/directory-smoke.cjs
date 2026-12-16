// node tools/directory-smoke.cjs http://127.0.0.1:8776/ [webkit]
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:8776/',wk=process.argv[3]==='webkit',out=process.env.ATLAS_SHOTS;
(async()=>{
  const browser=wk?await webkit.launch({executablePath:process.env.WEBKIT_BIN||webkit.executablePath()}):
    await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>{console.error('Page error',p.url(),e.message);errors.push(e.message);});
    p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
    p.setDefaultTimeout(45000);
    const shot=async key=>{
      if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,key+'.jpg'),quality:88});}
    };
    async function waitYear(y){
      await p.waitForFunction(y=>+document.querySelector('#timeOpen').getAttribute('aria-valuenow')===y&&
        +document.querySelector('#ruler').getAttribute('aria-valuenow')===y&&document.querySelector('#loadState').hidden&&
        document.querySelector('#regionPanel').getAttribute('aria-busy')!=='true',y);
    }
    // Keep the actual map and UI running. Gate only the selected year's
    // network promise, even when background prefetch already filled its cache.
    async function holdYear(y){
      await p.evaluate(y=>{
        const a=window.ATLAS_ONLINE,{hasYear,loadYear}=a;
        a.hasYear=n=>n!==y&&hasYear(n);
        a.loadYear=n=>n!==y?loadYear(n):new Promise((resolve,reject)=>{
          window.finishYear=async fail=>{
            delete window.finishYear;
            a.hasYear=hasYear;a.loadYear=loadYear;
            if(fail)reject(new Error('simulated failed year'));
            else resolve(await loadYear(y));
          };
        });
      },y);
    }
    async function releaseYear(fail=false){
      await p.waitForFunction(()=>typeof window.finishYear==='function');
      await p.evaluate(fail=>window.finishYear(fail),fail);
    }
    async function search(term){
      console.log('Search',term);
      await p.locator('#quickSearch').tap();
      await p.locator('#searchInput').fill(term);
      await p.locator('#searchChannels').tap();
      await p.locator('#channelIndexBody .searchCount').waitFor();
      assert.equal(await p.inputValue('#channelFilter'),term);
    }
    async function step(y,word){
      await waitYear(y);
      await p.waitForFunction(([y,word])=>{
        const panel=document.querySelector('#tripPanel');
        return !panel.hidden&&panel.dataset.year===String(y)&&['playing','stopped'].includes(panel.dataset.state)
          &&panel.innerText.includes(word);
      },[y,word]);
    }
    await p.goto(new URL('?year=250',url).href,{waitUntil:'domcontentloaded'});
    await waitYear(250);
    await holdYear(251);
    await p.locator('#next').tap();
    await p.waitForFunction(()=>window.finishYear!==undefined);
    // Stepping back before the new map arrives cancels the outstanding request.
    await p.locator('#previous').tap();
    await releaseYear();await waitYear(250);
    await holdYear(251);await p.locator('#next').tap();
    await releaseYear(true);
    await p.locator('#retryLoad').tap();
    await waitYear(251);
    await search('二战 中途岛');
    await shot('cross-search');
    await p.locator('#channelIndexBody [data-node]').first().tap();
    await waitYear(1942);
    await p.locator('#channelContent [data-journey-node]').tap();
    await step(1942,'中途岛');
    await p.locator('#tripNext').tap();
    await step(1942,'阿拉曼');
    await p.waitForFunction(()=>new URL(location.href).searchParams.get('journeyNode')==='second-world-war-visit-1942-3');
    const saved=new URL(p.url());
    assert.equal(saved.searchParams.get('journey'),'second-world-war');
    assert.ok(saved.searchParams.get('journeyNode'));
    await p.waitForFunction(()=>window.ATLAS_ONLINE.globe.getView().reliefLevel>0);
    await p.reload({waitUntil:'domcontentloaded'});await step(1942,'阿拉曼');
    await p.locator('#tripClose').tap();
    await search('曹操');
    await p.locator('#channelIndexBody [data-track="cao-cao"]').tap();
    const rows=p.locator('#channelIndexBody .channelRow');
    assert.match(await rows.first().innerText(),/155年.*谯县/s);
    assert.match(await rows.nth(1).innerText(),/174年.*孝廉/s);
    await shot('cao-key');
    await p.locator('[data-chronology="annual"]').tap();
    assert.match(await rows.nth(1).innerText(),/156 年/);
    await p.locator('[data-chronology="key"]').tap();
    await p.locator('[data-node="cao-cao-life-189-3"]').first().tap();
    await waitYear(189);
    await p.locator('#channelContent [data-journey-node]').tap();
    await step(189,'陈留');
    await p.locator('#tripYears [data-year="196"]').first().tap();
    await step(196,'洛阳');
    await holdYear(202);
    await p.locator('#indexOpen').tap();
    await p.fill('#timeInput','202');await p.press('#timeInput','Enter');
    await p.waitForFunction(()=>window.finishYear!==undefined);
    await p.locator('#tripNext').tap();await step(196,'迁都');
    await releaseYear();await step(196,'迁都');
    await p.locator('#tripNext').tap();await step(196,'屯田');
    await p.locator('#tripClose').tap();
    await search('曹操');
    await p.locator('[data-journey="cao-cao"]').first().tap();
    await step(155,'谯县');await shot('cao-first');
    await p.focus('#earth');await p.keyboard.press('Space');
    assert.equal(await p.locator('#tripPanel').getAttribute('data-state'),'paused');
    await p.waitForFunction(()=>new URL(location.href).searchParams.get('journey')==='cao-cao'&&new URL(location.href).searchParams.get('year')==='155');
    const link=new URL(p.url());
    link.searchParams.set('camera','113,34,28');
    await p.goto(link.href,{waitUntil:'domcontentloaded'});await step(155,'谯县');
    const v=await p.evaluate(()=>window.ATLAS_ONLINE.globe.getView());
    assert.deepEqual([v.lon,v.lat,v.zoom],[113,34,28]);
    await p.locator('#quickSearch').tap();
    await p.fill('#searchInput','屯田');
    await p.locator('#results .chronicle').filter({hasText:'曹操'}).first().tap();
    await waitYear(196);await p.locator('#tripPanel').waitFor({state:'hidden'});
    await p.waitForFunction(()=>Math.abs(window.ATLAS_ONLINE.globe.getView().lon-114.01)<.01);
    await p.locator('#quickSearch').tap();
    await p.fill('#searchInput','伽利略 1605');
    await p.locator('#searchChannels').tap();
    await holdYear(1605);
    await p.locator('#channelIndexBody [data-node="position-galileo-1605"]').tap();
    await p.waitForFunction(()=>window.finishYear!==undefined);
    const stale=p.locator('#channelContent [data-journey-node]');
    assert.equal(await stale.getAttribute('data-journey-node'),'cao-cao-xu');
    assert.equal(await p.locator('#channelContent').evaluate(el=>el.inert),true);
    await releaseYear();
    await waitYear(1605);
    assert.equal(await stale.getAttribute('data-journey-node'),'position-galileo-1605');
    await p.locator('#channelContent [data-journey-node]').tap();await step(1605,'帕多瓦');
    await p.locator('#mapToolsOpen').tap();
    await p.selectOption('#areaSelect','china');
    await p.locator('#tripPanel').waitFor({state:'hidden'});
    await search('韩信');
    await p.locator('#channelIndexBody [data-journey="han-xin"]').tap();
    await step(-230,'淮阴');
    await p.locator('#tripYears [data-year="-204"]').first().tap();
    await step(-204,'井陉');await shot('han');
    await p.locator('#tripClose').tap();
    await p.setViewportSize({width:390,height:844});
    await search('故宫');
    await shot('directory-mobile');
    await p.locator('#channelIndexBody [data-journey="palace-south"]').tap();
    await step(1933,'北平');await p.locator('#tripNext').tap();
    await step(1933,'郑州');
    await p.locator('#tripClose').tap();
    await search('伦敦大火');
    await p.locator('#channelIndexBody [data-journey="london-fire"]').tap();
    await step(1666,'布丁巷');
    await p.waitForFunction(()=>window.ATLAS_ONLINE.globe.getView().zoom===60);
    // Let WebKit finish loading the local relief before navigating away.
    await p.waitForFunction(()=>window.ATLAS_ONLINE.globe.getView().reliefLevel===2);
    await shot('local-event');
    await p.goto(new URL('?journey=second-world-war&stop=5&year=1943',url).href,{waitUntil:'domcontentloaded'});
    await step(1943,'斯大林格勒');
    assert.equal(await p.locator('a[href^="http"],#compare,.cameraTools,#channelFilms').count(),0);
    assert.deepEqual(errors,[]);
    console.log(wk?'WebKit':'Chrome',url,'directory, BCE, same-year steps, saved camera, local zoom, legacy links OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
