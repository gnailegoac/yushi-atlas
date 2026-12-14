// Build depth samples for a perspective camera at the capture position.
// Requires onnxruntime-node and sharp in the asset preparation directory.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const dir=path.join(os.tmpdir(),'yushi-frames'),fromDir=require('node:module').createRequire(path.join(dir,'package.json'));
const ort=fromDir('onnxruntime-node'),sharp=fromDir('sharp');
const out=path.resolve('dist/experiences/reels');
let model;
async function depth(key,image,folder){
  const w=518,h=294,n=w*h;
  const rgb=await sharp(image).removeAlpha().resize(w,h,{fit:'fill'}).raw().toBuffer();
  const a=new Float32Array(3*n);
  for(let c=0;c<3;c++)for(let i=0;i<n;i++)a[c*n+i]=(rgb[3*i+c]/255-[.485,.456,.406][c])/[.229,.224,.225][c];
  const feed={pixel_values:new ort.Tensor('float32',a,[1,3,h,w])};
  const pred=(await model.run(feed)).predicted_depth;
  const [,height,width]=pred.dims,d=pred.data;
  const sorted=d.slice().sort(),low=sorted[Math.floor(d.length*.01)],high=sorted[Math.floor(d.length*.994)];
  const bytes=Buffer.alloc(192*108);
  for(let y=0;y<108;y++)for(let x=0;x<192;x++){
    const line=Math.round((height-1)*(y/107)),column=Math.round((width-1)*(x/191));
    const p=width*line+column;
    const distance=(2*d[p]+d[p-1]||0);
    const sample=x===0||x===191||y===0||y===107?d[p]:(distance+d[p+1]+d[p-width]+d[p+width])/6;
    bytes[y*192+x]=Math.round(Math.min(1,Math.max(0,(sample-low)/Math.max(.001,high-low)))*255);
  }
  fs.writeFileSync(path.join(folder,key+'.bin'),bytes);
  console.log(key,Math.round(low*10)/10,Math.round(high*10)/10);
}
async function run(){
  model=await ort.InferenceSession.create(path.join(dir,'depth.onnx'),{intraOpNumThreads:6});
  for(const key of process.argv.slice(2)){
    const file=path.join(dir,key+'.png'),{width,height}=await sharp(file).metadata();
    if(!/^[SCG]\d/.test(key)){
      await depth(key,file,out);continue;
    }
    console.log(key,width,height);
    for(let i=0;i<4;i++){
      const tile=key+'-'+i;
      const w=Math.floor(width/2),h=Math.floor(height/2);
      const still=sharp(file).extract({left:w*(i%2)+6,top:h*(i>>1)+6,width:w-12,height:h-12}).removeAlpha();
      if(key.startsWith('C')){
        const image=await still.resize(1280,720).jpeg({quality:98,chromaSubsampling:'4:4:4'}).toBuffer();
        fs.writeFileSync(path.join(dir,tile+'.jpg'),image);
        await depth(tile,image,dir);
      }else{
        const image=await still.webp({quality:93,effort:5}).toBuffer();
        fs.writeFileSync(path.join(out,tile+'.webp'),image);
        await depth(tile,image,out);
      }
    }
  }
}
run().catch(e=>{console.error(e);process.exitCode=1})
