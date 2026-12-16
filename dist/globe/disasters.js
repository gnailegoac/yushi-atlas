// The existing four journeys keep their original node IDs and bookmarks.
(() => {
  'use strict';
  const events=window.ATLAS_COLLECTIVE_EVENTS;
  const existing={
    'zhengzhou-yellow-river-breach':['洪水','黄河决堤','郑州水灾'],
    'tambora-eruption':['火山','无夏之年','坦博拉火山爆发','Tambora'],
    'tangshan-earthquake':['地震','唐山地震','唐山大地震'],
    'pacific-tsunami-1960':['海啸','智利大地震','智利地震','瓦尔迪维亚地震']
  };
  for(const [id,[type,...aliases]] of Object.entries(existing)){
    events.find(t=>t.id===id).disaster={type,aliases};
  }
  const areas=['northamerica','southamerica','europe','africa','westasia','southasia','eastasia','oceania','centralasia'];
  // [year, place, longitude, latitude, title, detail, reference index, approximate location]
  // Approximate locations must not make a documented calendar year approximate.
  window.ATLAS_ADD_DISASTERS=entries=>{
    for(const {id,name,scope,type,aliases=[],refs,stops} of entries){
      const order=scope==='huaxia'?['china',...areas]:areas;
      const perYear=new Map();
      const nodes=stops.map(([year,place,x,y,title,detail,ref=0,approximateLocation=false])=>{
        const [source,sourceUrl]=refs[ref];
        const area=order.find(key=>window.WORLD_NAVIGATION.nearArea(key,x,y))||'world';
        const seq=(perYear.get(year)||0)+1;
        perYear.set(year,seq);
        if(approximateLocation&&!/一带|附近|近海|地区|流域|沿岸|河段|河谷|南部|北部|东部|西部|牧区|平原|海峡|市区|西岸|东岸/.test(place))place+='一带';
        return {id:id+'-visit-'+year+'-'+seq,year,place,location:[x,y],area,title,detail,
          source,sourceUrl,approximateLocation};
      });
      events.push({id,name,scope,disaster:{type,aliases},nodes});
    }
  };
})();
