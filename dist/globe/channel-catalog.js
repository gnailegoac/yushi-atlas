(() => {
  'use strict';
  const chronicles = new Map(window.ATLAS_CIVILIZATION_EVENTS.all.map(event => [event.title,event]));
  const tracks = [], byId = new Map(), byYear = new Map(), byChronicle = new Map();
  const trackById = new Map();
  const events = [{
    id:'zhang-qian-mission', name:'张骞两使西域', scope:'huaxia',
    nodes:[{ref:'zhang-qian-departure'},{ref:'zhang-qian-yuezhi'},{ref:'zhang-qian-report'},
      {ref:'zhang-qian-wusun-expedition'},{ref:'zhang-qian-wusun-return'}],
  }];
  const groups = [['war',window.ATLAS_WAR_TRACKS],['person',window.ATLAS_PERSON_TRACKS],['event',events]];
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
  window.ATLAS_CHANNELS = {tracks,byId,byYear,byChronicle,trackById};
})();
