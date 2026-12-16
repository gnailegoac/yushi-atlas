import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../dist/globe/year-dial.js',import.meta.url),'utf8');
const noop = () => {};

function node() {
  return {
    children:[], classList:{add:noop, remove:noop, toggle:noop}, style:{setProperty:noop},
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
    removeAttribute:noop, remove:noop,
    setAttribute(key,value){this[key==='class'?'className':key]=value;},
  };
}

function createDial(year = 250, reduced = false) {
  const callbacks = new Map(), timeouts = new Map(), listeners = {}, captured = new Set(), host = node();
  let now = 0, nextTimer = 0;
  Object.assign(host, {
    focus:noop, addEventListener:(event,handler) => { listeners[event] = handler; },
    setPointerCapture:id => captured.add(id), hasPointerCapture:id => captured.has(id),
    releasePointerCapture:id => captured.delete(id),
  });
  const window = {matchMedia:() => ({matches:reduced})};
  runInNewContext(script, {
    document:{createElement:node,createElementNS:node}, window, performance:{now:() => now},
    requestAnimationFrame:fn => { callbacks.set(++nextTimer,fn); return nextTimer; },
    cancelAnimationFrame:id => callbacks.delete(id),
    setTimeout:(fn,delay) => { timeouts.set(++nextTimer,{fn,due:now + delay}); return nextTimer; },
    clearTimeout:id => timeouts.delete(id),
  });
  const preview = [], forecast = [], changes = [];
  const dial = window.createYearDial(host,{
    min:-1700000, max:2000, eventsAt:() => [],
    onPreview:y => preview.push(y), onTarget:y => forecast.push(y), onChange:y => changes.push(y),
  });
  dial.setYear(year);
  function fire(type,y,ms,pointerType = 'touch',target=host) {
    advance(ms);
    listeners[type]({target,isPrimary:true, button:0, pointerId:1, pointerType, clientY:y, timeStamp:now});
  }
  function advance(milliseconds) {
    for (let remaining = milliseconds; remaining > 0; remaining -= 16) {
      now += Math.min(remaining,16);
      for (const [id,{fn,due}] of timeouts) {
        if (now >= due) { timeouts.delete(id); fn(); }
      }
      const frame = [...callbacks.values()];
      callbacks.clear();
      for (const fn of frame) fn(now);
    }
  }
  const edge=side=>host.children.find(child=>child.className.includes('dial-'+side));
  const rims=host.children.filter(child=>child.className.includes('dial-rim'));
  return {dial,edge,rims,fire,advance,captured,preview,forecast,changes};
}

test('the two rims track the year drum during a drag and respect the calendar limits',()=>{
  const d=createDial(-1);
  const marks=(rim,name)=>rim.children.find(el=>el.className===name).d;
  const positions=path=>Array.from(path.matchAll(/M[\d.]+ ([\d.]+)h/g),m=>Number(m[1]));
  const years=()=>positions(marks(d.rims[0],'rim-years'));
  assert.equal(d.rims.length,2);
  const [left,right]=d.rims;
  const rest=years();
  assert.equal(rest[1],50);
  assert.ok(rest[0]<50 && rest[2]>50);
  assert.ok(positions(marks(left,'rim-ticks')).length>rest.length);
  d.fire('pointerdown',80,0,'mouse');
  d.fire('pointermove',67,100,'mouse');
  const [above,below]=years().filter(y=>y>20&&y<80);
  assert.ok(above<50 && below>50 && Math.abs(above+below-100)<.01);
  for(const name of ['rim-years','rim-ticks'])assert.equal(marks(left,name),marks(right,name));
  d.fire('pointercancel',67,10,'mouse');
  assert.deepEqual(years(),rest);
  d.dial.setYear(-1700000);
  assert.equal(years()[0],50);
  d.dial.setYear(2000);
  assert.equal(years().at(-1),50);
});

test('tap the years above and below, skip year zero and hide unavailable neighbours',()=>{
  const d=createDial(-1,true);
  d.fire('pointerdown',92,0,'touch',d.edge('after'));
  d.fire('pointerup',92,100);
  assert.deepEqual(d.changes,[1]);
  d.dial.setYear(1);
  d.fire('pointerdown',8,40,'mouse',d.edge('before'));
  d.fire('pointerup',8,100,'mouse');
  assert.deepEqual(d.changes,[1,-1]);
  d.dial.setYear(-1700000);
  assert.ok(d.edge('before').hidden && !d.edge('after').hidden);
  d.dial.setYear(2000);
  assert.ok(!d.edge('before').hidden && d.edge('after').hidden);
});

