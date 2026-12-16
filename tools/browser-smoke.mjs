// Run against an actual Pages deployment or a fresh local build. The browser
// dependency is optional, so npm test and the site itself remain dependency-free.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const url=process.argv[2]||'http://127.0.0.1:8776/';
const offline=url.startsWith('file:');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
const faults=[];
const allChannels=['war','person','event'];
async function checkChannels(page,enabled){
  const visible=await page.locator('.masthead [data-browse]:visible').evaluateAll(buttons=>buttons.map(b=>b.dataset.browse));
  const settings=await page.locator('#mapToolsDialog [data-channel]').evaluateAll(buttons=>
    buttons.map(b=>[b.dataset.channel,b.getAttribute('aria-pressed')]));
  assert.deepEqual(visible,enabled,'toolbar should reflect the enabled channels');
  assert.deepEqual(settings,allChannels.map(kind=>[kind,String(enabled.includes(kind))]));
}
async function checkDial(page){
  const {sides,arrows}=await page.locator('#timeOpen').evaluate(dial=>{
    const bounds=dial.getBoundingClientRect(),year=dial.querySelector('#year').getBoundingClientRect();
    const sides=[];
    for(const rim of dial.querySelectorAll('.dial-rim[aria-hidden="true"]')){
      const r=rim.getBoundingClientRect();
      if(!rim.checkVisibility({opacityProperty:true,visibilityProperty:true})||
         !r.width||!r.height||r.bottom<=bounds.top||r.top>=bounds.bottom||
         getComputedStyle(rim).pointerEvents!=='none')continue;
      if(r.right>bounds.left&&r.right<=year.left)sides.push('left');
      if(r.left<bounds.right&&r.left>=year.right)sides.push('right');
    }
    const arrows=[...dial.querySelectorAll('.dial-before,.dial-after')].some(edge=>
      ['::before','::after'].some(part=>getComputedStyle(edge,part).content!=='none'));
    return {sides:sides.sort(),arrows};
  });
  assert.deepEqual(sides,['left','right'],'visible dial scales should flank the year and pass through taps');
  assert.equal(arrows,false,'the neighbour rows should have no arrow decorations');
  assert.equal(await page.locator('.timeNav :is(#previous,#next):visible:enabled').count(),2);
}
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
    });
    const click=s=>p.locator(s).first().click();
    const ready=()=>p.waitForFunction(()=>window.GLOBE_HISTORY&&document.querySelector('#loadState').hidden&&!document.querySelector('.rail').inert);
    const at=y=>p.waitForFunction(y=>+document.querySelector('#timeOpen').getAttribute('aria-valuenow')===y&&
      +document.querySelector('#ruler').getAttribute('aria-valuenow')===y&&document.querySelector('#loadState').hidden&&
      document.querySelector('#regionPanel').getAttribute('aria-busy')!=='true',y);
    const jump=async y=>{
      await click('#indexOpen');await p.fill('#timeInput',String(y));
      await p.press('#timeInput','Enter');await at(y);
    };
    const polity=async name=>{
      await click('#quickSearch');await p.fill('#searchInput',name);
      await p.locator('#results .list-row:not(.chronicle)').filter({hasText:name}).first().click();
      await p.locator('#regionDetails').waitFor();
      assert.ok((await p.innerText('#regionDetails')).includes(name));
      assert.equal(await p.locator('.regionEvidence,#regionDetails a').count(),0);
      await click('#regionBack');
    };
    const toggle=async(kind,on)=>{
      await click('#mapToolsOpen');
      const button=p.locator('#mapToolsDialog .channelBar [data-channel="'+kind+'"]');
      assert.equal(await button.getAttribute('aria-pressed'),String(!on));
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'),String(on));
      await click('#mapToolsDialog [data-close]');
      const browse=p.locator('.masthead [data-browse="'+kind+'"]');
      await browse.waitFor({state:on?'visible':'hidden'});
      if(on){
        const box=await browse.boundingBox(), search=await p.locator('#quickSearch').boundingBox();
        assert.ok(box.x>=0 && box.x+box.width<=search.x+1,kind+' should precede search');
      }
    };
    const checkAnnual=async(y,kinds)=>{
      await p.locator('#channelContent [data-project]').first().waitFor();
      await checkChannels(p,kinds);
      const {actual,expected}=await p.evaluate(({y,kinds})=>{
        const {byYear,positionsAt}=window.ATLAS_CHANNELS;
        const tracks=[...(byYear.get(y)||[]),...positionsAt(y)].flatMap(n=>n.tracks);
        const expected=[...new Set(tracks.filter(t=>kinds.includes(t.kind)).map(t=>t.kind+'/'+t.id))].sort();
        const actual=[...document.querySelectorAll('#channelContent [data-project]')].map(b=>b.dataset.kind+'/'+b.dataset.project).sort();
        return {actual,expected};
      },{y,kinds});
      assert.deepEqual(actual,expected,'one row per enabled project in '+y);
      assert.ok(await p.isHidden('#regionBack'));
    };
    const reloadSelection=async(y,kinds)=>{
      if(offline)return; // file: pages do not rewrite their query string.
      await p.waitForFunction(([y,selection])=>{
        const params=new URL(location.href).searchParams;
        return params.get('year')===String(y)&&params.get('channels')===selection;
      },[y,[...kinds].sort().join(',')]);
      await p.reload({waitUntil:'domcontentloaded'});
      await ready();await at(y);
    };
    await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await ready();await at(250);
    if(!offline)assert.equal(await p.textContent('#loadPercent'),'100%');
    assert.ok(await p.locator('#loadPercent').evaluate(el=>el.hidden));
    if(!offline)assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('experiences/'))),false);
    assert.equal(await p.locator('#coverageOpen,#aboutDialog,#compare,#compareDialog,.cameraTools,#focusMap,#north,#zoomIn,#zoomOut,#tripLaunch,#channelFilms,a[href^="http"]').count(),0);
    assert.equal(await p.locator('#playYears,#interval,#viewMenu,#quickLayers,#shareView,#shareDialog,#channelsOpen,#searchOpen,#toolsViewTitle,[data-view],#regionList,.regionRow').count(),0);
    assert.equal(await p.locator('#areaSelect option:is([value="nile"],[value="andes"],[value="world"])').count(),0);
    assert.equal(await p.locator('#regionsOpen,#regionHeading,#regionCount,#regionClose,#channelIndexTabs,#tripPanel,.playJourney,.journeyHere,#eraName,.timeHeading').count(),0);
    await checkAnnual(250,allChannels);
    await polity('罗马帝国');
    await jump(-350);await checkAnnual(-350,allChannels);
    const chronicles=p.locator('#yearChronicles [data-chronicle]');
    await chronicles.first().waitFor();
    assert.match(await p.innerText('#yearChronicles'),/文明纪事/);
    assert.match(await chronicles.first().innerText(),/波你尼/);
    assert.match(await p.getAttribute('#timeOpen','aria-valuetext'),/波你尼/);
    await p.locator('#timeOpen .dial-event .dial-number').filter({hasText:/^350$/}).waitFor();
    await checkDial(p);
    await chronicles.first().click();
    await p.locator('#channelContent .channelTitle').filter({hasText:'波你尼'}).waitFor();
    assert.match(await p.innerText('#channelContent .channelGold'),/文明纪事/);
    await click('#channelContent .channelBack');
    await checkAnnual(-350,allChannels);
    // Explicitly switching everything off must survive reload and keep the year star usable.
    for(const kind of allChannels)await toggle(kind,false);
    await reloadSelection(-350,[]);
    await checkChannels(p,[]);
    assert.ok(await p.isHidden('#regionPanel'));
    await chronicles.first().click();
    await p.locator('#regionDetails .civilizationNote').filter({hasText:'波你尼'}).waitFor();
    await p.locator('#regionBack').waitFor();await click('#regionBack');
    await toggle('person',true);await reloadSelection(-350,['person']);await checkAnnual(-350,['person']);
    await chronicles.first().waitFor();
    await jump(-340);await checkAnnual(-340,['person']);
    assert.equal(await chronicles.count(),0);
    assert.equal(await p.locator('#timeOpen .dial-event .dial-number').filter({hasText:/^340$/}).count(),0);
    const dial=await p.locator('#timeOpen').boundingBox();
    const x=dial.x+dial.width/2,y=dial.y+dial.height/2;
    await p.mouse.move(x,y);await p.mouse.down();
    await p.mouse.move(x,y-26,{steps:5});await p.mouse.up();await at(-339);
    await p.press('#timeOpen','ArrowLeft');await at(-340);
    await jump(250);await checkAnnual(250,['person']);
    await jump(1942);await checkAnnual(1942,['person']);
    await toggle('war',true);await toggle('event',true);await checkAnnual(1942,allChannels);
    for(const kind of allChannels){
      await click('.masthead [data-browse="'+kind+'"]');
      assert.equal(await p.locator('#channelDialog [data-index-kind],#channelDialog [data-browse],#channelDialog [data-journey]').count(),0);
      for(const scope of ['huaxia','world']){
        await click('#channelDialog [data-index-scope="'+scope+'"]');
        const {expected,actual}=await p.evaluate(({kind,scope})=>{
          const expected=window.ATLAS_CHANNELS.tracks.filter(t=>t.kind===kind&&t.scope===scope)
            .map(t=>kind==='event'&&t.nodes.length===1?t.nodes[0].id:t.id).sort();
          const actual=Array.from(document.querySelectorAll('#channelIndexBody [data-track],#channelIndexBody [data-node]'),
            b=>b.dataset.track||b.dataset.node).sort();
          return {expected,actual};
        },{kind,scope});
        assert.deepEqual(actual,expected,kind+' '+scope);
      }
      if(kind==='war'){
        for(const term of ['伽利略','伦敦大火']){
          await p.fill('#channelFilter',term);
          assert.equal(await p.locator('#channelIndexBody .channelRow').count(),0,'war search leaked '+term);
        }
        await p.fill('#channelFilter','二战');
        await p.locator('#channelIndexBody [data-track="second-world-war"]').waitFor();
      }
      if(kind==='event'){
        // A catalogue choice is independent of the year shown in the rail.
        await click('#channelIndexBody [data-track="london-fire"]');
        await click('#channelIndexBody [data-node]');await at(1666);
        await p.locator('#channelContent .channelTitle').waitFor();
        assert.match(await p.innerText('#channelContent .channelTitle'),/面包店/);
        await click('#channelContent .channelBack');
        await checkAnnual(1666,allChannels);
        await jump(1942);
      }else await click('#channelDialog [data-close]');
    }
    await toggle('person',false);await checkAnnual(1942,['war','event']);
    await toggle('war',false);await toggle('event',false);
    assert.equal(await p.locator('.masthead [data-browse]:visible,#regionPanel:visible').count(),0);
    await jump(-1);await click('#next');await at(1);await click('#previous');await at(-1);
    const pressEdge=side=>compact?p.tap('#timeOpen .dial-'+side):click('#timeOpen .dial-'+side);
    await pressEdge('after');await at(1);
    await pressEdge('before');await at(-1);
    await jump(-1700000);assert.equal(await p.isDisabled('#previous'),true);
    await jump(1999);await checkDial(p);await click('#next');await at(2000);
    assert.equal(await p.isDisabled('#next'),true);
    await jump(250);await p.focus('#ruler');await p.keyboard.press('ArrowRight');await at(251);
    const rect=await p.locator('#ruler').boundingBox();
    await p.mouse.move(rect.x+rect.width*.5,rect.y+20);
    await p.mouse.down();await p.mouse.move(rect.x+rect.width*.75,rect.y+20,{steps:6});await p.mouse.up();
    assert.ok(+await p.getAttribute('#timeOpen','aria-valuenow')>251);
    await jump(262);await click('#next');await at(263);
    await click('#quickSearch');await p.fill('#searchInput','蔡伦');await click('#results .chronicle');await at(105);
    await click('#regionBack');
    await click('#quickSearch');await p.fill('#searchInput','长安');await click('#results .list-row:not(.chronicle)');
    await p.locator('#hit').waitFor();await click('#hitClose');
    await click('#mapToolsOpen');await p.selectOption('#areaSelect','europe');
    await jump(1991);await polity('乌克兰');
    await click('#mapToolsOpen');await click('#mobileSettings');await click('[data-layer="terrain"]');
    assert.equal(await p.getAttribute('[data-layer="terrain"]','aria-pressed'),'false');
    await p.keyboard.press('Escape');
    await p.focus('#earth');await p.keyboard.press('+');
    if(!offline){
      await p.evaluate(()=>window.ATLAS_ONLINE.globe.focus(11,43,60,false));
      // Previously saved links still restore the map after the share action is retired.
      const shared=new URL('?year=1991&view=europe&camera=11,43,60&hide=terrain',url);
      const original=await p.evaluate(()=>window.ATLAS_ONLINE.globe.getView());
      await p.goto(shared.href,{waitUntil:'domcontentloaded'});await ready();await at(1991);
      const restored=await p.evaluate(()=>window.ATLAS_ONLINE.globe.getView());
      for(const key of ['lat','lon','zoom'])assert.ok(Math.abs(original[key]-restored[key])<.001,key);
      assert.equal(restored.layers.terrain,false);
      assert.equal(restored.zoom,60);
      await p.goto(new URL('?year=-209&view=china&channels=war,person&node=dazexiang-uprising&track=chen-sheng',url).href,{waitUntil:'domcontentloaded'});
      await ready();await p.locator('.channelTitle').waitFor();
      await checkChannels(p,['war','person']);
      await p.goto(new URL('experiences/?event=galileo&node=galileo-trial',url).href,{waitUntil:'domcontentloaded'});
      await ready();await at(1633);
      await p.locator('#channelContent .channelTitle').filter({hasText:'伽利略在罗马受审'}).waitFor();
      assert.equal(await p.locator('#tripPanel,.playJourney,.journeyHere').count(),0);
    }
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
      await checkDial(p);
      const v=await p.evaluate(()=>window.ATLAS_ONLINE.globe.getView());
      if(v.zoom===1){
        const r=await p.locator('#mapFocus').boundingBox();
        assert.ok(v.radius*2<=Math.min(r.width,r.height));
      }
    };
    const person=p.locator('#channelContent [data-project][data-kind="person"]').first();
    await person.waitFor();await checkChannels(p,allChannels);await checkMap();
    await p.tap('#mapToolsOpen');await p.tap('#mapToolsDialog [data-channel="person"]');
    await checkChannels(p,['war','event']);
    await p.tap('#mapToolsDialog [data-channel="person"]');
    await p.tap('#mapToolsDialog [data-close]');
    await checkChannels(p,allChannels);await person.tap();await checkMap();
    await p.tap('#channelContent .channelBack');await checkMap();
    await p.tap('#mapToolsOpen');await p.selectOption('#areaSelect','china');
    await p.waitForFunction(()=>window.ATLAS_ONLINE.globe.getView().zoom>2);
    await checkMap();
    await p.setViewportSize({width:1024,height:768});await checkMap();
    await p.evaluate(()=>window.ATLAS_ONLINE.globe.focus(-145,-35,60,false));
    await p.waitForFunction(()=>window.ATLAS_ONLINE.globe.getView().zoom===60);
    await p.tap('#earth',{position:{x:715,y:400}});
    assert.ok(await p.isHidden('#hit'));
    await checkMap();
    await p.setViewportSize({width:768,height:1024});await checkMap();
    await p.close();
    console.log('Tablet rotation, map edges and controls OK '+url);
  }
  assert.deepEqual(faults,[]);
}finally{await browser.close();}
