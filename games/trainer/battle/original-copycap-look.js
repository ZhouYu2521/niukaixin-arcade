// src/game/OriginalSpecialSlotVisuals.ts
var round = (n) => Math.floor(n + 0.5);
var clamp = (n) => Math.max(0, Math.min(1, n));
function originalCopycapCellLook(m) {
  let sizeScale = 1, sx = 1, sy = 1, dy = 0;
  const t = m.t ?? 0;
  if (m.active && m.phase === "cycle") {
    const p = clamp(t / Math.max(1e-3, m.dur ?? 0.5));
    sizeScale = 1 + 0.045 * Math.abs(Math.sin(t * 58)) + 0.04 * p * p;
  } else if (m.active && m.phase === "windup") {
    const p = clamp(t / Math.max(1e-3, m.windupDur ?? 0.28)), e = 1 - (1 - p) ** 3;
    sizeScale = 1 + 0.48 * e;
    dy = round(-22 * e);
  } else if (m.active && m.phase === "slam") {
    const p = clamp(t / Math.max(1e-3, m.slamDur ?? 0.22)), e = p * p;
    sizeScale = 1.48 - 0.24 * e;
    dy = round(-22 * (1 - e));
  } else if (m.active && m.phase === "impact") {
    const p = clamp(t / Math.max(1e-3, m.impactDur ?? 0.3));
    if (p < 0.18) {
      const q = p / 0.18, s = Math.sin(Math.PI * q);
      sizeScale = 1.24 - 0.24 * q;
      sx = 1 + 0.1 * s;
      sy = 1 - 0.12 * s;
    } else {
      const q = (p - 0.18) / 0.82;
      sizeScale = 1 + 0.08 * Math.sin(Math.PI * q) * (1 - q);
    }
    dy = round(4 * (1 - p));
  }
  return { sizeScale, sx, sy, dy };
}

// src/game/ReelMotion.ts
var outCubic = (p) => 1 - (1 - p) * (1 - p) * (1 - p);
function updateReelHit(reel, dt) {
  if (reel.spinSpark) {
    if (reel.spinning && (reel.state === "accelerate" || reel.state === "cruise")) reel.spinSpark.t = (reel.spinSpark.t ?? 0) + dt;
    else delete reel.spinSpark;
  }
  const h = reel.hit;
  if (!h?.active) return;
  h.t = (h.t ?? 0) + dt;
  const duration2 = h.dur ?? 0.35;
  if (h.t >= duration2) {
    h.active = false;
    h.offset = 0;
    h.squashX = h.squashY = 1;
    return;
  }
  const p = Math.max(0, Math.min(1, h.t / duration2)), amp = h.amp ?? 0.35;
  if (p < 0.3) {
    const q = p / 0.3, s = q * q, stretch = 0.2 * s;
    h.offset = amp * s;
    h.squashX = 1 + stretch * 0.5;
    h.squashY = 1 - stretch;
  } else if (p < 0.65) {
    const q = (p - 0.3) / 0.35, e = outCubic(q), bounce = Math.sin(q * Math.PI) * 0.15, stretch = 0.23 * (1 - q);
    h.offset = amp * (1 - e) - bounce * amp;
    h.squashX = 1 - stretch;
    h.squashY = 1 + stretch * 0.4;
  } else {
    const q = (p - 0.65) / 0.35, e = 1 - (1 - q) * (1 - q) * (1 - q) * (1 - q);
    h.offset *= 1 - e;
    h.squashX = 1 + (h.squashX - 1) * (1 - e);
    h.squashY = 1 + (h.squashY - 1) * (1 - e);
  }
}

