const originalEchoFields = { BanStamp: "_banStampUsedWave", Copycap: "_copycapUsedWave", CrookedFang: "_crookedFangUsedWave", CycleBell: "_cycleBellUsedWave", FourLeafClover: "_cloverUsedWave", HammerOfFate: "_hammerFateUsedWave", JokerGrin: "_jokerGrinUsedWave", LuckyNail: "_luckyNailUsedWave", MagicLamp: "_magicLampUsedWave", MercContract: "_mercContractUsedWave", MultiEchoMirror: "_multiEchoUsedWave", ReboundAxis: "_reboundAxisUsedWave", ResonantAnvil: "_resonantAnvilUsedWave", SpareBattery: "_spareBatteryUsedWave", TricksterCube: "_tricksterCubeUsedWave" };
class OriginalCoreEchoShell {
  constructor(host) {
    this.host = host;
  }
  eligible(c) {
    const d = "def" in c ? c.def : c;
    return !!(d && originalEchoFields[d.key] && ["C", "U", "R"].includes(d.rarity) && this.host.coreFits(d));
  }
  targets(wave) {
    return this.host.active().filter((c) => this.eligible(c) && (wave === void 0 || c.startWave === void 0 || c.startWave <= wave));
  }
  canOffer() {
    return this.targets().length > 0;
  }
  state(wave) {
    for (const c of this.host.runtime(wave)) if (c.key === "EchoShell") {
      if (c._echoWave !== wave) {
        c._echoWave = wave;
        c._echoRoot = 0;
        for (const k of ["_echoBattleWave", "_echoEndedWave", "_echoStone", "_echoAssistRoot"]) delete c[k];
      }
      const target = this.targets(wave).find((t) => t.key === c._echoTarget);
      if (!target) delete c._echoTarget;
      return { instance: c, target, targetKey: target?.key, canChange: c._echoRoot === 0 && c._echoBattleWave !== wave || c._echoEndedWave === wave, root: Number(c._echoRoot) };
    }
  }
  selectTarget(key, wave, ctx) {
    const s = this.state(wave);
    if (!s?.canChange || ctx?.blocked || (Number(ctx?.waveSpins) || 0) > 0) return false;
    if (!this.targets(wave).some((t) => t.key === key)) return false;
    s.instance._echoTarget = key;
    this.host.releaseMerc();
    return true;
  }
  usage(c, wave, field) {
    if (c._echoUsesWave !== wave) {
      c._echoUsesWave = wave;
      c._echoUses = c[field] === wave ? 1 : 0;
      delete c._echoUseRoot;
    }
    return Math.max(0, Math.min(2, Number(c._echoUses) || 0));
  }
  available(c, wave, field, nextRoot = false) {
    const s = this.state(wave);
    if (s?.target === c) {
      const used = this.usage(c, wave, field), root = Math.max(1, s.root + (nextRoot ? 1 : 0));
      return used < 2 && (used === 0 || (nextRoot || !s.instance._echoStone) && c._echoUseRoot !== root);
    }
    return c[field] !== wave;
  }
  record(c, wave, field, nextRoot = false) {
    const s = this.state(wave);
    if (s?.target === c) {
      const used = this.usage(c, wave, field);
      c._echoReceipt = { field, wave, used, root: c._echoUseRoot, previous: c[field] };
      c._echoUses = used + 1;
      c._echoUseRoot = Math.max(1, s.root + (nextRoot ? 1 : 0));
      if (c.key === "LuckyNail" || c.key === "CrookedFang") s.instance._echoAssistRoot = c._echoUseRoot;
    }
    c[field] = wave;
  }
  refund(c, wave, field) {
    if (!c || c[field] !== wave) return;
    const r = c._echoReceipt;
    if (r?.wave === wave && r.field === field) {
      if (r.previous === void 0) delete c[field];
      else c[field] = r.previous;
      if (r.root === void 0) delete c._echoUseRoot;
      else c._echoUseRoot = r.root;
      c._echoUses = r.used;
      delete c._echoReceipt;
    } else delete c[field];
  }
  beginSpin(meta) {
    const s = this.state(meta.waveId);
    if (!s) return;
    const c = s.instance;
    c._echoStone = meta.isStoneSpin === true;
    if (c._echoStone || meta.repeatSpin) return;
    c._echoRoot = Number(c._echoRoot) + 1;
    delete c._echoEndedWave;
    const t = s.target;
    if (t?.key === "FourLeafClover" && t._cloverUsedWave === meta.waveId && this.available(t, meta.waveId, "_cloverUsedWave") && t._cloverClosedWave !== meta.waveId && t._echoCloverBloomWave !== meta.waveId) {
      const choices = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== t._cloverIndex);
      t._cloverIndex = choices[this.host.random(choices.length) - 1];
      t._echoCloverBloomWave = meta.waveId;
    }
  }
  assistLocked(wave) {
    const s = this.state(wave);
    return s ? s.instance._echoAssistRoot === Math.max(1, s.root) : false;
  }
  targetKey() {
    for (const c of this.host.active()) if (c.key === "EchoShell") return this.targets().find((t) => t.key === c._echoTarget)?.key;
  }
  counter(c, wave) {
    const s = this.state(wave);
    if (s?.target !== c) return;
    if (c.key === "MercContract") {
      const m = this.host.mercState(wave);
      return m?.instance === c && m.echo ? `${m.ordinary ? 2 : 1}/2` : void 0;
    }
    return `${2 - this.usage(c, wave, originalEchoFields[c.key])}/2`;
  }
  battleStart(wave) {
    const s = this.state(wave);
    if (s) s.instance._echoBattleWave = wave;
  }
  battleEnd(wave) {
    const s = this.state(wave);
    if (s) s.instance._echoEndedWave = wave;
  }
  targetRemoved(key) {
    for (const c of this.host.active()) if (c.key === "EchoShell" && c._echoTarget === key) delete c._echoTarget;
  }
}
export {
  OriginalCoreEchoShell,
  originalEchoFields
};
