(() => {
  'use strict';

  // The two years on either side of the era boundary occupy adjacent drum positions.
  const toPosition = year => year > 0 ? year - 1 : year;
  const toYear = position => position >= 0 ? position + 1 : position;
  const anglePerYear = .98;
  const springFrequency = 26;

  const arcRadius = .46;
  const divisions = 6;

  // The side of the drum projects to an ellipse. Use the same angle for a
  // year's two long ticks and its text, including during inertial scrolling.
  function createRim(side) {
    function svg(tag,cls) {
      const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
      el.setAttribute('class',cls);
      return el;
    }
    const rim=svg('svg','dial-rim dial-rim-'+side);
    rim.setAttribute('viewBox','0 0 22 100');
    rim.setAttribute('preserveAspectRatio','none');
    rim.setAttribute('aria-hidden','true');
    const edge=svg('path','rim-edge');
    edge.setAttribute('d','M10 4A8 46 0 0 0 10 96');
    const ticks=svg('path','rim-ticks');
    const years=svg('path','rim-years');
    rim.append(edge,ticks,years);
    return {rim,ticks,years};
  }

  function drawScale(rims,position,first,last) {
    const reach=Math.PI/(2*anglePerYear);
    const from=Math.ceil(Math.max(first,position-reach)*divisions);
    const to=Math.floor(Math.min(last,position+reach)*divisions);
    let ticks='',years='';
    for(let index=from;index<=to;index++){
      const angle=(index/divisions-position)*anglePerYear;
      const x=4+8*(1-Math.cos(angle));
      const y=50+100*arcRadius*Math.sin(angle);
      const mark='M'+x.toFixed(2)+' '+y.toFixed(2)+'h';
      if(index%divisions===0) years+=mark+'12';
      else ticks+=mark+(index%(divisions/2)===0?'8':'4.5');
    }
    for(const rim of rims){
      rim.ticks.setAttribute('d',ticks);
      rim.years.setAttribute('d',years);
    }
  }

  function element(tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }

  window.createYearDial = (host, {min, max, onPreview, onTarget, onChange, eventsAt}) => {
    const face = element('div', 'dial-face');
    face.setAttribute('aria-hidden', 'true');
    const before = element('span','dial-edge dial-before');
    const after = element('span','dial-edge dial-after');
    for (const edge of [before,after]) edge.setAttribute('aria-hidden','true');
    host.classList.add('year-dial');
    const rims = [createRim('left'),createRim('right')];
    host.replaceChildren(face,...rims.map(r=>r.rim),before,after);

    const rows = new Map();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const first = toPosition(min), last = toPosition(max);
    let position, target, committed, drag = null, glide = null;
    let velocity = 0, lastTime, timer = 0;
    const clamp = value => Math.min(last, Math.max(first, value));

    function addRow(index) {
      const year = toYear(index);
      const row = element('div', 'dial-row');
      const events = eventsAt(year);
      const approximate = events.length > 0 && events.every(event => event.approximate);
      row.classList.toggle('dial-event', events.length > 0);
      const prefix = element('span', 'dial-era');
      const number = element('b', 'dial-number');
      const suffix = element('span', 'dial-unit');
      const digits = String(Math.abs(year));
      prefix.textContent = (approximate ? '约' : '') + (year < 0 ? '公元前' : '公元');
      number.textContent = digits;
      suffix.textContent = '年';
      row.style.setProperty('--digit-width', (.56 * digits.length).toFixed(2));
      row.style.setProperty('--label-chars', prefix.textContent.length + suffix.textContent.length);
      row.classList.toggle('dial-long', digits.length >= 6);
      row.append(prefix, number, suffix);
      face.append(row);
      rows.set(index, row);
    }

    function paint() {
      const center = Math.round(position);
      drawScale(rims,position,first,last);
      before.hidden = center === first;
      after.hidden = center === last;
      const lower = Math.max(center - 2, first);
      const upper = Math.min(center + 2, last);
      for (const [index, row] of rows) {
        if ((index < lower || index > upper) && index !== target) {
          row.remove();
          rows.delete(index);
        }
      }
      for (let index = lower; index <= upper; index++) {
        if (!rows.has(index)) addRow(index);
      }
      if (!rows.has(target)) addRow(target);
      for (const [index, row] of rows) {
        const offset = index - position, distance = Math.abs(offset);
        row.hidden = distance >= 1.55;
        if (row.hidden) continue;

        // A cylindrical arc compresses vertical travel toward the opening's edges.
        // The softer angular foreshortening keeps neighbouring figures legible.
        const angle = offset * anglePerYear;
        const depth = Math.cos(angle);
        const size = .255 + .745 * depth ** 4;
        row.style.setProperty('--travel', (arcRadius * Math.sin(angle)).toFixed(5));
        row.style.setProperty('--tilt', (-angle * .37).toFixed(4) + 'rad');
        row.style.setProperty('--size', size.toFixed(4));
        row.style.opacity = Math.max(0,1 - .35 * distance ** 2.55).toFixed(3);
        const crossesEra = (index < 0) !== (target < 0);
        row.classList.toggle('dial-boundary',crossesEra);
        row.style.setProperty('--era-opacity', crossesEra ? 1 : Math.max(0, 1 - distance * 1.8).toFixed(3));
        row.style.setProperty('--unit-opacity', Math.max(0, 1 - distance * 1.8).toFixed(3));
      }
    }

    function animate(now) {
      const elapsed = Math.max(0,(now - lastTime) / 1000);
      lastTime = now;
      // Exact critically damped spring. Retargeting keeps position and velocity continuous.
      const displacement = position - target;
      const combined = velocity + springFrequency * displacement;
      const decay = Math.exp(-springFrequency * elapsed);
      position = target + (displacement + combined * elapsed) * decay;
      velocity = (velocity - springFrequency * combined * elapsed) * decay;
      if (reduced.matches || (Math.abs(target-position) < .002 && Math.abs(velocity) < .05)) {
        position = target;
        velocity = 0;
      }
      paint();
      timer = position === target && velocity === 0 ? 0 : requestAnimationFrame(animate);
    }

    function settle() {
      if (timer || position === target) return;
      lastTime = performance.now();
      timer = requestAnimationFrame(animate);
    }

    function stopAnimation() {
      cancelAnimationFrame(timer);
      timer = 0;
      velocity = 0;
    }

    function show(next) {
      const changed = target !== next;
      if (changed) {
        const previous = rows.get(target);
        if (previous) for (const child of previous.children) child.removeAttribute('id');
        target = next;
      }
      paint();
      if (changed) {
        const [prefix, number, suffix] = rows.get(target).children;
        prefix.id = 'prefix';
        number.id = 'year';
        suffix.id = 'suffix';
      }
    }

    function preview(value) {
      const bounded = clamp(value), nearest = Math.round(bounded);
      const changed = nearest !== target;
      position = reduced.matches ? nearest : bounded;
      show(nearest);
      if (changed) {
        if (drag) {
          drag.changed = true;
          drag.restedAt = null;
        }
        const year = toYear(nearest);
        host.setAttribute('aria-valuenow',String(year));
        host.setAttribute('aria-valuetext',(year < 0 ? '公元前' : '公元') + Math.abs(year) + '年');
        onPreview?.(year);
      }
    }

    function coast(now) {
      const run = glide;
      timer = 0;
      const t = Math.min(1, (now - run.start) / run.duration);
      // Cubic ease-out starts at the finger's release speed and ends on an exact year.
      preview(run.from + (run.to - run.from) * (1 - (1 - t) ** 3));
      if (glide !== run) return;
      if (t < 1) timer = requestAnimationFrame(coast);
      else {
        glide = null;
        onChange(toYear(run.to));
      }
    }

    function movePointer(y, time) {
      const pixels = drag.y - y;
      if (!pixels) return;
      const elapsed = Math.max(8, time - drag.time);
      const speed = Math.abs(pixels) / elapsed;
      // Slow movements keep the one-year detent. A brisk touch covers more years per cm.
      const gain = drag.touch ? 1 + Math.min(4, Math.max(0, speed - .45) * 2.4) : 1;
      drag.value = clamp(drag.value + pixels * gain / 26);
      drag.pixelSpeed = speed;
      if (Math.abs(y - drag.startY) > 5) drag.edge = 0;
      drag.y = y;
      drag.time = time;
      if (elapsed > 100) drag.samples.length = 0;
      drag.samples.push({time, value:drag.value});
      while (drag.samples.length > 1 && drag.samples[1].time <= time - 90) drag.samples.shift();
    }

    function previewPointer(e) {
      const before = drag.value;
      const samples = e.getCoalescedEvents?.() || [];
      for (const point of samples) movePointer(point.clientY,point.timeStamp);
      movePointer(e.clientY,e.timeStamp);
      if (drag.value !== before) preview(drag.value);
    }

    function releaseCapture() {
      const pointerId = drag?.id;
      clearTimeout(drag?.holdTimer);
      drag = null;
      host.classList.remove('is-dragging');
      if (pointerId !== undefined && host.hasPointerCapture(pointerId)) host.releasePointerCapture(pointerId);
    }

    function cancel() {
      if (!drag && !glide) return;
      stopAnimation();
      glide = null;
      releaseCapture();
    }

    host.addEventListener('pointerdown', e => {
      if (target === undefined || drag || !e.isPrimary || e.button !== 0) return;
      const moving = !!glide;
      stopAnimation();
      glide = null;
      const edge = e.target === before ? -1 : e.target === after ? 1 : 0;
      drag = {id:e.pointerId, edge, startY:e.clientY, touch:e.pointerType !== 'mouse', changed:moving, value:position,
        y:e.clientY, time:e.timeStamp, samples:[{time:e.timeStamp, value:position}]};
      host.focus({preventScroll:true});
      host.setPointerCapture(e.pointerId);
      host.classList.add('is-dragging');
    });
    function inspectYear() {
      if (!drag?.changed || drag.restedAt === target) return;
      drag.restedAt = target;
      onChange(toYear(target));
    }
    host.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      const before = target, value = drag.value;
      previewPointer(e);
      if (!drag || value === drag.value || !drag.changed || drag.restedAt === target) return;
      clearTimeout(drag.holdTimer);
      if (!drag.touch && before !== target && drag.pixelSpeed <= .65) inspectYear();
      else drag.holdTimer = setTimeout(inspectYear,220);
    });
    function finishPointer(e, allowGlide) {
      if (drag?.id !== e.pointerId) return;
      if (allowGlide) previewPointer(e);
      const gesture = drag;
      releaseCapture();
      // A short tap on either neighbouring year moves exactly one step.
      if (allowGlide && gesture.edge && !gesture.changed) {
        const next = clamp(target + gesture.edge);
        if (next !== target) onChange(toYear(next));
        return;
      }
      const recent = gesture.samples[0];
      const elapsed = Math.max(8, e.timeStamp - recent.time);
      const speed = (gesture.value - recent.value) / elapsed;
      if (allowGlide && gesture.touch && !reduced.matches && e.timeStamp - gesture.time < 90 && Math.abs(speed) >= .024) {
        const travel = Math.sign(speed) * Math.min(150, Math.abs(speed) * 230);
        const to = clamp(Math.round(gesture.value + travel));
        if (to !== target) {
          const duration = Math.min(900, 3 * Math.abs(to - gesture.value) / Math.abs(speed));
          glide = {from:gesture.value, to, start:performance.now(), duration};
          timer = requestAnimationFrame(coast);
          onTarget?.(toYear(to));
          return;
        }
      }
      settle();
      if (gesture.changed && gesture.restedAt !== target) onChange(toYear(target));
    }
    host.addEventListener('pointerup', e => finishPointer(e,true));
    host.addEventListener('lostpointercapture', e => finishPointer(e,false));
    host.addEventListener('pointercancel', e => {
      if (drag?.id !== e.pointerId) return;
      cancel();
      position = committed;
      show(committed);
      onPreview?.(null);
    });

    return {
      cancel,
      setYear(year) {
        if (!Number.isInteger(year) || year === 0 || year < min || year > max) return;
        const next = committed = toPosition(year);
        if (drag && next === target) return;
        cancel();
        if (next === target) {settle(); return;}
        const adjacent = Math.abs(next - target) === 1 && !reduced.matches;
        if (!adjacent) {
          stopAnimation();
          position = next;
        }
        show(next);
        if (adjacent) settle();
      }
    };
  };
})();
