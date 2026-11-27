import {OriginalBlastCoreEffects,OriginalSlotBlast,originalBlastAim,originalSporeBias,originalBlastPlunger} from './machine-core-models.js';
import {restoreBoardSlot,saveBoardSlot} from './forest-board-cores.js';
import {codes,faces,generator} from './forest-reels.js?v=move-category-1';
import {slotSound,prepareWinSound} from './forest-slot-audio.js';
import {face} from './forest-motion.js';

const armedKeys=['HotChili','UpdraftFeather'];
export const blastManualLabels={HotChili:'切换横排爆破',UpdraftFeather:'切换向上补位',PowderKeg:'引爆火药桶',Burstberry:'选择爆爆莓目标'};
export function forestBlast(state,{blocked,assistLocked,chance,save,refresh,resolve,button,reels,labels}){
 const instances=state.blastCores??={};
 const owned=()=>state.cores.map(key=>instances[key]??={key});
 const core=new OriginalBlastCoreEffects({machine:()=>'blast',active:owned,runtime:owned,
  random:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pulse(){}});
 const ui={};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let animation,pressedAt,down;
 function paintPlunger(){
  const now=performance.now()/1000;
  const plunger=originalBlastPlunger(ui,down,pressedAt,now);
  const depth=reduced.matches?(down?6:0):plunger.d;
  button.style.setProperty('--blast-depth',depth+'px');
  if(!reduced.matches&&plunger.moving)animation=requestAnimationFrame(paintPlunger);
 }
 function syncPlunger(){
  const next=button.disabled||!!ui._blastAim;
  if(next===down)return;
  down=next;cancelAnimationFrame(animation);paintPlunger();
 }
 const status=document.createElement('span');status.className='blast-status';status.setAttribute('role','status');button.after(status);
 const grid=()=>[0,3,6].map(i=>state.grid.slice(i,i+3).map(s=>codes[s]));
 const wave=()=>state.round;
 const armed=key=>core.isArmed(key,wave());
 const options=berry=>berry?{burstberry:true}:{row:armed('HotChili')||undefined,rise:armed('UpdraftFeather')};
 const cells=reels.querySelectorAll(':scope > .cell');
 let overlay,preview;
 function close(){
  originalBlastAim.disarm(ui);overlay?.remove();preview?.remove();overlay=preview=null;
  button.setAttribute('aria-pressed','false');
  status.textContent=help();syncPlunger();
 }
 function help(){
  if(!state.waveSpins)return '先拉动摇杆';
  if(state.blastUsedWave===wave())return '本波已爆破';
  if(new Set(state.grid.filter(s=>s!=='ditto')).size<=1)return '大奖盘面';
  return armed('HotChili')?'选择一横排爆破':'选择同种符号爆破';
 }
 function allowed(key,ignoreBusy=false){
  if((!ignoreBusy&&blocked())||assistLocked()||!state.waveSpins||state.nailResolvedSpin===state.spinsUsed)return false;
  const berry=key==='Burstberry',keg=key==='PowderKeg';
  if(!berry&&new Set(state.grid.filter(s=>s!=='ditto')).size<=1)return false;
  if(keg)return !!core.powderTarget(grid(),wave());
  if(berry)return !!core.burstState(wave())?.available&&core.burstCandidates(grid()).length>0;
  return state.blastUsedWave!==wave()&&originalBlastAim.arm({},grid(),options(false));
 }
 function detonate(key,locked,extraCell){
  if(!allowed(key))return close();
  const w=wave(),slot=restoreBoardSlot(state,chance()),keg=key==='PowderKeg',berry=key==='Burstberry';
  const achievements=[];
  const engine=new OriginalSlotBlast(slot,{blocksAssists:()=>false,preSpinSequenceActive:()=>false,cellIconMorphActive:()=>false,
   jokerChance:chance,oraclePrepare:(w,draw)=>core.prepareOracle(w,draw),oracleConsume:w=>core.consumeOracle(w),
   burstberryCanUse:(g,s,w)=>core.canBurst(g,s,w),burstberryConsume:w=>core.consumeBurst(w),
   sporeNoteBlast:(w,s)=>core.noteSporeBlast(w,s),onBlastUsed(){},reportBlast(){},onAssist(){},onDropImpact(){},onBlastBurst(){},onBlastAchievement(removed,lines){
    if(removed>=6)achievements.push('ACH_BLAST_6');
    if(lines>=4)achievements.push('ACH_BLAST_4LINES');
   },onBlastComplete(){}});
  const rise=!keg&&!berry&&armed('UpdraftFeather');
  const plan=engine.start(locked.sym,{waveId:w,origin:locked.origin,row:locked.row,extraCell,rise,keg,burstberry:berry});
  if(!plan.started)return close();
  if(keg)core.consumePowder(w);
  else if(!berry){state.blastUsedWave=w;if(rise)core.consumeArmed('UpdraftFeather',w);if(locked.row)core.consumeArmed('HotChili',w)}
  const before=[...state.grid],event=plan.event;
  for(const dt of [event.fuseDur,event.vanishDur,event.dropDur,event.impactDur])engine.update(dt);
  const wins=slot.result.winningLines;
  if(!berry)slot.recordPaidWinningLines(wins);
  saveBoardSlot(state,slot);close();
  resolve({before,event,wins,achievements,berry:berry?faces[locked.sym]:null,jackpot:slot.result._jackpot,gold:core.applyCart(event,w)});
 }
 function open(key){
  close();if(!allowed(key))return;
  if(key==='PowderKeg'){const t=core.powderTarget(grid(),wave());detonate(key,{sym:t.symbol,origin:t.cell});return}
  prepareWinSound(['blastpress','blastpick','blastburst']);slotSound('blastpress');
  const berry=key==='Burstberry';
  originalBlastAim.arm(ui,grid(),options(berry));
  pressedAt=performance.now()/1000;button.setAttribute('aria-pressed','true');syncPlunger();
  overlay=document.createElement('div');overlay.className='core-target-grid blast-targets';reels.append(overlay);
  if(!berry){
   const prediction=core.prepareOracle(wave(),()=>generator.symbol(chance()));
   if(prediction){
    preview=document.createElement('div');preview.className='blast-preview';preview.dataset.rise=String(armed('UpdraftFeather'));
    for(const [col,symbol] of Object.entries(prediction.firstIncomingByCol)){
     const img=new Image();img.style.gridColumn=col;img.src=face(faces[symbol]);img.alt='第'+col+'列将进入'+labels[faces[symbol]][0];preview.append(img);
    }
    reels.append(preview);save();
   }
  }
  function paint(){
   const a=ui._blastAim,g=grid();overlay.replaceChildren();
   status.textContent=a.locked?'追加一格，或点原目标引爆':berry?'选择至少五枚的符号':a.rowMode?'选择要引爆的横排':'选择要引爆的符号';
   for(let i=0;i<9;i++){
    const row=1+Math.floor(i/3),col=1+i%3,sym=g[row-1][col-1],cell={row,col};
    const b=document.createElement('button');b.type='button';const locked=a.locked?.cells[row+':'+col];
    b.disabled=a.locked?!locked&&!originalBlastAim.extraEligible(a,g,row,col):!originalBlastAim.selectable(a,row,col,sym);
    b.ariaLabel=(a.locked?'追加或确认':'爆破')+' · '+row+'行'+col+'列 '+labels[faces[sym]][0];
    b.dataset.marked=String(!!locked);
    b.onmouseenter=b.onfocus=()=>{
     if(a.locked)return;
     for(const [j,target] of [...overlay.children].entries())target.dataset.marked=String(!target.disabled&&(a.rowMode?Math.floor(j/3)===row-1:state.grid[j]===state.grid[i]));
    };
    b.onclick=()=>{
     if(a.locked){detonate(key,a.locked,locked?undefined:cell);return}
     originalBlastAim.lock(ui,g,a.rowMode?undefined:sym,a.rowMode?row:undefined,cell);
     if(!berry&&core.arsonistEquipped(wave()))paint();else detonate(key,a.locked);
    };overlay.append(b);
   }
   overlay.querySelector('button:enabled')?.focus({preventScroll:true});
  }
  overlay.oncontextmenu=e=>{e.preventDefault();if(ui._blastAim?.locked){originalBlastAim.unlock(ui);paint()}else close()};paint();
 }
 button.onclick=()=>{
  const a=ui._blastAim;
  if(a?.locked)detonate('normal',a.locked);
  else if(a)close();
  else open('normal');
 };
 button.oncontextmenu=e=>{e.preventDefault();if(ui._blastAim)close();else if(!button.disabled)open('normal')};
 document.addEventListener('pointerdown',e=>{if(overlay&&!overlay.contains(e.target)&&!button.contains(e.target))close()},true);
 document.addEventListener('keydown',e=>{
  if(!overlay)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();button.focus();return}
  const step={Tab:e.shiftKey?-1:1,ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];
  if(!step)return;
  e.preventDefault();e.stopImmediatePropagation();
  const targets=[...overlay.children],start=targets.indexOf(document.activeElement);
  for(let i=1;i<=9;i++){
   const target=targets[((start+step*i)%9+9)%9];
   if(!target.disabled){target.focus();break}
  }
 },true);
 return {open,close,allowed,armed,
  manualReady(key){return armedKeys.includes(key)?!blocked()&&!assistLocked()&&state.blastUsedWave!==wave()&&core.armedState(key,wave())?.available:allowed(key)},
  manual(key){if(!this.manualReady(key))return;if(armedKeys.includes(key)){close();core.setArmed(key,!armed(key),wave());refresh()}else open(key)},
  render(){
   const remaining=state.blastUsedWave===wave()?0:1;
   button.querySelector('.blast-charge').textContent=remaining+'/1';
   status.hidden=button.hidden;if(!overlay)status.textContent=help();
   button.title=button.ariaLabel='爆破 · '+help();
   button.disabled=!allowed('normal');if(overlay&&(blocked()||assistLocked()))close();syncPlunger();
   const keg=core.powderState(wave());for(const [i,c] of cells.entries())c.classList.toggle('blast-keg',!!keg?.available&&i===(keg.cell.row-1)*3+keg.cell.col-1);},
  begin(){close();core.beginOracle({waveId:wave()});const c=instances.SporeShroom;if(c)delete c._sporePendingSym},
  weights(weights,base){const sym=core.sporePending(wave());return sym?originalSporeBias(weights,base,sym,chance()):weights}
 };
}