test('a gesture starting on a neighbouring year can still drag, cancel or stop a flick',()=>{
  const d=createDial(250);
  d.fire('pointerdown',8,0,'mouse',d.edge('before'));
  d.fire('pointermove',-18,100,'mouse');
  d.fire('pointerup',-18,70,'mouse');
  assert.deepEqual(d.changes,[251]);
  d.dial.setYear(251);
  d.fire('pointerdown',90,0,'touch',d.edge('after'));
  d.fire('pointercancel',90,50);
  assert.deepEqual(d.changes,[251]);
  flick(d);
  d.advance(100);
  const visible=d.preview.at(-1);
  d.fire('pointerdown',90,0,'touch',d.edge('after'));
  d.fire('pointerup',90,60);
  d.advance(1000);
  assert.deepEqual(d.changes,[251,visible]);
});

function flick(d) {
  d.fire('pointerdown',220,0);
  for (let n = 1; n <= 5; n++) d.fire('pointermove',220 - n * 32,16);
  d.fire('pointerup',60,2);
}

test('a quick flick previews years immediately, predicts one destination and commits it once', () => {
  const d = createDial();
  flick(d);
  const released = d.preview.at(-1);
  assert.ok(released > 255);
  assert.ok(d.forecast[0] > released + 10);
  assert.deepEqual(d.changes,[]);
  d.advance(150);
  assert.ok(d.preview.at(-1) > released);
  d.advance(1000);
  assert.deepEqual(d.changes,d.forecast);
  assert.deepEqual(d.changes,[d.preview.at(-1)]);
});

test('slow and reduced-motion gestures remain precise at the era boundary and endpoints', () => {
  const d = createDial(-1);
  d.fire('pointerdown',80,0);
  assert.ok(d.captured.has(1));
  for (let step = 1; step <= 4; step++) d.fire('pointermove',80 - step * 6.5,80);
  d.fire('pointerup',54,100);
  assert.deepEqual(d.preview,[1]);
  assert.deepEqual(d.changes,[1]);
  assert.deepEqual(d.forecast,[]);
  assert.equal(d.captured.size,0);
  const reduced = createDial(1997,true);
  flick(reduced);
  reduced.advance(1500);
  assert.deepEqual(reduced.forecast,[]);
  assert.deepEqual(reduced.changes,[2000]);
});

test('touching a spinning dial stops at the visible year; cancellation cannot submit its old destination', () => {
  const d = createDial();
  flick(d);
  d.advance(100);
  const stopped = d.preview.at(-1);
  d.fire('pointerdown',100,0);
  d.fire('pointerup',100,75);
  d.advance(1000);
  assert.deepEqual(d.changes,[stopped]);
  assert.notEqual(stopped,d.forecast[0]);
  d.dial.setYear(stopped);
  d.fire('pointerdown',140,0);
  d.fire('pointermove',95,20);
  d.fire('pointercancel',95,5);
  d.fire('lostpointercapture',95,0);
  assert.equal(d.preview.at(-1),null);
  assert.deepEqual(d.changes,[stopped]);
  flick(d);
  d.advance(90);
  const previewCount = d.preview.length;
  d.dial.cancel();
  d.dial.setYear(10);
  d.advance(1500);
  assert.equal(d.preview.length,previewCount);
  assert.deepEqual(d.changes,[stopped]);
});

test('holding to inspect a year and slowly dragging with a mouse update the map without releasing the pointer', () => {
  const touch = createDial();
  touch.fire('pointerdown',100,0);
  touch.fire('pointermove',74,200);
  assert.deepEqual(touch.changes,[]);
  touch.advance(230);
  assert.deepEqual(touch.changes,[251]);
  touch.dial.setYear(251);
  assert.ok(touch.captured.has(1));
  touch.fire('pointermove',48,200);
  touch.advance(230);
  touch.fire('pointerup',48,0);
  assert.deepEqual(touch.changes,[251,252]);

  const mouse = createDial();
  mouse.fire('pointerdown',100,0,'mouse');
  mouse.fire('pointermove',74,150,'mouse');
  assert.deepEqual(mouse.changes,[251]);
  mouse.dial.setYear(251);
  mouse.fire('pointermove',48,150,'mouse');
  assert.deepEqual(mouse.changes,[251,252]);
  mouse.fire('pointerup',48,0,'mouse');
  assert.deepEqual(mouse.changes,[251,252]);
});

test('returning to a held year requests it again if its first load was superseded', () => {
  for (const end of ['pointerup','lostpointercapture','pointercancel']) {
    const d = createDial();
    d.fire('pointerdown',100,0);
    d.fire('pointermove',74,160);
    d.advance(230);
    assert.deepEqual(d.changes,[251]); // The load has started but has not applied a year.
    d.fire('pointermove',48,150);
    d.fire('pointermove',74,150);
    assert.deepEqual(d.preview,[251,252,251]);
    assert.deepEqual(d.changes,[251]);
    d.fire(end,74,100);
    d.fire('lostpointercapture',74,0); // The browser may notify again after release.
    d.advance(1000);
    assert.equal(d.captured.size,0);
    assert.deepEqual(d.forecast,[]);
    if (end === 'pointercancel') {
      assert.deepEqual(d.changes,[251]);
      assert.equal(d.preview.at(-1),null);
    } else {
      assert.deepEqual(d.changes,[251,251]);
    }
  }
});
