(() => {
  'use strict';
  const svgNS = 'http://www.w3.org/2000/svg';
  const outlines = new WeakMap();
  const yearText = year => (year < 0 ? '公元前 ' : '公元 ') + Math.abs(year) + ' 年';
  function make(tag, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content) el.textContent = content;
    return el;
  }

  // Fit the selected map geometry into a thumbnail with an equirectangular
  // projection at its central latitude. Separate islands and interior rings survive.
  function outline(geometry) {
    if (outlines.has(geometry)) return outlines.get(geometry);
    const polygons = geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
    let west = Infinity, east = -Infinity, south = Infinity, north = -Infinity;
    for (const polygon of polygons) for (const [x,y] of polygon[0]) {
      west = Math.min(west,x); east = Math.max(east,x);
      south = Math.min(south,y); north = Math.max(north,y);
    }
    let seam=-180;
    if(east-west>180){
      const longs=polygons.flatMap(polygon=>polygon[0].map(p=>p[0])).sort((a,b)=>a-b);
      let gap=west+360-east;
      for(let i=1;i<longs.length;i++)if(longs[i]-longs[i-1]>gap){
        gap=longs[i]-longs[i-1];seam=longs[i];
      }
      if(seam!==-180){west=seam;east=west+360-gap;}
    }
    const cos = Math.cos((north + south) * Math.PI / 360);
    const scale = Math.min(94 / ((east-west)*cos || 1), 62 / (north-south || 1));
    const commands = [];
    for (const polygon of polygons) for (const ring of polygon) {
      let lastX, lastY;
      for (const [lon,lat] of ring) {
        const unwrapped=lon<seam?lon+360:lon;
        const x = 50 + (unwrapped - (west+east)/2)*cos*scale;
        const y = 34 - (lat - (north+south)/2)*scale;
        if (lastX !== undefined && Math.hypot(x-lastX,y-lastY) < 0.42) continue;
        commands.push((lastX === undefined ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1));
        lastX = x; lastY = y;
      }
      commands.push('Z');
    }
    const path = commands.join('');
    outlines.set(geometry,path);
    return path;
  }
  function silhouette(region) {
    const svg = document.createElementNS(svgNS,'svg');
    svg.setAttribute('viewBox','0 0 100 68');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','silhouette');
    const path = document.createElementNS(svgNS,'path');
    path.setAttribute('d',outline(region.geometry));
    path.setAttribute('fill-rule','evenodd');
    svg.append(path);
    return svg;
  }
  function sourceLink(label, url) {
    const a = make('a','',label);
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }

  window.createRegionPanel = ({highlight, enableRegions, locate, locateEvent, channelState}) => {
    const root = document.getElementById('regionPanel');
    const list = document.getElementById('regionList'), details = document.getElementById('regionDetails');
    const heading = document.getElementById('regionHeading'), count = document.getElementById('regionCount');
    const back = document.getElementById('regionBack'), opener = document.getElementById('regionsOpen');
    // On a portrait tablet the whole list may be closed. Decode a miniature
    // outline only when its row is about to come into view.
    const thumbnailRegions=new Map();
    const thumbnails=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        const region=thumbnailRegions.get(target);
        if(!isIntersecting || !region)continue;
        target.append(silhouette(region));
        // Only compute the seats of visible rows. Full profiles also do polygon
        // containment tests, so ask just for the place records here.
        const capital=window.atlasSeatAt(frame,region);
        const seat=target.parentNode.querySelector('.seatName');
        if(capital){seat.textContent=capital;seat.title='都城或治所 · '+capital;}
        thumbnails.unobserve(target);
        thumbnailRegions.delete(target);
      }
    },{root,rootMargin:'70px 0px'});
    function measureSheet() {
      if (root.classList.contains('openCompact') && opener.offsetWidth) {
        root.closest('main').style.setProperty('--sheet-height',root.offsetHeight+'px');
      }
    }
    // The camera frame is also observed. Change its inset outside resize delivery.
    const sheetSize = new ResizeObserver(() => {
      if (root.classList.contains('openCompact')) requestAnimationFrame(measureSheet);
    });
    sheetSize.observe(root);
    let frame, selected = null, enabled = true, area='world', limit=24;
    function openCompact(open) {
      root.classList.toggle('openCompact',open);
      if(open) measureSheet();
      opener.setAttribute('aria-expanded',String(open));
    }
    function visitRegion(region) {
      if (!enabled) enableRegions();
      locate?.(region); select(region); back.focus({preventScroll:true});
    }
    function appendEvents(parent, events) {
      if (!events.length) return;
      const section = make('section','civilizationNotes');
      section.setAttribute('aria-label','文明纪事');
      section.append(make('h3','civilizationHeading','文明纪事'));
      for (const event of events) {
        const article = make('article','civilizationNote');
        const title = make('h4','',event.title);
        if (event.scope) title.append(make('span','eventScope',event.scope));
        if (event.approximate) title.append(make('span','eventDateKind','约年'));
        article.append(title,make('p','eventDetail',event.detail));
        if(event.sourceUrl)article.append(sourceLink(event.source||'查阅出处',event.sourceUrl));
        const related = make('div','eventRegions');
        if (event.politySite) {
          const site = event.politySite;
          const label = site.name+' · '+site.place;
          const button = make('button','eventRegion',label);
          button.type = 'button';
          button.setAttribute('aria-label','在地图上定位'+label);
          button.onclick = () => locateEvent(event);
          related.append(button);
        }
        for (const name of event.regions) {
          const region = frame.regions.find(r => r.name === name);
          if (!region || region === selected) continue;
          const button = make('button','eventRegion',name);
          button.type = 'button';
          button.setAttribute('aria-label','查看'+name+'的疆域资料');
          button.dataset.region = name;
          button.onclick = () => visitRegion(region);
          related.append(button);
        }
        if (related.childElementCount) article.append(related);
        section.append(article);
      }
      parent.append(section);
    }
    function render(message, firstEvent) {
      thumbnails.disconnect();
      thumbnailRegions.clear();
      const info = selected && window.polityInfoAt(frame,selected);
      const events = window.ATLAS_CIVILIZATION_EVENTS.atYear(frame.year);
      const relatedEvents = selected ? events.filter(e => e.regions.includes(selected.name)) : [];
      const eventRegions = new Set(events.flatMap(e => e.regions));
      highlight(selected,info?.capitalPoints);
      list.hidden = !!info; details.hidden = !info; back.hidden = !info; count.hidden = !!info;
      const channels = channelState();
      heading.textContent = info ? '政权资料' : channels.selected ? '频道详情' : channels.enabled ? '本年节点与疆域' : area==='world' ? '本年疆域' : '附近疆域';
      root.classList.toggle('hasSelection',!!info);
      opener.setAttribute('aria-label',events.length ? '疆域与文明纪事' : '疆域');
      opener.classList.toggle('hasEvents',events.length > 0);
      if (!info) {
        details.replaceChildren();
        const regions=frame.regions.filter(r=>!r.label || window.WORLD_NAVIGATION.nearArea(area,...r.label))
          .sort((a,b)=>window.WORLD_NAVIGATION.areaOf(b)-window.WORLD_NAVIGATION.areaOf(a));
        count.textContent = regions.length + (channels.enabled ? ' 个疆域' : ' 个');
        list.replaceChildren();
        const ordered = events.includes(firstEvent) ? [firstEvent,...events.filter(e=>e!==firstEvent)] : events;
        appendEvents(list,ordered.filter(event=>!channels.represents(event)));
        if (message) list.append(make('p','regionHint',message));
        if (!regions.length) list.append(make('p','regionHint','所选范围内尚无本年疆域资料。'));
        for (const region of regions.slice(0,limit)) {
          const b = make('button','regionRow');
          b.type = 'button';
          b.dataset.region = region.name;
          if (eventRegions.has(region.name)) {
            b.classList.add('eventPolity');
            b.setAttribute('aria-label',region.name+'，本年有文明纪事');
          }
          const icon = make('span','regionThumb');
          icon.style.setProperty('--territory',region.color);
          thumbnailRegions.set(icon,region);
          thumbnails.observe(icon);
          b.append(icon,make('span','regionRowName',region.name),make('span','seatName',''),make('span','rowArrow','›'));
          b.addEventListener('click',() => visitRegion(region));
          list.append(b);
        }
        if (regions.length>limit) {
          const more=make('button','moreRows','显示更多疆域');
          more.type='button'; more.onclick=()=>{const first=limit;limit+=24;render();list.querySelectorAll('.regionRow')[first]?.focus();};
          list.append(more);
        }
        return;
      }
      list.replaceChildren();
      details.replaceChildren();
      const hero = make('div','regionHero'), title = make('div','regionTitle');
      title.classList.toggle('eventPolity',relatedEvents.length > 0);
      const date = make('p','regionDate',yearText(frame.year)+(selected.world?'':' · '+frame.eraName));
      date.classList.toggle('eventYear',events.length > 0);
      title.append(date,make('h3','',selected.name));
      const figure = make('div','regionFigure');
      figure.style.setProperty('--territory',selected.color); figure.append(silhouette(selected));
      hero.append(title,figure); details.append(hero);
      appendEvents(details,relatedEvents);
      const facts = make('dl','regionFacts');
      function fact(label,value,note) {
        if (!value) return;
        const detail=make('dd','',value);
        if (note) detail.append(make('small','rulerScope',note));
        facts.append(make('dt','',label),detail);
      }
      if(info.seats?.length){
        for(const seat of info.seats)fact(seat.kind,seat.name);
      }else{
        fact(info.capitalKind||'都城',info.capital||info.capitalStatus||'本年资料暂缺');
      }
      if(info.rulerRows?.length){
        for(const ruler of info.rulerRows)fact(ruler.kind||'君主',ruler.name,ruler.scope);
      }else if(info.ruler){
        fact('君主',info.ruler);
      }else if(info.rulerStatus && !(info.rulerCoverage==='unrecorded' && info.authorityRows?.length)){
        const label=info.rulerCoverage==='republic'?'政体':
          ['vacant','regency'].includes(info.rulerCoverage)?'君位':'统治者';
        fact(label,info.rulerStatus);
      }
      for (const officer of info.authorityRows||[]) {
        if (officer.annual) {
          fact('本年'+officer.role,officer.name,officer.scope);
        } else if (officer.office) {
          fact(officer.role,officer.name,officer.scope);
        } else {
          fact('实际掌权者',officer.name,[officer.role,officer.scope].filter(Boolean).join(' · '));
        }
      }
      if (info.places?.length) fact('著名地点',info.places.join('、'));
      if (facts.childElementCount) details.append(facts);
      if (info.summary) details.append(make('p','regionSummary',info.summary));
      const evidence = make('details','regionEvidence');
      evidence.append(make('summary','','资料依据'));
      const sources = make('div','sourceNotes');
      if (info.authorityRows?.some(r=>r.annual)) {
        sources.append(make('p','','罗马官员按任职年度列名，年内卸任和补任者可在同一张卡片出现。'));
      }
      const from = info.boundaryFrom, to = info.boundaryTo;
      sources.append(make('p','',info.coverageLabel));
      if (Number.isInteger(from) && Number.isInteger(to)) {
        sources.append(make('p','','疆域图适用年份　'+yearText(from)+(to === from ? '' : ' 至 '+yearText(to))));
      }
      if (selected.scopeNote) sources.append(make('p','',selected.scopeNote));
      if (selected.chronologySourceUrl) sources.append(sourceLink('年代与归属校核',selected.chronologySourceUrl));
      if (selected.supplement) sources.append(sourceLink('跨区域疆域补图',selected.supplement.sourceUrl));
      const links = new Set();
      const capitalLinks=(info.seats||info.capitalPoints||[]).map(p=>[p.source,p.sourceUrl]);
      const rulerLinks=[...(info.rulerRows||[]),...(info.authorityRows||[])].map(r=>[r.source,r.sourceUrl]);
      const eventLinks=relatedEvents.map(e=>[e.source,e.sourceUrl]);
      for (const [text,url] of [...eventLinks,[info.boundarySource,info.boundarySourceUrl],[selected.world?null:frame.source,frame.sourceUrl],[info.factsSource,info.factsSourceUrl],[info.capitalSource,info.capitalSourceUrl],...capitalLinks,[info.rulerSource,info.rulerSourceUrl],...rulerLinks]) {
        if (text && url && !links.has(url)) { sources.append(sourceLink(text,url)); links.add(url); }
      }
      evidence.append(sources); details.append(evidence);
    }
    function select(region) {
      if (region) channelState().clearSelection();
      selected = region; render();
      if (region) openCompact(true);
      root.scrollTop = 0;
    }
    back.onclick = () => {
      const previous = selected?.name;
      select(null);
      const buttons = Array.from(list.querySelectorAll('button[data-region]'));
      (buttons.find(b => b.dataset.region === previous) || list.querySelector('button') || opener).focus({preventScroll:true});
    };
    function close() {
      select(null); openCompact(false);
      if (opener.offsetWidth) opener.focus({preventScroll:true});
    }
    document.getElementById('regionClose').onclick = close;
    opener.onclick = () => {
      if (root.classList.contains('openCompact')) close();
      else {openCompact(true); (selected ? back : list.querySelector('button'))?.focus({preventScroll:true});}
    };
    return {
      select, close, refresh:()=>render(), get selected(){return selected;},
      showEvents(event) {
        selected = null;
        render(undefined,event);
        root.scrollTop = 0;
        if (opener.offsetWidth) openCompact(true);
      },
      setArea(value) {
        if(area===value)return;
        area=value; limit=24;
        if(frame){select(null);openCompact(false);}
      },
      clearSelection() {if(selected){select(null);openCompact(false);}},
      setEnabled(show) {enabled = show; if (!show) {select(null); openCompact(false);}},
      setFrame(next) {
        const previous = selected;
        const named = previous && next.regions.find(region => previous.world
          ? region.world && region.id===previous.id : !region.world && region.name===previous.name);
        // A name such as Jin can return centuries later for a different polity.
        const continued = named && (previous.world || !window.GLOBE_HISTORY.frames.some(f =>
          f.year > Math.min(frame.year,next.year) && f.year < Math.max(frame.year,next.year) &&
          !f.regions.some(region => region.name === previous.name)));
        const match = continued ? named : null;
        frame = next; selected = match || null;
        const message = previous && !named ? yearText(next.year)+'的图中未单列'+previous.name+'。' : '';
        render(message);
        if (channelState().enabled || window.ATLAS_CIVILIZATION_EVENTS.atYear(next.year).length) root.scrollTop = 0;
      }
    };
  };
})();
