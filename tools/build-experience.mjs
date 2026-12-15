import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=new URL('../dist/experiences/',import.meta.url);
const raw=file=>readFileSync(new URL(file,root));
const read=file=>raw(file).toString('utf8').replaceAll('\r\n','\n');
const version=file=>file+'?v='+createHash('sha256').update(raw(file)).digest('hex').slice(0,12);
const data=(file,mime)=>'data:'+mime+';base64,'+raw(file).toString('base64');
const script=source=>'<script>\n'+source.replace(/<\/script/gi,'<\\/script')+'\n</script>';
const sets=['./voxel/zhang-qian.js','./voxel/chibi.js','./voxel/galileo.js'];
const map=['../assets/geo/globe/earth-preview.webp','../assets/geo/globe/earth.webp','../assets/geo/globe/earth-asia.webp','./voxel/italy.webp','./voxel/jingzhou.webp'];
const sounds=readdirSync(new URL('voxel/audio/',root)).filter(f=>f.endsWith('.mp3')).sort().map(f=>'./voxel/audio/'+f);
const catalogue=['world-navigation','civilization-events','war-tracks','person-tracks','campaign-context','collective-events','channel-catalog'].map(n=>'../globe/'+n+'.js');

// The Earth page only requests a 3D set and its 18-second soundtrack on a tap.
export function buildJourneyPage(outputDir){
 const files={map:map.map(version)};
 for(const f of ['./three.min.js',...catalogue,...sets,...sounds])files[f]=version(f);
 const html=read('index.html').replace(/(src|href)="(\.\.?\/[\w./-]+\.(?:js|css))"/g,
   (_,attr,file)=>attr+'="'+version(file)+'"').replace('</head>',()=>script('window.JOURNEY_FILES='+JSON.stringify(files)+';')+'\n</head>');
 const out=join(outputDir,'experiences');mkdirSync(out,{recursive:true});
 writeFileSync(join(out,'index.html'),html);
 writeFileSync(join(out,'interactive.html'),read('interactive.html'));
}

// The downloadable companion keeps the map and all 33 scenes in one file.
// The separate atlas download remains independent of the audio and 3D engine.
export function buildExperience(){
 const files={map:map.map(f=>data(f,'image/webp'))};
 for(const file of sounds)files[file]=data(file,'audio/mpeg');
 const css=read('voxel/journey.css').replace('../../assets/type/atlas-serif.woff2',data('../assets/type/atlas-serif.woff2','font/woff2'));
 const assets=['three-LICENSE.txt','../assets/type/OFL.txt','../assets/geo/globe/earth-attribution.txt'].map(read).join('\n');
 const scripts=[script('window.JOURNEY_EMBED={back:"https://gnailegoac.github.io/yushi-atlas/"};window.VOXEL_SCENES={};window.JOURNEY_FILES='+JSON.stringify(files)+';'),...['three.min.js',...sets].map(n=>script(read(n)))];
 const html=read('index.html').replace(/<link rel="stylesheet" href="[^"]+">/,()=>'<style>'+css+'</style>')
  .replace(/<script defer src="([^"]+)"><\/script>/g,(_,file)=>{scripts.push(script(read(file)));return ''});
 return html.replace('</body>',()=>scripts.join('\n')+'\n<!--\n'+assets+'\n-->\n</body>');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const output=process.argv[2];
 if(!output||['index.html','interactive.html'].some(file=>resolve(output)===fileURLToPath(new URL(file,root))))throw Error('Specify a separate output HTML file');
 writeFileSync(output,buildExperience());console.log(resolve(output));
}
