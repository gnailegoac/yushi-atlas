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
  p.on('response',r=>{if(r.status()>=400)failures.push([r.status(),r.url()]);});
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
    assert.ok(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>/\.mp[34]|actors\.js|three\.min|silk\.js|galileo\.js/.test(r.name))));
    await p.tap('#linked');
    const passed=async seconds=>p.waitForFunction(s=>Number(document.getElementById('seek').value)>s,seconds,{timeout:45000});
    await passed(at+.12);
    assert.ok(Number(await p.inputValue('#seek'))<at+7);
    await p.tap('#play');
    await p.locator('#seek').evaluate((el,t)=>{
      el.value=t;el.dispatchEvent(new Event('input'));el.dispatchEvent(new Event('change'));
    },cut-.33);
    await p.tap('#play');await passed(cut+.45);
    await p.setViewportSize({width:768,height:1024});
    await p.tap('#play');
    assert.ok(await p.isVisible(id==='chibi'?'#movie':'#film'));
    if(id==='chibi')assert.equal(await p.evaluate(()=>document.querySelector('video').videoWidth),1280);
    await p.tap('footer [data-chapters]');
    await p.locator('#body button').nth(1).tap();
    await passed(18.2);
    await p.tap('#sources');await p.waitForSelector('#body a');await p.tap('#close');
    await p.tap('#exit');await p.waitForSelector('#shelf');
    assert.equal(await p.locator('#shelf a').count(),2);
    assert.ok(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>/actors\.js|journeys\.js|interactive\.html/.test(r.name))));
    await p.setViewportSize({width:1024,height:768});
    console.log(id,'chapter, cut, rotation and map return OK');
  }
  assert.deepEqual(failures,[]);
}finally{await browser.close();}
