import {OriginalSlotLuckyNail,OriginalSlotRespin,updateReelMotion} from './original-nail.js';
import {codes,faces,generator} from './forest-reels.js?v=move-category-1';
import {face} from './forest-motion.js';
import {slotSound,stopSlotSound} from './forest-slot-audio.js';
import {playStopSparks} from './forest-slot-fx.js';

function controls(slot){
 const respin=new OriginalSlotRespin(slot,()=>false);
 return {respin,nail:new OriginalSlotLuckyNail(slot,respin,()=>false)};
}
export function beginNail(grid,candidates,chance,paid,bank,goldenCell){
 const slot={...bank,cols:3,grid:[0,3,6].map(i=>grid.slice(i,i+3).map(f=>codes[f])),spin:{active:false},result:{},
   reels:Array.from({length:3},()=>({spinning:false})),_coreSpinMods:{jokerChance:chance,goldenCell},generator};
 const {respin,nail}=controls(slot);
 if(!nail.beginAuto(candidates))throw Error('幸运钉无法开始停轴');
 respin.beforeMotion(0);delete slot.generator;
 return {slot,paid};
}
export function nailColumn(pending){return pending.slot._luckyNail.col-1}
export function stopNail(pending){
 const {slot}=pending;
 return controls(slot).nail.requestStop();
}
export function runNail(pending,images,clock){
 const {slot}=pending,col=nailColumn(pending),reel=slot.reels[col];
 // JSON 存档会把 Infinity 写成 null。幸运钉一直转到玩家按停。
 reel.stopAt=Infinity;
 const selected=slot._luckyNail.selected;
 const locked=selected.lockedCells.map(({row,col})=>images[(row-1)*3+col-1].parentElement);
 for(const cell of locked)cell.classList.add('nail-locked');
 const moving=[0,1,2].map(r=>{
   const img=images[3*r+col],incoming=img.cloneNode();incoming.alt='';incoming.setAttribute('aria-hidden','true');
   img.classList.remove('gold-symbol');incoming.classList.remove('gold-symbol');img.parentElement.append(incoming);return {img,incoming};
 });
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const at=index=>faces[reel.strip[((index%reel.stripLen)+reel.stripLen)%reel.stripLen+1]];
 const host={reels:slot.reels,spin:slot.spin,onImpact:()=>{
   playStopSparks(images[0].closest('#board'),col,clock);
   slotSound('reelstop',1.35);
 },isHammerFateTimedOut:()=>false};
 let last=clock.now(),lastStep;
 slotSound('rolling',.85,true);
 return new Promise(resolve=>{
   function tick(){
     const now=clock.now(),dt=Math.min(.065,Math.max(0,(now-last)/1000));last=now;
     if(!clock.active()&&!document.hidden&&updateReelMotion(host,dt)){
       const grid=slot.grid.flat().map(code=>faces[code]);
       moving.forEach(({img,incoming},r)=>{
         grid[r*3+col]=faces[reel.finalSymbols[r]];img.src=face(grid[r*3+col]);
         img.style.removeProperty('transform');incoming.remove();
       });
       for(const cell of locked)cell.classList.remove('nail-locked');
       stopSlotSound('rolling');resolve(grid);return;
     }
     const pos=reduced.matches?Math.round(reel.pos):reel.pos,step=Math.floor(pos);
     moving.forEach(({img,incoming},r)=>{
       const index=reel.stripStart-1+r-step,dy=Math.round((pos-step)*img.parentElement.offsetHeight);
       if(step!==lastStep){img.src=face(at(index));incoming.src=face(at(index-1))}
       img.style.transform='translateY('+dy+'px)';incoming.style.transform='translateY('+(dy-img.parentElement.offsetHeight)+'px)';
     });
     lastStep=step;requestAnimationFrame(tick);
   }
   tick();
 });
}
