(() => {
  'use strict';
  const names = {war:'战争',person:'人物',event:'事件'};
  const scopes = {huaxia:'华夏',world:'世界'};
  const date = y => y < 0 ? '前'+Math.abs(y)+'年' : y+'年';
  const nodeDate = node => (node.approximate ? '约' : '')+date(node.year);
  function el(tag,cls,text) {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (text) element.textContent = text;
    return element;
  }
  function action(text,cls,handler) {
    const element = el('button',cls,text);
    element.type = 'button';
    element.onclick = handler;
    return element;
  }
  window.createAtlasChannels = ({params,applyYear,focusLocation,showPanel,refreshPanel,setMarkers,updateLink,openExperience}) => {
    let catalog = window.ATLAS_CHANNELS;
    const enabled = new Set((params.get('channels') || '').split(',').filter(k => Object.hasOwn(names,k)));
    const content = document.getElementById('channelContent');
    const panel = document.getElementById('regionPanel');
    const modal = document.getElementById('channelDialog');
    const indexBody = document.getElementById('channelIndexBody');
    const films = document.getElementById('channelFilms');
    const toggles = document.querySelectorAll('.channelBar [data-channel]');
    const tabs = document.querySelectorAll('#channelIndexTabs [data-index-kind]');
    const scopeButtons = document.querySelectorAll('#channelIndexScopes [data-index-scope]');
    let year, selected, route, request = 0, indexKind = 'war', indexScope = 'huaxia';
    let loading, loadFailed = false, indexFollowsLink = false;
    let linkedNode = enabled.size ? params.get('node') : null;
    let linkedTrack=params.get('track');
    if(linkedTrack==='zhang-qian-mission'||linkedNode?.startsWith('zhang-qian-')&&enabled.has('event')){
      linkedTrack='zhang-qian';enabled.delete('event');enabled.add('person')
    }else if(linkedNode?.startsWith('event-')&&enabled.has('event')&&catalog?.byId.get(linkedNode)?.tracks[0].kind==='person'){
      enabled.add('person')
    }

    // An occurrence can belong to several biographies and a war. Only the
    // selected track owns its films. The standalone map omits the manifest.
    const byTrack = new Map();
    if (films) for (const film of JSON.parse(films.textContent)) {
      for (const id of film.tracks) byTrack.set(id,film);
    }
    function appendFilm(parent,track,detail=false) {
      const film = byTrack.get(track.id);
      if (!film){
        if((films||window.createAtlasTrip) && track.nodes.length>1){
          const label=detail?'播放完整轨迹':'看轨迹';
          const tour=action('','playEpisode',()=>{
            if(modal.open)modal.close();
            openExperience(null,films?.dataset.player,undefined,'tour',track.id)
          });
          tour.append(el('span','',label));tour.dataset.journey=track.id;
          tour.setAttribute('aria-label','播放'+track.name+'的完整轨迹');parent.append(tour)
        }
        return;
      }
      const nodeId = detail && !selected.estimated ? selected.id : undefined;
      const play = action('','playEpisode',()=>{
        if (modal.open) modal.close();
        openExperience(film.id,films.dataset.player,nodeId,detail && !selected.estimated ? 'node' : 'tour');
      });
      play.dataset.episode=film.id;
      play.title='查看《'+film.title+'》的行动轨迹和关键场景';
      const label=detail ? (selected.estimated?'播放完整轨迹':'查看此站') : '看轨迹';
      play.setAttribute('aria-label',label+' · '+film.title);
      play.append(el('span','',label));
      if (detail) play.append(el('strong','',film.title));
      parent.append(play);
      if(detail){
        const choices=el('div','channelActions');
        choices.append(action('选择场景','',()=>openExperience(film.id,films.dataset.player,undefined,'choose')));
        if(!selected.estimated)choices.append(action('播放完整轨迹','',()=>openExperience(film.id,films.dataset.player,undefined,'tour')));
        parent.append(choices);
      }
    }

    function cancelRestore() {
      if (!linkedNode) return;
      linkedNode = null;
      updateLink();
    }

    let estimates=[],estimatedYear;
    function estimatesFor(y){
      if(!catalog||!enabled.size)return [];
      if(estimatedYear!==y){
        estimates=catalog.positionsAt(y);
        estimatedYear=y;
      }
      return estimates.filter(node=>visibleTracks(node).length);
    }
    function lookup(id){
      return catalog?.byId.get(id)||estimatesFor(year).find(node=>node.id===id);
    }
    function restoreNode() {
      if (!linkedNode) return;
      const record=catalog.byId.get(linkedNode);
      if(linkedNode.startsWith('event-')&&record?.tracks[0].kind==='person')enabled.add('person');
      const node = lookup(linkedNode);
      linkedNode = null;
      if (node && node.year === year && visibleTracks(node).length) {
        openNode(node,chooseRoute(node,catalog.trackById.get(linkedTrack)));
      } else updateLink();
    }
    function loadCatalog() {
      if (catalog || loading) return;
      loadFailed = false;
      loading = window.ATLAS_ONLINE.loadChannels().then(()=>{
        catalog = window.ATLAS_CHANNELS;
      },()=>{loadFailed = true;}).finally(()=>{
        loading = null;
        draw();
        if (enabled.size) refreshPanel();
        if (modal.open) indexList(indexKind);
        if (catalog && linkedNode) restoreNode();
      });
    }
    function showLoadState(parent) {
      const status = el('p','channelEmpty',loadFailed ? '频道资料下载中断。' : '正在载入频道资料…');
      status.setAttribute('role','status');
      parent.append(status);
      if (loadFailed) parent.append(action('重新载入','channelBack',()=>{
        loadCatalog(); draw();
        if (modal.open) indexList(indexKind);
      }),action('刷新地图','channelBack',()=>location.reload()));
    }

    const visibleTracks = node => node.tracks.filter(track => enabled.has(track.kind));
    const yearNodes = y => (catalog?.byYear.get(y) || []).filter(node => visibleTracks(node).length).concat(estimatesFor(y));
    function nodeLabel(node) {
      const visible = visibleTracks(node);
      const people = visible.filter(track => track.kind === 'person');
      return (people.length ? people : visible).map(track => track.name).join('、');
    }
    function marker(node,labels) {
      const kinds = visibleTracks(node).map(track => track.kind);
      const name = nodeLabel(node);
      const label = labels.get(name)>1 ? name+' · '+node.place : name;
      return {id:node.id,location:node.location,label,estimated:node.estimated,featured:visibleTracks(node).some(t=>byTrack.has(t.id)),war:kinds.includes('war'),
        person:kinds.includes('person'),event:kinds.includes('event'),chronicle:node.chronicle,selected:node.id === selected?.id};
    }
    function chooseRoute(node,preferred) {
      const choices = visibleTracks(node);
      // Match the person-first wording of a label shared with another channel.
      return choices.includes(preferred) ? preferred : choices.find(t=>t.kind==='person') || choices[0];
    }
    function openNode(node,track) {
      const id = ++request;
      // Loading a remote year can be superseded by another node or a dial change.
      const go = ok => {
        if (!ok || request !== id || year !== node.year) return;
        if (track) enabled.add(track.kind);
        selected = node;
        route = chooseRoute(node,track);
        if (indexFollowsLink && modal.open && route) {
          indexList(route.kind,route.scope);
          indexBody.querySelector('[aria-current="true"]')?.scrollIntoView({block:'nearest'});
        }
        indexFollowsLink = false;
        focusLocation(node);
        draw();
        showPanel();
        content.querySelector('.channelTitle')?.focus({preventScroll:true});
        updateLink();
      };
      const result = applyYear(node.year,()=>request===id);
      if (typeof result === 'boolean') go(result);
      else result.then(go);
    }
    function nodeButton(node,track,index=false) {
      const row = action('','channelRow',() => {
        if (modal.open) modal.close();
        openNode(node,track);
      });
      row.dataset.node = node.id;
      if (index && node === selected && track === route) row.setAttribute('aria-current','true');
      const meta = index ? [nodeDate(node),node.place,track.kind==='war' && node.phase].filter(Boolean).join(' · ') :
        [nodeLabel(node),node.place].filter(value=>value!==node.title).join(' · ');
      row.append(el('span','channelRowMeta',meta),el('strong','',node.title));
      if (node.estimated) row.append(el('span','positionNote','约略位置'));
      if (node.chronicle) row.classList.add('hasChronicle');
      return row;
    }
    function drawAnnual(nodes) {
      const h = el('h3','channelSectionTitle','本年频道节点');
      content.append(h);
      if (nodes.length) {
        for (const node of nodes) content.append(nodeButton(node));
        return;
      }
      content.append(el('p','channelEmpty','本年尚无已收录的'+[...enabled].map(k=>names[k]).join('或')+'节点。'));
      const years = [...catalog.byYear.keys()].filter(y => catalog.byYear.get(y).some(n=>visibleTracks(n).length)).sort((a,b)=>a-b);
      const near = [years.filter(y => y < year).pop(),years.find(y => y > year)];
      const nav = el('div','channelNearby');
      for (const y of near) if (y !== undefined) {
        const node = yearNodes(y)[0];
        const button = action((y < year ? '‹ ' : '')+date(y)+(y > year ? ' ›' : ''),'',()=>openNode(node));
        button.setAttribute('aria-label','前往'+date(y)+'的频道节点');
        nav.append(button);
      }
      content.append(nav);
    }
    function drawDetail() {
      const node = selected;
      const back = action('‹ 本年节点','channelBack',()=>{
        clearSelection(); refreshPanel();
        content.querySelector('[data-node="'+node.id+'"]')?.focus({preventScroll:true});
      });
      content.append(back);
      const meta = el('div','channelMeta',[nodeDate(node),node.place,route.kind==='war' && node.phase].filter(Boolean).join(' · '));
      if (node.estimated) meta.append(el('span','positionNote','约略位置'));
      if (node.chronicle) meta.append(el('span','channelGold',node.chronicle.scope || '文明纪事'));
      const heading = el('h3','channelTitle',node.title);
      heading.tabIndex=-1;
      content.append(meta,heading);
      appendFilm(content,route,true);
      const single = route.nodes.length===1 && node.tracks.length===1;
      if (!single) drawRoute(node);
      content.append(el('p','channelDetail',node.detail));
      if (node.chronicle?.politySite) {
        const site = node.chronicle.politySite;
        content.append(el('p','channelNote',site.name+' · '+site.place));
      }
      const source = el('details','regionEvidence');
      source.append(el('summary','','资料依据'));
      const notes = el('div','sourceNotes');
      for (const record of [node,node.chronicle?.politySite].filter(Boolean)) {
        const a = el('a','',record.source);
        a.href=record.sourceUrl; a.target='_blank'; a.rel='noopener';
        notes.append(a);
      }
      source.append(notes); content.append(source);
    }
    function drawRoute(node) {
      const choices = visibleTracks(node);
      const links = el('div','channelRoutes');
      for (const track of choices) {
        const group = action(track.name,'channelRoute',()=>{
          route = track; draw(); updateLink();
          content.querySelector('[data-route="'+track.id+'"]')?.focus({preventScroll:true});
        });
        group.dataset.route = track.id;
        group.setAttribute('aria-pressed',String(track === route));
        group.prepend(el('i','channelSymbol '+track.kind));
        links.append(group);
      }
      content.append(links);
      const position = node.estimated ? node.nextIndex : route.nodes.indexOf(node);
      const nav = el('div','channelStep');
      for (const step of [-1,1]) {
        if (step === 1) nav.append(el('span','',node.estimated?date(node.year):(position+1)+' / '+route.nodes.length));
        const dest = route.nodes[position+(node.estimated && step===1 ? 0 : step)];
        const button = action(step < 0 ? '‹ 上一节点' : '下一节点 ›','',()=>openNode(dest,route));
        button.dataset.step = step;
        button.disabled = !dest;
        if (dest) button.title = nodeDate(dest)+' · '+dest.place+' · '+dest.title;
        nav.append(button);
      }
      content.append(nav);
    }
    function draw() {
      const nodes = yearNodes(year);
      for (const toggle of toggles) toggle.setAttribute('aria-pressed',String(enabled.has(toggle.dataset.channel)));
      content.replaceChildren();
      content.hidden = !enabled.size;
      panel.classList.toggle('channelFocused',!!selected);
      if (enabled.size) {
        if (!catalog) showLoadState(content);
        else if (selected) drawDetail();
        else drawAnnual(nodes);
      }
      const labels = new Map();
      for (const node of nodes) {
        const name = nodeLabel(node);
        labels.set(name,(labels.get(name) || 0)+1);
      }
      setMarkers(nodes.map(node=>marker(node,labels)));
    }
    function clearSelection() {
      ++request;
      cancelRestore();
      if (!selected) return;
      selected = null; route = null;
      draw(); updateLink();
    }
    function indexList(kind,scope=indexScope) {
      indexKind = kind;
      indexScope = scope;
      for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.indexKind === kind));
      const tracks = catalog?.tracks.filter(track=>track.kind === kind);
      for (const button of scopeButtons) {
        const region = button.dataset.indexScope;
        const count = tracks?.filter(track=>track.scope === region).length;
        button.setAttribute('aria-pressed',String(scope === region));
        button.setAttribute('aria-label',count === undefined ? scopes[region] : scopes[region]+'，'+count+' 项');
        button.querySelector('.channelScopeCount').textContent = count ?? '';
      }
      indexBody.replaceChildren();
      indexBody.setAttribute('aria-label',scopes[scope]+names[kind]+'目录');
      indexBody.scrollTop = 0;
      if (!catalog) { showLoadState(indexBody); return; }
      const inScope = tracks.filter(track=>track.scope === scope).sort((a,b)=>a.nodes[0].year-b.nodes[0].year);
      for (const track of inScope) {
        if (kind==='event' && track.nodes.length===1) {
          indexBody.append(nodeButton(track.nodes[0],track,true));
          continue;
        }
        const first = track.nodes[0], last = track.nodes[track.nodes.length-1];
        const range = first.year === last.year ? (track.nodes.every(n=>n.approximate)?'约':'')+date(first.year) : nodeDate(first)+' – '+nodeDate(last);
        const row = el('div','channelRow indexTrack');
        const name = action('','trackName',()=>indexNodes(track));
        const meta = range+' · '+track.nodes.length+' 个节点';
        name.dataset.track=track.id;
        name.setAttribute('aria-label',track.name+'，'+meta);
        if (track === route) name.setAttribute('aria-current','true');
        name.append(el('strong','',track.name));
        row.append(name);
        appendFilm(row,track);
        row.append(el('span','channelRowMeta',meta));
        indexBody.append(row);
      }
      if (!inScope.length) indexBody.append(el('p','channelEmpty','尚未收录'+scopes[scope]+names[kind]+'。'));
    }
    function indexNodes(track) {
      indexBody.replaceChildren();
      indexBody.setAttribute('aria-label',track.name+'的节点');
      const back = action('‹ '+scopes[track.scope]+names[track.kind],'channelBack',()=>{
        indexList(track.kind,track.scope);
        indexBody.querySelector('[data-track="'+track.id+'"]').focus();
      });
      indexBody.append(back,el('h3','channelIndexName',track.name));
      for (const node of track.nodes) indexBody.append(nodeButton(node,track,true));
      indexBody.scrollTop = 0; back.focus({preventScroll:true});
    }
    function bindIndexSwitch(buttons,activate) {
      const select = button=>{indexFollowsLink=false;activate(button);};
      buttons.forEach((button,index)=>{
        button.onclick = ()=>select(button);
        button.onkeydown = event=>{
          if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
          event.preventDefault();
          const last = buttons.length-1;
          const next = event.key==='Home' ? 0 : event.key==='End' ? last :
            (index+(event.key==='ArrowLeft' ? -1 : 1)+buttons.length)%buttons.length;
          buttons[next].focus();
          select(buttons[next]);
        };
      });
    }
    bindIndexSwitch(tabs,button=>indexList(button.dataset.indexKind));
    bindIndexSwitch(scopeButtons,button=>indexList(indexKind,button.dataset.indexScope));
    document.getElementById('channelsOpen').onclick = ()=>{
      loadCatalog();
      indexFollowsLink = Boolean(linkedNode && !route);
      const currentTrack = route || (linkedNode && catalog?.trackById.get(linkedTrack));
      indexList(currentTrack?.kind || (enabled.size === 1 ? [...enabled][0] : indexKind),currentTrack?.scope || indexScope);
      modal.showModal(); document.getElementById('channelTitle').focus();
      indexBody.querySelector('[aria-current="true"]')?.scrollIntoView({block:'nearest'});
    };
    for (const toggle of toggles) toggle.onclick = ()=>{
      ++request;
      linkedNode = null;
      const kind = toggle.dataset.channel;
      if (enabled.has(kind)) enabled.delete(kind); else enabled.add(kind);
      if (enabled.size) loadCatalog();
      if (selected) {
        route = chooseRoute(selected,route);
        if (!route) selected = null;
      }
      draw(); showPanel(); updateLink();
    };
    return {
      async ensureCatalog(){
        if(!catalog){loadCatalog();await loading}
        return catalog;
      },
      refreshMarkers:draw,
      get enabled(){ return enabled.size > 0; },
      get selected(){ return selected; },
      represents(event){const node = catalog?.byChronicle.get(event); return !!node && !!visibleTracks(node).length;},
      pick(marker){const node=lookup(marker.id); if(node)openNode(node,chooseRoute(node,route));},
      openChronicle(event){const node = catalog?.byChronicle.get(event); if (node && visibleTracks(node).length) {openNode(node,chooseRoute(node,route));return true;} return false;},
      clearSelection, cancelRestore,
      setYear(value){year=value; selected=null; route=null; draw();},
      restore(){
        if (catalog) restoreNode();
        else if (enabled.size) loadCatalog();
      },
      writeParams(search){
        if (enabled.size) search.set('channels',[...enabled].sort().join(','));
        else search.delete('channels');
        if (selected) {search.set('node',selected.id); search.set('track',route.id);}
        else if (!linkedNode) {search.delete('node'); search.delete('track');}
      },
    };
  };
})();
