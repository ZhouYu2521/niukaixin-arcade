// ../宝可梦老虎机/src/data/OriginalShopCoreData.ts
var originalShopContains = (r, x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
var originalRarities = ["C", "U", "R", "L"];

// ../宝可梦老虎机/src/game/OriginalShop.ts
var originalSameItem = (a, b) => String(a.id) === String(b.id) || Number.isFinite(Number(a.id)) && Number.isFinite(Number(b.id)) && Number(a.id) === Number(b.id) || a.key === b.key;
function originalItemWeights(wave = 1) {
  if (wave >= 1 && wave <= 4) return { C: 85, U: 15, R: 0, L: 0 };
  if (wave >= 5 && wave <= 10) return { C: 70, U: 25, R: 5, L: 0 };
  if (wave >= 11 && wave <= 14) return { C: 62, U: 30, R: 8, L: 0 };
  if (wave >= 15 && wave <= 20) return { C: 52, U: 36, R: 11, L: 1 };
  return { C: 45, U: 40, R: 13, L: 2 };
}
function originalItemTotalPrice(item, level = 1) {
  const lv = Math.max(1, Math.floor(level));
  let sum = 0;
  for (let i = 0; i < lv; i++) sum += item.prices ? item.prices[i] ?? item.prices.at(-1) ?? item.price ?? 0 : item.price ?? 0;
  return sum;
}
var OriginalShop = class {
  constructor(definitions, random, host) {
    this.definitions = definitions;
    this.random = random;
    this.host = host;
  }
  active = false;
  deleteMode = false;
  overlayY = -360;
  overlayVelocity = 0;
  time = 0;
  shopkeeperTime = 0;
  offers = [];
  shopPurchased = /* @__PURE__ */ new Set();
  inventory = [];
  offerCycleId;
  rerollCost;
  freeRerollPending = false;
  discountUsed = false;
  panelNextId = 0;
  hoverIndex = 0;
  slotHover = [0, 0, 0, 0, 0];
  denied = /* @__PURE__ */ new Map();
  get capacity() {
    return Math.min(8, 6 + Math.max(0, Math.floor(this.host.inventoryAdd())));
  }
  get baseRerollCost() {
    return Math.max(0, 2 - Math.max(0, Math.floor(this.host.firstRerollDiscount())));
  }
  get currentRerollCost() {
    return this.freeRerollPending ? 0 : this.rerollCost ?? this.baseRerollCost;
  }
  owned(item) {
    return this.inventory.find((it) => originalSameItem(it, item));
  }
  maxed(item) {
    const it = this.owned(item);
    return !!it && Math.max(1, Math.floor(it.level)) >= Math.max(1, Math.floor(item.maxLevel ?? 1));
  }
  available(item, ignoreStage = false) {
    if (item.key === "NecklaceOfUnity" && this.host.isDemoMode()) return false;
    if (ignoreStage) return true;
    if (item.initiallyUnlocked === false && !this.host.isSandbox() && !this.host.isItemUnlocked(item)) return false;
    return item.stage === void 0 || item.stage === "all" || item.stage === "\uBAA8\uB450" || Number(item.stage) === this.host.stage();
  }
  rollOffers(count = 3, forcedId, ignoreForcedStage = false) {
    const n = Math.max(1, Math.floor(count)), w = originalItemWeights(this.host.waveId()), offers = [], seen = /* @__PURE__ */ new Set();
    let forced = forcedId === void 0 ? void 0 : this.definitions.find((it) => it.id === forcedId || it.key === forcedId || Number(it.id) === Number(forcedId));
    if (forced && (!this.available(forced, ignoreForcedStage) || this.maxed(forced))) forced = void 0;
    if (forced) seen.add(forced.id);
    for (let i = 0; i < n; i++) {
      if (i === 0 && forced) {
        offers[i] = forced;
        continue;
      }
      const buckets = { C: [], U: [], R: [], L: [] };
      for (const it of this.definitions) if (!seen.has(it.id) && !this.maxed(it) && this.available(it)) buckets[it.rarity].push(it);
      const sum = w.C + w.U + w.R + w.L;
      let rarity = "C";
      if (sum > 0) {
        let r = this.random.unit() * sum;
        rarity = "L";
        for (const k of originalRarities) {
          if (r < w[k]) {
            rarity = k;
            break;
          }
          r -= w[k];
        }
      }
      let pool = buckets[rarity];
      if (!pool.length) {
        for (const k of originalRarities) if (buckets[k].length) {
          pool = buckets[k];
          break;
        }
      }
      if (pool.length) {
        const it = pool[this.random.integer(1, pool.length) - 1];
        offers[i] = it;
        seen.add(it.id);
      }
    }
    return offers;
  }
  open() {
    if (!this.host.canOpen()) return false;
    this.active = true;
    this.deleteMode = false;
    this.shopkeeperTime = 0;
    this.host.event({ kind: "opened" });
    if (this.host.isTutorialRunning() && this.host.essence() <= 2) this.host.setEssence(2, true);
    const cycle = Math.max(0, Math.floor((this.host.waveId() - 1) / 2));
    const invalid = this.offers.some((it, i) => it && !this.shopPurchased.has(i + 1) && (!this.available(it) || this.maxed(it)));
    if (this.offerCycleId !== cycle && this.offerCycleId !== cycle + 1 || !this.offers.length || invalid) {
      this.offers = this.rollOffers();
      this.offerCycleId = cycle;
      this.shopPurchased.clear();
      this.rerollCost = this.baseRerollCost;
    }
    this.host.prepareTutorialOffers(this.offers, this.shopPurchased);
    return true;
  }
  close() {
    if (!this.active) return false;
    this.active = false;
    this.deleteMode = false;
    this.host.event({ kind: "closed" });
    return true;
  }
  deny(target, reason) {
    this.denied.set(target, this.time);
    this.host.event({ kind: "deny", target, reason });
    return { ok: false, reason };
  }
  price(item) {
    const level = (this.owned(item)?.level ?? 0) + 1, p = item.prices ? item.prices[level - 1] ?? item.prices.at(-1) ?? item.price : item.price;
    const discounted = p > 1 && this.host.discountEnabled() && !this.discountUsed;
    return { price: discounted ? p - 1 : p, discounted, level };
  }
  buy(index) {
    const target = "sell" + index;
    if (!this.active) return this.deny(target, "closed");
    if (this.deleteMode || !this.host.canInteract()) return this.deny(target, "blocked");
    const def = this.offers[index - 1];
    if (!def) return this.deny(target, "empty");
    if (this.shopPurchased.has(index)) return this.deny(target, "sold");
    let item = this.owned(def);
    if (this.maxed(def)) return this.deny(target, "max-level");
    if (!item && this.inventory.length >= this.capacity) return this.deny(target, "capacity");
    const { price, discounted } = this.price(def);
    if (this.host.essence() < price) return this.deny(target, "funds");
    if (!this.host.itemEffectAvailable(def)) return this.deny(target, "effect-unavailable");
    this.host.setEssence(Math.max(0, this.host.essence() - price), false);
    if (discounted) this.discountUsed = true;
    if (price > 0) this.host.event({ kind: "essence-popup", delta: -price });
    const upgrade = !!item;
    if (item) item.level = Math.min(Math.max(1, Math.floor(def.maxLevel ?? 1)), Math.max(1, Math.floor(item.level)) + 1);
    else {
      item = { ...def, level: 1, panelKey: "p" + ++this.panelNextId };
      this.inventory.push(item);
    }
    item.effect = item.zhEffects[item.level - 1] ?? item.effect;
    this.shopPurchased.add(index);
    this.host.inventoryChanged(this.inventory);
    this.host.event({ kind: "purchased", item, index, price, upgrade });
    this.host.event({ kind: "buy-achievement" });
    this.host.event({ kind: "shop-used" });
    return { ok: true };
  }
  reroll(forcedId) {
    if (!this.active) return this.deny("reroll1", "closed");
    if (this.deleteMode || !this.host.canInteract()) return this.deny("reroll1", "blocked");
    if (this.host.isTutorialRunning()) return this.deny("reroll1", "tutorial");
    const base = this.rerollCost ?? this.baseRerollCost, cost = this.freeRerollPending ? 0 : base;
    if (cost > this.host.essence()) return this.deny("reroll1", "funds");
    if (cost > 0) {
      this.host.setEssence(Math.max(0, this.host.essence() - cost), false);
      this.host.event({ kind: "essence-popup", delta: -cost });
    }
    this.offers = this.rollOffers(3, forcedId, this.host.isSandbox());
    this.shopPurchased.clear();
    if (this.freeRerollPending) this.freeRerollPending = false;
    else this.rerollCost = base + 1;
    this.host.event({ kind: "shop-used" });
    return { ok: true };
  }
  toggleDelete() {
    if (!this.active || !this.host.canInteract()) return false;
    this.deleteMode = !this.deleteMode;
    return true;
  }
  deleteItem(index) {
    if (!this.active || !this.deleteMode || !this.host.canInteract()) return this.deny("inventory" + index, "blocked");
    const item = this.inventory[index - 1];
    if (!item) return this.deny("inventory" + index, "empty");
    const refund = Math.floor(originalItemTotalPrice(item, item.level) * this.host.refundRate());
    this.host.setEssence(this.host.essence() + refund, false);
    if (refund > 0) this.host.event({ kind: "essence-popup", delta: refund });
    this.inventory.splice(index - 1, 1);
    this.host.inventoryChanged(this.inventory);
    this.host.event({ kind: "deleted", item, index, refund });
    return { ok: true };
  }
  /** Original render/p0002 positions; indices are one-based. */
  slotRects() {
    return [0, 1, 2, 3, 4].map((i) => ({ kind: i < 3 ? "sell" : i === 3 ? "delete" : "reroll", index: i < 3 ? i + 1 : 1, x: 254 + i * 58 + (i >= 3 ? 24 : 0), y: 185 - Math.floor(4 * this.slotHover[i] + 0.5), w: 52, h: 75 }));
  }
  hit(x, y) {
    return this.slotRects().find((r) => originalShopContains(r, x, y));
  }
  pointerDown(x, y, button = 0) {
    if (!this.active) return false;
    if (button !== 0) return true;
    const hit = this.hit(x, y);
    if (hit) {
      if (hit.kind === "sell") this.buy(hit.index);
      else if (hit.kind === "reroll") this.reroll();
      else this.toggleDelete();
    }
    return true;
  }
  update(dt, x = -1, y = -1) {
    this.time += dt;
    this.shopkeeperTime += dt;
    const target = this.active ? 0 : -360;
    this.overlayVelocity = Math.max(-1500, Math.min(1500, this.overlayVelocity + ((target - this.overlayY) * 64 - this.overlayVelocity * 12) * dt));
    this.overlayY += this.overlayVelocity * dt;
    if (Math.abs(target - this.overlayY) < 0.5 && Math.abs(this.overlayVelocity) < 0.5) {
      this.overlayY = target;
      this.overlayVelocity = 0;
    }
    this.hoverIndex = 0;
    for (const [i, r] of this.slotRects().entries()) {
      const over = this.active && originalShopContains(r, x, y);
      this.slotHover[i] += (Number(over) - this.slotHover[i]) * 0.25;
      if (over) this.hoverIndex = i + 1;
    }
  }
  capture() {
    return { offers: this.offers.map((it) => it?.id ?? null), offerCycleId: this.offerCycleId, rerollCost: this.rerollCost, shopPurchased: [...this.shopPurchased], purchased: this.inventory.map((it) => ({ id: it.id, level: it.level, panelKey: it.panelKey })), panelNextId: this.panelNextId, freeRerollPending: this.freeRerollPending, discountUsed: this.discountUsed };
  }
  restore(save) {
    const get = (id) => {
      const it = this.definitions.find((it2) => it2.id === id);
      if (!it) throw new Error("Unknown original item " + id);
      return it;
    };
    this.offers = save.offers.map((id) => id === null ? void 0 : get(id));
    this.offerCycleId = save.offerCycleId;
    this.rerollCost = save.rerollCost;
    this.shopPurchased = new Set(save.shopPurchased);
    this.inventory = save.purchased.map((it) => ({ ...get(it.id), level: it.level, panelKey: it.panelKey }));
    this.panelNextId = save.panelNextId;
    this.freeRerollPending = save.freeRerollPending;
    this.discountUsed = save.discountUsed;
    this.host.inventoryChanged(this.inventory);
  }
};
export {
  OriginalShop,
  originalItemTotalPrice,
  originalItemWeights,
  originalSameItem
};
