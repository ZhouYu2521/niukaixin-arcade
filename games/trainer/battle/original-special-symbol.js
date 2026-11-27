// ../../../../../private/tmp/forest-special-src.ts
var originalSpecialSpawnPalette = { normal: [0.98, 0.8, 0.3], advanced: [0.36, 0.82, 0.4], rare: [0.32, 0.6, 1], special: [0.94, 0.31, 0.85], legendary: [0.96, 0.55, 0.12], prism: [0.74, 0.4, 1] };
var originalGrinLines = [[[1, 1], [1, 2], [1, 3]], [[2, 1], [2, 2], [2, 3]], [[3, 1], [3, 2], [3, 3]], [[1, 1], [2, 2], [3, 3]], [[1, 3], [2, 2], [3, 1]], [[1, 1], [2, 1], [3, 1]], [[1, 2], [2, 2], [3, 2]], [[1, 3], [2, 3], [3, 3]]];
var originalSpawnClamp = (x) => Math.max(0, Math.min(1, x));
var originalSpawnSmooth = (x) => {
  x = originalSpawnClamp(x);
  return x * x * (3 - 2 * x);
};
var originalSpawnEase = (x) => 1 - (1 - originalSpawnClamp(x)) ** 3;
var beats = [0, 0.36, 0.76];
function originalGrinSymbolBeat(fx, row, col) {
  if (!fx?.lineId || fx.beat <= 0 || !originalGrinLines[fx.lineId - 1]?.some((p) => p[0] === row && p[1] === col)) return;
  for (let beat = fx.beat; beat >= 1; beat--) {
    const age = fx.t - fx.lead - beats[beat - 1];
    if (age >= 0) return { beat, age, alpha: originalSpawnEnvelope(age, beat === 3 ? 0.08 : 0), color: originalSpecialSpawnPalette[fx.grades[beat - 1]] ?? originalSpecialSpawnPalette.normal };
  }
}
function originalSpawnEnvelope(age, hold = 0) {
  if (age < 0) return 0;
  if (age < 0.08) return originalSpawnSmooth(age / 0.08);
  age -= 0.08 + hold;
  return age < 0 ? 1 : 1 - originalSpawnSmooth(age / 0.28);
}
function originalCloverSymbolBeat(fx, row, col) {
  if (!fx?.cell || fx.cell.row !== row || fx.cell.col !== col) return;
  const age = fx.beat > 0 ? fx.t - fx.lead - 0.44 - (fx.beat - 1) * 0.34 : void 0;
  return { age, alpha: Math.max(age === void 0 ? 0 : originalSpawnEnvelope(age), 0.7 * originalSpawnEnvelope(fx.t - fx.lead - 0.24, 0.1)) };
}
function pop(age, amount) {
  return age < 0 ? 1 : age < 0.04 ? 1 + amount * originalSpawnSmooth(age / 0.04) : 1 + amount * (1 - originalSpawnEase((age - 0.04) / 0.22));
}
function originalSpecialSpawnCellScale(state, row, col) {
  const g = originalGrinSymbolBeat(state.grin, row, col), c = originalCloverSymbolBeat(state.clover, row, col);
  let scale = g ? pop(g.age, g.beat === 3 ? 0.24 : 0.16) : 1;
  if (c && state.clover) {
    const slam = state.clover.t - state.clover.lead - 0.24;
    if (slam >= 0 && slam < 0.24) scale *= 1 - 0.14 * (1 - originalSpawnEase(slam / 0.2));
    if (c.age !== void 0) scale *= pop(c.age, 0.2);
  }
  return scale;
}
function originalSpecialSpawnGlow(rgba, width, height) {
  const pad = 6, w = width + 12, h = height + 12;
  let a = new Float64Array(w * h);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) a[(y + pad) * w + x + pad] = rgba[(y * width + x) * 4 + 3] / 255;
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 0], [0, 1]]) {
    const b = new Float64Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let n = 0;
      for (let d = -2; d <= 2; d++) {
        const xx = x + dx * d, yy = y + dy * d;
        if (xx >= 0 && xx < w && yy >= 0 && yy < h) n += a[yy * w + xx];
      }
      b[y * w + x] = n / 5;
    }
    a = b;
  }
  const pixels = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < a.length; i++) {
    pixels[i * 4] = pixels[i * 4 + 1] = pixels[i * 4 + 2] = 255;
    pixels[i * 4 + 3] = Math.floor(Math.min(1, a[i] * 1.6) * 255 + 0.5);
  }
  return { width: w, height: h, pixels, pad };
}
var GREEN = [0.36, 0.8, 0.5];
var PALE = [0.7, 0.94, 0.7];
var WHITE = [1, 1, 1];
function originalSpecialSpawnSymbolPasses(state, row, col, layer, width, height) {
  const out = { back: [], front: [] }, sx = layer.scaleX ?? 1, sy = layer.scaleY ?? sx, cx = layer.x + width * sx / 2, cy = layer.y + height * sy / 2;
  const put = (side, glow, rgb, alpha, factor = 1) => out[side].push({ path: layer.path, glow, x: glow ? cx : layer.x, y: glow ? cy : layer.y, sx: sx * factor, sy: sy * factor, rgb, alpha, rotation: 0, add: side === "front" });
  const g = originalGrinSymbolBeat(state.grin, row, col);
  if (g && g.alpha > 3e-3) {
    put("back", true, g.color, g.alpha, 1 + (g.beat === 3 ? 0.4 : 0.3) * (1 - originalSpawnEase(g.age / 0.24)));
    put("back", true, g.color.map((v) => v + (1 - v) * 0.4), 0.7 * g.alpha, 1.06);
    put("front", false, g.color, (g.beat === 3 ? 0.85 : 0.7) * g.alpha);
    put("front", false, WHITE, Math.min(0.55, 0.3 * g.alpha));
  }
  const c = originalCloverSymbolBeat(state.clover, row, col);
  if (c && c.alpha > 3e-3) {
    put("back", true, GREEN, c.alpha, 1 + 0.3 * (1 - originalSpawnEase((c.age ?? 1) / 0.24)));
    put("back", true, PALE, 0.6 * c.alpha, 1.06);
    put("front", false, GREEN, 0.65 * c.alpha);
    put("front", false, WHITE, Math.min(0.55, 0.25 * c.alpha));
  }
  return out;
}
export {
  originalSpecialSpawnCellScale,
  originalSpecialSpawnGlow,
  originalSpecialSpawnSymbolPasses
};
