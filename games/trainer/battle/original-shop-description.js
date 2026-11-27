const close = /* @__PURE__ */ new Set([...".\u3002,\uFF0C\u3001!\uFF01?\uFF1F;\uFF1B:\uFF1A%\uFF05\u2030)]}\uFF09\uFF3D\uFF5D\u3009\u300B\u300D\u300F\u3011\u3015\u3017\u3019\u301B\u2019\u201D\xBB\u2026"]);
const open = /* @__PURE__ */ new Set([..."([{\uFF08\uFF3B\uFF5B\u3008\u300A\u300C\u300E\u3010\u3014\u3016\u3018\u301A\u2018\u201C\xAB"]);
const last = (s) => [...s].at(-1) ?? "";
const icon = /^\{[\w_-]+\.png\}/, number = /^[+-]?\d+(?:[,.]\d+)*%?/, counter = /^\s*[个個次波名枚项項格点點层層秒]/;
function originalShopWrapUnits(text, bindNumberWord = false) {
  const units = [];
  let rest = text;
  while (rest) {
    let token = rest.match(icon)?.[0];
    if (token) token += rest.slice(token.length).match(/^\s*[+-]?\d+(?:[,.]\d+)*%?/)?.[0] ?? "";
    else {
      const quantity = rest.match(number)?.[0];
      token = quantity ?? [...rest][0];
      if (quantity && bindNumberWord) token += rest.slice(token.length).match(counter)?.[0] ?? "";
    }
    const previous = units.at(-1);
    if (previous && (close.has(token) || open.has(last(previous)))) units[units.length - 1] += token;
    else units.push(token);
    rest = rest.slice(token.length);
  }
  return units;
}
function originalShopWrapText(text, width, measure, bindNumberWord = false) {
  width = Math.max(1, width);
  const lines = [];
  for (const paragraph of text.split("\n")) {
    const words = [];
    for (const word of paragraph.match(/\S+/g) ?? []) {
      const previous = words.at(-1);
      if (previous && ([...word].every((c) => close.has(c)) || open.has(last(previous)))) words[words.length - 1] += word;
      else if (previous && (/\{[\w_-]+\.png\}$/.test(previous) && /^[+-]?\d/.test(word) || bindNumberWord && /\d%?$/.test(previous) && counter.test(word))) words[words.length - 1] += " " + word;
      else words.push(word);
    }
    let line = "";
    for (const word of words) {
      const candidate = line ? line + " " + word : word;
      if (measure(candidate) <= width) {
        line = candidate;
        continue;
      }
      const eastAsian = measure(word) > width && [...word].some((c) => {
        const cp = c.codePointAt(0);
        return cp >= 12288 && cp < 40960;
      });
      if (eastAsian) {
        if (line) line += " ";
        for (const unit of originalShopWrapUnits(word, bindNumberWord)) {
          if (line && measure(line + unit) > width) {
            const trimmed = line.replace(/ +$/, "");
            if (trimmed) lines.push(trimmed);
            line = "";
          }
          line += unit;
        }
      } else {
        if (line) lines.push(line);
        line = "";
        if (measure(word) <= width) line = word;
        else for (const unit of originalShopWrapUnits(word, bindNumberWord)) {
          if (line && measure(line + unit) > width) {
            lines.push(line);
            line = "";
          }
          line += unit;
        }
      }
    }
    if (line || !words.length) lines.push(line);
  }
  return lines;
}
const originalShopRevealUnits = (text) => text.match(/\{[\w_-]+\.png\}|[\s\S]/gu) ?? [];
const round = (x) => Math.floor(x + 0.5), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function originalShopDescriptionPlan(previous, o) {
  const scale = o.scale ?? 1, gap = o.lineGapPx ?? 0, cps = o.typeCharsPerSec ?? 0, ink = o.inkBottomPx ?? 4, whole = o.wholeLines === true;
  let s = previous;
  if (!s || s.key !== o.key || s.text !== o.text || s.font !== o.font || s.width !== o.width || s.height !== o.height || s.scale !== scale || s.gap !== gap || s.cps !== cps || s.inkBottom !== ink || s.whole !== whole) {
    const lines2 = o.text.split("\n").flatMap((p) => o.wrap(p, o.width)), units = lines2.map(originalShopRevealUnits), lineStep = Math.max(1, round(o.fontHeight * scale + gap));
    const contentHeight = Math.max(0, (lines2.length - 1) * lineStep + o.fontHeight * scale + ink * scale), bottom = o.fontHeight * scale + ink * scale;
    const lineCount = whole ? Math.max(1, Math.floor((o.height - bottom) / lineStep) + 1) : void 0, viewHeight = whole ? Math.min(o.height, (lineCount - 1) * lineStep + bottom) : o.height, overflow = Math.max(0, Math.ceil(contentHeight - viewHeight));
    const visibleUnits = units.reduce((sum, u, i) => o.height <= i * lineStep ? sum : sum + u.length + 1, 0);
    s = { key: o.key, text: o.text, font: o.font, width: o.width, height: o.height, scale, gap, cps, inkBottom: ink, whole, started: o.now, lines: lines2, units, lineStep, contentHeight, viewHeight, lineCount, overflow, revealDelay: overflow === 0 && cps > 0 ? visibleUnits / cps : 0, alpha: 1, offset: 0, lastDraw: o.now };
  }
  if (o.manual) s.manualOffset = clamp(o.offset ?? 0, 0, s.overflow);
  const elapsed = Math.max(0, o.now - s.started);
  let offset = 0, alpha = 1;
  if (s.manualOffset !== void 0) offset = s.manualOffset;
  else if (s.overflow > 0) {
    const top = o.topHoldSec ?? 0.85, bottom = o.bottomHoldSec ?? 1.65, fade = Math.max(0.01, o.resetFadeSec ?? 0.22), initialRamp = Math.max(0.01, o.rampSec ?? 0.4), travel = Math.max(0.9, s.overflow / Math.max(1, o.speedPxPerSec ?? 18) + initialRamp), ramp = Math.min(initialRamp, travel * 0.5), speed = s.overflow / (travel - ramp), cycle = top + travel + bottom + 2 * fade, phase = Math.max(0, elapsed - s.revealDelay) % cycle;
    if (phase < top) offset = 0;
    else if (phase < top + travel) {
      const t = phase - top;
      if (t < ramp) {
        const q = t / ramp;
        offset = speed * ramp * (q ** 3 - 0.5 * q ** 4);
      } else if (travel - ramp < t) {
        const q = (travel - t) / ramp;
        offset = s.overflow - speed * ramp * (q ** 3 - 0.5 * q ** 4);
      } else offset = speed * (t - ramp * 0.5);
    } else if (phase < top + travel + bottom) offset = s.overflow;
    else if (phase < cycle - fade) {
      offset = s.overflow;
      alpha = (cycle - fade - phase) / fade;
    } else alpha = (phase - (cycle - fade)) / fade;
  }
  s.offset = round(offset);
  s.alpha = alpha;
  s.lastDraw = o.now;
  let budget = s.overflow === 0 && cps > 0 ? Math.floor(elapsed * cps) : Infinity;
  const lines = [];
  for (let i = 0; i < s.lines.length && budget > 0; i++) {
    const y = i * s.lineStep - s.offset, visible = whole ? -s.lineStep < y && y < s.lineCount * s.lineStep : -1 <= y + s.lineStep && y < o.height;
    if (visible) lines.push({ text: s.units[i].length <= budget ? s.lines[i] : s.units[i].slice(0, budget).join(""), y });
    budget -= s.units[i].length + 1;
  }
  return { state: s, lines, alpha, clip: { x: -1, y: -1, w: o.width + 2, h: s.viewHeight + 1 } };
}
function originalShopDescriptionWheel(s, delta) {
  if (!s || s.overflow <= 0 || delta === 0) return false;
  s.manualOffset = clamp((s.manualOffset ?? s.offset ?? 0) - delta * s.lineStep * 2, 0, s.overflow);
  s.offset = round(s.manualOffset);
  s.alpha = 1;
  return true;
}
export {
  originalShopDescriptionPlan,
  originalShopDescriptionWheel,
  originalShopRevealUnits,
  originalShopWrapText,
  originalShopWrapUnits
};
