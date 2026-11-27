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

// ../宝可梦老虎机/src/game/SlotGeneration.ts
var symbols = ["W", "A", "S", "M", "H", "D"];
function numeric(v) {
  if (v === void 0 || typeof v === "string" && v.trim() === "") return 0;
  const n = Number(v);
  return Number.isNaN(n) ? 0 : n;
}
var SlotGenerator = class {
  constructor(random, rollStoneLine, config = originalSlotGeneration) {
    this.random = random;
    this.rollStoneLine = rollStoneLine;
    this.config = config;
  }
  baseSymbol(exclude) {
    const options = [];
    let total = 0;
    for (const key of symbols) {
      const w = numeric(this.config.symbolWeights?.[key]);
      if (w > 0 && key !== exclude) {
        options.push({ key, w });
        total += w;
      }
    }
    if (total > 1e-12 && options.length > 0) {
      let r = this.random() * total;
      for (const item of options) {
        if (item.w > r) return item.key;
        r -= item.w;
      }
      return options[options.length - 1].key;
    }
    const fallback = symbols.filter((key) => key !== exclude);
    return fallback[this.random(fallback.length) - 1];
  }
  symbol(jokerChance) {
    const chance = Math.max(0, Math.min(0.05, numeric(jokerChance)));
    return chance > 0 && this.random() < chance ? "Joker" : this.baseSymbol();
  }
  empty(state) {
    return Array.from({ length: state.rows }, () => []);
  }
  match(grid, line) {
    return matchLine(winningLines[line].map(([r, c]) => grid[r]?.[c])) !== null;
  }
  count(grid) {
    let count = 0;
    for (let i = 0; i < winningLines.length; i++) if (this.match(grid, i)) count++;
    return count;
  }
  shuffle(values) {
    const out = [...values];
    for (let i = out.length; i >= 2; i--) {
      const j = this.random(1, i) - 1;
      [out[j], out[i - 1]] = [out[i - 1], out[j]];
    }
    return out;
  }
  exact(state, wanted, chance) {
    wanted = Math.max(0, Math.min(5, Math.floor(wanted)));
    if (wanted === 0) {
      const grid2 = this.empty(state);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) grid2[r][c] = this.symbol(chance);
      for (let attempt = 0; attempt < 10; attempt++) {
        if (this.count(grid2) === 0) break;
        for (let line = 0; line < 8; line++) if (this.match(grid2, line)) {
          const cells = winningLines[line], first = grid2[cells[0][0]][cells[0][1]], cell = cells[this.random(1, 3) - 1];
          let replacement = first, tries = 0;
          while (replacement === first && tries < 5) {
            replacement = this.symbol(chance);
            tries++;
          }
          grid2[cell[0]][cell[1]] = replacement;
          break;
        }
      }
      return grid2;
    }
    const forced = state.sandboxNextWinSymbol;
    if (forced === "Joker" || forced === "J") {
      const grid2 = this.empty(state), row = this.random(1, 3) - 1;
      let next = 0;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) grid2[r][c] = r === row ? "Joker" : symbols[next++];
      return grid2;
    }
    let selected;
    for (let attempt = 0; attempt < 40; attempt++) {
      const shuffled = this.shuffle([0, 1, 2, 3, 4]), candidate = new Set(shuffled.slice(0, wanted));
      const covered = /* @__PURE__ */ new Set();
      for (let i = 0; i < 5; i++) if (candidate.has(i)) for (const cell of winningLines[i]) covered.add(cell.join(","));
      let valid = true;
      for (let i = 0; i < 5; i++) if (!candidate.has(i) && winningLines[i].every((cell) => covered.has(cell.join(",")))) {
        valid = false;
        break;
      }
      if (valid) {
        selected = candidate;
        break;
      }
    }
    selected ??= new Set(Array.from({ length: wanted }, (_, i) => i));
    const grid = this.empty(state), winSymbol = forced ?? this.baseSymbol();
    const otherSymbol = () => {
      let value = this.symbol(chance), tries = 0;
      while (value === winSymbol && tries < 10) {
        value = this.symbol(chance);
        tries++;
      }
      return value;
    };
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) grid[r][c] = otherSymbol();
    for (let i = 0; i < 5; i++) if (selected.has(i)) for (const [r, c] of winningLines[i]) grid[r][c] = winSymbol;
    const protectedCell = (r, c) => winningLines.some((line, i) => selected.has(i) && line.some(([rr, cc]) => rr === r && cc === c));
    const replace = (r, c) => {
      const old = grid[r][c];
      let value = old, tries = 0;
      while ((value === old || value === winSymbol) && tries <= 10) {
        value = this.symbol(chance);
        tries++;
      }
      grid[r][c] = value;
    };
    for (let i = 0; i < 8; i++) if (!selected.has(i) && this.match(grid, i)) {
      let changed = false;
      for (const [r, c] of winningLines[i]) if (!protectedCell(r, c)) {
        replace(r, c);
        changed = true;
        break;
      }
      if (!changed) {
        const [r, c] = winningLines[i][0];
        replace(r, c);
      }
    }
    for (let attempt = 0; attempt < 5; attempt++) {
      const count = this.count(grid);
      if (count === wanted) break;
      if (count > wanted) {
        findExcess: for (let i = 0; i < 8; i++) if (this.match(grid, i)) {
          for (const [r, c] of winningLines[i]) if (!protectedCell(r, c)) {
            replace(r, c);
            break findExcess;
          }
        }
      } else {
        for (let i = 0; i < 5; i++) if (!this.match(grid, i) && selected.has(i)) {
          for (const [r, c] of winningLines[i]) grid[r][c] = winSymbol;
          break;
        }
      }
    }
    return grid;
  }
  /** Full original buildResultGrid branch order. Tutorial forceCells and core
   * edits are applied later by startSpin, exactly as in the original host. */
  buildResultGrid(state) {
    const chance = Math.max(0, Math.min(0.05, numeric(state._coreSpinMods?.jokerChance)));
    if (typeof state.stoneWinLinesOnce === "number") {
      const wanted = Math.max(1, Math.min(3, Math.floor(state.stoneWinLinesOnce)));
      delete state.stoneWinLinesOnce;
      state.forceWinOnce = false;
      const pack = state.result?.stonePack ?? state.stonePackOnce;
      const noPick = pack?.pick === void 0 || pack.pick === false;
      const special = wanted === 1 && pack && noPick && numeric(pack.special) > 0 ? this.rollStoneLine(pack, this.baseSymbol()) : void 0;
      for (let attempt = 0; attempt < 40; attempt++) {
        const grid2 = this.empty(state), rows = this.shuffle([0, 1, 2]), used = /* @__PURE__ */ new Set();
        for (let i = 0; i < wanted; i++) {
          let value = special?.sym ?? this.baseSymbol(), tries = 0;
          while (used.has(value) && tries < 20) {
            value = this.baseSymbol();
            tries++;
          }
          used.add(value);
          for (let c = 0; c < 3; c++) grid2[rows[i]][c] = value;
        }
        for (let i = wanted; i < 3; i++) for (let c = 0; c < 3; c++) grid2[rows[i]][c] = this.symbol(0);
        if (this.count(grid2) === wanted) {
          if (special && state.result) state.result.stoneUnitsByLine = { [rows[0] + 1]: special };
          return grid2;
        }
      }
      if (special) {
        const others = symbols.filter((s) => s !== special.sym);
        if (state.result) state.result.stoneUnitsByLine = { 1: special };
        return [[special.sym, special.sym, special.sym], [others[0], others[1], others[2]], [others[3], others[0], others[4]]];
      }
      return this.exact(state, wanted, chance);
    }
    if (state.sandboxNextJokerWin === true) {
      delete state.sandboxNextWinLines;
      delete state.sandboxNextJokerWin;
      state.forceWinOnce = false;
      const row = this.random(1, 3) - 1, col = this.random(1, 3) - 1, base = this.baseSymbol(), others = this.shuffle(symbols), grid2 = this.empty(state);
      let next = 0;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) grid2[r][c] = r === row ? c === col ? "Joker" : base : others[next++];
      if (state.result) state.result._sandboxJokerWin = true;
      return grid2;
    }
    if (typeof state.sandboxNextWinLines === "number") {
      const grid2 = this.exact(state, state.sandboxNextWinLines, chance);
      delete state.sandboxNextWinLines;
      state.forceWinOnce = false;
      return grid2;
    }
    const grid = this.empty(state);
    for (let r = 0; r < state.rows; r++) for (let c = 0; c < state.cols; c++) grid[r][c] = this.symbol(chance);
    if (this.count(grid) === 0 && (state.forceWinOnce === true || this.random() < (this.config.forceWinProb ?? 0))) {
      const cells = winningLines[this.random(5) - 1], symbol = this.baseSymbol();
      for (const [r, c] of cells) grid[r][c] = symbol;
    }
    state.forceWinOnce = false;
    return grid;
  }
};

