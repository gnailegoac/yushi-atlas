// node tools/journey-smoke.cjs http://localhost:8776/ [chrome|webkit]
// Exercise static node navigation, annual records and legacy bookmarks on the same globe.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const base=process.argv[2]||'http://localhost:8776/',wk=process.argv[3]==='webkit',out=process.env.ATLAS_SHOTS;
(async()=>{
  const browser=wk?await webkit.launch({executablePath:process.env.WEBKIT_BIN||webkit.executablePath()}):await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true}),errors=[],files=[],docs=[];
    p.setDefaultTimeout(45000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{files.push(r.url());if(r.isNavigationRequest())docs.push(r.url())});
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    const shot=async name=>{if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,(wk?'webkit-':'chrome-')+name+'.jpg'),quality:90})}};
    const open=async params=>{
      await p.goto(new URL('?'+params,base).href,{waitUntil:'domcontentloaded'});
      await p.waitForFunction(()=>window.ATLAS_CHANNELS&&window.ATLAS_ONLINE?.globe?.getView().ready&&document.getElementById('loadState').hidden);
      await p.evaluate(()=>{
        const $=id=>document.getElementById(id);
        window.firstEarth=$('earth');window.annual=[+$('timeOpen').getAttribute('aria-valuenow')];
        new MutationObserver(()=>{
          const y=+$('timeOpen').getAttribute('aria-valuenow');
          const ok=+$('ruler').getAttribute('aria-valuenow')===y&&$('cursorYear').textContent===(y<0?'前':'')+Math.abs(y);
          if(y!==window.annual.at(-1))window.annual.push(ok?y:'out of sync');
        }).observe($('timeOpen'),{attributeFilter:['aria-valuenow']});
      });
    };
    const same=async()=>{
      assert.equal(await p.evaluate(()=>window.firstEarth===document.getElementById('earth')&&document.querySelectorAll('#earth').length===1&&!document.getElementById('trail')),true);
      assert.equal(new URL(p.url()).pathname,new URL(base).pathname);
    };
    const step=async (y,word)=>{
      await p.waitForFunction(([y,word])=>{
        const $=id=>document.getElementById(id);
        return $('regionPanel').getAttribute('aria-busy')!=='true'&&$('channelContent').querySelector('.channelTitle')
          &&$('channelContent').innerText.includes(word)&&+$('timeOpen').getAttribute('aria-valuenow')===y
          &&+$('ruler').getAttribute('aria-valuenow')===y;
      },[y,word]);
      assert.equal(await p.locator('#tripPanel,.playJourney,.journeyHere,[data-journey],[data-journey-node]').count(),0);
      await same();
    };
    const checkChannels=async kinds=>assert.deepEqual(
      await p.locator('.masthead [data-browse]:visible').evaluateAll(buttons=>buttons.map(b=>b.dataset.browse)),kinds
    );
    const camera=()=>p.evaluate(async()=>{
      // Wait for the layout and any pending resize observer, including changes to the star banner.
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const {lon,lat,zoom,cx,cy,radius}=window.ATLAS_ONLINE.globe.getView();
      return [lon,lat,zoom,cx,cy,radius];
    });
    const move=async (direction,y,word)=>{
      const before=await camera();
      await p.locator('#channelContent [data-step="'+direction+'"]').tap();
      await step(y,word);
      assert.deepEqual(await camera(),before,'node navigation moved the globe in '+y);
    };
    await open('year=1605&channels=person&view=europe');
    await p.locator('.masthead [data-browse="person"]').waitFor();
    const current=p.locator('#channelContent [data-project="galileo"]');
    await current.waitFor();
    await checkChannels(['person']);
    assert.equal(await current.getAttribute('data-node'),'position-galileo-1605');
    assert.equal(await p.locator('#channelContent [data-project]:not([data-kind="person"])').count(),0);
    await p.waitForTimeout(640);
    const pt=await p.evaluate(()=>{
      const map=window.ATLAS_ONLINE.globe,point=map.project(11.877,45.407),c=document.getElementById('earth').getBoundingClientRect();
      return [point.x+c.x,point.y+c.y,map.pick(point.x,point.y)?.item?.id];
    });
    assert.equal(pt[2],'position-galileo-1605');await p.touchscreen.tap(pt[0],pt[1]);
    await step(1605,'帕多瓦');await shot('choice');
    const original=docs.length;
    assert.equal(await p.locator('#channelContent a, #channelContent details').count(),0);
    await p.locator('.masthead [data-browse="person"]').tap();
    await p.locator('#channelDialog [data-index-scope="world"]').tap();
    await p.locator('#channelIndexBody [data-track="galileo"]').tap();
    await p.locator('#channelIndexBody [data-chronology="annual"]').tap();
    const dates=p.locator('#channelIndexBody .channelRow .channelRowMeta');
    const years=(await dates.allInnerTexts()).map(text=>Number(text.match(/(\d+)\s*年/)[1]));
    assert.deepEqual([...new Set(years)],Array.from({length:79},(_,i)=>1564+i));
    await shot('years');
    await dates.filter({hasText:/1605\s*年/}).tap();await step(1605,'帕多瓦');
    await shot('padua');
    await p.locator('#next').tap();await step(1606,'帕多瓦');
    await p.locator('#previous').tap();await step(1605,'帕多瓦');
    // Use the map's own keyboard controls to pan and zoom away from the selection.
    const centered=await camera();
    await p.focus('#earth');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowUp');
    await p.keyboard.press('+');
    await p.waitForFunction(z=>window.ATLAS_ONLINE.globe.getView().zoom===z*1.4,centered[2]);
    const custom=await camera();
    assert.ok(custom.slice(0,3).every((v,i)=>v!==centered[i]));
    await move(1,1609,'望远镜');await shot('venice');
    await move(1,1610,'木星');
    await move(1,1610,'星际信使');
    await move(-1,1610,'木星');
    await move(-1,1609,'望远镜');
    assert.deepEqual(await camera(),custom);
    assert.deepEqual(await p.evaluate(()=>window.annual),[1605,1606,1605,1609,1610,1609]);
    assert.equal(docs.length,original);
    await p.locator('#channelContent .channelBack').tap();
    await current.tap();
    await step(1609,'望远镜');
    const venice=await camera();
    assert.ok(Math.abs(venice[0]-12.338)<.001&&Math.abs(venice[1]-45.434)<.001,'explicit project choice should still locate Venice');
    await p.locator('#channelContent .channelBack').tap();await current.waitFor();
    console.log('Annual picker, original globe, previous and next node camera, manual year OK');
    await open('year=1404&channels=war&view=europe&node=position-hundred-years-war-1404&track=hundred-years-war');
    await step(1404,'休战');await checkChannels(['war']);await shot('war');
    await p.locator('.masthead [data-browse="war"]').tap();
    await p.locator('#channelDialog [data-index-scope="world"]').tap();
    await p.locator('#channelIndexBody [data-track="hundred-years-war"]').tap();
    assert.equal(await p.locator('#channelIndexBody [data-node]').count(),
      await p.evaluate(()=>window.ATLAS_CHANNELS.trackById.get('hundred-years-war').nodes.length));
    await p.locator('#channelIndexBody [data-node]').first().tap();
    await step(1337,'英法');
    // Zhang Qian moved from events to people. Current links should retain all three defaults.
    await open('year=-138&view=china&track=zhang-qian&node=zhang-qian-departure');
    await step(-138,'张骞');await checkChannels(['war','person','event']);
    await open('year=-138&view=china&channels=event&track=zhang-qian-mission&node=zhang-qian-departure');
    await step(-138,'张骞');await checkChannels(['person']);
    await p.locator('.masthead [data-browse="person"]').waitFor();
    await move(1,-129,'大月氏');await move(-1,-138,'张骞');
    await shot('bce');
    await p.setViewportSize({width:390,height:844});
    await open('year=1887&view=china&channels=event&track=zhengzhou-yellow-river-breach&node=zhengzhou-breach-1887');
    await step(1887,'决口');await checkChannels(['event']);await shot('river');
    await p.evaluate(()=>window.ATLAS_ONLINE.globe.focus(103,29,17,false));
    await move(1,1888,'冲刷');await move(1,1889,'合龙');
    assert.ok(await p.isDisabled('#channelContent [data-step="1"]'));
    await p.locator('#channelContent .channelBack').tap();
    await p.locator('#channelContent [data-project="zhengzhou-yellow-river-breach"]').waitFor();
    assert.equal(await p.locator('#playYears,#interval,#tripLaunch,#tripChoose,#channelFilms').count(),0);
    assert(!files.some(x=>/experiences\/|three\.min\.js|\.mp3|voxel\//.test(x)));
    console.log('War + BCE + event OK',errors);assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
