// Optional Playwright integration check. Exercise the deployed site through
// the same chapter links the map emits, including the iPad touch code path.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const base=new URL(process.argv[2]||'http://127.0.0.1:8935/');
const failures=[];
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
try{
  const p=await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  p.on('pageerror',e=>failures.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGL: INVALID|GL_INVALID_/.test(m.text()))failures.push(m.text().slice(0,300));});
  p.on('response',r=>{if(r.status()>=400)failures.push([r.status(),r.url()]);});
  async function press(control){
    if(await p.locator('body.quiet').count()){
      const size=p.viewportSize();
      await p.touchscreen.tap(size.width/2,size.height/2);
      await p.waitForSelector('body:not(.quiet)');
    }
    try{await p.tap(control,{timeout:5000});}
    catch(error){
      // A slow rendering pass can hide the controls between the check
      // above and the browser's actionability checks.
      if(!await p.locator('body.quiet').count())throw error;
      const size=p.viewportSize();
      await p.touchscreen.tap(size.width/2,size.height/2);
      await p.waitForSelector('body:not(.quiet)');
      await p.tap(control);
    }
  }
  const events=[
    ['zhang-qian','zhang-qian-report',108,9],
    ['galileo','galileo-jupiter',90,126],
    ['chibi','red-cliffs-alliance',72,99]
  ];
  for(const [id,node,at,cut] of events){
    const target=new URL('experiences/',base);
    const back=base.pathname+'?year=251&view=china';
    target.search=new URLSearchParams({event:id,node,return:back});
    await p.goto(target.href,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#linked');
    assert.equal(await p.locator('#map').evaluate(a=>a.href),new URL(back,base).href);
    assert.ok(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>/\.mp[34]|actors\.js|three\.min|cast\.js|stage\.js|apprentice\.js|caravan\.js|galileo\.js/.test(r.name))));
    await p.tap('#linked');
    const passed=async seconds=>p.waitForFunction(s=>Number(document.getElementById('seek').value)>s,seconds,{timeout:45000});
    await passed(at+.12);
    assert.ok(Number(await p.inputValue('#seek'))<at+7);
    const captions=await p.evaluate(()=>{
      const slider=document.getElementById('seek'),caption=document.getElementById('subtitle');
      const film=window.atlasEpisodes.find(f=>f.id===new URL(location).searchParams.get('event'));
      const cm=film.locate(Number(slider.value)),ch=film.chapters[cm.chapter];
      return {actual:caption.textContent,expected:cm.speaking?(ch.roles[cm.line]==='n'?'':ch.speakers[cm.line])+ch.lines[cm.line]:''};
    });
    assert.equal(captions.actual,captions.expected);
    if(id==='chibi'){
      await p.locator('#movie').evaluate(video=>video.pause());
      await p.waitForSelector('#play[aria-label="播放"]');
      await p.locator('#movie').evaluate(video=>video.play());
      await p.waitForSelector('#play[aria-label="暂停"]');
    }
    await press('#play');
    const paths=await p.evaluate(()=>performance.getEntriesByType('resource').map(r=>new URL(r.name).pathname));
    if(id==='zhang-qian'){
      assert.ok(paths.some(name=>name.endsWith('/drawn/mounts.js')));
      assert.ok(!paths.some(name=>/three.min.js|cast.js|stallion.js/.test(name)));
    }
    if(id!=='chibi'){
      assert.ok(paths.some(name=>name.endsWith('/audio/'+id+'-foley.mp3')));
      assert.ok(paths.some(name=>name.endsWith('/reels/'+(id==='galileo'?'galileo':'caravan')+'.js')));
    }
    assert.ok(!paths.some(name=>/\.bin$|\/reels\/[GS]\d-\d\.webp$/.test(name)));
    await p.locator('#seek').evaluate((el,t)=>{
      el.value=t;el.dispatchEvent(new Event('input'));el.dispatchEvent(new Event('change'));
    },cut-.33);
    await press('#play');await passed(cut+.45);
    await p.setViewportSize({width:768,height:1024});
    await press('#play');
    assert.ok(await p.isVisible(id==='chibi'?'#movie':'#film'));
    if(id==='chibi')assert.equal(await p.evaluate(()=>document.querySelector('video').videoWidth),1280);
    await p.tap('footer [data-chapters]');
    await p.locator('#body button').nth(1).tap();
    await passed(18.2);
    await press('#sources');await p.waitForSelector('#body a');await p.tap('#close');
    await press('#exit');await p.waitForSelector('#shelf');
    assert.equal(await p.locator('#shelf a').count(),2);
    assert.ok(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>/\/experiences\/actors\.js|journeys\.js|interactive\.html/.test(r.name))));
    await p.setViewportSize({width:1024,height:768});
    console.log(id,'chapter, cut, rotation and map return OK');
  }
  // With motion allowed the cover plays a small muted excerpt. The long
  // stems, feature movie and WebGL renderer are still deferred.
  await p.emulateMedia({reducedMotion:'no-preference'});
  for(const [id] of events){
    const location=new URL('experiences/?event='+id,base);
    await p.goto(location.href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>{
      const video=document.querySelector('video.trailer');
      return video&&video.currentTime>.21&&video.muted&&video.playsInline&&video.clientWidth>0;
    },null,{timeout:25000});
    assert.ok(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>/river\.mp4|\.mp3|three\.min|stage\.js/.test(r.name))));
    console.log(id,'cover excerpt OK');
  }
  assert.deepEqual(failures,[]);
}finally{await browser.close();}