// ../宝可梦老虎机/src/game/OriginalSlotSpecials.ts
var copy = (grid) => grid.map((row) => [...row]);
var originalBlastSymbols = ["W", "A", "S", "M", "H", "D"];
var isOriginalBaseSymbol = (s) => originalBlastSymbols.includes(s);
function planOriginalNudge(grid, column, incoming, opts = {}) {
  if (opts.axis === "horizontal" || opts.axis === "row") {
    const transpose = (g) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => g[c][r]));
    const { axis: _, ...vertical } = opts, plan = planOriginalNudge(transpose(grid), column, incoming, vertical);
    const sources = {};
    for (let r = 1; r <= 3; r++) for (let c = 1; c <= 3; c++) {
      const row = sources[r] ??= {};
      row[c] = [r, c];
      if (plan.moved[r]) {
        delete row[c];
        for (const [from, to] of Object.entries(plan.moved[r])) if (to === c) {
          row[c] = [r, Number(from)];
          break;
        }
      }
    }
    return {
      ...plan,
      oldGrid: transpose(plan.oldGrid),
      finalGrid: transpose(plan.finalGrid),
      sources,
      outgoingCells: plan.outgoingCells.map((at) => ({ row: at.col, col: at.row })),
      axis: "horizontal",
      rows: plan.columns,
      oldSymbolsByRow: plan.oldSymbolsByCol,
      newSymbolsByRow: plan.newSymbolsByCol
    };
  }
  const direction = opts.direction === -1 ? -1 : 1, columns = [column], linked = Number(opts.linkedCol);
  if (!opts.isReboundAxisFollowup && Number.isInteger(linked) && linked >= 1 && linked <= 3 && Math.abs(linked - column) === 1) columns.push(linked);
  const oldGrid = copy(grid), finalGrid = copy(grid), moved = {}, oldSymbolsByCol = {}, newSymbolsByCol = {}, outgoingCells = [], outgoingSymbols = [];
  for (const col of columns) {
    const old = [oldGrid[0][col - 1], oldGrid[1][col - 1], oldGrid[2][col - 1]];
    oldSymbolsByCol[col] = old;
    moved[col] = {};
    const outgoing = old[direction === 1 ? 2 : 0], next = opts.cycle ? outgoing : incoming(col);
    newSymbolsByCol[col] = next;
    if (!opts.cycle) {
      outgoingCells.push({ row: direction === 1 ? 3 : 1, col });
      if (isOriginalBaseSymbol(outgoing)) outgoingSymbols.push(outgoing);
    }
    for (let row = 1; row <= 3; row++) {
      const to = row + direction;
      if (to >= 1 && to <= 3) {
        finalGrid[to - 1][col - 1] = old[row - 1];
        moved[col][row] = to;
      } else if (opts.cycle) {
        const wrapped = direction === 1 ? 1 : 3;
        finalGrid[wrapped - 1][col - 1] = old[row - 1];
        moved[col][row] = wrapped;
      }
    }
    finalGrid[direction === 1 ? 0 : 2][col - 1] = next;
  }
  return { oldGrid, finalGrid, moved, columns, direction, cycle: opts.cycle === true, cyclic: opts.cycle === true, outgoingSymbols, removedSymbols: outgoingSymbols, outgoingCells, oldSymbolsByCol, newSymbolsByCol };
}

