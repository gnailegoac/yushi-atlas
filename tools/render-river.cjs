// Render the 3 minute cut from the prepared plates. Use a working folder
// outside dist for temporary frames. Only the mastered movie ships to Pages.
const {spawn,spawnSync}=require('node:child_process');
const {join,resolve}=require('node:path');
const fs=require('node:fs'),os=require('node:os');
const work=process.env.REEL_WORK||join(os.tmpdir(),'yushi-frames');
const ff=process.env.FFMPEG||'ffmpeg',fx=process.env.RIVER_FX||join(os.tmpdir(),'yushi-chibi-fx.exe');
const dist=resolve('dist/experiences');
const edits=[[0,'C1-0'],[18,'C1-1'],[27,'C4-0'],[36,'C1-2'],[45,'C4-1'],[54,'C1-3'],[64,'C4-2'],[72,'C2-0'],[81,'C3-2'],[90,'C2-1'],[98.4,'chibi'],[104,'C3-3'],[108,'C2-2'],[126,'C2-3'],[144,'C3-0'],[153,'C4-3'],[162,'C3-1']];
const frame=t=>Math.round(t*24);
function ffmpeg(...args){
  const r=spawnSync(ff,['-hide_banner','-y','-v','error',...args],{cwd:work,stdio:'inherit'});
  if(r.status!==0)throw r.error||new Error('ffmpeg exit '+r.status);
}
async function render(start,end,out){
  const rows=[];
  for(let i=0;i<edits.length;i++){
    const [at,tile]=edits[i],first=Math.max(frame(at),frame(start)),last=Math.min(frame(edits[i+1]?.[0]??180),frame(end));
    if(last<=first)continue;
    if(tile==='chibi')fs.copyFileSync(join(dist,'reels/chibi.bin'),join(work,'chibi.bin'));
    ffmpeg('-i',tile+(tile==='chibi'?'.png':'.jpg'),'-vf','scale=1280:720:flags=lanczos','-f','rawvideo','-pix_fmt','rgb24',tile+'.rgb');
    rows.push([first,last,tile].join(' '));
  }
  const list=out+'.list';fs.writeFileSync(join(work,list),rows.join('\n'));
  const jobs=[];
  function task(cmd,args){
    const child=spawn(cmd,args,{cwd:work,stdio:['pipe','pipe','inherit']});
    jobs.push(new Promise((ok,bad)=>{
      child.on('error',bad);child.on('exit',code=>code?bad(new Error(cmd+' exit '+code)):ok());
      child.stdin.on('error',bad);
    }));
    return child;
  }
  const camera=task(join(work,'track.exe'),[list]),air=task(fx,[String(start)]);
  const encoder=task(ff,['-hide_banner','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','24','-i','pipe:0',
    '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:v','libx264','-preset','fast','-threads','5','-g','48','-crf','17','-maxrate','3250k','-bufsize','4800k','-an',out]);
  camera.stdout.pipe(air.stdin);air.stdout.pipe(encoder.stdin);
  await Promise.all(jobs);console.log(out,fs.statSync(join(work,out)).size);
}
async function run(){
  if(process.argv[2]==='sample'){await render(98.4166667,104,'test.mp4');return;}
  if(process.argv[2]!=='mux'){
    for(const [start,end] of [[0,54],[54,108],[108,180]])await render(start,end,'part'+start+'.mp4');
  }
  fs.writeFileSync(join(work,'concat.txt'),[0,54,108].map(n=>"file 'part"+n+".mp4'").join('\n'));
  const output=join(dist,'reels/river.mp4');
  ffmpeg('-f','concat','-safe','0','-i','concat.txt','-i',join(dist,'audio/chibi-voice.mp3'),'-i',join(dist,'audio/chibi-music.mp3'),
    '-filter_complex','[1:a][2:a]amix=inputs=2:normalize=0,alimiter=limit=0.94:level=0[a]',
    '-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart','-t','180',output);
  const size=fs.statSync(output).size;
  if(size>98000000)throw Error('Movie exceeds deployment budget');
  console.log('Master',output,size);
}
run().catch(e=>{console.error(e);process.exit(1)});
