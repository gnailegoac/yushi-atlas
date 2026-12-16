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

  // Fit the selected polity into its detail card with an equirectangular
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

  window.createRegionPanel = ({highlight, enableRegions, locate, locateEvent, channelState}) => {
    const root = document.getElementById('regionPanel');
    const content = document.getElementById('channelContent'), details = document.getElementById('regionDetails');
    const heading = document.getElementById('regionHeading'), count = document.getElementById('regionCount');
    const back = document.getElementById('regionBack'), opener = document.getElementById('regionsOpen');
    const closeButton = document.getElementById('regionClose');
    function measureSheet() {
      if (root.classList.contains('openCompact') && closeButton.offsetWidth) {
        root.closest('main').style.setProperty('--sheet-height',root.offsetHeight+'px');
      }
    }
    // The camera frame is also observed. Change its inset outside resize delivery.
    const sheetSize = new ResizeObserver(() => {
      if (root.classList.contains('openCompact')) requestAnimationFrame(measureSheet);
    });
    sheetSize.observe(root);
    let frame, selected = null, chronicle = null, enabled = true, area = 'world';
    function openCompact(open) {
      root.classList.toggle('openCompact',open);
      if(open) measureSheet();
      opener.setAttribute('aria-expanded',String(open));
    }
    function visitRegion(region) {
      if (!enabled) enableRegions();
      locate?.(region); select(region); back.focus({preventScroll:true});
    }
    function showChronicle(event) {
      const section = make('section','civilizationNotes');
      section.setAttribute('aria-label','文明纪事');
      const article = make('article','civilizationNote');
      const title = make('h4','',event.title);
      if (event.scope) title.append(make('span','eventScope',event.scope));
      if (event.approximate) title.append(make('span','eventDateKind','约年'));
      article.append(title,make('p','eventDetail',event.detail));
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
      details.append(section);
    }
    function render() {
      const channels = channelState();
      const info = selected && window.polityInfoAt(frame,selected);
      const inspecting = !!(info || chronicle);
      const annual = !inspecting && !channels.selected;
      const total = annual && channels.enabled ? channels.count : null;
      highlight(selected,info?.capitalPoints);
      root.hidden = !inspecting && !channels.enabled;
      opener.hidden = !channels.enabled;
      if (root.hidden) openCompact(false);
      root.classList.toggle('hasSelection',inspecting);
      details.hidden = back.hidden = !inspecting;
      content.hidden = inspecting || !channels.enabled;
      count.hidden = total == null;
      count.textContent = total == null ? '' : total+' 项';
      heading.textContent = info ? '政权资料' : chronicle ? '文明纪事' : channels.selected ? '项目详情' : '本年项目';
      if (inspecting) {
        back.title = channels.enabled ? '返回本年项目' : '关闭详情';
        back.setAttribute('aria-label',back.title);
      }
      details.replaceChildren();
      if (chronicle) showChronicle(chronicle);
      if (!info) return;
      const hero = make('div','regionHero'), title = make('div','regionTitle');
      const date = make('p','regionDate',yearText(frame.year)+(selected.world?'':' · '+frame.eraName));
      title.append(date,make('h3','',selected.name));
      const figure = make('div','regionFigure');
      figure.style.setProperty('--territory',selected.color); figure.append(silhouette(selected));
      hero.append(title,figure); details.append(hero);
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
    }
    function select(region) {
      if (region) channelState().clearSelection();
      chronicle = null;
      selected = region;
      render();
      if (region) openCompact(true);
      root.scrollTop = 0;
    }
    function focusPanel() {
      const target = root.hidden ? document.getElementById('earth') :
        back.hidden ? content.querySelector('button') || closeButton : back;
      target.focus({preventScroll:true});
    }
    back.onclick = () => {
      select(null);
      focusPanel();
    };
    function close() {
      select(null); openCompact(false);
      if (opener.offsetWidth) opener.focus({preventScroll:true});
    }
    closeButton.onclick = close;
    opener.onclick = () => {
      if (root.classList.contains('openCompact')) close();
      else { openCompact(true); focusPanel(); }
    };
    return {
      select, close,
      get selected(){ return selected || chronicle; },
      refresh({reset=false}={}) {
        // Settings changes return to the annual list without opening a closed sheet.
        if (reset) select(null);
        else render();
      },
      showEvents(event) {
        selected = null;
        chronicle = event || null;
        render();
        root.scrollTop = 0;
        if (event || opener.offsetWidth) openCompact(true);
      },
      setArea(value) {
        if (area===value) return;
        area=value;
        if (frame && (selected || chronicle)) {select(null);openCompact(false);}
      },
      clearSelection() {if(selected || chronicle){select(null);openCompact(false);}},
      setEnabled(show) {
        enabled = show;
        if (!show && selected) {select(null);openCompact(false);}
      },
      setFrame(next) {
        const previous = selected;
        const named = previous && next.regions.find(region => previous.world
          ? region.world && region.id===previous.id : !region.world && region.name===previous.name);
        // A name such as Jin can return centuries later for a different polity.
        const continued = named && (previous.world || !window.GLOBE_HISTORY.frames.some(f =>
          f.year > Math.min(frame.year,next.year) && f.year < Math.max(frame.year,next.year) &&
          !f.regions.some(region => region.name === previous.name)));
        frame = next;
        selected = continued ? named : null;
        chronicle = null;
        render();
        root.scrollTop = 0;
      }
    };
  };
})();
