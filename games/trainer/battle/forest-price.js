import {spinPrice} from './original-spin-price.js';

// The lever consumes credits separately. This quotes an ordinary paid pull.
export function paidSpinPrice(state,lastSpinDiscount,quote){
  return spinPrice(quote??{
    spinCost:state.price,spinsLeft:state.spins,nudgeSpinDiscountPending:state.nudgeDiscount
  },{
    percentageDiscount:state.leafDiscount&&state.cores.includes('NutrientLeaf') ? 0.5 : 0,
    flatReduction:state.cores.includes('RewindClock')?Math.max(state.rewindDiscount||0,state.pendingPaidLoss?25:0):0,
    lastSpinDiscount
  });
}
