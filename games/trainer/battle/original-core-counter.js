// src/game/OriginalSavingsAmount.ts
function sampleOriginalSavingsAmount(fx, time, fallback) {
  if (!fx) return [fallback, 1, 0, 0, 0, true];
  const elapsed = Math.max(0, time - fx.startT), p = Math.min(1, elapsed / Math.max(0.01, fx.dur));
  const amount = Math.max(0, Math.floor(fx.from + (fx.to - fx.from) * (1 - (1 - p) ** 3) + 0.5));
  let scale = 1, jitter = 0, y = 0, light = 0;
  if (p < 0.16) {
    scale = 0.72 + 0.73 * p / 0.16;
    y = -3 * (1 - p / 0.16);
    light = p / 0.16;
  } else if (p < 0.3) {
    const q = (p - 0.16) / 0.14;
    scale = 1.45 - 0.57 * q;
    jitter = Math.floor(Math.sin(q * Math.PI * 5) * 1.5 * (1 - q) + 0.5);
    light = 1 - q;
  } else if (p < 0.46) scale = 0.88 + 0.2 * (p - 0.3) / 0.16;
  else scale = 1.08 - 0.08 * (p - 0.46) / 0.54;
  if (fx.safeLight) {
    if (elapsed < 0.1) {
      let q = elapsed / 0.1;
      q = q * q * (3 - 2 * q);
      light = fx.lightFrom + (fx.lightPeak - fx.lightFrom) * q;
    } else {
      const q = Math.min(1, (elapsed - 0.1) / 0.3);
      light = fx.lightPeak * (1 - q * q * (3 - 2 * q));
    }
  }
  return [amount, scale, jitter, y, light, p >= 1];
}

// src/game/OriginalCoreBarFx.ts
function sampleOriginalCoreIconCounter(state, value, now) {
  if (value === void 0) {
    state.previous = state.started = state.displayed = void 0;
    return;
  }
  if (state.value === void 0) state.value = value;
  else if (state.value !== value) {
    state.previous = state.displayed ?? state.value;
    state.value = value;
    state.started = now;
  }
  const p = Math.max(0, Math.min(1, (now - (state.started ?? now - 1)) / 0.62));
  const fx = state.previous === void 0 ? void 0 : { from: state.previous, to: value, dur: 0.62, startT: state.started ?? now - 1, kind: "counter" };
  const sampled = sampleOriginalSavingsAmount(fx, now, value);
  state.displayed = sampled[0];
  if (p >= 1) {
    state.previous = void 0;
    state.started = void 0;
  }
  return sampled;
}
function originalCoreIconCounter(core, spinsInWave, mercRemaining) {
  const n = (v) => Math.max(0, Math.floor(Number(v) || 0));
  if (core.key === "MercContract") {
    if (!mercRemaining) throw new Error("\u539FMercContract\u56FE\u6807\u8BA1\u6570\u7F3AgetMercContractRemainingUses");
    const left = mercRemaining();
    return left > 0 ? left : void 0;
  }
  if (core.key === "GreedyTail") {
    const left = 3 - n(spinsInWave);
    return left > 0 ? left : void 0;
  }
  let every, count;
  if (core.key === "TornNote") {
    every = 6;
    count = core._tornNoteSpinCount;
  } else if (core.key === "GoldenLever") {
    every = 5;
    count = core._goldenLeverSpinCount;
  } else if (core.key === "OracleSigil") {
    every = 6;
    count = core._oracleCount;
  } else if (core.key === "ReverseShell") {
    if (core._forceNextWinOnce) return 0;
    every = 3;
    count = core._rsFails;
  } else if (core.key === "Prosperfang") {
    if (Number(core._prosperNextMul ?? 1) > 1) return 0;
    every = 3;
    count = core._pfWins;
  } else return;
  return every - n(count) % every;
}
export {
  originalCoreIconCounter,
  sampleOriginalCoreIconCounter
};
