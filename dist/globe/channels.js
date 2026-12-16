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
  window.createAtlasChannels = ({params,applyYear,focusLocation,showPanel,refreshPanel,setMarkers,updateLink,openTrip,stopTrip}) => {
    let catalog = window.ATLAS_CHANNELS;
    const enabled = new Set((params.get('channels') || '').split(',').filter(k => Object.hasOwn(names,k)));
    const content = document.getElementById('channelContent');
    const panel = document.getElementById('regionPanel');
    const modal = document.getElementById('channelDialog');
    const indexBody = document.getElementById('channelIndexBody');
    const filter = document.getElementById('channelFilter');
    const disasters = document.getElementById('channelDisasters');
    let disastersOnly = false;
    const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[\s·，、－—]/g,'').replaceAll('凯撒','恺撒');
    const aliases=new Map([
      ['二战','第二次世界大战'],['一战','第一次世界大战'],['抗战','抗日战争'],
      ['甲午海战','甲午战争'],['三国赤壁','赤壁之战'],['七王之乱','七国之乱'],
      ['五四','五四运动'],['wwi','第一次世界大战'],['wwii','第二次世界大战']
    ]);
    filter.oninput=()=>indexList(indexKind,indexScope);
    const toggles = document.querySelectorAll('.channelBar [data-channel]');
    const browse = document.querySelectorAll('.masthead [data-browse]');
    let projectCount=0;
    const tabs = document.querySelectorAll('#channelIndexTabs [data-index-kind]');
    const scopeButtons = document.querySelectorAll('#channelIndexScopes [data-index-scope]');
    let year, selected, route, request = 0, indexKind = 'war', indexScope = 'huaxia';
    let loading, loadFailed = false, indexFollowsLink = false;
    let linkedNode = enabled.size ? params.get('node') : null;
    let linkedTrack=params.get('track');
    if(linkedTrack==='zhang-qian-mission'||linkedNode?.startsWith('zhang-qian-')&&enabled.has('event')){
      linkedTrack='zhang-qian';enabled.delete('event');enabled.add('person')
    }else if(linkedNode?.startsWith('event-')&&enabled.has('event')&&catalog?.byId.has(linkedNode)){
      enabled.add(catalog.byId.get(linkedNode).tracks[0].kind);
    }

    function appendJourney(parent,track,detail=false) {
      if (track.nodes.length<2) return;
      const tour=action('','playJourney',()=>{
        if (modal.open) modal.close();
        openTrip(track.id,{mode:'tour'});
      });
      tour.dataset.journey=track.id;
      tour.setAttribute('aria-label','播放'+track.name+'的完整轨迹');
      tour.append(el('span','',detail?'播放完整轨迹':'看轨迹'));
      if (!detail) {parent.append(tour);return;}
      const controls=el('div','channelActions');
      controls.append(tour);
      if (!selected.estimated||track.kind==='person') {
        const node=selected.id;
        const options={mode:'node',node};
        if(selected.estimated)options.year=selected.year;
        const here=action(selected.estimated?'从本年查看':'从此站查看','journeyHere',()=>openTrip(track.id,options));
        here.dataset.journeyNode=node;
        controls.append(here);
      }
      parent.append(controls);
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
      if(linkedNode.startsWith('event-')&&record&&!visibleTracks(record).length)enabled.add(record.tracks[0].kind);
      // A link can predate a newly researched location in the same year.
      const prior=catalog.trackById.get(linkedTrack);
      const node = lookup(linkedNode)||(prior&&linkedNode==='position-'+prior.id+'-'+year
        ?prior.nodes.find(n=>n.year===year):null);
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
      return {id:node.id,location:node.location,label,estimated:node.estimated,featured:visibleTracks(node).some(t=>Object.hasOwn(window.ATLAS_JOURNEYS,t.id)),war:kinds.includes('war'),
        person:kinds.includes('person'),event:kinds.includes('event'),chronicle:node.chronicle,selected:node.id === selected?.id};
    }
    function chooseRoute(node,preferred) {
      const choices = visibleTracks(node);
      // Match the person-first wording of a label shared with another channel.
      return choices.includes(preferred) ? preferred : choices.find(t=>t.kind==='person') || choices[0];
    }
    function openNode(node,track) {
      stopTrip?.();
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
    function nodeButton(node,track) {
      const row = action('','channelRow',() => {
        if (modal.open) modal.close();
        openNode(node,track);
      });
      row.dataset.node = node.id;
      if (node.id === selected?.id && track === route) row.setAttribute('aria-current','true');
      const meta = [nodeDate(node),node.place,track.kind==='war' && node.phase].filter(Boolean).join(' · ');
      const showSummary=node.annualNote||node.estimated&&track.kind==='person';
      row.append(el('span','channelRowMeta',meta),el('strong','',showSummary?node.detail:node.title));
      if (node.estimated&&node.positionNote!=='') row.append(el('span','positionNote',node.positionNote||'约略位置'));
      if (node.chronicle) row.classList.add('hasChronicle');
      return row;
    }
    // One project can have several stops in this year, while a shared stop
    // can belong to several enabled projects. Preserve both relationships.
    function drawAnnual(nodes) {
      const groups=new Map(Object.keys(names).map(kind=>[kind,new Map()]));
      for(const node of nodes) for(const track of visibleTracks(node)){
        const group=groups.get(track.kind);
        if(!group.has(track))group.set(track,{node,count:0});
        group.get(track).count++;
      }
      projectCount=0;
      for(const [kind,group] of groups){
        if(!group.size)continue;
        projectCount+=group.size;
        const h=el('h3','channelSectionTitle');
        h.append(el('i','channelSymbol '+kind),el('span','',names[kind]),el('span','',String(group.size)));
        content.append(h);
        for(const [track,{node,count}] of group){
          const row=action('','channelRow annualProject',()=>openNode(node,track));
          row.dataset.project=track.id;
          row.dataset.kind=kind;
          row.dataset.node=node.id;
          const note=node.estimated ? node.phase || (node.positionNote ?? '约略位置') :
            count>1 ? '本年 '+count+' 站' : '';
          row.append(el('strong','',track.name),el('span','channelRowMeta',[node.place,note].filter(Boolean).join(' · ')));
          content.append(row);
        }
      }
      if (!projectCount) content.append(el('p','channelEmpty',date(year)+'暂无符合条件的项目。'));
    }
    function drawDetail() {
      const node = selected;
      const back = action('‹ 本年项目','channelBack',()=>{
        const id=route.id;
        clearSelection(); refreshPanel();
        content.querySelector('[data-project="'+id+'"]')?.focus();
      });
      content.append(back);
      const meta = el('div','channelMeta',[nodeDate(node),node.place,route.kind==='war' && node.phase].filter(Boolean).join(' · '));
      if (node.estimated&&node.positionNote!=='') meta.append(el('span','positionNote',node.positionNote||'约略位置'));
      if (node.chronicle) meta.append(el('span','channelGold',node.chronicle.scope || '文明纪事'));
      const heading = el('h3','channelTitle',node.title);
      heading.tabIndex=-1;
      content.append(meta,heading);
      appendJourney(content,route,true);
      const single = route.nodes.length===1 && node.tracks.length===1;
      if (!single) drawRoute(node);
      content.append(el('p','channelDetail',node.detail));
      if (node.chronicle?.politySite) {
        const site = node.chronicle.politySite;
        content.append(el('p','channelNote',site.name+' · '+site.place));
      }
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
      for (const button of browse) button.hidden=!enabled.has(button.dataset.browse);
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
    function indexTrack(track,showKind=false) {
      const first=track.nodes[0],last=track.nodes.at(-1);
      const range=first.year===last.year?(track.nodes.every(n=>n.approximate)?'约':'')+date(first.year):nodeDate(first)+' – '+nodeDate(last);
      const duration=track.kind==='person'&&track.nodes.length>1?
        catalog.personCalendar(track).byYear.size+' 年':'共 '+track.nodes.length+' 个节点';
      const meta=(showKind?names[track.kind]+' · ':'')+range+' · '+duration;
      const row=el('div','channelRow indexTrack');
      const name=action('','trackName',()=>indexNodes(track));
      name.dataset.track=track.id;
      name.setAttribute('aria-label',track.name+'，'+meta);
      if(track===route)name.setAttribute('aria-current','true');
      name.append(el('strong','',track.name));
      row.append(name);
      appendJourney(row,track);
      row.append(el('span','channelRowMeta',meta));
      indexBody.append(row);
    }
    function results(query) {
      const direct=[],matches=[];
      const terms=query.trim().split(/\s+/).map(normalize).filter(Boolean);
      const yearTerm=terms.find(term=>/^(?:公元)?(?:前|-)?\d+年?$/.test(term));
      const requestedYear=yearTerm===undefined?null:Number(yearTerm.replace('公元','').replace('前','-').replace('年',''));
      const words=terms.filter(word=>word!==yearTerm);
      const keywords=t=>t.disaster?[t.name,'自然灾害',t.disaster.type,...t.disaster.aliases].join(' '):t.name;
      const match=text=>{
        const line=normalize(text);
        return terms.length>0&&words.every(word=>line.includes(word)||(aliases.has(word)&&line.includes(aliases.get(word))));
      };
      // Year searches use the same real and interim markers as the globe,
      // even when the matching channel is not currently switched on.
      const dated=requestedYear===null?null:[...(catalog.byYear.get(requestedYear)||[]),...catalog.positionsAt(requestedYear)];
      function matchNode(t,n){
        const title=n.annualNote||n.estimated?n.detail:n.title;
        if(match(keywords(t)+' '+title+' '+n.place+' '+date(n.year)))matches.push({t,caption:names[t.kind]+' · '+t.name,n});
      }
      if(dated){
        for(const n of dated)for(const t of n.tracks)matchNode(t,n);
      }else for(const t of catalog.tracks){
        const caption=names[t.kind]+' · '+t.name;
        if(match(keywords(t))){
          direct.push({t,caption});
          continue;
        }
        for(const n of t.nodes)matchNode(t,n);
      }
      const all=direct.concat(matches);
      indexBody.setAttribute('aria-label','跨频道搜索结果');
      indexBody.append(el('p','searchCount',all.length?'全部频道 · '+all.length+' 条结果':'没有匹配的条目'));
      for(const {t,caption,n} of all){
        const target=n||(t.nodes.length===1?t.nodes[0]:null);
        if(target){
          const row=nodeButton(target,t);
          row.children[0].textContent=[n?caption:names[t.kind],nodeDate(target),target.place].join(' · ');
          indexBody.append(row);
        }else indexTrack(t,true);
      }
    }
    function indexList(kind,scope=indexScope) {
      indexKind = kind;
      indexScope = scope;
      for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.indexKind === kind));
      const only=kind==='event' && disastersOnly;
      disasters.hidden=kind!=='event';
      disasters.setAttribute('aria-pressed',String(only));
      const tracks = catalog?.tracks.filter(track=>track.kind === kind && (!only || track.disaster));
      for (const button of scopeButtons) {
        const region = button.dataset.indexScope;
        const count = tracks?.filter(track=>track.scope === region).length;
        button.setAttribute('aria-pressed',String(scope === region));
        button.setAttribute('aria-label',count === undefined ? scopes[region] : scopes[region]+'，'+count+' 项');
        button.querySelector('.channelScopeCount').textContent = count ?? '';
      }
      indexBody.replaceChildren();
      indexBody.setAttribute('aria-label',scopes[scope]+(only?'自然灾害':names[kind])+'目录');
      indexBody.scrollTop = 0;
      const query=(filter.value||'').trim();
      modal.dataset.searching=String(!!query);
      if (!catalog) { showLoadState(indexBody); return; }
      if(query){results(query);return;}
      const inScope = tracks.filter(track=>track.scope === scope).sort((a,b)=>a.nodes[0].year-b.nodes[0].year);
      for (const track of inScope) {
        if (kind==='event' && track.nodes.length===1) {
          indexBody.append(nodeButton(track.nodes[0],track));
          continue;
        }
        indexTrack(track);
      }
      if (!inScope.length) indexBody.append(el('p','channelEmpty','尚未收录'+scopes[scope]+names[kind]+'。'));
    }
    function indexNodes(track,annual=false,focusMode=false) {
      indexBody.replaceChildren();
      indexBody.setAttribute('aria-label',track.name+'的节点');
      const back = action('‹ '+(filter.value?.trim()?'搜索结果':scopes[track.scope]+names[track.kind]),'channelBack',()=>{
        indexList(track.kind,track.scope);
        indexBody.querySelector('[data-track="'+track.id+'"]')?.focus();
      });
      indexBody.append(back,el('h3','channelIndexName',track.name));
      if(track.kind==='person'&&track.nodes.length>1){
        const calendar=catalog.personCalendar(track);
        const modes=el('div','bioModes');
        modes.setAttribute('role','group');
        modes.setAttribute('aria-label',track.name+'年表');
        for(const [key,text,active] of [['key','关键节点 · '+track.nodes.length,!annual],
                                       ['annual','逐年年表 · '+calendar.byYear.size+' 年',annual]]){
          const btn=action(text,'',()=>indexNodes(track,key==='annual',true));
          btn.dataset.chronology=key;
          btn.setAttribute('aria-pressed',String(active));
          modes.append(btn);
        }
        indexBody.append(modes);
        for(const [position,s] of calendar.steps.entries()){
          const node=catalog.byId.get(s.node);
          if(!annual&&!node)continue;
          if(node){
            indexBody.append(nodeButton(node,track));
            continue;
          }
          const row=action('','channelRow',()=>{
            modal.close();
            openTrip(track.id,{mode:'node',position,year:s.year});
          });
          row.dataset.year=String(s.year);
          row.append(el('span','channelRowMeta',[s.date,s.place,s.positionNote].filter(Boolean).join(' · ')),
            el('strong',s.interim?'annualSummary':'',s.interim?s.story:s.title));
          indexBody.append(row);
        }
      }else for (const node of track.nodes) indexBody.append(nodeButton(node,track));
      indexBody.scrollTop = 0;
      if(focusMode)indexBody.querySelector('.bioModes [aria-pressed=true]')?.focus({preventScroll:true});
      else back.focus({preventScroll:true});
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
    disasters.onclick=()=>{
      indexFollowsLink=false;
      disastersOnly=!disastersOnly;
      indexList('event');
    };
    function openDirectory(query='',kind){
      loadCatalog();
      filter.value=query;
      indexFollowsLink = Boolean(!kind && linkedNode && !route);
      const currentTrack = route || (linkedNode && catalog?.trackById.get(linkedTrack));
      if(kind==='event'||(currentTrack?.kind==='event'&&!currentTrack.disaster))disastersOnly=false;
      const target=kind || currentTrack?.kind || (enabled.size === 1 ? [...enabled][0] : indexKind);
      indexList(target,currentTrack?.kind===target?currentTrack.scope:kind?'huaxia':indexScope);
      modal.showModal(); document.getElementById('channelTitle').focus();
      indexBody.querySelector('[aria-current="true"]')?.scrollIntoView({block:'nearest'});
    }
    for (const button of browse) button.onclick=()=>openDirectory('',button.dataset.browse);
    for (const toggle of toggles) toggle.onclick = ()=>{
      ++request;
      linkedNode = null;
      const kind = toggle.dataset.channel;
      if (enabled.has(kind)) enabled.delete(kind); else enabled.add(kind);
      if (enabled.size) loadCatalog();
      selected=null;route=null;
      draw(); refreshPanel({reset:true}); updateLink();
    };
    return {
      async ensureCatalog(){
        if(!catalog){loadCatalog();await loading}
        return catalog;
      },
      refreshMarkers:draw,
      get enabled(){ return enabled.size > 0; },
      get count(){ return !enabled.size?0:catalog?projectCount:null; },
      get selected(){ return selected; },
      pick(marker){
        const node=lookup(marker.id);
        if(node&&node.year===year&&visibleTracks(node).length)openNode(node,chooseRoute(node,route));
      },
      openChronicle(event){const node = catalog?.byChronicle.get(event); if (node && visibleTracks(node).length) {openNode(node,chooseRoute(node,route));return true;} return false;},
      openDirectory, clearSelection, cancelRestore,
      setYear(value){
        const following=route?.kind==='person'&&route.nodes.length>1;
        const previous=year;
        year=value;
        if(following&&value!==previous){
          selected=yearNodes(value).find(n=>n.tracks.includes(route));
          if(!selected)route=null;
        }else if(!following){selected=null;route=null;}
        draw();
      },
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
