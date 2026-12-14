(() => {
  'use strict';
  // Both stems and the camera share one clock. Recreate sources after a seek,
  // retaining the decoded buffers, even when one of the stems is muted.
  window.createFilmScore = function (film, warn) {
    const Engine=window.AudioContext || window.webkitAudioContext;
    const tracks=['voice','music'].map(name=>({name,enabled:true}));
    let context, loading, origin, request=0, waiting=false;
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
        warn((track.name==='voice'?'中文解说':'背景音乐')+'暂时无法载入');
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
    async function play(seconds) {
      stop();
      if(!Engine)return;
      const revision=request;
      waiting=true;
      let timer;
      try {
        context ||= new Engine();
        // Resume directly within the play gesture, including on iOS.
        const resume=context.resume();
        loading ||= Promise.all(tracks.map(decode));
        await Promise.all([loading,Promise.race([resume,new Promise((_,reject)=>{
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
