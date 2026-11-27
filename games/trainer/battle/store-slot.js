import {originalShopSlotPresentation} from './original-shop-slot.js';

// Use each forest sprite's own alpha with OriginalFiremanEffectsData's 2px square neighbourhood.
export function paintStoreSlot(button,grade='C'){
 if(button.dataset.rarity===grade)return;
 button.dataset.rarity=grade;
}

// The native hit test uses the unscaled button rectangle. Only the artwork lifts.
export function bindStoreSlotHover(button,onEnter,onLeave){
 const kind=button.dataset.slotKind??'sell';
 const ui={itemShop:{slots:{hover:{liftPx:4}}}};
 let pointer,frame,hard=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(){
   frame=0;
   if(!button.isConnected)return;
   const parent=button.offsetParent;
   if(!parent)return;
   const box=parent.getBoundingClientRect(),scale=box.width/parent.offsetWidth;
   const width=button.offsetWidth*scale,height=button.offsetHeight*scale;
   const p=pointer?{x:(pointer.x-box.left-button.offsetLeft*scale)*52/width,
     y:(pointer.y-box.top-button.offsetTop*scale)*75/height}:{x:-9999,y:-9999};
   if(!pointer&&button.matches(':focus-visible')){p.x=26;p.y=37}
   const plan=originalShopSlotPresentation(ui,kind,1,{x:0,y:0,w:52,h:75},p,button.disabled);
   const changed=hard!==plan.state.hard;hard=plan.state.hard;
   button.toggleAttribute('data-slot-outline',Boolean(plan.outline));
   button.style.setProperty('--slot-lift',reduced.matches?'0%':plan.rect.y/75*100+'%');
   if(changed)(hard?onEnter:onLeave)?.();
   if(Math.abs(plan.state.u-Number(hard))>.001)frame=requestAnimationFrame(draw);
 }
 function update(){cancelAnimationFrame(frame);draw()}
 button.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){pointer={x:e.clientX,y:e.clientY};update()}});
 button.addEventListener('pointerleave',()=>{pointer=undefined;update()});
 button.addEventListener('focus',()=>{if(button.matches(':focus-visible')){pointer=undefined;update()}});
 button.addEventListener('blur',update);
}
