function spinPrice(state, mods = {}, ignoreGoldTooth = false) {
  if (!ignoreGoldTooth && mods.goldToothFreeSpin) return 0;
  let cost = Math.max(0, state.spinCost);
  const discount = Math.max(0, mods.percentageDiscount ?? 0);
  if (discount > 0) cost = Math.max(0, Math.floor(cost * (1 - discount)));
  cost = Math.max(0, cost - Math.max(0, mods.flatReduction ?? 0));
  if (state.nudgeSpinDiscountPending) cost = Math.max(0, cost - 50);
  if (state.spinsLeft === 1) cost = Math.max(0, cost - (mods.lastSpinDiscount ?? 0));
  return cost;
}
export {
  spinPrice
};
