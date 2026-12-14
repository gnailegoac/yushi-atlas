const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const path=require('node:path');
const window={};
runInNewContext(readFileSync(path.join(__dirname,'../dist/globe/chronology.js'),'utf8'),{window});
const {year,index,windowFor,parseYear}=window.atlasDates;
const min=-1700000,max=2000;

test('the time ruler crosses eras with no year zero, and a position round-trips',()=>{
  assert.equal(year(index(-1)+1),1);
  assert.equal(year(index(1)-1),-1);
  for(let i=index(min);i<=index(max);i+=139){
    assert.equal(index(year(i)),i);
    assert.notEqual(year(i),0);
  }
});

test('an exact typed date has the same meaning for jump and comparison',()=>{
  for(const [s,value] of [['前 260',-260],['公元前１７０００００年',min],['－1',-1],['−25',-25],['公元 2000 年',max],['26',26]]){
    assert.equal(parseYear(s,min,max),value,s);
  }
  for(const invalid of ['','前','前0','0','1.3','+2','1e2','Infinity','2001','前1700001']){
    assert.equal(parseYear(invalid,min,max),null,invalid);
  }
});

test('the timeline always contains the selected date and respects both limits',()=>{
  for(const width of [80,145,320,500,1300,4100])for(const step of [1,10,100,1000,10000]){
    for(const y of [min,min+1,-100000,-3400,-250,-1,1,250,1645,1991,1999,max]){
      const {left,span,major}=windowFor(y,width,step,min,max);
      assert.ok(left>=index(min)&&left+span<=index(max));
      assert.ok(left<=index(y)&&index(y)<=left+span);
      assert.ok(major>0&&Number.isSafeInteger(span));
    }
  }
});
