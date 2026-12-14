// Uses the same optional Playwright installation as browser-smoke.mjs.
// Pass a built /experiences/ URL or a file:/// URL to the standalone edition.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const base=process.argv[2]||'http://127.0.0.1:8776/experiences/';
const offline=base.startsWith('file:');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
const faults=[];
try{
  for(const [width,height] of [[1024,624],[390,844]]){
    const mobile=width<600;
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
    page.setDefaultTimeout(30000);
    page.on('pageerror',err=>faults.push(err.message));
    page.on('response',r=>{if(r.status()>=400)faults.push([r.status(),r.url()]);});
    page.on('console',m=>{if(/GL_INVALID|GL_OUT_OF_MEMORY|shader error|framebuffer is incomplete/i.test(m.text()))faults.push(m.text());});
    for(const [id,node] of [['chibi','red-cliffs-alliance'],['galileo','galileo-trial'],['zhang-qian','zhang-qian-departure']]){
      const url=new URL(base);
      url.searchParams.set('event',id);
      url.searchParams.set('node',node);
      await page.goto(url.href,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('#boot[hidden]',{state:'attached'});
      assert.equal(await page.locator('#worlds a').count(),3);
      assert.equal(await page.locator('#waypoints button').count(),3);
      const assets=await page.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name));
      assert.ok(!assets.some(src=>src.includes('.mp3')));
      if(!offline){
        const sets=assets.filter(src=>/\/(?:galileo|zhang-qian|chibi)-[0-9a-f]{16}\.js/.test(src));
        assert.ok(sets.length===1 && sets[0].includes('/'+id+'-'),sets.join(' '));
        assert.ok((await page.getAttribute('#map','href')).includes('node='+node));
      }
      const steps=page.locator('#waypoints button');
      const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
      const change=async value=>{
        await page.locator('#phase').evaluate((el,value)=>{
          el.value=value;
          for(const name of ['input','change'])el.dispatchEvent(new Event(name,{bubbles:true}));
        },value);
        await wait();
      };
      await steps.nth(1).click();
      await wait();
      assert.equal(await steps.nth(1).getAttribute('aria-current'),'true');
      assert.ok(await page.isVisible('#observing'));
      await change(.05);
      const early=await page.screenshot({clip:{x:Math.round(width*.4),y:Math.round(height*.18),width:Math.round(width*.5),height:Math.round(height*.31)}});
      await change(.91);
      const late=await page.screenshot({clip:{x:Math.round(width*.4),y:Math.round(height*.18),width:Math.round(width*.5),height:Math.round(height*.31)}});
      assert.ok(!early.equals(late),id+' scene should visibly change during the simulation');
      if(!offline)assert.equal(new URL(page.url()).searchParams.get('phase'),'0.91');
      await page.click('#nextStop');
      assert.equal(await steps.nth(2).getAttribute('aria-current'),'true');
      await page.click('#clean');
      assert.equal(await page.isVisible('#story'),false);
      const center={x:width/2,y:height*.32};
      if(mobile)await page.touchscreen.tap(center.x,center.y);
      else await page.mouse.click(center.x,center.y);
      assert.ok(await page.isVisible('#story'));
      await page.click('#story [data-open=sources]');
      assert.ok(await page.isVisible('#sources[open]'));
      await page.click('#sources .close');
      await page.click('#fromNode');
      await page.waitForSelector('[data-screen=film] #toggle');
      await page.click('#toggle');
      assert.equal(await page.getAttribute('#toggle','aria-label'),'继续播放');
      await page.click('#camera');
      assert.equal(await page.getAttribute('#camera','aria-pressed'),'true');
      await page.click('#exit');
      await wait();
      assert.ok(await page.isVisible('#story'));
      const glError=await page.evaluate(()=>{
        const c=document.getElementById('screen');
        return (c.getContext('webgl2')||c.getContext('webgl')).getError();
      });
      assert.equal(glError,0);
      assert.deepEqual(faults,[]);
      console.log(id,width+'x'+height,'OK');
    }
    await page.close();
  }
} finally {await browser.close();}
