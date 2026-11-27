// Local reference implementation: 宝可梦老虎机/src/game/OriginalCombatDetour.ts.
const truth = (v) => v !== void 0 && v !== null && v !== false;
const n = (v, d = 0) => {
  const x = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isNaN(x) ? d : x;
};
const live = (u) => !!u && u.alive !== false && !truth(u.dying) && (u.hp === void 0 || n(u.hp) > 0);
const groups = (w) => [[w.allies, "ally"], [w.enemies, "enemy"]];
const blockedFields = ["isDecoyDummy", "isTower", "isHusk", "isSoulSplit", "_entryAttackBlocked", "_kb", "_posLerp", "_marshDriveAir", "_collisionWindup", "_collisionDrive", "_collisionDrivePassenger", "_escapeCloakRetreat", "_greatswordRiderMarshLeap", "_starJudgeScaleAirborne", "_spaceWizardExchangeMotion", "_spaceCavalryGravityJump", "_highDemonDrive", "_clawedDemonLeap", "_hellEnforcerExecution", "_hellEnforcerExecutionLock", "_venomMawSwallowed", "_tunnelBusy", "_dimensionalPocket", "riftCenterLane", "starJudgeProjectile", "_watchtower", "_backlineThrustTarget"];
const pass = (u, h) => h.passThrough?.(u) ?? (u.passThrough === true || ["Eye Bat", "\uB208\uC54C\uBC15\uC950", "\uB208\uC54C\uBC15\uC950 (Eye Bat)"].includes(u.kind ?? "") || u.skin === "Eye Bat");
function originalDetourEligible(u, h = {}) {
  return live(u) && !blockedFields.some((k) => truth(u[k])) && (!truth(u._waveSpawnEnemy) || truth(u._enteredBattlefield)) && !pass(u, h);
}
const half = (c, u, s) => s === "enemy" ? c.enemyHalfOf ? Math.max(1, n(c.enemyHalfOf(u), c.enemyHalf)) : c.enemyHalf : c.allyHalf;
const reach = (c, u, s, v, vs) => Math.max(half(c, u, s), half(c, v, vs)) * 1.2 + 4;
function originalDetourClearance(c, u, s, v, vs, px = 0, py = 1) {
  if (s === vs) return Math.max(half(c, u, s), half(c, v, vs)) * 0.5 + 1;
  return Math.abs(px) <= Math.abs(py) ? (c.allyHalf + c.enemyHalf) * 0.35 + 1 : Math.max(4, (n(u._bodyColW, half(c, u, s)) + n(v._bodyColW, half(c, v, vs))) * 0.5 - 4);
}
function bounds(c, u, s, x, y) {
  const size = half(c, u, s);
  let lo = c.top + size, hi = c.bot - size;
  if (hi < lo) lo = hi = (c.top + c.bot) * 0.5;
  return [y >= lo - 0.01 && y <= hi + 0.01 && (c.minX === void 0 || x >= c.minX - 0.01) && (c.maxX === void 0 || x <= c.maxX + 0.01), lo, hi];
}
function originalDetourBlocker(w, c, u, s, dx, dy, h = {}) {
  let best, side, distance;
  for (const [list, vs] of groups(w)) for (const v of list) {
    if (v === u || !live(v) || truth(v._venomMawSwallowed) || v === u.target && !(u._lizardBruteMarshDriveReady === true && u._lizardBruteSetupGaveUp !== v) || h.acrossRift?.(u, v) || pass(v, h)) continue;
    const x = n(v.x) - n(u.x), y = n(v.y) - n(u.y), along = x * dx + y * dy;
    if (along > -1 && along <= reach(c, u, s, v, vs) && Math.abs(x * -dy + y * dx) < originalDetourClearance(c, u, s, v, vs, -dy, dx) + 1 && (distance === void 0 || along < distance)) {
      best = v;
      side = vs;
      distance = along;
    }
  }
  return [best, side];
}
function originalDetourSide(w, c, u, s, v, vs, dx, dy, h = {}, forced) {
  const px = -dy, py = dx, clear = originalDetourClearance(c, u, s, v, vs, px, py), relative = (n(u.x) - n(v.x)) * px + (n(u.y) - n(v.y)) * py, target = u.target, radius = reach(c, u, s, v, vs) + 8;
  let best, bestScore;
  for (const side of [-1, 1]) {
    if (forced !== void 0 && side !== forced) continue;
    const offset = side * clear - relative, x = n(u.x) + px * offset, y = n(u.y) + py * offset, [inside, lo, hi] = bounds(c, u, s, x, y);
    let score = inside && (h.staysOnBank?.(u, x, y) ?? true) ? 0 : 100;
    if (relative * side >= 1) score -= 4;
    if (target && target !== v && truth(target.x) && truth(target.y) && ((target.x - n(u.x)) * px + (target.y - n(u.y)) * py) * side > 2) score -= 2;
    if (Math.abs(px) <= Math.abs(py)) score -= 0.01 * (py * side > 0 ? hi - n(u.y) : n(u.y) - lo);
    for (const [list, otherSide] of groups(w)) for (const other of list) {
      if (other === u || other === v || !live(other) || h.acrossRift?.(u, other) || pass(other, h)) continue;
      const along = (n(other.x) - n(u.x)) * dx + (n(other.y) - n(u.y)) * dy;
      if (along > -4 && along < radius && Math.abs((n(other.x) - x) * px + (n(other.y) - y) * py) < originalDetourClearance(c, u, s, other, otherSide, px, py)) score += 10;
    }
    if (score < 100 && (bestScore === void 0 || score < bestScore)) {
      best = side;
      bestScore = score;
    }
  }
  return [best, clear];
}
function beginOriginalCombatDetour(w) {
  const frame = n(w._detourFrame) + 1;
  w._detourFrame = frame;
  for (const [list] of groups(w)) for (const u of list) {
    const shown = u._detourShown;
    if (truth(shown)) {
      delete u._detourShown;
      if (u.anim?.name === "idle") {
        u.anim.frame = shown.frame;
        u.anim.t = shown.t;
        u.anim.name = "walk";
      }
    }
    if (w.mode === "battle") {
      u._detourF = frame;
      u._detourX0 = u.x;
      u._detourY0 = u.y;
    }
  }
}
function midOriginalCombatDetour(w) {
  for (const [list] of groups(w)) for (const u of list) if (u._detourF === w._detourFrame) {
    u._detourX1 = u.x;
    u._detourY1 = u.y;
  }
}
function cancel(u) {
  delete u._detour;
  u._detourCool = 0.25;
}
function update(w, c, u, s, dt, smooth, h) {
  const x0 = u._detourX0, y0 = u._detourY0, x1 = u._detourX1, y1 = u._detourY1;
  delete u._detourX1;
  delete u._detourY1;
  const ix = n(x1) - n(x0), iy = n(y1) - n(y0), len = Math.sqrt(ix * ix + iy * iy);
  if (!truth(x0) || !truth(x1) || u.anim?.name !== "walk" || !originalDetourEligible(u, h)) {
    u._detourProg = 1;
    u._detourHeld = 0;
    delete u._detourWait;
    delete u._detour;
    return;
  }
  u._detourLen = len;
  if (len < 1e-3) {
    u._detourProg = n(u._detourProg, 1) * (1 - smooth);
    delete u._detour;
    if (n(u._detourProg) < 0.6) {
      u._detourHeld = n(u._detourHeld) + dt;
      if (n(u._detourHeld) >= 0.15) u._detourWait = true;
    }
    return;
  }
  const dx = ix / len, dy = iy / len, progress = ((n(u.x) - n(x0)) * dx + (n(u.y) - n(y0)) * dy) / len, previous = n(u._detourProg, 1);
  u._detourProg = previous + (progress - previous) * smooth;
  u._detourCool = Math.max(0, n(u._detourCool) - dt);
  const stalled = n(u._detourProg) < 0.6;
  if (stalled) u._detourHeld = n(u._detourHeld) + dt;
  else {
    u._detourHeld = 0;
    delete u._detourWait;
  }
  const r = u._detour;
  if (r) {
    const v2 = r.blocker;
    r.t += dt;
    if (!live(v2) || r.t > 4) {
      cancel(u);
      return;
    }
    const rx = n(v2.x) - n(u.x), ry = n(v2.y) - n(u.y), along = rx * r.dx + ry * r.dy;
    if (along < -1) {
      u._detourCool = 0.25;
      u._detourHeld = 0;
      delete u._detour;
      return;
    }
    if (along > reach(c, u, s, v2, r.vs) * 1.5 || dx * r.dx + dy * r.dy < 0.5) {
      u._detourHeld = 0;
      delete u._detour;
      return;
    }
    const lateral = -(rx * r.px + ry * r.py) * r.side, remaining = r.clear - lateral;
    if (remaining > 0) {
      const step = Math.min(remaining, len) * r.side, oldX = n(u.x), oldY = n(u.y);
      let x = oldX + r.px * step, y = oldY + r.py * step;
      const [, lo, hi] = bounds(c, u, s, x, y);
      y = Math.max(lo, Math.min(hi, y));
      if (c.minX !== void 0) x = Math.max(Math.min(c.minX, oldX), x);
      if (c.maxX !== void 0) x = Math.min(Math.max(c.maxX, oldX), x);
      u.x = x;
      u.y = y;
      if (lateral > r.best + 0.5) {
        r.stall = 0;
        r.best = lateral;
      } else r.stall += dt;
      if (Math.abs(x - oldX) + Math.abs(y - oldY) < 0.01 || r.stall > 0.45) {
        const flip = lateral < r.clear * 0.75 && !r.flipped ? originalDetourSide(w, c, u, s, v2, r.vs, r.dx, r.dy, h, -r.side)[0] : void 0;
        if (lateral >= r.clear * 0.75) {
          r.stall = 0;
          r.clear = lateral;
        } else if (flip !== void 0) {
          r.side = flip;
          r.flipped = true;
          r.best = -(rx * r.px + ry * r.py) * flip;
          r.stall = 0;
        } else {
          cancel(u);
          if (stalled) {
            u._detourWait = true;
            u._detourRetry = 0.6;
          }
        }
      }
    } else if (stalled) {
      r.held = n(r.held) + dt;
      if (r.held > 0.3) {
        u._detourCool = 0;
        u._detourHeld = 0;
        delete u._detour;
      }
    } else r.held = 0;
    return;
  }
  if (truth(u._detourWait)) {
    u._detourRetry = n(u._detourRetry) - dt;
    if (n(u._detourRetry) > 0) return;
  }
  if (n(u._detourCool) > 0) return;
  const held = n(u._detourHeld) >= 0.15, [v, vs] = originalDetourBlocker(w, c, u, s, dx, dy, h);
  if (v && vs && (held || vs !== s)) {
    const [side, clear] = originalDetourSide(w, c, u, s, v, vs, dx, dy, h);
    if (side !== void 0) {
      u._detour = { stall: 0, t: 0, blocker: v, vs, side, clear, dx, dy, px: -dy, py: dx, best: ((n(u.x) - n(v.x)) * -dy + (n(u.y) - n(v.y)) * dx) * side };
      delete u._detourWait;
      return;
    }
  }
  if (held) {
    u._detourWait = true;
    u._detourRetry = 0.6;
  }
}
function finishOriginalCombatDetour(w, dt, c, h = {}) {
  if (w.mode !== "battle" || dt <= 0) return;
  const smooth = Math.min(1, dt / 0.12);
  for (const [list, side] of groups(w)) for (const u of list) if (u._detourF === w._detourFrame) update(w, c, u, side, dt, smooth, h);
}
function presentOriginalCombatDetour(w, delta, idle) {
  if (w.mode !== "battle") return;
  const dt = Math.max(0, n(delta));
  for (const [list, side] of groups(w)) for (const u of list) {
    const a = u.anim, stuck = u._detourF === w._detourFrame && Math.abs(n(u.x) - n(u._detourX0)) + Math.abs(n(u.y) - n(u._detourY0)) < Math.max(0.05, n(u._detourLen) * 0.4);
    if (truth(u._detourWait) && stuck && n(u._detourProg, 1) < 0.6 && a?.name === "walk" && live(u)) {
      const spec = idle(u, side);
      if (!spec) continue;
      const frames = Math.max(1, Math.floor(n(spec.frames, 1))), speed = Math.max(0.01, n(spec.speed, 0.15)), clock = u._detourIdle ?? { t: 0, frame: 1 };
      u._detourIdle = clock;
      clock.t += dt;
      while (clock.t >= speed) {
        clock.t -= speed;
        clock.frame = clock.frame % frames + 1;
      }
      if (clock.frame > frames) clock.frame = 1;
      u._detourShown = { frame: a.frame, t: a.t };
      a.name = "idle";
      a.frame = clock.frame;
      a.t = clock.t;
    } else if (!truth(u._detourWait)) delete u._detourIdle;
  }
}
export {
  beginOriginalCombatDetour,
  finishOriginalCombatDetour,
  midOriginalCombatDetour,
  originalDetourBlocker,
  originalDetourClearance,
  originalDetourEligible,
  originalDetourSide,
  presentOriginalCombatDetour
};
