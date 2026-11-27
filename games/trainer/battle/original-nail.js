// ../宝可梦老虎机/src/game/OriginalSlotLuckyNail.ts
var OriginalSlotLuckyNail = class {
  constructor(slot, respin, blocksAssists) {
    this.slot = slot;
    this.respin = respin;
    this.blocksAssists = blocksAssists;
  }
  beginChoice(candidates) {
    if (this.blocksAssists() || !candidates?.length || this.slot.spin.active) return false;
    const state = { active: true, phase: "choose", stopQueued: false, candidates };
    this.slot._luckyNail = state;
    return true;
  }
  select(candidate) {
    if (this.blocksAssists()) return false;
    const s = this.slot, l = s._luckyNail;
    if (!l?.active || l.phase !== "choose" || !candidate) return false;
    const col = Math.floor(Number(candidate.rerollCol) || 0);
    if (col < 1 || col > s.cols) return false;
    const target = [1, 2, 3].map(() => s.generator.symbol(s._coreSpinMods?.jokerChance));
    l.phase = "spinning";
    l.selected = candidate;
    l.col = col;
    if (this.respin.startSingle(col, target, { coreKey: "LuckyNail", timing: { accelTime: 0.09, decelTime: 0.01, impactAmp: 0.34, impactDur: 0.3, manualStop: true, settleTime: 0.03, vmax: 8, stopAt: Infinity } }).started) {
      s.result._luckyNailRespin = true;
      return true;
    }
    l.phase = "choose";
    delete l.selected;
    delete l.col;
    return false;
  }
  beginAuto(candidates) {
    if (this.blocksAssists() || !this.beginChoice(candidates)) return false;
    const c = candidates[this.slot.generator.random(candidates.length) - 1];
    if (this.select(c)) return true;
    delete this.slot._luckyNail;
    return false;
  }
  requestStop() {
    if (this.blocksAssists()) return false;
    const l = this.slot._luckyNail;
    if (!l?.active || l.phase !== "spinning") return false;
    l.phase = "stopping";
    l.stopQueued = true;
    const reel = this.slot.reels[l.col - 1];
    if (reel?.manualStop) {
      reel.manualStopRequested = true;
      if (reel.state === "accelerate") reel.state = "cruise";
    }
    return true;
  }
};

