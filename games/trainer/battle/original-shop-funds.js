const originalShopFundsEnvelope = (t, dur) => t >= 0 && t < dur ? t < 0.08 ? t / 0.08 : (1 - (t - 0.08) / (dur - 0.08)) ** 2 : 0;
function originalShopFundsPriceColor(balance, price, key, now, denial, base, heart) {
  if (!(price > 0 && balance < price)) return base;
  const e = denial?.key === key ? originalShopFundsEnvelope(now - denial.t0, 0.45) : 0;
  return [heart[0] + (1 - heart[0]) * e, heart[1] + (0.86 - heart[1]) * e, heart[2] + (0.8 - heart[2]) * e];
}
function originalShopFundsCounter(base, heart, now, denial) {
  const t = denial ? now - denial.t0 : void 0, e = t === void 0 ? 0 : originalShopFundsEnvelope(t, 0.7);
  return { color: base.map((c, i) => c + (heart[i] - c) * e), offsetX: t !== void 0 && t >= 0 && t < 0.3 ? Math.floor(Math.sin(t * 13 * Math.PI * 2) * 2 * (1 - t / 0.3) + 0.5) : 0 };
}
function originalShopFundsLabel(now, denial) {
  if (!denial) return;
  const t = now - denial.t0;
  if (t < 0 || t >= 0.95) return;
  return { key: denial.key, alpha: t < 0.1 ? t / 0.1 : t > 0.65 ? (0.95 - t) / 0.3 : 1, lift: Math.floor(6 * (1 - (1 - Math.min(1, t / 0.5)) ** 3) + 0.5) };
}
export {
  originalShopFundsCounter,
  originalShopFundsEnvelope,
  originalShopFundsLabel,
  originalShopFundsPriceColor
};
