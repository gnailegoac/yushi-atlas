// node tools/journey-smoke.cjs http://localhost:8776/ [chrome|webkit]
// Exercise the real map, both time controls and 3D playback without a page change.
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
    const clicked=()=>p.locator('#channelContent [data-episode]').tap();
    const stop=()=>p.locator('#tripClose').tap();
    await open('year=1605&channels=person&view=europe');
    await p.waitForTimeout(640);
    const pt=await p.evaluate(()=>{
      const map=window.ATLAS_ONLINE.globe,point=map.project(11.877,45.407),c=document.getElementById('earth').getBoundingClientRect();
      return [point.x+c.x,point.y+c.y,map.pick(point.x,point.y)?.item?.id];
    });
    assert.equal(pt[2],'position-galileo-1605');await p.touchscreen.tap(pt[0],pt[1]);
    await p.locator('#channelContent .channelActions').waitFor();await shot('choice');
    assert((await p.locator('#channelContent').innerText()).includes('帕多瓦'));
    const original=docs.length;
    await clicked();await step(1,1564);await shot('first');
    await p.waitForFunction(()=>window.annual.includes(1566));
    await p.locator('#playYears').tap();await p.locator('#tripPanel[data-state="paused"]').waitFor();
    const frozen=await p.locator('#timeOpen').getAttribute('aria-valuenow');
    await p.waitForTimeout(720);assert.equal(await p.locator('#timeOpen').getAttribute('aria-valuenow'),frozen);
    await shot('paused');await p.locator('#tripPlay').tap();await step(2,1574);
    const sequence=await p.evaluate(()=>window.annual.slice(window.annual.indexOf(1564)));
    assert.deepEqual(sequence,Array.from({length:11},(_,i)=>1564+i));
    console.log('Calendar + original globe',sequence.join(' '));await shot('florence');
    await p.locator('#tripChoose').tap();assert.equal(await p.locator('#tripEntries [data-chapter]').count(),12);
    await p.locator('[data-chapter=venice]').click();await step(7,1609);await shot('venice');
    assert(!files.some(x=>/three.min.js|\.mp3|voxel\/galileo\.js/.test(x)));
    await p.locator('#tripLaunch').tap();
    const time=()=>p.waitForFunction(()=>+document.querySelector('#atlas-scene')?.shadowRoot?.getElementById('scrub')?.value>.35);
    await time();await p.keyboard.press('Space');
    await p.locator('#atlas-scene #play[aria-label="播放"]').waitFor();
    const seek=t=>p.locator('#atlas-scene #scrub').evaluate((el,x)=>{el.value=String(x);el.dispatchEvent(new Event('input'))},t);
    await seek(7.8);await p.waitForTimeout(360);await shot('film');
    await p.mouse.move(340,300);await p.mouse.down();await p.mouse.move(500,256,{steps:3});await p.mouse.up();
    assert.equal(await p.locator('#atlas-scene #free').getAttribute('aria-pressed'),'true');
    await seek(17.5);await p.locator('#atlas-scene #play').tap();await p.locator('#atlas-scene #resume').tap();
    await step(8,1609);assert.equal(docs.length,original);
    assert(files.filter(x=>x.includes('.mp3')).every(x=>x.includes('galileo-venice.mp3')));
    await p.locator('#next').tap();assert(!await p.locator('#tripPanel').isVisible());
    await p.waitForFunction(()=>document.getElementById('timeOpen').getAttribute('aria-valuenow')==='1610');
    console.log('Inline scene + same-year move + manual year OK');
    await open('year=1404&channels=war&view=europe&node=position-hundred-years-war-1404&track=hundred-years-war');
    await p.locator('#channelContent [data-journey]').waitFor();
    assert((await p.locator('#channelContent').innerText()).includes('休战'));
    await p.locator('#channelContent [data-journey]').tap();await step(1,1337);await shot('war');
    await p.locator('#tripList').tap();assert((await p.locator('.tripEntry').count())>=14);
    await p.locator('#tripDialog [data-close]').tap();await stop();
    await open('year=-138&view=china&channels=event&track=zhang-qian-mission&node=zhang-qian-departure');
    await p.locator('#channelContent [data-episode="zhang-qian"]').waitFor();
    await clicked();await step(2,-138);await p.locator('#tripNext').tap();await step(3,-138);
    assert(!await p.locator('#tripLaunch').isVisible());await shot('bce');
    await p.setViewportSize({width:390,height:844});
    await open('year=1887&view=china&channels=event&track=zhengzhou-yellow-river-breach&node=zhengzhou-breach-1887');
    await p.locator('#channelContent [data-journey]').tap();await step(1,1887);await shot('river');
    await p.locator('#tripNext').tap();await step(2,1888);await p.locator('#tripNext').tap();await step(3,1889);
    assert(await p.locator('#playYears').isVisible());assert(!await p.locator('#tripLaunch').isVisible());
    console.log('War + BCE + event OK',errors);assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
