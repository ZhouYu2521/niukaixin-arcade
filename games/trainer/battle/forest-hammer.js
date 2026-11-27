import {SlotMachine} from './original-slot-machine.js';
import {OriginalSlotRespin} from './original-nail.js';
import {codes,faces,generator,nativeGold} from './forest-reels.js?v=move-category-1';
import {face} from './forest-motion.js';
import {slotSound,stopSlotSound} from './forest-slot-audio.js';
import {playStopSparks} from './forest-slot-fx.js';

const hooks={stoneActive:()=>false,reportSpin(){},globalWaveTimer(){},hammerConsume:()=>true,
  hammerTiming:{accelTime:.12,impactAmp:.34,impactDur:.24,settleTime:.11,stopSfxPitch:1.2,stopSfxVolumeMul:1.25,vmax:8}};
const machine=()=>new SlotMachine({slot:{rows:3,cols:3}},generator,hooks);
export function beginHammer(state,forced,chance,paid,guarantee,bannedSymbol){
  const slot=machine();
  slot.grid=[0,3,6].map(i=>state.grid.slice(i,i+3).map(s=>codes[s]));
  slot._coreSpinMods={bannedSymbol,hammerFate:true,hammerFateWaveId:state.round,jokerChance:chance,goldenCell:nativeGold(state.goldCell),
    forceCells:[...forced].map(([i,s])=>({row:1+Math.floor(i/3),col:1+i%3,symbol:codes[s]}))};
  slot.forceWinOnce=guarantee;slot.startSpin();
  const {spin,reels,reelStripPos,reelStrips,reelStripLen,_coreSpinMods,_hammerFate}=slot;
  // Store reel data only. Native callbacks are reattached by runHammer on resume.
  for(const r of reels)delete r.onImpact;
  return {spin,reels,reelStripPos,reelStrips,reelStripLen,_coreSpinMods,_hammerFate,paid,winKind:guarantee?'special':'natural',forced:[...forced]};
}
export function runHammer(pending,images,clock){
  const slot=Object.assign(machine(),pending),control=new OriginalSlotRespin(slot,()=>false);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const board=images[0].closest('#board'),height=images[0].parentElement.offsetHeight;
  let shake=true;try{shake=localStorage.getItem('dugou.shake')!=='false'}catch{}
  const cells=images.map(img=>{
    const incoming=img.cloneNode();incoming.alt='';incoming.setAttribute('aria-hidden','true');img.parentElement.append(incoming);
    return {img,incoming};
  });
  const canStop=c=>control.canHammerFateStop(c+1);
  function impact(_,column){
    const last=slot.reels.every((r,i)=>i===column-1||!r.spinning||r.state==='settle'||r.state==='stopped');
    playStopSparks(board,column-1,clock);
    if(shake&&!reduced.matches){
      const distance=last?3:2;
      board.animate([{translate:'0 0'},{translate:'0 '+distance+'px'},{translate:'0 -'+distance+'px'},{translate:'0 0'}],140);
    }
    slotSound('reelstop',1.2,false,1.25);slotSound('stamp',last?1.05:1.15,false,last?.5:.38,'hammer-stamp-'+column);
  }
  let last=clock.now();slotSound('rolling',.85,true);
  const done=new Promise(resolve=>{
    function tick(){
      const now=clock.now(),dt=Math.max(0,Math.min(.065,(now-last)/1000));last=now;
      const stopped=!clock.active()&&!document.hidden&&slot.updateReels(dt,impact);
      cells.forEach(({img,incoming},i)=>{
        const r=slot.reels[i%3],row=Math.floor(i/3);
        const pos=reduced.matches?Math.round(r.pos):r.pos,shift=Math.floor(pos);
        const dy=Math.round((pos-shift)*height);
        for(const [offset,el] of [[0,img],[-1,incoming]]){
          const index=((r.stripStart+row-shift+offset-1)%r.stripLen+r.stripLen)%r.stripLen+1;
          const url=face(faces[r.strip[index]]);
          if(el.getAttribute('src')!==url)el.src=url;
          el.classList.toggle('gold-symbol',index===r.hammerGoldIndex);
          const hit=!reduced.matches&&r.hit.active?r.hit:null;
          el.style.transform='translateY('+Math.round(dy+offset*height+(hit?.offset||0))+'px) scale('+(hit?.squashX||1)+','+(hit?.squashY||1)+')';
        }
      });
      if(!stopped){requestAnimationFrame(tick);return}
      const grid=cells.map((_,i)=>faces[slot.reels[i%3].finalSymbols[Math.floor(i/3)]]);
      cells.forEach(({img,incoming},i)=>{img.src=face(grid[i]);img.style.removeProperty('transform');incoming.remove()});
      stopSlotSound('rolling');resolve(grid);
    }
    requestAnimationFrame(tick);
  });
  return {canStop,stop:c=>control.requestHammerFateStop(c+1),done};
}
