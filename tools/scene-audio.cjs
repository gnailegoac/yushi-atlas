// Cut at chapter boundaries so the client never needs to download an entire film.
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../dist/experiences'),out=path.join(root,'voxel/audio');
fs.mkdirSync(out,{recursive:true});
global.window=global;
require(path.join(root,'stories.js'));
for(const film of atlasEpisodes){
 const stems=['voice','music','foley'].map(key=>path.join(root,'audio',film.id+'-'+key+'.mp3'));
 if(!fs.existsSync(stems[2])){
   const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'atlas-mix-'));
   execFileSync(process.execPath,[path.join(__dirname,'reels-foley.cjs'),film.id],{env:{...process.env,FOLEY_DIR:folder}});
   stems[2]=path.join(folder,film.id+'-foley.mp3');
 }
 for(const [i,c] of film.chapters.entries()){
   const file=path.join(out,film.id+'-'+c.id+'.mp3');
   const inputs=stems.flatMap(name=>['-ss',String(i*film.length),'-t',String(film.length),'-i',name]);
   const mix="[0:a][1:a][2:a]amix=inputs=3:weights='1 0.87 0.84':normalize=0,afade=t=in:d=0.14,afade=t=out:st=17.81:d=0.19,alimiter=limit=0.88:latency=1:level=0";
   execFileSync(process.env.FFMPEG||'ffmpeg',['-y','-v','error',...inputs,'-filter_complex',mix,'-ar','44100','-ac','2','-b:a','128k','-write_xing','1',file+'.tmp.mp3']);
   fs.renameSync(file+'.tmp.mp3',file);
 }
 console.log(film.id,film.duration);
}
