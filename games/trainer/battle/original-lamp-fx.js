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

// src/game/OriginalMagicLampFx.ts
var clamp = (p) => Math.max(0, Math.min(1, p));
var ease = (p) => 1 - (1 - clamp(p)) ** 3;
var warm = [1, 0.592, 0];
var yellow = [1, 0.765, 0];
var cream = [1, 0.945, 0.784];
var gate = (t, start, end, attack, release) => t < start || t > end ? 0 : Math.min(clamp((t - start) / attack), clamp((end - t) / release));
var OriginalMagicLampEffects = class {
  constructor(host) {
    this.host = host;
  }
  begin = (plan) => {
    for (let i = 0; i < this.host.reels().length; i++) {
      const nudge = this.host.reels()[i].nudge;
      if (!nudge?.active || nudge.kind !== "magic_lamp") continue;
      const marks = { glow0: 0.02, smoke0: 0.12, arrive: 0.78 - 0.1, snap: 0.78 + 0.1, done: 0.78 + 0.1 + 0.6 };
      this.host.ui._magicLampFX = { t: 0, col: i + 1, direction: nudge.direction === -1 ? -1 : 1, inst: plan.inst, snapped: false, marks };
      plan.inst._uiPulseT0 = this.host.now();
      plan.inst._uiPulseDur = marks.snap + 0.3;
      this.host.playSound("magicLampRise");
      return;
    }
  };
  update(dt) {
    const fx = this.host.ui._magicLampFX;
    if (!fx) return;
    const nudge = this.host.reels()[fx.col - 1]?.nudge;
    if (nudge?.active && nudge.kind === "magic_lamp" && !fx.snapped) {
      fx.t = fx.marks.snap - (nudge.dur ?? 0) + (nudge.t ?? 0);
      return;
    }
    if (fx.snapped) fx.t += dt;
    else {
      fx.snapped = true;
      fx.t = Math.max(fx.t, fx.marks.snap);
      this.host.playSound("magicLampSnap");
    }
    if (fx.t >= fx.marks.done) delete this.host.ui._magicLampFX;
  }
  /** Original effects draw p3143; real 64x64 gaussian image p3152/3153,
   * 3 smoke strands x 55 samples. Projection only, no input or slot mutation. */
  sample(layout, strandSamples = 54) {
    const fx = this.host.ui._magicLampFX;
    if (!fx) return [];
    const out = [], t = fx.t, m = fx.marks, cols = layout.cols ?? 3, rows = layout.rows ?? 3, g = layout.grid, cw = g.w / cols, ch = g.h / rows;
    const x = g.x + (fx.col - 0.5) * cw + (fx.col === cols ? layout.rightmostColOffsetPx ?? 0 : 0), top = g.y + layout.offsetY, bottom = top + g.h;
    const glow = (x2, y, rx, ry, color, alpha, normal = false) => {
      if (alpha > 0) out.push({ x: x2, y, rx, ry, color, alpha: Math.min(alpha, 0.55), blend: normal ? "alpha" : "add" });
    };
    const origin = this.host.ui._equippedCoreRects?.find((r) => r.inst === fx.inst), a = gate(t, m.glow0, m.snap + 0.55, 0.25, 0.4);
    if (origin) {
      glow(origin.cx, origin.cy + 1, 30, 26, warm, 0.32 * a);
      glow(origin.cx, origin.cy, 14, 12, yellow, 0.22 * a);
      const ox = origin.cx - 12 * (origin.sx ?? 1), oy = origin.cy - 9 * (origin.sy ?? 1), path = [ox, oy, ox - 21, oy - 35, x - 6, bottom + 63, x, bottom - 3];
      const head = ease((t - m.smoke0) / (m.arrive - m.smoke0));
      let tail = Math.max(0, head - 0.62);
      if (t > m.arrive) tail = Math.min(1, 0.38 + clamp((t - m.arrive) / 0.28) ** 2 * 0.62);
      if (t >= m.smoke0 && tail < head) {
        const fade = ease((t - m.smoke0) / 0.12);
        for (let strand = 1; strand <= 3; strand++) for (let n = 0; n <= strandSamples; n++) {
          const q = n / strandSamples, p = tail + (head - tail) * q, [px, py] = smokePoint(path, p, t, strand), f = Math.sin(Math.PI * q) ** 0.8, r = (3 + 6 * p) * (0.55 + 0.45 * f) * (strand === 1 ? 1 : 0.7), alpha = (strand === 1 ? 0.09 : 0.06) * f * fade;
          glow(px, py, r, r, cream, alpha, true);
          glow(px, py, r * 0.5, r * 0.5, yellow, alpha * 0.45);
        }
      }
    }
    const column = gate(t, m.arrive - 0.12, m.snap + 0.06, 0.16, 0.14), cy = (top + bottom) * 0.5 + 8;
    glow(x, cy, 30, 74, warm, 0.2 * column, true);
    glow(x, cy, 22, 60, yellow, 0.1 * column);
    const snap = gate(t, m.snap - 0.02, m.snap + 0.5, 0.08, 0.42);
    if (snap > 0) {
      const rowsLit = /* @__PURE__ */ new Set();
      for (const line of layout.winningLines ?? []) for (const [r, c] of winningLines[line - 1] ?? []) if (c + 1 === fx.col) rowsLit.add(r + 1);
      for (let row = 1; row <= rows; row++) if (rowsLit.has(row)) {
        const y = top + (row - 0.5) * ch;
        glow(x, y, 28, 26, warm, 0.22 * snap, true);
        glow(x, y, 18, 16, yellow, 0.14 * snap);
      }
    }
    return out;
  }
};
function bezier(p, u) {
  const v = 1 - u;
  return [v ** 3 * p[0] + 3 * v * v * u * p[2] + 3 * v * u * u * p[4] + u ** 3 * p[6], v ** 3 * p[1] + 3 * v * v * u * p[3] + 3 * v * u * u * p[5] + u ** 3 * p[7]];
}
function smokePoint(path, p, t, strand) {
  const [x, y] = bezier(path, p), [nx, ny] = bezier(path, Math.min(1, p + 0.01)), dx = nx - x, dy = ny - y, len = Math.max(1e-3, Math.sqrt(dx * dx + dy * dy)), wave = Math.sin(p * 13 - t * 6 + strand * 2.1) * (1.5 + 5 * p) * Math.sin(Math.PI * Math.min(1, p * 1.25));
  return [x - dy / len * wave, y + dx / len * wave];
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
export {
  OriginalMagicLampEffects,
  updateReelHit
};
