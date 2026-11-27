// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/SlotRules.ts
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
function matchLine(symbols2) {
  if (symbols2.length !== 3 || symbols2.some((s) => s === null || s === void 0 || s === "Blank")) return null;
  let base = null, jokers = 0;
  for (const symbol of symbols2) {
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

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalCoreBoardActions.ts
var signature = (grid) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => String(grid?.[r]?.[c] ?? ""))).join("|");
var jackpot = (r, g) => !!g && isJackpotResult(r ?? { checked: true }, g);
var OriginalCoreBoardActions = class {
  constructor(host) {
    this.host = host;
  }
  candidates(grid) {
    const out = [];
    if (!grid?.[1]?.[1]) return out;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if ((r !== 1 || c !== 1) && grid[r]?.[c]) out.push({ row: r + 1, col: c + 1 });
    return out;
  }
  noteCrooked(c, wave, key, grid, result) {
    if (c.key !== "CrookedFang") return false;
    const candidates = this.candidates(grid);
    if (!jackpot(result, grid) && this.host.echo.available(c, wave, "_crookedFangUsedWave") && candidates.length === 8) {
      c._crookedFangPending = { waveId: wave, spinKey: key, signature: signature(grid), candidates };
      return true;
    }
    delete c._crookedFangPending;
    return false;
  }
  crookedState(wave) {
    for (const c of this.host.runtime(wave)) if (c.key === "CrookedFang") {
      const p = c._crookedFangPending;
      return p?.waveId === wave ? { active: true, available: true, candidates: p.candidates, spinKey: p.spinKey, instance: c } : { active: true, available: false, used: !this.host.echo.available(c, wave, "_crookedFangUsedWave"), instance: c };
    }
  }
  cancelCrooked(wave, key) {
    for (const c of this.host.runtime(wave)) {
      const p = c.key === "CrookedFang" ? c._crookedFangPending : void 0;
      if (p?.waveId === wave && (key === void 0 || p.spinKey === key)) {
        delete c._crookedFangPending;
        return true;
      }
    }
    return false;
  }
  refreshCrooked(result, ctx) {
    if (!result.checked || result.won === true) return false;
    let pending = false;
    for (const c of this.host.runtime(ctx.waveId)) if (c.key === "CrookedFang") pending = this.noteCrooked(c, ctx.waveId, ctx.spinKey, ctx.grid, result) || pending;
    return pending;
  }
  followCrooked(result, ctx) {
    if (this.host.runtime(ctx.waveId).some((c) => c.key === "CrookedFang" && c._crookedFangPending?.waveId === ctx.waveId)) {
      if (result.won) {
        this.cancelCrooked(ctx.waveId);
        return false;
      }
      return this.refreshCrooked(result, ctx);
    }
    return false;
  }
  beginCrooked(row, col, ctx) {
    row = Math.floor(Number(row) || 0);
    col = Math.floor(Number(col) || 0);
    if (row < 1 || row > 3 || col < 1 || col > 3 || row === 2 && col === 2) return;
    if (jackpot(ctx.result, ctx.grid)) {
      this.cancelCrooked(ctx.waveId);
      return;
    }
    for (const c of this.host.runtime(ctx.waveId)) {
      const p = c.key === "CrookedFang" ? c._crookedFangPending : void 0;
      if (p?.waveId === ctx.waveId && this.host.echo.available(c, ctx.waveId, "_crookedFangUsedWave") && signature(ctx.grid) === p.signature && p.candidates.some((at) => at.row === row && at.col === col)) {
        this.host.echo.record(c, ctx.waveId, "_crookedFangUsedWave");
        delete c._crookedFangPending;
        c._uiTrigger = true;
        this.host.pulse(c);
        return { key: "CrookedFang", inst: c, waveId: ctx.waveId, spinKey: p.spinKey, row, col, centerSymbol: ctx.grid[1][1], targetSymbol: ctx.grid[row - 1][col - 1], signature: p.signature };
      }
    }
  }
  completeCrooked(plan, result, grid) {
    if (plan?.key !== "CrookedFang" || !grid?.[1] || signature(grid) !== plan.signature || jackpot(result, grid)) return;
    const before = evaluateGrid(grid);
    [grid[1][1], grid[plan.row - 1][plan.col - 1]] = [grid[plan.row - 1][plan.col - 1], grid[1][1]];
    const after = evaluateGrid(grid), lines = after.winningLines.filter((id) => before.symbolsByLine[id] !== after.symbolsByLine[id]), symbol = lines.length ? after.symbolsByLine[lines[0]] : void 0;
    Object.assign(result, { checked: true, won: lines.length > 0, winningLines: lines, newWinningLines: lines, symbol, symbolsByLine: after.symbolsByLine, awarded: false, fxStarted: false, highlightActive: false, ht: 0, _crookedFangApplied: true });
    delete result.allWinningLinesAfterNudge;
    delete result.winSeq;
    delete result.visibleWinningLines;
    result._jackpot = isJackpotResult(result, grid);
    return { key: plan.key, inst: plan.inst, result, won: lines.length > 0, allWinningLines: after.winningLines, newWinningLines: lines, symbol };
  }
  cubeState(wave) {
    const c = this.host.runtime(wave).find((c2) => c2.key === "TricksterCube");
    return c ? { available: this.host.echo.available(c, wave, "_tricksterCubeUsedWave"), instance: c } : void 0;
  }
  cubePlan(grid, row, col) {
    if (!Number.isInteger(row) || !Number.isInteger(col) || row < 1 || row > 2 || col < 1 || col > 2 || !grid || [0, 1, 2].some((r) => !grid[r] || [0, 1, 2].some((c) => !grid[r][c]))) return;
    const finalGrid = grid.map((r) => [...r]), sources = {};
    for (let r = 1; r <= 3; r++) {
      sources[r] = {};
      for (let c = 1; c <= 3; c++) sources[r][c] = [r, c];
    }
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      finalGrid[row + c - 1][col - r] = grid[row + r - 1][col + c - 1];
      sources[row + c][col + 1 - r] = [row + r, col + c];
    }
    return { row, col, finalGrid, sources };
  }
  cubeRegions(rect) {
    return rect ? [0, 1].flatMap((r) => [0, 1].map((c) => ({ row: r + 1, col: c + 1, x: rect.x + c * rect.w / 2, y: rect.y + r * rect.h / 2, w: rect.w / 2, h: rect.h / 2 }))) : [];
  }
  cubePick(rect, x, y) {
    return this.cubeRegions(rect).find((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
  }
  cubeUse(slot, row, col, wave) {
    const s = this.cubeState(wave);
    if (!s?.available || !slot.canRotate() || !this.cubePlan(slot.grid, row, col)) return;
    this.host.echo.record(s.instance, wave, "_tricksterCubeUsedWave");
    const result = slot.rotate(row, col);
    if (result) {
      s.instance._uiTrigger = true;
      this.host.pulse(s.instance);
      return result;
    }
    this.host.echo.refund(s.instance, wave, "_tricksterCubeUsedWave");
  }
  cubeWinRewards(result, wave, spinKey) {
    return result?.won ? this.host.ledgerRewards(result, wave, spinKey) : void 0;
  }
};

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalSlotSpecials.ts
var copy = (grid) => grid.map((row) => [...row]);
var originalBlastSymbols = ["W", "A", "S", "M", "H", "D"];
var isOriginalBaseSymbol = (s) => originalBlastSymbols.includes(s);
function carryOriginalPayoutTokens(slot, plan) {
  const tokens = slot.ensurePayoutTokens(), ids = [[], [], []], symbols2 = [[], [], []];
  for (let r = 1; r <= 3; r++) for (let c = 1; c <= 3; c++) {
    let fromRow = r, fromCol = c;
    if (plan.sources) {
      const source = plan.sources[r]?.[c];
      fromRow = source?.[0];
      fromCol = source?.[1];
    } else if (plan.dropMap?.[c]?.[r]) {
      const drop = plan.dropMap[c][r];
      fromRow = drop.isNew ? void 0 : drop.fromRow;
    } else if (plan.moved?.[c]) {
      fromRow = void 0;
      for (const [from, to] of Object.entries(plan.moved[c])) if (to === r) {
        fromRow = Number(from);
        break;
      }
    }
    ids[r - 1][c - 1] = (fromRow !== void 0 && fromCol !== void 0 ? tokens.ids[fromRow - 1]?.[fromCol - 1] : void 0) ?? ++tokens.nextId;
    symbols2[r - 1][c - 1] = plan.finalGrid[r - 1][c - 1];
  }
  tokens.ids = ids;
  tokens.symbols = symbols2;
}
function originalBlastable(grid, symbol, opts = {}) {
  if (!isOriginalBaseSymbol(symbol)) return false;
  let required = opts.burstberry ? 5 : opts.keg ? 3 : opts.precision ? 1 : 2;
  if (opts.protectiveGlass || opts.protect && grid[opts.protect.row - 1]?.[opts.protect.col - 1] === symbol) required = Math.max(2, required);
  return grid.flat().filter((s) => s === symbol).length >= required;
}
function planOriginalBlast(grid, symbol, incoming, opts = {}) {
  const oldGrid = copy(grid), finalGrid = [[], [], []], targetCells = {}, primaryTargetCells = {}, moved = {}, dropMap = {}, incomingCells = [];
  const protectedCell = opts.protect && oldGrid[opts.protect.row - 1]?.[opts.protect.col - 1] === symbol ? { ...opts.protect } : void 0, key = (r, c) => r + ":" + c, protectKey = protectedCell && key(protectedCell.row, protectedCell.col);
  for (let r = 1; r <= 3; r++) for (let c = 1; c <= 3; c++) if ((opts.row ? r === opts.row && isOriginalBaseSymbol(oldGrid[r - 1][c - 1]) : oldGrid[r - 1][c - 1] === symbol) && key(r, c) !== protectKey) primaryTargetCells[key(r, c)] = targetCells[key(r, c)] = true;
  const extra = opts.extraCell;
  if (extra && isOriginalBaseSymbol(oldGrid[extra.row - 1]?.[extra.col - 1]) && key(extra.row, extra.col) !== protectKey) primaryTargetCells[key(extra.row, extra.col)] = targetCells[key(extra.row, extra.col)] = true;
  const primaryRemoved = Object.keys(primaryTargetCells).length;
  if (opts.expand) for (const id of Object.keys(primaryTargetCells)) {
    const [r, c] = id.split(":").map(Number);
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (isOriginalBaseSymbol(oldGrid[r + dr - 1]?.[c + dc - 1]) && key(r + dr, c + dc) !== protectKey) targetCells[key(r + dr, c + dc)] = true;
  }
  const rise = opts.rise === true, step = rise ? 1 : -1;
  let removed = 0;
  for (let c = 1; c <= 3; c++) {
    moved[c] = {};
    dropMap[c] = {};
    let dest = rise ? 1 : 3;
    for (let r = rise ? 1 : 3; rise ? r <= 3 : r >= 1; r += step) {
      if (targetCells[key(r, c)]) removed++;
      else {
        finalGrid[dest - 1][c - 1] = oldGrid[r - 1][c - 1];
        dropMap[c][dest] = { isNew: false, fromRow: r };
        moved[c][r] = dest;
        dest += step;
      }
    }
    const start = rise ? dest : 1, end = rise ? 3 : dest, count2 = end - start + 1;
    for (let r = start; r <= end; r++) {
      const first = r === (rise ? start : end) ? opts.firstIncomingByCol?.[c] : void 0;
      finalGrid[r - 1][c - 1] = first ?? incoming(c, r, opts.cleanPowder ? symbol : void 0);
      incomingCells.push({ row: r, col: c });
      dropMap[c][r] = { isNew: true, fromRow: rise ? r + count2 : r - count2 };
    }
  }
  return { oldGrid, finalGrid, targetCells, dropMap, moved, removed, primaryRemoved, primaryTargetCells, selectedCount: primaryRemoved, protectedCell, incomingCells };
}

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalSlotBoardActions.ts
var pcall = (f) => {
  try {
    f();
  } catch {
  }
};
var truth = (v) => v !== void 0 && v !== null && v !== false;
var OriginalSlotBoardActions = class {
  constructor(slot, hooks) {
    this.slot = slot;
    this.hooks = hooks;
  }
  canRotate = () => {
    const s = this.slot, extra = s;
    return !!(s.grid && s.result.checked && !truth(s._witchTorchPending) && !isJackpotResult(s.result, s.grid) && !s.spin.active && !s.isNudging() && !s.result.winSeq?.active && ![s._doubleLedgerCascade, s._doubleLedgerCascadePending, s._luckyNail, s._copycapPending, extra._cellIconMorph, extra._cellIconMorphImpactDelay].some(truth) && !this.hooks.preSpinSequenceActive());
  };
  rotate = (row, col) => {
    const s = this.slot;
    if (this.hooks.blocksAssists() || !this.canRotate()) return;
    const plan = this.hooks.core.cubePlan(s.grid, row, col);
    if (!plan) return;
    if (s.result.awarded) s.recordPaidWinningLines(s.result.newWinningLines ?? s.result.winningLines);
    const before = evaluateGrid(s.grid), tokens = {};
    for (const id of before.winningLines) tokens[id] = s.payoutTokenKey(id);
    carryOriginalPayoutTokens(s, { ...plan, oldGrid: s.grid });
    s.grid = plan.finalGrid;
    s._payoutTokens.cubeUsed = true;
    const gold = s._coreSpinMods?.goldenCell, r = Number(gold?.row), c = Number(gold?.col);
    if (gold && r >= row && r <= row + 1 && c >= col && c <= col + 1) {
      gold.row = row + c - col;
      gold.col = col + 1 - (r - row);
    }
    this.stoppedSymbols();
    const all = evaluateGrid(s.grid), lines = all.winningLines.filter((id) => tokens[id] !== s.payoutTokenKey(id));
    const result = { _corePostEvaluateComplete: true, _tricksterCube: true, awarded: false, checked: true, fxStarted: false, hd: 0.35, highlightActive: false, ht: 0, won: lines.length > 0, winningLines: lines, newWinningLines: lines, allWinningLinesAfterCube: all.winningLines, symbolsByLine: all.symbolsByLine, symbol: lines.length ? all.symbolsByLine[lines[0]] : all.symbol ?? void 0, _winPityWaveId: s.result._winPityWaveId };
    result._jackpot = isJackpotResult(result, s.grid);
    s.result = result;
    s.previousWinningLines = all.winningLines;
    pcall(() => this.hooks.onCubeComplete(result));
    if (lines.length > 0) {
      s.recordPaidWinningLines(lines);
      if (s.onWin) pcall(() => s.onWin(result));
      result.highlightActive = true;
      result.fxStarted = true;
    }
    result.awarded = true;
    return result;
  };
  stoppedSymbols() {
    const s = this.slot;
    for (let c = 0; c < s.reels.length; c++) s.reels[c].finalSymbols = [s.grid[0][c], s.grid[1][c], s.grid[2][c]];
  }
  completeCrooked(plan) {
    const s = this.slot;
    if (!s.grid) return false;
    const tokens = s.ensurePayoutTokens();
    const outcome = this.hooks.core.completeCrooked(plan, s.result, s.grid);
    if (!outcome) return false;
    const a = { row: 2, col: 2 }, b = { row: plan.row, col: plan.col }, id = tokens.ids[a.row - 1][a.col - 1];
    tokens.ids[a.row - 1][a.col - 1] = tokens.ids[b.row - 1][b.col - 1];
    tokens.ids[b.row - 1][b.col - 1] = id;
    tokens.symbols[1][1] = s.grid[1][1];
    tokens.symbols[b.row - 1][b.col - 1] = s.grid[b.row - 1][b.col - 1];
    const gold = s._coreSpinMods?.goldenCell;
    if (gold) {
      if (Number(gold.row) === 2 && Number(gold.col) === 2) {
        gold.row = plan.row;
        gold.col = plan.col;
      } else if (Number(gold.row) === plan.row && Number(gold.col) === plan.col) {
        gold.row = 2;
        gold.col = 2;
      }
    }
    this.stoppedSymbols();
    s.previousWinningLines = outcome.allWinningLines;
    this.hooks.onCrookedComplete(s.result, outcome.won, plan);
    if (outcome.won && s.onWin) pcall(() => s.onWin(s.result));
    s.result.awarded = true;
    this.hooks.afterCrookedComplete(s.result, outcome.won, plan);
    return true;
  }
};

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalSlotBlast.ts
var pcall2 = (fn) => {
  try {
    fn();
  } catch {
  }
};
var clone = (grid) => grid.map((row) => [...row]);
var OriginalSlotBlast = class {
  constructor(slot, hooks) {
    this.slot = slot;
    this.hooks = hooks;
  }
  drawIncoming(exclude, waveId) {
    const s = this.slot;
    if (exclude !== void 0) return s.generator.baseSymbol(exclude);
    return s.generator.symbol(s._coreSpinMods?.jokerChance ?? this.hooks.jokerChance(waveId));
  }
  prepareOracle(waveId) {
    const s = this.slot, h = this.hooks;
    if (!s.grid || s.spin.active || s.isNudging() || s._witchTorchPending || s._copycapPending || h.cellIconMorphActive() || s._doubleLedgerCascade?.active || h.blocksAssists(s) || isJackpotResult(s.result, s.grid)) return;
    return h.oraclePrepare(waveId, () => this.drawIncoming(void 0, waveId));
  }
  start(symbol, options = {}) {
    const s = this.slot, h = this.hooks, fail = (reason) => ({ started: false, reason });
    let opts = options;
    if (h.blocksAssists(s)) return fail("stone");
    if (s._witchTorchPending) return fail("witch_torch");
    if (h.preSpinSequenceActive()) return fail("core_activation");
    if (s.spin.active) return fail("spinning");
    if (s._doubleLedgerCascade?.active) return fail("double_ledger_cascade");
    if (s._luckyNail?.active) return fail("lucky_nail");
    if (s.result._luckyNailResolved) return fail("lucky_nail_resolved");
    if (s._copycapPending || h.cellIconMorphActive()) return fail("copycap");
    if (isJackpotResult(s.result, s.grid ?? null) && !opts.burstberry) return fail("jackpot");
    if (!s.grid) return fail("no_grid");
    if (opts.burstberry) {
      if (!h.burstberryCanUse(s.grid, symbol, opts.waveId)) return fail("burstberry");
      opts = { burstberry: true, waveId: opts.waveId, origin: opts.origin, fuseDur: opts.fuseDur };
    }
    if (opts.row !== void 0) {
      if ((s.grid[Number(opts.row) - 1] ?? []).filter(isOriginalBaseSymbol).length < 2) return fail("not_blastable");
    } else if (!originalBlastable(s.grid, symbol, opts)) return fail("not_blastable");
    const waveId = opts.waveId ?? s._coreSpinMods?.oracleHandMirror?.waveId;
    const oracle = opts.cleanPowder || opts.burstberry ? void 0 : this.prepareOracle(waveId);
    const plan = planOriginalBlast(s.grid, symbol, (_col, _row, exclude) => this.drawIncoming(exclude, waveId), { ...opts, firstIncomingByCol: oracle?.firstIncomingByCol });
    if (plan.primaryRemoved <= 0) return fail("no_targets");
    if (!opts.burstberry && !opts.keg) {
      let noteSymbol = symbol;
      if (opts.row !== void 0) {
        noteSymbol = opts.origin && plan.oldGrid[Number(opts.origin.row) - 1]?.[Number(opts.origin.col) - 1];
        if (!isOriginalBaseSymbol(noteSymbol)) noteSymbol = plan.oldGrid[Number(opts.row) - 1]?.find(isOriginalBaseSymbol);
      }
      if (noteSymbol !== void 0) h.sporeNoteBlast(waveId, noteSymbol);
    }
    if (!opts.burstberry) h.oracleConsume(waveId);
    else h.burstberryConsume(waveId);
    const landCols = {};
    let lastLandCol;
    for (let c = 1; c <= 3; c++) for (let r = 1; r <= 3; r++) if (plan.targetCells[r + ":" + c]) {
      landCols[c] = true;
      lastLandCol = c;
    }
    const originRow = opts.origin?.row, originCol = opts.origin?.col;
    const cells = Object.keys(plan.targetCells).map((key) => {
      const [row, col] = key.split(":").map(Number);
      return { key, row, col, delay: 0 };
    });
    cells.sort((a, b) => {
      const da = originRow !== void 0 && originCol !== void 0 ? (a.row - originRow) ** 2 + (a.col - originCol) ** 2 : 0;
      const db = originRow !== void 0 && originCol !== void 0 ? (b.row - originRow) ** 2 + (b.col - originCol) ** 2 : 0;
      return da - db || a.row - b.row || a.col - b.col;
    });
    const gap = cells.length > 1 ? Math.max(0.085, Math.min(0.15, 0.42 / (cells.length - 1))) : 0, extraKey = opts.extraCell && opts.extraCell.row + ":" + opts.extraCell.col;
    const extraIndex = cells.findIndex((at) => at.key === extraKey);
    if (extraIndex >= 0) cells.push(cells.splice(extraIndex, 1)[0]);
    const popDelay = {};
    let maxDelay = 0;
    cells.forEach((at, i) => {
      at.delay = at.key === extraKey ? maxDelay + gap : opts.row !== void 0 && originCol !== void 0 ? Math.abs(at.col - originCol) * gap : i * gap;
      maxDelay = Math.max(maxDelay, at.delay);
      popDelay[at.key] = at.delay;
    });
    const { incomingCells: _incomingCells, ...animationPlan } = plan;
    const event = {
      ...animationPlan,
      active: true,
      kind: "blast",
      phase: "fuse",
      t: 0,
      fuseDur: Number(opts.fuseDur ?? 0.4),
      dropContactRatio: 0.76,
      dropDur: 0.54,
      dropStagger: 0.075,
      dropTravelDur: 0.42,
      impactDur: 0.12,
      popOrder: cells,
      popDelay,
      popGap: gap,
      popDur: 0.3,
      vanishDur: (cells.at(-1)?.delay ?? 0) + 0.3,
      dropImpactPlayed: {},
      symbol,
      selectedSymbol: symbol,
      waveId: Number(waveId) || 0,
      burstberry: opts.burstberry === true,
      greatExplosion: opts.greatExplosion === true || opts.isGreatExplosion === true,
      row: opts.row === void 0 ? void 0 : Number(opts.row),
      originCol,
      extraCell: opts.extraCell,
      rise: opts.rise === true,
      landCols,
      lastLandCol,
      beforeWinningLines: evaluateGrid(plan.oldGrid).winningLines
    };
    s._doubleLedgerCascade = event;
    h.onBlastUsed();
    h.reportBlast(symbol, !!opts.keg);
    if (!opts.keg && !opts.burstberry) h.onAssist();
    return { started: true, event };
  }
  startCascade(input) {
    const s = this.slot, h = this.hooks;
    if (h.blocksAssists(s)) return { started: false, reason: "stone" };
    if (s._witchTorchPending) return { started: false, reason: "witch_torch" };
    const ids = [];
    for (const v of typeof input === "number" ? [input] : input) {
      const id = Math.floor(Number(v) || 0);
      if (winningLines[id - 1] && !ids.includes(id)) ids.push(id);
    }
    if (!ids.length || !s.grid) return { started: false, reason: "bad_line" };
    if (s._doubleLedgerCascade?.active) return { started: false, reason: "active" };
    s.result._jackpot = isJackpotResult(s.result, s.grid);
    const oldGrid = clone(s.grid), finalGrid = [[], [], []], targetCells = {}, byCol = {}, dropMap = {};
    for (const id of ids) for (const [r0, c0] of winningLines[id - 1]) {
      const r = r0 + 1, c = c0 + 1;
      targetCells[r + ":" + c] = true;
      (byCol[c] ??= {})[r] = true;
    }
    const chance = Number(s._coreSpinMods?.jokerChance) || 0;
    for (let c = 1; c <= 3; c++) {
      dropMap[c] = {};
      if (!byCol[c]) {
        for (let r = 1; r <= 3; r++) finalGrid[r - 1][c - 1] = oldGrid[r - 1][c - 1];
        continue;
      }
      let dest = 3;
      for (let r = 3; r >= 1; r--) if (!byCol[c][r]) {
        finalGrid[dest - 1][c - 1] = oldGrid[r - 1][c - 1];
        dropMap[c][dest] = { isNew: false, fromRow: r };
        dest--;
      }
      for (let r = 1; r <= dest; r++) {
        finalGrid[r - 1][c - 1] = s.generator.symbol(chance);
        dropMap[c][r] = { isNew: true, fromRow: r - dest };
      }
    }
    const event = { active: true, phase: "vanish", t: 0, vanishDur: 0.3, dropContactRatio: 0.76, dropDur: 0.54, dropStagger: 0.075, dropTravelDur: 0.42, impactDur: 0.12, dropImpactPlayed: {}, lineId: ids[0], lineIds: ids, targetCells, oldGrid, finalGrid, dropMap, beforeWinningLines: evaluateGrid(oldGrid).winningLines };
    s._doubleLedgerCascade = event;
    return { started: true, event };
  }
  update(dt) {
    const s = this.slot, h = this.hooks, event = s._doubleLedgerCascade;
    if (!event?.active) return false;
    event.t += dt;
    if (event.phase === "fuse") {
      if (event.t >= event.fuseDur) {
        event.phase = "vanish";
        event.t = 0;
        pcall2(() => h.onBlastBurst(event));
        return false;
      }
    }
    if (event.phase === "vanish") {
      if (event.t >= event.vanishDur) {
        event.phase = "drop";
        event.t = 0;
        carryOriginalPayoutTokens(s, event);
        s.grid = event.finalGrid;
        if (event.kind === "blast") {
          const gold = s._coreSpinMods?.goldenCell;
          if (gold) {
            const row = event.moved?.[Number(gold.col)]?.[Number(gold.row)];
            if (row !== void 0) gold.row = row;
            else delete s._coreSpinMods.goldenCell;
          }
        }
        s.resolveGoldenLeverCell(s.grid, false);
        for (let c = 1; c <= s.cols; c++) if (s.reels[c - 1]) s.reels[c - 1].finalSymbols = [s.grid[0][c - 1], s.grid[1][c - 1], s.grid[2][c - 1]];
        return false;
      }
    }
    if (event.phase === "drop") {
      for (let c = 1; c <= s.cols; c++) {
        const contact = (c - 1) * event.dropStagger + event.dropTravelDur * event.dropContactRatio, last = event.kind === "blast" ? event.lastLandCol : s.cols, lands = event.kind !== "blast" || event.landCols?.[c];
        if (event.t >= contact && !event.dropImpactPlayed[c]) {
          event.dropImpactPlayed[c] = true;
          const reel = lands ? s.reels[c - 1] : void 0;
          if (reel) {
            reel.hit ??= { active: false, offset: 0, squashX: 1, squashY: 1 };
            Object.assign(reel.hit, { active: true, t: 0, dur: 0.24, amp: (event.rise ? -1 : 1) * (0.15 + (c === last ? 0.04 : 0)), offset: 0, squashX: 1, squashY: 1 });
          }
          if (lands) pcall2(() => h.onDropImpact(c, c === last));
        }
      }
      if (event.t >= event.dropDur) {
        event.phase = "impact";
        event.t = 0;
      }
    } else if (event.phase === "impact" && event.t >= event.impactDur) {
      const evaluated = evaluateGrid(s.grid), all = evaluated.winningLines;
      let fresh = all.filter((id) => !event.beforeWinningLines.includes(id) || winningLines[id - 1].some(([r, c]) => {
        const drop = event.dropMap?.[c + 1]?.[r + 1];
        return drop && (drop.isNew || drop.fromRow !== r + 1);
      }));
      if (s._payoutTokens?.cycleUsed) fresh = s.unpaidWinningLines(fresh);
      const symbol = fresh.length ? evaluated.symbolsByLine[fresh[0]] : evaluated.symbol ?? void 0;
      event.active = false;
      delete s._doubleLedgerCascade;
      if (event.kind === "blast") this.completeBlast(event, all, fresh, evaluated.symbolsByLine, symbol);
      else {
        const result = { _doubleLedgerCascade: true, awarded: false, checked: true, fxStarted: false, hd: 0.35, highlightActive: false, ht: 0, won: fresh.length > 0, winningLines: fresh, newWinningLines: fresh, allWinningLinesAfterCascade: all, symbol, symbolsByLine: evaluated.symbolsByLine, _jackpot: s.result._jackpot === true };
        result._jackpot = isJackpotResult(result, s.grid);
        s.previousWinningLines = all;
        s.result = result;
        if (all.length) s._doubleLedgerCascadePending = { chained: true, lineId: all[0], lineIds: [...all] };
        pcall2(() => h.onCascadeComplete(result));
      }
      return true;
    }
    return false;
  }
  completeBlast(event, all, fresh, symbols2, symbol) {
    const s = this.slot, h = this.hooks;
    event.resolved = true;
    if (event.burstberry) {
      s.result = { _burstberry: true, _burstberryBaseCount: 2, checked: true, won: true, winningLines: [0], newWinningLines: [0], symbol: event.selectedSymbol, symbolsByLine: { 0: event.selectedSymbol }, _winPityWaveId: s.result._winPityWaveId };
      fresh = [0];
      symbols2 = s.result.symbolsByLine;
      symbol = event.selectedSymbol;
    } else {
      delete s.result._burstberry;
      delete s.result._burstberryBaseCount;
    }
    event.newRewardWinningLines = fresh;
    s.result.checked = true;
    Object.assign(s.result, {
      won: fresh.length > 0,
      winningLines: fresh,
      newWinningLines: fresh,
      allWinningLinesAfterNudge: all,
      _jackpot: event.burstberry ? false : isJackpotResult(s.result, s.grid),
      symbol: fresh.length ? symbols2[fresh[0]] : symbol,
      symbolsByLine: symbols2,
      awarded: false,
      fxStarted: false,
      highlightActive: false,
      ht: 0,
      _blast: true
    });
    delete s.result.winSeq;
    delete s.result.visibleWinningLines;
    s.previousWinningLines = all;
    if (!event.burstberry) h.onBlastAchievement(event.removed, fresh.length);
    pcall2(() => h.onBlastComplete(s.result, fresh.length > 0, { blastEvent: event, symbol: event.symbol }));
    if (fresh.length && s.onWin) {
      s.recordPaidWinningLines(s.result.newWinningLines ?? s.result.winningLines);
      pcall2(() => s.onWin(s.result));
      s.result.awarded = true;
    }
  }
};

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalSlotWitchTorch.ts
var truth2 = (v) => v !== void 0 && v !== null && v !== false;
var pcall3 = (f) => {
  try {
    f();
  } catch {
  }
};
var OriginalSlotWitchTorch = class {
  constructor(slot, hooks) {
    this.slot = slot;
    this.hooks = hooks;
  }
  queue = (result, wave) => {
    const s = this.slot;
    if (this.hooks.blocksAssists() || s._witchTorchPending || !s.grid || !result?.checked || !result.won) return false;
    const all = evaluateGrid(s.grid).winningLines;
    if (!all.length || isJackpotResult(result, s.grid)) return false;
    const protectedCells = {};
    for (const id of all) for (const [r, c] of winningLines[id - 1]) protectedCells[r + 1 + ":" + (c + 1)] = true;
    const gold = s._coreSpinMods?.goldenCell;
    for (let r = 1; r <= 3; r++) for (let c = 1; c <= 3; c++) {
      const sym = s.grid[r - 1][c - 1];
      if (sym === "Joker" || sym === "J" || Number(gold?.row) === r && Number(gold?.col) === c) protectedCells[r + ":" + c] = true;
    }
    const pending = { protectedCells, waveId: wave };
    s._witchTorchPending = pending;
    return true;
  };
  /** Original slot.update increments burnT even when spin.active is false. */
  update(dt) {
    const p = this.slot._witchTorchPending;
    if (p?.plan) p.burnT = (p.burnT ?? 0) + dt;
  }
  resolve = () => {
    const s = this.slot, p = s._witchTorchPending, extra = s;
    if (this.hooks.blocksAssists() || !p || !s.result?.awarded || s.spin.active || s.isNudging() || s.result.winSeq?.active || s._copycapPending || extra._cellIconMorph || truth2(extra._cellIconMorphImpactDelay) || s._doubleLedgerCascade?.active || s._luckyNail?.active || this.hooks.preSpinSequenceActive()) return false;
    let plan = p.plan;
    if (plan) {
      if ((p.burnT ?? 0) < (p.burnDur ?? 0)) return false;
    } else {
      const finalGrid = s.grid.map(() => []), sources = { 1: {}, 2: {}, 3: {} }, changes = [];
      for (let r = 1; r <= 3; r++) for (let c = 1; c <= 3; c++) {
        if (p.protectedCells[r + ":" + c]) {
          finalGrid[r - 1][c - 1] = s.grid[r - 1][c - 1];
          sources[r][c] = [r, c];
        } else {
          const sym = s.generator.symbol(s._coreSpinMods?.jokerChance);
          finalGrid[r - 1][c - 1] = sym;
          changes.push([r, c, s.grid[r - 1][c - 1], sym]);
        }
      }
      plan = { finalGrid, sources };
      p.plan = plan;
      p.burnT = 0;
      p.burnDur = 0;
      try {
        p.burnDur = Math.max(0, Number(this.hooks.onBurn(changes, p)) || 0);
      } catch {
      }
      if (p.burnDur > 0) return false;
    }
    delete s._witchTorchPending;
    carryOriginalPayoutTokens(s, { ...plan, oldGrid: s.grid });
    s._payoutTokens.torchUsed = true;
    s.grid = plan.finalGrid;
    for (let c = 0; c < s.reels.length; c++) s.reels[c].finalSymbols = [s.grid[0][c], s.grid[1][c], s.grid[2][c]];
    const all = evaluateGrid(s.grid), lines = s.unpaidWinningLines(all.winningLines), result = { _corePostEvaluateComplete: true, _witchTorchReroll: true, awarded: false, checked: true, fxStarted: false, hd: 0.35, highlightActive: false, ht: 0, won: lines.length > 0, winningLines: lines, newWinningLines: lines, allWinningLinesAfterTorch: all.winningLines, symbolsByLine: all.symbolsByLine, symbol: lines.length ? all.symbolsByLine[lines[0]] : all.symbol ?? void 0, _winPityWaveId: s.result._winPityWaveId };
    result._jackpot = isJackpotResult(result, s.grid);
    s.result = result;
    s.previousWinningLines = all.winningLines;
    pcall3(() => this.hooks.onComplete(result));
    if (lines.length) {
      s.recordPaidWinningLines(lines);
      if (s.onWin) pcall3(() => s.onWin(result));
      result.highlightActive = true;
      result.fxStarted = true;
    }
    result.awarded = true;
    return true;
  };
};

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalMercContract.ts
var n = (v) => Math.max(0, Math.floor(Number(v) || 0));
var symbols = ["W", "A", "S", "M", "H", "D"];
var weights = [0.21, 0.21, 0.21, 0.16, 0.16, 0.05];
var OriginalMercContract = class {
  constructor(host) {
    this.host = host;
  }
  maxUses() {
    return 2 + n(this.host.options()?.extraUses());
  }
  echoOpen(c, wave) {
    return !c._mercEchoHired && (wave === void 0 ? this.host.echo.targetKey() === "MercContract" : this.host.echo.state(wave)?.target === c);
  }
  remaining(c) {
    return c.key === "MercContract" ? Math.max(0, this.maxUses() - n(c._mercContractUses)) + (this.echoOpen(c) ? 1 : 0) : void 0;
  }
  release() {
    const all = this.host.active();
    for (let i = all.length - 1; i >= 0; i--) {
      const c = all[i];
      if (c.key === "MercContract" && !c._mercContractPending && n(c._mercContractUses) >= this.maxUses() && !this.echoOpen(c)) this.host.remove(c);
    }
  }
  state(wave) {
    for (const c of this.host.runtime(wave)) if (c.key === "MercContract") {
      const uses = n(c._mercContractUses), used = (c._mercContractUsedWave ?? -1) === wave, ordinary = !used && uses < this.maxUses(), echo = this.echoOpen(c, wave);
      let pending = c._mercContractPending;
      if (pending && pending.waveId !== wave) {
        delete c._mercContractPending;
        pending = void 0;
      }
      return { active: true, available: ordinary || echo, ordinary, echo, used, uses, remainingUses: this.remaining(c), cost: 200, candidates: pending?.candidates, instance: c };
    }
  }
  rollCandidates(random) {
    const draw = (exclude) => {
      const pool = symbols.map((sym, i) => ({ sym, w: weights[i] })).filter((v) => v.sym !== exclude), total = pool.reduce((a2, b2) => a2 + b2.w, 0);
      let r = (random ? Math.max(0, Math.min(0.999999999, Number(random()) || 0)) : this.host.random()) * total;
      for (const v of pool) {
        r -= v.w;
        if (r < 0) return v.sym;
      }
      return pool[pool.length - 1]?.sym;
    };
    const a = draw(), b = draw(), c = draw(a === b ? a : void 0), used = /* @__PURE__ */ new Set(), out = [];
    const options = this.host.options();
    if (!options) throw Error("MercContract requires real random-option exclusion rolls and upgrade extra uses");
    for (const sym of [a, b, c]) {
      if (!sym) return;
      const option = options.rollOptionExcluding(used, random);
      if (!option || option.id === void 0 || option.id === null) return;
      used.add(String(option.id));
      out.push({ grade: "normal", rank: 1, sym, randomOption: option, randomOptions: [option] });
    }
    return out;
  }
  begin(wave, random) {
    const s = this.state(wave);
    if (!s?.available) return { candidates: void 0, fresh: false };
    const p = s.instance._mercContractPending;
    if (p?.waveId === wave && p.candidates) return { candidates: p.candidates, fresh: false };
    const candidates = this.rollCandidates(random);
    if (candidates) {
      s.instance._mercContractPending = { waveId: wave, candidates };
      return { candidates, fresh: true };
    }
    return { candidates: void 0, fresh: false };
  }
  valid(wave, instance, candidate) {
    const s = this.state(wave), p = s?.instance._mercContractPending;
    if (!s?.available || !p || p.waveId !== wave || instance && s.instance !== instance || candidate && !p.candidates.includes(candidate)) return;
    return s;
  }
  canComplete(wave, instance, candidate) {
    return !!this.valid(wave, instance, candidate);
  }
  complete(wave, instance, candidate) {
    const s = this.valid(wave, instance, candidate);
    if (!s) return false;
    const c = s.instance;
    if (s.ordinary) {
      c._mercContractUses = n(c._mercContractUses) + 1;
      c._mercContractUsedWave = wave;
    } else c._mercEchoHired = true;
    delete c._mercContractPending;
    this.host.pulse(c);
    if (!(Number(c._mercContractUses) < this.maxUses()) && !this.echoOpen(c, wave)) return this.host.remove(c);
    return true;
  }
};

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalCoreSelectionControls.ts
var truth3 = (value) => value !== void 0 && value !== null && value !== false;
var nudgeCores = /* @__PURE__ */ new Set(["CycleBell", "GoldenCrest", "GreedyPearl", "JesterCandle", "ReboundAxis", "ResonoscopeChain", "ReverseAxis", "SpareBattery"]);
var blastCores = /* @__PURE__ */ new Set(["ArsonistLighter", "BlastCart", "Burstberry", "HotChili", "OracleHandMirror", "PowderKeg", "SporeShroom", "UpdraftFeather"]);
function originalCoreMachine(core) {
  if (truth3(core.machine)) return core.machine;
  const key = core.key ?? core.id;
  return nudgeCores.has(key) ? "nudge" : blastCores.has(key) ? "blast" : void 0;
}
function originalCoreFitsMachine(core, machine) {
  const requested = originalCoreMachine(core), normalized = machine === "blast" ? "blast" : "nudge";
  return !truth3(requested) || requested === normalized;
}

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalManualCoreActions.ts
function originalManualCoreGridCell(rect, x, y, cols = 3, rows = 3) {
  if (!rect || x < rect.x || x >= rect.x + rect.w || y < rect.y || y >= rect.y + rect.h) return;
  return { row: Math.max(1, Math.min(rows, Math.floor((y - rect.y) / (rect.h / rows)) + 1)), col: Math.max(1, Math.min(cols, Math.floor((x - rect.x) / (rect.w / cols)) + 1)) };
}

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalManualCoreFeedback.ts
var originalManualStampAsset = { path: "src/sprites/icons/relics icon/core icons/04 Stamp.png", width: 32, height: 32 };
var originalManualCoreFeedbackPreloads = [{ ...originalManualStampAsset, url: "/original/" + originalManualStampAsset.path }];
var clamp = (value) => Math.max(0, Math.min(1, value));
var round = (value) => Math.floor(value + 0.5);
var truth4 = (value) => value !== void 0 && value !== null && value !== false;
var num = (value, fallback) => typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" && !Number.isNaN(Number(value)) ? Number(value) : fallback;
var smooth = (value) => value * value * (3 - 2 * value);
var originalCubeMotion = { travel: 0.72, over: 0.06, swell: 0.08, round: 0.22, radius: Math.SQRT2 };
function originalCoreCubeAngle(progress) {
  const p = clamp(progress), c = originalCubeMotion;
  if (p < c.travel) return (1 + c.over) * smooth(p / c.travel);
  return 1 + c.over * (1 - smooth((p - c.travel) / (1 - c.travel)));
}
function originalCoreCubeOffset(row, col, progress) {
  const angle = Math.atan2(row * 2 - 1, col * 2 - 1) + originalCoreCubeAngle(progress) * Math.PI / 2, radius = Math.SQRT2 * (1 - originalCubeMotion.round * Math.cos(2 * angle) ** 2);
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
}
var OriginalManualCoreFeedback = class {
  constructor(host) {
    this.host = host;
  }
  update(rawFrameDelta) {
    const dt = Number.isFinite(rawFrameDelta) && rawFrameDelta >= 0 ? rawFrameDelta : 0;
    const h = this.host, u = h.ui, paused = truth4(u.pauseOverlayState?.active), swap = u.slot.crookedFangSwap;
    if (swap && truth4(swap.active) && !paused) {
      swap.t = (swap.t ?? 0) + dt;
      if (swap.t >= (swap.dur ?? 0.3) && h.slot.grid) {
        delete u.slot.crookedFangSwap;
        h.board.completeCrooked(swap.plan);
      }
    }
    const turn = u.slot.tricksterCubeTurn;
    if (turn && truth4(turn.active) && !paused) {
      turn.t = (turn.t ?? 0) + dt;
      if (turn.t >= (turn.dur ?? 0.5)) {
        delete u.slot.tricksterCubeTurn;
        h.cores.board.cubeUse({ get grid() {
          return h.slot.grid;
        }, canRotate: h.board.canRotate, rotate: h.board.rotate }, turn.row, turn.col, h.waveId());
      }
    }
    const pending = h.feedback.banStampImpactPendingAt;
    if (pending !== void 0 && pending !== null && h.now() >= pending) {
      if (!paused) h.sound([{ op: "setLooping", key: "stamp", value: false }, { op: "setPitch", key: "stamp", value: 1 }, { op: "stopIfPlaying", key: "stamp" }, { op: "seek", key: "stamp", value: 0 }, { op: "play", key: "stamp" }]);
      const cfg = u.coreEquipped?.banStamp?.shake;
      Object.assign(h.screenLineShake, { active: true, t: 0, dur: Math.max(0.01, num(cfg?.screenDurSec, 0.14)), ampPx: Math.max(0, num(cfg?.screenAmpPx, 0.55)), freq: Math.max(0.01, num(cfg?.screenFreqHz, 28)), axis: "xy", x: 0, y: 0 });
      delete h.feedback.banStampImpactPendingAt;
    }
  }
  /** effects.cell_moves.hide: skip these static cells before drawing overlays. */
  hiddenCells() {
    const u = this.host.ui, swap = u.slot.crookedFangSwap, turn = u.slot.tricksterCubeTurn, out = /* @__PURE__ */ new Set();
    if (swap?.active === true) {
      out.add("2:2");
      out.add(swap.row + ":" + swap.col);
    }
    if (turn && truth4(turn.active)) for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) out.add(turn.row + r + ":" + (turn.col + c));
    return out;
  }
  /** render p265 rounds cell centers then applies original gridFX. The motion
   * helper receives those already transformed centers, and rounds symbol sizes
   * and top-left coordinates in render p264. */
  movingSymbols(rect, gold) {
    const u = this.host.ui, cols = u.slot.cols ?? 3, rows = u.slot.rows ?? 3, cw = rect.w / cols, ch = rect.h / rows, size = Math.floor(Math.min(cw, ch) * 0.72), fx = u.slot.gridFX, out = [];
    const center = (row, col) => {
      let x = round(rect.x + (col - 1) * cw + (col === cols ? u.slot.rightmostColOffsetPx ?? 0 : 0) + cw / 2), y = round(rect.y + (row - 0.5) * ch);
      if (fx?.active === true) {
        x = fx.ax + (x - fx.ax) * fx.sx + fx.jx;
        y = fx.ay + (y - fx.ay) * fx.sy + fx.jy;
      }
      return { x, y };
    };
    const draw = (symbol, x, y, mul, row, col) => {
      if (!symbol) return;
      const s = Math.max(1, round(size * mul));
      out.push({ symbol, x: round(x - s * 0.5), y: round(y - s * 0.5), size: s, centerX: x, centerY: y, source: { row, col }, golden: gold?.revealed === true && Number(gold.row) === row && Number(gold.col) === col, goldRevealTime: gold?.revealTime });
    };
    const swap = u.slot.crookedFangSwap;
    if (swap?.active === true) {
      const p = clamp((swap.t ?? 0) / Math.max(0.01, num(swap.dur, 0.3))), q = smooth(p), lift = -Math.sin(Math.PI * q) * Math.min(7, ch * 0.18), swell = 1 + Math.sin(Math.PI * q) * 0.1, a = center(2, 2), b = center(swap.row, swap.col);
      draw(swap.centerSymbol, a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q + lift, swell, 2, 2);
      draw(swap.targetSymbol, b.x + (a.x - b.x) * q, b.y + (a.y - b.y) * q - lift, swell, swap.row, swap.col);
    }
    const turn = u.slot.tricksterCubeTurn;
    if (turn && truth4(turn.active)) {
      const p = clamp((turn.t ?? 0) / Math.max(0.01, num(turn.dur, 0.5))), a = center(turn.row, turn.col), b = center(turn.row + 1, turn.col + 1), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, rx = (b.x - a.x) / 2, ry = (b.y - a.y) / 2, swell = 1 + originalCubeMotion.swell * Math.sin(Math.PI * Math.min(1, p / originalCubeMotion.travel));
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
        const offset = originalCoreCubeOffset(r, c, p);
        draw(turn.symbols?.[r]?.[c], cx + offset.x * rx, cy + offset.y * ry, swell, turn.row + r, turn.col + c);
      }
    }
    return out;
  }
  /** render p275 per-symbol persistent/spinning stamp overlay. Apply the same
   * surrounding reel/grid transform as the corresponding symbol draw. */
  symbolStamp(symbol, x, y, size, marked) {
    const h = this.host;
    if (marked === false || marked === void 0 && h.ui.slot.banStampSymbol !== symbol) return;
    const s = Math.max(1, num(size, 1));
    return { path: originalManualStampAsset.path, centerX: x + s * 0.5, centerY: y + s * 0.5, scaleX: s / 32, scaleY: s / 32, alpha: h.ui.coreEquipped?.banStamp?.selectedAlpha ?? 1 };
  }
  /** main p221 selected/hover stamp with impact squash and decaying jitter.
   * This top-level mark uses its original unpulsed grid rectangle directly. */
  banStampMarks(rect, pointerX, pointerY) {
    const h = this.host, u = h.ui, state = h.cores.banStampState(h.waveId()), grid = h.slot.grid;
    if (!state || !grid || h.slot.reels.some((reel) => reel.nudge?.active)) return [];
    const cols = u.slot.cols ?? 3, rows = u.slot.rows ?? 3, cw = rect.w / cols, ch = rect.h / rows;
    let hover;
    if (state.available && h.manual.besideInteraction() && h.manual.targeting("BanStamp")) {
      const at = originalManualCoreGridCell(rect, pointerX, pointerY, cols, rows), symbol2 = at ? grid[at.row - 1]?.[at.col - 1] : void 0;
      if (isOriginalBaseSymbol(symbol2)) hover = symbol2;
    }
    const selected = state.pendingSymbol !== void 0 && state.pendingSymbol !== null, symbol = state.pendingSymbol ?? hover;
    if (!symbol) return [];
    const cfg = u.coreEquipped?.banStamp ?? {}, shake = cfg.shake ?? {};
    let sx = 1, sy = 1, dx = 0, dy = 0;
    if (selected && state.instance._banStampSelectedT !== void 0 && state.instance._banStampSelectedT !== null) {
      const elapsed = h.now() - num(state.instance._banStampSelectedT, 0), p = clamp(elapsed / Math.max(0.01, num(cfg.impactDurSec, 0.24))), landing = Math.max(0.1, Math.min(0.9, num(shake.landingRatio, 0.52)));
      if (p < landing) {
        const q = 1 - (1 - p / landing) ** 3;
        sx = 1.55 - 0.47 * q;
        sy = 1.55 - 0.7300000000000001 * q;
        dy = -num(cfg.dropPx, 10) * (1 - q);
      } else {
        const q = (p - landing) / (1 - landing), ease = 1 - (1 - q) ** 2;
        sx = 1.08 - 0.08000000000000007 * ease;
        sy = 0.82 + 0.18000000000000005 * ease;
        const phase = elapsed * Math.PI * 2 * num(shake.stampFreqHz, 28), amp = num(shake.stampAmpPx, 2) * (1 - q);
        dx = round(Math.sin(phase) * amp);
        dy += round(Math.cos(phase * 0.83) * amp * 0.5);
      }
    }
    const size = Math.max(1, round(Math.min(cw, ch) * (cfg.markSizeMul ?? 0.72))), alpha = selected ? cfg.selectedAlpha ?? 1 : cfg.hoverAlpha ?? 0.52, out = [];
    for (let r = 1; r <= rows; r++) for (let c = 1; c <= cols; c++) if (grid[r - 1]?.[c - 1] === symbol) out.push({ path: originalManualStampAsset.path, row: r, col: c, centerX: round(rect.x + (c - 0.5) * cw + dx), centerY: round(rect.y + (r - 0.5) * ch + dy), scaleX: size / 32 * sx, scaleY: size / 32 * sy, alpha });
    return out;
  }
};

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalBlastCoreEffects.ts
var fields = { HotChili: ["_hotChiliArmedWave", "_hotChiliUsedWave"], UpdraftFeather: ["_updraftArmedWave", "_updraftUsedWave"] };
var count = (n2) => Math.max(0, Math.floor(Number(n2) || 0));
var OriginalBlastCoreEffects = class {
  constructor(host) {
    this.host = host;
  }
  find(key, wave) {
    if (this.host.machine() !== "blast") return;
    return this.host.runtime(wave).find((c) => c.key === key);
  }
  trigger(c) {
    c._uiTrigger = true;
    c._uiActiveThisSpin = true;
    this.host.pulse(c);
  }
  armedState(key, wave) {
    const c = this.find(key, wave);
    if (!c) return;
    const [armed, used] = fields[key];
    if (c[armed] !== wave) delete c[armed];
    return { instance: c, available: c[used] !== wave, armed: c[armed] === wave };
  }
  isArmed(key, wave) {
    const s = this.armedState(key, wave);
    return !!(s?.available && s.armed);
  }
  setArmed(key, armed, wave) {
    const s = this.armedState(key, wave);
    if (!s?.available) return false;
    if (armed) s.instance[fields[key][0]] = wave;
    else delete s.instance[fields[key][0]];
    return true;
  }
  consumeArmed(key, wave) {
    const s = this.armedState(key, wave);
    if (!s?.available || !s.armed) return false;
    delete s.instance[fields[key][0]];
    s.instance[fields[key][1]] = wave;
    this.trigger(s.instance);
    return true;
  }
  clearArmed(key, wave) {
    const s = this.armedState(key, wave);
    if (s) delete s.instance[fields[key][0]];
  }
  arsonistEquipped(wave) {
    return !!this.find("ArsonistLighter", wave);
  }
  noteArsonistUse(wave, trigger) {
    const c = this.find("ArsonistLighter", wave);
    if (!c) return false;
    if (trigger) {
      c._uiTrigger = true;
      c._uiActiveThisSpin = true;
    }
    this.host.pulse(c);
    return true;
  }
  oracleState(wave) {
    const c = this.find("OracleHandMirror", wave);
    if (!c) return;
    if (c._oracleWave !== wave) {
      c._oracleWave = wave;
      c._oracleSpin = 0;
      for (const k of ["_oracleFirst", "_oracleUsedSpin", "_oracleClosedWave", "_oracleStone"]) delete c[k];
    }
    const spin = count(c._oracleSpin);
    return { instance: c, spin, available: spin > 0 && c._oracleUsedSpin !== spin && c._oracleClosedWave !== wave && !c._oracleStone };
  }
  beginOracle(meta) {
    const s = this.oracleState(meta.waveId);
    if (!s || s.instance._oracleClosedWave === meta.waveId) return;
    const c = s.instance;
    c._oracleSpin = s.spin + 1;
    for (const k of ["_oracleUsedSpin", "_oracleHidden", "_oracleFirst"]) delete c[k];
    if (meta.isStoneSpin === true) c._oracleStone = true;
    else delete c._oracleStone;
  }
  prepareOracle(wave, draw) {
    const s = this.oracleState(wave);
    if (!s?.available) return;
    const c = s.instance;
    if (!c._oracleFirst) {
      if (typeof draw !== "function") return;
      const hidden = this.host.random(1, 3), first = {};
      for (let col = 1; col <= 3; col++) if (col !== hidden) first[col] = draw(col);
      c._oracleFirst = first;
      c._oracleHidden = hidden;
    }
    return { waveId: wave, spin: s.spin, firstIncomingByCol: { ...c._oracleFirst } };
  }
  consumeOracle(wave) {
    const s = this.oracleState(wave);
    if (s?.available) {
      delete s.instance._oracleFirst;
      delete s.instance._oracleHidden;
      s.instance._oracleUsedSpin = s.spin;
    }
  }
  closeOracle(wave) {
    const s = this.oracleState(wave);
    if (s) {
      delete s.instance._oracleFirst;
      delete s.instance._oracleHidden;
      s.instance._oracleClosedWave = wave;
    }
  }
  noteSporeBlast(wave, symbol) {
    if (!isOriginalBaseSymbol(symbol)) return false;
    const c = this.find("SporeShroom", wave);
    if (!c) return false;
    c._sporePendingSym = symbol;
    c._sporePendingWave = wave;
    this.host.pulse(c);
    return true;
  }
  sporeKind(c, wave) {
    return c._sporePendingSym && c._sporePendingWave === wave ? c._sporePendingSym : void 0;
  }
  sporePending(wave) {
    const c = this.host.active(wave).find((c2) => c2.key === "SporeShroom");
    return c ? this.sporeKind(c, wave) : void 0;
  }
  powderState(wave) {
    const c = this.find("PowderKeg", wave);
    if (!c) return;
    if (c._kegWave !== wave) {
      const old = Number(c._kegIndex), choices = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n2) => n2 !== old);
      c._kegIndex = choices[this.host.random(choices.length) - 1];
      c._kegWave = wave;
    }
    const index = Math.max(1, Math.min(9, Math.floor(Number(c._kegIndex) || 1)));
    return { instance: c, available: c._kegUsedWave !== wave, cell: { row: Math.floor((index - 1) / 3) + 1, col: (index - 1) % 3 + 1 } };
  }
  powderTarget(grid, wave) {
    const s = this.powderState(wave);
    if (s?.available && grid) {
      const symbol = grid[s.cell.row - 1]?.[s.cell.col - 1];
      if (symbol && originalBlastable(grid, symbol, { keg: true })) return { symbol, cell: s.cell };
    }
  }
  consumePowder(wave) {
    const s = this.powderState(wave);
    if (!s?.available) return false;
    s.instance._kegUsedWave = wave;
    this.trigger(s.instance);
    return true;
  }
  cartState(wave) {
    const c = this.find("BlastCart", wave);
    return c ? { instance: c, available: c._blastCartUsedWave !== wave && c._blastCartClosedWave !== wave } : void 0;
  }
  applyCart(event, wave) {
    if (!event || event.kind !== "blast" || event.resolved !== true || Number(event.waveId) !== wave || event.greatExplosion || event.isGreatExplosion || !isOriginalBaseSymbol(event.selectedSymbol)) return 0;
    let removed = 0;
    for (const key of Object.keys(event.primaryTargetCells ?? {})) {
      const match = key.match(/^(\d+):(\d+)$/);
      if (match && event.targetCells?.[key] && event.oldGrid?.[Number(match[1]) - 1]?.[Number(match[2]) - 1] === event.selectedSymbol) removed++;
    }
    if (removed < 4) return 0;
    const s = this.cartState(wave);
    if (!s?.available) return 0;
    s.instance._blastCartUsedWave = wave;
    this.trigger(s.instance);
    return 150;
  }
  closeCart(wave) {
    const s = this.cartState(wave);
    if (s) s.instance._blastCartClosedWave = wave;
  }
  burstState(wave) {
    const c = this.find("Burstberry", wave);
    return c ? { instance: c, available: c._burstberryUsedWave !== wave && c._burstberryClosedWave !== wave } : void 0;
  }
  burstCandidates(grid) {
    return originalBlastSymbols.filter((s) => originalBlastable(grid, s, { burstberry: true }));
  }
  canBurst(grid, symbol, wave) {
    return !!(this.burstState(wave)?.available && originalBlastable(grid, symbol, { burstberry: true }));
  }
  consumeBurst(wave) {
    const s = this.burstState(wave);
    if (!s?.available) return false;
    s.instance._burstberryUsedWave = wave;
    this.trigger(s.instance);
    return true;
  }
  closeBurst(wave) {
    const s = this.burstState(wave);
    if (s) s.instance._burstberryClosedWave = wave;
  }
};
function originalSporeBias(weights2, base, symbol, jokerChance) {
  const share = (w) => {
    const sum = Object.values(w).reduce((a, b) => a + Math.max(0, Number(b) || 0), 0);
    return sum > 1e-9 ? Math.max(0, Number(w[symbol]) || 0) / sum : 0;
  };
  const before = share(weights2), target = Math.min(1, 0.4 / (1 - Math.max(0, Math.min(0.05, jokerChance))) + Math.max(0, before - share(base)));
  if (target <= before) return weights2;
  const total = Object.values(weights2).reduce((a, b) => a + (Number(b) || 0), 0);
  if (total <= 1e-9) return weights2;
  const normalized = Object.fromEntries(Object.entries(weights2).map(([k, v]) => [k, v / total])), after = Math.max(0, Math.min(1, before + (target - before))), scale = (1 - after) / (1 - before <= 1e-9 ? 1 : 1 - before);
  return Object.fromEntries(Object.entries(normalized).map(([k, v]) => [k, k === symbol ? after : v * scale]));
}

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalBlastAim.ts
var eligible = (grid, options) => {
  const symbols2 = {}, rows = options?.row ? {} : void 0;
  if (rows) {
    for (let r = 1; r <= 3; r++) if ((grid[r - 1] ?? []).filter(isOriginalBaseSymbol).length >= 2) rows[r] = true;
  } else for (const symbol of originalBlastSymbols) if (originalBlastable(grid, symbol, options)) symbols2[symbol] = true;
  return { symbols: symbols2, rows };
};
function originalBlastCellAt(rect, x, y) {
  if (!rect || x < rect.x || y < rect.y || x >= rect.x + rect.w || y >= rect.y + rect.h) return;
  return { row: Math.floor((y - rect.y) / (rect.h / 3)) + 1, col: Math.floor((x - rect.x) / (rect.w / 3)) + 1 };
}
var originalBlastAim = {
  arm(ui, grid, options) {
    const e = eligible(grid, options);
    ui._blastAim = { active: true, t: 0, eligible: e.symbols, eligibleRows: e.rows, rowMode: e.rows !== void 0, options };
    return Object.keys(e.rows ?? e.symbols).length > 0;
  },
  disarm(ui) {
    delete ui._blastAim;
  },
  lock(ui, grid, symbol, row, origin) {
    const a = ui._blastAim;
    if (!a) return false;
    const plan = planOriginalBlast(grid, symbol ?? "", () => "W", { row });
    a.locked = { sym: symbol, row, origin, cells: plan.targetCells };
    a.stage = "extra";
    delete a.hoverExtra;
    return true;
  },
  unlock(ui) {
    const a = ui._blastAim;
    if (a) {
      delete a.locked;
      delete a.stage;
      delete a.hoverExtra;
    }
  },
  extraEligible(a, grid, row, col) {
    return !!(a?.stage === "extra" && a.locked && isOriginalBaseSymbol(grid[row - 1]?.[col - 1]) && !a.locked.cells[`${row}:${col}`]);
  },
  selectable(a, row, _col, symbol) {
    return a.stage === "extra" ? isOriginalBaseSymbol(symbol) : a.rowMode ? !!a.eligibleRows?.[row] && isOriginalBaseSymbol(symbol) : a.eligible[symbol] === true;
  },
  marked(a, row, col) {
    return a?.stage === "extra" ? a.locked?.cells[`${row}:${col}`] === true : a?.rowMode === true && a.targetCells?.[`${row}:${col}`] === true;
  },
  update(ui, dt, available, grid, rect, x, y, options) {
    const a = ui._blastAim;
    if (!a?.active) return;
    if (!available || !grid) {
      delete ui._blastAim;
      return;
    }
    a.t += dt;
    options = options ?? a.options ?? {};
    a.options = options;
    const e = eligible(grid, options);
    a.eligible = e.symbols;
    a.eligibleRows = e.rows;
    const at = originalBlastCellAt(rect, x, y);
    if (a.stage === "extra") {
      a.hoverExtra = at && originalBlastAim.extraEligible(a, grid, at.row, at.col) ? at : void 0;
      return;
    }
    a.hoverCol = at?.col;
    a.protectedCell = void 0;
    a.targetCells = void 0;
    if (a.rowMode) {
      a.hoverSym = void 0;
      a.hoverRow = at && a.eligibleRows?.[at.row] ? at.row : void 0;
      if (a.hoverRow) a.targetCells = planOriginalBlast(grid, "", () => "W", { row: a.hoverRow }).targetCells;
      return;
    }
    const symbol = at ? grid[at.row - 1]?.[at.col - 1] : void 0;
    a.hoverRow = at?.row;
    a.hoverSym = symbol && a.eligible[symbol] ? symbol : void 0;
    if (a.hoverSym) {
      const opts = { ...options };
      if (options.protectiveGlass || options.protect) opts.protect = at;
      const plan = planOriginalBlast(grid, a.hoverSym, () => "W", opts);
      if (plan.primaryRemoved > 0) {
        a.protectedCell = plan.protectedCell;
        a.targetCells = plan.targetCells;
      } else a.hoverSym = void 0;
    }
  }
};

