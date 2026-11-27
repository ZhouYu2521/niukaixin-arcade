// ../宝可梦老虎机/src/data/OriginalDefaults.ts
var originalSlotGeneration = {
  "forceWinProb": 0,
  "symbolWeights": {
    "A": 0.2,
    "D": 0.1,
    "H": 0.15,
    "M": 0.15,
    "S": 0.2,
    "W": 0.2
  }
};

// ../宝可梦老虎机/src/data/OriginalLuckDefaults.ts
var originalHiddenLuckConfig = {
  "debtMax": 3,
  "debtMin": -3,
  "debugLogs": false,
  "early": {
    "2": {
      "chances": {
        "3": 0.25,
        "4": 0.6,
        "5": 1
      },
      "maxPermanentUnits": 1
    },
    "3": {
      "chances": {
        "4": 0.2,
        "5": 0.55,
        "6": 1
      },
      "maxPermanentUnits": 2
    }
  },
  "naturalWinProbability": 0.2274,
  "round": {
    "chances": {
      "2": 0.7,
      "3": 0.7,
      "4": 0.7,
      "5": 0.7,
      "6": 0.45,
      "7": 0.2
    },
    "fromSpin": 3
  },
  "streak": {
    "certainAt": 8,
    "chances": {
      "4": 0.15,
      "5": 0.3,
      "6": 0.5,
      "7": 0.75
    },
    "minWave": 4
  }
};

// ../宝可梦老虎机/src/game/SlotRules.ts
var winningLines = [
  [[0, 0], [0, 1], [0, 2]],
  [[1, 0], [1, 1], [1, 2]],
  [[2, 0], [2, 1], [2, 2]],
  [[0, 0], [1, 1], [2, 2]],
  [[0, 2], [1, 1], [2, 0]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 1], [1, 1], [2, 1]],
  [[0, 2], [1, 2], [2, 2]]
];
function matchLine(symbols) {
  if (symbols.length !== 3 || symbols.some((s) => s === null || s === void 0 || s === "Blank")) return null;
  let base = null, jokers = 0;
  for (const symbol of symbols) {
    if (symbol === "Joker" || symbol === "J") jokers++;
    else if (base !== null) {
      if (symbol !== base) return null;
    } else base = symbol;
  }
  return jokers === 3 ? "Joker" : base;
}
function isJackpotGrid(grid) {
  if (!grid) return false;
  let base = null;
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
    const symbol = grid[row]?.[col];
    if (symbol === void 0 || symbol === null || symbol === "Blank") return false;
    if (symbol !== "Joker" && symbol !== "J") {
      if (base !== null && base !== symbol) return false;
      base = symbol;
    }
  }
  return true;
}
function evaluateGrid(grid) {
  const lines = [], symbolsByLine = /* @__PURE__ */ Object.create(null);
  let symbol = null;
  for (const [index, cells] of winningLines.entries()) {
    const match = matchLine(cells.map(([r, c]) => grid[r]?.[c]));
    if (match !== null) {
      const id = index + 1;
      lines.push(id);
      symbolsByLine[id] = match;
      if (symbol === null) symbol = match;
    }
  }
  return { winningLines: lines, symbol, symbolsByLine, jackpot: isJackpotGrid(grid) };
}

