import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {officeRecords,splitModernFacts} from './build-dated-records.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const globe = path.join(here, '../dist/globe');
const lastRegionalYear = 1644;
const regionalSliceYears = 10;

// These tables are explicitly generated JSON arrays in classic scripts. Some
// generators leave a trailing comma after the final row. Do not parse or
// regenerate any of the surrounding chronology, attribution or lookup logic.
function table(source, name) {
  const match = source.match(new RegExp('^[ \\t]*const ' + name + ' = (\\[[\\s\\S]*?\\]);\\r?$', 'm'));
  if (!match) throw Error('Missing boundary table: ' + name);
  const rows = JSON.parse(match[1].replace(/,\s*]$/, ']'));
  const replace = expression => source.replace(match[0], () => '  const ' + name + ' = ' + expression + ';');
  return {rows, replace};
}

function read(name) {
  return readFileSync(path.join(globe, name + '.js'), 'utf8').replaceAll('\r\n','\n');
}

function writeBucket(dir, name, source) {
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 16);
  const filename = name + '-' + hash + '.js';
  writeFileSync(path.join(dir, filename), source);
  return filename;
}

// Most regional coordinates are decimals on a hundredth- or ten-thousandth-
// degree grid. Keep original doubles whenever the round trip is not exact.
function packLocalRing(ring) {
  const scale=[100,10000].find(s=>ring.every(point=>point.every(n=>Object.is(Math.round(n*s)/s,n))));
  if (!scale) return ring;
  const bytes=[], previous=[0,0];
  for (const point of ring) for (let axis=0; axis<2; axis++) {
    const n=Math.round(point[axis]*scale), d=n-previous[axis];
    previous[axis]=n;
    let value=d<0 ? -2*d-1 : 2*d;
    while (value>=128) {bytes.push((value&127)|128);value>>>=7;}
    bytes.push(value);
  }
  return [scale,Buffer.from(bytes).toString('base64')];
}

// Keep the source decoder and its original entity IDs (including palette
// indices). The name catalogue is shared across slices and remains complete
// for date-independent searches. Load order of the three payloads is arbitrary.
function periodData(name) {
  let template = read(name+'-boundaries');
  const tables = {}, changes = new Set();
  for (const name of ['entities','encoded','shapes','periods']) {
    const parsed = table(template,name);
    tables[name] = parsed.rows;
    template = parsed.replace(name==='encoded' ? 'window.BOUNDARY_BUCKETS.rings' : 'data.'+name);
  }
  const end = Math.max(...tables.periods.map(row=>row[1]));
  for (const [from,to] of tables.periods) {
    changes.add(from);
    if (to<end) changes.add(to===-1 ? 1 : to+1);
  }
  const catalog = 'window.BOUNDARY_BUCKETS.catalog("'+name+'",'+JSON.stringify(tables.entities)+');\n';
  return {...tables,end,catalog,template,changes:[...changes].filter(Boolean).sort((a,b)=>a-b)};
}

// Keep the original validity dates across file boundaries. Remapping a shape
// reference never changes the order of rings, holes, or source records.
function sliceRows({periods,shapes},from,to) {
  const rows=[], geometry=[], ids=new Map();
  for (const row of periods) {
    if (row[0]>to || row[1]<from) continue;
    const shape = row[3];
    if (!ids.has(shape)) {
      ids.set(shape,geometry.length);
      geometry.push(shapes[shape]);
    }
    const copy = row.slice();
    copy[3] = ids.get(shape);
    rows.push(copy);
  }
  return JSON.stringify({periods:rows,shapes:geometry});
}