// ../宝可梦老虎机/src/game/OriginalSlotMagicLamp.ts
var originalMagicLampTiming = { antic: 0.1, anticRows: 0.05, knockAmp: 0.18, knockDur: 0.24, lead: 0.78, slide: 0.1 };
function findOriginalMagicLamp(grid, gold) {
  if (!grid || [0, 1, 2].some((r) => [0, 1, 2].some((c) => !isOriginalBaseSymbol(grid[r]?.[c]) && !["Joker", "J"].includes(grid[r]?.[c] ?? ""))) || evaluateGrid(grid).winningLines.length) return;
  let best;
  for (let col = 1; col <= 3; col++) for (const direction of [1, -1]) {
    const outgoing = direction === 1 ? 3 : 1, incoming = direction === 1 ? 1 : 3, sym = grid[outgoing - 1][col - 1];
    if (sym === "Joker" || sym === "J" || Number(gold?.col) === col && Number(gold?.row) === outgoing) continue;
    const shifted = grid.map((r) => [...r]);
    shifted[incoming - 1][col - 1] = "Blank";
    for (let row = 1; row <= 3; row++) {
      const to = row + direction;
      if (to >= 1 && to <= 3) shifted[to - 1][col - 1] = grid[row - 1][col - 1];
    }
    const guaranteedLines = evaluateGrid(shifted).winningLines.filter((id) => !winningLines[id - 1].some(([r, c]) => r === incoming - 1 && c === col - 1));
    if (guaranteedLines.length && (!best || best.guaranteedCount < guaranteedLines.length)) best = { col, direction, guaranteedLines, guaranteedCount: guaranteedLines.length, sourceGrid: grid.map((r) => [...r]) };
  }
  return best;
}

