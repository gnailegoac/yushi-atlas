import {readFileSync} from 'node:fs';
import path from 'node:path';

const prefix='window.BOUNDARY_BUCKETS.add(';
const maxBatchBytes=224*1024;

// Foreground years keep their small, independently downloadable scripts. During
// a long visit, adjacent slices can instead share one transfer of identical rings.
export function buildYearWarmupPlan(dir,{ranges,modernPlaces},writeBatch) {
  const filesFor=range=>range[1]>=1645 ? [...range[2],modernPlaces] : range[2];
  // Keep the first long jump directly reusable even while its transfers are in flight.
  const first=ranges.find(([from,to])=>from<=1991 && 1991<=to);
  const earlyFiles=first ? filesFor(first) : [];
  // Visit separated parts of the timeline first. Keep adjacent decades sharing
  // the same metadata together so their coastlines also compress together.
  const ordered=new Set(earlyFiles);
  const intervals=[];
  for(const range of ranges){
    const name=range[2][0];
    if(intervals.at(-1)?.name!==name)intervals.push({name,files:[]});
    intervals.at(-1).files.push(...filesFor(range));
  }
  const spans=[[0,intervals.length-1]];
  for(let i=0;i<spans.length;i++){
    const [left,right]=spans[i];
    if(left>right)continue;
    const middle=Math.floor((left+right)/2);
    for(const file of intervals[middle].files)ordered.add(file);
    if(left<middle)spans.push([left,middle-1]);
    if(middle<right)spans.push([middle+1,right]);
  }
  // The same coastline can appear in dozens of foreground files. Transfer
  // each ring exactly once during background warmup. A batch identifies the
  // earlier payloads holding the rest of its rows, including the 1991 slice.
  const plan=[], owners=new Map();
  let rows=new Map(), group, bytes=0, required;
  function flush(){
    if (!group) return;
    const name=writeBatch(prefix+JSON.stringify([...rows].sort(([a],[b])=>a-b))+');\n');
    group[0]=name;
    if(required.size)group.push([...required]);
    for(const id of rows.keys())owners.set(id,name);
    rows.clear();
    bytes=0;group=null;
  }
  for(const file of ordered){
    const early=earlyFiles.includes(file);
    const rings=file.startsWith('rings-');
    if(early || !rings)plan.push([file,[]]);
    if(!rings)continue;
    const source=readFileSync(path.join(dir,file),'utf8').trimEnd();
    if(!source.startsWith(prefix) || !source.endsWith(');'))throw Error('Invalid ring script: '+file);
    const entries=JSON.parse(source.slice(prefix.length,-2));
    if(early){
      for(const [id] of entries)owners.set(id,file);
      continue;
    }
    const extra=entries.reduce((size,row)=>size+(owners.has(row[0]) || rows.has(row[0]) ? 0 : Buffer.byteLength(JSON.stringify(row))+1),0);
    if (bytes && bytes+extra>maxBatchBytes)flush();
    if (!group){
      required=new Set();
      group=[null,[]];
      plan.push(group);
    }
    bytes+=extra;
    group[1].push(file);
    for(const [id,ring] of entries){
      if(owners.has(id))required.add(owners.get(id));
      else rows.set(id,ring);
    }
  }
  flush();
  return plan;
}