// ../../../../../../../private/var/folders/x4/b3hwj32505dbj27v9y0ytxl40000gn/T/tmp.ralkN6N38K/src/game/OriginalBlastPresentation.ts
var snap = (v) => Math.floor(v / 2 + 0.5) * 2;
var clamp2 = (v) => Math.max(0, Math.min(1, v));
var smooth2 = (v) => {
  v = clamp2(v);
  return v * v * (3 - 2 * v);
};
function originalBlastPlunger(ui, down, pressT, now) {
  const s = ui._blastPlunger ?? (ui._blastPlunger = { cap: 0, down, d: down ? 6 : 0 });
  if (down !== s.down) {
    s.from = s.d ?? 0;
    s.t0 = now;
    s.down = down;
    s.kind = down ? "sink" : "rise";
    if (down && pressT !== void 0 && now - pressT < 0.12 && pressT !== s.dustPressT) {
      s.dustPressT = pressT;
      s.dustAt = now + 0.035;
      s.kind = "slam";
    }
  }
  const age = s.t0 !== void 0 ? now - s.t0 : 0, target = down ? 6 : 0;
  let d = target, cap = 0;
  if (s.kind === "slam") {
    if (age < 0.035) d = 8 * (age / 0.035) ** 2;
    else if (age < 0.135) d = 6 + 2 * (1 - smooth2((age - 0.035) / 0.1));
    else delete s.kind;
    cap = Math.max(0, d - 6);
  } else if (s.kind === "sink") {
    if (age < 0.08) d = (s.from ?? 0) + (6 - (s.from ?? 0)) * smooth2(age / 0.08);
    else delete s.kind;
  } else if (s.kind === "rise") {
    if (age < 0.16 * 0.6) d = 6 - 8 * (1 - (1 - age / (0.16 * 0.6)) ** 2);
    else if (age < 0.16) d = -2 * (1 - smooth2((age - 0.16 * 0.6) / (0.16 * 0.4)));
    else delete s.kind;
  }
  s.d = snap(d);
  s.cap = snap(cap);
  s.moving = s.kind !== void 0;
  return s;
}
function originalBlastPlungerCrops(s) {
  const top = 18, middle = 20, w = 39, h = 28, out = [];
  const height = Math.min(top, top + s.cap - s.d);
  if (height > 0) out.push({ sx: 0, sy: 0, sw: w, sh: height, x: 0, y: s.d });
  if (s.d < 0) out.push({ sx: 17, sy: 12, sw: 6, sh: -s.d, x: 17, y: top + s.d });
  out.push({ sx: 0, sy: middle, sw: w, sh: h - middle, x: 0, y: middle }, { sx: 0, sy: top, sw: w, sh: middle - top, x: 0, y: top + s.cap });
  return out;
}
export {
  OriginalBlastCoreEffects,
  OriginalCoreBoardActions,
  OriginalManualCoreFeedback,
  OriginalMercContract,
  OriginalSlotBlast,
  OriginalSlotBoardActions,
  OriginalSlotWitchTorch,
  originalBlastAim,
  originalBlastPlunger,
  originalBlastPlungerCrops,
  originalCoreFitsMachine,
  originalSporeBias
};