// ../宝可梦老虎机/src/game/OriginalSlotLuckyNail.ts
function originalLuckyNailCandidates(grid) {
  const out = [];
  if (!grid) return out;
  for (let row = 1; row <= 3; row++) {
    const groups = /* @__PURE__ */ new Map(), cells = [1, 2, 3].map((c) => [row, c]);
    for (const [r, c] of cells) {
      const sym = grid[r - 1]?.[c - 1];
      if (sym && sym !== "Blank" && sym !== "Joker" && sym !== "J") {
        const list = groups.get(sym) ?? [];
        list.push({ row: r, col: c });
        groups.set(sym, list);
      }
    }
    for (const [symbol, lockedCells] of groups) if (lockedCells.length === 2) {
      const cell = cells.find(([, c]) => !lockedCells.some((v) => v.col === c));
      if (cell) out.push({ lineId: row, symbol, cells, lockedCells, rerollCell: { row: cell[0], col: cell[1] }, rerollCol: cell[1] });
    }
  }
  return out.sort((a, b) => a.lineId - b.lineId);
}

// ../宝可梦老虎机/src/game/OriginalCoreRerolls.ts
var OriginalCoreRerolls = class {
  constructor(host) {
    this.host = host;
  }
  copyTarget(grid) {
    const targets = [];
    if (!grid) return;
    for (let c = 0; c < 3; c++) {
      const a = grid[0]?.[c], b = grid[1]?.[c], d = grid[2]?.[c];
      if (a && a !== "Blank" && a !== "Joker" && a !== "J" && a === d && b !== a) targets.push({ row: 2, col: c + 1, newSymbol: a });
    }
    return targets.length ? targets[this.host.randomInteger(1, targets.length) - 1] : void 0;
  }
  isCopycapPlanValid(plan, grid) {
    const c = Math.floor(Number(plan?.col) || 0), r = Math.floor(Number(plan?.row) || 0), sym = plan?.newSymbol;
    return !!(plan?.key === "Copycap" && grid && c >= 1 && c <= 3 && r === 2 && sym && sym !== "Blank" && sym !== "Joker" && sym !== "J" && grid[0]?.[c - 1] === sym && grid[2]?.[c - 1] === sym && grid[1]?.[c - 1] !== sym);
  }
  cancelCopycapPlan(plan, wave) {
    if (plan?.inst?.key === "Copycap" && plan.inst._copycapUsedWave === wave) this.host.refund(plan.inst, wave, "_copycapUsedWave");
  }
  refreshCopycapPlan(plan, grid, wave) {
    if (this.isCopycapPlanValid(plan, grid)) return plan;
    this.cancelCopycapPlan(plan, wave);
    const target = this.copyTarget(grid);
    if (plan?.inst && target) {
      this.host.record(plan.inst, wave, "_copycapUsedWave");
      return { key: "Copycap", inst: plan.inst, ...target };
    }
  }
  greedyPending(ctx) {
    return Math.floor(Number(ctx.spinIndexInWave) || 0) === 3 && this.host.runtime(ctx.waveId).some((c) => c.key === "GreedyTail" && (c._greedyTailUsedWave ?? -1) !== ctx.waveId);
  }
  greedyPlan(c, result, ctx, phase) {
    const before = evaluateGrid(ctx.grid);
    let reel;
    for (let i = 0; i < 8; i++) {
      reel = { col: 2, targetFinalSymbols: [1, 2, 3].map(() => this.host.drawSymbol(ctx.jokerChance)) };
      this.restoreForced([reel], ctx);
      if (reel.targetFinalSymbols.some((s, r) => s !== ctx.grid[r]?.[1])) break;
    }
    const grid = ctx.grid.map((row) => [...row]);
    for (let r = 0; r < 3; r++) grid[r][1] = reel.targetFinalSymbols[r];
    const after = evaluateGrid(grid), choose = after.winningLines.length >= before.winningLines.length, final = choose ? grid : ctx.grid, evaluation = choose ? after : before, target = [0, 1, 2].map((r) => final[r]?.[1]);
    if (ctx.deferAnimation === true) return { key: c.key, inst: c, reels: [{ col: 2, targetFinalSymbols: target }], respinPhase: phase, firstLineCount: before.winningLines.length, secondLineCount: after.winningLines.length, choseSecond: choose, skipCoreAnimation: phase >= 2, allowPostEvaluateChain: phase >= 2 };
    if (choose) for (let r = 0; r < 3; r++) ctx.grid[r][1] = target[r];
    result.checked = true;
    result.won = evaluation.winningLines.length > 0;
    result.winningLines = evaluation.winningLines;
    result.symbol = evaluation.symbol ?? void 0;
    delete result.newWinningLines;
    delete result.visibleWinningLines;
    result.highlightActive = false;
    result.ht = 0;
    result.fxStarted = false;
    Object.assign(result, { _greedyTailApplied: true, _greedyTailRespinPhase: phase, _greedyTailFirstLineCount: before.winningLines.length, _greedyTailSecondLineCount: after.winningLines.length, _greedyTailChoseSecond: choose });
    return true;
  }
  greedyRetry(result, ctx, phase) {
    if (Number(phase ?? 0) !== 1 || !result.checked || result.won === true || !ctx.grid) return false;
    const c = this.host.runtime(ctx.waveId).find((c2) => c2.key === "GreedyTail" && c2._greedyTailUsedWave === ctx.waveId);
    return c ? this.greedyPlan(c, result, ctx, 2) : false;
  }
  apply(result, ctx) {
    if (result.won || !ctx.grid) return false;
    const cores = this.host.runtime(ctx.waveId), first = ctx.isFirstSpin === true || ctx.isFirstSpin === void 0 && ctx.isFirstPaidSpin === true;
    if (this.greedyPending(ctx)) {
      const c = cores.find((c2) => c2.key === "GreedyTail" && (c2._greedyTailUsedWave ?? -1) !== ctx.waveId);
      c._greedyTailUsedWave = ctx.waveId;
      this.clearPulse(c);
      return this.greedyPlan(c, result, ctx, 1);
    }
    for (const c of cores) if (c.key === "TwistedBell" && first && c._twistedBellUsedWave !== ctx.waveId) {
      c._twistedBellUsedWave = ctx.waveId;
      this.clearPulse(c);
      const reels = [1, 2, 3].map((col) => ({ col, targetFinalSymbols: [1, 2, 3].map(() => this.host.drawSymbol(ctx.jokerChance)) }));
      this.restoreForced(reels, ctx);
      if (ctx.deferAnimation === true) return { allowPostEvaluateChain: true, key: c.key, inst: c, reels };
      for (const reel of reels) for (let r = 0; r < 3; r++) ctx.grid[r][reel.col - 1] = reel.targetFinalSymbols[r];
      this.setResult(result, ctx, false);
      result._twistedBellRerolled = true;
      return true;
    }
    for (const c of cores) if (c.key === "LuckyNail" && ctx.isPlayerSpin !== false && this.host.available(c, ctx.waveId, "_luckyNailUsedWave")) {
      const candidates = originalLuckyNailCandidates(ctx.grid);
      if (candidates.length) {
        this.host.record(c, ctx.waveId, "_luckyNailUsedWave");
        c._uiTrigger = true;
        return { key: "LuckyNail", inst: c, candidates };
      }
    }
    for (const c of cores) if (c.key === "Copycap" && this.host.available(c, ctx.waveId, "_copycapUsedWave")) {
      const target = this.copyTarget(ctx.grid);
      if (target) {
        this.host.record(c, ctx.waveId, "_copycapUsedWave");
        if (ctx.deferAnimation === true) return { key: "Copycap", inst: c, ...target };
        ctx.grid[target.row - 1][target.col - 1] = target.newSymbol;
        this.setResult(result, ctx, false);
        result._copycapApplied = true;
        c._uiTrigger = true;
        return true;
      }
    }
    for (const c of cores) if (c.key === "TwinCherries" && first && c._twinCherriesUsedWave !== ctx.waveId) {
      c._twinCherriesUsedWave = ctx.waveId;
      this.clearPulse(c);
      const target = [0, 1, 2].map((r) => ctx.grid[r][0]);
      if (ctx.deferAnimation === true) return { newWinsOnly: true, key: c.key, inst: c, reels: [{ col: 3, targetFinalSymbols: target }] };
      for (let r = 0; r < 3; r++) ctx.grid[r][2] = target[r];
      this.setResult(result, ctx, true);
      result._twinCherriesApplied = true;
      return true;
    }
    for (const c of cores) if (c.key === "MagicLamp" && this.host.available(c, ctx.waveId, "_magicLampUsedWave")) {
      const choice = findOriginalMagicLamp(ctx.grid, ctx.goldenCell);
      if (choice) {
        this.host.record(c, ctx.waveId, "_magicLampUsedWave");
        return { ...choice, key: "MagicLamp", inst: c, waveId: ctx.waveId };
      }
    }
    return false;
  }
  clearPulse(c) {
    for (const k of ["_uiTrigger", "_uiActiveThisSpin", "_uiSustainSpin", "_uiPulseT0", "_uiPulseDur"]) delete c[k];
  }
  restoreForced(reels, ctx) {
    const write = (row, col, symbol) => {
      const r = Math.floor(Number(row) || 0), c = Math.floor(Number(col) || 0), reel = reels.find((v) => v.col === c);
      if (symbol !== void 0 && symbol !== null && symbol !== false && r >= 1 && r <= 3 && reel) reel.targetFinalSymbols[r - 1] = String(symbol);
    };
    for (const c of ctx.forceCells ?? []) if (c) write(c.row, c.col, c.symbol);
    const list = ctx.forceJokerCells, single = ctx.forceJokerCell;
    if (list?.length) for (const c of list) write(c?.row, c?.col, "Joker");
    else if (single) write(single.row, single.col, "Joker");
  }
  setResult(result, ctx, cherries) {
    const evaluated = evaluateGrid(ctx.grid);
    result.checked = true;
    result.won = evaluated.winningLines.length > 0;
    result.winningLines = evaluated.winningLines;
    result.symbol = evaluated.symbol ?? void 0;
    if (cherries) result.newWinningLines = evaluated.winningLines;
    else delete result.newWinningLines;
    delete result.visibleWinningLines;
    result.highlightActive = false;
    result.ht = 0;
    result.fxStarted = false;
  }
};

// ../宝可梦老虎机/src/game/OriginalMagicLampSlide.ts
var clamp = (value) => Math.max(0, Math.min(1, value));
function originalMagicLampSlideOffset(event, cellHeight, direction) {
  const t = event.t ?? 0, duration = Math.max(1e-3, event.dur ?? 0.1), start = -direction * cellHeight * (event.anticRows ?? 0), antic = event.antic ?? 0;
  if (t < 0) {
    if (antic > 0 && t > -antic) {
      const p2 = clamp((t + antic) / antic), ease = 1 - (1 - p2) ** 3;
      return start * ease;
    }
    return 0;
  }
  const p = clamp(t / duration);
  return start + (direction * cellHeight - start) * p * p;
}
export {
  OriginalCoreRerolls,
  SlotGenerator,
  evaluateGrid,
  originalMagicLampSlideOffset,
  originalMagicLampTiming,
  planOriginalNudge
};
