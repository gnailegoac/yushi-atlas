const test = require('node:test');
const assert = require('node:assert/strict');

global.window = {};
require('../dist/assets/geo/globe/hydro.js');
require('../dist/globe/world-physical.js');
const vectorElevation = window.globeElevation;

test('physical layers cover major river systems, ranges and natural lakes on multiple continents', () => {
  assert.equal(vectorElevation, undefined, 'vector overlays load without the elevation grids');
  const rivers = new Set(window.GLOBE_RIVERS.features.map(f => f.properties.name));
  const labels = new Map(window.GLOBE_TERRAIN.map(f => [f.name, f]));
  for (const name of ['尼罗河','亚马孙河','密西西比河','多瑙河','墨累河','恒河','长江']) {
    assert.ok(rivers.has(name), name);
    assert.equal(labels.get(name)?.kind, '河流', name);
  }
  assert.equal(labels.get('安第斯山脉').kind, '山脉');
  assert.equal(labels.get('大分水岭').kind, '山脉');
  assert.equal(labels.get('撒哈拉沙漠').kind, '沙漠');
  assert.equal(labels.get('亚马孙盆地').kind, '盆地');
  assert.equal(labels.get('青藏高原').kind, '高原');
  const lakes = window.GLOBE_LAKES.features.map(f => f.properties.name);
  for (const name of ['贝加尔湖','维多利亚湖','青海湖']) {
    assert.equal(lakes.filter(value => value === name).length, 1, name);
  }
});

test('all physical labels and selectable waterways display Chinese names', () => {
  const labels = window.GLOBE_TERRAIN;
  const selectable = [...window.GLOBE_RIVERS.features, ...window.GLOBE_LAKES.features];
  for (const {name} of [...labels, ...selectable.map(f => f.properties)]) {
    assert.match(name, /\p{Script=Han}/u);
    assert.match(name, /^[\p{Script=Han}·（）— ]+$/u);
  }
  for(const [original,chinese] of [
    ['Nederrijn','下莱茵河'],['IJssel','艾瑟尔河'],['Waal','瓦尔河'],['Severnaya Dvina','北德维纳河'],
    ['Bratul Sulina','苏利纳汊河'],['Borcea','博尔恰汊河'],['Hailar','海拉尔河'],
    ['Nmai','恩梅开江'],['Paranaíba','巴拉那伊巴河'],['La Grande','拉格朗德河'],['Dumaresq','杜马雷斯克河'],
  ]){
    const label=labels.find(p=>p.aliases?.includes(original));
    const river=window.GLOBE_RIVERS.features.find(f=>f.properties.aliases?.includes(original));
    assert.equal(label?.name,chinese,original);
    assert.equal(river?.properties.name,chinese,original);
  }
  assert.ok(window.GLOBE_TERRAIN.some(p=>p.name==='瓦尔河'&&p.aliases?.includes('Vaal')&&p.lat<0));
  const grandes = labels.filter(p => p.name === '格兰德河');
  assert.ok(grandes.some(p => p.aliases.includes('Grande') && p.lat < 0));
  assert.ok(grandes.some(p => p.aliases.includes('Rio Grande') && p.lat > 0));
  for (const name of ['婆罗科努山','阿尔戈斯冰穹','查理冰穹']) {
    assert.ok(labels.some(p => p.name === name), name);
  }
});