function worldMetadata(dir, tables, buckets) {
  const offices=officeRecords(file=>readFileSync(path.join(here,'../dist',file),'utf8'));
  let to=-Infinity, files;
  for (const bucket of buckets) {
    const from=bucket.from;
    if (from>to) {
      // Earlier millennia have much sparser data. Keep adjacent decades in a
      // common file, with smaller slices as records grow denser toward 1644.
      const span = from< -1000 ? 1000 : from<1000 ? 200 : 100;
      to=Math.min(lastRegionalYear,(Math.floor(from/span)+1)*span-1);
      const source='window.BOUNDARY_BUCKETS.period("world",'+from+','+to+','+
        sliceRows(tables,from,to)+','+offices(from,to)+');\n';
      files=[writeBucket(dir,'world-'+from,source)];
    }
    bucket.metadata=files;
  }
}

function modernBuckets(dir, rings, tables, history) {
  const ranges = [];
  const existing = new Map();
  for (let i=0;i<rings.length;i++) if (typeof rings[i]==='string') existing.set(rings[i],i);
  const ringIds = tables.encoded.map(encoded=>{
    if (!existing.has(encoded)) {existing.set(encoded,rings.length);rings.push(encoded);}
    return existing.get(encoded);
  });
  tables.shapes=tables.shapes.map(polygons=>polygons.map(polygon=>polygon.map(ring=>ringIds[ring])));
  const {end}=tables;
  for (let from=lastRegionalYear+1; from<=end;) {
    const to = Math.min(end,Math.ceil(from/20)*20);
    const payload='window.BOUNDARY_BUCKETS.period("modern",'+from+','+to+','+
      sliceRows(tables,from,to)+','+JSON.stringify(history(from,to))+');\n';
    const metadata=[writeBucket(dir,'modern-'+from,payload)];
    for (let y=from; y<=to;) {
      const last = Math.min(to,Math.ceil(y/2)*2);
      const ids = new Set();
      for (const [a,b,,shape] of tables.periods) if (a<=last && b>=y) {
        for (const polygon of tables.shapes[shape]) for (const id of polygon) ids.add(id);
      }
      if (!ids.size) throw Error('Missing modern boundaries for '+y+'–'+last);
      ranges.push({from:y,to:last,group:from,ids,metadata});
      y=last+1;
    }
    from=to+1;
  }
  return ranges;
}

// Share only rings needed by every slice of a group. An arbitrary jump loads
// the shared and dated pieces together; adjacent years reuse the shared piece.
function packRanges(dir, rings, buckets) {
  const groups=new Map();
  for (const bucket of buckets) {
    if (!groups.has(bucket.group)) groups.set(bucket.group,[]);
    groups.get(bucket.group).push(bucket);
  }
  const ranges=[];
  const write=ids=>{
    const rows=[...ids].sort((a,b)=>a-b).map(id=>[id,rings[id]]);
    return writeBucket(dir,'rings','window.BOUNDARY_BUCKETS.add('+JSON.stringify(rows)+');\n');
  };
  for (const group of groups.values()) {
    const common=new Set([...group[0].ids].filter(id=>group.every(bucket=>bucket.ids.has(id))));
    // A separate tiny script costs more in request overhead than it saves.
    if (group.length===1 || [...common].reduce((n,id)=>n+JSON.stringify(rings[id]).length,0)<8192) common.clear();
    const shared=common.size ? write(common) : null;
    for (const {from,to,ids,metadata} of group) {
      const files=[...metadata];
      if (shared) files.push(shared);
      const remaining=[...ids].filter(id=>!common.has(id));
      if (remaining.length) files.push(write(remaining));
      const previous=ranges.at(-1);
      if (previous && previous[1]+1===from && files.length===previous[2].length && files.every((f,i)=>f===previous[2][i])) previous[1]=to;
      else ranges.push([from,to,files]);
    }
  }
  return ranges;
}

