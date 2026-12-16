const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {compileFunction} = require('node:vm');

function panelUI() {
  let focus;
  function element() {
    const classes=new Set();
    return {
      children:[], style:{setProperty(){}},
      classList:{contains:name=>classes.has(name),toggle:(name,on)=>on?classes.add(name):classes.delete(name)},
      setAttribute(name,value){this[name]=value;},
      append(...items){this.children.push(...items);},
      replaceChildren(){this.children=[];},
      querySelector(){return this.children[0];},
      focus(){focus=this;},
    };
  }
  const ids=Object.fromEntries(['earth','regionPanel','channelContent','regionDetails','regionHeading',
    'regionCount','regionBack','regionsOpen','regionClose'].map(id=>[id,element()]));
  const document={
    getElementById(id){assert.ok(ids[id],id);return ids[id];},
    createElement:element,createElementNS:element
  };
  const channels={enabled:false,count:null,selected:null,clearSelection(){this.selected=null;}};
  const window={polityInfoAt:()=>({capital:'罗马'})};
  const source=readFileSync(require.resolve('../dist/globe/region-panel.js'),'utf8');
  compileFunction(source,['window','document','ResizeObserver'])(window,document,class { observe(){} });
  const panel=window.createRegionPanel({channelState:()=>channels,highlight(){}});
  // Default rendering cannot depend on enumerating regions or decoding their outlines.
  panel.setFrame({year:250,get regions(){assert.fail('unexpected access to territory list');}});
  return {panel,channels,ids,get focus(){return focus;}};
}

test('channel settings control the annual panel and keep a closed mobile sheet closed',()=>{
  const {panel,channels,ids}=panelUI();
  assert.ok(ids.regionPanel.hidden && ids.regionsOpen.hidden);
  channels.enabled=true;
  panel.refresh({reset:true});
  assert.ok(!ids.regionPanel.hidden && !ids.regionsOpen.hidden);
  assert.equal(ids.regionHeading.textContent,'本年项目');
  assert.equal(ids.regionCount.hidden,true);
  assert.equal(ids.regionsOpen['aria-expanded'],'false');
  channels.count=0;
  panel.refresh();
  assert.equal(ids.regionCount.textContent,'0 项');
  ids.regionsOpen.onclick();
  channels.count=3;
  panel.refresh({reset:true});
  assert.equal(ids.regionCount.textContent,'3 项');
  assert.equal(ids.regionsOpen['aria-expanded'],'true');
  channels.selected={id:'selected'};
  panel.showEvents();
  assert.equal(ids.regionCount.hidden,true);
  assert.equal(ids.regionBack.hidden,true);
  channels.enabled=false;
  channels.selected=null;
  panel.refresh({reset:true});
  assert.ok(ids.regionPanel.hidden && ids.regionsOpen.hidden);
  assert.equal(ids.regionsOpen['aria-expanded'],'false');
});

test('individual map details return to the active annual list or to the map',()=>{
  const ui=panelUI(), {panel,channels,ids}=ui;
  const region={name:'罗马帝国',world:true,geometry:{type:'Polygon',coordinates:[[[0,0],[0,1],[1,1],[0,0]]]}};
  panel.select(region);
  assert.equal(ids.regionHeading.textContent,'政权资料');
  assert.ok(!ids.regionDetails.hidden && !ids.regionBack.hidden && !ids.regionPanel.hidden);
  assert.equal(ids.regionsOpen.hidden,true);
  ids.regionBack.onclick();
  assert.equal(ui.focus,ids.earth);
  assert.equal(ids.regionPanel.hidden,true);
  panel.showEvents({title:'搜索中的纪事',detail:'记载',regions:[]});
  assert.ok(!ids.regionPanel.hidden && ids.regionPanel.classList.contains('openCompact'));
  assert.equal(ids.regionsOpen.hidden,true);
  ids.regionClose.onclick();
  assert.equal(ids.regionPanel.hidden,true);
  channels.enabled=true;
  channels.count=1;
  ids.channelContent.append({focus(){ids.channelContent.focus();}});
  panel.select(region);
  ids.regionBack.onclick();
  assert.equal(ui.focus,ids.channelContent);
  assert.equal(ids.regionHeading.textContent,'本年项目');
  assert.ok(ids.regionDetails.hidden && !ids.channelContent.hidden);
  panel.showEvents({title:'某条纪事',detail:'记载',regions:[]});
  assert.equal(ids.regionDetails.children.length,1);
  assert.equal(ids.regionHeading.textContent,'文明纪事');
  panel.refresh({reset:true});
  assert.equal(panel.selected,null);
  assert.equal(ids.regionDetails.children.length,0);
  assert.equal(ids.regionCount.textContent,'1 项');
});
