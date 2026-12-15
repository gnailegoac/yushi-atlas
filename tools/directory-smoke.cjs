// node tools/directory-smoke.cjs http://127.0.0.1:8776/ [webkit]
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:8776/',wk=process.argv[3]==='webkit',out=process.env.ATLAS_SHOTS;
(async()=>{
  const browser=wk?await webkit.launch({executablePath:process.env.WEBKIT_BIN||webkit.executablePath()}):
    await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
    p.setDefaultTimeout(45000);
    const shot=async key=>{
      if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,key+'.jpg'),quality:88});}
    };
    async function waitYear(y){
      await p.waitForFunction(y=>+document.querySelector('#timeOpen').getAttribute('aria-valuenow')===y&&
        +document.querySelector('#ruler').getAttribute('aria-valuenow')===y&&document.querySelector('#loadState').hidden,y);
    }
    async function search(term){
      console.log('Search',term);
      await p.locator('#channelsOpen').tap();
      await p.locator('#channelFilter').fill(term);
      await p.locator('#channelIndexBody .searchCount').waitFor();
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
    await p.reload({waitUntil:'domcontentloaded'});await step(1942,'阿拉曼');
    await p.locator('#tripClose').tap();
    await search('韩信');
    await p.locator('#channelIndexBody [data-journey="han-xin"]').tap();
    await step(-206,'南郑');
    await p.locator('#tripYears [data-year="-204"]').tap();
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
    await shot('local-event');
    await p.goto(new URL('?journey=second-world-war&stop=5&year=1943',url).href,{waitUntil:'domcontentloaded'});
    await step(1943,'斯大林格勒');
    assert.equal(await p.locator('a[href^="http"],#compare,.cameraTools,#channelFilms').count(),0);
    assert.deepEqual(errors,[]);
    console.log(wk?'WebKit':'Chrome',url,'directory, BCE, same-year steps, sharing, local zoom, legacy links OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