// Keep world rings in the source generator's signed-delta encoding, and local
// rings at their original coordinate precision. Only exact ring
// matches are shared. Preserve the order of polygons, holes and vertices.
export function buildBoundaryBuckets(outputDir, {externalRanges=false, onModernPlaces}={}) {
  mkdirSync(outputDir, {recursive: true});
  const world = periodData('world');
  const rings = world.encoded.slice();
  const bucketIds = new Map();
  const localRingIds = new Map();
  const geometryIds = new Map();
  const geometries = [];
  function localGeometry(geometry) {
    const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    const refs = polygons.map(polygon => polygon.map(ring => {
      const key = JSON.stringify(ring);
      if (!localRingIds.has(key)) {
        localRingIds.set(key, rings.length);
        rings.push(packLocalRing(ring));
      }
      return localRingIds.get(key);
    }));
    const shape = [geometry.type, refs];
    const key = JSON.stringify(shape);
    if (!geometryIds.has(key)) {
      geometryIds.set(key, geometries.length);
      geometries.push(shape);
    }
    return geometryIds.get(key);
  }
  function use(from, to, polygons) {
    for (let bucket = Math.floor(from / regionalSliceYears); bucket <= Math.floor(to / regionalSliceYears); bucket++) {
      if (!bucketIds.has(bucket)) bucketIds.set(bucket, new Set());
      const ids = bucketIds.get(bucket);
      for (const polygon of polygons) for (const id of polygon) ids.add(id);
    }
  }
  for (const [from, to, , id] of world.periods) use(from, to, world.shapes[id]);

  const annual = read('annual-boundaries');
  const annualTable = table(annual, 'geometries');
  const annualShapes = annualTable.rows.map(localGeometry);
  for (const {from, to, shape} of table(annual, 'intervals').rows) use(from, to, geometries[annualShapes[shape]][1]);
  const access = 'geometry: geometries[shape]';
  const annualIndex = annualTable.replace(JSON.stringify(annualShapes));
  if (!annualIndex.includes(access)) throw Error('Annual geometry accessor changed');
  const annualLazy = annualIndex.replace(access, 'get geometry(){return window.BOUNDARY_BUCKETS.geometry(geometries[shape]);}');

  function regional(name, shapeName, periodName, lastChange) {
    const source = read(name);
    const shapes = table(source, shapeName);
    const periods = table(source, periodName).rows;
    const records = shapes.rows.map(({geometry, ...fields}) => [fields, localGeometry(geometry)]);
    for (let i = 0; i < periods.length; i++) {
      const row = periods[i];
      const to = lastChange ? (periods[i + 1]?.[0] ?? lastChange + 1) - 1 : row[1];
      const ids = lastChange ? row[1] : row[3];
      for (const id of ids) use(row[0], to, geometries[records[id][1]][1]);
    }
    return shapes.replace(JSON.stringify(records) + '.map(([fields,id]) => ({...fields, get geometry(){return window.BOUNDARY_BUCKETS.geometry(id);}}))');
  }
  const qin = regional('qin-boundaries', 'regions', 'periods');
  const later = regional('later-boundaries', 'shapes', 'periods');
  const corrections = regional('dated-corrections', 'forms', 'changes', 280);
  const buckets = [];
  for (const [bucket, idSet] of [...bucketIds].sort(([a], [b]) => a - b)) {
    const from=bucket*regionalSliceYears;
    buckets.push({from,to:Math.min(from+regionalSliceYears-1,lastRegionalYear),ids:idSet,group:Math.floor(from/50)});
  }

  worldMetadata(outputDir,world,buckets);
  const modern = periodData('modern');
  const facts=splitModernFacts(read('modern-facts-data'));
  const modernRanges=modernBuckets(outputDir,rings,modern,facts.history);
  const ranges=[...packRanges(outputDir,rings,buckets),...packRanges(outputDir,rings,modernRanges)];
  const header = `// Generated by tools/build-boundary-buckets.mjs from the credited source datasets.
(() => {
  const rings = [];
  const shapes = ${JSON.stringify(geometries)};
  const ranges = ${externalRanges ? 'window.ATLAS_ASSETS.ranges' : JSON.stringify(ranges)};
  const cache = new Map();
  const catalogs = {}, labels = {}, periods = new Map();
  function decodeWorld(window,data) {
    ${world.template}
    ${read('ruler-facts')}
  }
  function decodeModern(window,data) {
    ${modern.template}
  }
  // Idle prefetch registers plain rows. Build the secondary indexes only on a
  // real visit, in a separate scope so another year cannot overwrite a lookup.
  function records(year) {
    const chunk=periods.get(year);
    if (!chunk || !catalogs[chunk.name]) return;
    if (!chunk.scope) {
      const scope={BOUNDARY_BUCKETS:window.BOUNDARY_BUCKETS,...chunk.rulers};
      chunk.data.entities=catalogs[chunk.name];
      (chunk.name==='world' ? decodeWorld : decodeModern)(scope,chunk.data);
      chunk.scope=scope;
      chunk.data=chunk.rulers=null;
    }
    return chunk.scope;
  }
  function localRing(id) {
    const data=rings[id];
    if (data===undefined) throw Error('Boundary data has not loaded for this year');
    if (typeof data[0]!=='number') return data;
    const [scale,encoded]=data, bytes=atob(encoded), ring=[];
    let pos=0,x=0,y=0;
    function delta() {
      let n=0, shift=0, b;
      do {b=bytes.charCodeAt(pos++);n|=(b&127)<<shift;shift+=7;} while (b&128);
      return n&1 ? -(n+1)/2 : n/2;
    }
    while (pos<bytes.length) {x+=delta();y+=delta();ring.push([x/scale,y/scale]);}
    return rings[id]=ring;
  }
  window.worldRegionsAt = year => records(year)?.worldRegionsAt?.(year) || [];
  window.worldRegionsAt.changeYears = ${JSON.stringify(world.changes)};
  window.worldRegionsAt.labelFor = key => labels.world?.get(key);
  window.datedRulerFacts = (region,year) => records(year)?.datedRulerFacts?.(region,year);
  window.addGoverningAuthorities = (info,region) => records(info.year)?.addGoverningAuthorities?.(info,region);
  window.modernRegionsAt = year => records(year)?.modernRegionsAt?.(year) || [];
  window.modernRegionsAt.changeYears = ${JSON.stringify(modern.changes)};
  window.modernRegionsAt.labelFor = key => labels.modern?.get(key);
  window.BOUNDARY_BUCKETS = {
    rings,
    catalog(name,entities) {
      catalogs[name]=entities;
      labels[name]=new Map(entities.filter(row=>!row[3]?.idSuffix).map(([key,label])=>[key,label]));
    },
    period(name,from,to,data,offices) {
      const chunk={name,data};
      if(name==='world')chunk.rulers=offices;
      else chunk.history=offices;
      for (let y=from;y<=to;y++) periods.set(y,chunk);
    },
    officeHistoryAt(year) {
      return periods.get(year)?.history;
    },
    forYear(year) {
      if (!Number.isInteger(year) || year === 0) return [];
      return ranges.find(([from, to]) => from <= year && year <= to)?.[2] || [];
    },
    add(rows) {
      for (const [id, ring] of rows) if (rings[id] === undefined) rings[id] = ring;
    },
    geometry(id) {
      if (!cache.has(id)) {
        const [type, refs] = shapes[id];
        const polygons = refs.map(polygon => polygon.map(localRing));
        cache.set(id, {type, coordinates: type === 'Polygon' ? polygons[0] : polygons});
      }
      return cache.get(id);
    }
  };
})();`;
  // A search from a different century needs translated names but never rings.
  // The online app loads modern names together with its searchable place list.
  const index = [header, world.catalog, onModernPlaces ? '' : modern.catalog,
    annualLazy, qin, later, corrections].join('\n');
  if (onModernPlaces) onModernPlaces(modern.catalog+facts.places);
  writeFileSync(path.join(outputDir, 'boundary-index.js'), index);
  return {ranges};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw Error('Usage: node tools/build-boundary-buckets.mjs <output-dir>');
  const {ranges} = buildBoundaryBuckets(process.argv[2]);
  console.log('Built ' + ranges.length + ' boundary intervals.');
}
