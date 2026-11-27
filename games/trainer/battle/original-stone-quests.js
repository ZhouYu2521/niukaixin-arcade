// ../宝可梦老虎机/src/game/OriginalStoneRuntime.ts
var grades = ["normal", "advanced", "rare", "legendary", "prism"];
var symbols = ["W", "A", "S", "M", "H", "D"];
var beside = /* @__PURE__ */ new Set(["BanStamp", "EchoShell", "HammerOfFate", "MercContract", "OldCrown", "X2"]);
var n = (v, fallback = 0) => Number.isFinite(Number(v)) ? Number(v) : fallback;
var clone = (v) => structuredClone(v);
var OriginalStoneRuntime = class {
  constructor(policy, quests, host, symbolWeights) {
    this.policy = policy;
    this.quests = quests;
    this.host = host;
    this.symbolWeights = symbolWeights;
    this.spinTiming = { accelTime: 0.06, hardStop: true, impactAmp: 0.34, impactDur: 0.24, settleTime: 0.11, stopSfxPitch: 1.2, stopSfxVolumeMul: 1.25, vmax: 30, winHold: 0, stopTimes: [1.5, 1.75, 2], onImpact: (col) => host.impact(col, col === 3) };
  }
  pendingPick;
  spinTiming;
  isSpin(result) {
    return !!result && (result.isStoneSpin === true || result.stonePack !== void 0 && result.stonePack !== null);
  }
  isActive() {
    return this.host.ui._stoneActivated?.active === true;
  }
  armed() {
    const s = this.host.slot;
    return s.stoneSpinOnce === true || s.stonePackOnce !== void 0 || s.stoneWinLinesOnce !== void 0;
  }
  blocksAssists() {
    return this.isActive() || this.armed() || this.isSpin(this.host.slot.result);
  }
  suppressesCores() {
    const { slot: s, battlefield: b } = this.host;
    return this.isActive() || !!this.pendingPick || this.isSpin(s.result) && (s.spin.active || s.result.winSeq?.active === true) || b.classSelect?.stonePick === true;
  }
  locksCores(wave) {
    const s = this.host.slot;
    return this.isActive() || this.suppressesCores() || this.armed() || this.isSpin(s.result) && (wave === void 0 || s.stoneSpinWave === void 0 || s.stoneSpinWave === wave);
  }
  locksBesideCores() {
    return this.isActive() || this.suppressesCores() || this.armed();
  }
  locksCore(key, wave) {
    return beside.has(key) ? this.locksBesideCores() : this.locksCores(wave);
  }
  makePack(key) {
    const d = this.policy.get(key);
    return d ? { key: d.key, probs: this.policy.effectiveProbs(d.probs), special: d.special, lines: d.lines, pick: d.pick, rankTarget: d.rankTarget } : void 0;
  }
  applySpawnEffect(key, base) {
    const def = this.policy.get(key);
    return def ? this.policy.effectiveProbs(def.probs) : base;
  }
  getBookOdds(base, order) {
    const a = this.host.ui._stoneActivated;
    if (!a?.active || !a.probs) return { probabilities: base, order };
    const pack = a.pack ?? this.makePack(a.stoneKey), probabilities = { ...a.probs, special: n(pack?.special) }, stoneOrder = [];
    for (const grade of order) if (grade !== "special") {
      stoneOrder.push(grade);
      if (grade === "advanced" && probabilities.special > 0) stoneOrder.push("special");
    }
    return { probabilities, order: stoneOrder };
  }
  visualKey(key) {
    const d = this.policy.get(key);
    return d ? ["BreezeStone", "ConstellationStone", "EclipseStone", "GalaxyStone", "GambitStone", "MasteryStone", "OmenStone", "RiftStone", "SanctumStone", "SpecialStone", "TwinStone", "ZenithStone"].includes(d.key) ? d.key : d.grade === "B" ? "MileStone" : ["A", "S"].includes(d.grade) ? "BlessingStone" : "OriginStone" : "OriginStone";
  }
  rollUnit(pack, random = this.host.random) {
    const weights = grades.map((g) => Math.max(0, n(pack.probs?.[g]))), special = Math.max(0, n(pack.special)), total = special + weights.reduce((a, b) => a + b, 0);
    if (total <= 0) return { grade: "normal", gradeChance: 1 };
    let r = random() * total;
    if (r < special) return { grade: "special", gradeChance: special / total };
    r -= special;
    for (let i = 0; i < grades.length; i++) if (weights[i] > 0) {
      if (r < weights[i]) return { grade: grades[i], gradeChance: weights[i] / total };
      r -= weights[i];
    }
    for (let i = grades.length - 1; i >= 0; i--) if (weights[i] > 0) return { grade: grades[i], gradeChance: weights[i] / total };
    return { grade: "normal", gradeChance: 1 };
  }
  rollLine = (pack, baseSymbol) => {
    const rolled = this.rollUnit(pack);
    return { sym: rolled.grade === "special" ? (this.host.random(1), "Joker") : baseSymbol, ...rolled };
  };
  baseSymbol(used) {
    const eligible = symbols.filter((s) => !used.has(s)), total = eligible.reduce((sum, s) => sum + Math.max(0, n(this.symbolWeights[s])), 0);
    if (total <= 0) return eligible[0];
    let r = this.host.random() * total;
    for (const s of eligible) {
      r -= Math.max(0, n(this.symbolWeights[s]));
      if (r < 0) return s;
    }
    return eligible.at(-1);
  }
  rollPickCandidates(pack, firstSymbol) {
    const candidates = [], used = /* @__PURE__ */ new Set(), excluded = /* @__PURE__ */ new Set(), count = Math.min(3, Math.max(1, Math.floor(n(pack.pick, 3))));
    for (let i = 0; i < count; i++) {
      const sym = i === 0 && firstSymbol && !["J", "Joker"].includes(firstSymbol) && !used.has(firstSymbol) ? firstSymbol : this.baseSymbol(used);
      if (!sym) continue;
      used.add(sym);
      const roll = this.rollUnit({ probs: pack.probs }), grade = this.policy.lockedGrade(roll.grade), option = this.host.options.rollForSpawn({ grade, basicAttack: true, activeSkill: false }, excluded);
      if (option?.id !== void 0) excluded.add(String(option.id));
      candidates.push({ rank: 1, sym, grade, gradeChance: roll.gradeChance, ...option ? { randomOption: option, randomOptions: [option] } : {} });
    }
    return candidates;
  }
  openPick(candidates) {
    const h = this.host;
    if (h.battlefield.classSelect) return false;
    const opened = h.openPick(candidates, h.battlefield.wave?.id ?? 0, (selected) => {
      const grade = this.policy.lockedGrade(String(selected.grade ?? "normal"));
      try {
        h.spawn(selected.sym, 1, { needsClassSelect: false, rankOverride: 1, grade, gradeChance: selected.gradeChance, randomOptions: selected.randomOptions, ...grade === "prism" ? { specialJackpot5th: true } : {} });
        h.playPickClick();
        return true;
      } catch {
        return false;
      }
    }, { stonePick: true, titleKey: "stone.name.OmenStone" });
    if (opened) h.preparePickAssets();
    return opened;
  }
  updatePendingPick() {
    if (this.pendingPick && this.openPick(this.pendingPick)) this.pendingPick = void 0;
  }
  clearPending() {
    this.pendingPick = void 0;
  }
  spawnPackLine(result, symbol, count, options, spawn, lineId) {
    const pack = result.stonePack;
    if (!pack) return false;
    count = Math.max(0, Math.floor(n(count)));
    if (count <= 0) return true;
    if (pack.pick) {
      if (result._stonePickOpened) return true;
      result._stonePickOpened = true;
      const candidates = this.rollPickCandidates(pack, symbol);
      if (!this.openPick(candidates)) this.pendingPick = candidates;
      return true;
    }
    for (let i = 0; i < count; i++) {
      const cached = i === 0 && lineId !== void 0 ? result.stoneUnitsByLine?.[lineId] : void 0, roll = cached ?? this.rollUnit(pack), grade = this.policy.lockedGrade(String(roll.grade)), opts = { ...options };
      delete opts.specialJackpot5th;
      if (grade === "special") {
        const sym = cached?.sym ?? (this.host.random(1), "Joker");
        spawn(sym, 1, opts);
      } else {
        opts.grade = grade;
        opts.gradeChance = roll.gradeChance;
        if (grade === "prism") opts.specialJackpot5th = true;
        if (n(pack.rankTarget) > 1) opts.stoneRankTarget = pack.rankTarget;
        const sym = ["J", "Joker"].includes(symbol) ? this.baseSymbol(/* @__PURE__ */ new Set()) : symbol;
        if (sym) spawn(sym, 1, opts);
      }
    }
    return true;
  }
  canActivate() {
    const h = this.host, u = h.ui, b = h.battlefield, s = h.slot;
    return b.mode !== "battle" && !b.gameOver && !b.classSelect && !b.awakeningModal && !b.imprintModal?.active && !u._awakeningPicker && !u.pauseOverlayState?.active && !u._coreSelect?.active && !this.pendingPick && !h.countdownModalPending() && !this.isActive() && !s.spin.active && !u._preSpinSeq?.active && !s.isNudging() && !s._witchTorchPending && !s._copycapPending && !s._cellIconMorph && !s._doubleLedgerCascadePending && !h.cascadeActive() && !s._luckyNail?.active && !s.result.winSeq?.active;
  }
  activate(def, index) {
    if (!def || !this.canActivate()) return false;
    const h = this.host, u = h.ui;
    u._stoneMode = false;
    u._shopMode = false;
    u._stoneActivated = { active: true, fadeInDur: 0.5, fadeOutDur: 0.4, phase: "fadein", t: 0, stoneKey: def.key, probs: this.policy.effectiveProbs(def.probs), pack: this.makePack(def.key), cardIndex: index };
    this.quests.events.note("stone", def.key);
    h.onStone();
    h.clearCapacityJitter();
    h.setFreeSpinCredits(Math.max(0, h.getFreeSpinCredits()) + 1);
    h.playActivation(def.key);
    return true;
  }
  armSpin(state, wave) {
    const h = this.host, s = h.slot;
    state.pack ??= this.makePack(state.stoneKey);
    s.stoneSpinOnce = true;
    s.stoneSpinWave = wave;
    s._coreSpinMods = {};
    if (h.ui.slot) delete h.ui.slot.banStampSymbol;
    delete s.sandboxNextJokerWin;
    delete s.sandboxNextWinLines;
    if (state.pack) {
      s.stonePackOnce = state.pack;
      s.stoneWinLinesOnce = state.pack.pick ? 1 : Math.max(1, Math.floor(n(state.pack.lines, 1)));
      s.stoneSpinTimingOnce = this.spinTiming;
    }
    s.forceWinOnce = true;
  }
  finishSpin(result) {
    if (!this.isSpin(result)) return false;
    const state = this.host.ui._stoneActivated;
    if (state?.active) {
      state.phase = "fadeout";
      state.t = 0;
    }
    return true;
  }
  isBoughtCard(index) {
    const bought = this.host.ui._boughtStone, def = bought && this.policy.get(bought.key);
    return !!def && bought?.index === index;
  }
  cardStone(index) {
    const u = this.host.ui;
    if (this.isBoughtCard(index)) return this.policy.get(u._boughtStone.key);
    return Object.keys(u._stoneQuests ?? {}).map((key) => this.policy.get(key)).find((d) => d && this.policy.cardGradeOf(d) === ["C", "B", "A"][index - 1]);
  }
  getQuest(key, id = this.host.ui._stoneQuests?.[key]) {
    return id ? this.quests.get(id) : void 0;
  }
  readyCount() {
    return [1, 2, 3].filter((i) => {
      const d = this.cardStone(i);
      return d && n(this.host.ui._ownedStones?.[i]) < 1 && (this.isBoughtCard(i) || this.getQuest(d.key)?.completed);
    }).length;
  }
  assignCards(indices, options = {}) {
    const u = this.host.ui, q = this.quests, c = { ...q.context(), ...options }, random = this.host.random;
    u._stoneQuests ??= {};
    u._ownedStones ??= { 1: 0, 2: 0, 3: 0 };
    u._stoneQuestSeen ??= {};
    const replacing = new Set(indices.map((i) => ["C", "B", "A"][i - 1])), retained = Object.entries(u._stoneQuests).flatMap(([key, id]) => {
      const d = this.policy.get(key), quest = q.get(id);
      return d && quest && !replacing.has(this.policy.cardGradeOf(d)) ? [quest] : [];
    });
    const selectedGrades = {}, pools = {};
    const build = (i) => {
      pools[i] = Object.values(q.events.state.byId).filter((quest) => quest.grade === selectedGrades[i] && !u._stoneQuestSeen[quest.id] && q.isAvailable(quest, c));
    };
    const reset = (i) => {
      for (const quest of Object.values(q.events.state.byId)) if (quest.grade === selectedGrades[i]) delete u._stoneQuestSeen[quest.id];
      build(i);
    };
    for (const i of indices) {
      selectedGrades[i] = ["C", "B", "A"][i - 1];
      if (c.endless && selectedGrades[i] === "A" && this.policy.poolForGrade("S").length && random(2) === 1) selectedGrades[i] = "S";
      pools[i] = [];
      if (this.policy.poolForGrade(selectedGrades[i]).length) {
        build(i);
        if (!pools[i].length && c.endless) reset(i);
      }
    }
    let best, bestCount = -1, bestPenalty = Infinity, ties = 0;
    const chosen = {};
    const visit = (at, count, restrictedCount) => {
      if (at >= indices.length) {
        const penalty = Math.max(0, restrictedCount - 1);
        if (count > bestCount || count === bestCount && penalty < bestPenalty) {
          bestCount = count;
          bestPenalty = penalty;
          ties = 0;
          best = void 0;
        }
        if (count === bestCount && penalty === bestPenalty && random(++ties) === 1) best = { ...chosen };
        return;
      }
      const i = indices[at];
      for (const candidate of pools[i]) {
        const restricted2 = restrictedCount + (q.restricted(candidate) ? 1 : 0);
        if (restricted2 <= 2 && [...retained, ...Object.values(chosen)].every((other) => q.compatible(candidate, other))) {
          chosen[i] = candidate;
          visit(at + 1, count + 1, restricted2);
          delete chosen[i];
        }
      }
      visit(at + 1, count, restrictedCount);
    };
    const select = () => {
      best = void 0;
      bestCount = -1;
      bestPenalty = Infinity;
      ties = 0;
      visit(0, 0, retained.filter(q.restricted).length);
    };
    select();
    if (c.endless && bestCount < indices.length) {
      let changed = false;
      for (const i of indices) if (this.policy.poolForGrade(selectedGrades[i]).length) {
        reset(i);
        changed = true;
      }
      if (changed) select();
    }
    if (c.endless && bestCount < indices.length) {
      let changed = false;
      for (const i of indices) if (!best?.[i] && selectedGrades[i] === "S" && this.policy.poolForGrade("A").length) {
        selectedGrades[i] = "A";
        build(i);
        if (!pools[i].length) reset(i);
        changed = true;
      }
      if (changed) select();
    }
    let assigned = 0;
    for (const i of indices) {
      const quest = best?.[i];
      if (quest) {
        const def = this.policy.pickForGrade(selectedGrades[i], (max) => random(max));
        for (const key of Object.keys(u._stoneQuests)) {
          const old = this.policy.get(key);
          if (old && this.policy.cardGradeOf(old) === this.policy.cardGradeOf(def)) delete u._stoneQuests[key];
        }
        u._stoneQuests[def.key] = quest.id;
        u._ownedStones[i] = 0;
        u._stoneQuestSeen[quest.id] = true;
        q.assign(quest, c);
        assigned++;
      } else u._ownedStones[i] = 1;
    }
    q.bind(u, this.host.battlefield);
    return assigned;
  }
  initializeRun(takePurchase, takeCorePickups, options = {}) {
    const u = this.host.ui;
    this.quests.bind(u, this.host.battlefield);
    if (u._stoneInitialized) return 0;
    u._stoneInitialized = true;
    const indices = [1, 2, 3], bought = takePurchase();
    if (bought !== void 0) indices.splice(bought - 1, 1);
    takeCorePickups();
    return this.assignCards(indices, { ...options, initial: true });
  }
  useCard(index, def = this.cardStone(index)) {
    const u = this.host.ui;
    if (!this.canActivate() || !def) return false;
    u._ownedStones ??= { 1: 0, 2: 0, 3: 0 };
    if (n(u._ownedStones[index]) >= 1) return false;
    if (this.isBoughtCard(index)) {
      if (u._boughtStone?.key === def.key && this.activate(def, index)) {
        delete u._boughtStone;
        this.assignCards([index], { initial: false });
        return true;
      }
      return false;
    }
    const quest = this.getQuest(def.key);
    if (quest?.completed && this.activate(def, index)) {
      u._ownedStones[index] = 1;
      if (quest.completedWave === u._stoneReopenWave) this.assignCards([index], { initial: false });
      return true;
    }
    return false;
  }
  reopenAfterBoss(result) {
    const u = this.host.ui, w = result.waveId, c = this.quests.context();
    if (!result.victory || w <= 0 || w % 10 !== 0 || c.finalWave <= w || u._stoneReopenWave === w) return 0;
    u._stoneReopenWave = w;
    const indices = [1, 2, 3].filter((i) => {
      const d = this.cardStone(i);
      return n(u._ownedStones?.[i]) >= 1 || !!d && this.getQuest(d.key)?.failed;
    });
    return indices.length ? this.assignCards(indices, { wave: w + 1, initial: false }) : 0;
  }
  exportRun() {
    const u = this.host.ui, s = this.host.slot, a = u._stoneActivated, pick = this.pendingPick ?? (this.host.battlefield.classSelect?.stonePick ? this.host.battlefield.classSelect.options?.map((o) => o.mercCandidate) : void 0);
    return clone({ version: 2, seen: u._stoneQuestSeen ?? {}, ...u._stoneReopenWave !== void 0 ? { reopenWave: u._stoneReopenWave } : {}, ...u._stoneRerollUsed ? { rerollUsed: true } : {}, ...u._boughtStone ? { bought: u._boughtStone } : {}, ...a?.active && ["fadein", "active"].includes(a.phase) ? { armed: { key: a.stoneKey, ...a.cardIndex !== void 0 ? { index: a.cardIndex } : {} } } : {}, ...pick?.length ? { pick } : {}, ...this.isSpin(s.result) ? { board: { ...s.stoneSpinWave !== void 0 ? { wave: s.stoneSpinWave } : {} } } : {}, ...u._pickupCores?.length ? { pickups: u._pickupCores } : {} });
  }
  restoreValue(value) {
    if (value === void 0 || value === null || typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0) return { version: 2, seen: {} };
    if (!value || typeof value !== "object" || Array.isArray(value)) return;
    const raw = value;
    if (raw.version !== 2) return;
    const sequence = (v2) => {
      if (Array.isArray(v2)) return v2;
      if (!v2 || typeof v2 !== "object") return;
      const row = v2, keys = Object.keys(row), out = [];
      for (let i = 1; i <= keys.length; i++) {
        if (!Object.hasOwn(row, String(i))) return;
        out.push(row[i]);
      }
      return out;
    };
    const v = { ...raw };
    if (raw.pick !== void 0) {
      const pick = sequence(raw.pick);
      if (!pick) return;
      v.pick = pick;
    }
    if (raw.pickups !== void 0) {
      const pickups = sequence(raw.pickups);
      if (!pickups) return;
      v.pickups = pickups;
    }
    const finiteIndex = (x) => x === void 0 || typeof x === "number" && Number.isInteger(x) && x >= 1 && x <= 3;
    if (!v.seen || typeof v.seen !== "object" || Array.isArray(v.seen) || !Object.values(v.seen).every((x) => typeof x === "boolean") || v.reopenWave !== void 0 && (!Number.isInteger(v.reopenWave) || v.reopenWave < 0) || v.rerollUsed !== void 0 && typeof v.rerollUsed !== "boolean") return;
    if (v.armed && (!this.policy.get(v.armed.key) || !finiteIndex(v.armed.index))) return;
    if (v.bought && (!this.policy.get(v.bought.key) || v.bought.index === void 0 || !finiteIndex(v.bought.index))) return;
    if (v.pick && (v.pick.length !== 3 || !v.pick.every((c) => c && symbols.includes(c.sym) && grades.includes(c.grade) && c.rank === 1))) return;
    if (v.pickups && !v.pickups.every((k) => typeof k === "string")) return;
    if (v.board && (!v.board || typeof v.board !== "object" || v.board.wave !== void 0 && !Number.isFinite(v.board.wave))) return;
    return v;
  }
  canRestore(value) {
    return this.restoreValue(value) !== void 0;
  }
  /** Call after inventory + quests restore, never initializeRun. No rewards,
   * purchase consumption or fresh task RNG is executed for a versioned save. */
  restoreRun(value) {
    const prepared = this.restoreValue(value);
    if (!prepared) throw Error("\u4E0D\u652F\u6301\u7684\u77F3\u5305\u72B6\u6001");
    const legacy = value === void 0 || value === null || typeof value === "object" && Object.keys(value).length === 0, v = clone(prepared), u = this.host.ui;
    u._stoneInitialized = true;
    u._stoneQuestSeen = v.seen;
    u._stoneReopenWave = v.reopenWave;
    u._stoneRerollUsed = v.rerollUsed;
    u._boughtStone = v.bought;
    u._pickupCores = v.pickups;
    delete u._stoneActivated;
    this.pendingPick = v.pick;
    if (v.armed) {
      const pack = this.makePack(v.armed.key);
      u._stoneActivated = { active: true, fadeInDur: 0.5, fadeOutDur: 0.4, phase: "fadein", t: 0, stoneKey: pack.key, probs: pack.probs, pack, cardIndex: v.armed.index };
    }
    if (u._boughtStone && !this.isBoughtCard(u._boughtStone.index)) delete u._boughtStone;
    if (v.board) {
      this.host.slot.result.isStoneSpin = true;
      this.host.slot.stoneSpinWave = v.board.wave;
    }
    const missing = [];
    for (let i = 1; i <= 3; i++) {
      const d = this.cardStone(i);
      if (!d && legacy && n(u._ownedStones?.[i]) < 1) missing.push(i);
      if (d && !this.isBoughtCard(i)) {
        const q = this.getQuest(d.key);
        if (q) {
          u._stoneQuestSeen[q.id] = true;
          if (q.assignedWave === void 0) {
            const current = q.current, completed = q.completed;
            this.quests.assign(q);
            q.current = current;
            q.completed = completed;
          }
        }
      }
    }
    if (missing.length) this.assignCards(missing, { initial: false });
    this.quests.bind(u, this.host.battlefield);
  }
};

