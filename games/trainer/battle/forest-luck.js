import {paidSpinPrice} from './forest-price.js';
import {OriginalHiddenLuck,OriginalWinPity,estimateOriginalWinPityFutureSpins} from './original-luck.js';

import {codes,faces} from './forest-reels.js?v=move-category-1';

export function createForestLuck(state){
 const random=()=>Math.random(),hidden=new OriginalHiddenLuck(random),pity=new OriginalWinPity(random);
 hidden.importState(state.hiddenLuck);pity.importState(state.wavePity);
 if(!state.hiddenLuck)hidden.recordPermanentUnits(state.team.length);
 state.hiddenLuck=hidden.getState();
 function savePity(){state.wavePity=pity.getState()}
 return {
   recruit(){hidden.recordPermanentUnits(1)},
   guarantee(paid,cost,alreadyForced,lastDiscount){
     const estimate={spinsLeft:state.spins-1,coins:state.coins-cost,spinCost:state.price,
       freeSpinCredits:Math.max(0,(state.free||0)-Number(!paid&&!state.goldFree)),
       lastSpinWasPaid:paid,spinCostStep:50,nudgeSpinDiscountPending:!paid&&state.nudgeDiscount};
     const futureSpins=estimateOriginalWinPityFutureSpins(estimate,{hasGoldToothFreeSpin:()=>false,costStepReduction:0,
       price:()=>paidSpinPrice(state,lastDiscount,estimate)});
     const force=pity.shouldForceSpin({waveId:state.round,futureSpins,alreadyForced});savePity();return force;
   },
   begin(paid,guaranteed,firstWaveGuarantee){
     if(!paid)return;
     state.paidLuckContext=hidden.beginPaidSpin(state.round>=2&&!guaranteed,state.round);
     state.paidLuckContext.wave1GuaranteeArmed=firstWaveGuarantee;
   },
   correct(grid,forced){
     const context=state.paidLuckContext;if(!context?.eligible)return false;
     const rows=[0,3,6].map(i=>grid.slice(i,i+3).map(face=>codes[face]));
     const protectedCells=Object.fromEntries(Array.from(forced.keys(),i=>[(Math.floor(i/3)+1)+':'+(i%3+1),true]));
     const result=hidden.tryCorrection({context,grid:rows,protectedCells});
     if(result)grid[(result.row-1)*3+result.col-1]=faces[result.symbol];
     return !!result;
   },
   visible(won,nudge){
     if(!nudge||won){pity.noteSpinResult(state.round,won);savePity()}
     if(won&&!state.paidLuckContext)hidden.noteWin();
   },
   finalize(won,kind){
     const context=state.paidLuckContext;if(!context)return;
     hidden.finalizePaidSpinOutcome(context,won,kind);
     if(won&&context.wave1GuaranteeArmed)hidden.resetDebtAfterWave1Guarantee();
     delete state.paidLuckContext;
   },
   nextWave(){pity.finishWave(state.round);savePity();hidden.onWaveStart()}
 };
}
