// Combine picture, score, narration and synchronous sound effects.
// The two live films need only one opening chapter as a silent preview.
const {join,resolve}=require('node:path');
const {tmpdir}=require('node:os');
const {spawnSync}=require('node:child_process');
const {copyFileSync}=require('node:fs');
const inputs=resolve(process.argv[2]||join(tmpdir(),'yushi-masters'));
const base=resolve(__dirname,'../dist/experiences');
const reels=join(base,'reels');
const episodes={
  'zhang-qian':{poster:2.35,from:0,seconds:9.18},
  chibi:{poster:2.05,from:0,seconds:10.49},
  galileo:{poster:5.42,from:1.92,seconds:10.07}
};
function encode(...args){
  const job=spawnSync(process.env.FFMPEG||'ffmpeg',['-v','error','-y',...args],{stdio:'inherit'});
  if(job.error)throw job.error;
  if(job.status!==0)throw Error('FFmpeg exited with '+job.status);
}
function stems(id){
  return ['music','voice','foley'].flatMap(stem=>['-i',join(stem==='foley'?inputs:join(base,'audio'),id+'-'+stem+'.mp3')]);
}
// Match the browser's mono-to-stereo mix. Keep narration centred.
const mix='[2:a]pan=stereo|c0=c0|c1=c0[voc];[3:a]pan=stereo|c0=c0|c1=c0[fx];'+
  '[1:a][voc][fx]amix=inputs=3:normalize=0,alimiter=limit=.94:level=0:latency=1[a]';
const audio=['-c:a','aac','-ar','48000','-b:a','160k'];
for(const id of process.argv[3]?[process.argv[3]]:Object.keys(episodes)){
  const {poster,from,seconds}=episodes[id];
  const source=join(inputs,id+'.mp4');
  if(id==='chibi'){
    encode('-i',source,...stems(id),'-filter_complex',mix,'-map','0:v','-map','[a]',
      '-t','180','-c:v','copy',...audio,'-movflags','+faststart',join(reels,'river.mp4'));
  }else{
    copyFileSync(join(inputs,id+'-foley.mp3'),join(base,'audio',id+'-foley.mp3'));
  }
  encode('-ss',String(poster),'-i',source,'-frames:v','1','-c:v','libwebp','-quality','93',join(reels,id+'.webp'));
  encode('-ss',String(from),'-i',source,'-an','-t',String(seconds),'-vf','scale=960:540:flags=lanczos',
    '-c:v','libx264','-preset','fast','-threads','4','-crf','21','-maxrate','1410k','-bufsize','1900k',
    '-pix_fmt','yuv420p','-movflags','+faststart',join(reels,id+'-preview.mp4'));
  console.log(id,'mastered');
}