// ../宝可梦老虎机/src/game/ReelMotion.ts
var wrap = (n, len) => ((n - 1) % len + len) % len + 1;
var outCubic = (p) => 1 - (1 - p) * (1 - p) * (1 - p);
function updateReelHit(reel, dt) {
  if (reel.spinSpark) {
    if (reel.spinning && (reel.state === "accelerate" || reel.state === "cruise")) reel.spinSpark.t = (reel.spinSpark.t ?? 0) + dt;
    else delete reel.spinSpark;
  }
  const h = reel.hit;
  if (!h?.active) return;
  h.t = (h.t ?? 0) + dt;
  const duration = h.dur ?? 0.35;
  if (h.t >= duration) {
    h.active = false;
    h.offset = 0;
    h.squashX = h.squashY = 1;
    return;
  }
  const p = Math.max(0, Math.min(1, h.t / duration)), amp = h.amp ?? 0.35;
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
function hit(reel) {
  const h = reel.hit ??= { active: false, offset: 0, squashX: 1, squashY: 1 };
  h.active = true;
  h.t = 0;
  h.offset = 0;
  h.squashX = h.squashY = 1;
  return h;
}
function impact(host, reel, col) {
  if (reel._stopSfxPlayed) return;
  host.onImpact(reel, col);
  reel._stopSfxPlayed = true;
}
function updateReelMotion(host, dt) {
  if (!host.skipTransientTicks) host.reels.forEach((r) => updateReelHit(r, dt));
  if (!host.spin.active) return false;
  host.spin.t += dt;
  let allStopped = true;
  host.reels.forEach((r, index) => {
    const col = index + 1;
    if (!r.spinning) return;
    if (r.state === "accelerate") {
      r.t += dt;
      const p = Math.min(1, r.t / r.accelTime);
      r.speed = r.vmax * (1 - (1 - p) * (1 - p));
      r.pos += r.speed * dt;
      if (p >= 1) {
        r.state = "cruise";
        r.t = 0;
        r.speed = r.vmax;
      }
    } else if (r.state === "cruise") {
      r.speed = r.vmax;
      r.pos += r.speed * dt;
      if (r.manualStop && r.manualStopRequested) {
        const shift = Math.floor(r.pos + 0.5);
        r.targetFinalSymbols = [1, 2, 3].map((row) => r.strip[wrap(r.stripStart + (row - shift - 1), r.stripLen)]);
        r.targetShift = shift;
        r.manualStopRequestPos = r.pos;
        r.pos = shift;
        r.state = "settle";
        r.speed = 0;
        r.t = 0;
        r.startPos = shift;
        hit(r);
        impact(host, r, col);
      } else if (r.hammerFate && host.isHammerFateTimedOut() || !r.hammerFate && host.spin.t >= r.stopAt) {
        r.targetShift = Math.floor(r.pos) + host.randomInteger(4 + col - 1, 6 + col - 1);
        if (r.strip && r.stripLen !== void 0 && r.stripStart !== void 0) {
          const stop = wrap(r.stripStart - r.targetShift, r.stripLen);
          r.stopIndex = stop;
          if (r.targetFinalSymbols) {
            for (let row = 0; row < 3; row++) r.strip[wrap(stop + row, r.stripLen)] = r.targetFinalSymbols[row];
            r.finalSymbols = [...r.targetFinalSymbols];
          }
          host.reelStripPos[col] = stop;
          if (!r.hammerFate) {
            const len = Math.max(r.sequenceLen ?? 0, r.targetShift + 3), sequence = {};
            for (let i = 1; i <= len; i++) sequence[i] = r.strip[wrap(stop + (i - 1) - r.targetShift, r.stripLen)];
            sequence[0] = r.strip[wrap(stop - r.targetShift - 1, r.stripLen)];
            r.sequence = sequence;
            r.sequenceLen = len;
          }
        }
        if (r.hardStop) {
          r.pos = r.targetShift ?? r.pos;
          r.state = "settle";
          r.t = 0;
          r.startPos = r.pos;
          r.speed = 0;
          hit(r);
          delete r.spinSpark;
          impact(host, r, col);
        } else {
          r.state = "decelerate";
          r.t = 0;
          r.startPos = r.pos;
          r.speed = r.vmax;
          const distance = Math.max(0, (r.targetShift ?? r.pos) - r.pos);
          if (distance <= 0) {
            r.state = "settle";
            r.t = 0;
            r.startPos = r.pos;
            r.speed = 0;
          } else {
            r.decelAcc = r.speed * r.speed / (2 * distance);
            if (!(r.decelAcc > 0)) r.decelAcc = r.vmax / Math.max(1e-3, r.decelTime);
          }
        }
      }
    } else if (r.state === "manual_stop") {
      r.speed = r.vmax;
      r.pos += r.speed * dt;
      if (r.pos >= (r.targetShift ?? r.pos)) {
        r.pos = r.targetShift ?? r.pos;
        r.speed = 0;
        r.state = "settle";
        r.t = 0;
        r.startPos = r.pos;
        hit(r);
        impact(host, r, col);
      }
    } else if (r.state === "decelerate") {
      const a = r.decelAcc ?? r.vmax / Math.max(1e-3, r.decelTime);
      const move = r.speed * dt - 0.5 * a * dt * dt;
      r.pos += move < 0 ? 0 : move;
      r.speed -= a * dt;
      const target = r.targetShift ?? r.pos;
      if (target - r.pos <= 0.15 && !r.hit?.active) {
        const h = hit(r);
        h.dur ??= 0.5;
        h.amp ??= 0.2;
      }
      if (r.speed <= 0 || r.pos >= target) {
        if (r.pos > target) r.pos = target;
        r.speed = 0;
        r.state = "settle";
        r.t = 0;
        r.startPos = r.pos;
        impact(host, r, col);
        if (!r.hit?.active) {
          const h = hit(r);
          h.dur = 0.5;
          h.amp = 0.2;
        }
      }
    } else if (r.state === "settle") {
      r.t += dt;
      const p = Math.min(1, r.t / r.settleTime), target = r.targetShift ?? r.startPos;
      r.pos = r.startPos + (target - r.startPos) * outCubic(p);
      if (p >= 1) {
        r.pos = target;
        r.state = "stopped";
        r.spinning = false;
        impact(host, r, col);
        if (r.strip && r.stripLen !== void 0 && r.stripStart !== void 0) r.finalSymbols = [1, 2, 3].map((row) => r.strip[wrap(r.stripStart + (row - target) - 1, r.stripLen)]);
        if (r.hammerFate) host.updateHammerFateGoldenCell(col);
      }
    } else return;
    allStopped = false;
  });
  if (allStopped && (host.spin.winHold ?? 0) > 0) {
    host.spin.reelsStopped = true;
    host.spin.winHold -= dt;
    allStopped = false;
  }
  return allStopped;
}

// ../宝可梦老虎机/src/game/OriginalSlotSpecials.ts
var originalBlastSymbols = ["W", "A", "S", "M", "H", "D"];
var isOriginalBaseSymbol = (s) => originalBlastSymbols.includes(s);

// ../宝可梦老虎机/src/game/OriginalSlotRespin.ts
var wrap2 = (n, len) => ((n - 1) % len + len) % len + 1;
var OriginalSlotRespin = class {
  constructor(slot, blocksAssists) {
    this.slot = slot;
    this.blocksAssists = blocksAssists;
  }
  reset(request, opts, multi) {
    const s = this.slot;
    s._singleReelRespin = request;
    s._skipPostEvaluateHookOnce = true;
    s.spin.active = true;
    s.spin.started = true;
    s.spin.t = 0;
    Object.assign(s.result, { checked: false, won: false, awarded: false, highlightActive: false, fxStarted: false, _twistedBellRerolled: opts.twistedBellReroll === true });
    delete s.result.winningLines;
    delete s.result.symbol;
    delete s.result.winSeq;
    delete s.result.visibleWinningLines;
    if (multi) {
      delete s.result._completedCoreRespinKey;
      delete s.result._completedCoreRespinPhase;
    }
  }
  startSingle(column, targetFinalSymbols, opts = {}) {
    const s = this.slot;
    if (this.blocksAssists(s)) return { started: false, reason: "stone" };
    if (!Number.isFinite(column) || column < 1 || column > s.cols || !targetFinalSymbols) return { started: false };
    this.reset({
      started: false,
      col: column,
      targetFinalSymbols,
      delay: Math.max(0, Number(opts.delay) || 0),
      timing: opts.timing,
      allowPostEvaluateChain: opts.allowPostEvaluateChain === true,
      coreKey: opts.coreKey,
      coreRespinPhase: opts.coreRespinPhase
    }, opts, false);
    return { started: true };
  }
  startMulti(targets, opts = {}) {
    const s = this.slot;
    if (this.blocksAssists(s)) return { started: false, reason: "stone" };
    const reels = targets.filter((r) => r.col >= 1 && r.col <= s.cols && r.targetFinalSymbols).map((r) => ({ col: r.col, targetFinalSymbols: r.targetFinalSymbols, timing: r.timing ?? opts.timing }));
    if (!reels.length) return { started: false };
    this.reset({
      started: false,
      reels,
      delay: Math.max(0, Number(opts.delay) || 0),
      timing: opts.timing,
      newWinsOnly: opts.newWinsOnly === true,
      allowPostEvaluateChain: opts.allowPostEvaluateChain === true,
      coreKey: opts.coreKey,
      coreRespinPhase: opts.coreRespinPhase
    }, opts, true);
    return { started: true };
  }
  beforeMotion(dt, options = {}) {
    const s = this.slot, request = s._singleReelRespin;
    if (!request || request.started) return true;
    request.delay = Math.max(0, (request.delay ?? 0) - dt);
    if (request.delay > 0) {
      if (!options.skipTransientTicks) s.reels.forEach((reel) => updateReelHit(reel, dt));
      return false;
    }
    request.started = true;
    if (request.reels) for (const reel of request.reels) this.startColumn(reel.col, reel.targetFinalSymbols, reel.timing ?? request.timing);
    else this.startColumn(request.col, request.targetFinalSymbols, request.timing);
    const lucky = s._luckyNail;
    if (lucky?.stopQueued && lucky.col !== void 0) {
      const reel = s.reels[lucky.col - 1];
      if (reel?.manualStop) {
        reel.manualStopRequested = true;
        if (reel.state === "accelerate") reel.state = "cruise";
      }
    }
    const cols = request.reels?.map((reel) => reel.col) ?? [request.col];
    if (!options.skipTransientTicks) for (const col of cols) {
      const spark = s.reels[col - 1]?.spinSpark;
      if (spark) spark.t = -dt;
    }
    s.spin.t = 0;
    return true;
  }
  /** Combined entry; do not render between beforeMotion and ordinary update. */
  update(dt, onImpact, options = {}) {
    if (this.beforeMotion(dt, options)) this.slot.updateOrdinarySpin(dt, onImpact, options);
  }
  startColumn(col, target, timingInput) {
    const timing = timingInput ?? {};
    const s = this.slot, gold = s._coreSpinMods?.goldenCell;
    if (gold && Number(gold.col) === col && !isOriginalBaseSymbol(target[Number(gold.row) - 1])) delete s._coreSpinMods.goldenCell;
    const chance = Math.max(0, Math.min(0.05, Number(s._coreSpinMods?.jokerChance) || 0));
    s.reelStrips ??= {};
    s.reelStripPos ??= {};
    s.reelStripLen ??= 64;
    let strip = s.reelStrips[col];
    if (!strip) {
      strip = {};
      for (let i = 1; i <= s.reelStripLen; i++) strip[i] = s.generator.symbol(chance);
      s.reelStrips[col] = strip;
      s.reelStripPos[col] = 1;
    }
    let len = 0;
    while (strip[len + 1] !== void 0) len++;
    if (len <= 0) {
      len = s.reelStripLen;
      for (let i = 1; i <= len; i++) strip[i] = s.generator.symbol(chance);
      s.reelStrips[col] = strip;
    }
    const start = s.reelStripPos[col] ?? 1;
    for (let r = 1; r <= 3; r++) {
      const symbol = s.grid?.[r - 1]?.[col - 1];
      if (symbol !== void 0) strip[wrap2(start + r - 1, len)] = symbol;
    }
    const count = s.generator.random(18, 32), sequence = {};
    for (let i = 1; i <= count; i++) sequence[i] = strip[wrap2(start + i - 1, len)];
    sequence[0] = strip[wrap2(start - 1, len)];
    const reel = {
      decelAcc: 0,
      manualStopRequested: false,
      pos: 0,
      speed: 0,
      spinning: true,
      state: "accelerate",
      t: 0,
      vmax: timing.vmax ?? 18,
      accelTime: timing.accelTime ?? 0.1,
      decelTime: timing.decelTime ?? 0.22,
      settleTime: timing.settleTime ?? 0.18,
      strip,
      stripLen: len,
      stripStart: start,
      sequence,
      sequenceLen: count,
      stopAt: timing.stopAt ?? 0.34,
      targetFinalSymbols: target,
      hardStop: timingInput ? timing.hardStop === true : void 0,
      manualStop: timingInput ? timing.manualStop === true : void 0,
      stopSfx: timing.stopSfx,
      stopSfxPitch: timing.stopSfxPitch ?? 1.35,
      stopSfxVolumeMul: timing.stopSfxVolumeMul ?? 1,
      onImpact: timing.onImpact,
      hit: { active: false, offset: 0, squashX: 1, squashY: 1, t: 0, dur: timing.impactDur ?? 0.5, amp: timing.impactAmp ?? 0.2 }
    };
    if (timing.sparkWhileSpinning === true) reel.spinSpark = { t: 0, phase: timing.sparkPhase ?? 1, count: timing.sparkCount ?? 10, intensity: timing.sparkIntensity ?? 1, color: timing.sparkColor ?? [1, 0.62, 0.08] };
    s.reels[col - 1] = reel;
  }
  canHammerFateStop(column) {
    const s = this.slot;
    if (this.blocksAssists(s)) return false;
    if (!Number.isInteger(column) || !s._hammerFate?.active || !s.spin.active) return false;
    const r = s.reels[column - 1];
    return !!(r?.hammerFate && r.spinning && !r.hammerStopRequested && !s.isHammerFateTimedOut() && (r.state === "accelerate" || r.state === "cruise"));
  }
  requestHammerFateStop(column) {
    const s = this.slot;
    if (this.blocksAssists(s) || !this.canHammerFateStop(column)) return false;
    const reel = s.reels[column - 1];
    reel.manualStopRequestPos = reel.pos;
    reel.hammerStopRequested = true;
    reel.targetShift = Math.floor(reel.pos ?? 0) + 1;
    reel.stopIndex = wrap2(reel.stripStart - reel.targetShift, reel.stripLen);
    s.reelStripPos[column] = reel.stopIndex;
    reel.speed = reel.vmax;
    reel.t = 0;
    reel.state = "manual_stop";
    return true;
  }
  advanceManualReels(seconds) {
    const s = this.slot, dt = Math.max(0, Math.min(Number(seconds) || 0, 3600));
    if (dt <= 0 || !s.spin.active) return false;
    let advanced = false;
    for (const reel of s.reels) if (reel.spinning && (reel.state === "accelerate" || reel.state === "cruise") && (reel.hammerFate && !reel.hammerStopRequested || reel.manualStop && !reel.manualStopRequested)) {
      reel.pos += (reel.vmax ?? reel.speed ?? 0) * dt;
      advanced = true;
    }
    return advanced;
  }
};
export {
  OriginalSlotLuckyNail,
  OriginalSlotRespin,
  updateReelMotion
};
