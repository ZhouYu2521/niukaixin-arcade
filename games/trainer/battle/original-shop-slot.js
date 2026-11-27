const round = (n) => Math.floor(n + 0.5), contains = (x, y, r, pad) => x >= r.x - pad && x < r.x + r.w + pad && y >= r.y - pad && y < r.y + r.h + pad;
function originalShopSlotPresentation(ui, kind, index, base, pointer, sold = false) {
  ui._itemShopHover ??= {};
  const group = ui._itemShopHover[kind] ?? (ui._itemShopHover[kind] = {}), state = group[index] ?? (group[index] = { u: 0, hard: false }), cfg = ui.itemShop?.slots?.hover ?? {}, lift = cfg.liftPx ?? 0;
  const hit = { ...base, y: base.y - round(lift * (sold ? 0 : state.u)) }, enter = Math.max(0, round(cfg.insetEnterPx ?? 3)), leave = Math.max(0, round(cfg.leaveExpandPx ?? 2));
  state.hard = !sold && pointer.x !== -9999 && contains(pointer.x, pointer.y, hit, state.hard ? leave : -enter);
  state.u = sold ? 0 : state.u + ((state.hard ? 1 : 0) - state.u) * 0.25;
  const rect = { ...base, y: base.y - round(lift * state.u) };
  if (kind === "sell") {
    ui._tutorialShopOfferRects ??= {};
    ui._tutorialShopOfferRects[index] = rect;
  }
  const c = cfg.outlineColor ?? { "1": 0.9294117647058824, "2": 0.9019607843137255, "3": 0.9529411764705882, "4": 1 }, dim = kind !== "delete" && ui._deleteMode ? 0.5 : 1;
  const color = kind === "delete" ? [0.7568627450980392, 0.23137254901960785, 0.23137254901960785, 1] : [(c["1"] ?? 1) * dim, (c["2"] ?? 1) * dim, (c["3"] ?? 1) * dim, c["4"] ?? 1];
  return { rect, state, outline: state.u > 0.01 && !sold ? { color, radiusPx: cfg.outlineRadiusPx ?? 2, threshold: cfg.outlineThreshold ?? 0.5 } : void 0 };
}
function originalShopSellDenyShake(ui, index, rawDelta) {
  const state = ui._itemShopDenyShake?.[index];
  if (!state) return 0;
  if (state.t >= state.dur) {
    delete ui._itemShopDenyShake[index];
    return 0;
  }
  state.t += rawDelta;
  return Math.sin(state.t * (state.freq ?? 15) * Math.PI * 2) * (state.amp ?? 5) * (1 - state.t / state.dur);
}
export {
  originalShopSellDenyShake,
  originalShopSlotPresentation
};
