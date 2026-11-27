// src/game/OriginalSpecialSpawnVisuals.ts
var originalSpawnClamp = (x) => Math.max(0, Math.min(1, x));
var originalSpawnSmooth = (x) => {
  x = originalSpawnClamp(x);
  return x * x * (3 - 2 * x);
};
var originalSpawnEase = (x) => 1 - (1 - originalSpawnClamp(x)) ** 3;

const GREEN=[.36,.8,.5], WHITE=[1,1,1];
var originalCloverStampIcon = "src/sprites/icons/relics icon/core icons/30 Four-Leaf Clover.png";
var mix = (a, b, t) => a + (b - a) * t;
var round = (n) => Math.floor(n + 0.5);
function originalCloverStampPasses(state, view, iw, ih) {
  const fx = state.clover, rect = view.reelRect;
  if (!fx?.cell || !rect) return [];
  const cw = rect.w / 3, ch = rect.h / 3, g = view.gridFX, point = (x, y) => g?.active ? { x: g.ax + (x - g.ax) * g.sx + g.jx, y: g.ay + (y - g.ay) * g.sy + g.jy } : { x, y };
  const center = point(round(rect.x + (fx.cell.col - 0.5) * cw + (fx.cell.col === 3 ? view.rightmostColOffsetPx ?? -1 : 0)), round(rect.y + (fx.cell.row - 0.5) * ch));
  const size = Math.floor(Math.min(cw, ch) * 0.72), cx = center.x, cy = center.y, bx = round(cx - iw / 2) + iw / 2, by = round(cy - ih / 2) + ih / 2, scale = Math.max(1, size / iw), t = fx.t - fx.lead, out = [];
  const icon = (x, y, s, a, halo = 0, xx = 1, yy = 1, r = 0) => {
    if (a <= 3e-3) return;
    if (halo > 3e-3) out.push({ path: originalCloverStampIcon, glow: true, x, y, sx: s * xx * 1.12, sy: s * yy * 1.12, alpha: halo * a, rgb: GREEN, rotation: r, add: false });
    out.push({ path: originalCloverStampIcon, glow: false, x: round(x), y: round(y), sx: s * xx, sy: s * yy, alpha: a, rgb: WHITE, rotation: r, add: false });
  };
  if (t < 0) icon(bx, by, 1, 1);
  else if (t < 0.24) {
    const p = t / 0.24, lift = cy - size * 0.42;
    let x, y, s;
    if (p < 0.68) {
      const q = originalSpawnEase(p / 0.68);
      x = mix(bx, cx, q);
      y = mix(by, lift, q);
      s = mix(1, scale * 1.12, q);
    } else {
      x = cx;
      y = mix(lift, cy, Math.max(0, Math.min(1, (p - 0.68) / 0.32)) ** 2);
      s = scale * 1.12;
    }
    icon(x, y, s, 1, 0.55, 1, 1, 0.18 * Math.sin(p * Math.PI));
  } else {
    const age = t - 0.24, p = age / 0.34;
    if (age >= 0 && age < 0.34) out.push({ path: originalCloverStampIcon, glow: true, x: cx, y: cy, sx: scale * (1 + 1.1 * originalSpawnEase(p)), sy: scale * (1 + 1.1 * originalSpawnEase(p)), alpha: 0.6 * (1 - originalSpawnSmooth(p)), rgb: GREEN, rotation: 0, add: false });
    const e = 1 - originalSpawnEase(age / 0.16), a = 1 - originalSpawnSmooth((age - 0.1) / 0.26);
    icon(cx, cy, scale * (1 - 0.12 * originalSpawnSmooth(age / 0.36)), a, 0.5 * a, 1 + 0.2 * e, 1 - 0.2 * e);
  }
  return out;
}
export {
  originalCloverStampIcon,
  originalCloverStampPasses
};
