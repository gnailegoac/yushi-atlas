import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {gzipSync} from 'node:zlib';
import {buildOnline} from '../tools/build-online.mjs';

test('warmup transfers every ring exactly once and declares every required earlier batch', t=>{
  const dir=mkdtempSync(path.join(tmpdir(),'atlas-year-warmup-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  buildOnline(dir);
  const html=readFileSync(path.join(dir,'index.html'),'utf8');
  const manifest=JSON.parse(html.match(/window\.ATLAS_ASSETS=(.*?);\n/)[1]);
  const read=file=>readFileSync(path.join(dir,'boot',file),'utf8');
  const plan=JSON.parse(read(manifest.warmup).match(/\nwindow\.startAtlasYearWarmup\(([^\n]+)\);$/)[1]);
  const first=manifest.ranges.find(([from,to])=>from<=1991 && 1991<=to)[2];
  assert.deepEqual(plan.slice(0,first.length+1),[...first,manifest.modernPlaces].map(file=>[file,[]]));
  const expected=new Set([...manifest.ranges.flatMap(range=>range[2]),manifest.modernPlaces]);
  const provided=new Set();
  const rings=script=>JSON.parse(script.match(/^window\.BOUNDARY_BUCKETS\.add\(([\s\S]+)\);\s*$/)[1]);
  let backgroundBytes=0;
  const owners=new Map(), coordinates=new Map(), payloads=new Set();
  for(const [file,originals,requires=[]] of plan){
    const source=read(file);
    backgroundBytes+=gzipSync(source).length;
    assert.ok(!payloads.has(file),'Repeated payload '+file);
    for (const name of requires) assert.ok(payloads.has(name),'Forward or unknown dependency '+name);
    payloads.add(file);
    if(originals.length || file.startsWith('rings-')){
      const actual=rings(source), dependencies=new Set();
      const wanted=new Map();
      for(const original of originals.length ? originals : [file]){
        assert.ok(expected.has(original));
        for(const [id,ring] of rings(read(original)))wanted.set(id,ring);
      }
      for (const [id,ring] of wanted) {
        if (!owners.has(id)) continue;
        dependencies.add(owners.get(id));
        assert.deepEqual(ring,coordinates.get(id),'Changed shared coordinates for ring '+id);
        wanted.delete(id);
      }
      assert.deepEqual(new Set(requires),dependencies);
      assert.equal(actual.length,wanted.size);
      for(const [id,ring] of actual){
        assert.deepEqual(ring,wanted.get(id),'Changed coordinates for ring '+id);
        assert.ok(!owners.has(id),'Repeated ring '+id);
        owners.set(id,file);coordinates.set(id,ring);
        wanted.delete(id);
      }
      assert.equal(wanted.size,0);
    }
    for(const original of originals.length?originals:[file]){
      assert.ok(!provided.has(original),'Duplicate asset '+original);
      provided.add(original);
    }
  }
  assert.deepEqual(provided,expected);
  assert.ok(plan.length<expected.size);
  assert.ok(backgroundBytes<3800*1024,'Background plan uses '+backgroundBytes+' gzip bytes');
  assert.ok(backgroundBytes<[...expected].reduce((n,file)=>n+gzipSync(read(file)).length,0));
});
