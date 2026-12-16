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
    async function checkDefaults(){
      const enabled=await p.locator('.masthead [data-browse]:visible').evaluateAll(buttons=>buttons.map(b=>b.dataset.browse));
      assert.deepEqual(enabled,['war','person','event']);
      assert.equal(await p.locator('#mapToolsDialog [data-channel][aria-pressed="true"]').count(),3);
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
      await p.locator('#channelContent').filter({has:p.locator('.channelTitle'),hasText:word}).waitFor();
      assert.equal(await p.locator('#channelContent [data-journey],#channelContent [data-journey-node],#tripPanel').count(),0);
    }
    const choose=id=>p.locator('#channelIndexBody [data-node="'+id+'"]').tap();
    const next=()=>p.locator('#channelContent [data-step="1"]').tap();
    const camera=()=>p.evaluate(()=>{
      const {lon,lat,zoom}=window.ATLAS_ONLINE.globe.getView();
      return [lon,lat,zoom];
    });
    async function savedNode(track,node){
      await p.waitForFunction(([track,node])=>{
        const q=new URL(location.href).searchParams;
        return q.get('track')===track&&q.get('node')===node&&!q.has('journey')&&!q.has('journeyNode')&&!q.has('stop');
      },[track,node]);
    }
    await p.goto(new URL('?year=250',url).href,{waitUntil:'domcontentloaded'});
    await waitYear(250);
    await checkDefaults();
    await p.locator('#channelContent [data-project]').first().waitFor();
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
    await choose('second-world-war-visit-1942-2');
    await step(1942,'中途岛');
    await p.evaluate(()=>window.ATLAS_ONLINE.globe.focus(131,24,16,false));
    const midWar=await camera();
    await next();
    await step(1942,'阿拉曼');
    await savedNode('second-world-war','second-world-war-visit-1942-3');
    assert.ok(!new URL(p.url()).searchParams.has('channels'),'a saved node with all channels enabled should use the defaults');
    assert.deepEqual(await camera(),midWar,'same-year changes should preserve a custom view');
    await p.waitForFunction(()=>window.ATLAS_ONLINE.globe.getView().reliefLevel>0);
    await p.reload({waitUntil:'domcontentloaded'});await step(1942,'阿拉曼');
    await checkDefaults();
    await search('曹操');
    await p.locator('#channelIndexBody [data-track="cao-cao"]').tap();
    const rows=p.locator('#channelIndexBody .channelRow');
    assert.match(await rows.first().innerText(),/155年.*谯县/s);
    assert.match(await rows.nth(1).innerText(),/174年.*孝廉/s);
    await shot('cao-key');
    await p.locator('[data-chronology="annual"]').tap();
    assert.match(await rows.nth(1).innerText(),/156\s*年/);
    await p.locator('[data-chronology="key"]').tap();
    await choose('cao-cao-life-189-3');
    await step(189,'陈留');
    await search('曹操 196');
    await choose('cao-cao-life-196-1');
    await step(196,'洛阳');
    await holdYear(202);
    await p.locator('#indexOpen').tap();
    await p.fill('#timeInput','202');await p.press('#timeInput','Enter');
    await p.waitForFunction(()=>window.finishYear!==undefined);
    assert.equal(await p.locator('#channelContent').evaluate(el=>el.inert),true);
    await p.locator('#indexOpen').tap();
    await p.fill('#timeInput','196');await p.press('#timeInput','Enter');
    await releaseYear();await step(196,'洛阳');
    await next();await step(196,'迁都');
    await next();await step(196,'屯田');
    await search('曹操');
    await p.locator('#channelIndexBody [data-track="cao-cao"]').tap();
    await choose('cao-cao-life-155-1');
    await step(155,'谯县');await shot('cao-first');
    assert.equal(await p.isDisabled('#channelContent [data-step="-1"]'),true);
    await savedNode('cao-cao','cao-cao-life-155-1');
    const link=new URL(p.url());
    link.searchParams.set('camera','113,34,28');
    await p.goto(link.href,{waitUntil:'domcontentloaded'});await step(155,'谯县');
    assert.deepEqual(await camera(),[113,34,28]);
    await p.locator('#quickSearch').tap();
    await p.fill('#searchInput','屯田');
    await p.locator('#results .chronicle').filter({hasText:'曹操'}).first().tap();
    await waitYear(196);
    await p.waitForFunction(()=>Math.abs(window.ATLAS_ONLINE.globe.getView().lon-114.01)<.01);
    await search('伽利略 1605');
    await holdYear(1605);
    await choose('position-galileo-1605');
    await p.waitForFunction(()=>window.finishYear!==undefined);
    assert.match(await p.innerText('#regionPanel'),/屯田/);
    assert.equal(await p.locator('#channelContent').evaluate(el=>el.inert),true);
    await releaseYear();
    await step(1605,'帕多瓦');
    await savedNode('galileo','position-galileo-1605');
    await p.locator('#mapToolsOpen').tap();
    await p.selectOption('#areaSelect','china');
    await search('韩信');
    await p.locator('#channelIndexBody [data-track="han-xin"]').tap();
    await choose('han-xin-life--230-1');
    await step(-230,'淮阴');
    await search('韩信 前204');
    await choose('han-xin-visit--204-1');
    await step(-204,'井陉');await shot('han');
    await p.setViewportSize({width:390,height:844});
    await search('故宫');
    await shot('directory-mobile');
    await p.locator('#channelIndexBody [data-track="palace-south"]').tap();
    await choose('palace-south-beiping');
    await step(1933,'北平');await next();
    await step(1933,'郑州');
    await search('伦敦大火');
    await p.locator('#channelIndexBody [data-track="london-fire"]').tap();
    await choose('london-fire-oven');
    await step(1666,'布丁巷');
    const [lon,lat]=await camera();
    assert.ok(Math.abs(lon+.085)<.001&&Math.abs(lat-51.51)<.001,'the directory should locate Pudding Lane');
    await p.evaluate(()=>{
      const map=window.ATLAS_ONLINE.globe,{lon,lat}=map.getView();
      map.focus(lon,lat,60,false);
    });
    assert.equal((await camera())[2],60);
    // Let WebKit finish loading the local relief before navigating away.
    await p.waitForFunction(()=>window.ATLAS_ONLINE.globe.getView().reliefLevel===2);
    await shot('local-event');
    await p.goto(new URL('?journey=second-world-war&stop=5&year=1943',url).href,{waitUntil:'domcontentloaded'});
    await step(1943,'斯大林格勒');
    await savedNode('second-world-war','stalingrad');
    assert.equal(await p.locator('a[href^="http"],#compare,.cameraTools,#channelFilms').count(),0);
    assert.deepEqual(errors,[]);
    console.log(wk?'WebKit':'Chrome',url,'directory, BCE, same-year steps, saved camera, local zoom, legacy links OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
