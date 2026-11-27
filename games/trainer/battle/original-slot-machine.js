// src/game/ReelMotion.ts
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

// src/game/SlotRules.ts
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
function isJackpotResult(result, grid) {
  return !!result?.checked && (result._jackpot === true || isJackpotGrid(grid));
}

// src/game/SlotMachine.ts
var truth = (v) => v !== void 0 && v !== null && v !== false;
var num = (v) => v === void 0 || typeof v === "string" && v.trim() === "" ? 0 : Number(v) || 0;
var cell = (v) => ({ row: Math.max(1, Math.min(3, Math.floor(num(v?.row)))), col: Math.max(1, Math.min(3, Math.floor(num(v?.col)))) });
var wrap2 = (v, len) => ((v - 1) % len + len) % len + 1;
var eligible = (symbol) => ["W", "A", "S", "M", "H", "D"].includes(symbol);
function freshResult() {
  return { awarded: false, checked: false, fxStarted: false, hd: 0.35, highlightActive: false, ht: 0, won: false };
}
var SlotMachine = class {
  constructor(ui, generator, hooks) {
    this.ui = ui;
    this.generator = generator;
    this.hooks = hooks;
    this.rows = ui.slot.rows;
    this.cols = ui.slot.cols;
  }
  rows;
  cols;
  forceWinOnce = false;
  spin = { active: false, started: false, t: 0 };
  reels = [];
  stopTimes = [0.6, 0.9, 1.2];
  result = freshResult();
  grid;
  pendingGrid;
  _coreSpinMods;
  stoneWinLinesOnce;
  stonePackOnce;
  stoneSpinOnce;
  stoneSpinTimingOnce;
  sandboxNextJokerWin;
  sandboxNextWinLines;
  sandboxNextWinSymbol;
  _resonoscopeNudgePreview;
  _doubleLedgerCascade;
  _doubleLedgerCascadePending;
  _witchTorchPending;
  _luckyNail;
  _copycapPending;
  _payoutTokens;
  _hammerFate;
  _chaliceGreedSpinKey;
  _goldToothSpinKey;
  _spinInitiatedNearBattleStart;
  _questAutomaticSpin;
  _sporeStrips;
  _preRevealOutcomeMeta;
  _tutorialSpin;
  _winPityTrackWaveId;
  _winPityForcedThisSpin;
  _hiddenLuckSpinContext;
  _wave1GuaranteeArmed;
  _singleReelRespin;
  _skipPostEvaluateHookOnce;
  previousWinningLines;
  reelStrips;
  reelStripPos;
  reelStripLen;
  onPreRevealOutcome;
  onPostEvaluate;
  onWin;
  onSpinEnd;
  buildResultGrid() {
    return this.generator.buildResultGrid(this);
  }
  initGrid() {
    this.grid = this.buildResultGrid();
    delete this.pendingGrid;
    delete this._resonoscopeNudgePreview;
    delete this._doubleLedgerCascade;
    delete this._doubleLedgerCascadePending;
    delete this._witchTorchPending;
    delete this._luckyNail;
    delete this._copycapPending;
  }
  isNudging() {
    return this.reels.some((r) => r.nudge?.active);
  }
  resolveGoldenLeverCell(grid, allowReveal) {
    const mods = this._coreSpinMods, gold = mods?.goldenCell;
    if (!gold || eligible(grid[num(gold.row) - 1]?.[num(gold.col) - 1])) return;
    const choices = [];
    if (allowReveal) {
      for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) if (eligible(grid[r]?.[c])) choices.push({ row: r + 1, col: c + 1, revealed: false });
    }
    mods.goldenCell = choices.length > 0 ? choices[this.generator.random(choices.length) - 1] : void 0;
  }
  startSpin() {
    if (this.spin.active) return;
    if (this.hooks.stoneActive() && !truth(this.stoneSpinOnce) && !truth(this.stonePackOnce) && !truth(this.stoneWinLinesOnce)) return false;
    if (truth(this._witchTorchPending) || this.isNudging() || truth(this._copycapPending) || this._doubleLedgerCascade?.active || this._luckyNail?.active) return false;
    delete this._resonoscopeNudgePreview;
    delete this._payoutTokens;
    delete this._hammerFate;
    const stone = this.stoneSpinOnce === true || this.stonePackOnce !== void 0 || this.stoneWinLinesOnce !== void 0;
    delete this.stoneSpinOnce;
    if (stone) this._coreSpinMods = {};
    delete this._chaliceGreedSpinKey;
    delete this._goldToothSpinKey;
    for (const [field, key] of [["oracleHandMirror", "oracle_hand_mirror"], ["jesterCandle", "jester_candle"], ["echoShell", "echo_shell"]]) {
      const config = this._coreSpinMods?.[field];
      if (config) {
        const meta = { waveId: config.waveId, isStoneSpin: truth(config.isStoneSpin) || truth(this.stonePackOnce) || truth(this.stoneWinLinesOnce) };
        if (field === "echoShell") meta.repeatSpin = config.repeatSpin;
        this.hooks.beginCore(key, meta);
      }
    }
    if (this._coreSpinMods?.goldTooth && !truth(this.stonePackOnce) && !truth(this.stoneWinLinesOnce)) this._goldToothSpinKey = this.hooks.beginCore("gold_tooth", this._coreSpinMods.goldTooth);
    if (this._coreSpinMods?.chaliceGreed) this._chaliceGreedSpinKey = this.hooks.beginCore("chalice_greed", this._coreSpinMods.chaliceGreed);
    const mods = this._coreSpinMods;
    if (mods?.hammerFate && !truth(this.stonePackOnce) && !truth(this.sandboxNextJokerWin) && this.hooks.hammerConsume(mods.hammerFateWaveId)) this._hammerFate = { active: true, waveId: mods.hammerFateWaveId };
    this.hooks.reportSpin(stone ? "stone" : this._questAutomaticSpin ? "auto" : "player");
    this.spin.active = true;
    this.spin.started = true;
    this.spin.t = 0;
    const timer = this.ui.battlefield?.waveTimer ?? this.hooks.globalWaveTimer();
    this._spinInitiatedNearBattleStart = !!(timer && (timer.state === "fading" || timer.state === "countdown" && timer.dur - timer.t <= 2));
    this.result = freshResult();
    if (stone) this.result.isStoneSpin = true;
    if (this.stonePackOnce) {
      this.result.stonePack = this.stonePackOnce;
      delete this.stonePackOnce;
    }
    const timing = this.stoneSpinTimingOnce;
    delete this.stoneSpinTimingOnce;
    this.spin.fastRolling = timing ? true : void 0;
    this.spin.winHold = timing?.winHold;
    delete this.spin.reelsStopped;
    const oldGrid = this.grid, next = this.buildResultGrid(), chance = Math.max(0, Math.min(0.05, num(this._coreSpinMods?.jokerChance)));
    let jokers = (this._coreSpinMods?.forceJokerCells ?? []).map(cell);
    if (jokers.length === 0 && this._coreSpinMods?.forceJokerCell) jokers.push(cell(this._coreSpinMods.forceJokerCell));
    let forced;
    if (this._coreSpinMods?.forceCells) {
      forced = {};
      for (const item of this._coreSpinMods.forceCells) {
        const at = cell(item);
        if (truth(item.symbol)) (forced[at.col] ??= {})[at.row] = item.symbol;
      }
    }
    let locked = this._coreSpinMods?.lockedReels;
    if (this.result._sandboxJokerWin) {
      jokers = [];
      forced = void 0;
      locked = void 0;
    }
    if (this._hammerFate) locked = void 0;
    if (this.result.stoneUnitsByLine) {
      jokers = [];
      forced = void 0;
      locked = void 0;
    }
    const banned = this._coreSpinMods?.bannedSymbol, assigned = /* @__PURE__ */ new Set(), available = [];
    for (let at of jokers) {
      let id = at.row + ":" + at.col;
      if (locked?.[at.col] || assigned.has(id)) {
        const choices = [];
        for (let r = 1; r <= 3; r++) for (let c = 1; c <= this.cols; c++) if (!locked?.[c] && !assigned.has(r + ":" + c)) choices.push({ row: r, col: c });
        if (choices.length === 0) continue;
        at = choices[this.generator.random(1, choices.length) - 1];
        id = at.row + ":" + at.col;
      }
      assigned.add(id);
      available.push(at);
    }
    jokers = available;
    if (this._coreSpinMods) {
      this._coreSpinMods.forceJokerCells = jokers;
      this._coreSpinMods.forceJokerCell = jokers[0];
    }
    this.pendingGrid = next;
    this.reels = [];
    this.reelStrips ??= {};
    this.reelStripPos ??= {};
    this.reelStripLen ??= 64;
    const spore = this._coreSpinMods?.sporeSymbol, refresh = truth(this._hammerFate) || truth(spore) || truth(this._sporeStrips);
    this._sporeStrips = truth(spore) ? true : void 0;
    for (let col = 1; col <= this.cols; col++) {
      let strip = refresh ? void 0 : this.reelStrips[col];
      if (!strip) {
        strip = {};
        for (let i = 1; i <= this.reelStripLen; i++) strip[i] = this.generator.symbol(chance);
        this.reelStrips[col] = strip;
        this.reelStripPos[col] = 1;
      }
      let len = 0;
      while (strip[len + 1] !== void 0) len++;
      if (len <= 0) {
        len = this.reelStripLen;
        for (let i = 1; i <= len; i++) strip[i] = this.generator.symbol(chance);
        this.reelStrips[col] = strip;
      }
      let marked;
      if (truth(banned) && oldGrid) {
        for (let r = 1; r <= 3; r++) if (oldGrid[r - 1]?.[col - 1] === banned) (marked ??= {})[r] = true;
      }
      const start = this.reelStripPos[col] ?? 1;
      if (oldGrid) for (let r = 1; r <= 3; r++) {
        const value = oldGrid[r - 1]?.[col - 1];
        if (truth(value)) strip[wrap2(start + r - 1, len)] = value;
      }
      const reel = {
        decelAcc: 0,
        decelTime: 0.25,
        pos: 0,
        speed: 0,
        spinning: true,
        state: "accelerate",
        t: 0,
        vmax: timing?.vmax ?? 18,
        accelTime: timing?.accelTime ?? 0.15,
        settleTime: timing?.settleTime ?? 0.2,
        stopAt: timing?.stopTimes?.[col - 1] ?? this.stopTimes?.[col - 1] ?? 0.6 + 0.3 * (col - 1),
        strip,
        stripLen: len,
        stripStart: start
      };
      if (locked?.[col] && oldGrid) {
        const final = [1, 2, 3].map((r) => oldGrid[r - 1]?.[col - 1] ?? next[r - 1][col - 1]);
        for (let r = 1; r <= 3; r++) {
          next[r - 1][col - 1] = final[r - 1];
          strip[wrap2(start + r - 1, len)] = final[r - 1];
        }
        Object.assign(reel, {
          accelTime: 0,
          decelAcc: 0,
          decelTime: 0,
          pos: 0,
          sequenceLen: 0,
          settleTime: 0,
          speed: 0,
          spinning: false,
          state: "stopped",
          stopAt: 0,
          t: 0,
          targetShift: 0,
          vmax: 0,
          stopIndex: start,
          finalSymbols: final,
          targetFinalSymbols: final,
          hit: { active: false, amp: 0.2, dur: 0.5, offset: 0, squashX: 1, squashY: 1, t: 0 }
        });
      } else {
        if (forced?.[col]) for (const [row, value] of Object.entries(forced[col])) next[Number(row) - 1][col - 1] = value;
        for (const at of jokers) if (at.col === col) next[at.row - 1][col - 1] = "Joker";
        const sequenceLen = this.generator.random(32, 64), sequence = {};
        for (let i = 1; i <= sequenceLen; i++) sequence[i] = strip[wrap2(start + i - 1, len)];
        sequence[0] = strip[wrap2(start - 1, len)];
        Object.assign(reel, {
          sequence,
          sequenceLen,
          targetFinalSymbols: [next[0][col - 1], next[1][col - 1], next[2][col - 1]],
          banStampMarkedSequence: marked,
          stopSfxPitch: timing?.stopSfxPitch,
          stopSfxVolumeMul: timing?.stopSfxVolumeMul,
          onImpact: timing?.onImpact,
          hit: { active: false, offset: 0, squashX: 1, squashY: 1, t: 0, dur: timing?.impactDur ?? 0.5, amp: timing?.impactAmp ?? 0.2 }
        });
        if (timing?.hardStop === true) reel.hardStop = true;
      }
      this.reels.push(reel);
    }
    if (truth(banned) && !this.result._sandboxJokerWin) {
      for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) if (next[r]?.[c] === banned) next[r][c] = this.generator.baseSymbol();
    }
    delete this._preRevealOutcomeMeta;
    if (!this._hammerFate && !this.result._sandboxJokerWin && this.onPreRevealOutcome) {
      try {
        const meta = this.onPreRevealOutcome(next);
        if (meta && typeof meta === "object") this._preRevealOutcomeMeta = meta;
      } catch {
      }
    }
    this.resolveGoldenLeverCell(next, true);
    this.reels.forEach((r, i) => {
      r.targetFinalSymbols = [next[0]?.[i], next[1]?.[i], next[2]?.[i]];
      if (!r.spinning) r.finalSymbols = [...r.targetFinalSymbols];
    });
    if (this._hammerFate) this.configureHammerFateReels(jokers, forced);
  }
  configureHammerFateReels(jokers, forced) {
    let gold = this._coreSpinMods?.goldenCell;
    const timing = this.hooks.hammerTiming;
    this.reels.forEach((r, i) => {
      const col = i + 1;
      r.hammerFate = true;
      delete r.targetFinalSymbols;
      delete r.hardStop;
      r.vmax = timing.vmax;
      r.accelTime = timing.accelTime;
      r.settleTime = timing.settleTime;
      if (r.hit) {
        r.hit.dur = timing.impactDur;
        r.hit.amp = timing.impactAmp;
      }
      r.stopSfxPitch = timing.stopSfxPitch;
      r.stopSfxVolumeMul = timing.stopSfxVolumeMul;
      r.onImpact = (column) => {
        const others = this.reels.every((other, j) => j + 1 === column || !other.spinning || other.state === "settle");
        this.hooks.hammerImpact(column, others);
      };
      const shift = Math.max(3, Math.floor(r.vmax * r.stopAt * 0.5));
      for (const [row, symbol] of Object.entries(forced?.[col] ?? {})) r.strip[wrap2(r.stripStart + Number(row) - 1 - shift, r.stripLen)] = symbol;
      for (const at of jokers) if (at.col === col) r.strip[wrap2(r.stripStart + at.row - 1 - shift, r.stripLen)] = "Joker";
      if (gold && num(gold.col) === col) {
        let index = wrap2(r.stripStart + (num(gold.row) || 1) - 1 - shift, r.stripLen);
        for (let j = 1; j <= r.stripLen; j++) {
          if (eligible(r.strip[index])) {
            r.hammerGoldIndex = index;
            break;
          }
          index = wrap2(index - 1, r.stripLen);
        }
        if (r.hammerGoldIndex === void 0) {
          delete this._coreSpinMods.goldenCell;
          gold = void 0;
        }
      }
      for (let j = 0; j <= r.sequenceLen; j++) r.sequence[j] = r.strip[wrap2(r.stripStart + j - 1, r.stripLen)];
    });
  }
  /** Only ordinary motion; callers must dispatch special core/nudge animations
   * and the result settlement pipeline before exposing a complete slot update. */
  updateReels(dt, onImpact, options = {}) {
    return updateReelMotion({
      spin: this.spin,
      reels: this.reels,
      reelStripPos: this.reelStripPos,
      randomInteger: (a, b) => this.generator.random(a, b),
      isHammerFateTimedOut: () => this.isHammerFateTimedOut(),
      skipTransientTicks: options.skipTransientTicks,
      onImpact: (reel, col) => {
        const r = reel;
        onImpact(r, col);
        if (r.onImpact && !r._impactCallbackPlayed) {
          try {
            r.onImpact(col);
          } catch {
          }
          r._impactCallbackPlayed = true;
        }
      },
      updateHammerFateGoldenCell: (col) => this.updateHammerFateGoldenCell(col)
    }, dt);
  }
  isHammerFateTimedOut() {
    const timer = this.ui.battlefield?.waveTimer ?? this.hooks.globalWaveTimer();
    return !!(timer && !timer.disabled && (timer.state === "fading" || timer.state === "countdown" && timer.dur > 0 && timer.dur <= timer.t));
  }
  updateHammerFateGoldenCell(column) {
    const gold = this._coreSpinMods?.goldenCell, r = gold && num(gold.col) === column ? this.reels[column - 1] : void 0;
    if (!r?.hammerFate || r.hammerGoldIndex === void 0 || r.targetShift === void 0) return;
    for (let row = 1; row <= 3; row++) if (wrap2(r.stripStart + row - 1 - r.targetShift, r.stripLen) === r.hammerGoldIndex) {
      gold.row = row;
      return;
    }
    delete this._coreSpinMods.goldenCell;
  }
  ensurePayoutTokens() {
    const tokens = this._payoutTokens ??= { nextId: 0, ids: [[], [], []], symbols: [[], [], []], paid: {} };
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const symbol = this.grid?.[r]?.[c];
      if (tokens.ids[r][c] === void 0 || tokens.symbols[r][c] !== symbol) {
        tokens.ids[r][c] = ++tokens.nextId;
        tokens.symbols[r][c] = symbol;
      }
    }
    return tokens;
  }
  payoutTokenKey(line) {
    const tokens = this.ensurePayoutTokens(), cells = winningLines[line - 1];
    return cells ? cells.map(([r, c]) => tokens.ids[r][c]).sort((a, b) => a - b).join(":") : void 0;
  }
  recordPaidWinningLines(lines) {
    const tokens = this.ensurePayoutTokens();
    for (const line of lines ?? []) {
      const key = this.payoutTokenKey(line);
      if (key !== void 0) tokens.paid[key] = true;
    }
  }
  unpaidWinningLines(lines) {
    const tokens = this.ensurePayoutTokens();
    return (lines ?? []).filter((line) => !tokens.paid[this.payoutTokenKey(line)]);
  }
  replacePayoutToken(row, col) {
    const tokens = this.ensurePayoutTokens();
    tokens.ids[row - 1][col - 1] = ++tokens.nextId;
    tokens.symbols[row - 1][col - 1] = this.grid[row - 1][col - 1];
  }
  evaluateWin() {
    const evaluated = evaluateGrid(this.grid);
    this.result.checked = true;
    this.result.won = evaluated.winningLines.length > 0;
    this.result.winningLines = evaluated.winningLines;
    this.result.symbol = evaluated.symbol ?? void 0;
    this.result.symbolsByLine = evaluated.symbolsByLine;
    this.result._jackpot = isJackpotResult(this.result, this.grid);
    this.ensurePayoutTokens();
    this.previousWinningLines = evaluated.winningLines;
    return this.result;
  }
  finishHammerFateSpin() {
    if (!this._hammerFate?.active) return;
    this._hammerFate.active = false;
    this.result._hammerFateSpin = true;
    const gold = this._coreSpinMods?.goldenCell, r = gold ? this.reels[num(gold.col) - 1] : void 0;
    if (!gold || !r?.hammerGoldIndex) return;
    for (let row = 1; row <= 3; row++) if (wrap2(r.stripStart + row - 1 - r.targetShift, r.stripLen) === r.hammerGoldIndex) {
      gold.row = row;
      return;
    }
    delete this._coreSpinMods.goldenCell;
  }
  /** Original ordinary update path through settlement and callback dispatch.
   * A host must dispatch special cascade/nudge/morph animations separately.
   * onWin supplies the original main host's rewards/units; no rewards are invented. */
  updateOrdinarySpin(dt, onImpact, options = {}) {
    if (!options.skipTransientTicks && this.result.highlightActive) {
      this.result.ht = (this.result.ht ?? 0) + dt;
      if (this.result.ht >= (this.result.hd ?? 0.35)) this.result.highlightActive = false;
    }
    if (!this.updateReels(dt, onImpact, options)) return;
    this.spin.active = false;
    const final = Array.from({ length: this.rows }, () => []);
    for (let col = 1; col <= this.cols; col++) {
      const r = this.reels[col - 1];
      for (let row = 1; row <= 3; row++) {
        if (r?.finalSymbols) final[row - 1][col - 1] = r.finalSymbols[row - 1];
        else if (r?.strip && r.stripLen !== void 0 && this.reelStripPos?.[col] !== void 0) final[row - 1][col - 1] = r.strip[wrap2(this.reelStripPos[col] + row - 1, r.stripLen)];
        else if (this.pendingGrid) final[row - 1][col - 1] = this.pendingGrid[row - 1]?.[col - 1];
      }
    }
    this.grid = final;
    delete this.pendingGrid;
    if (this._singleReelRespin) for (const reel of this._singleReelRespin.reels ?? []) for (let row = 1; row <= 3; row++) this.replacePayoutToken(row, reel.col);
    this.finishHammerFateSpin();
    this.reels.forEach((r) => {
      delete r.sequence;
      delete r.sequenceLen;
      r.pos = 0;
      r.speed = 0;
    });
    if (!this.result.checked) {
      const respin = this._singleReelRespin;
      this.evaluateWin();
      if (respin?.coreKey === "LuckyNail") {
        this.result._luckyNailResolved = true;
        this.result._luckyNailRespin = true;
        delete this._luckyNail;
        if (this.result.won !== true) respin.allowPostEvaluateChain = true;
      }
      if (respin?.newWinsOnly) {
        this.result.newWinningLines = [...this.result.winningLines ?? []];
        this.result._twinCherriesApplied = true;
      }
      if (this._preRevealOutcomeMeta) {
        Object.assign(this.result, this._preRevealOutcomeMeta);
        delete this._preRevealOutcomeMeta;
      }
      if (this._skipPostEvaluateHookOnce) {
        delete this._skipPostEvaluateHookOnce;
        delete this._singleReelRespin;
        this.result._corePostEvaluateComplete = true;
        this.result._completedCoreRespinKey = respin?.coreKey;
        this.result._completedCoreRespinPhase = respin?.coreRespinPhase;
        this.result._allowCorePostEvaluateChain = respin?.allowPostEvaluateChain === true ? true : void 0;
      }
      if (this.onPostEvaluate) {
        try {
          if (truth(this.onPostEvaluate(this.result))) return;
        } catch {
        }
      }
      if (this.result.won && !this.result.awarded) {
        if (this.onWin) {
          this.recordPaidWinningLines(this.result.newWinningLines ?? this.result.winningLines);
          try {
            this.onWin(this.result);
          } catch {
          }
        }
        this.result.awarded = true;
      }
    }
    if (this.result.won && !this.result.fxStarted) {
      this.result.highlightActive = true;
      this.result.ht = 0;
      this.result.hd ??= 0.35;
      this.result.fxStarted = true;
    }
    if (this.onSpinEnd) {
      try {
        this.onSpinEnd(this.result);
      } catch {
      }
    }
  }
};
export {
  SlotMachine
};
