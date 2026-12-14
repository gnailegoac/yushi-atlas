const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {runInNewContext} = require('node:vm');
const test = require('node:test');

const window = {};
runInNewContext(readFileSync(path.join(__dirname,'../dist/globe/modern-boundaries.js'),'utf8'),{window,atob});
const atYear = window.modernRegionsAt;

function insideRing(x,y,coords) {
  let inside = false;
  for (let i=0,j=coords.length-1;i<coords.length;j=i++) {
    const [a,b] = coords[i], [c,d] = coords[j];
    if ((b>y)!==(d>y) && x < (c-a)*(y-b)/(d-b)+a) inside = !inside;
  }
  return inside;
}

function politiesAt(year,x,y) {
  const selected = atYear(year).filter(({geometry})=>{
    const polygons = geometry.type==='Polygon' ? [geometry.coordinates] : geometry.coordinates;
    return polygons.some(rings=>insideRing(x,y,rings[0]) && !rings.slice(1).some(hole=>insideRing(x,y,hole)));
  });
  return Array.from(selected,region=>region.originalName);
}

test('each modern year has individually named, sourced, selectable political regions',()=>{
  for (const boundary of [1644,2001,0]) assert.equal(atYear(boundary).length,0);
  for (let year=1645;year<=2000;year++) {
    const frame = atYear(year);
    assert.ok(frame.length>=70, year);
    assert.equal(new Set(frame.map(r=>r.id)).size,frame.length,year);
    for (const r of frame) {
      assert.ok(/\p{Script=Han}/u.test(r.name),r.originalName);
      assert.ok(r.from<=year && year<=r.to && r.license && /^https:\/\//.test(r.sourceUrl),r.name);
    }
  }
});

test('year-end boundaries change ownership at the documented cities and islands',()=>{
  const cases = [
    [-72.69,19.45,[[1804,'Empire of Haiti']]],
    [-77.44,37.54,[[1864,'Confederate States of America'],[1865,'United States of America']]],
    [12.48,41.90,[[1869,'Papal States'],[1870,'Kingdom of Italy']]],
    [116.4,39.9,[[1916,'Beiyang Government'],[1924,'Beiyang Government'],[1928,'Republic of China'],[1936,'Republic of China'],[1937,'Japanese occupation zone in China'],[1949,"People's Republic of China"]]],
    [118.78,32.05,[[1645,'Qing Dynasty'],[1650,'Qing Dynasty'],[1937,'Japanese occupation zone in China'],[1938,'Japanese occupation zone in China']]],
    [119.30,26.08,[[1645,'Southern Ming'],[1646,'Qing Dynasty'],[1650,'Qing Dynasty']]],
    [120.16,30.26,[[1645,'Qing Dynasty']]],
    [120.58,30.00,[[1645,'Southern Ming']]],
    [121.46,31.22,[[1937,'Japanese occupation zone in China'],[1938,'Japanese occupation zone in China']]],
    [117.18,34.27,[[1937,'Republic of China'],[1938,'Japanese occupation zone in China']]],
    [114.28,30.56,[[1937,'Republic of China'],[1938,'Japanese occupation zone in China']]],
    [113.25,23.13,[[1937,'Republic of China'],[1938,'Japanese occupation zone in China']]],
    [120.37,36.07,[[1914,'Empire of Japan'],[1936,'Republic of China'],[1937,'Republic of China'],[1938,'Japanese occupation zone in China']]],
    [121.52,25.06,[[1944,'Empire of Japan'],[1945,'Republic of China'],[1949,'Republic of China']]],
    [109.8,19.1,[[1949,'Republic of China'],[1950,"People's Republic of China"]]],
    [114.17,22.32,[[1996,'British Colonial Empire'],[1997,"People's Republic of China"]]],
    [113.55,22.19,[[1998,'Portugal'],[1999,"People's Republic of China"]]],
    [13.41,52.52,[[1989,'Occupied Berlin'],[1990,'Federated Republic of Germany']]],
    [7.097,50.73,[[1948,'Allied-occupied Germany'],[1949,'Federal Republic of Germany']]],
    [21.01,52.23,[[1939,'Nazi Germany'],[1945,'Republic of Poland']]],
    [2.35,48.86,[[1944,'French Fourth Republic']]],
    [126.98,37.56,[[1946,'US military government in Korea'],[1948,'Republic of Korea']]],
    [125.75,39.03,[[1946,'Soviet administration in northern Korea'],[1948,"Democratic People's Republic of Korea"]]],
    [14.43,50.08,[[1970,'Czechoslovakia'],[1992,'Czechoslovakia'],[1993,'Czech Republic']]],
    [30.52,50.45,[[1990,'Union of Soviet Socialist Republics'],[1991,'Ukraine']]],
    [37.62,55.75,[[1990,'Union of Soviet Socialist Republics'],[1991,'Russian Federation']]],
    [6.147,46.201,[[1864,'Swiss Confederation'],[2000,'Swiss Confederation']]],
    [-0.2,5.6,[[1956,'British Gold Coast'],[1957,'Ghana']]],
    [3.38,6.45,[[1960,'Federal Republic of Nigeria']]],
    [-17.446,14.69,[[1960,'Republic of Senegal']]],
    [18.558,4.367,[[1960,'Central African Republic']]],
    [15.283,-4.267,[[1960,'Republic of the Congo']]],
    [15.31,-4.325,[[1960,'Democratic Republic of the Congo']]],
    [12.4534,41.9032,[[1929,'Vatican City'],[2000,'Vatican City']]],
    [125.58,-8.56,[[1998,'Republic of Indonesia'],[1999,'United Nations Transitional Administration in East Timor']]],
  ];
  for (const [x,y,years] of cases) for (const [year,name] of years) {
    assert.deepEqual(politiesAt(year,x,y),[name],`${year} at ${x},${y}`);
  }
});

test('overseas polygons do not displace map anchors when the mainland is present',()=>{
  for(const [key,from,to,x,y] of [
    ['Denmark',1814,1917,9.395,56.285],['Denmark',1946,2000,9.395,56.285],
    ['Kingdom of Portugal',1885,1910,-8.285,39.58],['New Netherland',1645,1647,-74.02,40.71]
  ])for(let date=from;date<=to;date++){
    const r=atYear(date).find(r=>r.originalName===key);
    assert.deepEqual([...r.label],[x,y],key+' '+date);
    assert.ok(politiesAt(date,...r.label).includes(key),key+' '+date);
  }
  assert.ok(atYear(1940).find(r=>r.originalName==='Denmark').label[0]<0);
});
