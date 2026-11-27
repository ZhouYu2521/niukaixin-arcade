// ../宝可梦老虎机/src/game/OriginalCountImpact.ts
function originalCountImpactTrack(state, value, now, sfxVolume, play) {
  const rounded = Math.floor(value + 0.5);
  if (state.value === void 0) {
    state.value = rounded;
    return;
  }
  if (rounded === state.value) return;
  const delta = rounded - state.value;
  state.value = rounded;
  state.impactT = now;
  state.serial = (state.serial ?? 0) + 1;
  if (delta < 0) {
    state.damageT = now;
    state.damageSerial = state.serial;
  }
  if (now - (state.lastSoundT ?? -10) < 0.035) return;
  if (play?.(state, { volume: sfxVolume * 0.28, pitch: 1.15 + 0.03 * (state.serial % 2) })) state.lastSoundT = now;
}
function originalCountImpactPunch(state, now) {
  if (!state) return { scaleX: 1, scaleY: 1, x: 0 };
  const dt = now - (state.impactT ?? -10), p = dt >= 0 && dt < 0.09 ? Math.exp(-32 * dt) : 0, sign = (state.serial ?? 0) % 2 === 0 ? -1 : 1;
  return { scaleX: 1 + 0.18 * p, scaleY: 1 - 0.09 * p, x: sign * 1.5 * p };
}

// ../宝可梦老虎机/src/game/OriginalMoneyPopups.ts
var ORIGINAL_MONEY_POSITIVE_COLOR = [160 / 255, 230 / 255, 160 / 255];
var round = (n) => Math.floor(n + 0.5);
function originalMoneyPopupText(amount) {
  return (amount >= 0 ? "+" : "-") + String(Math.abs(amount));
}
function originalMoneyPopupDraw(popup, index1, kind, display, fontHeight, textWidth, negativeColor = kind === "gold" ? [1, 0.42, 0.37] : [1, 0.5215686275, 0.5215686275]) {
  const scale = display.integerScale ? Math.max(1, round(display.scale)) : display.scale, q = Math.min(1, popup.t / popup.dur);
  let offset = 0, alpha = 1;
  if (q < 0.2) {
    const p = q / 0.2;
    offset = 8 * scale * (1 - p);
    alpha = p;
  } else if (q > 0.8) {
    const p = (q - 0.8) / (1 - 0.8);
    offset = 8 * scale * p;
    alpha = 1 - p;
  }
  const x = display.align === "center" ? display.x - round(textWidth * scale / 2) : display.align === "right" ? display.x - round(textWidth * scale) : display.x;
  return { popup, kind, text: originalMoneyPopupText(popup.amt), x: round(x), y: round(display.y + fontHeight * scale + (kind === "gold" ? 4 : 6) + (index1 - 1) * 9 * scale + offset), scale, alpha, color: popup.amt >= 0 ? ORIGINAL_MONEY_POSITIVE_COLOR : negativeColor };
}
var OriginalMoneyPopups = class {
  constructor(ui, coins, essence) {
    this.ui = ui;
    this.reset(coins, essence);
  }
  /** Stable shared arrays make root gates and ui observe the same popup objects. */
  coinPopups = [];
  jungsuPopups = [];
  displayCoins = 0;
  displayJungsu = 0;
  coinAnim = { t: 0, start: 0, target: 0, active: false };
  jungsuAnim = { t: 0, accum: 0, start: 0, target: 0, active: false };
  reset(coins, essence) {
    this.coinPopups.length = this.jungsuPopups.length = 0;
    this.displayCoins = coins;
    this.displayJungsu = essence;
    Object.assign(this.coinAnim, { t: 0, start: coins, target: coins, active: false });
    Object.assign(this.jungsuAnim, { t: 0, accum: 0, start: essence, target: essence, active: false });
    Object.assign(this.ui, { _coinPopupsActive: false, _goldPopups: this.coinPopups, _jungsuPopups: this.jungsuPopups, goldBalance: coins, jungsuBalance: essence, jungsuBalanceTarget: essence });
  }
  addCoinPopup(amt) {
    for (const popup2 of this.coinPopups) if (popup2.t < 0.5 && popup2.amt >= 0 === amt >= 0) {
      popup2.amt += amt;
      popup2.t = 0;
      return popup2;
    }
    const popup = { amt, dur: 1.35, t: 0, yOff: 0 };
    this.coinPopups.push(popup);
    return popup;
  }
  addJungsuPopup(amt) {
    for (const popup2 of this.jungsuPopups) if (popup2.t < 0.5) {
      popup2.amt += amt;
      popup2.t = 0;
      return popup2;
    }
    const popup = { amt, dur: 1.35, t: 0 };
    this.jungsuPopups.push(popup);
    return popup;
  }
  get coinPopupsActive() {
    return this.coinPopups.length > 0;
  }
  /** Original render tracks displayed balances, not actual economic amounts.
   * Gold/essence only consume x punch (native discards its scale return). */
  trackCountImpacts(now, sfxVolume, play) {
    const gold = this.ui._goldCountImpact ??= {}, essence = this.ui._jungsuCountImpact ??= {};
    originalCountImpactTrack(gold, this.ui.goldBalance ?? 0, now, sfxVolume, play);
    originalCountImpactTrack(essence, this.ui.jungsuBalance ?? 0, now, sfxVolume, play);
    return { goldX: originalCountImpactPunch(gold, now).x, essenceX: originalCountImpactPunch(essence, now).x };
  }
  advance(list, dt) {
    let retained = 0;
    for (const p of list) {
      p.t += dt;
      if (p.t < p.dur) list[retained++] = p;
    }
    list.length = retained;
  }
  counter(a, display, target, dt) {
    if (a.target !== target) {
      a.start = display;
      a.target = target;
      a.t = 0;
      a.active = true;
    }
    if (!a.active) return target;
    a.t += dt;
    const p = Math.min(1, a.t / Math.max(1e-3, 1));
    const value = round(a.start + (a.target - a.start) * p);
    if (p >= 1) {
      a.active = false;
      return a.target;
    }
    return value;
  }
  /** Host calls in the original normal-update phase, using its paused/gated dt.
   * Coin amount target comes from actual coins; essence prefers explicit UI
   * target exactly as native main does. No currency mutation or SFX occurs. */
  update(dt, coins, essence) {
    this.advance(this.coinPopups, dt);
    this.ui._coinPopupsActive = this.coinPopups.length > 0;
    this.ui._goldPopups = this.coinPopups;
    this.ui.goldBalance = this.displayCoins;
    this.advance(this.jungsuPopups, dt);
    this.ui._jungsuPopups = this.jungsuPopups;
    this.ui.jungsuBalance = this.displayJungsu;
    this.displayCoins = this.counter(this.coinAnim, this.displayCoins, coins, dt);
    this.displayJungsu = this.counter(this.jungsuAnim, this.displayJungsu, this.ui.jungsuBalanceTarget ?? essence, dt);
    this.ui.jungsuBalance = this.displayJungsu;
  }
};
export {
  ORIGINAL_MONEY_POSITIVE_COLOR,
  OriginalMoneyPopups,
  originalMoneyPopupDraw,
  originalMoneyPopupText
};
