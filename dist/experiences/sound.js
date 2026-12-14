(() => {
  'use strict';

  const scenes = {
    cover:     {wind: .19, grass: .021, river: 0,    cue: 'chime'},
    frontier:  {wind: .19, grass: .026, river: 0,    cue: 'gust'},
    departure: {wind: .11, grass: .012, river: 0,    cue: 'hooves'},
    steppe:    {wind: .29, grass: .052, river: 0,    cue: 'gust'},
    dayuan:    {wind: .10, grass: .021, river: .075, cue: 'birds'},
    bactria:   {wind: .08, grass: .012, river: .15,  cue: 'birds'},
    return:    {wind: .08, grass: .008, river: 0,    cue: 'bell'},
    report:    {wind: .043,grass: .004, river: 0,    cue: 'chime'},
    secondMission:{wind:.14,grass:.02, river: 0,    cue: 'hooves'},
    wusun:     {wind: .18, grass: .04,  river: .03,  cue: 'birds'},
    reception: {wind: .07, grass: .006, river: 0,    cue: 'bell'},
    trade:     {wind: .15, grass: .027, river: 0,    cue: 'hooves'},
    jingzhou:  {wind: .14, grass: .018, river: .13,  cue: 'birds'},
    changban:  {wind: .17, grass: .024, river: 0,    cue: 'hooves'},
    alliance:  {wind: .05, grass: .003, river: .04,  cue: 'gust'},
    flotilla:  {wind: .13, grass: .015, river: .13,  cue: 'gust'},
    meeting:   {wind: .17, grass: .024, river: .15,  cue: 'birds'},
    light:     {wind: .25, grass: .051, river: .13,  cue: 'gust'},
    rain:      {wind: .21, grass: .045, river: .22,  cue: 'gust'},
    current:   {wind: .12, grass: .014, river: .17,  cue: 'birds'},
    siege:     {wind: .16, grass: .025, river: .10,  cue: 'gust'},
    divide:    {wind: .13, grass: .033, river: .135, cue: 'bell'},
    pisa:      {wind: .09, grass: .008, river: 0,    cue: 'bell'},
    padua:     {wind: .04, grass: .006, river: 0,    cue: 'birds'},
    venice:    {wind: .13, grass: .002, river: .12,  cue: 'gust'},
    venus:     {wind: .03, grass: .003, river: 0,    cue: 'chime'},
    dialogue:  {wind: .08, grass: .004, river: 0,    cue: 'gust'},
    trial:     {wind: .03, grass: .003, river: 0,    cue: 'bell'},
    arcetri:   {wind: .08, grass: .009, river: 0,    cue: 'birds'},
    rooftop:   {wind: .13, grass: .012, river: 0,    cue: 'bell'},
    moonlight: {wind: .04, grass: .004, river: 0,    cue: 'chime'},
    lights:    {wind: .08, grass: .009, river: 0,    cue: 'gust'},
    satellites:{wind: .03, grass: .003, river: 0,    cue: 'chime'},
    messenger: {wind: .09, grass: .009, river: 0,    cue: 'bell'}
  };
  const random = (from, to) => from + Math.random() * (to - from);

  function createMix(context) {
    const master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    master.gain.setTargetAtTime(.68, context.currentTime, .35);

    // All textures share this short, locally generated stereo noise source.
    const noise = context.createBuffer(2, 6 * 24000, 24000);
    for (let channel = 0; channel < 2; channel++) {
      const samples = noise.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);
    }
    function texture(hz, rate, depth) {
      const source = context.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      source.playbackRate.value = random(.8, 1.1);
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = hz;
      filter.Q.value = .8;
      const drift = context.createOscillator();
      drift.frequency.value = rate;
      const range = context.createGain();
      range.gain.value = hz * depth;
      drift.connect(range).connect(filter.frequency);
      const level = context.createGain();
      level.gain.value = 0;
      source.connect(filter).connect(level).connect(master);
      drift.start();
      source.start(0, random(0, 5));
      return level.gain;
    }
    const beds = {
      wind: texture(195, .072, .53),
      grass: texture(1360, .137, .48),
      river: texture(720, .36, .13)
    };
    let accents;
    function change(scene) {
      const now = context.currentTime;
      for (const [name, gain] of Object.entries(beds)) gain.setTargetAtTime(scene[name], now, .41);
      // Short-lived cues may still be ringing as the picture dissolves.
      if (accents) accents.gain.setTargetAtTime(0, now, .14);
      accents = context.createGain();
      accents.connect(master);
    }
    function sound(time, length, hz, endHz, volume, attack, noisy = false) {
      const source = noisy ? context.createBufferSource() : context.createOscillator();
      let output = source;
      if (noisy) {
        source.buffer = noise;
        output = context.createBiquadFilter();
        output.type = 'bandpass';
        output.Q.value = 1.3;
        source.connect(output);
      }
      output.frequency.setValueAtTime(hz, time);
      output.frequency.exponentialRampToValueAtTime(endHz, time + length);
      const envelope = context.createGain();
      envelope.gain.setValueAtTime(0, time);
      envelope.gain.linearRampToValueAtTime(volume, time + attack);
      envelope.gain.exponentialRampToValueAtTime(.00001, time + length);
      output.connect(envelope).connect(accents);
      if (noisy) source.start(time, random(0, 2));
      else source.start(time);
      source.stop(time + length);
    }
    function cue(kind) {
      const t = context.currentTime + .04;
      if (kind === 'hooves') {
        // Two groups of four footfalls, with a softer heel after each impact.
        for (let i = 0; i < 8; i++) {
          const beat = t + i * .27 + (i % 2) * .038 + random(0, .018);
          const weight = random(.6, 1);
          sound(beat, .18, 165, 72, .046 * weight, .004);
          sound(beat + .014, .13, 740, 300, .31 * weight, .003, true);
        }
      } else if (kind === 'gust') {
        sound(t, 3.8, 320, 670, .21, .92, true);
      } else if (kind === 'birds') {
        const pitch = random(1780, 2260);
        sound(t, .26, pitch, pitch * 1.38, .009, .065);
        sound(t + .21, .37, pitch * 1.25, pitch * .73, .007, .052);
      } else {
        const pitch = kind === 'bell' ? 196 : 523.25;
        sound(t, 4.8, pitch, pitch, .031, .016);
        sound(t, 2.7, pitch * 2.73, pitch * 2.73, .009, .009);
        sound(t, 1.4, pitch * 4.17, pitch * 4.17, .004, .008);
      }
    }
    return {change, cue, fade: () => master.gain.setTargetAtTime(0, context.currentTime, .022)};
  }

  window.createSceneSound = () => {
    let context, mix, timer, scene = scenes.cover;
    let paused = false, revision = 0;
    const silent = () => paused || document.hidden;
    function playCue() {
      if (!mix || silent()) return;
      mix.cue(scene.cue);
      timer = setTimeout(playCue, random(9000, 18000));
    }
    function setScene(id) {
      const next = scenes[id] || scenes.cover;
      if (next === scene) return;
      scene = next;
      if (!mix) return;
      clearTimeout(timer);
      mix.change(scene);
      if (!silent()) timer = setTimeout(playCue, 760);
    }
    // Suspending the context also freezes any hoofbeats already scheduled on the audio clock.
    async function sync(delay) {
      const current = context, request = ++revision;
      clearTimeout(timer);
      if (!current) return;
      if (silent()) await current.suspend();
      else await current.resume();
      if (request === revision && context === current && !silent()) {
        clearTimeout(timer);
        timer = setTimeout(playCue, delay);
      }
    }
    function visibility() {
      return sync(2200).catch(() => {});
    }
    function setPaused(value) {
      if (paused === Boolean(value)) return;
      paused = Boolean(value);
      return sync(760).catch(() => {});
    }
    function disable() {
      if (!context) return;
      document.removeEventListener('visibilitychange', visibility);
      clearTimeout(timer);
      const previous = context;
      mix?.fade();
      mix = context = null;
      setTimeout(() => previous.close().catch(() => {}), 150);
    }
    async function enable(id) {
      setScene(id);
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return false;
      let current;
      try {
        current = context ||= new Engine();
        if (!mix) {
          mix = createMix(current);
          mix.change(scene);
          document.addEventListener('visibilitychange', visibility);
        }
        await sync(760);
        return current === context;
      } catch {
        if (current === context) disable();
        return false;
      }
    }
    return {enable, setScene, setPaused, disable};
  };
})();
