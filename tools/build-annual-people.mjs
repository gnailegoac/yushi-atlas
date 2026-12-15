// Compile biographical notes without publishing the editorial citations as UI.
// Year-specific notes take precedence over a longer period. The catalogue's
// actual dated stops retain precedence over both, including multiple stops.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const notesDir = new URL('./biographies/',import.meta.url);
const dest = new URL('../dist/globe/annual-people.js',import.meta.url);

export function compilePeople() {
  const records={},extraSources={};
  function check(condition,context) {
    if(!condition)throw Error('Invalid biographical data for '+context);
  }
  for(const f of readdirSync(notesDir).filter(n=>n.endsWith('.json')).sort()){
    const input=JSON.parse(readFileSync(new URL(f,notesDir),'utf8').replace(/^\uFEFF/,''));
    for(const [id,{years={},periods=[],sources}] of Object.entries(input)){
      check(!Object.hasOwn(records,id),id+' in '+f);
      check(sources?.length && sources.every(s=>/^https?:/.test(s)),id+' sources');
      const rows=records[id]=[];
      if(id.startsWith('bio-'))extraSources[id]=sources[0];
      function push(from,to,args,span){
        check(from && to && Number.isInteger(from) && Number.isInteger(to) && from<=to && to-from<=120,id+' dates');
        const [text,place,x,y,approx]=args;
        check(typeof text==='string' && text.trim() && !/https?:|<[^>]+>/.test(text),id+' '+from);
        check(args.length===1 || (typeof place==='string' && place.trim() &&
          Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=180&&Math.abs(y)<=90),id+' '+from+' '+args);
        rows.push([from,to,span,...args]);
      }
      for(const [a,b,...details] of periods)push(a,b,details,1);
      for(const [k,details] of Object.entries(years))push(+k,+k,details,0);
    }
  }
  return `// Generated from tools/biographies by tools/build-annual-people.mjs.
(() => {
  const records = ${JSON.stringify(records)};
  const extraSources = ${JSON.stringify(extraSources)};
  const people = window.ATLAS_PERSON_YEARS = Object.create(null);
  for (const [id,rows] of Object.entries(records)) {
    const entries = people[id] = Object.create(null);
    for (const [start,end,span,text,place,lon,lat,approximate] of rows) {
      const event = {text};
      if (extraSources[id]) event.sourceUrl=extraSources[id];
      if (span) event.period = [start,end];
      if (place) {event.place = place; event.location = [lon,lat];}
      if (approximate) event.approximate = true;
      for (let year=start;year<=end;year++) if(year) entries[year] = event;
    }
  }
})();
`;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  writeFileSync(dest,compilePeople());
}
