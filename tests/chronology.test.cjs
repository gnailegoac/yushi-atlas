const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const path=require('node:path');
const window={};
const source=readFileSync(path.join(__dirname,'../dist/globe/chronology.js'),'utf8');
runInNewContext(source,{window});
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

test('typed historical dates resolve to an exact year',()=>{
  for(const [s,value] of [['前 260',-260],['公元前１７０００００年',min],['－1',-1],['−25',-25],['公元 2000 年',max],['26',26]]){
    assert.equal(parseYear(s,min,max),value,s);
  }
  for(const invalid of ['','前','前0','0','1.3','+2','1e2','Infinity','2001','前1700001']){
    assert.equal(parseYear(invalid,min,max),null,invalid);
  }
});

test('the timeline always contains the selected date and respects both limits',()=>{
  for(const width of [80,145,320,500,1300,4100]){
    for(const y of [min,min+1,-100001,-100000,-10001,-10000,-3401,-3400,-250,-1,1,250,1645,1991,1999,max]){
      const {left,span,major}=windowFor(y,width,min,max);
      assert.ok(left>=index(min)&&left+span<=index(max));
      assert.ok(left<=index(y)&&index(y)<=left+span);
      assert.ok(major>0&&Number.isSafeInteger(span));
    }
  }
});

test('the manual ruler holds its scale through a drag and supports cancel, taps and keyboard input',()=>{
  const window={},listeners={},chosen=[];
  const ruler={
    setAttribute(key,value){this[key]=value;},
    addEventListener(key,fn){listeners[key]=fn;},
    getBoundingClientRect(){return {left:0};},
    setPointerCapture(){},hasPointerCapture(){return true;},releasePointerCapture(){},
  };
  const context={
    setTransform(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},
    arc(){},fill(){},fillText(){},measureText(){return {width:32};},
  };
  const elements={
    ruler,ticks:{clientWidth:668,clientHeight:60,getContext:()=>context},
    dateTip:{style:{},offsetWidth:100},cursorYear:{style:{},offsetWidth:40},
  };
  const document={getElementById(id){assert.ok(elements[id],id);return elements[id];}};
  runInNewContext(source,{window,document,devicePixelRatio:1,innerWidth:668,ResizeObserver:class{observe(){}}});
  let active=-3400;
  const timeline=window.createAtlasTimeline({
    min,max,events:[],current:()=>active,stopDial(){},setDial(){},
    preview:y=>timeline.setYear(y??active),
    choose(y){chosen.push(y);active=y;timeline.setYear(y);},
  });
  const pointer=(event,clientX)=>listeners[event]({isPrimary:true,button:0,pointerId:1,clientX});
  const key=key=>listeners.keydown({key,preventDefault(){}});
  timeline.setYear(active);
  pointer('pointerdown',259);
  pointer('pointermove',184);
  assert.equal(ruler['aria-valuenow'],-3500);
  pointer('pointercancel',184);
  assert.deepEqual(chosen,[]);
  assert.equal(ruler['aria-valuenow'],active);
  pointer('pointerdown',259);
  pointer('pointermove',184);
  pointer('pointerup',184);
  key('PageUp');key('PageDown');
  pointer('pointerdown',409);
  pointer('pointerup',409);
  assert.deepEqual(chosen,[-3500,-2500,-2550,-2500]);
  active=-1;timeline.setYear(active);
  key('ArrowRight');key('ArrowLeft');key('Home');key('End');
  assert.deepEqual(chosen.slice(-4),[1,-1,min,max]);
});
