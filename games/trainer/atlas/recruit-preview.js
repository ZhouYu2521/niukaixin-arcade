(() => {
  // <define:recruitFeet>
  var define_recruitFeet_default = { "1": 6, "4": 7, "7": 6, "16": 7, "21": 6, "37": 6, "41": 1, "43": 6, "46": 8, "54": 7, "58": 6, "60": 6, "63": 3, "69": 7, "72": 6, "79": 7, "84": 8, "86": 7, "90": 6, "96": 7, "98": 8, "102": 10, "114": 8, "116": -1, "118": 6, "120": 8, "123": 8, "129": 9, "131": 13, "132": 8, "138": 5, "140": 7, "142": 3, "144": 3, "145": 2, "146": 1, "147": 11, "150": 7, "151": 2 };

  // homepage/dist/battle/forest-slot-audio.js
  var samples = /* @__PURE__ */ new Map();
  var context;
  var paused = false;
  var sampleRoot = "../original/src/audio/";
  var sampleSettings = {
    leversound: { boost: 1.5, gain: 1.1 },
    rolling: { boost: 1.65, gain: 0.9 },
    rollingfast: { gain: 1.3 },
    // The reel-stop event supplies its own gain, overriding the sample's default.
    reelstop: { boost: 1.45, gain: 1 },
    greedytailstop: { gain: 1 },
    stamp: { gain: 1 },
    countTick: { path: "ui/buttonhover1.wav" },
    pickClick: { path: "ui/buttonclick1.wav", gain: 1 },
    unitEntering: { path: "battlefield/footstep/unitentering.wav", boost: 1.1, gain: 0.8 },
    unitHover: { path: "battlefield/units/unithover.wav", boost: 1.5, gain: 1.6 },
    unitLift: { path: "battlefield/footstep/drop.ogg", boost: 3.6, gain: 2.6 },
    absorb: { path: "battlefield/units/unitabsorbption.wav", gain: 0.7 * 0.85 },
    battleStart: { path: "ui/battlestart.mp3", gain: 0.6 },
    battleVictory: { path: "battlefield/footstep/victory.wav", gain: 0.4 },
    battleDefeat: { path: "battlefield/footstep/defeat.wav", gain: 0.3 },
    vanguardDrum: { path: "battlefield/items/Vanguard Drum.wav", gain: 1 }
  };
  function volume() {
    try {
      return Math.max(0, Math.min(1, Number(localStorage.getItem("dugou.volume.1") ?? 100) / 100));
    } catch {
      return 1;
    }
  }
  function sample(name) {
    if (!samples.has(name)) {
      const path = sampleSettings[name]?.path ?? "slotmachine/" + name + ".wav";
      const pending = fetch(sampleRoot + path).then((r) => {
        if (!r.ok) throw Error(name);
        return r.arrayBuffer();
      }).then((bytes) => context.decodeAudioData(bytes)).then((buffer) => {
        const boost = sampleSettings[name]?.boost;
        if (boost) for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
          const pcm = buffer.getChannelData(channel);
          for (let i = 0; i < pcm.length; i++) pcm[i] = Math.min(1, Math.max(-1, pcm[i] * boost));
        }
        return buffer;
      }).catch(() => {
        samples.delete(name);
        return null;
      });
      samples.set(name, pending);
    }
    return samples.get(name);
  }
  function prepareWinSound(extraSamples = [], root = sampleRoot) {
    sampleRoot = root;
    if (!volume()) return;
    try {
      context ??= new AudioContext();
      if (context.state === "suspended") context.resume().catch(() => {
      });
      if (!samples.has("custom_win")) {
        const buffer = context.createBuffer(1, Math.floor(0.35 * 44100), 44100), pcm = buffer.getChannelData(0);
        for (let i = 0; i < pcm.length; i++) {
          const t = i / 44100, u = t - 0.08, w = 2 * Math.PI;
          pcm[i] = 0.65 * (t < 0.08 ? Math.exp(-22 * t) * Math.sin(w * 523 * t) : Math.exp(-14 * u) * (0.85 * Math.sin(w * 659 * u) + 0.15 * Math.sin(w * 1318 * u)));
        }
        samples.set("custom_win", Promise.resolve(buffer));
      }
      for (const key of ["win", "reelstop", ...extraSamples]) sample(key);
    } catch {
    }
  }
  var playing = /* @__PURE__ */ new Map();
  var requests = /* @__PURE__ */ new Map();
  var leverStart;
  async function slotSound(name, pitch = 1, loop = false, volumeMul = 1, voice = name) {
    if (paused || !context || !volume()) return;
    const token = (requests.get(voice) || 0) + 1;
    requests.set(voice, token);
    const pending = sample(name);
    if (loop && leverStart) await leverStart;
    const buffer = await pending;
    if (!buffer || paused || requests.get(voice) !== token || context.state !== "running" || !volume()) return;
    const source = context.createBufferSource(), gain = context.createGain();
    const coefficient = (sampleSettings[name]?.gain ?? 0.68) * volumeMul;
    source.loop = loop;
    source.buffer = buffer;
    source.playbackRate.value = pitch;
    gain.gain.value = volume() * coefficient;
    playing.get(voice)?.source.stop();
    playing.set(voice, { source, gain, coefficient });
    source.connect(gain);
    gain.connect(context.destination);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (playing.get(voice)?.source === source) playing.delete(voice);
    };
    source.start(0, name === "absorb" ? 0.35 : 0);
  }
  function stopSlotSound(name) {
    requests.set(name, (requests.get(name) || 0) + 1);
    playing.get(name)?.source.stop();
  }
  function stopSlotSounds(keepVoice) {
    for (const key of requests.keys()) if (key !== keepVoice) stopSlotSound(key);
  }

  // homepage/dist/battle/forest-win.js
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");
  var grades = ["normal", "advanced", "rare", "special", "legendary", "prism"];
  var tones = { normal: 0, advanced: 65, rare: 165, special: 275, legendary: 0, prism: 240 };
  var cues = { rare: "winrare", special: "winrare", legendary: "winlegend", prism: "winprism" };
  var flight = 520;
  var contact = 115;
  var baseReveal = { flash: 200, sweep: 350, settle: 250, hold: 0 };
  var rareReveal = { flash: 240, sweep: 500, settle: 360, hold: 250 };
  var revealTiming = {
    normal: baseReveal,
    advanced: baseReveal,
    rare: rareReveal,
    special: rareReveal,
    legendary: { flash: 280, sweep: 460, settle: 360, hold: 350 },
    prism: { ...baseReveal, hold: 400 }
  };
  var cleanup;
  function stopWin(resetMachine = true, keepVoice) {
    cleanup?.();
    cleanup = void 0;
    if (resetMachine) stopSlotSounds(keepVoice);
    else for (const cue of ["win", "custom_win", "winrare", "winlegend", "winprism"]) stopSlotSound(cue);
  }
  function showWin(images, lines, grid, recruits, clock, jackpot, revealJackpot, onArrival) {
    stopWin(false);
    if (!lines.length) return;
    const board2 = images[0].closest("#board"), bounds = board2.getBoundingClientRect();
    const art = (board2.closest("[data-assets]")?.dataset.assets ?? "forest/") + "recruit/";
    const overlay = document.createElement("div");
    overlay.className = "win-overlay";
    overlay.setAttribute("aria-hidden", "true");
    board2.append(overlay);
    const stage = document.createElement("div");
    Object.assign(stage.style, { position: "absolute", inset: "0 auto auto 0", transformOrigin: "0 0", transform: "scale(" + board2.offsetWidth / 792 + ")" });
    overlay.append(stage);
    function point(node, foot = false) {
      const rect = node.getBoundingClientRect(), scale = 792 / bounds.width;
      return { x: (rect.left + rect.width / 2 - bounds.left) * scale, y: ((foot ? rect.bottom : rect.top + rect.height / 2) - bounds.top) * scale };
    }
    const cells = images.map((img) => point(img)), origin = point(images[4]);
    const animations = [], events = [], bodyLights = [];
    let duration = 0, raf, arrival = onArrival, prize = jackpot ? revealJackpot : null;
    const still = reduced.matches;
    function at(time, action) {
      events.push({ time, action });
    }
    function animate(node, keys, start, length, fill = "none") {
      const anim = node.animate(keys, { delay: start, duration: length, fill });
      anim.pause();
      anim.currentTime = 0;
      animations.push(anim);
      duration = Math.max(duration, start + length);
    }
    function visual(className, x, y, size) {
      const el = document.createElement("span");
      el.className = className;
      Object.assign(el.style, { position: "absolute", display: "block", left: x - size / 2 + "px", top: y - size / 2 + "px", width: size + "px", height: size + "px", opacity: 0, imageRendering: "pixelated" });
      stage.append(el);
      return el;
    }
    function sheet(name, pos, start, size, grade = "normal", length = 800) {
      const el = visual("recruit-" + name, pos.x, pos.y, size);
      el.style.backgroundImage = 'url("' + art + name + '.png")';
      el.style.backgroundSize = "500% 500%";
      const frames = Array.from({ length: 21 }, (_, i) => ({
        opacity: 1,
        backgroundPosition: i % 5 * 25 + "% " + Math.floor(i / 5) * 25 + "%",
        easing: "steps(1,end)",
        transform: name === "open" ? "translateY(" + -12 * Math.min(1, i / 5) + "px)" : "none",
        filter: "hue-rotate(" + ((tones[grade] ?? 0) + (grade === "prism" ? i * 10 : 0)) + "deg)"
      }));
      animate(el, frames, start, length);
    }
    function caption(label, start, length) {
      const el = visual("recruit-payout-label", origin.x, origin.y + 111, 180);
      Object.assign(el.style, { height: "auto", top: origin.y + 111 + "px", textAlign: "center", color: "#fff1ae", font: "900 15px/1.1 system-ui", textShadow: "1px 2px #623c46, -1px -1px #623c46" });
      el.textContent = label;
      animate(el, [{ opacity: 1 }, { opacity: 1, offset: 0.83 }, { opacity: 0 }], start, length);
    }
    function coreIcon(key, dest, start) {
      const icon = board2.querySelector('[data-core="' + key + '"] img');
      if (!icon) return;
      const from = point(icon), el = visual("recruit-core", from.x, from.y, 27);
      el.style.background = 'url("' + icon.src + '") center / contain no-repeat';
      animate(el, [{ opacity: 1, transform: "translate(0,0)" }, { opacity: 1, offset: 0.75, transform: "translate(" + (dest.x - from.x) + "px," + (dest.y - from.y) + "px)" }, { opacity: 0, transform: "translate(" + (dest.x - from.x) + "px," + (dest.y - from.y) + "px)" }], start, 340);
    }
    let beamLayer;
    function descent(grade, dest, open) {
      const field = board2.querySelector("#actors");
      if (!beamLayer) {
        beamLayer = document.createElement("div");
        beamLayer.setAttribute("aria-hidden", "true");
        Object.assign(beamLayer.style, {
          position: "absolute",
          pointerEvents: "none",
          overflow: "hidden",
          left: field.offsetLeft + "px",
          top: field.offsetTop + "px",
          width: field.offsetWidth + "px",
          height: field.offsetHeight + "px"
        });
        field.before(beamLayer);
      }
      const rect = field.getBoundingClientRect(), scale = board2.offsetWidth / 792;
      const x = (dest.x - (rect.left - bounds.left) * 792 / bounds.width) * scale;
      const y = (dest.y - (rect.top - bounds.top) * 792 / bounds.width) * scale;
      const height = y * 192 / 131, width = (grade === "prism" ? 144 : 156) * scale;
      const el = document.createElement("span");
      el.className = "recruit-descent " + grade;
      Object.assign(el.style, {
        position: "absolute",
        opacity: 0,
        left: x - width / 2 + "px",
        top: y - height * 155 / 192 + "px",
        width: width + "px",
        height: height + "px",
        imageRendering: "pixelated",
        background: 'url("' + art + grade + '-beam.png") 0 0 / 1000% 500% no-repeat'
      });
      beamLayer.append(el);
      const lead = grade === "prism" ? 240 : 260, tail = grade === "prism" ? 1800 : 1630;
      function playSheet(node, columns, hitFrame, windup2) {
        const rows = Math.ceil(41 / columns);
        node.style.backgroundSize = columns * 100 + "% " + rows * 100 + "%";
        const frames = Array.from({ length: 41 }, (_, i) => ({
          offset: (i <= hitFrame ? windup2 * i / hitFrame : windup2 + tail * (i - hitFrame) / (40 - hitFrame)) / (windup2 + tail),
          opacity: 1,
          easing: "steps(1,end)",
          backgroundPosition: i % columns * 100 / (columns - 1) + "% " + Math.floor(i / columns) * 100 / (rows - 1) + "%"
        }));
        animate(node, frames, open - windup2, windup2 + tail);
      }
      playSheet(el, 10, 6, lead);
      const windup = grade === "prism" ? 1250 : 920;
      const wheel = document.createElement("span"), size = 288 * scale;
      Object.assign(wheel.style, {
        position: "absolute",
        opacity: 0,
        left: x - size / 2 + "px",
        top: y - size * 82 / 144 + "px",
        width: size + "px",
        height: size + "px",
        imageRendering: "pixelated",
        mixBlendMode: "plus-lighter",
        background: 'url("' + art + grade + '-landing.png") 0 0 no-repeat'
      });
      beamLayer.append(wheel);
      playSheet(wheel, 7, 8, windup);
      const dim = grade === "prism" ? "rgba(24,32,52,.24)" : "rgba(24,32,52,.20)";
      const total = windup + tail;
      animate(beamLayer, [
        { backgroundColor: "transparent" },
        { backgroundColor: dim, offset: 150 / total },
        { backgroundColor: dim, offset: windup / total },
        { backgroundColor: "transparent" }
      ], open - windup, total);
    }
    function prismSheen(pic, open, timing) {
      const light = document.createElement("span");
      light.setAttribute("aria-hidden", "true");
      Object.assign(light.style, {
        position: "absolute",
        inset: 0,
        zIndex: 3,
        opacity: 0,
        pointerEvents: "none",
        maskImage: pic.style.backgroundImage,
        maskSize: pic.style.backgroundSize,
        maskRepeat: "no-repeat",
        background: 'url("' + art + 'prism-sheen.png") 0 0 / 500% 500% no-repeat',
        imageRendering: "pixelated"
      });
      pic.append(light);
      const length = timing.flash + timing.sweep + timing.settle;
      bodyLights.push({ pic, light, start: open, end: open + length });
      animate(light, Array.from({ length: 21 }, (_, i) => ({
        opacity: 1,
        easing: "steps(1,end)",
        offset: (i < 3 ? timing.flash * i / 3 : i < 14 ? timing.flash + timing.sweep * (i - 3) / 11 : timing.flash + timing.sweep + timing.settle * (i - 14) / 6) / length,
        backgroundPosition: i % 5 * 25 + "% " + Math.floor(i / 5) * 25 + "%"
      })), open, length);
      animate(pic, [
        { filter: "brightness(1.18) drop-shadow(0 0 2px #e5adff)" },
        { filter: "brightness(1.1) drop-shadow(0 0 2px #84e9ff)", offset: 0.44 },
        { filter: "none" }
      ], open, length);
    }
    function throwBall(unit, start) {
      const actor = board2.querySelector('#actors [data-slot="' + unit.slot + '"]');
      if (!actor) return;
      const foot = point(actor, true), pic = actor.querySelector(".pokemon-sprite");
      const open = start + flight + contact, dest = { x: foot.x, y: foot.y - 10 };
      if (unit.grade === "prism" || unit.grade === "legendary") descent(unit.grade, dest, open);
      const ball = visual("recruit-ball", origin.x, origin.y, 52);
      ball.style.background = 'url("' + art + 'ball.png") center / contain no-repeat';
      const keys = [];
      const dx = dest.x - origin.x, dy = dest.y - origin.y;
      const height = Math.min(90, Math.max(42, Math.abs(dx) * 0.17));
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        keys.push({ offset: t * flight / (flight + contact), opacity: 1, transform: "translate(" + dx * t + "px," + (dy * t - 4 * height * t * (1 - t)) + "px) rotate(" + Math.round(360 * t) + "deg)" });
      }
      const landed = "translate(" + dx + "px," + dy + "px) ";
      keys.push(
        { offset: (flight + 32) / (flight + contact), opacity: 1, transform: landed + "scale(1.36,.59)" },
        { offset: 0.96, opacity: 1, transform: landed + "scale(.97,1.08)", filter: "brightness(1.7)" },
        { offset: 1, opacity: 1, transform: landed + "scale(1)", filter: "brightness(3)" }
      );
      animate(ball, keys, start, flight + contact);
      const rank = grades.indexOf(unit.grade), size = 95 + Math.max(0, rank) * 7;
      if (unit.grade !== "legendary" && unit.grade !== "prism") sheet("open", dest, open, size, unit.grade);
      const timing = revealTiming[unit.grade] ?? baseReveal;
      const length = timing.flash + timing.sweep + timing.settle;
      const flashEnd = timing.flash / length, sweepEnd = (timing.flash + timing.sweep) / length;
      animate(
        actor,
        [{ opacity: 0 }, { opacity: 0.4, offset: flashEnd }, { opacity: 1, offset: sweepEnd }, { opacity: 1 }],
        open,
        length,
        "backwards"
      );
      if (pic && unit.grade === "prism") prismSheen(pic, open, timing);
      else if (pic) animate(pic, [
        { filter: "brightness(0) invert(1)" },
        { filter: "brightness(1.45)", offset: flashEnd },
        { filter: "brightness(1.05)", offset: sweepEnd },
        { filter: "none" }
      ], open, length);
      if (unit.grade === "prism") at(open - 460, () => slotSound(cues.prism));
      at(open, () => {
        slotSound("unitEntering");
        if (unit.grade !== "prism" && cues[unit.grade]) slotSound(cues[unit.grade]);
        arrival?.();
        arrival = null;
      });
    }
    let next = 0;
    const jackpotLine = jackpot ? Math.max(0, lines.findLastIndex((line) => line[0] % 3 !== line[1] % 3)) : -1;
    lines.forEach((line, i) => {
      const start = next, group = recruits[i] ?? [];
      const best = group.reduce((g, u) => grades.indexOf(u.grade) > grades.indexOf(g) ? u.grade : g, "normal");
      if (i === jackpotLine) {
        at(start, () => {
          prize?.();
          prize = null;
        });
        if (!still) {
          const eyes = [{ x: origin.x - 27, y: origin.y - 145 }, { x: origin.x + 28, y: origin.y - 145 }];
          for (const eye of eyes) sheet("open", eye, start, 48, "legendary", 560);
          const banner = visual("recruit-jackpot", origin.x, origin.y - 187, 180);
          Object.assign(banner.style, { top: origin.y - 190 + "px", height: "auto", textAlign: "center", font: "900 24px/1 system-ui", color: "#ffe593", textShadow: "2px 2px #854057,-2px -1px #854057" });
          banner.textContent = "JACKPOT!";
          animate(banner, [
            { opacity: 0, transform: "scale(.8)" },
            { opacity: 1, transform: "scale(1.1)", offset: 0.08 },
            { opacity: 1, transform: "scale(1)", offset: 0.18 },
            { opacity: 1, offset: 0.85 },
            { opacity: 0 }
          ], start, 2300);
        }
      }
      if (still) {
        for (const index of line) animate(images[index], [{ filter: "brightness(1.25)" }, { filter: "brightness(1.25)" }], 0, 750);
        return;
      }
      at(start, () => {
        slotSound("win", 1 + 0.06 * i);
        if (best === "normal" || best === "advanced") slotSound("custom_win", best === "advanced" ? 1.15 : 1);
      });
      if (i === jackpotLine || i > 0) caption(i === jackpotLine ? "\u6EE1\u76D8\u5927\u5956\uFF01" : i + 1 + " \u7EBF\u8FDE\u4E2D", start, 850);
      function lightLine(when, grade) {
        line.forEach((index, j) => {
          const beat = when + j * 56;
          sheet("line", cells[index], beat, 96, grade, 590);
          animate(images[index], [{ scale: "1" }, { scale: "1.14", offset: 0.27 }, { scale: "1" }], beat, 320);
        });
      }
      lightLine(start, best);
      let lastLaunch = start + 295;
      group.forEach((unit, j) => {
        let launch = start + 295 + j * 120;
        if (unit.grinRolls) {
          coreIcon("JokerGrin", origin, start);
          [...unit.grinRolls, unit.grade].forEach((grade, n) => {
            const beat = start + 280 + n * 360;
            lightLine(beat, grade);
            at(beat, () => slotSound("win", 1 + n * 0.12));
          });
          launch = Math.max(launch, start + 1280);
        }
        if (unit.cloverBeat != null) {
          const beat = Math.max(start + 740 + unit.cloverBeat * 340, lastLaunch + 210);
          if (!unit.cloverBeat) coreIcon("FourLeafClover", cells[unit.cloverCell], beat - 280);
          sheet("line", cells[unit.cloverCell], beat, 110, "advanced");
          at(beat, () => slotSound("stamp"));
          launch = beat + 130;
        }
        if (unit.grade === "prism") launch += 320;
        lastLaunch = Math.max(lastLaunch, launch);
        throwBall(unit, launch);
        const hold = (revealTiming[unit.grade] ?? baseReveal).hold;
        next = Math.max(next, launch + flight + contact + hold);
      });
      next = Math.max(next, start + 1050, lastLaunch + flight + contact + 210);
    });
    if (still) {
      caption(jackpot ? "\u6EE1\u76D8\u5927\u5956\uFF01" : lines.length > 1 ? lines.length + " \u7EBF\u8FDE\u4E2D" : "\u8D62\u4E86\uFF01", 0, 750);
      at(0, () => {
        slotSound("win");
        arrival?.();
        arrival = null;
      });
    }
    events.sort((a, b) => a.time - b.time);
    const began = clock.now();
    let cursor = 0;
    cleanup = () => {
      cancelAnimationFrame(raf);
      animations.forEach((a) => a.cancel());
      overlay.remove();
      beamLayer?.remove();
      bodyLights.forEach(({ light }) => light.remove());
      arrival?.();
      arrival = null;
      prize?.();
      prize = null;
    };
    function draw() {
      if (!clock.active()) {
        const t = clock.now() - began;
        while (cursor < events.length && events[cursor].time <= t) events[cursor++].action();
        for (const anim of animations) anim.currentTime = t;
        for (const { pic, light, start, end } of bodyLights) {
          if (t >= start && t < end) light.style.maskPosition = getComputedStyle(pic).backgroundPosition;
        }
        if (t >= duration) {
          stopWin(false);
          return;
        }
      }
      raf = requestAnimationFrame(draw);
    }
    draw();
    return duration;
  }

  // homepage/dist/battle/forest/idle/frames.js?v=breathing-1
  var frames_default = { "1": [40, 6, 6], "2": [40, 12, 12, 12], "3": [30, 16, 12, 16], "4": [55, 17], "5": [40, 2, 3, 3, 3, 2], "6": [15, 15, 15, 15], "7": [30, 2, 2, 4, 4, 4, 2, 2], "8": [40, 2, 2, 2], "9": [32, 12, 4, 4, 4, 4, 4, 8], "10": [8, 8, 8, 8, 8, 8, 8, 4, 10, 4], "11": [10, 14, 10, 14], "12": [8, 8, 8, 8], "13": [40, 8, 8, 8], "14": [40, 1, 1, 4, 1, 1], "15": [4, 4, 4, 4], "16": [30, 4, 4, 4, 4], "17": [40, 2, 4, 2], "18": [40, 2, 4, 2], "19": [40, 2, 2, 2, 4, 2, 2, 2], "20": [30, 6, 3, 4, 3, 6], "21": [40, 2, 3, 4, 3, 2], "22": [40, 20, 4, 4, 4, 4, 8, 4, 4], "23": [16, 16], "24": [32, 14], "25": [40, 2, 3, 3, 3, 2], "26": [40, 2, 4, 4, 4, 2], "27": [40, 2, 2, 2], "28": [25, 10, 25, 10], "29": [55, 17], "30": [40, 2, 4, 2], "31": [20, 6, 6, 6, 12], "32": [55, 17], "33": [40, 10, 2, 2, 2, 2, 2, 2, 2, 6], "34": [35, 12], "35": [55, 17], "36": [30, 6, 6, 6, 6, 6], "37": [40, 12, 20, 12], "38": [60, 10, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 10], "39": [25, 8, 15, 8, 15], "40": [40, 4, 6, 4], "41": [10, 6, 6, 6, 6, 6, 6, 8], "42": [6, 6, 6, 6], "43": [30, 4, 4, 4, 4], "44": [30, 8, 8, 8, 8], "45": [30, 3, 3, 8, 3, 3, 30, 3, 3, 8, 3, 3], "46": [24, 6, 6, 6], "47": [40, 4, 2], "48": [16, 16], "49": [12, 12, 12, 12, 12, 12, 12, 12], "50": [16, 16], "51": [12, 16], "52": [12, 12, 12, 12], "53": [8], "54": [16, 20, 16, 20], "55": [40, 20, 40, 20], "56": [40, 4, 4, 4, 4], "57": [22, 4, 6, 4, 22, 4, 6, 4], "58": [40, 4, 2], "59": [8], "60": [30, 8, 6, 6, 4, 4, 4, 4], "61": [40, 2, 4, 4, 2], "62": [40, 2, 4, 2], "63": [24, 8, 8, 24, 8, 8], "64": [4, 4, 6, 6, 6, 6, 6, 6, 4], "65": [6, 6, 6, 12, 6, 6, 6], "66": [40, 4, 4, 4], "67": [40, 4, 4, 4], "68": [40, 2, 2, 2, 2, 2, 2, 2, 2, 12], "69": [20, 22], "70": [16, 8, 16, 8], "71": [35, 3, 3, 5, 5, 5, 3, 3, 3], "72": [4, 8, 8, 4, 8, 8, 8], "73": [6, 10, 10, 6, 10, 10, 10], "74": [8, 12, 8, 12], "75": [60, 10, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 10], "76": [30, 25], "77": [60, 10, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 10], "78": [60, 10, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 10], "79": [40, 8, 8, 8], "80": [30, 30], "81": [10, 14, 10, 14], "82": [14, 10, 14, 10], "83": [30, 12, 30, 12], "84": [40, 6, 12, 6], "85": [40, 10, 16, 10, 16, 10], "86": [30, 20], "87": [30, 12, 8, 12, 8, 12], "88": [40, 8, 30, 8], "89": [40, 8, 30, 8], "90": [14, 40, 14, 30], "91": [12, 12, 12, 14, 12, 12], "92": [10, 10, 10, 10, 10, 10], "93": [14, 8, 14, 8], "94": [40, 4, 3, 3, 3, 3, 3, 4], "95": [16, 16, 16, 16], "96": [40, 10, 6, 10], "97": [30, 1, 2, 3, 3, 3, 2, 1], "98": [30, 30], "99": [30, 30], "100": [22, 6, 2, 6, 6], "101": [10, 18, 10, 18], "102": [30, 2, 4, 4, 4, 2], "103": [40, 12, 8, 12], "104": [40, 1, 2, 3, 2, 1], "105": [40, 6, 16, 6], "106": [40, 20], "107": [30, 6, 8, 6], "108": [36, 12, 10, 12], "109": [10, 10, 8, 10, 10, 8], "110": [12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12], "111": [40, 20, 15], "112": [40, 26], "113": [40, 2, 3, 4, 3, 2], "114": [34, 6, 6, 6], "115": [30, 3, 4, 3, 20], "116": [8, 16, 8, 16], "117": [12, 12, 12, 12, 8, 8, 8, 8], "118": [16, 10, 16, 10, 16, 10, 16, 2, 4, 4, 4, 12, 10, 16, 10], "119": [16, 10, 16, 10, 16, 10, 16, 2, 4, 4, 4, 12, 10, 16, 10], "120": [36, 10, 6, 10], "121": [60, 4, 4, 4, 4, 4, 4, 4], "122": [20, 12], "123": [40, 10, 14, 10], "124": [30, 14, 30, 14], "125": [28, 18, 28, 18], "126": [40, 6, 12, 6], "127": [40, 2, 6, 3, 2], "128": [40, 3, 6, 3, 2], "129": [8, 10, 10, 12], "130": [18, 8, 18, 8], "131": [40, 12, 16, 12], "132": [16, 16], "133": [16, 16], "134": [60, 16], "135": [60, 16], "136": [12, 16, 12, 16], "137": [12, 8, 12, 8], "138": [30, 12], "139": [30, 20], "140": [40, 4, 4], "141": [20, 10, 20, 10], "142": [8, 8, 8, 8, 8, 8, 8, 8], "143": [40, 1, 3, 4, 3, 1], "144": [8, 10, 8, 16], "145": [8, 10, 8, 10], "146": [8, 12, 8, 12], "147": [55, 17], "148": [8, 6, 6, 8, 6, 6, 6], "149": [40, 2, 2, 3, 3, 2, 2], "150": [40, 2, 4, 6, 8, 6, 4, 2], "151": [12, 8, 12, 8] };

  // homepage/dist/battle/forest-idle.js
  function animateIdle(element, ticks, draw) {
    if (ticks.length < 2) return;
    const total = ticks.reduce((sum, length) => sum + length, 0);
    let elapsed = 0;
    const keys = ticks.map((length, index) => {
      const key = { ...draw(index), offset: elapsed / total, easing: "steps(1,end)" };
      elapsed += length;
      return key;
    });
    keys.push({ ...draw(0), offset: 1 });
    return element.animate(keys, { duration: total * 1e3 / 60, iterations: Infinity });
  }

  // tools/recruit-preview-entry.js
  var dialog = document.querySelector("#recruit-preview");
  var board = dialog.querySelector("#board");
  var viewport = dialog.querySelector(".recruit-window");
  var sprite = board.querySelector(".pokemon-sprite");
  var result = dialog.querySelector("#recruit-result");
  var assets = dialog.dataset.assets;
  var types = { water: "#64d9ff", fire: "#ff9259", grass: "#92de76", flying: "#adbdff", psychic: "#ff90ba", dragon: "#719eff", ditto: "#cf97ff" };
  var gradeKeys = ["normal", "advanced", "rare", "legendary", "prism"];
  var reduced2 = matchMedia("(prefers-reduced-motion: reduce)");
  var selected;
  var version = 0;
  var idle;
  var fit = () => board.style.setProperty("--preview-fit", viewport.clientWidth / 792);
  new ResizeObserver(fit).observe(viewport);
  var image = (url) => {
    const img = new Image();
    img.src = assets + url;
    return img;
  };
  var cabinetFace = board.querySelector(".preview-cabinet");
  for (const [asset, x, y, w, h] of [
    ["book", 293, 293, 78, 50],
    ["brake0", 54, 631, 105, 64],
    ["brake1", 161, 631, 109, 64],
    ["brake2", 271, 631, 103, 64],
    ["lever-shaft", 414, 402, 37, 157],
    ["lever-socket", 405, 557, 46, 38],
    ["handle", 396, 332, 74, 73]
  ]) {
    const part = image(asset + ".webp");
    part.alt = "";
    Object.assign(part.style, { position: "absolute", left: x / 2 + "px", top: y / 2 - 55 + "px", width: w / 2 + "px", height: h / 2 + "px" });
    cabinetFace.append(part);
  }
  async function play() {
    const run = ++version;
    stopWin();
    idle?.cancel();
    const { id, name, family, grade } = selected;
    const others = Object.keys(types).filter((key) => key !== family && key !== "ditto");
    const grid = [...others.slice(0, 3), family, family, family, ...others.slice(2, 5)];
    const images = grid.map((key) => image(key + ".png"));
    const cells = images.map((img) => {
      const cell = document.createElement("span");
      img.alt = "";
      cell.append(img);
      return cell;
    });
    board.querySelector("#reels").replaceChildren(...cells);
    const sheet = image("idle/" + id + ".png"), arena = image("arena.webp"), cabinet = image("cabinet.webp");
    sprite.style.visibility = "hidden";
    result.textContent = "\u51C6\u5907\u64AD\u653E\u2026";
    if (location.protocol !== "file:") prepareWinSound(["unitEntering"], dialog.dataset.audio);
    try {
      const effects = ["ball", "open", "line"];
      if (grade === "legendary" || grade === "prism") effects.push(grade + "-beam", grade + "-landing");
      if (grade === "prism") effects.push("prism-sheen");
      await Promise.all([...images, sheet, arena, cabinet, ...effects.map((name2) => image("recruit/" + name2 + ".png"))].map((img) => img.decode()));
    } catch {
      if (run === version) result.textContent = "\u7D20\u6750\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u64AD\u653E\u3002";
      return;
    }
    if (run !== version || !dialog.open) return;
    const size = sheet.height * 2, ticks = frames_default[id];
    board.querySelector(".preview-cabinet").style.backgroundImage = 'url("' + cabinet.src + '")';
    board.querySelector(".preview-forest").style.backgroundImage = 'url("' + arena.src + '")';
    Object.assign(sprite.style, {
      width: size + "px",
      height: size + "px",
      bottom: (define_recruitFeet_default[id] - sheet.height / 2) * 2 + "px",
      backgroundImage: 'url("' + sheet.src + '")',
      backgroundSize: ticks.length * size + "px auto",
      backgroundPosition: "0px 0px",
      visibility: "visible"
    });
    sprite.style.setProperty("--type", types[family]);
    if (!reduced2.matches) idle = animateIdle(sprite, ticks, (i) => ({ backgroundPositionX: -i * size + "px" }));
    fit();
    result.textContent = "";
    const arrive = () => {
      if (version === run) result.textContent = name + " \u5DF2\u5165\u961F";
    };
    showWin(images, [[3, 4, 5]], grid, [[{ slot: 0, grade }]], { now: () => performance.now(), active: () => false }, false, null, arrive);
  }
  document.querySelector("#pool-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-recruit]");
    if (!button) return;
    const id = Number(button.dataset.recruit), band = gradeDetails.get(id).band;
    const family = Object.keys(reelDexData.reels).find((key) => reelDexData.reels[key].includes(id));
    const name = species.find((p) => p.id === id).name;
    selected = { id, name, family, grade: band.key ?? gradeKeys[band.slots - 1] };
    dialog.querySelector("h2").textContent = name + " \xB7 " + band.name + "\u62DB\u52DF";
    dialog.showModal();
    play();
  });
  dialog.querySelector("#replay-preview").onclick = play;
  dialog.querySelector("#close-preview").onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    version++;
    stopWin();
    idle?.cancel();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
    }
  });
})();
