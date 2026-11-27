/* User-provided music streams separately from short sound effects. */
(() => {
  'use strict';
  const base=new URL('./media/music/',document.currentScript.src),key='kaika.fx.sound';
  const params=new URLSearchParams(location.search),opening=document.body.dataset.launchPreview==='true'||(params.get('launch')!=='0'&&!['#skills','#deck','#collection'].includes(location.hash));
  let enabled=true,scene=opening?'intro':'game',away=false;
  try{enabled=localStorage.getItem(key)!=='0';}catch{}
  const tracks=Object.fromEntries([['intro',.38],['game',.24]].map(([name,volume])=>{
    const audio=new Audio();audio.preload='none';audio.loop=true;audio.volume=0;
    audio.src=new URL(name+'.m4a?v='+(name==='game'?'2':'1'),base).href;
    return [name,{audio,volume,pending:false,frame:0,target:0,abortRetries:0}];
  }));
  const wanted=name=>enabled&&!document.hidden&&!away&&scene===name;
  function stop(track){
    cancelAnimationFrame(track.frame);track.frame=0;track.target=0;
    track.audio.pause();track.audio.volume=0;
  }
  function fade(track,target){
    if(track.target===target&&(track.frame||track.audio.volume===target))return;
    cancelAnimationFrame(track.frame);track.target=target;
    const from=track.audio.volume,start=performance.now();
    function tick(now){
      const k=Math.max(0,Math.min(1,(now-start)/650));track.audio.volume=from+(target-from)*k;
      if(k<1)track.frame=requestAnimationFrame(tick);
      else{track.frame=0;if(!target)track.audio.pause();}
    }
    track.frame=requestAnimationFrame(tick);
  }
  function sync(){
    for(const [name,track] of Object.entries(tracks)){
      if(!wanted(name)){
        if(!enabled||document.hidden||away)stop(track);
        else if(!track.audio.paused)fade(track,0);
        continue;
      }
      if(track.pending)continue;
      if(!track.audio.paused){fade(track,track.volume);continue;}
      track.pending=true;
      // Called synchronously from a real gesture as well as after a scene change.
      // A blocked autoplay is retried on the next gesture, without a popup.
      try{Promise.resolve(track.audio.play()).then(()=>{
        track.pending=false;track.abortRetries=0;if(wanted(name))fade(track,track.volume);else stop(track);
      },error=>{
        track.pending=false;
        // A WebView can keep aborting playback. An unbounded microtask retry
        // starves animation frames and input; allow one retry per interaction.
        if(error?.name==='AbortError'&&wanted(name)){if(track.abortRetries<1){track.abortRetries++;queueMicrotask(sync);}else globalThis.KaikaDiagnostics?.report('music.abort',error);}
      });}catch{track.pending=false;}
    }
  }
  function resetRetries(){for(const track of Object.values(tracks))track.abortRetries=0;}
  function applyEnabled(on){if(enabled!==!!on)resetRetries();enabled=!!on;sync();}
  function setEnabled(on){
    const sound=globalThis.KaikaFX?.Sound;
    if(sound){sound.set(!!on);return;}
    try{localStorage.setItem(key,on?'1':'0');}catch{}
    document.dispatchEvent(new CustomEvent('kaika:sound',{detail:{enabled:!!on}}));
  }
  function setScene(next){
    if(!tracks[next]||scene===next)return;scene=next;
    // Each entrance starts its own theme; backgrounding only pauses its position.
    tracks[next].abortRetries=0;try{tracks[next].audio.currentTime=0;}catch{}sync();
  }
  function bindButton(button){
    const render=()=>{
      const label=enabled?'关闭声音':'开启声音';button.title=label;
      button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(enabled));
      button.innerHTML=enabled
        ?'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="speaker-body" d="M4 9h4l5-4v14l-5-4H4z"/><path class="speaker-wave" d="M16 8.5a5 5 0 0 1 0 7m3-10a9.2 9.2 0 0 1 0 13"/></svg>'
        :'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="speaker-body" d="M4 9h3.5L13 5v6M13 15v4l-5.5-4H4V9"/><path class="speaker-mute" d="m3.5 3.5 17 17"/></svg>';
    };
    button.onclick=()=>setEnabled(!enabled);document.addEventListener('kaika:sound',render);render();
  }
  document.addEventListener('kaika:sound',event=>applyEnabled(event.detail.enabled));
  function fromGesture(){resetRetries();sync();}
  document.addEventListener('pointerdown',fromGesture,{capture:true,passive:true});
  document.addEventListener('keydown',fromGesture,{capture:true});
  document.addEventListener('visibilitychange',sync);
  addEventListener('pagehide',()=>{away=true;sync();});
  addEventListener('pageshow',()=>{away=false;sync();});
  globalThis.PackMusic={setScene,setEnabled,bindButton,get enabled(){return enabled;},get scene(){return scene;},
    get status(){return Object.fromEntries(Object.entries(tracks).map(([name,t])=>[name,{paused:t.audio.paused,pending:t.pending,time:t.audio.currentTime,duration:t.audio.duration,volume:t.audio.volume,loop:t.audio.loop,error:t.audio.error?.code||0}]));}};
  // Autoplay may be allowed for returning players; gestures retry if blocked.
  queueMicrotask(sync);
})();
