import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {compileFunction} from 'node:vm';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));

export function readAtlas(ref){
  const atlas={};
  for(const file of ['modern-boundaries.js','modern-facts-data.js','modern-places.js']){
    const name='dist/globe/'+file;
    const code=ref?execFileSync('git',['show',ref+':'+name],{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024}):
      readFileSync(path.join(root,name),'utf8');
    compileFunction(code,['window'],{filename:name})(atlas);
  }
  return atlas;
}

export function audit(atlas){
  const sample=new Set([1645,1700,1800,1850,1900,1914,1939,1945,1949,1960,1970,1980,1990,1991,1999,2000]);
  const empty=()=>({regions:0,withHead:0,withAuthority:0,withAny:0,withNeither:0});
  const summary=empty(),snapshots={},withNames=new Set(),all=new Set();
  for(let year=1645;year<=2000;year++){
    const counts=empty();
    for(const region of atlas.modernRegionsAt(year)){
      const facts=atlas.modernOfficeFactsAt(region,year);
      const heads=facts.rulerRows||[],authorities=facts.authorityRows||[];
      const positions=new Set();
      for(const row of [...heads,...authorities]){
        if(!row.role||!row.name||!row.source||!row.sourceUrl?.startsWith('https://')||
          row.sourceUrl.includes('peacesciencer') || !Number.isInteger(row.from) || !Number.isInteger(row.to) ||
          row.from>year || row.to<year || positions.has(row.role+' '+row.name))
          throw Error('Invalid office '+year+' '+region.name+' '+JSON.stringify(row));
        positions.add(row.role+' '+row.name);
      }
      counts.regions++;
      all.add(region.id);
      if(heads.length)counts.withHead++;
      if(authorities.length)counts.withAuthority++;
      if(heads.length||authorities.length){
        counts.withAny++;
        withNames.add(region.id);
      }else counts.withNeither++;
    }
    for(const key in counts)summary[key]+=counts[key];
    if(sample.has(year))snapshots[year]=counts;
  }
  return {distinctIds:all.size,idsWithNames:withNames.size,summary,snapshots};
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const baseline=process.argv[2];
  if(baseline && !/^[a-f0-9]{7,40}$/.test(baseline))throw Error('Use a commit hash for the baseline.');
  const results={
    scope:'1645 至 2000 年每年末，近现代图层每个可选政权或辖区各计一次，含属地和过渡行政区。',
    counts:'withHead 为已署名的元首或统治者，withAuthority 为另列的政府首脑、实际掌权者或行政负责人。两项可能重叠，withAny 按辖区去重。',
    check:'核查任期范围、记录完整性及来源链接格式。统计收录情况，不能衡量历史准确率。',
    baseline,
    before:baseline?audit(readAtlas(baseline)):undefined,
    after:audit(readAtlas())
  };
  console.log(JSON.stringify(results,null,2));
}
