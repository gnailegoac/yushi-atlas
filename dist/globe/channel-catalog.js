(() => {
  'use strict';
  const chronicles = new Map(window.ATLAS_CIVILIZATION_EVENTS.all.map(event => [event.title,event]));
  const tracks = [], byId = new Map(), byYear = new Map(), byChronicle = new Map();
  const trackById = new Map();
  const events=[...(window.ATLAS_COLLECTIVE_EVENTS||[])];
  const people=window.ATLAS_PERSON_TRACKS.map(t=>({...t,nodes:[...t.nodes]}));
  // Only reclassify chronicles whose principal subject is the named person's
  // own work or action. A disaster or social change can mention a person too.
  const subjects=['胡夫','萨尔贡','汉谟拉比','周平王','居鲁士','子产','克利斯提尼','波你尼','孟子','赵武灵王','欧几里得','埃拉托色尼','秦始皇','耶稣','王景','许冲','安世高','托勒密','张角','张仲景','曹丕','刘徽','阿耶波多','贾思勰','陆法言','隋炀帝','文成公主','侯赛因','陆羽','花拉子米','唐武宗','朱温','石敬瑭','赵匡胤','伊本·海赛姆','伊本·西那','元昊','毕昇','完颜阿骨打','斐波那契','宋慈','黄道婆','帕乔利','魏良辅','德川家康','伽利略','纳皮尔','努尔哈赤','哈维','詹纳','莱特兄弟','弗莱明','加加林'];
  for(const event of chronicles.values()){
    const name=subjects.find(w=>event.title.startsWith(w)||event.title.startsWith('郑国执政'+w));
    if(!name)continue;
    const area=window.WORLD_NAVIGATION.areas[event.area];
    let track=people.find(t=>t.name===name||t.name.startsWith(name+'（'));
    if(!track){
      const scope=area.regional||event.scope==='华夏大事'?'huaxia':'world';
      track={id:'bio-'+name,name,scope,nodes:[]};people.push(track)
    }
    if(!track.nodes.some(n=>n.chronicleTitle===event.title)){
      track.nodes.push({id:'event-'+event.title,place:event.politySite?.place||event.regions.join('、')||area.name,chronicleTitle:event.title})
    }
  }
  const groups=[['war',window.ATLAS_WAR_TRACKS],['person',people],['event',events]];
  // Index definitions before resolving references: two biographies may share a work,
  // just as a campaign and the people present may share one historical occurrence.
  for (const [kind, entries] of groups) {
    // After indexing the war and biography sources, expose the remaining
    // chronicles in their own right, reusing the original dates and locations.
    if (kind === 'event') for (const event of chronicles.values()) {
      if (byChronicle.has(event)) continue;
      const id = 'event-'+event.title;
      const area = window.WORLD_NAVIGATION.areas[event.area];
      const place = event.politySite?.place || event.regions.join('、') || area.name;
      const scope = area.regional || event.scope==='华夏大事' ? 'huaxia' : 'world';
      entries.push({id,name:event.title,scope,nodes:[{id,place,chronicleTitle:event.title}]});
    }
    for (const entry of entries) {
      if (entry.scope !== 'huaxia' && entry.scope !== 'world') throw Error('缺少频道分区：'+entry.id);
      const track = {id:entry.id,name:entry.name,scope:entry.scope,kind,nodes:[]};
      tracks.push(track);
      trackById.set(track.id,track);
      for (const raw of entry.nodes) {
        if (raw.ref) continue;
        const chronicle = chronicles.get(raw.chronicleTitle);
        if (raw.chronicleTitle && !chronicle) throw Error('未匹配的文明纪事：'+raw.chronicleTitle);
        let node = chronicle && byChronicle.get(chronicle);
        if (!node) {
          node = {...chronicle,...raw,chronicle,tracks:[]};
          if (chronicle) byChronicle.set(chronicle,node);
          if (!byYear.has(node.year)) byYear.set(node.year,[]);
          byYear.get(node.year).push(node);
        }
        if (byId.has(raw.id)) throw Error('重复的频道节点：'+raw.id);
        byId.set(raw.id,node);
      }
    }
  }
  for (const [, entries] of groups) {
    for (const entry of entries) {
      const track = trackById.get(entry.id);
      for (const raw of entry.nodes) {
        const node = byId.get(raw.ref || raw.id);
        if (!node) throw Error('缺少频道节点：'+raw.ref);
        track.nodes.push(node);
        node.tracks.push(track);
      }
      track.nodes.sort((a,b) => a.year-b.year);
    }
  }
  // Approximate locations are not historical occurrences. A year containing a
  // real occurrence never gets a second, inferred marker for that biography.
  const sequences=tracks.filter(t=>t.nodes.length>1);
  const movements={
    galileo:[
      [1564,1573,'比萨',10.4,43.72],[1574,1580,'佛罗伦萨一带',11.26,43.77],
      [1581,1584,'比萨',10.4,43.72],[1585,1588,'佛罗伦萨一带',11.26,43.77],
      [1589,1591,'比萨',10.4,43.72],[1592,1609,'帕多瓦',11.877,45.407],
      [1611,1615,'佛罗伦萨一带',11.26,43.77],[1616,1616,'罗马',12.48,41.90],
      [1617,1632,'佛罗伦萨一带',11.26,43.77],[1634,1642,'阿切特里',11.25,43.73]
    ],
    'zhang-qian':[
      [-137,-130,'匈奴控制区',100.8,40.8,'centralasia'],[-128,-128,'大夏一带',66.9,36.76,'centralasia'],
      [-127,-127,'南山北麓一带',88.16,39.02,'centralasia'],[-125,-120,'汉朝 · 长安一带',108.86,34.35,'china'],
      [-118,-116,'乌孙 · 伊犁河流域',81.3,43.9,'centralasia']
    ]
  };
  function positionsAt(year){
    const positions=[];
    if(!Number.isInteger(year)||year===0)return positions;
    for(const track of sequences){
      if(track.nodes.some(n=>n.year===year))continue;
      const known=(movements[track.id]||window.ATLAS_CAMPAIGN_CONTEXT?.[track.id])?.find(([from,to])=>year>=from&&year<=to);
      const next=track.nodes.findIndex(n=>n.year>year);
      if(!known&&next<=0)continue;
      const base=track.nodes[next===0?0:next<0?track.nodes.length-1:next-1];
      const place=known?.[2]||base.place;
      const point={id:'position-'+track.id+'-'+year,tracks:[track],year,estimated:true,
        title:track.name+' · '+place,place,area:known?known[5]||'europe':base.area,
        location:known?known.slice(3,5):base.location,source:base.source,sourceUrl:base.sourceUrl,
        nextIndex:next<0?track.nodes.length:next,
        detail:known?'根据生平阶段标示大致活动区域，不代表当年的确切行踪。':
          '本年没有单独的行程记载，暂沿用上一个收录地点「'+base.place+'」。实际行踪可能不同。'};
      if(track.kind==='war'){
        point.phase='战事间期';
        point.detail='地图沿用上一节点的战区，表示战争的历史跨度，不代表该年此处发生战斗。';
        if(known){
          point.phase='阶段概况';point.detail=known[6];point.source=known[7];point.sourceUrl=known[8]
        }
      }
      if(track.kind==='event')point.detail='该事件跨越多个年份。位置取自上一条记录。';
      if(track.kind!=='person'){
        const fmt=n=>(n.year<0?'前':'')+Math.abs(n.year)+'年，'+n.title;
        if(next>0)point.detail+=' 上一节点为'+fmt(track.nodes[next-1])+'。';
        if(next>=0)point.detail+=' 下一节点为'+fmt(track.nodes[next])+'。'
      }
      if(track.id==='galileo'){
        point.source='莱斯大学 · 伽利略生平年表';point.sourceUrl='https://galileo.library.rice.edu/chron/galileo.html';
        if(year>=1592&&year<1610)point.detail='伽利略于 1592 年到帕多瓦任教，1610 年离开。这里标出他的主要工作地点，并非逐日行踪。';
      }
      if(track.id==='zhang-qian'){
        point.source='中国科学院 · 张骞两使西域';point.sourceUrl='https://igsnrr.cas.cn/cbkx/kpyd/dlxj/202009/t20200910_5692662.html';
      }
      positions.push(point);
    }
    return positions;
  }
  window.ATLAS_CHANNELS = {tracks,byId,byYear,byChronicle,trackById,positionsAt};
})();