// ../宝可梦老虎机/src/game/OriginalStoneQuests.ts
var groups = [["C01", "B01", "A01", "S02"], ["C16", "B11", "A09"], ["C02", "B02", "A02", "B08", "B14", "S05", "S06"], ["C03", "B03", "A03", "A15", "S04"], ["C04"], ["C05", "B04", "A04", "A11", "S03", "S08", "B20"], ["C06", "B05", "A05", "S07"], ["C07", "C17", "B06", "B09", "A06", "A07"], ["C08", "B07", "A07"], ["C09", "C10", "B10", "A10", "C19"], ["C11", "B16", "A14"], ["C13", "B15", "A12"], ["C14", "B21"], ["C15", "A08", "A17", "A18"], ["C18"], ["C12", "B12", "B13", "A13", "S01"], ["B17", "A16", "S08"], ["B18", "A09", "B19"], ["C20"], ["B22"]];
var list = (v) => Array.isArray(v) ? v : typeof v === "object" && v !== null ? Object.values(v) : [v];
var num = (v, fallback = 0) => Number.isFinite(Number(v)) ? Number(v) : fallback;
var cond = (q) => q.conditions ?? {};
var gate = (wave, key) => key === "boss" ? wave % 10 === 0 : key === "judgment" ? wave % 10 === 5 : key === "any" && wave % 5 === 0;
var gateCount = (from, to, key, limit) => {
  let n2 = 0;
  for (let w = from; w <= to && n2 < limit; w++) if (gate(w, key)) n2++;
  return n2;
};
var restricted = (q) => cond(q).zero !== void 0 || cond(q).spins !== void 0;
var OriginalStoneQuests = class {
  constructor(events, factions, context) {
    this.events = events;
    this.factions = factions;
    this.context = context;
  }
  refs = [];
  names = [];
  dead = /* @__PURE__ */ new Set();
  ending;
  bind(ui, bf) {
    this.events.bind(ui, bf);
  }
  get(id) {
    return this.events.state.byId[id];
  }
  restricted = restricted;
  cycleEnd(c) {
    return Math.min(c.endless ? Infinity : c.finalWave - 1, Math.ceil(c.wave / 10) * 10);
  }
  features(c) {
    const f = { units: c.roster.length, rank1: 0, rank2: 0, evenLV: 0, coins: c.coins, essence: c.essence, families: {}, familyCount: 0, maxSame: 0, factions: this.factions.countUniqueTypes(c.roster), tiers: [], ranks: [] };
    for (const u of c.roster) {
      if (["W", "A", "S", "M", "H", "D"].includes(u.sym ?? "")) f.families[u.sym] = (f.families[u.sym] ?? 0) + 1;
      const rank = num(u.rank, 1);
      f.ranks.push(rank);
      if (rank === 1) f.rank1++;
      if (rank >= 2) f.rank2++;
      if (Math.max(1, Math.floor(num(u.absorbLV, 1))) % 2 === 0) f.evenLV++;
    }
    for (const [id, count] of Object.entries(f.factions)) {
      let tier = 0;
      this.factions.getSynergyDefinition(id)?.thresholds.forEach((v, i) => {
        if (count >= v) tier = i + 1;
      });
      f.tiers.push(tier);
    }
    f.tiers.sort((a, b) => b - a);
    f.familyCount = Object.keys(f.families).length;
    f.maxSame = Math.max(0, ...Object.values(f.families));
    return f;
  }
  qualifies(event, u) {
    if (event === "rank2" || event === "rank3") return num(u.rank, 1) >= (event === "rank2" ? 2 : 3);
    const imprints = Object.values(u.imprints ?? {}).filter(Boolean);
    if (event === "imprints2") return imprints.length >= 2;
    if (typeof event === "string" && /^imprint[2-5]$/.test(event)) return Math.max(0, ...imprints.map((i) => num(i.level, 1))) >= Number(event.slice(7));
    return false;
  }
  rosterEvent(event) {
    return typeof event === "string" && ["rank2", "rank3", "imprints2", "imprint2", "imprint3", "imprint4", "imprint5"].includes(event);
  }
  matches(q, f, e, counts) {
    if (!f || f.units < 1) return false;
    for (const [key, value] of Object.entries(cond(q))) {
      const n2 = num(value);
      switch (key) {
        case "zero":
          if (list(value).some((v) => (counts[String(v === "nudge" && q.machine === "blast" ? "blast" : v)] ?? 0) > 0)) return false;
          break;
        case "spins":
          if ((counts.spin ?? 0) > n2) return false;
          break;
        case "gold":
          if (f.coins < n2) return false;
          break;
        case "essence":
          if (f.essence < n2) return false;
          break;
        case "units_min":
          if (f.units < n2) return false;
          break;
        case "units_max":
          if (f.units > n2) return false;
          break;
        case "rank1":
          if (f.rank1 < n2) return false;
          break;
        case "rank2":
          if (f.rank2 < n2) return false;
          break;
        case "odd":
          if (f.evenLV > 0) return false;
          break;
        case "relay":
          if (!e.top) return false;
          break;
        case "recruits":
          if (e.recruits < n2) return false;
          break;
        case "deaths":
          if (e.deaths > n2) return false;
          break;
        case "hp":
          if (e.hp + 1e-9 < n2) return false;
          break;
        case "same":
          if (f.maxSame < n2) return false;
          break;
        case "families":
          if (f.familyCount < n2) return false;
          break;
        case "one_family":
          if (f.familyCount !== 1 || f.maxSame !== f.units) return false;
          break;
        case "synergy":
          if (list(value).some((v, i) => (f.tiers[i] ?? 0) < num(v))) return false;
          break;
      }
    }
    return true;
  }
  makeupGap(q, f) {
    let gap = 0;
    for (const [key, value] of Object.entries(cond(q))) {
      const n2 = num(value);
      let g = 0;
      switch (key) {
        case "same":
          g = n2 - f.maxSame;
          break;
        case "families":
          g = n2 - f.familyCount;
          break;
        case "units_min":
          g = n2 - f.units;
          break;
        case "rank2":
          g = n2 - f.rank2;
          break;
        case "rank1":
          g = n2 - f.rank1;
          break;
        case "odd":
          g = f.evenLV;
          break;
        case "synergy": {
          const needs = Object.entries(f.factions).flatMap(([id, count]) => {
            const t = this.factions.getSynergyDefinition(id)?.thresholds[0];
            return t === void 0 ? [] : [Math.max(0, t - count)];
          }).sort((a, b) => a - b);
          g = list(value).reduce((sum, _, i) => sum + (needs[i] ?? 2), 0);
          break;
        }
      }
      gap = Math.max(gap, g);
    }
    return gap;
  }
  usesNudge(q) {
    return q.event === "assist" || list(cond(q).zero).includes("nudge");
  }
  isAvailable(q, c = this.context()) {
    const conditions = cond(q), last = c.endless ? Infinity : c.finalWave - 1;
    if (q.grade === "S" && !c.endless || conditions.synergy && !this.factions.policy.enabled) return false;
    if (this.usesNudge(q) && !["nudge", "blast"].includes(c.machine)) return false;
    if (q.minWave !== void 0 && c.wave < num(q.minWave) || q.maxWave !== void 0 && c.wave > num(q.maxWave) || c.wave > last) return false;
    if (q.within !== void 0 && last < c.wave + num(q.within) - 1) return false;
    const room = this.cycleEnd(c) - c.wave + 1;
    if (q.kind === "streak" && room < q.n + 2 || q.kind === "wave" && q.within === void 0 && room < 4) return false;
    if (q.kind === "gate" && gateCount(c.wave, last, q.gate, q.n) < q.n) return false;
    if (q.n === 1 && typeof q.event === "string" && q.event.includes("imprint") && c.roster.some((u) => this.qualifies(q.event, u))) return false;
    if (q.fresh && c.roster.some((u) => this.qualifies("rank2", u))) return false;
    if (c.roster.length) {
      const f = this.features(c);
      if (q.makeup && this.matches(q, f, { deaths: 0, hp: 1, recruits: 0, survivors: 0 }, {})) return false;
      if (c.wave >= 11 && this.makeupGap(q, f) > 1) return false;
      if (q.kind === "count" && this.rosterEvent(q.event) && c.roster.filter((u) => !this.qualifies(q.event, u)).length + Math.max(0, c.unitCap - c.ownedUnitCount) < q.n) return false;
    }
    return true;
  }
  compatible(a, b) {
    if (groups.some((g) => g.includes(a.id) && g.includes(b.id))) return false;
    const x = cond(a), y = cond(b), overlap = a.gate === b.gate || a.gate === "any" || b.gate === "any";
    if (a.kind === "gate" && b.kind === "gate" && overlap || a.kind === "gate" && b.kind === "streak" || a.kind === "streak" && b.kind === "gate") {
      const minimum = (c) => Math.max(num(c.units_min, 1), ...["families", "same", "recruits", "rank2", "rank1"].map((k) => num(c[k])));
      if (num(x.units_max, Infinity) < minimum(y) || num(y.units_max, Infinity) < minimum(x) || x.one_family && num(y.families) > 1 || y.one_family && num(x.families) > 1) return false;
    }
    return true;
  }
  assign(q, c = this.context()) {
    q.current = 0;
    q.completed = false;
    q.failed = false;
    q.history = [];
    delete q.completedWave;
    delete q.familiesSeen;
    delete q.seen;
    q.assignedWave = c.wave;
    q.machine = c.machine;
    q.deadline = q.within !== void 0 ? c.wave + num(q.within) - 1 : ["streak", "wave"].includes(q.kind) ? this.cycleEnd(c) : void 0;
    if (this.rosterEvent(q.event)) {
      const seen = /* @__PURE__ */ new WeakSet();
      for (const u of c.roster) if (this.qualifies(q.event, u)) seen.add(u);
      q.seen = seen;
    }
  }
  beginBattle(bf, c = this.context()) {
    this.events.refreshRoster();
    const state = this.events.state;
    state.start = this.features(c);
    state.wave = bf.wave?.id ?? 0;
    this.refs = c.roster.map((u) => u.allyRef);
    this.names = c.roster.map((u, i) => String(u.subclassName ?? u.subclass ?? u.name ?? u.sym ?? i + 1));
    this.dead.clear();
    this.ending = void 0;
  }
  onDeath(bf, ally) {
    if (bf && this.events.state.start && this.refs.includes(ally)) this.dead.add(ally);
  }
  captureEnd() {
    const start = this.events.state.start;
    if (!start) return;
    const e = { hp: 1, recruits: 0, survivors: 0, deaths: this.dead.size };
    let hp = 0, maxhp = 0, damage = 0;
    for (let i = 0; i < start.units; i++) {
      const ref = this.refs[i], alive = ref?.alive === true && !ref.dying && (ref.hp ?? 0) > 0, max = Math.max(1, num(ref?.maxhp, 1));
      hp += alive ? Math.max(0, Math.min(max, ref?.hp ?? 0)) : 0;
      maxhp += max;
      if (alive) {
        e.survivors++;
        if (start.ranks[i] === 1) e.recruits++;
      }
      const d = num(ref?._battleDamageDealt);
      if (d > damage) {
        damage = d;
        e.top = this.names[i];
      }
    }
    if (maxhp > 0) e.hp = hp / maxhp;
    this.ending = e;
  }
  setProgress(q, value, wave) {
    const current = Math.max(0, Math.min(q.target, value)), done = current >= q.target;
    if (done && !q.completed) {
      if (!this.events.hooks.onQuestDone) throw Error("\u77F3\u5305\u4EFB\u52A1\u5B8C\u6210\u9700\u8981\u771F\u5B9E achievements.onQuestDone");
      q.completedWave = wave;
      this.events.hooks.onQuestDone(q.id);
    }
    q.current = current;
    q.completed = done;
  }
  onWaveEnd(ui, result) {
    const state = this.events.state, w = result.waveId;
    if (!state.start || state.wave !== w || state.lastFinished === w) return;
    if (!this.ending) this.captureEnd();
    this.events.refreshRoster();
    const c = this.context(), last = c.endless ? Infinity : c.finalWave - 1, start = state.start, e = this.ending, success = result.victory && c.finalWave > w;
    for (const id of Object.values(ui._stoneQuests ?? {})) {
      const q = this.get(id);
      if (!q || q.completed || q.failed || q.assignedWave === void 0 || q.assignedWave > w) continue;
      if (q.kind === "streak") {
        let history = Array.isArray(q.history) ? q.history : [];
        if (success && this.matches(q, start, e, state.counts)) {
          const top = cond(q).relay ? e.top : void 0;
          if (top) {
            for (let i = history.length - 1; i >= 0; i--) if (history[i].top === top) {
              history.splice(0, i + 1);
              break;
            }
          }
          history.push({ wave: w, spins: state.counts.spin ?? 0, top });
          while (history.length > q.n) history.shift();
        } else history = [];
        q.history = history;
        this.setProgress(q, history.length, w);
        if (!q.completed && Math.min(last, q.deadline ?? last) - w < q.n - q.current) q.failed = true;
      } else if (q.kind === "gate") {
        if (gate(w, q.gate)) {
          if (success && this.matches(q, start, e, state.counts)) this.setProgress(q, q.current + 1, w);
          else q.failed = true;
        }
        if (!q.completed && !q.failed && gateCount(w + 1, last, q.gate, q.n - q.current) < q.n - q.current) q.failed = true;
      } else {
        if (q.event === "lastone" && success && e.survivors === 1) this.setProgress(q, q.current + 1, w);
        if (q.kind === "wave") q.current = 0;
        if (!q.completed && (q.deadline !== void 0 && q.deadline <= w || last <= w)) q.failed = true;
      }
    }
    state.lastFinished = w;
    state.counts = {};
    delete state.start;
    this.refs = [];
    this.dead.clear();
    this.ending = void 0;
  }
};

