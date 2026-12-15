// Usage: node tools/render-river.cjs <server-root> <output.mp4> [id] [start] [seconds]
// Renders the silent picture. For sound and previews see master-reels.cjs.
// Requires Playwright, Chrome, a locally served build and FFmpeg with libx264.
const {chromium}=require('playwright');
const fs=require('node:fs'),{spawn}=require('node:child_process'),path=require('node:path');
const {once}=require('node:events');
const fps=24;
async function main(){
  const [base,dest,id='chibi',start='0',seconds='180']=process.argv.slice(2);
  if(!dest||!base||!(+seconds>0)||!(+start>=0))throw Error('Expected server root, MP4 path, optional film id, start and duration.');
  const output=path.resolve(dest),duration=String(+seconds),frames=Math.round(fps*(+seconds));
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:[
    '--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding'
  ]});
  let ff;
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
    const errors=[];
    page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon'))errors.push(m.text().slice(0,360))});
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto(new URL('experiences/?event='+id,base).href);
    if(id!=='zhang-qian')await page.addScriptTag({url:'./three.min.js'});
    const width=id==='zhang-qian'?1280:960;
    await page.evaluate(async({id,start,width})=>{
      const film=window.atlasEpisodes.find(f=>f.id===id);
      if(!film?.chapters.every(ch=>ch.mouth?.length===ch.lines.length))throw Error('No locked performance for '+id);
      const canvas=document.createElement('canvas');
      canvas.style.cssText='width:1280px;height:720px;position:fixed;left:0;top:0';
      canvas.style.width=width+'px';canvas.style.height=(width*9/16)+'px';
      document.body.prepend(canvas);
      const {createStage}=await import('./reels/stage.js');
      const stage=await createStage(canvas,id);
      await stage.prepare(start);
      window.shoot=async seconds=>{
        if(!stage.draw(seconds)){
          await stage.prepare(seconds);
          if(!stage.draw(seconds))throw Error('Unable to stage '+seconds);
        }
        if(canvas.width!==width||canvas.height!==width*9/16)throw Error('Invalid dimensions');
        return canvas.toDataURL('image/jpeg',.966).split(',')[1];
      };
    },{id,start:+start,width});
    ff=spawn(process.env.FFMPEG||'ffmpeg',[
      '-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-r',String(fps),'-i','pipe:0',
      '-map','0:v','-an','-t',duration,
      '-vf','scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-c:v','libx264','-preset','fast','-threads','4','-crf','16','-maxrate','3550k','-bufsize','5000k',
      '-g','48','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
      '-movflags','+faststart',output
    ],{stdio:['pipe','ignore','inherit']});
    const closed=once(ff,'close');
    const begin=Date.now();
    for(let i=0;i<frames;i++){
      const jpeg=await page.evaluate(t=>window.shoot(t),+start+i/fps);
      if(errors.length)throw Error(errors.join('\n'));
      if(!ff.stdin.write(Buffer.from(jpeg,'base64')))await once(ff.stdin,'drain');
      if(i===23||(i+1)%(fps*6)===0)console.log(id,i+1,'/',frames,'frames in',((Date.now()-begin)/1000).toFixed(1)+'s');
    }
    ff.stdin.end();
    const [code]=await closed;
    if(code!==0)throw Error('Encoder exited with '+code);
    console.log(output,fs.statSync(output).size,'bytes');
  }finally{
    if(ff&&ff.exitCode==null)ff.kill();
    await browser.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
