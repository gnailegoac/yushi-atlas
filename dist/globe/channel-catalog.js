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
  // Match the label to the chronicle's actual pin. A publishing city
  // describes the location of the work and need not be its author's home.
  const pinLabels={
    胡夫:'吉萨',萨尔贡:'美索不达米亚中部',汉谟拉比:'巴比伦',周平王:'洛邑',居鲁士:'巴比伦',
    子产:'新郑',克利斯提尼:'雅典',波你尼:'犍陀罗一带',孟子:'大梁',赵武灵王:'邯郸',
    欧几里得:'亚历山大港',埃拉托色尼:'亚历山大港',耶稣:'耶路撒冷',王景:'荥阳一带',
    许冲:'洛阳',安世高:'洛阳',托勒密:'亚历山大港',张角:'巨鹿一带',张仲景:'南阳一带',
    曹丕:'邺城一带',刘徽:'齐地一带',阿耶波多:'华氏城一带',贾思勰:'青州一带',陆法言:'大兴城',
    隋炀帝:'大兴城',文成公主:'逻些（今拉萨）',侯赛因:'卡尔巴拉',陆羽:'湖州',花拉子米:'巴格达',
    唐武宗:'长安',朱温:'开封',石敬瑭:'太原',赵匡胤:'开封',伊本·海赛姆:'开罗',元昊:'兴庆府',
    毕昇:'北宋中原地区',完颜阿骨打:'会宁府一带',斐波那契:'比萨',宋慈:'湖南一带',黄道婆:'松江乌泥泾',
    帕乔利:'威尼斯 · 出版地',魏良辅:'昆山一带',纳皮尔:'爱丁堡',努尔哈赤:'赫图阿拉',
    哈维:'法兰克福 · 出版地',詹纳:'伯克利（英格兰）',莱特兄弟:'基蒂霍克附近',弗莱明:'伦敦',加加林:'拜科努尔发射场'
  };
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
      track.nodes.push({id:'event-'+event.title,place:event.politySite?.place||pinLabels[name]||event.regions.join('、')||area.name,chronicleTitle:event.title})
    }
  }
  // A previously isolated chronicle can now have independently dated life
  // events. Add only located, dated records to the occurrence index. The
  // person calendar handles intervening years, including periods of uncertain location.
  for(const person of people){
    if(!person.id.startsWith('bio-'))continue;
    const original=chronicles.get(person.nodes[0].chronicleTitle);
    const notes=window.ATLAS_PERSON_YEARS?.[person.id]||{};
    for(const [year,note] of Object.entries(notes)){
      if(note.period||!note.location||+year===original.year)continue;
      const area=window.WORLD_NAVIGATION.nearArea(original.area,...note.location)?original.area:'world';
      person.nodes.push({id:'year-'+person.id+'-'+year,year:+year,place:note.place,location:note.location,
        title:person.name+' · '+note.place,detail:note.text,annualNote:true,area,
        approximate:!!note.approximate,source:person.name+'年表',sourceUrl:note.sourceUrl});
    }
  }
  // Insert additions before a named stop when an existing event later in
  // the same year is shared with another route. Keep the shared node intact.
  for(const [id,{source,sourceUrl,stops}] of Object.entries(window.ATLAS_LIFE_STOPS||{})){
    const track=people.find(t=>t.id===id);
    if(!track)throw Error('未找到人物 '+id);
    let previous,ordinal;
    for(const [year,place,x,y,title,detail,approximate=false,before,area] of stops){
      ordinal=previous===year?ordinal+1:1;
      previous=year;
      const offset=before?track.nodes.findIndex(n=>(n.ref||n.id)===before):track.nodes.length;
      if(offset<0)throw Error(id+' 未找到同年节点 '+before);
      const region=area||(track.scope==='huaxia'?'china':'world');
      track.nodes.splice(offset,0,{id:id+'-life-'+year+'-'+ordinal,year,place,location:[x,y],
        area:window.WORLD_NAVIGATION.nearArea(region,x,y)?region:'world',
        title,detail,source,sourceUrl,approximate,life:true});
    }
  }
  const eventTitles=new Set(events.flatMap(t=>t.nodes.map(n=>n.chronicleTitle).filter(Boolean)));
  const groups=[['war',window.ATLAS_WAR_TRACKS],['person',people],['event',events]];
  // Index definitions before resolving references: two biographies may share a work,
  // just as a campaign and the people present may share one historical occurrence.
  for (const [kind, entries] of groups) {
    // After indexing the war and biography sources, expose the remaining
    // chronicles in their own right, reusing the original dates and locations.
    if (kind === 'event') for (const event of chronicles.values()) {
      if (byChronicle.has(event)||eventTitles.has(event.title)) continue;
      const id = 'event-'+event.title;
      const area = window.WORLD_NAVIGATION.areas[event.area];
      const place = event.politySite?.place || event.regions.join('、') || area.name;
      const scope = area.regional || event.scope==='华夏大事' ? 'huaxia' : 'world';
      entries.push({id,name:event.title,scope,nodes:[{id,place,chronicleTitle:event.title}]});
    }
    for (const entry of entries) {
      if (entry.scope !== 'huaxia' && entry.scope !== 'world') throw Error('缺少频道分区：'+entry.id);
      const track = {id:entry.id,name:entry.name,scope:entry.scope,kind,nodes:[]};
      if(entry.disaster)track.disaster=entry.disaster;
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
  // A shared stop can be defined by a campaign before its earlier stops
  // are defined by a biography. Keep every route's order within the year.
  const predecessors=new Map();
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
      track.nodes.forEach((node,i)=>{
        const prev=track.nodes[i-1];
        if(prev?.year!==node.year)return;
        if(!predecessors.has(node))predecessors.set(node,new Set());
        predecessors.get(node).add(prev);
      });
    }
  }
  for(const [year,nodes] of byYear){
    if(!nodes.some(n=>predecessors.has(n)))continue;
    const ordered=new Set();
    function add(node){
      if(ordered.has(node))return;
      const earlier=predecessors.get(node);
      predecessors.delete(node);
      earlier?.forEach(add);
      ordered.add(node);
    }
    nodes.forEach(add);
    byYear.set(year,[...ordered]);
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
  // The directory and the markers use the same chronology.
  // Build biographies lazily and keep the underlying historical nodes intact.
  const calendars=new Map();
  const stamp=y=>(y<0?'前 ':'')+Math.abs(y)+' 年';
  function personCalendar(track){
    if(calendars.has(track))return calendars.get(track);
    const notes=window.ATLAS_PERSON_YEARS?.[track.id]||{};
    const anchors=window.ATLAS_JOURNEYS?.[track.id]?.steps||track.nodes.map(n=>({
      year:n.year,date:(n.approximate?'约 ':'')+stamp(n.year),approximate:!!n.approximate,
      title:n.title,place:n.place,point:n.location,area:n.area,story:n.detail,node:n.id
    }));
    const steps=[],byYear=new Map();
    let cursor=0;
    const areaFor=(point,region)=>region&&window.WORLD_NAVIGATION.nearArea(region,...point)?region:'world';
    for(let y=anchors[0].year;y<=anchors.at(-1).year;y++){
      if(!y)continue;
      byYear.set(y,steps.length);
      if(anchors[cursor].year===y){
        while(anchors[cursor]?.year===y){
          const s=anchors[cursor++];
          const area=s.area||byId.get(s.node)?.area||steps.at(-1)?.area;
          steps.push({...s,area:areaFor(s.point,area)});
        }
        continue;
      }
      const prev=steps.at(-1),before=anchors[cursor-1],after=anchors[cursor];
      const note=notes[y],known=movements[track.id]?.find(([a,b])=>a<=y&&y<=b);
      const point=note?.location||known?.slice(3,5)||prev.point;
      const place=note?.place||known?.[2]||prev.place;
      const period=note?.period;
      const approximate=!!note?.approximate;
      const inherited=!note?.location&&!known;
      let title,story;
      if(note?.text){
        title=period?stamp(period[0])+'至'+stamp(period[1])+' · 阶段概况':track.name+' · '+place;
        story=note.text;
      }else{
        title=stamp(before.year)+'至'+stamp(after.year)+' · 阶段概况';
        story=before.date+'，'+before.title+'。'+after.date+'，'+after.title+'。本年未收录单独记事。';
      }
      steps.push({year:y,date:(approximate?'约 ':'')+stamp(y),approximate,title,story,point,place,
        area:areaFor(point,known?.[5]||prev.area),interim:true,
        positionNote:inherited?'沿用前一地点':period||approximate||!note?'约略位置':'',
        phase:!!period||!note,node:'position-'+track.id+'-'+y});
    }
    const calendar={steps,byYear};
    calendars.set(track,calendar);
    return calendar;
  }
  function positionsAt(year){
    const positions=[];
    if(!Number.isInteger(year)||year===0)return positions;
    for(const track of sequences){
      if(track.nodes.some(n=>n.year===year))continue;
      const next=track.nodes.findIndex(n=>n.year>year);
      const id='position-'+track.id+'-'+year;
      if(track.kind==='person'){
        if(next<=0)continue;
        const calendar=personCalendar(track);
        const s=calendar.steps[calendar.byYear.get(year)];
        positions.push({id,tracks:[track],year,estimated:true,approximate:s.approximate,
          title:track.name+' · '+s.place,place:s.place,area:s.area,location:s.point,nextIndex:next,
          positionNote:s.positionNote??'约略位置',detail:(s.phase?s.title+'。':'')+s.story});
        continue;
      }
      const known=window.ATLAS_CAMPAIGN_CONTEXT?.[track.id]?.find(([from,to])=>year>=from&&year<=to);
      if(!known&&next<=0)continue;
      const base=track.nodes[next===0?0:next<0?track.nodes.length-1:next-1];
      const place=known?.[2]||base.place;
      const point={id,tracks:[track],year,estimated:true,title:track.name+' · '+place,
        place,area:known?known[5]:base.area,location:known?known.slice(3,5):base.location,
        nextIndex:next<0?track.nodes.length:next};
      if(track.kind==='war'){
        point.phase=known?'阶段概况':'战事间期';
        point.detail=known?known[6]:'地图沿用上一节点的战区，表示战争的历史跨度，不代表该年此处发生战斗。';
      }else point.detail='该事件跨越多个年份。位置取自上一条记录。';
      const fmt=n=>(n.year<0?'前':'')+Math.abs(n.year)+'年，'+n.title;
      if(next>0)point.detail+=' 上一节点为'+fmt(track.nodes[next-1])+'。';
      if(next>=0)point.detail+=' 下一节点为'+fmt(track.nodes[next])+'。';
      positions.push(point);
    }
    return positions;
  }
  // Narrative entries without their own pin share the nearest dated entry
  // in the same year. Only years with no recorded visit have an estimate.
  function calendarNode(track,step){
    const linked=byId.get(step.node);
    if(linked)return linked;
    const authored=window.ATLAS_JOURNEYS?.[track.id]?.steps;
    if(authored&&!step.interim){
      const rows=authored.includes(step)?authored:personCalendar(track).steps;
      const at=rows.indexOf(step);
      for(let offset=1;offset<rows.length;offset++){
        const before=rows[at-offset],after=rows[at+offset];
        if(before?.year!==step.year&&after?.year!==step.year)break;
        if(before?.year===step.year&&before.node)return byId.get(before.node);
        if(after?.year===step.year&&after.node)return byId.get(after.node);
      }
    }
    return positionsAt(step.year).find(n=>n.tracks.includes(track));
  }
  window.ATLAS_CHANNELS = {tracks,byId,byYear,byChronicle,trackById,positionsAt,personCalendar,calendarNode};
})();
