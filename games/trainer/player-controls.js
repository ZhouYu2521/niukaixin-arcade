// Shared menu controls. Browsers expose a standard pad after its first button press.
const battle=document.querySelector('#board');
const root=new URL(battle?'../':'./',location.href);
const music=new Audio();
music.loop=true;music.preload='none';
let track,activated=false;
function preference(key,fallback){
  try{return localStorage.getItem('dugou.'+key)??fallback}catch{return fallback}
}
function syncMusic(){
  music.volume=Math.min(1,Math.max(0,Number(preference('volume.0',100))/100))*.55;
  if(!activated||document.hidden||music.volume===0){music.pause();return}
  if(music.paused)music.play().catch(()=>{});
}
function playTrack(name){
  if(name!==track){track=name;music.src=new URL('original/src/audio/soundtrack/'+name,root)}
  syncMusic();
}
playTrack(battle?'stage'+Math.max(1,Math.min(6,Number(new URLSearchParams(location.search).get('stage'))||1))+'.mp3':'mainmenu.ogg');
for(const event of ['pointerdown','keydown'])document.addEventListener(event,()=>{activated=true;syncMusic()},{capture:true});
document.addEventListener('input',()=>queueMicrotask(syncMusic));
document.addEventListener('visibilitychange',syncMusic);
window.addEventListener('pagehide',()=>music.pause());
window.addEventListener('pageshow',syncMusic);
window.addEventListener('storage',syncMusic);
document.addEventListener('trainer-music',e=>playTrack(e.detail));
let previous=[],frame=0,nextMove=0,nextFieldMove=0;
function padLoop(now){
  const pad=Array.from(navigator.getGamepads?.()??[]).find(p=>p?.mapping==='standard');
  if(!pad){previous=[];frame=0;return}
  const down=pad.buttons.map(b=>b.pressed);
  const scope=document.querySelector('dialog[open]')??document;
  const child=scope.querySelector('iframe')?.contentDocument;
  const area=child??scope;
  const targets=[...area.querySelectorAll('button:enabled,a[href],select,input:not([type=hidden]),[tabindex="0"]')].filter(el=>el.getClientRects().length&&!el.closest('[hidden],[inert]'));
  const focus=(child??document).activeElement;
  const direction=[down[12]||pad.axes[1]<-.55,down[13]||pad.axes[1]>.55,down[14]||pad.axes[0]<-.55,down[15]||pad.axes[0]>.55].findIndex(Boolean);
  if(direction<0)nextMove=0;
  else if(now>=nextMove&&targets.length){
    nextMove=now+200;
    const step=direction===0||direction===2?-1:1;
    if(focus?.matches('select')&&direction<2){
      focus.selectedIndex=Math.max(0,Math.min(focus.length-1,focus.selectedIndex+step));focus.dispatchEvent(new Event('change',{bubbles:true}));
    }else if(focus?.type==='range'&&direction>=2){
      if(step>0)focus.stepUp();else focus.stepDown();focus.dispatchEvent(new Event('input',{bubbles:true}));
    }else targets[(Math.max(-1,targets.indexOf(focus))+step+targets.length)%targets.length].focus();
  }
  const axes=pad.axes;
  if(battle&&focus?.closest('#actors')&&now>=nextFieldMove){
    const dx=axes[2]??0,dy=axes[3]??0;
    if(Math.max(Math.abs(dx),Math.abs(dy))>.55){
      const key=Math.abs(dx)>Math.abs(dy)?(dx<0?'ArrowLeft':'ArrowRight'):(dy<0?'ArrowUp':'ArrowDown');
      focus.dispatchEvent(new KeyboardEvent('keydown',{key,code:key,bubbles:true,cancelable:true}));nextFieldMove=now+110;
    }
  }
  if(down[2]&&!previous[2]&&focus?.matches('[data-core]'))focus.dispatchEvent(new KeyboardEvent('keydown',{key:'F10',code:'F10',shiftKey:true,bubbles:true,cancelable:true}));
  if(down[0]&&!previous[0]){activated=true;syncMusic();(targets.includes(focus)?focus:targets[0])?.click()}
  if(down[1]&&!previous[1]||down[9]&&!previous[9]){
    const target=child??document;
    const esc=new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true});
    if(target.dispatchEvent(esc)&&scope.open)scope.requestClose?.();
  }
  previous=down;frame=requestAnimationFrame(padLoop);
}
function startPad(){if(!frame)frame=requestAnimationFrame(padLoop)}
window.addEventListener('gamepadconnected',startPad);startPad();
