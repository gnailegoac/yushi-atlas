// Exercise the main globe, the dated track, a manual 3D scene and a return to the same year.
// node tools/journey-smoke.cjs http://localhost:8776/ [chrome|webkit]
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const base=process.argv[2]||'http://localhost:8776/',wk=process.argv[3]==='webkit',out=process.env.ATLAS_SHOTS;
(async()=>{
 const browser=wk?await webkit.launch({executablePath:process.env.WEBKIT_BIN||webkit.executablePath()}):await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:'reduce'}),errors=[],files=[];
 p.setDefaultTimeout(30000);
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>files.push(r.url()));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 const load=href=>p.goto(new URL(href,base).href,{waitUntil:'domcontentloaded'});
 const shot=async name=>{if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,(wk?'webkit-':'chrome-')+name+'.jpg'),quality:90})}};
 const open=async params=>{await load('?'+params);await p.waitForFunction(()=>window.ATLAS_CHANNELS&&window.ATLAS_ONLINE?.globe?.getView().ready&&document.getElementById('loadState').hidden)};
 const ready=()=>p.waitForFunction(()=>document.getElementById('step')&&document.getElementById('earth')?.dataset.ready==='true'&&!document.getElementById('step').disabled&&document.getElementById('actor').textContent&&!document.getElementById('actor').textContent.includes('…'));
 const at=async time=>p.evaluate(t=>{const b=document.getElementById('scrub');b.value=String(t);b.dispatchEvent(new Event('input'))},time);
 await open('year=1605&channels=person&view=europe');
 await p.waitForTimeout(700);
 const pt=await p.evaluate(()=>{
   const map=window.ATLAS_ONLINE.globe,point=map.project(11.877,45.407),c=document.getElementById('earth').getBoundingClientRect();
   return [point.x+c.x,point.y+c.y,map.pick(point.x,point.y)?.item?.id]
 });
 console.log('1605',pt);await shot('1605');
 assert.equal(pt[2],'position-galileo-1605');await p.touchscreen.tap(pt[0],pt[1]);
 await p.locator('#channelContent .channelActions').waitFor();await shot('choice');
 assert((await p.locator('#channelContent').innerText()).includes('帕多瓦'));
 await p.locator('#channelContent .channelActions button').first().click();await p.locator('#drawer[open]').waitFor();
 assert.equal(await p.locator('[data-chapter]').count(),12);await shot('chapters');
 await p.locator('[data-chapter=venice]').click();await ready();
 assert((await p.locator('#heading').innerText()).includes('远船'));
 assert(!files.some(x=>/three.min.js|\.mp3|voxel\/galileo\.js/.test(x)));
 await p.waitForTimeout(500);await shot('venice');
 await p.locator('#launch').tap();await p.waitForFunction(()=>+document.getElementById('scrub').value>.3);
 await p.keyboard.press('Space');await p.waitForFunction(()=>document.getElementById('play').getAttribute('aria-label')==='播放');
 await at(7.8);await p.waitForTimeout(240);await shot('film');
 await p.mouse.move(350,330);await p.mouse.down();await p.mouse.move(515,300,{steps:3});await p.mouse.up();
 assert.equal(await p.locator('#free').getAttribute('aria-pressed'),'true');await p.mouse.wheel(0,-142);await p.waitForTimeout(340);await shot('orbit');
 await p.locator('#auto').tap();await at(17.46);await p.locator('#play').tap();await p.locator('#conclusion').waitFor();
 await p.locator('#resume').tap();await ready();assert.equal(await p.locator('#place').innerText(),'帕多瓦');
 assert.equal(await p.locator('#viewer').isVisible(),false);assert.equal(files.filter(x=>x.includes('.mp3')).every(x=>x.includes('galileo-venice.mp3')),true);
 await p.locator('#back').tap();await p.locator('#channelContent .channelActions').waitFor();
 assert.equal(new URL(p.url()).searchParams.get('year'),'1605');
 await p.locator('#channelContent [data-episode]').tap();await ready();
 assert.equal(await p.locator('#tour').getAttribute('aria-pressed'),'true');await p.waitForFunction(()=>document.querySelector('#stops [aria-current]').dataset.stop==='2');
 await p.locator('#tour').tap();assert.equal(await p.locator('#tour').getAttribute('aria-pressed'),'false');console.log('scene + resume OK');
 await open('year=1404&channels=war&view=europe&node=position-hundred-years-war-1404&track=hundred-years-war');
 await p.locator('#channelContent [data-journey]').waitFor();
 assert((await p.locator('#channelContent').innerText()).includes('休战'));await shot('war');
 await p.locator('#channelContent [data-journey]').tap();await ready();assert((await p.title()).includes('百年战争'));
 assert(!await p.locator('#launch').isVisible());await p.locator('#menu').tap();assert((await p.locator('#drawer .item').count())>=14);await shot('war-route');console.log('war OK');
 await open('year=-138&view=china&channels=event&track=zhang-qian-mission&node=zhang-qian-departure');
 await p.locator('#channelContent [data-episode="zhang-qian"]').waitFor();
 assert.equal(await p.locator('[data-channel=person]').first().getAttribute('aria-pressed'),'true');console.log('legacy alias OK');
 await open('year=1887&view=china&channels=event&track=zhengzhou-yellow-river-breach&node=zhengzhou-breach-1887');
 await p.locator('#channelContent [data-journey]').tap();await ready();
 assert.equal(await p.locator('#stops button').count(),3);await shot('river');
 console.log('event OK',errors);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
