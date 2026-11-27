/* Touch-only tactile cues. No delayed playback, audio dependency or simulation changes. */
(() => {
  'use strict';
  const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),recent=new Map(),budget=[];
  let enabled=true,touch=false,busyUntil=0,priority=0,played=0,lastEvent=null;
  try{enabled=localStorage.getItem('kaika.haptics.enabled')!=='0';}catch{}
  const cue=(pattern,priority,gap,group)=>({pattern,priority,gap,group});
  const weapons={
    reverse:cue([6,16,12],4,180,'combat'),silk:cue([4,22,8],4,180,'combat'),
    jump:cue([6,10,6],3,150,'combat'),katana:cue([5,18,18],5,220,'combat'),
    finisher:cue([12,28,28],6,500,'combat'),snake:cue(5,1,180,'combat')
  };
  function profile(kind,options){
    if(kind==='button')return options.variant==='confirm'?cue([6,14,8],3,90,'ui'):options.variant==='main'?cue(10,3,90,'ui'):options.variant==='toggle'?cue(7,2,75,'ui'):options.variant==='danger'?cue([8,18,6],3,120,'ui'):cue(5,2,75,'ui');
    if(kind==='hit')return options.broken?cue([10,12,16],4,160,'combat'):options.critical?cue(14,3,140,'combat'):options.weak?cue(4,1,140,'combat'):cue(8,1,140,'combat');
    if(kind==='weapon')return weapons[options.weapon]||null;
    if(kind==='reveal'){
      const q=options.quality;
      return q===2?cue(10,5,750,'reveal'):q===3?cue([8,20,12],6,1000,'reveal'):q===4?cue([10,24,18,26,24],7,1400,'reveal'):q===5?cue([12,24,18,24,30],8,1600,'reveal'):null;
    }
    return ({enter:cue([5,80,5,90,8,92,12],3,800,'enter'),frenzy:cue([8,20,16],6,900,'frenzy'),evolve:cue([12,24,24],9,1500,'evolve'),'round-end':cue([8,28,12],5,1000,'round-end')})[kind]||null;
  }
  function supported(){return typeof globalThis.navigator?.vibrate==='function';}
  function stop(){
    if(busyUntil>performance.now()){try{globalThis.navigator?.vibrate?.(0);}catch{}}
    busyUntil=0;priority=0;
  }
  function play(kind,options={}){
    const nav=globalThis.navigator;
    if(!enabled||!touch||document.hidden||motion?.matches||!supported()||nav.userActivation?.hasBeenActive===false)return false;
    const spec=profile(kind,options);if(!spec)return false;
    const now=performance.now(),last=recent.get(spec.group);
    if(last&&now-last.at<spec.gap&&spec.priority<=last.priority)return false;
    if(now<busyUntil&&spec.priority<=priority)return false;
    while(budget.length&&now-budget[0].at>=1000)budget.shift();
    const pattern=Array.isArray(spec.pattern)?spec.pattern:[spec.pattern],on=pattern.reduce((n,v,i)=>n+(i%2?0:v),0);
    // Ordinary hit spam cannot consume the attention reserved for a rare reveal.
    if(budget.reduce((n,v)=>n+v.on,0)+on>(spec.priority>=7?210:150))return false;
    try{
      if(nav.vibrate(spec.pattern)===false)return false;
      busyUntil=now+pattern.reduce((n,v)=>n+v,0);priority=spec.priority;
      recent.set(spec.group,{at:now,priority});budget.push({at:now,on});played++;
      lastEvent={kind,variant:options.variant||null,weapon:options.weapon||null,quality:options.quality??null,pattern:pattern.slice(),at:now};
      return true;
    }catch{return false;}
  }
  function effect(name){
    if(name.startsWith('weapon_'))return play('weapon',{weapon:name.slice(7)});
    if(name==='frenzy_on')return play('frenzy');
    return false;
  }
  document.addEventListener('pointerdown',event=>{
    if(event.isTrusted===false)return;
    touch=event.pointerType==='touch'||event.pointerType==='pen';
    if(!touch)stop();
  },{capture:true,passive:true});
  const controlSelector='button,[role="button"],input[type="button"],input[type="submit"],a[href]';
  document.addEventListener('click',event=>{
    if(event.isTrusted!==true||!touch)return;
    const button=event.composedPath?.().find(node=>node.matches?.(controlSelector))||event.target?.closest?.(controlSelector);
    if(!button||button.disabled||button.getAttribute('aria-disabled')==='true'||button.closest('[inert]')||button.matches('.kk-launch-start'))return;
    const explicit=button.dataset?.hapticKind||button.dataset?.fxKind;
    const variant=explicit==='danger'||/清空|出售|卖出|删除/.test(button.textContent)?'danger':
      /确认|收下|完成|装备|卸下/.test(button.textContent)?'confirm':
      button.matches('.start-button,.kk-primary,.skill-buy,.upgrade-buy,[data-buy]')?'main':
      button.matches('[role="tab"],.nav,.collection-tabs button,[aria-pressed],#soundBtn,.kk-launch-sound')?'toggle':'tap';
    // Run after the action: pause/start may stop ongoing vibration and purchases may
    // disable or replace their own button. Capture eligibility before those changes.
    queueMicrotask(()=>play('button',{variant}));
  },{capture:true});
  document.addEventListener('keydown',()=>{touch=false;stop();},{capture:true});
  document.addEventListener('pointermove',event=>{if(touch&&event.isTrusted!==false&&event.pointerType==='mouse'){touch=false;stop();}},{capture:true,passive:true});
  document.addEventListener('pointercancel',stop,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){touch=false;stop();}});
  globalThis.addEventListener('blur',()=>{touch=false;stop();});
  globalThis.addEventListener('pagehide',stop);
  motion?.addEventListener?.('change',()=>{if(motion.matches)stop();});
  globalThis.PackHaptics={play,effect,stop,set(on){enabled=!!on;if(!enabled)stop();try{localStorage.setItem('kaika.haptics.enabled',enabled?'1':'0');}catch{}},
    get status(){return{enabled,supported:supported(),touch,played,busy:performance.now()<busyUntil,lastEvent};}};
})();
