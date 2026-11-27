import {OriginalCoreBoardActions,OriginalSlotBoardActions,OriginalSlotBlast,OriginalSlotWitchTorch} from './machine-core-models.js';
import {SlotMachine} from './original-slot-machine.js';
import {codes,faces,generator,nativeGold} from './forest-reels.js?v=move-category-1';
import {coreAvailable,coreUsed} from './forest-echo.js';

const rows=values=>[0,3,6].map(i=>values.slice(i,i+3));
const normalWeights={...generator.config.symbolWeights};
export function nextWeights(state,blast){
 let weights={...normalWeights},crown=codes[state.cores.includes('OldCrown')&&state.crownSymbol];
 if(weights[crown]){
   const before=weights[crown];
   for(const key of Object.keys(weights))weights[key]=key===crown?before+.05:weights[key]*(1-before-.05)/(1-before);
 }
 if(blast)weights=blast.weights(weights,normalWeights);
 const ban=codes[state.cores.includes('BanStamp')&&state.banWave===state.round&&state.banSymbol];
 if(weights[ban]){
   const rest=1-weights[ban];
   for(const key of Object.keys(weights))weights[key]=key===ban?0:weights[key]/rest;
 }
 return weights;
}
export function withSpinWeights(weights,draw){
 const previous=generator.config.symbolWeights;
 generator.config.symbolWeights=weights;
 try{return draw()}finally{generator.config.symbolWeights=previous}
}

export function queueBoardWins(state,lines,jackpot){
 if(!lines.length)return;
 const queue=state.boardQueue??=[];
 if(!jackpot&&state.cores.includes('WitchTorch')&&state.torchWave!==state.round){
   state.torchWave=state.round;queue.unshift({key:'WitchTorch',lines});
 }
 if(state.cores.includes('DoubleLedger')&&state.ledgerSpin!==state.spinsUsed){
   state.ledgerSpin=state.spinsUsed;queue.push({key:'DoubleLedger',lines});
 }
}

// The native models own movement, gold, win detection and payout identity.
// Translate the forest's persisted flat grid only at this boundary.
export function restoreBoardSlot(state,chance){
 const slot=new SlotMachine({slot:{rows:3,cols:3}},generator,{stoneActive:()=>false});
 slot.grid=rows(state.grid.map(face=>codes[face]));
 slot._coreSpinMods={jokerChance:chance,goldenCell:nativeGold(state.goldCell)};
 slot.evaluateWin();slot.result.awarded=true;
 const prior=state.reelTokens;
 if(prior)slot._payoutTokens={nextId:prior.last,ids:rows(prior.ids),symbols:slot.grid.map(row=>[...row]),
   paid:Object.fromEntries(prior.paid.map(token=>[token,true])),cycleUsed:prior.cycled};
 else slot.recordPaidWinningLines(slot.result.winningLines);
 return slot;
}
export function saveBoardSlot(state,slot){
 const tokens=slot.ensurePayoutTokens(),gold=slot._coreSpinMods.goldenCell;
 state.goldCell=gold?(gold.row-1)*3+gold.col-1:undefined;
 state.grid=slot.grid.flat().map(symbol=>faces[symbol]);
 state.reelTokens={...state.reelTokens,ids:tokens.ids.flat(),last:tokens.nextId,paid:Object.keys(tokens.paid),cycled:!!tokens.cycleUsed};
}
export function applyBoardCore(state,key,index,chance,lines=[]){
 const slot=restoreBoardSlot(state,chance);
 const hooks={blocksAssists:()=>false,preSpinSequenceActive:()=>false};
 let motion,removed;
 const changed=[];
 if(key==='DoubleLedger'){
   const blast=new OriginalSlotBlast(slot,{...hooks,onDropImpact(){},onCascadeComplete(){}});
   const plan=blast.startCascade(lines);
   if(!plan.started)return;
   motion=plan.event.dropMap;removed=plan.event.targetCells;
   for(const dt of [.31,.55,.13])blast.update(dt);
   if(slot._doubleLedgerCascadePending)state.boardQueue.push({key,lines:slot._doubleLedgerCascadePending.lineIds});
 }else if(key==='WitchTorch'){
   const torch=new OriginalSlotWitchTorch(slot,{...hooks,onBurn:cells=>{for(const [r,c] of cells)changed.push((r-1)*3+c-1);return 0},onComplete(){}});
   if(!torch.queue(slot.result,state.round)||!torch.resolve())return;
 }else{
   const instance={key},field=key==='CrookedFang'?'fangWave':'cubeWave';
   const core=new OriginalCoreBoardActions({runtime:()=>[instance],pulse(){},echo:{
     available:()=>coreAvailable(state,key,state[field]),record:()=>{state[field]=coreUsed(state,key)}
   }});
   const board=new OriginalSlotBoardActions(slot,{...hooks,core,onCubeComplete(){},onCrookedComplete(){},afterCrookedComplete(){}});
   if(key==='CrookedFang'){
     const context={waveId:state.round,grid:slot.grid,result:slot.result};
     if(!core.noteCrooked(instance,state.round,undefined,slot.grid,slot.result))return;
     const plan=core.beginCrooked(1+Math.floor(index/3),1+index%3,context);
     if(!plan||!board.completeCrooked(plan))return;
   }else if(!core.cubeUse({grid:slot.grid,canRotate:board.canRotate,rotate:board.rotate},1+Math.floor(index/2),1+index%2,state.round))return;
 }
 const wins=slot.result.winningLines??[];
 slot.recordPaidWinningLines(wins);
 saveBoardSlot(state,slot);
 return {wins,jackpot:!!slot.result._jackpot&&wins.length>0,motion,changed,removed};
}
