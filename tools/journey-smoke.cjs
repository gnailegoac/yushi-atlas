// node tools/journey-smoke.cjs http://localhost:8776/ [chrome|webkit]
// Exercise the real map, both time controls and year-by-year journeys without a page change.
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
        window.firstEarth=$('earth');window.annual=[];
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
    const step=async (n,y)=>{
      await p.waitForFunction(([n,y])=>{
        const $=id=>document.getElementById(id),state=$('tripPanel')?.dataset;
        return +state?.stop===n&&['playing','stopped'].includes(state.state)
          &&+$('timeOpen').getAttribute('aria-valuenow')===y&&+$('ruler').getAttribute('aria-valuenow')===y;
      },[n,y]);
      await same();
    };
    const tour=()=>p.locator('#channelContent [data-journey]').tap();
    const stop=()=>p.locator('#tripClose').tap();
    await open('year=1605&channels=person&view=europe');
    await p.locator('.masthead [data-browse="person"]').waitFor();
    const current=p.locator('#channelContent [data-project="galileo"]');
    await current.waitFor();
    assert.equal(await current.getAttribute('data-node'),'position-galileo-1605');
    assert.equal(await p.locator('#channelContent [data-project]:not([data-kind="person"])').count(),0);
    await p.waitForTimeout(640);
    const pt=await p.evaluate(()=>{
      const map=window.ATLAS_ONLINE.globe,point=map.project(11.877,45.407),c=document.getElementById('earth').getBoundingClientRect();
      return [point.x+c.x,point.y+c.y,map.pick(point.x,point.y)?.item?.id];
    });
    assert.equal(pt[2],'position-galileo-1605');await p.touchscreen.tap(pt[0],pt[1]);
    await p.locator('#channelContent .channelActions').waitFor();await shot('choice');
    assert((await p.locator('#channelContent').innerText()).includes('帕多瓦'));
    const original=docs.length;
    assert.equal(await p.locator('#channelContent a, #channelContent details').count(),0);
    await tour();await step(1,1564);await shot('first');
    await p.waitForFunction(()=>window.annual.includes(1566));
    await p.locator('#tripPlay').tap();await p.locator('#tripPanel[data-state="paused"]').waitFor();
    const frozen=await p.locator('#timeOpen').getAttribute('aria-valuenow');
    await p.waitForTimeout(720);assert.equal(await p.locator('#timeOpen').getAttribute('aria-valuenow'),frozen);
    await shot('paused');await p.locator('#tripPlay').tap();await step(11,1574);
    const sequence=await p.evaluate(()=>window.annual.slice(window.annual.indexOf(1564)));
    assert.deepEqual(sequence,Array.from({length:11},(_,i)=>1564+i));
    console.log('Calendar + original globe',sequence.join(' '));await shot('florence');
    await p.locator('#tripList').tap();
    assert.equal(await p.locator('#tripEntries [data-year]').count(),84);
    assert.equal(await p.locator('#tripEntries a,#tripEntries details').count(),0);
    await p.locator('#tripEntries [data-year="1605"]').tap();await step(42,1605);
    assert((await p.locator('#tripMeta').innerText()).includes('帕多瓦'));
    await shot('padua');
    const years=p.locator('#tripYears');
    assert(await years.isVisible());
    assert.equal(await years.locator('button').count(),84);
    assert.equal(await years.locator('[aria-current]').getAttribute('data-year'),'1605');
    await years.locator('[data-year="1604"]').tap();await step(41,1604);
    await years.locator('[data-year="1605"]').tap();await step(42,1605);
    await p.locator('#next').tap();await step(43,1606);
    assert((await p.locator('#tripMeta').innerText()).includes('1606'));
    await p.locator('#tripList').tap();await shot('years');
    await p.locator('#tripEntries [data-year="1609"]').first().tap();
    await step(46,1609);await shot('venice');
    await p.locator('#tripNext').tap();await step(47,1609);
    await p.locator('#next').tap();await step(49,1610);
    assert((await p.locator('#tripTitle').innerText()).includes('木星'));
    assert.equal(docs.length,original);
    await stop();
    await current.tap();
    await p.locator('#channelContent .channelTitle').waitFor();
    assert.match(await p.locator('#channelContent').innerText(),/木星/);
    await p.locator('#channelContent .channelBack').tap();await current.waitFor();
    console.log('Annual picker + same-year move + manual year OK');
    await open('year=1404&channels=war&view=europe&node=position-hundred-years-war-1404&track=hundred-years-war');
    await p.locator('#channelContent [data-journey]').waitFor();
    assert((await p.locator('#channelContent').innerText()).includes('休战'));
    await p.locator('#channelContent [data-journey]').tap();await step(1,1337);await shot('war');
    await p.locator('#tripList').tap();assert((await p.locator('.tripEntry').count())>=14);
    await p.locator('#tripDialog [data-close]').tap();await stop();
    await open('year=-138&view=china&channels=event&track=zhang-qian-mission&node=zhang-qian-departure');
    await p.locator('#channelContent [data-journey-node="zhang-qian-departure"]').tap();await step(2,-138);await p.locator('#tripNext').tap();await step(3,-138);
    await shot('bce');
    await p.setViewportSize({width:390,height:844});
    await open('year=1887&view=china&channels=event&track=zhengzhou-yellow-river-breach&node=zhengzhou-breach-1887');
    await p.locator('#channelContent [data-journey]').tap();await step(1,1887);await shot('river');
    await p.locator('#tripNext').tap();await step(2,1888);await p.locator('#tripNext').tap();await step(3,1889);
    assert(!await p.locator('#regionsOpen').isVisible());
    assert(await p.locator('#tripPlay').isVisible());
    assert.equal(await p.locator('#playYears,#interval,#tripLaunch,#tripChoose,#channelFilms').count(),0);
    assert(!files.some(x=>/experiences\/|three\.min\.js|\.mp3|voxel\//.test(x)));
    console.log('War + BCE + event OK',errors);assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
