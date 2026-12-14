import {compileFunction} from 'node:vm';

// The pre-1645 office lists arrive with the corresponding world boundary
// records. Run the source generators at build time, then give the original
// precedence/exception rules an isolated window for each period.
export const officeFiles = new Set([
  'ancient-rulers','mesopotamian-rulers','korean-rulers','regional-rulers',
  'world-rulers-data','world-rulers-curated','authority-china','authority-asia',
  'authority-west','authority-world','authority-venice','roman-magistrates',
].map(name=>'globe/'+name+'.js'));

export function officeRecords(read) {
  const records={};
  for (const file of officeFiles) compileFunction(read(file),['window'],{filename:file})(records);
  for (const rows of Object.values(records)) for (const {from,to} of rows) {
    if (!Number.isInteger(from) || !Number.isInteger(to) || from>to || to>1644 || from< -3400)
      throw Error('Office records outside the supported map periods');
  }
  return (start,end) => {
    const result={};
    for (const [name,rows] of Object.entries(records)) {
      const subset=rows.filter(({from,to})=>from<=end && to>=start);
      if (subset.length) result[name]=subset;
    }
    // Emit JS literals so a recorded but undefined field stays distinct from
    // both null and an absent property. The tables contain flat records.
    return '{'+Object.entries(result).map(([name,records])=>{
      const rows=records.map(record=>'{'+Object.entries(record).map(([key,value])=>
        JSON.stringify(key)+':'+(value===undefined?'void 0':JSON.stringify(value))).join(',')+'}');
      return JSON.stringify(name)+':['+rows.join(',')+']';
    }).join(',')+'}';
  };
}

// The modern gazetteer is also used for a cross-century text search. Retain
// the list of places there but attach the archival terms to their map periods.
export function splitModernFacts(source) {
  const marker='window.MODERN_FACTS_DATA.officeHistory = ';
  const at=source.indexOf(marker);
  if (at===-1) throw Error('Missing generated modern office history');
  const archive=JSON.parse(source.slice(at+marker.length).trim().replace(/;$/,''));
  return {
    places:source.slice(0,at),
    history(start,end) {
      const result={};
      for (const [key,roles] of Object.entries(archive)) {
        const subset=[];
        for (const [role,terms] of roles) {
          const active=terms.filter(([from,to])=>from<=end && to>=start);
          if (active.length) subset.push([role,active]);
        }
        if (subset.length) result[key]=subset;
      }
      return result;
    }
  };
}

// After the annual maps were introduced only the -260 special sheet still
// supplies polygons through ATLAS. Keep every gazetteer observation, original
// name, era, attribution and the full-resolution geometry used by history.js.
export function packKeyframes(source) {
  const state={};
  compileFunction(source,['window'],{filename:'atlas-data.js'})(state);
  for (const frame of state.ATLAS.frames) {
    if (frame.year!==-260) frame.regions=[];
  }
  return 'window.ATLAS='+JSON.stringify(state.ATLAS)+';';
}