// src/game/OriginalSlotCopycap.ts
var protectedCall = (fn) => {
  try {
    fn();
  } catch {
  }
};
var duration = (v, fallback, min) => Math.max(min, Number.isNaN(Number(v)) ? fallback : v ?? fallback);
var OriginalSlotCopycap = class {
  constructor(slot, hooks) {
    this.hooks = hooks;
    this.slot = slot;
  }
  slot;
  prepare(row, col, targetSymbol, opts = {}) {
    const s = this.slot;
    if (s._copycapPending) return false;
    s._copycapPending = { open: true, row, col, targetSymbol, opts, result: s.result, paidWinningSymbols: {} };
    return true;
  }
  canNudge() {
    return !!this.slot._copycapPending?.open;
  }
  release() {
    const p = this.slot._copycapPending;
    if (!p) return false;
    p.open = false;
    p.ready = true;
    this.slot.spin.active = true;
    return true;
  }
  cancel() {
    delete this.slot._copycapPending;
  }
  filterPaid(paid) {
    const s = this.slot, r = s.result, lines = (r.winningLines ?? []).filter((id) => paid[id] !== r.symbolsByLine?.[id]);
    r.winningLines = lines;
    r.newWinningLines = lines;
    r.symbol = lines.length ? r.symbolsByLine?.[lines[0]] : void 0;
    return lines;
  }
  endWithoutCopy(opts = {}) {
    const s = this.slot;
    s.evaluateWin();
    if (opts.paidWinningSymbols) {
      const lines = this.filterPaid(opts.paidWinningSymbols);
      s.result.won = lines.length > 0;
    }
    s.result.won = s.result.won || opts.nudgeWon === true;
    s.result._corePostEvaluateComplete = true;
    s.spin.active = true;
    s._cellIconMorphImpactDelay = 0;
  }
  start(row, col, targetSymbol, opts = {}) {
    const s = this.slot;
    if (this.hooks.blocksAssists()) return { started: false, reason: "stone" };
    if (!(row >= 1 && row <= s.rows && col >= 1 && col <= s.cols && targetSymbol)) return { started: false };
    s.grid ??= [];
    s.grid[row - 1] ??= [];
    const reel = s.reels[col - 1];
    if (!reel) throw Error("Copycap requires the original stopped reel");
    reel.finalSymbols ??= [s.grid[0]?.[col - 1], s.grid[1]?.[col - 1], s.grid[2]?.[col - 1]];
    const m = { nextCycleT: 0, phase: "cycle", t: 0, row, col, targetSymbol, dur: duration(opts.duration, 0.52, 0.1), cycleInterval: duration(opts.cycleInterval, 0.045, 0.025), windupDur: duration(opts.windupDur, 0.28, 0.1), slamDur: duration(opts.slamDur, 0.22, 0.1), impactDur: duration(opts.impactDur, 0.3, 0.1), settleDelay: duration(opts.settleDelay, 0.08, 0), paidWinningSymbols: opts.paidWinningSymbols, nudgeWon: opts.nudgeWon };
    s._cellIconMorph = m;
    reel.cellMorph = { active: true, phase: "cycle", t: 0, row, dur: m.dur, windupDur: m.windupDur, slamDur: m.slamDur, impactDur: m.impactDur };
    const r = s.result;
    delete r.newWinningLines;
    delete r.allWinningLinesAfterNudge;
    Object.assign(s.spin, { active: true, started: true, t: 0 });
    Object.assign(r, { checked: false, won: false, awarded: false, highlightActive: false, fxStarted: false });
    for (const k of ["winningLines", "symbol", "winSeq", "visibleWinningLines"]) delete r[k];
    return { started: true };
  }
  /** Call after nudge.update and before ordinary/respin motion; true consumes
   * this frame. Calls must continue after spin ends to finish impact rendering. */
  beforeMotion(dt, options = {}) {
    const s = this.slot;
    if (!options.skipTransientTicks) for (const reel of s.reels) {
      const cm = reel.cellMorph;
      if (cm?.active && cm.phase === "impact") {
        cm.t += dt;
        if (cm.t >= (cm.impactDur ?? 0.3)) delete reel.cellMorph;
      }
    }
    const handled = !!(s._copycapPending || s._cellIconMorph || s._cellIconMorphImpactDelay !== void 0);
    if (!handled) return false;
    if (!options.skipTransientTicks) {
      for (const reel of s.reels) updateReelHit(reel, dt);
      if (s.result.highlightActive) {
        s.result.ht = (s.result.ht ?? 0) + dt;
        if (s.result.ht >= (s.result.hd ?? 0.35)) s.result.highlightActive = false;
      }
    }
    const p = s._copycapPending;
    if (p) {
      if (!p.ready || s.isNudging() || s.result.winSeq?.active) return true;
      s.result = p.result;
      delete s._copycapPending;
      Object.assign(p.opts, { paidWinningSymbols: p.paidWinningSymbols, nudgeWon: p.nudgeWon });
      let target = { row: p.row, col: p.col, symbol: p.targetSymbol };
      if (p.nudged && p.opts.recheck) {
        try {
          target = p.opts.recheck(s.grid);
        } catch {
        }
      }
      if (target) {
        this.start(target.row, target.col, target.symbol, p.opts);
        if (p.opts.onStart) protectedCall(p.opts.onStart);
      } else this.endWithoutCopy(p.opts);
      return true;
    }
    const m = s._cellIconMorph;
    if (m) {
      m.t += dt;
      const reel = s.reels[m.col - 1];
      if (reel?.cellMorph) reel.cellMorph.t = m.t;
      const write = (symbol) => {
        s.grid[m.row - 1][m.col - 1] = symbol;
        if (reel?.finalSymbols) reel.finalSymbols[m.row - 1] = symbol;
      };
      if (m.phase === "cycle") {
        if (m.t < m.dur) {
          if (m.t >= m.nextCycleT) {
            let sym = s.generator.baseSymbol(), tries = 0;
            while (sym === m.targetSymbol && tries < 8) {
              sym = s.generator.baseSymbol();
              tries++;
            }
            write(sym);
            m.nextCycleT = m.t + Math.max(0.025, m.cycleInterval + Math.max(0, Math.min(1, m.t / Math.max(1e-3, m.dur))) * 0.035);
          }
          return true;
        }
        write(m.targetSymbol);
        s.resolveGoldenLeverCell(s.grid, false);
        m.phase = "windup";
        m.t = 0;
        if (reel?.cellMorph) Object.assign(reel.cellMorph, { phase: "windup", t: 0, windupDur: m.windupDur });
        return true;
      }
      if (m.phase === "windup") {
        if (m.t < m.windupDur) return true;
        m.phase = "slam";
        m.t = 0;
        if (reel?.cellMorph) Object.assign(reel.cellMorph, { phase: "slam", t: 0, slamDur: m.slamDur });
        return true;
      }
      if (m.phase === "slam" && m.t < m.slamDur) return true;
      write(m.targetSymbol);
      s.resolveGoldenLeverCell(s.grid, false);
      if (reel) reel.cellMorph = { active: true, phase: "impact", t: 0, row: m.row, impactDur: m.impactDur };
      delete s._cellIconMorph;
      s.replacePayoutToken(m.row, m.col);
      s.evaluateWin();
      if (m.paidWinningSymbols) {
        this.filterPaid(m.paidWinningSymbols);
        s.result.won = s.result.won || m.nudgeWon === true;
      }
      s.result._corePostEvaluateComplete = true;
      s.result._copycapApplied = true;
      s._cellIconMorphImpactDelay = Math.max(0, m.settleDelay ?? 0.08);
      protectedCall(() => this.hooks.onCopycapImpact({ row: m.row, col: m.col, symbol: m.targetSymbol, result: s.result }));
      return true;
    }
    s._cellIconMorphImpactDelay = Math.max(0, (s._cellIconMorphImpactDelay ?? 0) - dt);
    if (s._cellIconMorphImpactDelay > 0) return true;
    delete s._cellIconMorphImpactDelay;
    s.spin.active = false;
    if (s.onPostEvaluate) protectedCall(() => s.onPostEvaluate(s.result));
    if (s.result.won && !s.result.awarded) {
      if (s.onWin) {
        s.recordPaidWinningLines(s.result.newWinningLines ?? s.result.winningLines);
        protectedCall(() => s.onWin(s.result));
      }
      s.result.awarded = true;
    }
    if (s.result.won && !s.result.fxStarted) Object.assign(s.result, { highlightActive: true, ht: 0, hd: s.result.hd ?? 0.35, fxStarted: true });
    if (s.onSpinEnd) protectedCall(() => s.onSpinEnd(s.result));
    return true;
  }
};
export {
  OriginalSlotCopycap,
  originalCopycapCellLook
};
