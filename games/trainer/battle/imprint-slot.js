import {uiArt,uiFilm} from './ui-pixel-fx.js';
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const palettes=new Set(['advanced','rare','special','legendary']);
const animated=new Set();
let frame;
function draw(now){
 frame=undefined;
 for(const entry of animated){
   if(!entry.node.isConnected){animated.delete(entry);continue}
   entry.paint(reduced.matches?.8:now/1000);
 }
 if(animated.size&&!reduced.matches)frame=requestAnimationFrame(draw);
}
reduced.addEventListener('change',()=>{if(animated.size&&frame===undefined)frame=requestAnimationFrame(draw)});
function slotPainter(key,original,className){
 return function paint(parent,grade){
   const old=parent.querySelector(':scope > .'+className);
   if(old?.dataset.grade===grade)return;
   if(old){if(old.animationEntry)animated.delete(old.animationEntry);old.remove()}
   const type=({r:'rare',l:'legendary',legend:'legendary',p:'prism'})[grade?.toLowerCase()]??grade?.toLowerCase();
   if(!palettes.has(type)&&type!=='prism')return;
   const node=document.createElement('span');node.className=className;node.dataset.grade=grade;node.setAttribute('aria-hidden','true');
   const url=type==='prism'?new URL(original,import.meta.url).href:uiArt(key+'-'+type);
   node.style.background='url("'+url+'") center / 100% 100% no-repeat';
   parent.prepend(node);
   if(type==='prism'){
     const glint=document.createElement('i');glint.style.cssText='position:absolute;inset:0;mask:url("'+url+'") center/100% 100% no-repeat';
     node.append(glint);node.animationEntry={node,paint:uiFilm(glint,'foil')};
     animated.add(node.animationEntry);if(frame===undefined)draw(performance.now());
   }
 };
}
export const setImprintSlot=slotPainter('imprint','../original/src/sprites/background/mainbackground/Imprintslot.png','imprint-material');
export const setMeterSlot=slotPainter('meter','./forest/meter/dpsslot.png','meter-material');