// ../宝可梦老虎机/src/game/OriginalLuck.ts
var finite = (v, fallback = 0) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : fallback;
};
var clamp = (v, min, max) => Math.max(min, Math.min(max, v));
function originalSbLuckChance(wave, streak, used, earned, maxPermanent, chances) {
  if (![wave, streak, earned, maxPermanent].every(Number.isFinite) || chances.length !== 6) return -1;
  if (wave !== 2 && wave !== 3 || used || earned > maxPermanent) return -2;
  const cap = wave === 2 ? 5 : 6;
  let index = cap;
  if (streak < cap) {
    if (streak < 1 || !Number.isInteger(streak)) return 0;
    index = streak;
  }
  const chance = chances[index - 1];
  return Number.isFinite(chance) && chance >= 0 && chance <= 1 ? chance : -1;
}
function originalSbLuckChoose(weights, candidates, roll) {
  if (weights.length !== 6 || !candidates.length || candidates.length > 4096 || !Number.isFinite(roll) || roll < 0 || roll > 1 || [...weights, ...candidates].some((v) => !Number.isFinite(v) || v < 0)) return 0;
  const total = weights.reduce((a, b) => a + b, 0);
  if (!Number.isFinite(total)) return 0;
  const odds = candidates.map((w) => {
    const p = total > 0 ? w / total : 0;
    return p > 0 && p < 1 ? p / (1 - p) : 0;
  });
  const sum = odds.reduce((a, b) => a + b, 0);
  if (!Number.isFinite(sum)) return 0;
  if (sum <= 0) return Math.floor(roll * candidates.length) + 1;
  let target = roll * sum;
  for (let i = 0; i < odds.length; i++) {
    if (target < odds[i]) return i + 1;
    target -= odds[i];
  }
  return candidates.length;
}
var OriginalWinPity = class {
  constructor(random) {
    this.random = random;
  }
  state = this.fresh();
  fresh() {
    return { minWave: 4, missedWavesRequired: 3, missedWaves: 0, guaranteePending: false, currentWaveHadSpin: false, currentWaveWon: false };
  }
  reset() {
    this.state = this.fresh();
  }
  getState() {
    return { ...this.state };
  }
  importState(value) {
    this.reset();
    if (!value) return false;
    const current = finite(value.currentWave, NaN);
    this.state = {
      ...this.state,
      missedWaves: clamp(Math.floor(finite(value.missedWaves)), 0, 3),
      guaranteePending: value.guaranteePending === true,
      currentWave: Number.isNaN(current) ? void 0 : current,
      currentWaveHadSpin: value.currentWaveHadSpin === true,
      currentWaveWon: value.currentWaveWon === true
    };
    return true;
  }
  noteSpinResult(wave, won, opts) {
    const w = Math.floor(finite(wave));
    if (w < 4 || opts?.exclude === true) return false;
    this.state.currentWave = w;
    this.state.currentWaveHadSpin = true;
    if (won === true) {
      this.state.currentWaveWon = true;
      this.state.missedWaves = 0;
      this.state.guaranteePending = false;
    }
    return true;
  }
  finishWave(wave) {
    const w = Math.floor(finite(wave ?? this.state.currentWave ?? 0)), s = this.state;
    if (w < 4) {
      delete s.currentWave;
      s.currentWaveHadSpin = false;
      s.currentWaveWon = false;
      return false;
    }
    if (s.currentWave !== void 0 && s.currentWave === w && s.currentWaveHadSpin) {
      if (s.currentWaveWon) {
        s.missedWaves = 0;
        s.guaranteePending = false;
      } else {
        s.missedWaves = Math.min(3, Math.max(0, s.missedWaves) + 1);
        if (s.missedWaves >= 3) s.guaranteePending = true;
      }
    }
    delete s.currentWave;
    s.currentWaveHadSpin = false;
    s.currentWaveWon = false;
    return s.guaranteePending;
  }
  shouldForceSpin(meta) {
    if (Math.floor(finite(meta.waveId)) < 4 || meta.excluded === true || meta.alreadyForced === true || !this.state.guaranteePending) return false;
    const future = Math.max(0, Math.floor(finite(meta.futureSpins))), roll = future > 0 ? (meta.random ?? this.random)() : 0;
    if (!Number.isFinite(roll) || roll < 0 || roll > 1) throw Error("SB_NATIVE_LUCK_INPUT");
    if (future <= 0 || roll < 1 / (future + 1)) {
      this.state.guaranteePending = false;
      return true;
    }
    return false;
  }
};
var telemetry = () => ({ automaticCoreWins: 0, correctionWins: 0, longTermCorrections: 0, naturalWins: 0, noCandidate: 0, nudgeWins: 0, probabilityMiss: 0, totalEligibleSpins: 0, totalPaidSpins: 0, wave2Corrections: 0, wave3Corrections: 0 });
var ordinaryEvaluate = (grid) => evaluateGrid(grid);
var OriginalHiddenLuck = class {
  constructor(random, config = originalHiddenLuckConfig, weights = { ...originalSlotGeneration.symbolWeights }, debugLog = console.log) {
    this.random = random;
    this.config = config;
    this.weights = weights;
    this.debugLog = debugLog;
  }
  state = this.fresh();
  fresh() {
    return { earlyCorrectionUsedThisWave: false, luckDebt: 0, paidLossStreak: 0, paidSpinsThisWave: 0, permanentUnitsEarnedThisRun: 0, totalCorrections: 0, totalEligibleSpins: 0, wonThisWave: false, telemetry: telemetry() };
  }
  reset() {
    this.state = this.fresh();
    return this.state;
  }
  getState() {
    return this.state;
  }
  importState(value) {
    this.reset();
    if (!value) return false;
    Object.assign(this.state, value);
    if (!this.state.telemetry || typeof this.state.telemetry !== "object") this.state.telemetry = telemetry();
    return true;
  }
  onWaveStart() {
    this.state.earlyCorrectionUsedThisWave = false;
    this.state.paidSpinsThisWave = 0;
    this.state.wonThisWave = false;
  }
  resetDebtAfterWave1Guarantee() {
    this.state.paidLossStreak = 0;
    this.state.luckDebt = 0;
  }
  recordPermanentUnits(count) {
    this.state.permanentUnitsEarnedThisRun += Math.max(0, Math.floor(finite(count)));
  }
  beginPaidSpin(eligible, waveId) {
    const s = this.state;
    s.telemetry.totalPaidSpins++;
    const context = { finalized: false, eligible: eligible === true, waveId: Math.max(1, Math.floor(finite(waveId, 1))), prospectiveLossStreak: s.paidLossStreak + 1, prospectiveLuckDebt: s.luckDebt + finite(this.config.naturalWinProbability, 0.2274) };
    if (context.eligible) {
      s.totalEligibleSpins++;
      s.telemetry.totalEligibleSpins++;
      s.paidSpinsThisWave = finite(s.paidSpinsThisWave) + 1;
      context.waveSpinIndex = s.paidSpinsThisWave;
    }
    return context;
  }
  getRoundChance(context) {
    const rule = this.config.round;
    if (!rule || !context?.eligible) return;
    const chance = rule.chances?.[context.waveId];
    if (chance === void 0) return;
    if (this.state.wonThisWave || Math.floor(finite(context.waveSpinIndex)) < finite(rule.fromSpin, 3)) return 0;
    return clamp(chance, 0, 1);
  }
  getStreakChance(context) {
    const rule = this.config.streak;
    if (!rule || !context) return;
    if (context.waveId < finite(rule.minWave, 4) || this.config.early?.[context.waveId]) return;
    const streak = Math.floor(finite(context.prospectiveLossStreak));
    if (streak >= finite(rule.certainAt, Infinity)) return 1;
    return clamp(finite(rule.chances?.[streak]), 0, 1);
  }
  getWaveRuleChance(context) {
    if (context?.eligible) {
      const streak = this.getStreakChance(context);
      if (streak !== void 0) return [streak, streak > 0 ? "streak" : void 0];
    }
    if (!context?.eligible) return [0, void 0];
    const rule = this.config.early?.[context.waveId];
    if (!rule) return [0, void 0];
    const chance = originalSbLuckChance(context.waveId, context.prospectiveLossStreak, this.state.earlyCorrectionUsedThisWave, this.state.permanentUnitsEarnedThisRun, finite(rule.maxPermanentUnits, -1), [1, 2, 3, 4, 5, 6].map((i) => finite(rule.chances?.[i])));
    if (chance === -2) return [0, void 0];
    if (chance < 0) throw Error("SB_NATIVE_LUCK_INPUT");
    return [chance, "wave" + context.waveId];
  }
  getCorrectionChance(context) {
    const [chance, kind] = this.getWaveRuleChance(context), round = this.getRoundChance(context);
    return round !== void 0 && round > chance ? [round, "round"] : [chance, kind];
  }
  noteWin() {
    this.state.paidLossStreak = 0;
    this.state.wonThisWave = true;
  }
  collectCandidates(grid, protectedCells = {}, evaluate = ordinaryEvaluate, lines = winningLines) {
    const candidates = [], seen = /* @__PURE__ */ new Set();
    if (evaluate(grid).winningLines.length) return candidates;
    for (const cells of lines) {
      const symbols = cells.map(([r, c]) => grid[r][c]);
      if (symbols.some((s) => s === "Joker" || s === "J")) continue;
      const counts = /* @__PURE__ */ new Map();
      for (const symbol of symbols) counts.set(symbol, (counts.get(symbol) ?? 0) + 1);
      for (const [symbol, count] of counts) {
        if (count !== 2 || symbol === "Blank") continue;
        for (const [r, c] of cells) {
          const from = grid[r][c];
          if (from === symbol || from === "Blank" || from === "Joker" || from === "J" || protectedCells[r + 1 + ":" + (c + 1)]) continue;
          const changed = grid.map((row) => [...row]);
          changed[r][c] = symbol;
          const result = evaluate(changed);
          if (result.winningLines.length !== 1) continue;
          const key = changed.flat().join("");
          if (seen.has(key)) continue;
          seen.add(key);
          const lineId = result.winningLines[0];
          candidates.push({ row: r + 1, col: c + 1, from, symbol, lineId, lineKind: lineId <= 3 ? "horizontal" : lineId <= 5 ? "diagonal" : "vertical", grid: changed, winSymbol: result.symbol ?? symbol });
        }
      }
    }
    return candidates;
  }
  chooseCandidate(candidates, random = this.random) {
    if (!candidates.length) return;
    const index = originalSbLuckChoose(["W", "A", "S", "M", "H", "D"].map((sym) => Math.max(0, finite(this.weights[sym]))), candidates.map((c) => Math.max(0, finite(this.weights[c.symbol]))), random());
    if (index === 0) throw Error("SB_NATIVE_LUCK_INPUT");
    return candidates[index - 1];
  }
  tryCorrection(input) {
    const [chance, kind] = this.getCorrectionChance(input.context), random = input.random ?? this.random, t = this.state.telemetry;
    if (chance <= 0) return;
    if (random() >= chance) {
      t.probabilityMiss++;
      return;
    }
    const before = input.grid.map((row) => [...row]), candidate = this.chooseCandidate(this.collectCandidates(input.grid, input.protectedCells, input.evaluate), random);
    if (!candidate) {
      t.noCandidate++;
      return;
    }
    for (let r = 0; r < candidate.grid.length; r++) for (let c = 0; c < candidate.grid[r].length; c++) input.grid[r][c] = candidate.grid[r][c];
    if (kind === "wave2" || kind === "wave3") this.state.earlyCorrectionUsedThisWave = true;
    this.state.totalCorrections++;
    t.correctionWins++;
    if (kind === "wave2") t.wave2Corrections++;
    else if (kind === "wave3") t.wave3Corrections++;
    else if (kind === "round") t.roundCorrections = (t.roundCorrections ?? 0) + 1;
    else t.longTermCorrections++;
    t.lastCorrection = { lossStreak: input.context.prospectiveLossStreak, luckDebt: input.context.prospectiveLuckDebt, symbol: candidate.symbol, lineId: candidate.lineId, lineKind: candidate.lineKind, beforeGrid: before.map((r) => r.join(",")).join("/"), afterGrid: candidate.grid.map((r) => r.join(",")).join("/"), correctionType: kind };
    if (this.config.debugLogs) this.debugLog(`[hidden-luck] ${kind} streak=${input.context.prospectiveLossStreak} debt=${input.context.prospectiveLuckDebt.toFixed(4)} symbol=${candidate.symbol} line=${candidate.lineId} before=${t.lastCorrection.beforeGrid} after=${t.lastCorrection.afterGrid}`);
    return candidate;
  }
  finalizePaidSpinOutcome(context, won, kind) {
    if (!context || context.finalized) return false;
    context.finalized = true;
    const s = this.state;
    if (context.eligible) {
      const p = finite(this.config.naturalWinProbability, 0.2274);
      s.paidLossStreak = won ? 0 : s.paidLossStreak + 1;
      s.luckDebt = clamp(s.luckDebt + (won ? -(1 - p) : p), finite(this.config.debtMin, -3), finite(this.config.debtMax, 3));
    } else if (won) s.paidLossStreak = 0;
    if (won) {
      s.wonThisWave = true;
      if (kind === "nudge") s.telemetry.nudgeWins++;
      else if (kind === "core") s.telemetry.automaticCoreWins++;
      else if (kind === "natural") s.telemetry.naturalWins++;
    }
    return true;
  }
};