// ../宝可梦老虎机/src/game/OriginalRunEvents.ts
var originalEventQuestDefinitions = [{ "id": "A01", "name": "\uD3ED\uD48D \uC218\uD655", "kind": "count", "event": "win", "n": 11, "target": 11, "difficulty": "\uC0C1", "grade": "A", "conditions": {}, "within": 8 }, { "id": "A02", "name": "\uC644\uC131\uD615", "kind": "count", "event": "rank3", "n": 1, "target": 1, "difficulty": "\uC0C1", "grade": "A", "conditions": {}, "within": 10 }, { "id": "A03", "name": "\uAC01\uC778\uC758 \uB2EC\uC778", "kind": "count", "event": "imprint4", "n": 1, "target": 1, "difficulty": "\uC0C1", "grade": "A", "conditions": {}, "within": 7 }, { "id": "A04", "name": "\uD760 \uC5C6\uB294 \uB2E4\uC12F", "kind": "streak", "n": 5, "target": 5, "difficulty": "\uC0C1", "grade": "A", "conditions": { "deaths": 0 }, "minWave": 11, "maxWave": 120 }, { "id": "A05", "name": "\uC555\uB3C4\uC801 \uC14B", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uC0C1", "grade": "A", "conditions": { "hp": 0.8 }, "maxWave": 120 }, { "id": "A06", "name": "\uB124 \uCE78\uC758 \uCC28\uC774", "kind": "count", "event": "assist", "n": 4, "target": 4, "difficulty": "\uC0C1", "grade": "A", "conditions": {}, "within": 9 }, { "id": "A07", "name": "\uACE0\uB9BD\uB41C \uC6D0\uC815", "kind": "streak", "n": 5, "target": 5, "difficulty": "\uC0C1", "grade": "A", "conditions": { "zero": { "1": "nudge", "2": "shop" } } }, { "id": "A08", "name": "\uB2E4\uC12F \uACC4\uC5F4\uC758 \uBCF4\uC2A4", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC0C1", "grade": "A", "conditions": { "families": 5 }, "gate": "boss", "makeup": true }, { "id": "A09", "name": "\uD55C \uBC88\uC5D0 \uB124 \uC904", "kind": "wave", "event": "line", "n": 4, "target": 4, "difficulty": "\uC0C1", "grade": "A", "conditions": {} }, { "id": "A10", "name": "\uC7A0\uAE34 \uAE08\uACE0", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uC0C1", "grade": "A", "conditions": { "gold": 2e3 }, "minWave": 2 }, { "id": "A11", "name": "\uB048\uC9C8\uAE34 \uC5EC\uC12F", "kind": "streak", "n": 6, "target": 6, "difficulty": "\uC0C1", "grade": "A", "conditions": { "deaths": 1 }, "maxWave": 120 }, { "id": "A12", "name": "\uC555\uB3C4\uC801 \uACF5\uB7B5", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC0C1", "grade": "A", "conditions": { "hp": 0.5 }, "gate": "boss" }, { "id": "A13", "name": "\uBB34\uC190\uC2E4 \uBCF4\uC2A4", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC0C1", "grade": "A", "conditions": { "deaths": 0 }, "gate": "boss" }, { "id": "A14", "name": "\uAC19\uC740 \uAE43\uBC1C\uC758 \uBCF4\uC2A4", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC0C1", "grade": "A", "conditions": { "same": 5 }, "gate": "boss", "makeup": true }, { "id": "A15", "name": "\uAE4A\uC5B4\uC9C4 \uAC01\uC778 \uB458", "kind": "count", "event": "imprint3", "n": 2, "target": 2, "difficulty": "\uC0C1", "grade": "A", "conditions": {}, "within": 8 }, { "id": "A16", "name": "\uC774\uC911 \uACB0\uC18D", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uC0C1", "grade": "A", "conditions": { "synergy": { "1": 1, "2": 1 } }, "makeup": true }, { "id": "A17", "name": "\uC5EC\uC12F \uAC1C\uC758 \uC6B4\uBA85", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC0C1", "grade": "A", "conditions": { "families": 6 }, "gate": "boss", "makeup": true }, { "id": "A18", "name": "\uC5EC\uC12F \uACC4\uC5F4\uC758 \uCD95\uBCF5", "kind": "count", "event": "summonfamily", "n": 6, "target": 6, "difficulty": "\uC0C1", "grade": "A", "conditions": {}, "within": 10 }, { "id": "B01", "name": "\uC3DF\uC544\uC9C0\uB294 \uC218\uD655", "kind": "count", "event": "win", "n": 9, "target": 9, "difficulty": "\uC911", "grade": "B", "conditions": {}, "within": 8 }, { "id": "B02", "name": "\uB450 \uBA85\uC758 2\uC131", "kind": "count", "event": "rank2", "n": 2, "target": 2, "difficulty": "\uC911", "grade": "B", "conditions": {}, "within": 8 }, { "id": "B03", "name": "\uAE4A\uC5B4\uC9C4 \uAC01\uC778", "kind": "count", "event": "imprint3", "n": 1, "target": 1, "difficulty": "\uC911", "grade": "B", "conditions": {}, "within": 5 }, { "id": "B04", "name": "\uD760 \uC5C6\uB294 \uC14B", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uC911", "grade": "B", "conditions": { "deaths": 0 }, "maxWave": 150 }, { "id": "B05", "name": "\uAC74\uAC15\uD55C \uB137", "kind": "streak", "n": 4, "target": 4, "difficulty": "\uC911", "grade": "B", "conditions": { "hp": 0.7 }, "maxWave": 120 }, { "id": "B06", "name": "\uBD09\uC778\uB41C \uB11B\uC9C0", "kind": "streak", "n": 5, "target": 5, "difficulty": "\uC911", "grade": "B", "conditions": { "zero": "nudge" } }, { "id": "B07", "name": "\uC790\uAE09\uC790\uC871", "kind": "streak", "n": 6, "target": 6, "difficulty": "\uC911", "grade": "B", "conditions": { "zero": "shop" } }, { "id": "B08", "name": "\uC138 \uBCA0\uD14C\uB791", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uC911", "grade": "B", "conditions": { "rank2": 3 }, "makeup": true }, { "id": "B09", "name": "\uC138 \uCE78\uC758 \uCC28\uC774", "kind": "count", "event": "assist", "n": 3, "target": 3, "difficulty": "\uC911", "grade": "B", "conditions": {}, "within": 8 }, { "id": "B10", "name": "\uC804\uC7C1 \uC790\uAE08", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uC911", "grade": "B", "conditions": { "gold": 1200 }, "minWave": 2 }, { "id": "B11", "name": "\uD55C \uBC88\uC5D0 \uC14B", "kind": "wave", "event": "win", "n": 3, "target": 3, "difficulty": "\uC911", "grade": "B", "conditions": {} }, { "id": "B12", "name": "\uBB34\uC190\uC2E4 \uACF5\uB7B5", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC911", "grade": "B", "conditions": { "deaths": 0 }, "maxWave": 120, "gate": "judgment" }, { "id": "B13", "name": "\uBCF4\uC2A4 \uACF5\uB7B5", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC911", "grade": "B", "conditions": { "deaths": 1 }, "gate": "boss" }, { "id": "B14", "name": "2\uC131\uC758 \uC800\uB825", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC911", "grade": "B", "conditions": { "rank2": 2 }, "gate": "boss", "makeup": true }, { "id": "B15", "name": "\uAC70\uB72C\uD55C \uC2EC\uD310", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC911", "grade": "B", "conditions": { "hp": 0.7 }, "maxWave": 120, "gate": "judgment" }, { "id": "B16", "name": "\uAC19\uC740 \uAE43\uBC1C\uC758 \uC2EC\uD310", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC911", "grade": "B", "conditions": { "same": 4 }, "minWave": 6, "gate": "judgment", "makeup": true }, { "id": "B17", "name": "\uACB0\uC18D", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uC911", "grade": "B", "conditions": { "synergy": { "1": 1 } }, "makeup": true }, { "id": "B18", "name": "\uB450 \uC904\uC758 \uD589\uC6B4", "kind": "spin", "event": "win", "n": 2, "target": 1, "difficulty": "\uC911", "grade": "B", "conditions": {}, "within": 7 }, { "id": "B19", "name": "\uC6B4\uBA85\uC758 \uC120\uD0DD", "kind": "spin", "event": "families", "n": 2, "target": 1, "difficulty": "\uC911", "grade": "B", "conditions": {}, "within": 8 }, { "id": "B20", "name": "\uAD6C\uC0AC\uC77C\uC0DD", "kind": "count", "event": "lastone", "n": 1, "target": 1, "difficulty": "\uC911", "grade": "B", "conditions": {}, "within": 10 }, { "id": "B21", "name": "\uC2E0\uBCD1 \uD6C8\uB828\uC18C", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uC911", "grade": "B", "conditions": { "rank1": 3 }, "minWave": 6, "gate": "judgment", "makeup": true }, { "id": "B22", "name": "\uB9B4\uB808\uC774 \uACBD\uC8FC", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uC911", "grade": "B", "conditions": { "relay": true } }, { "id": "C01", "name": "\uC218\uD655", "kind": "count", "event": "win", "n": 6, "target": 6, "difficulty": "\uD558", "grade": "C", "conditions": {}, "within": 6 }, { "id": "C02", "name": "\uCCAB \uC804\uC9C1", "kind": "count", "event": "rank2", "n": 1, "target": 1, "difficulty": "\uD558", "grade": "C", "conditions": {}, "within": 4 }, { "id": "C03", "name": "\uC219\uB828\uC790", "kind": "count", "event": "imprints2", "n": 1, "target": 1, "difficulty": "\uD558", "grade": "C", "conditions": {}, "within": 5 }, { "id": "C04", "name": "\uC9D1\uC911 \uD761\uC218", "kind": "count", "event": "absorb", "n": 5, "target": 5, "difficulty": "\uD558", "grade": "C", "conditions": {}, "within": 6 }, { "id": "C05", "name": "\uAD73\uAC74\uD55C \uC14B", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uD558", "grade": "C", "conditions": { "deaths": 1 }, "maxWave": 150 }, { "id": "C06", "name": "\uAC74\uAC15\uD55C \uC14B", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uD558", "grade": "C", "conditions": { "hp": 0.7 }, "maxWave": 150 }, { "id": "C07", "name": "\uC190\uB300\uC9C0 \uC54A\uB294 \uC2B9\uBD80", "kind": "streak", "n": 4, "target": 4, "difficulty": "\uD558", "grade": "C", "conditions": { "zero": "nudge" } }, { "id": "C08", "name": "\uC0C1\uC810 \uC5C6\uB294 \uC6D0\uC815", "kind": "streak", "n": 4, "target": 4, "difficulty": "\uD558", "grade": "C", "conditions": { "zero": "shop" } }, { "id": "C09", "name": "\uC62C\uC778", "kind": "wave", "event": "spin", "n": 5, "target": 5, "difficulty": "\uD558", "grade": "C", "conditions": {} }, { "id": "C10", "name": "\uBE44\uCD95 \uC790\uAE08", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uD558", "grade": "C", "conditions": { "gold": 500 }, "minWave": 2 }, { "id": "C11", "name": "\uAC19\uC740 \uAE43\uBC1C", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uD558", "grade": "C", "conditions": { "same": 3 }, "makeup": true }, { "id": "C12", "name": "\uAC00\uBCBC\uC6B4 \uC2EC\uD310", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uD558", "grade": "C", "conditions": { "deaths": 1 }, "maxWave": 150, "gate": "judgment" }, { "id": "C13", "name": "\uAC74\uAC15\uD55C \uC2EC\uD310", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uD558", "grade": "C", "conditions": { "hp": 0.5 }, "maxWave": 150, "gate": "judgment" }, { "id": "C14", "name": "\uC2E0\uBCD1 \uB458", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uD558", "grade": "C", "conditions": { "recruits": 2 }, "maxWave": 5, "gate": "judgment" }, { "id": "C15", "name": "\uB124 \uACC4\uC5F4\uC758 \uC2EC\uD310", "kind": "gate", "n": 1, "target": 1, "difficulty": "\uD558", "grade": "C", "conditions": { "families": 4 }, "minWave": 6, "gate": "judgment", "makeup": true }, { "id": "C16", "name": "\uD55C \uBC88\uC5D0 \uB458", "kind": "wave", "event": "win", "n": 2, "target": 2, "difficulty": "\uD558", "grade": "C", "conditions": {}, "within": 4 }, { "id": "C17", "name": "\uB450 \uCE78\uC758 \uCC28\uC774", "kind": "count", "event": "assist", "n": 2, "target": 2, "difficulty": "\uD558", "grade": "C", "conditions": {}, "within": 7 }, { "id": "C18", "name": "\uB2E4\uC12F\uC758 \uB300\uC5F4", "kind": "streak", "n": 4, "target": 4, "difficulty": "\uD558", "grade": "C", "conditions": { "units_min": 5 }, "makeup": true }, { "id": "C19", "name": "\uB3C4\uBC15\uC0AC\uC758 \uBCF8\uB2A5", "kind": "count", "event": "poorwin", "n": 1, "target": 1, "difficulty": "\uD558", "grade": "C", "conditions": {}, "within": 3 }, { "id": "C20", "name": "\uD640\uC218\uC758 \uBC95\uCE59", "kind": "streak", "n": 3, "target": 3, "difficulty": "\uD558", "grade": "C", "conditions": { "odd": true }, "makeup": true }, { "id": "S01", "name": "\uC5F0\uC18D \uACF5\uB7B5", "kind": "gate", "n": 2, "target": 2, "difficulty": "S", "grade": "S", "conditions": { "deaths": 0 }, "maxWave": 120, "gate": "judgment" }, { "id": "S02", "name": "\uB05D\uC5C6\uB294 \uC218\uD655", "kind": "count", "event": "win", "n": 16, "target": 16, "difficulty": "S", "grade": "S", "conditions": {}, "within": 10 }, { "id": "S03", "name": "\uB048\uC9C8\uAE34 \uC77C\uACF1", "kind": "streak", "n": 7, "target": 7, "difficulty": "S", "grade": "S", "conditions": { "deaths": 1 }, "minWave": 11, "maxWave": 120 }, { "id": "S04", "name": "\uAC01\uC778\uC758 \uC815\uC810", "kind": "count", "event": "imprint5", "n": 1, "target": 1, "difficulty": "S", "grade": "S", "conditions": {}, "within": 9 }, { "id": "S05", "name": "\uC138 \uBA85\uC758 2\uC131", "kind": "count", "event": "rank2", "n": 3, "target": 3, "difficulty": "S", "grade": "S", "conditions": {}, "within": 10 }, { "id": "S06", "name": "\uB450 \uBA85\uC758 \uC644\uC131\uD615", "kind": "count", "event": "rank3", "n": 2, "target": 2, "difficulty": "S", "grade": "S", "conditions": {}, "within": 14, "minWave": 11 }, { "id": "S07", "name": "\uCCA0\uBCBD\uC758 \uB2E4\uC12F", "kind": "streak", "n": 5, "target": 5, "difficulty": "S", "grade": "S", "conditions": { "hp": 0.7 }, "minWave": 11, "maxWave": 120 }, { "id": "S08", "name": "\uACB0\uC18D\uB41C \uAD70\uB2E8", "kind": "streak", "n": 5, "target": 5, "difficulty": "S", "grade": "S", "conditions": { "synergy": { "1": 1, "2": 1 }, "deaths": 1 }, "minWave": 11, "maxWave": 120 }];
var originalLegacyQuestDefinitions = [{ "id": "spin_35_total", "objectiveType": "total_spin_count", "target": 35 }, { "id": "normal_units_only_5_waves", "objectiveType": "normal_units_only_waves", "target": 5 }, { "id": "no_absorb_5_waves", "objectiveType": "no_absorb_waves", "target": 5 }, { "id": "no_nudge_5_waves", "objectiveType": "no_nudge_waves", "target": 5 }, { "id": "advanced_promotion", "objectiveType": "advanced_promotion", "target": 1 }, { "id": "no_shop_5_waves", "objectiveType": "no_shop_waves", "target": 5 }, { "id": "no_item_5_waves", "objectiveType": "no_item_waves", "target": 5 }, { "id": "ranged_units_only", "objectiveType": "ranged_units_only", "target": 1 }, { "id": "win_with_5_or_fewer_units", "objectiveType": "win_with_5_or_fewer_units", "target": 1 }, { "id": "clutch_win", "objectiveType": "clutch_win", "target": 1 }, { "id": "reach_wave_10_no_3_star", "objectiveType": "reach_wave_10_no_3_star", "target": 10 }, { "id": "spin_60_total", "objectiveType": "total_spin_count", "target": 60 }, { "id": "win_with_1_hp", "objectiveType": "win_with_1_hp", "target": 1 }, { "id": "normal_units_only_judgement", "objectiveType": "normal_units_only_judgement", "target": 1 }, { "id": "win_with_one_4_star", "objectiveType": "win_with_one_4_star", "target": 1 }, { "id": "win_with_3_or_fewer_units", "objectiveType": "win_with_3_or_fewer_units", "target": 1 }, { "id": "spin_6_in_one_round", "objectiveType": "round_spin_count", "target": 6 }, { "id": "spin_20_total", "objectiveType": "total_spin_count", "target": 20 }, { "id": "essence_15_total", "objectiveType": "essence_count", "target": 15 }, { "id": "same_unit_4", "objectiveType": "same_unit_count", "target": 4 }, { "id": "unique_unit_4", "objectiveType": "unique_unit_count", "target": 4 }, { "id": "absorb_5", "objectiveType": "total_absorb_count", "target": 5 }, { "id": "3_units_absorbed_once", "objectiveType": "units_with_absorb_count", "target": 3 }, { "id": "unit_with_3_imprints", "objectiveType": "max_imprint_count", "target": 1 }, { "id": "rank_up_to_2", "objectiveType": "max_rank_count", "target": 1 }, { "id": "wave_death_limit_1", "objectiveType": "wave_deaths_le_1", "target": 1 }, { "id": "win_with_last_unit", "objectiveType": "win_with_one_survivor", "target": 1 }, { "id": "absorb_3_unique_symbols", "objectiveType": "absorber_unique_symbols_3", "target": 1 }];
var fresh = () => ({ counts: {}, byId: Object.fromEntries(originalEventQuestDefinitions.map((d) => [d.id, { ...structuredClone(d), current: 0, completed: false, failed: false, history: [] }])), legacy: Object.fromEntries(originalLegacyQuestDefinitions.map((d) => [d.id, { current: 0, completed: false }])) });
var numeric = (v, fallback = 0) => {
  if (v === void 0 || v === null || v === "" || typeof v === "boolean" || typeof v === "object") return fallback;
  const n2 = Number(v);
  return Number.isNaN(n2) ? fallback : n2;
};
var finiteFloor = (v) => {
  const n2 = numeric(v);
  return Number.isFinite(n2) ? Math.floor(n2) : 0;
};
var safeText = (v) => v === void 0 || v === null ? "" : String(v).replace(/[|\r\n]/g, "_");
var luaTruthy = (v) => v !== void 0 && v !== null && v !== false;
var sig6 = (n2) => {
  if (n2 === 0) return "0";
  const exponent = Math.floor(Math.log10(Math.abs(n2)));
  if (exponent < -4 || exponent >= 6) {
    const [m, e] = n2.toExponential(5).split("e");
    return m.replace(/\.?0+$/, "") + "e" + (Number(e) >= 0 ? "+" : "-") + String(Math.abs(Number(e))).padStart(2, "0");
  }
  return n2.toFixed(Math.max(0, 5 - exponent)).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
};
var OriginalRunEvents = class {
  constructor(hooks, state) {
    this.hooks = hooks;
    this.state = state ?? fresh();
  }
  state;
  ui;
  bf;
  reportTimes = /* @__PURE__ */ new WeakMap();
  /** Bound adapters can be installed directly in RunRuntime without losing this. */
  quest = {
    onAcquire: (bf, count = 1) => this.onAcquire(bf, count),
    onSpinUsed: (count = 1, automatic = false) => this.onSpinUsed(count, automatic),
    onSlotWin: (result) => this.onSlotWin(result),
    onClutchWin: () => this.onClutchWin(),
    onRoundStart: () => this.onRoundStart(),
    onAbsorb: () => this.onAbsorb(),
    onEssenceChange: (value) => this.onEssenceChange(value),
    onAdvancedPromotion: () => this.onAdvancedPromotion(),
    onUnitsChange: (value) => this.onUnitsChange(value),
    onUniqueUnitsChange: (value) => this.onUniqueUnitsChange(value),
    onRosterAbsorbChange: (value) => this.onRosterAbsorbChange(value),
    onMaxImprintsChange: (value) => this.onMaxImprintsChange(value),
    onMaxRankChange: (value) => this.onMaxRankChange(value),
    onMaxAbsorbedUniqueSymbolsChange: (value) => this.onMaxAbsorbedUniqueSymbolsChange(value),
    onRosterCompositionChange: (hasMelee, hasRanged) => this.onRosterCompositionChange(hasMelee, hasRanged),
    refreshRoster: () => this.refreshRoster()
  };
  runReport = {
    note: (event, ...values) => this.note(event, ...values),
    noteOn: (bf, event, ...values) => this.noteOn(bf, event, ...values),
    noteSpawn: (bf, symbol, meta, options) => this.noteSpawn(bf, symbol, meta, options),
    mark: () => this.mark(),
    noteAbsorb: (bf, victim, absorber, newRank, mark) => this.noteAbsorb(bf, victim, absorber, newRank, mark)
  };
  bind(ui, bf) {
    this.ui = ui;
    this.bf = bf;
  }
  read() {
    return this.state;
  }
  /** Read-only guard for OriginalAbsorbHost.checkCapabilities. Scalar legacy
   * hooks need no external completion callback; active new quests can need one. */
  absorbCapabilities() {
    if (!this.hooks.wallet) return { ok: false, reason: "run-report-wallet-unavailable" };
    if (this.reportOf()?.ledger === 1 && !this.hooks.ledgerNote) return { ok: false, reason: "run-report-ledger-unavailable" };
    if (!this.hooks.onQuestDone && this.active().some((q) => ["absorb", "rank2", "rank3", "imprints2", "imprint2", "imprint3", "imprint4", "imprint5"].includes(q.event ?? ""))) return { ok: false, reason: "quest-completion-achievement-unavailable" };
    return { ok: true };
  }
  currentWave() {
    return luaTruthy(this.state.start) && luaTruthy(this.state.wave) ? this.state.wave : (this.bf?.wave?.id ?? 0) + 1;
  }
  active() {
    if (!this.ui?._stoneInitialized) return [];
    const wave = this.currentWave(), rawContext = this.hooks.questContext?.(), context = rawContext?.battlefield === this.bf ? rawContext : void 0, finalWave = context?.endless ? Infinity : (context?.finalWave ?? (this.bf?.difficulty ?? 1) * 10) - 1;
    return Object.values(this.ui._stoneQuests ?? {}).flatMap((id) => {
      const q = this.state.byId[id];
      if (!q) throw new Error(`Unported or unknown original quest ID: ${id}`);
      return q.assignedWave !== void 0 && q.assignedWave <= wave && wave <= finalWave && !q.completed && !q.failed && (q.deadline === void 0 || wave <= q.deadline) ? [q] : [];
    });
  }
  setProgress(q, value) {
    const current = Math.max(0, Math.min(q.target, value)), completed = current >= q.target;
    if (completed && !q.completed && !this.hooks.onQuestDone) throw new Error(`Missing original achievements.onQuestDone for ${q.id}`);
    q.current = current;
    if (completed && !q.completed) {
      q.completedWave = this.currentWave();
      this.hooks.onQuestDone(q.id);
    }
    q.completed = completed;
  }
  action(event, count = 1) {
    if (this.ui?._stoneInitialized) this.state.counts[event] = (this.state.counts[event] ?? 0) + count;
  }
  progress(event, count = 1, spinValue = 0) {
    for (const q of this.active()) if (q.event === event) {
      if (q.kind === "count") this.setProgress(q, q.current + count);
      else if (q.kind === "wave") this.setProgress(q, this.state.counts[event] ?? 0);
      else if (q.kind === "spin" && q.n <= spinValue) this.setProgress(q, 1);
    }
  }
  onAcquire(bf, count = 1) {
    if (this.bf === bf) this.action("acquire", count);
  }
  /** Legacy set/addProgress stick after completion, even if a later composition
   * or essence event goes down. Native setProgress has no lower-zero clamp. */
  legacyProgress(objective, value, add = false) {
    for (const d of originalLegacyQuestDefinitions) if (d.objectiveType === objective) {
      const q = this.state.legacy[d.id];
      if (!q.completed) {
        q.current = Math.min(d.target, (add ? q.current : 0) + value);
        q.completed = q.current >= d.target;
      }
    }
  }
  onAbsorb() {
    this.legacyProgress("total_absorb_count", 1, true);
    this.legacyProgress("no_absorb_waves", 0);
    this.action("absorb");
    this.progress("absorb", 1);
  }
  onEssenceChange(value) {
    this.legacyProgress("essence_count", value);
  }
  onAdvancedPromotion() {
    this.legacyProgress("advanced_promotion", 1, true);
  }
  onUnitsChange(value) {
    this.legacyProgress("same_unit_count", value);
  }
  onUniqueUnitsChange(value) {
    this.legacyProgress("unique_unit_count", value);
  }
  onRosterAbsorbChange(value) {
    this.legacyProgress("units_with_absorb_count", value);
  }
  onMaxImprintsChange(value) {
    this.legacyProgress("max_imprint_count", value >= 3 ? 1 : 0);
  }
  onMaxAbsorbedUniqueSymbolsChange(value) {
    this.legacyProgress("absorber_unique_symbols_3", value >= 3 ? 1 : 0);
  }
  onRosterCompositionChange(hasMelee, hasRanged) {
    this.legacyProgress("ranged_units_only", hasMelee || !hasRanged ? 0 : 1);
  }
  onMaxRankChange(value) {
    this.legacyProgress("max_rank_count", value >= 2 ? 1 : 0);
    this.refreshRoster();
  }
  /** Original quest.refreshRoster: first observation establishes a baseline,
   * later qualifying object identities count once, only during active deadlines.
   * seen is deliberately excluded from exportQuestState, like original weak sets. */
  refreshRoster() {
    if (!this.ui?._stoneInitialized || !this.bf) return;
    const active = new Set(this.active()), units = this.bf.rosterUnits ?? [];
    const qualifies = (event, u) => {
      if (event === "rank2" || event === "rank3") return numeric(u.rank, 1) >= (event === "rank2" ? 2 : 3);
      const imprints = Object.values(u.imprints ?? {}).filter(luaTruthy);
      if (event === "imprints2") return imprints.length >= 2;
      const level = imprints.reduce((max, it) => Math.max(max, numeric(it.level, 1)), 0);
      return level >= Number(event.slice(7));
    };
    for (const id of Object.values(this.ui._stoneQuests ?? {})) {
      const q = this.state.byId[id];
      if (!q || !["rank2", "rank3", "imprints2", "imprint2", "imprint3", "imprint4", "imprint5"].includes(q.event ?? "") || q.assignedWave === void 0 || q.completed || q.failed) continue;
      let seen = q.seen;
      if (!seen) {
        seen = /* @__PURE__ */ new WeakSet();
        q.seen = seen;
        for (const u of units) if (qualifies(q.event, u)) seen.add(u);
      } else if (active.has(q)) {
        for (const u of units) if (!seen.has(u) && qualifies(q.event, u)) {
          seen.add(u);
          this.setProgress(q, q.current + 1);
        }
      }
    }
  }
  onSpinUsed(count = 1, automatic = false) {
    for (const d of originalLegacyQuestDefinitions) if (d.objectiveType === "round_spin_count" || d.objectiveType === "total_spin_count") {
      const q = this.state.legacy[d.id];
      if (!q.completed) {
        q.current = Math.min(d.target, q.current + count);
        q.completed = q.current >= d.target;
      }
    }
    if (!automatic) {
      this.action("spin", count);
      this.progress("spin", count);
    }
  }
  onClutchWin() {
    for (const d of originalLegacyQuestDefinitions) if (d.objectiveType === "clutch_win") {
      const q = this.state.legacy[d.id];
      if (!q.completed) {
        q.current = Math.min(d.target, 1);
        q.completed = q.current >= d.target;
      }
    }
  }
  onSlotWin(result) {
    if (!result.won || luaTruthy(result.stonePack)) return;
    const lines = result.newWinningLines ?? result.winningLines ?? [], count = Math.max(1, lines.length), assist = result.allWinningLinesAfterNudge !== void 0 && result.allWinningLinesAfterNudge !== null;
    this.action("win");
    this.progress("win", 1, count);
    this.action("line", count);
    this.progress("line", count);
    if (assist) {
      this.action("assist");
      this.progress("assist", 1, count);
    }
    const ctx = this.hooks.questContext?.();
    if (ctx && numeric(ctx.coins, Infinity) <= 200) {
      this.action("poorwin");
      this.progress("poorwin", 1);
    }
    const families = {}, valid = /* @__PURE__ */ new Set(["W", "A", "S", "M", "H", "D"]);
    for (const line of lines) {
      const sym = result.symbolsByLine?.[line];
      if (sym && valid.has(sym)) families[sym] = true;
    }
    const num2 = Object.keys(families).length;
    this.progress("families", 1, num2);
    if (num2 > 0) {
      for (const q of this.active()) if (q.event === "summonfamily") {
        q.familiesSeen ??= {};
        Object.assign(q.familiesSeen, families);
        this.setProgress(q, Object.keys(q.familiesSeen).length);
      }
    }
  }
  onRoundStart() {
    for (const d of originalLegacyQuestDefinitions) if (d.objectiveType === "round_spin_count") {
      this.state.legacy[d.id] = { current: 0, completed: false };
    }
  }
  reportOf(bf = this.bf) {
    if (!bf || bf.sandboxMode) return;
    const report = (bf.endless ?? bf.campaignRun)?.report;
    return report && !luaTruthy(report.result) ? report : void 0;
  }
  /** Mirrors weak report clock initialization performed by run_report.new. */
  startReportClock(report) {
    this.reportTimes.set(report, this.hooks.now());
  }
  note(event, ...values) {
    return this.noteOn(this.bf, event, ...values);
  }
  /** run_report.mark reads actual global wallet balances and floors both. */
  mark() {
    if (!this.hooks.wallet) throw new Error("Missing original wallet context for run_report.mark");
    const wallet = this.hooks.wallet();
    return { gold: finiteFloor(wallet.coins), essence: finiteFloor(wallet.essence) };
  }
  /** run_report.noteAbsorb p23 + unit key p24. No active report returns before
   * wallet lookup; absent mark is captured at the native fallback point. */
  noteAbsorb(bf, victim, absorber, newRank, mark) {
    if (!this.reportOf(bf)) return false;
    const before = mark ?? this.mark(), after = this.mark();
    const key = (u) => u ? [
      String(u.sym ?? "").replace(/[|;:\r\n]/g, "_"),
      finiteFloor(u.rank),
      { normal: "n", advanced: "a", rare: "r", legendary: "l", prism: "p", special: "s" }[u.grade ?? ""] ?? "n"
    ].join(":") : "";
    return this.noteOn(bf, "absorb", key(victim), key(absorber), finiteFloor(newRank ?? absorber?.rank), after.gold - finiteFloor(before.gold), after.essence - finiteFloor(before.essence));
  }
  noteOn(bf, event, ...values) {
    const r = this.reportOf(bf);
    if (!r) return false;
    if (r.inputs.length >= 9e4) {
      r.truncated = true;
      return false;
    }
    if (r.ledger === 1 && !this.hooks.ledgerNote) throw new Error("Missing original run_report._ledgerNote; active ledger reports cannot be silently omitted");
    const now = this.hooks.now(), before = this.reportTimes.get(r);
    if (before !== void 0 && before <= now) r.played = numeric(r.played) + (now - before);
    this.reportTimes.set(r, now);
    const time = Math.floor(numeric(r.played) * 10 + 0.5) / 10;
    r.inputs.push([String(finiteFloor(r.next ?? 1)), String(time), event, ...values.map(safeText)].join("|"));
    if (r.ledger === 1) this.hooks.ledgerNote(r, event);
    return true;
  }
  noteSpawn(bf, symbol, meta, options = {}) {
    const r = this.reportOf(bf);
    if (!r || !luaTruthy(r.ev) || !meta) return false;
    const grade = { normal: "n", advanced: "a", rare: "r", legendary: "l", prism: "p", special: "s" };
    const prefix = grade[String(meta.grade)] ?? "n";
    let source = "r", chance = meta.gradeChance === void 0 ? void 0 : numeric(meta.gradeChance, NaN);
    if (chance !== void 0 && Number.isNaN(chance)) chance = void 0;
    if (symbol === "Joker") {
      source = "k";
      chance = void 0;
    } else if (meta.sandboxForcedGrade === true) source = "x";
    else if (options.specialJackpot5th === true) {
      source = "j";
      chance = void 0;
    } else if (meta.goldenLeverUpgrade === true && chance === void 0) source = "g";
    else if (typeof options.grade === "string") source = "f";
    else if (meta.jokerGrinRolls === void 0) {
      if (this.ui?._stoneActivated?.active) source = "t";
    } else source = "q";
    if (chance !== void 0 && (!Number.isFinite(chance) || chance < 0 || chance > 1)) chance = void 0;
    const key = prefix + source + (chance === void 0 ? "" : "@" + sig6(chance));
    r.got ??= {};
    if (r.got[key] === void 0 && Object.keys(r.got).length >= 200) return false;
    r.got[key] = numeric(r.got[key]) + 1;
    return true;
  }
  exportQuestState() {
    const quests = {};
    const fields = ["current", "completed", "failed", "history", "assignedWave", "deadline", "machine", "completedWave", "familiesSeen"];
    for (const q of Object.values(this.state.byId)) if (q.assignedWave !== void 0) {
      const row = {};
      for (const k of fields) if (q[k] !== void 0) row[k] = structuredClone(q[k]);
      quests[q.id] = row;
    }
    return { version: 6, legacy: structuredClone(this.state.legacy), quests, counts: structuredClone(this.state.counts), lastFinished: structuredClone(this.state.lastFinished) };
  }
  exportState() {
    return { quest: this.exportQuestState(), report: this.reportOf() ? structuredClone(this.reportOf()) : void 0 };
  }
  /** Generation/deadline/battle-end evaluation has not been replaced by a
   * guessed assignment policy. Existing original assignment fields may be bound. */
  generateQuest() {
    throw new Error("Original quest assignment/generation is not ported in OriginalRunEvents");
  }
};
export {
  OriginalRunEvents,
  OriginalStoneQuests,
  OriginalStoneRuntime
};
