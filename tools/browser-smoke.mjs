// Run against an actual Pages deployment or a fresh local build. The browser
// dependency is optional, so npm test and the site itself remain dependency-free.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const url=process.argv[2]||'http://127.0.0.1:8776/';
const offline=url.startsWith('file:');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
const faults=[];
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const compact=width<700;
    const context=await browser.newContext({viewport:{width,height},isMobile:compact,hasTouch:compact,reducedMotion:'reduce'});
    const p=await context.newPage();
    p.setDefaultTimeout(15000);
    p.on('pageerror',e=>faults.push(e.message));
    p.on('response',r=>{if(r.status()>=400)faults.push(r.status()+' '+r.url());});
    await p.addInitScript(()=>{
      Object.defineProperty(navigator,'connection',{value:{saveData:true,addEventListener(){}}});
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async link=>window.copiedMap=link}});
    });
    const click=s=>p.locator(s).first().click();
    const ready=()=>p.waitForFunction(()=>window.GLOBE_HISTORY&&document.querySelector('#loadState').hidden&&!document.querySelector('.rail').inert);
    const at=y=>p.waitForFunction(y=>+document.querySelector('#timeOpen').getAttribute('aria-valuenow')===y&&document.querySelector('#loadState').hidden&&!document.querySelector('#timeNote').textContent.includes('地图显示'),y);
    const jump=async y=>{
      await click('#indexOpen');await p.fill('#timeInput',String(y));
      await p.press('#timeInput','Enter');await at(y);
    };
    await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await ready();await at(250);
    if(!offline)assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('experiences/'))),false);
    assert.ok(await p.locator('.regionRow').count()>0);
    await click('#coverageOpen');assert.match(await p.innerText('#sources'),/全球收录/);await p.keyboard.press('Escape');
    if(compact)await click('#regionsOpen');
    await click('.regionRow[data-region="罗马帝国"]');assert.match(await p.innerText('#regionDetails'),/罗马/);
    await click('.regionEvidence summary');assert.ok(await p.locator('.regionEvidence a').count());
    await click(compact?'#regionClose':'#regionBack');
    await jump(-1);await click('#next');await at(1);await click('#previous');await at(-1);
    await jump(-1700000);assert.equal(await p.isDisabled('#previous'),true);
    await jump(1999);await click('#playYears');await at(2000);
    await p.waitForFunction(()=>document.querySelector('#playYears').disabled);
    await jump(250);await p.focus('#ruler');await p.keyboard.press('ArrowRight');await at(251);
    const rect=await p.locator('#ruler').boundingBox();
    await p.mouse.move(rect.x+rect.width*.5,rect.y+20);
    await p.mouse.down();await p.mouse.move(rect.x+rect.width*.75,rect.y+20,{steps:6});await p.mouse.up();
    assert.ok(+await p.getAttribute('#timeOpen','aria-valuenow')>251);
    await click('#compare');await click('#comparePresets button');await at(262);
    await click('#dateB');await at(263);await click('#diffOpen');
    await p.waitForFunction(()=>document.querySelector('#diffBody').textContent.includes('蜀汉'));
    assert.match(await p.locator('#diffBody a').first().getAttribute('href'),/^https?:\/\//);
    await p.keyboard.press('Escape');await click('#dateA');await at(262);await click('#endCompare');
    await click('#quickSearch');await p.fill('#searchInput','蔡伦');await click('#results .chronicle');await at(105);
    if(compact)await click('#regionClose');
    await click('#quickSearch');await p.fill('#searchInput','长安');await click('#results .list-row:not(.chronicle)');
    await p.locator('#hit').waitFor();await click('#hitClose');
    await p.selectOption('#viewMenu','europe');
    await jump(1991);await p.locator('.regionRow[data-region="乌克兰"]').waitFor({state:'attached'});
    await click('#quickLayers');await click('[data-layer="terrain"]');await p.keyboard.press('Escape');
    await click('#plus');await click('#focusMap');assert.equal(await p.isVisible('.masthead'),false);
    await p.keyboard.press('Escape');assert.ok(await p.isVisible('.masthead'));
    if(!offline){
      await click('#compare');await p.fill('#compareInput','1990');await p.press('#compareInput','Enter');await at(1990);
      await click('#dateA');await at(1991);await click('#shareView');
      const shared=await p.evaluate(()=>window.copiedMap);
      assert.equal(new URL(shared).searchParams.get('hide'),'terrain');
      const original=await p.evaluate(()=>window.ATLAS_ONLINE.globe.getView());
      await p.goto(shared,{waitUntil:'domcontentloaded'});await ready();await at(1991);
      const restored=await p.evaluate(()=>window.ATLAS_ONLINE.globe.getView());
      for(const key of ['lat','lon','zoom'])assert.ok(Math.abs(original[key]-restored[key])<.001,key);
      assert.equal(restored.layers.terrain,false);
      assert.equal(await p.innerText('#dateB'),'公元1990年');
      await p.goto(new URL('?year=-209&view=china&channels=war,person&node=dazexiang-uprising&track=chen-sheng',url).href,{waitUntil:'domcontentloaded'});
      await ready();await p.locator('.channelTitle').waitFor();
      await p.goto(new URL('experiences/?event=galileo&node=galileo-trial',url).href,{waitUntil:'domcontentloaded'});
      await p.getByText('伽利略的星空',{exact:false}).first().waitFor({state:'attached'});
    }else assert.ok(await p.isHidden('#shareView'));
    console.log(width+'x'+height+' OK '+url);
    await context.close();
  }
  if(!offline){
    const p=await browser.newPage({viewport:{width:768,height:1024},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    p.on('pageerror',e=>faults.push(e.message));
    await p.addInitScript(()=>{
      Object.defineProperty(navigator,'platform',{value:'MacIntel'});
      Object.defineProperty(navigator,'maxTouchPoints',{value:5});
      Object.defineProperty(navigator,'connection',{value:{saveData:true,addEventListener(){}}});
    });
    await p.goto(url,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.GLOBE_HISTORY&&document.querySelector('#loadState').hidden&&!document.querySelector('.rail').inert);
    assert.equal(await p.locator('#limb,#graduations,#bearings').count(),0);
    const checkMap=async()=>{
      const {width,height}=p.viewportSize();
      await p.waitForFunction(()=>{
        const v=window.ATLAS_ONLINE.globe.getView(),r=document.querySelector('#mapFocus').getBoundingClientRect();
        return v.width===innerWidth&&v.height===innerHeight&&Math.abs(v.cx-r.left-r.width/2)<1&&Math.abs(v.cy-r.top-r.height/2)<1;
      });
      for(const id of ['#earth','#overlay'])assert.deepEqual(await p.locator(id).boundingBox(),{x:0,y:0,width,height});
      const v=await p.evaluate(()=>window.ATLAS_ONLINE.globe.getView());
      if(v.zoom===1){
        const r=await p.locator('#mapFocus').boundingBox();
        assert.ok(v.radius*2<=Math.min(r.width,r.height));
      }
    };
    await checkMap();
    await p.tap('#regionsOpen');await checkMap();
    await p.tap('#regionClose');await checkMap();
    await p.selectOption('#viewMenu','china');
    await p.waitForFunction(()=>window.ATLAS_ONLINE.globe.getView().zoom>2);
    await checkMap();
    await p.setViewportSize({width:1024,height:768});await checkMap();
    await p.tap('#focusMap');await checkMap();
    await p.tap('#focusMap');await checkMap();
    await p.setViewportSize({width:768,height:1024});await checkMap();
    await p.close();
    console.log('Tablet rotation, map edges and controls OK '+url);
  }
  assert.deepEqual(faults,[]);
}finally{await browser.close();}