// ../宝可梦老虎机/src/game/OriginalFutureSpins.ts
var num = (v) => typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) || 0 : 0;
function estimateOriginalWinPityFutureSpins(state, host) {
  let left = Math.max(0, Math.floor(num(state.spinsLeft)));
  if (left <= 0) return 0;
  const oldCost = state.spinCost, oldCoins = state.coins, oldNudge = state.nudgeSpinDiscountPending;
  let cost = num(state.spinCost), coins = Math.max(0, num(state.coins)), free = Math.max(0, Math.floor(num(state.freeSpinCredits)));
  let gold = host.hasGoldToothFreeSpin(), nudge = state.nudgeSpinDiscountPending === true, count = 0;
  if (state.lastSpinWasPaid) cost += Math.max(0, num(state.spinCostStep) - num(host.costStepReduction));
  try {
    while (left > 0) {
      if (gold) {
        gold = false;
        count++;
        left--;
      } else if (free > 0) {
        free--;
        count++;
        left--;
      } else {
        state.spinCost = cost;
        state.coins = coins;
        state.nudgeSpinDiscountPending = nudge;
        const price = Math.max(0, num(host.price(true)));
        if (coins < price) break;
        coins -= price;
        count++;
        left--;
        cost += Math.max(0, num(state.spinCostStep));
        nudge = false;
      }
    }
    return count;
  } finally {
    state.spinCost = oldCost;
    state.coins = oldCoins;
    state.nudgeSpinDiscountPending = oldNudge;
  }
}
export {
  OriginalHiddenLuck,
  OriginalWinPity,
  estimateOriginalWinPityFutureSpins
};
