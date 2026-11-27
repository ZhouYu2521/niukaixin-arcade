// ../宝可梦老虎机/src/data/OriginalShopCoreData.ts
var originalRarities = ["C", "U", "R", "L"];

// ../宝可梦老虎机/src/game/OriginalCoreSelection.ts
var coreWeights = [[80, 18, 2, 0], [74, 21, 4.5, 0.5], [68, 24, 7, 1], [60, 28, 10, 2], [52, 31, 14, 3], [44, 33, 19, 4], [36, 34, 24, 6], [30, 35, 28, 7]];
var has = (a, b) => a.key === b.key || a.id === b.id;
function originalCoreAvailable(core, unlocks, policy) {
  if (!/^\d{2}$/.test(core.id) || Number(core.id) < 1 || Number(core.id) > 48 || core.locked === true || core.unlocked === false) return false;
  if (!policy.sandbox && !policy.contentUnlocked(core)) return false;
  if (!policy.coreFits(core)) return false;
  if (core.unlockFunction) return policy.dynamicUnlock(core) === true;
  if (typeof core.unlock === "string") return unlocks[core.unlock] === true || policy.runtimeUnlocks[core.unlock] === true;
  return true;
}
var OriginalCoreSelection = class {
  constructor(definitions, random, host, capacity = 8) {
    this.definitions = definitions;
    this.random = random;
    this.host = host;
    this.capacity = capacity;
  }
  state;
  deferred;
  rerollCost;
  cache;
  get active() {
    return this.state?.active === true;
  }
  get full() {
    return this.host.activeCores().length >= Math.max(1, Math.floor(this.capacity));
  }
  get buttonMode() {
    return this.state?.mode === "detail" ? "detail" : this.full ? "capacity" : "normal";
  }
  get pending() {
    return !!(this.state?.active && this.state.mode !== "detail" || this.deferred && this.deferred.mode !== "detail");
  }
  owned(core) {
    return this.host.activeCores().some((it) => it.key === core.key || has(it.def, core));
  }
  rollRarity(order, uncommon = false) {
    const weights = coreWeights[Math.min(8, Math.max(1, Math.floor(order))) - 1], first = uncommon ? 1 : 0;
    const sum = weights.slice(first).reduce((a, b) => a + b, 0);
    if (sum <= 0) return uncommon ? "U" : "C";
    let r = this.random.unit() * sum;
    for (let i = first; i < 4; i++) {
      if (r < weights[i]) return originalRarities[i];
      r -= weights[i];
    }
    return uncommon ? "U" : "C";
  }
  rollOffers(count = 3, order = this.host.selectionsMade() + 1) {
    const owned = /* @__PURE__ */ new Set();
    for (const it of this.host.activeCores()) {
      owned.add(it.key);
      owned.add(it.def.id);
    }
    const chosen = /* @__PURE__ */ new Set(), offers = [], favorites = this.host.favoriteKeys(), unlocks = { MercContract: this.host.mercContractUnlocked() };
    let legend = false;
    const pool = (rarity) => {
      const p = this.definitions.filter((it) => it.rarity === rarity && (!legend || it.rarity !== "L") && !owned.has(it.key) && !owned.has(it.id) && !chosen.has(it.key) && !chosen.has(it.id) && this.host.available(it, unlocks));
      for (let i = p.length; i > 1; i--) {
        const j = this.random.integer(1, i) - 1;
        [p[i - 1], p[j]] = [p[j], p[i - 1]];
      }
      return p;
    };
    const pick = (p) => {
      if (p.length > 1) {
        const fav = p.filter((it) => favorites.has(it.key));
        if (fav.length) {
          let r = this.random.unit();
          for (const it of fav) {
            if (0.3 > r) return it;
            r -= 0.3;
          }
        }
        return p[Math.min(p.length, Math.floor(this.random.unit() * p.length) + 1) - 1];
      }
      return p[0];
    };
    const guarantee = this.host.firstUncommonGuarantee(), until = guarantee === true ? 1 : Math.max(0, Math.floor(Number(guarantee) || 0));
    for (let i = 0; i < Math.max(1, Math.floor(count)); i++) {
      const take = (uncommon) => {
        const rarity = this.rollRarity(order, uncommon), low = uncommon ? 1 : 0, start = Math.max(low, originalRarities.indexOf(rarity));
        for (let r = start; r >= low; r--) {
          const p = pool(originalRarities[r]);
          if (p.length) return pick(p);
        }
        for (let r = low; r < 4; r++) {
          const p = pool(originalRarities[r]);
          if (p.length) return pick(p);
        }
        return void 0;
      };
      const candidate = (order <= until && i === 0 ? take(true) : void 0) ?? take(false);
      if (!candidate) break;
      offers.push(candidate);
      chosen.add(candidate.key);
      chosen.add(candidate.id);
      if (candidate.rarity === "L") legend = true;
    }
    return offers;
  }
  open(options = {}) {
    if (this.active) return true;
    if (!options.force && !this.host.canOpen()) return false;
    const waveId = this.host.waveId(), order = this.host.selectionsMade() + 1, c = this.cache;
    const offers = c && c.waveId === waveId && c.order === order && !c.offers.some((it) => it && this.owned(it)) ? c.offers : this.rollOffers(3, order);
    if (!offers.some(Boolean)) return false;
    this.cache = { waveId, order, offers };
    const paid = Math.max(1, Math.floor(this.rerollCost ?? 1)), free = this.host.freeRerolls() > 0 && paid > 0;
    this.state = { active: true, offers, startT: this.host.now(), fromCountdown: options.fromCountdown === true, rerollCost: free ? 0 : paid, _paidRerollCost: paid, _usesUpgradeFreeReroll: free };
    this.host.event({ kind: "opened" });
    return true;
  }
  openDetail(core) {
    if (this.active) return false;
    this.state = { active: true, mode: "detail", offers: [void 0, core], startT: this.host.now(), rerollCost: 0, _paidRerollCost: 0, _usesUpgradeFreeReroll: false };
    return true;
  }
  back() {
    const s = this.state;
    if (!s?.active) return false;
    if (s.mode === "detail") {
      this.state = void 0;
      this.host.event({ kind: "closed" });
      return true;
    }
    s.active = false;
    s._returnPromptT0 = this.host.now();
    delete s._denyShake;
    delete s._discardConfirm;
    this.deferred = s;
    this.state = void 0;
    this.host.event({ kind: "deferred" });
    return true;
  }
  resume() {
    if (!this.deferred || this.active || !this.host.canResume()) return false;
    if (this.deferred.offers.some((it) => it && this.owned(it))) {
      this.deferred = void 0;
      this.cache = void 0;
      return this.open({ force: true, fromCountdown: true });
    }
    this.state = this.deferred;
    this.deferred = void 0;
    this.state.active = true;
    this.state.fromCountdown = true;
    this.resetAnimation();
    this.host.event({ kind: "resumed" });
    return true;
  }
  skip() {
    if (!this.pending) return false;
    this.state = void 0;
    this.deferred = void 0;
    this.cache = void 0;
    this.rerollCost = void 0;
    this.host.setSelectionsMade(this.host.selectionsMade() + 1);
    this.host.event({ kind: "skipped" });
    return true;
  }
  deny(reason, index) {
    this.host.event({ kind: "deny", reason, index });
    return false;
  }
  choose(index) {
    const s = this.state;
    if (!s?.active || s.mode === "detail" || !this.host.canChoose()) return this.deny("blocked", index);
    const core = s.offers[index - 1];
    if (!core) return false;
    if (this.owned(core)) return this.deny("owned", index);
    if (this.full) {
      s._denyShake = { which: index === 1 ? "left" : index === 2 ? "mid" : "right", t0: this.host.now() };
      return this.deny("capacity", index);
    }
    if (!this.host.select(core, this.host.waveId())) return this.deny("effect-unavailable", index);
    this.host.setSelectionsMade(this.host.selectionsMade() + 1);
    this.rerollCost = void 0;
    this.cache = void 0;
    this.state = void 0;
    this.host.event({ kind: "selected", core });
    return true;
  }
  reroll() {
    const s = this.state;
    if (!s?.active || s.mode === "detail") return false;
    if (this.host.isTutorialRunning()) return this.deny("tutorial");
    const cost = Math.max(0, Math.floor(s.rerollCost ?? this.rerollCost ?? 1)), free = s._usesUpgradeFreeReroll && this.host.freeRerolls() > 0, paid = Math.max(0, Math.floor(s._paidRerollCost ?? 1));
    if (!free && this.host.essence() < cost) {
      s._rerollDenyT = this.host.now();
      return this.deny("funds");
    }
    const offers = this.rollOffers();
    if (!offers.length) {
      this.state = void 0;
      return false;
    }
    if (free) this.host.setFreeRerolls(Math.max(0, this.host.freeRerolls() - 1));
    else this.host.setEssence(Math.max(0, this.host.essence() - cost), true);
    if (free) this.host.setEssence(this.host.essence(), true);
    s._paidRerollCost = (free ? paid : cost) + 1;
    s._usesUpgradeFreeReroll = this.host.freeRerolls() > 0;
    s.rerollCost = s._usesUpgradeFreeReroll ? 0 : s._paidRerollCost;
    this.rerollCost = s._paidRerollCost;
    s.offers = offers;
    this.cache = { waveId: this.host.waveId(), order: this.host.selectionsMade() + 1, offers };
    this.resetAnimation();
    delete s._rerollDenyT;
    return true;
  }
  discard() {
    const s = this.state;
    if (!s?.active || s.mode !== "detail") return false;
    if (!s._discardConfirm) {
      s._discardConfirm = true;
      s._discardConfirmT = this.host.now();
      return true;
    }
    const core = s.offers[1];
    if (core) {
      if (!this.host.remove(core)) return this.deny("effect-unavailable");
      const refund = core.rarity === "U" ? 1 : core.rarity === "R" ? 2 : core.rarity === "L" ? 3 : 0;
      if (refund > 0) {
        this.host.setEssence(this.host.essence() + refund, false);
        this.host.event({ kind: "essence-popup", delta: refund });
      }
      this.host.event({ kind: "discarded", core });
    }
    this.state = void 0;
    return true;
  }
  resetAnimation() {
    const s = this.state;
    if (!s) return;
    s.startT = this.host.now();
    delete s.left;
    delete s.mid;
    delete s.right;
    delete s._denyShake;
  }
  /** render/p0290 sequential unfurl; each next scroll starts on the actual finished draw. */
  updateAnimation(now = this.host.now()) {
    const s = this.state;
    if (!s?.active) return;
    const update = (a) => {
      if (a.started === void 0 || a.done) return;
      a.frame = Math.min(6, Math.floor((now - a.started) / 0.07) + 1);
      if (a.frame >= 6) a.done = true;
    };
    if (s.mode === "detail") {
      s.mid ??= { frame: 1, done: false, started: s.startT };
      update(s.mid);
      return;
    }
    s.left ??= { frame: 1, done: false, started: s.startT };
    s.mid ??= { frame: 1, done: false };
    s.right ??= { frame: 1, done: false };
    update(s.left);
    if (s.left.done && s.mid.started === void 0) s.mid.started = now;
    update(s.mid);
    if (s.mid.done && s.right.started === void 0) s.right.started = now;
    update(s.right);
  }
  capture() {
    const s = this.state ?? this.deferred;
    return { rerollCost: this.rerollCost, state: s ? { mode: s.mode, offers: s.offers.map((it) => it?.key ?? null), rerollCost: s.rerollCost, paidRerollCost: s._paidRerollCost, usesFreeReroll: s._usesUpgradeFreeReroll, deferred: !!this.deferred, fromCountdown: s.fromCountdown } : void 0, cache: this.cache ? { ...this.cache, offers: this.cache.offers.map((it) => it?.key ?? null) } : void 0 };
  }
  restore(save) {
    const get = (key) => key === null ? void 0 : this.definitions.find((it) => it.key === key);
    const s = save.state;
    this.rerollCost = save.rerollCost;
    this.state = this.deferred = void 0;
    if (s) {
      const state = { active: !s.deferred, mode: s.mode, offers: s.offers.map(get), startT: this.host.now(), rerollCost: s.rerollCost, _paidRerollCost: s.paidRerollCost, _usesUpgradeFreeReroll: s.usesFreeReroll, fromCountdown: s.fromCountdown };
      if (s.deferred) this.deferred = state;
      else this.state = state;
    }
    this.cache = save.cache ? { ...save.cache, offers: save.cache.offers.map(get) } : void 0;
  }
};
export {
  OriginalCoreSelection,
  originalCoreAvailable
};
