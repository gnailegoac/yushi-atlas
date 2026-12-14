import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {audit,readAtlas} from '../tools/audit-modern-offices.mjs';
import {compileHistory,loadClaims} from '../tools/build-modern-offices.mjs';

const atlas=readAtlas();
function profile(year,key){
  const region=atlas.modernRegionsAt(year).find(r=>r.originalName===key);
  assert.ok(region,year+' '+key);
  return atlas.modernOfficeFactsAt(region,year);
}

test('modern supplementary terms reproduce the shipped gazetteer and have a dated, pinned basis',()=>{
  const {text,stats}=compileHistory();
  assert.equal(text,readFileSync(new URL('../dist/globe/modern-facts-data.js',import.meta.url),'utf8').replaceAll('\r\n','\n'));
  assert.ok(stats.polities>=150 && stats.intervals>=1500 && stats.impossibleClaims>=2);
  const byRevision=new Map();
  for(const c of loadClaims()){
    if(!byRevision.has(c.revision))byRevision.set(c.revision,[]);
    byRevision.get(c.revision).push(c);
  }
  for(const roles of Object.values(atlas.MODERN_FACTS_DATA.officeHistory)){
    for(const [,terms] of roles){
      let last=0;
      for(const [from,to,name,revision] of terms){
        assert.ok(from>last && from>=1645 && from<=to && to<=2000,name);
        assert.ok(byRevision.get(revision)?.some(c=>c.name===name && c.status==='dated' &&
          c.start<=from && c.end>to && (c.born==='-'||+c.born<=c.start) && (c.died==='-'||+c.died>=c.end)),name);
        last=to;
      }
    }
  }
});

test('office changes follow the year end, including short cabinets and changes of regime',()=>{
  assert.equal(profile(1958,'French Fifth Republic').ruler,'勒内·科蒂');
  assert.equal(profile(1959,'French Fifth Republic').ruler,'夏尔·戴高乐');
  assert.equal(profile(1956,'Japan').authorityRows[0].name,'石桥湛山');
  assert.equal(profile(1957,'Japan').authorityRows[0].name,'岸信介');
  assert.equal(profile(1949,'Federal Republic of Germany').authorityRows[0].name,'康拉德·阿登纳');
  assert.equal(profile(1945,'United Kingdom').authorityRows[0].name,'克莱门特·艾德礼');
  assert.equal(profile(1989,'Republic of Singapore').authorityRows[0].name,'李光耀');
  assert.equal(profile(1990,'Republic of Singapore').authorityRows[0].name,'吴作栋');
  assert.equal(profile(1991,'Argentine Republic').ruler,'卡洛斯·梅内姆');
  assert.match(profile(1991,'Argentine Republic').rulerSourceUrl,/Special:PermanentLink\/\d+#P39$/);
  assert.equal(profile(2000,'Republic of Colombia').authorityRows,undefined);
  assert.equal(profile(1991,'South Africa').ruler,'弗雷德里克·威廉·德克勒克');
  assert.equal(profile(2000,'United Nations Transitional Administration in East Timor').authorityRows[0].role,'过渡行政长官');
});

test('a competing claim, impossible lifetime or missing evidence must not leak into the annual profile',()=>{
  assert.equal(profile(1842,'Republic of Costa Rica').ruler,undefined);
  assert.equal(profile(1874,'Bolivia').ruler,undefined);
  const cambodia=profile(1996,'Kingdom of Cambodia');
  assert.equal(cambodia.ruler,'诺罗敦·西哈努克');
  assert.equal(cambodia.authorityRows,undefined);
  assert.equal(profile(1970,'Republic of Singapore').ruler,undefined);
  assert.equal(profile(2000,'Republic of Sudan').rulerCoverage,'unrecorded');
});

test('coverage and source checks count each mapped jurisdiction once for all 356 year ends',()=>{
  const report=JSON.parse(readFileSync(new URL('../docs/modern-office-audit.json',import.meta.url),'utf8'));
  const current=audit(atlas);
  assert.deepEqual(current,report.after);
  assert.equal(current.summary.withAny+current.summary.withNeither,current.summary.regions);
  assert.ok(current.summary.withAny>report.before.summary.withAny*2);
});
