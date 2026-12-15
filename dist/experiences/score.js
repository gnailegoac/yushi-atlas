(() => {
  'use strict';
  // Some WebKit ports can play MPEG audio but do not expose Web Audio.
  // Start loading inside the tap and keep all stems silent until the first
  // frame is ready. The voice track is then the film's playback clock.
  function nativeScore(film,tracks,warn){
    let request=0,waiting=false,lead,active=[],nextCheck=0;
    function stop(){
      ++request;waiting=false;lead=undefined;active=[];
      for(const track of tracks)track.player?.pause();
    }
    function mute(name,muted){
      const track=tracks.find(t=>t.name===name);
      track.enabled=!muted;
      if(lead&&track.player)track.player.muted=muted;
    }
    async function play(seconds,pictureReady){
      stop();
      const revision=request;
      waiting=true;
      const starts=tracks.map(async track=>{
        const key=film+'-'+track.name;
        const audio=track.player??=new window.Audio(window.ATLAS_AUDIO?.[key]||'./audio/'+key+'.mp3');
        if(audio.error)audio.load();
        audio.muted=true;
        audio.currentTime=seconds;
        await audio.play();
        return track;
      });
      let timer;
      try{
        const [result]=await Promise.all([Promise.race([
          Promise.allSettled(starts),new Promise((_,reject)=>{timer=setTimeout(reject,18000);})
        ]),pictureReady]);
        if(request!==revision)return;
        active=result.filter(r=>r.status==='fulfilled').map(r=>r.value);
        if(!active.length)throw Error('No playable audio');
        for(const track of active){
          track.player.currentTime=seconds;
          track.player.muted=!track.enabled;
        }
        lead=active[0].player;nextCheck=seconds+.45;
        if(lead!==tracks[0].player)warn('配音加载失败，请暂停后重试。');
      }catch{
        if(request===revision){stop();warn('声音暂时不可用，请暂停后重试。');}
      }finally{
        clearTimeout(timer);
        if(request===revision)waiting=false;
      }
    }
    return {play,stop,mute,get waiting(){return waiting;},get time(){
      if(!lead)return undefined;
      const t=lead.currentTime;
      if(t>=nextCheck){
        nextCheck=t+.45;
        for(const {player} of active){
          if(player!==lead&&!player.seeking&&Math.abs(player.currentTime-t)>.105)player.currentTime=t;
        }
      }
      return lead.ended?Math.ceil(t):t;
    }};
  }
  // All stems and the camera share one clock. Recreate sources after a seek,
  // retaining the decoded buffers, even when one of the stems is muted.
  window.createFilmScore = function (film, warn, {effects=false}={}) {
    const Engine=window.AudioContext || window.webkitAudioContext;
    const tracks=(effects?['voice','music','foley']:['voice','music']).map(name=>({name,enabled:true}));
    if(!Engine&&window.Audio)return nativeScore(film,tracks,warn);
    let context, origin, request=0, waiting=false;
    async function decode(track) {
      const key=film+'-'+track.name;
      const abort=new AbortController();
      const timeout=setTimeout(()=>abort.abort(),18000);
      try {
        const response=await fetch(window.ATLAS_AUDIO?.[key] || './audio/'+key+'.mp3',{signal:abort.signal});
        if(!response.ok)throw Error(response.status);
        track.buffer=await context.decodeAudioData(await response.arrayBuffer());
        track.gain=context.createGain();
        track.gain.gain.value=Number(track.enabled);
        track.gain.connect(context.destination);
      } catch {
        warn(({voice:'中文解说',music:'背景音乐',foley:'动作音效'})[track.name]+'暂时无法载入');
      } finally {
        clearTimeout(timeout);
      }
    }
    function stop() {
      ++request;
      waiting=false;
      origin=undefined;
      for(const track of tracks) {
        track.source?.stop();
        track.source?.disconnect();
        track.source=null;
      }
    }
    function mute(name, muted) {
      const track=tracks.find(item=>item.name===name);
      track.enabled=!muted;
      track.gain?.gain.setTargetAtTime(Number(!muted),context.currentTime,.015);
    }
    async function play(seconds,pictureReady) {
      stop();
      if(!Engine)return;
      const revision=request;
      waiting=true;
      let timer;
      try {
        context ||= new Engine();
        // Resume directly within the play gesture, including on iOS.
        const resume=context.resume();
        const loading=Promise.all(tracks.map(track=>{
          if(track.buffer)return;
          // A cancelled seek can share the in-flight fetch. A failed stem
          // is retried on the next play, without redecoding good tracks.
          return track.loading??=decode(track).finally(()=>{track.loading=null;});
        }));
        // Keep the audio context tied to the tap, but do not start a word
        // until the first frame of the requested shot is ready to present.
        await Promise.all([loading,pictureReady,Promise.race([resume,new Promise((_,reject)=>{
          timer=setTimeout(reject,3500);
        })])]);
        if(revision!==request)return;
        const when=context.currentTime;
        for(const track of tracks) {
          if(!track.buffer || seconds>=track.buffer.duration)continue;
          const source=track.source=context.createBufferSource();
          source.buffer=track.buffer;
          source.connect(track.gain);
          source.start(when,seconds);
        }
        if(tracks.some(track=>track.source))origin=when-seconds;
      } catch {
        if(revision===request) {
          stop();
          warn('声音暂时不可用，暂停后点播放可重试');
        }
      } finally {
        clearTimeout(timer);
        if(revision===request)waiting=false;
      }
    }
    return {play,stop,mute,get waiting(){return waiting;},
      get time(){return origin===undefined?undefined:context.currentTime-origin;}};
  };
})();
