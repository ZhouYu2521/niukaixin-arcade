// ../宝可梦老虎机/src/game/OriginalItemEffectsPresentation.ts
var itemPresentationClamp = (v) => Math.max(0, Math.min(1, v));
var itemPresentationSmooth = (v) => {
  v = itemPresentationClamp(v);
  return v * v * (3 - 2 * v);
};

// ../宝可梦老虎机/src/ui/OriginalItemFieldView.ts
var hash = (x) => {
  const q = Math.sin(x * 12.9898) * 43758.5453;
  return q - Math.floor(q);
};
var half = (rx, ry, y) => Math.abs(y) / (ry + 0.5) >= 1 ? -1 : Math.floor(rx * Math.sqrt(1 - (Math.abs(y) / (ry + 0.5)) ** 2) + 0.5);
function rims(rx, ry) {
  const outer = [], inner = [];
  for (let y = -ry; y <= ry; y++) {
    const h = half(rx, ry, y);
    if (h < 0) continue;
    if (y === -ry || y === ry) outer.push([y, -h, h * 2 + 1]);
    else {
      const w = Math.max(1, h - Math.min(half(rx, ry, y - 1), half(rx, ry, y + 1)));
      outer.push([y, -h, w], [y, h - w + 1, w]);
      const q = h - w;
      if (q >= 0) {
        if (y === -ry + 1 || y === ry - 1) inner.push([y, -q, q * 2 + 1]);
        else {
          inner.push([y, -q, 1]);
          if (q > 0) inner.push([y, q, 1]);
        }
      }
    }
  }
  return [outer, inner];
}
var OriginalItemFieldView = class {
  constructor(normal, additive) {
    this.normal = normal;
    this.additive = additive;
  }
  block(g, x, y, dx, dy, w = 1) {
    g.fillRect(x + dx * 2, y + dy * 2, w * 2, 2);
  }
  draw(spot, time, born, kind, pulse) {
    const growth = born === void 0 ? 1 : itemPresentationSmooth((time - born) / 0.7);
    if (growth <= 0) return;
    const rx = Math.max(2, Math.floor(spot.rx / 2 * growth + 0.5)), ry = Math.max(1, Math.floor(spot.ry / 2 * growth + 0.5)), x = Math.floor((spot.x - 1) / 2 + 0.5) * 2, y = Math.floor((spot.y - 1) / 2 + 0.5) * 2, g = this.normal, a = this.additive;
    const paint = (col, alpha) => g.fillStyle(col, alpha), block = (dx, dy, w2 = 1) => this.block(g, x, y, dx, dy, w2), ring = (xx, yy, c, alpha, ci, ai = 0) => {
      const [o2, i2] = rims(xx, yy);
      if (ci !== void 0) {
        paint(ci, ai);
        for (const [dy, dx, w2] of i2) block(dx, dy, w2);
      }
      paint(c, alpha);
      for (const [dy, dx, w2] of o2) block(dx, dy, w2);
    };
    if (kind === "circle") {
      const p = pulse ?? 0;
      paint(10509997, 0.22 + 0.1 * p);
      for (let dy = -ry; dy <= ry; dy++) {
        const h2 = half(rx, ry, dy);
        if (h2 >= 0) block(-h2, dy, h2 * 2 + 1);
      }
      ring(Math.floor(rx * 0.58 + 0.5), Math.max(1, Math.floor(ry * 0.58 + 0.5)), 11896311, 0.65 + 0.2 * p);
      ring(rx, ry, 14466303, 0.9 + 0.1 * p, 11896311, 0.5 + 0.15 * p);
      for (let i2 = 0; i2 < 8; i2++) {
        const angle = i2 / 8 * Math.PI * 2 + time * Math.PI * 2 / 16, dx = Math.floor(Math.cos(angle) * rx * 0.79 + 0.5), dy = Math.floor(Math.sin(angle) * ry * 0.79 + 0.5);
        paint(16691184, 0.85 + 0.15 * p);
        block(dx, dy);
        paint(11896311, 0.7 + 0.2 * p);
        block(dx + (i2 % 2 === 0 ? 1 : -1), dy);
      }
      paint(16691184, 0.85 + 0.15 * p);
      block(0, 0);
      paint(11896311, 0.7);
      block(-1, 0);
      block(1, 0);
      block(0, -1);
      block(0, 1);
      return;
    }
    const wave = 0.5 + 0.5 * Math.sin(time * 2 * Math.PI * 0.4), q = pulse === void 0 ? 0 : (time - pulse) / 0.8, boost = pulse !== void 0 && q >= 0 && q <= 1 ? 1 - itemPresentationSmooth(q) : 0;
    paint(45468, 0.2 + 0.04 * wave + 0.1 * boost);
    for (let dy = -ry; dy <= ry; dy++) {
      const h2 = half(rx, ry, dy);
      if (h2 >= 0) block(-h2, dy, h2 * 2 + 1);
    }
    const w = rx * 3.6, h = ry * 3.6, glow = 0.26 + 0.06 * wave + 0.18 * boost;
    a.fillStyle(2357474);
    for (let iy = 0; iy < 32; iy++) for (let ix = 0; ix < 64; ix++) {
      const alpha = 1 - itemPresentationSmooth(Math.hypot((ix + 0.5 - 32) / 32, (iy + 0.5 - 16) / 16));
      if (alpha > 0) a.fillStyle(2357474, alpha * glow).fillRect(x + 1 - w / 2 + ix * w / 64, y + 1 - h / 2 + iy * h / 32, w / 64, h / 32);
    }
    const [o, i] = rims(rx, ry);
    paint(45468, 0.3 + 0.05 * wave + 0.1 * boost);
    for (const [dy, dx, w2] of i) block(dx, dy, w2);
    paint(2357474, 0.78 + 0.06 * wave + 0.16 * boost);
    for (const [dy, dx, w2] of o) block(dx, dy, w2);
    for (let i2 = 1; i2 <= 5; i2++) {
      const p = (time / 2.6 + i2 / 5) % 1, alpha = Math.min(itemPresentationSmooth(p / 0.2), 1 - itemPresentationSmooth((p - 0.6) / 0.4)) * 0.45;
      if (alpha > 0) {
        a.fillStyle(2357474, alpha);
        this.block(a, x, y, Math.floor((hash(i2 * 5.3) - 0.5) * rx * 1.3), Math.floor((hash(i2 * 9.1) - 0.5) * ry) - Math.floor(p * 9));
      }
    }
  }
};
export {
  OriginalItemFieldView
};
