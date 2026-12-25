// src/engine/audio.ts
var SILENCE = { bass: 0, mid: 0, high: 0 };
function envelope(previous, db, elapsed) {
  const target = Math.min(1, Math.max(0, (db + 70) / 48));
  const duration = target > previous ? 0.025 : 0.16;
  const value = target + (previous - target) * Math.exp(-elapsed / duration);
  return value < 1e-3 ? 0 : value;
}
var AudioMeter = class {
  constructor(analyser) {
    this.analyser = analyser;
  }
  analyser;
  bins = new Float32Array(0);
  levels = { ...SILENCE };
  sample(elapsed) {
    const { analyser, levels } = this;
    if (this.bins.length !== analyser.frequencyBinCount) {
      this.bins = new Float32Array(analyser.frequencyBinCount);
    }
    analyser.getFloatFrequencyData(this.bins);
    const step = analyser.context.sampleRate / analyser.fftSize;
    let bass = -Infinity, mid = -Infinity, high = -Infinity;
    for (let i = 1; i < this.bins.length && i * step <= 1e4; i++) {
      const hz = i * step;
      if (hz < 250) bass = Math.max(bass, this.bins[i]);
      else if (hz < 2500) mid = Math.max(mid, this.bins[i]);
      else high = Math.max(high, this.bins[i]);
    }
    levels.bass = envelope(levels.bass, bass, elapsed);
    levels.mid = envelope(levels.mid, mid, elapsed);
    levels.high = envelope(levels.high, high, elapsed);
  }
};

// src/engine/glass.ts
var { sin, cos, exp, sqrt, abs, min, max } = Math;
var bell = (x) => exp(-x * x);
var clamp = (x) => min(1, max(0, x));
function horizon(state, x, t) {
  const phase = t - 0.6;
  switch (state) {
    case "idle":
      return 0.05 * sin(3 * x - t * 0.65);
    case "working":
      return 0.22 * sin(4 * x - 1.7 * t);
    case "connecting":
      return 0.19 * cos(5 * x) * cos(1.8 * t);
    case "searching":
      return 0.32 * sin(t * 1.3) + 0.12 * x * cos(t);
    case "solving":
      return 0.18 * sin(6 * x + t) * cos(2 * x - t);
    case "listening":
      return (0.21 + 0.08 * sin(5 * t)) * sin(13 * x - 4 * t) * bell(1.8 * x);
    case "composing":
      return 0.03 + 0.15 * x * cos(phase * 0.8) + 0.085 * sin(4.3 * x - phase);
    case "responding":
      return 0.15 * sin(8 * x - 3 * t) + 0.08 * sin(3 * x + t);
    case "shaping":
      return 0.24 * cos(3 * x - t) + 0.14 * sin(5 * x + t);
  }
}
var spectrum = new Float32Array(1024 * 3);
for (let i = 0; i < 1024; i++) {
  const d = (i - 512) / 64;
  const core = 158 * bell(d * 1.2) + 46 * bell(d * 0.32);
  spectrum[3 * i] = core + 118 * bell((d + 0.95) * 1.22);
  spectrum[3 * i + 1] = core + 45 * bell(d * 0.97) + 42 * bell((d - 0.95) * 1.4);
  spectrum[3 * i + 2] = core + 110 * bell((d - 1) * 1.45);
}
var frames = /* @__PURE__ */ new WeakMap();
function drawGlass(ctx, width, time, dark, state, pointerX, pointerY, strength, levels = SILENCE) {
  let frame = frames.get(ctx);
  if (!frame || frame.width !== width) {
    frame = ctx.createImageData(width, width);
    frames.set(ctx, frame);
  }
  const pixels = frame.data;
  const radius = width * 0.4;
  const center = (width - 1) / 2;
  const focus = 0.24 * sin(time - 0.6) + strength * pointerX * 0.5;
  const { bass, mid, high } = levels;
  const energy = Math.max(bass, mid, high);
  const blur = 64 / (0.074 + 0.53 / radius + 0.045 * energy);
  const limit = max(0, Math.floor(center - radius));
  const rimShade = dark ? 65 : 48;
  for (let col = limit; col < width - limit; col++) {
    const x = (col - center) / radius;
    const x2 = x * x;
    const edge = x2 ** 12;
    const bend = strength * bell((x - pointerX) * 3.4);
    const sound = energy > 0 ? (1 - x2) * (0.24 * bass * cos(x * 4 - time * 3) + 0.22 * mid * sin(x * 10 - time * 5) + 0.115 * high * sin(x * 19 + time * 7)) : 0;
    const wave = horizon(state, x, time) + 0.32 * bend * pointerY + sound;
    const line = wave + 0.34 * x * edge;
    const intensity = 0.035 + 0.94 * bell((x - focus) * 2.18) + 0.44 * bell((abs(x) - 0.928) * 19) + 0.32 * bend + 0.46 * energy;
    const crown = 28 * bell((x + 0.08 * sin(time)) * 2.35);
    const pool = 77 * bell((x - 0.05 * sin(time)) * 1.8);
    const centerLight = 22 * bell((x - focus) * 2.3);
    const glint = 87 * bell((abs(x) - 0.92) * 12);
    const top = max(0, Math.floor(center - radius * sqrt(max(0, 1 + 1 / radius - x2))));
    for (let row = top; row < width - top; row++) {
      const y = (row - center) / radius;
      const r2 = x2 + y * y;
      const p = (row * width + col) * 4;
      const rim = clamp((r2 - 0.925) / 0.066);
      const reflection = clamp(0.5 + (y - 0.54 * wave) * 1.85);
      const mix = reflection * reflection * (3 - 2 * reflection);
      const upper = 33 + crown * max(0, 1 - 4 * (y + 0.65) ** 2) ** 2;
      const lower = 91 + 88 * y + pool * max(0, 1 - 5 * (y - 0.73) ** 2) ** 2;
      const body = upper + (lower - upper) * mix + centerLight * (1 - y * y);
      const value = body + rim * (rimShade + 89 * mix - body);
      const flare = glint * max(0, 1 - 145 * (r2 - 0.91) ** 2) ** 2;
      const d = (y - line) * blur;
      const index = abs(d) < 511 ? 3 * Math.round(512 + d) : 0;
      pixels[p] = value + flare * 0.73 + spectrum[index] * intensity;
      pixels[p + 1] = value + flare + 1 + mix * 3 + spectrum[index + 1] * intensity;
      pixels[p + 2] = value + flare * 1.08 + 9 + mix * 3 + spectrum[index + 2] * intensity;
      pixels[p + 3] = 255 * clamp(0.5 + (1 - r2) * radius * 0.5);
    }
  }
  ctx.putImageData(frame, 0, 0);
}

// src/engine/core.ts
var ORB_MAX_ALPHA = 0.72;
var ORB_SHIMMER_MAX_ALPHA = 0.92;
function capOrbAlpha(alpha, maximum = ORB_MAX_ALPHA) {
  return Math.min(maximum, Math.max(0, alpha));
}
function hashD(a, b) {
  const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return h - Math.floor(h);
}
function fibDir(i, n) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const y = 1 - 2 * (i + 0.5) / n;
  const rad = Math.sqrt(1 - y * y);
  const a = i * golden;
  return [rad * Math.cos(a), y, rad * Math.sin(a)];
}
function angleDelta(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}
function makeProj(yaw, tilt, cx, cy, scale) {
  const st = Math.sin(tilt);
  const ct = Math.cos(tilt);
  const sy = Math.sin(yaw);
  const cyw = Math.cos(yaw);
  return (x, y, z) => {
    const x1 = x * cyw + z * sy;
    const z1 = -x * sy + z * cyw;
    const y1 = y * ct - z1 * st;
    const z2 = y * st + z1 * ct;
    return [cx + x1 * scale, cy - y1 * scale, z2];
  };
}
function paint(ctx, dots, dark, rMin = 0.3) {
  dots.sort((a, b) => a.z - b.z);
  for (const d of dots) {
    const alpha = capOrbAlpha(
      d.a ?? 1,
      d.shimmer ? ORB_SHIMMER_MAX_ALPHA : ORB_MAX_ALPHA
    );
    if (alpha < 0.02) continue;
    const w = Math.min(1, Math.max(0, d.white));
    const g = Math.round((dark ? 1 - w : w) * 255);
    ctx.fillStyle = `rgba(${g},${g},${g},${alpha})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, Math.max(rMin, d.r), 0, Math.PI * 2);
    ctx.fill();
  }
}
function radiusScale(size, pow) {
  return (size / 300) ** pow;
}

// src/engine/aurora.ts
var TAU = 2 * Math.PI;
var { cos: cos2, sin: sin2 } = Math;
var flows = {
  idle: { colors: ["#72e8ff", "#457bff", "#8267ff", "#c099ff"], rate: 0.38, tilt: -0.3, waves: 2, height: 0.13, twist: 0.24 },
  working: { colors: ["#21ffd8", "#00aaff", "#5243ff", "#c467ff"], rate: 1.12, tilt: -0.8, waves: 2, height: 0.37, twist: 0.85 },
  connecting: { colors: ["#46ffcf", "#03debe", "#0089f8", "#65e4ff"], rate: 0.85, tilt: 0.2, waves: 2, height: 0.23, twist: 1.2 },
  searching: { colors: ["#46faff", "#136fff", "#433bff", "#9281ff"], rate: 0.78, tilt: 0, waves: 1, height: 0.12, twist: 0.45 },
  solving: { colors: ["#af8aff", "#803cff", "#de30fc", "#ff8ea9"], rate: 0.68, tilt: -0.5, waves: 3, height: 0.29, twist: 1.04 },
  listening: { colors: ["#42ffd9", "#00bfff", "#405aff", "#d17bff"], rate: 1.3, tilt: 0, waves: 6, height: 0.35, twist: 0.12 },
  composing: { colors: ["#24ecff", "#305aff", "#a039ff", "#ff569f"], rate: 0.72, tilt: -0.46, waves: 2, height: 0.42, twist: 0.48 },
  responding: { colors: ["#8a62ff", "#fc36b2", "#ff543f", "#ffce60"], rate: 1.04, tilt: 0.1, waves: 3, height: 0.35, twist: 0.23 },
  shaping: { colors: ["#ff7f52", "#ff3781", "#8b38ff", "#70aaff"], rate: 0.65, tilt: -0.2, waves: 4, height: 0.38, twist: 0.72 }
};
var shells = /* @__PURE__ */ new Map();
function shellFor(count) {
  let shell = shells.get(count);
  if (!shell) {
    shell = Array.from({ length: count }, (_, i) => fibDir(i, count));
    shells.set(count, shell);
  }
  return shell;
}
function drawAurora(ctx, size, time, dark, state, distort) {
  const { colors, rate, tilt, waves, height, twist } = flows[state];
  const t = time * rate;
  const center = size / 2;
  const radius = size * (0.391 + (state === "idle" ? 0.012 : 5e-3) * sin2(t * 2));
  const rows = size >= 96 ? 5 : size === 64 ? 3 : 1;
  const steps = Math.round(size * 0.55);
  const dotRadius2 = 1.5 / size;
  function dot(x, y, r) {
    if (distort) {
      const point = distort(center + x * radius, center + y * radius, r * radius);
      x = (point[0] - center) / radius;
      y = (point[1] - center) / radius;
      r *= 1 + 0.16 * point[2];
    }
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, TAU);
  }
  ctx.save();
  ctx.translate(center, center);
  ctx.scale(radius, radius);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.2);
  glow.addColorStop(0, colors[1] + "32");
  glow.addColorStop(0.72, colors[2] + "22");
  glow.addColorStop(1, colors[2] + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
  const spectrum2 = ctx.createLinearGradient(-0.9, -0.2, 0.9, 0.2);
  const highlight = ctx.createLinearGradient(-0.9, -0.2, 0.9, 0.2);
  colors.forEach((color, i) => {
    spectrum2.addColorStop(i / 3, color);
    const tint = color.replace(/[a-f0-9]{2}/gi, (channel) => Math.round(parseInt(channel, 16) * 0.6 + (dark ? 102 : 0)).toString(16).padStart(2, "0"));
    highlight.addColorStop(i / 3, tint);
  });
  ctx.globalCompositeOperation = dark ? "screen" : "multiply";
  ctx.fillStyle = spectrum2;
  const yaw = t * 0.22;
  const cy = cos2(yaw), sy = sin2(yaw);
  ctx.beginPath();
  for (const [x, y, z] of shellFor(Math.round(size * size * 0.023))) {
    const depth = z * cy - x * sy;
    dot(x * cy + z * sy, y, dotRadius2 * (0.83 + 0.38 * depth));
  }
  ctx.globalAlpha = 0.58;
  ctx.fill();
  for (let band = -1; band <= 1; band++) {
    let spin = tilt + band * twist + 0.18 * sin2(t + band);
    let pitch = 0.4 * sin2(t * 0.83 + band * 1.7);
    let latitude = 0.33 * band;
    let amplitude = height;
    switch (state) {
      case "working":
        spin += t * 0.53;
        break;
      case "connecting":
        latitude = 0.6 * band * cos2(t);
        break;
      case "searching":
        spin += t;
        pitch = 0.24;
        break;
      case "solving":
        spin += Math.tanh(3 * sin2(t * 2)) * 0.48;
        break;
      case "listening":
        amplitude *= (0.62 + 0.38 * sin2(3 * t)) * (1 + 0.4 * sin2(5 * t));
        break;
      case "responding":
        latitude += 0.19 * sin2(t * 2.7 - band);
        break;
      case "shaping":
        amplitude *= 0.72 + 0.55 * sin2(t * 1.9);
        break;
    }
    const ca = cos2(spin), sa = sin2(spin), cp = cos2(pitch), sp = sin2(pitch);
    const phase = t * (band === 1 ? -1.5 : 1.6) + band * 2.4;
    for (let row = 0; row < rows; row++) {
      const u = rows === 1 ? 0 : 2 * row / (rows - 1) - 1;
      const offset = u * 0.28;
      const wavePhase = phase + offset * 2.6;
      const ripplePhase = band - t + u * 0.8;
      const start = t * (0.28 + band * 0.08) + row * 2.4;
      ctx.beginPath();
      for (let i = 0; i < steps; i++) {
        const a = TAU * i / steps + start;
        const phi = latitude + offset + amplitude * sin2(waves * a + wavePhase) + 0.09 * sin2(3 * a + ripplePhase);
        const ring = cos2(phi);
        const x = ring * cos2(a);
        const z = ring * sin2(a);
        const height2 = sin2(phi);
        const y = cp * height2 + sp * z;
        const depth = cp * z - sp * height2;
        const pulse = 1 + 0.24 * cos2(a * 3 - t * 2 + band);
        dot(
          ca * x - sa * y,
          sa * x + ca * y,
          dotRadius2 * (1.08 + 0.46 * depth) * pulse
        );
      }
      ctx.fillStyle = u === 0 ? highlight : spectrum2;
      ctx.globalAlpha = 0.96 - 0.43 * Math.abs(u);
      ctx.fill();
    }
  }
  ctx.restore();
}

// src/engine/lattice.ts
function solveCycle(time, count, slotDur, rest) {
  const cyc = 2 * count * slotDur + rest;
  const tc = time % cyc;
  const amount = new Array(count).fill(0);
  let active = -1;
  if (tc < 2 * count * slotDur) {
    const slot = Math.floor(tc / slotDur);
    const p = (tc - slot * slotDur) / slotDur;
    const cl = Math.min(1, p / 0.7);
    const ep = 1 - (1 - cl) ** 3;
    if (slot < count) {
      for (let i = 0; i < slot; i++) amount[i] = 1;
      amount[slot] = ep;
      active = slot;
    } else {
      const u = 2 * count - 1 - slot;
      for (let i = 0; i < u; i++) amount[i] = 1;
      amount[u] = 1 - ep;
      active = u;
    }
  }
  return { amount, active };
}
function applyMoves(pt3, moves, sc) {
  let [x, y, z] = pt3;
  let inActive = false;
  for (let i = 0; i < moves.length; i++) {
    if (sc.amount[i] <= 0) continue;
    const mv = moves[i];
    const coord = mv.axis === 0 ? x : mv.axis === 1 ? y : z;
    if (coord < mv.lo || coord >= mv.hi) continue;
    if (i === sc.active) inActive = true;
    const a = mv.ang * sc.amount[i];
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    if (mv.axis === 0) {
      const y2 = y * ca - z * sa;
      z = y * sa + z * ca;
      y = y2;
    } else if (mv.axis === 1) {
      const x2 = x * ca + z * sa;
      z = -x * sa + z * ca;
      x = x2;
    } else {
      const x2 = x * ca - y * sa;
      y = x * sa + y * ca;
      x = x2;
    }
  }
  return [x, y, z, inActive];
}
function makeMoves(count) {
  const moves = [];
  for (let i = 0; i < count; i++) {
    const axis = Math.min(2, Math.floor(hashD(i, 2.3) * 3));
    const lo = -1 + 0.5 * Math.min(3, Math.floor(hashD(i, 5.9) * 4));
    const dir = hashD(i, 7.7) < 0.5 ? 1 : -1;
    moves.push({ axis, lo, hi: lo + 0.5, ang: dir * Math.PI / 2 });
  }
  return moves;
}
var drawGlobe = (ctx, size, t, dark, o) => {
  const spin = 0.5;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 * 0.82;
  const tilt = 0.4 + 0.06 * Math.sin(t * 0.35);
  const pt = makeProj(t * spin, tilt, cx, cy, radius);
  const scan = t * (spin + (1.7 - spin) * (o.scanMul ?? 1));
  const rs = radiusScale(size, o.rsPow ?? 0.6);
  const dimBase = o.dimBase ?? 1;
  const dots = [];
  const latRings = o.latRings ?? 17;
  const lonDensity = o.lonDensity ?? 44;
  for (let li = 0; li <= latRings; li++) {
    const lat = -Math.PI / 2 + li / latRings * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const lonCount = Math.max(1, Math.round(Math.abs(cosLat) * lonDensity));
    for (let lj = 0; lj < lonCount; lj++) {
      const lon = lj / lonCount * 2 * Math.PI;
      const [px, py, z] = pt(cosLat * Math.cos(lon), sinLat, cosLat * Math.sin(lon));
      const depth = (z + 1) / 2;
      const d = angleDelta(lon + t * spin, scan);
      const boost = Math.exp(-(d * d) / 0.18) * Math.max(0, z);
      dots.push({
        x: px,
        y: py,
        z,
        r: ((o.rBase ?? 0.6) + (o.rDepth ?? 1.7) * depth + (o.rBoost ?? 1) * boost) * rs,
        white: (o.inkFar ?? 0.62) - (o.inkSpan ?? 0.54) * depth,
        // dimBase < 1 fades un-scanned dots so the meridian reads clearly
        a: dimBase + (1 - dimBase) * Math.min(1, boost)
      });
    }
  }
  paint(ctx, dots, dark, o.rMin);
};
var drawRubik = (ctx, size, t, dark, o) => {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 * 0.82;
  const pt = makeProj(t * 0.55, 0.35 + 0.1 * Math.sin(t * 0.9), cx, cy, R);
  const rs = radiusScale(size, o.rsPow ?? 0.6);
  const moveCount = o.moveCount ?? 14;
  const moves = makeMoves(moveCount);
  const sc = solveCycle(t, moveCount, 0.42, 1.2);
  const dots = [];
  const latRings = o.latRings ?? 15;
  const lonDensity = o.lonDensity ?? 40;
  for (let li = 0; li <= latRings; li++) {
    const lat = -Math.PI / 2 + li / latRings * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const lonCount = Math.max(1, Math.round(Math.abs(cosLat) * lonDensity));
    for (let lj = 0; lj < lonCount; lj++) {
      const lon = lj / lonCount * 2 * Math.PI;
      const [x, y, z, inActive] = applyMoves([cosLat * Math.cos(lon), sinLat, cosLat * Math.sin(lon)], moves, sc);
      const [px, py, zr] = pt(x, y, z);
      const depth = (zr + 1) / 2;
      dots.push({
        x: px,
        y: py,
        z: zr,
        r: ((o.rBase ?? 0.6) + (o.rDepth ?? 1.7) * depth + (inActive ? o.rActive ?? 0.3 : 0)) * rs,
        white: (o.inkFar ?? 0.62) - (o.inkSpan ?? 0.54) * depth - (inActive ? 0.14 : 0)
      });
    }
  }
  paint(ctx, dots, dark, o.rMin);
};
var drawWave = (ctx, size, t, dark, o) => {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 * 0.874;
  const pt = makeProj(t * 0.18, 0.38, cx, cy, 1);
  const rs = radiusScale(size, o.rsPow ?? 0.6);
  const dots = [];
  const rings = o.rings ?? 15;
  const lonDensity = o.lonDensity ?? 40;
  for (let ri = 0; ri <= rings; ri++) {
    const lat = -Math.PI / 2 + ri / rings * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const w = 0.62 * Math.sin(t * 2.1 - ri * 0.52) + 0.38 * Math.sin(t * 1.27 + ri * 0.83);
    const rr = R * (0.88 + 0.105 * w);
    const lonCount = Math.max(1, Math.round(Math.abs(cosLat) * lonDensity));
    for (let lj = 0; lj < lonCount; lj++) {
      const lon = lj / lonCount * 2 * Math.PI;
      const [px, py, z] = pt(cosLat * Math.cos(lon) * rr, sinLat * rr, cosLat * Math.sin(lon) * rr);
      const depth = (z / R + 1) / 2;
      const crest = Math.max(0, w);
      dots.push({
        x: px,
        y: py,
        z,
        r: ((o.rBase ?? 0.6) + (o.rDepth ?? 1.7) * depth) * (1 + 0.4 * crest) * rs,
        white: 0.66 - 0.56 * depth - 0.1 * crest
      });
    }
  }
  paint(ctx, dots, dark, o.rMin);
};

// src/engine/lifecycle.ts
function pointCount(opts, fallback) {
  return Math.max(12, Math.round(opts.pointN ?? fallback));
}
function dotRadius(size, depth, opts) {
  return ((opts.rBase ?? 0.7) + (opts.rDepth ?? 1.5) * depth) * radiusScale(size, opts.rsPow ?? 0.6);
}
var drawIdle = (ctx, size, t, dark, opts) => {
  const center = size / 2;
  const count = pointCount(opts, 132);
  const breath = 0.94 + 0.055 * Math.sin(t * 0.85);
  const project = makeProj(t * 0.08, 0.34, center, center, size * 0.38 * breath);
  const dots = [];
  for (let index = 0; index < count; index++) {
    const [x, y, z] = project(...fibDir(index, count));
    const depth = (z + 1) / 2;
    dots.push({
      x,
      y,
      z,
      r: dotRadius(size, depth, opts),
      white: 0.7 - 0.58 * depth,
      a: 0.5 + 0.5 * depth
    });
  }
  paint(ctx, dots, dark, opts.rMin);
};
var drawConnecting = (ctx, size, t, dark, opts) => {
  const center = size / 2;
  const count = pointCount(opts, 108);
  const tau = Math.PI * 2;
  const gap = size * ((opts.lobeGap ?? 0.17) + (opts.gapPulse ?? 0.012) * Math.sin(t * 1.15));
  const lobeRadius = size * (opts.lobeRadius ?? 0.2);
  const laneCount = size >= 64 ? Math.max(2, Math.round(opts.laneCount ?? 3)) : 2;
  const minimumNodeSegments = size >= 64 ? Math.max(8, Math.round(opts.nodeMinSegments ?? 10)) : 8;
  const nodeSegments = Math.max(
    minimumNodeSegments,
    Math.round(count * 0.38 / (laneCount * 2))
  );
  const markersPerNode = size >= 64 ? Math.max(2, Math.round(opts.bridgeStrands ?? 3)) : 2;
  const dots = [];
  const bodyCount = Math.max(16, Math.round(count * 0.34));
  const bodyRadius = size * (opts.bodyRadius ?? 0.39);
  const bodyProject = makeProj(
    t * 0.07,
    0.34 + 0.055 * Math.sin(t * 0.3),
    center,
    center,
    bodyRadius
  );
  const bodyMeridians = Math.max(
    4,
    Math.round(Math.sqrt(count) * 0.55)
  );
  const bodyLatitudes = Math.max(
    2,
    Math.round(Math.sqrt(count) * 0.3)
  );
  const bodySegments = Math.max(
    8,
    Math.round(bodyCount / (bodyMeridians + bodyLatitudes))
  );
  const addBodyDot = (x, y, z) => {
    const depth = (z + 1) / 2;
    dots.push({
      x,
      y,
      z,
      r: dotRadius(size, depth, opts) * 0.92,
      white: 0.58 - 0.4 * depth,
      a: 0.38 + 0.42 * depth
    });
  };
  for (let meridian = 0; meridian < bodyMeridians; meridian++) {
    const longitude = -Math.PI / 2 + meridian / (bodyMeridians - 1) * Math.PI;
    for (let segment = 0; segment < bodySegments; segment++) {
      const angle = segment / bodySegments * tau - Math.PI / 2;
      const sin3 = Math.sin(angle);
      addBodyDot(...bodyProject(
        sin3 * Math.cos(longitude),
        Math.cos(angle),
        sin3 * Math.sin(longitude)
      ));
    }
  }
  for (let latitudeIndex = 0; latitudeIndex < bodyLatitudes; latitudeIndex++) {
    const latitude = -Math.PI / 2 + (latitudeIndex + 1) / (bodyLatitudes + 1) * Math.PI;
    const ringRadius = Math.cos(latitude);
    for (let segment = 0; segment < bodySegments; segment++) {
      const longitude = segment / bodySegments * tau;
      addBodyDot(...bodyProject(
        Math.cos(longitude) * ringRadius,
        Math.sin(latitude),
        Math.sin(longitude) * ringRadius
      ));
    }
  }
  const signalPosition = t * (opts.signalSpeed ?? 0.28) % 1;
  for (const side of [-1, 1]) {
    const project = makeProj(
      t * 0.48 * side,
      0.46,
      center + gap * side,
      center,
      lobeRadius
    );
    const nodePoint = (lane, amount) => {
      const latitude = (lane - (laneCount - 1) / 2) * 0.38;
      const ringRadius = Math.sqrt(Math.max(0, 1 - latitude * latitude));
      const angle = amount * tau + lane * 0.18;
      return project(
        Math.cos(angle) * ringRadius,
        latitude,
        Math.sin(angle) * ringRadius
      );
    };
    for (let lane = 0; lane < laneCount; lane++) {
      const latitude = (lane - (laneCount - 1) / 2) * 0.38;
      const ringRadius = Math.sqrt(Math.max(0, 1 - latitude * latitude));
      for (let segment = 0; segment < nodeSegments; segment++) {
        const angle = segment / nodeSegments * Math.PI * 2 + lane * 0.18;
        const [x, y, z] = project(
          Math.cos(angle) * ringRadius,
          latitude,
          Math.sin(angle) * ringRadius
        );
        const depth = (z + 1) / 2;
        dots.push({
          x,
          y,
          z,
          r: dotRadius(size, depth, opts),
          white: 0.58 - 0.46 * depth,
          a: 0.55 + 0.4 * depth
        });
      }
      const longitude = -Math.PI / 2 + lane / (laneCount - 1) * Math.PI;
      for (let segment = 0; segment < nodeSegments; segment++) {
        const angle = segment / nodeSegments * tau - Math.PI / 2;
        const sin3 = Math.sin(angle);
        const [x, y, z] = project(
          sin3 * Math.cos(longitude),
          Math.cos(angle),
          sin3 * Math.sin(longitude)
        );
        const depth = (z + 1) / 2;
        dots.push({
          x,
          y,
          z,
          r: dotRadius(size, depth, opts),
          white: 0.62 - 0.48 * depth,
          a: 0.5 + 0.4 * depth
        });
      }
    }
    for (let marker = 0; marker < markersPerNode; marker++) {
      const direction = side < 0 ? 1 : -1;
      const markerPosition = (1 + marker / markersPerNode * 0.68 + signalPosition * direction) % 1;
      const markerLane = marker % laneCount;
      const [x, y, z] = nodePoint(markerLane, markerPosition);
      const depth = (z + 1) / 2;
      const nearRadius = Math.max(0.8, size / 54);
      dots.push({
        x,
        y,
        z: z + 0.04,
        r: Math.max(0.5, nearRadius * (0.35 + 0.65 * depth)),
        white: 0.14 - 0.1 * depth,
        a: 0.42 + 0.58 * depth
      });
    }
  }
  paint(ctx, dots, dark, opts.rMin);
};

// src/engine/morph.ts
function smoothE(x) {
  return x * x * (3 - 2 * x);
}
function polyPath(verts) {
  const V = verts.length;
  const L = [];
  let total = 0;
  for (let i = 0; i < V; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % V];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    L.push(l);
    total += l;
  }
  return (f) => {
    let target = f * total;
    let i = 0;
    while (target > L[i] && i < V - 1) {
      target -= L[i];
      i++;
    }
    const a = verts[i];
    const b = verts[(i + 1) % V];
    const ff = L[i] ? Math.min(1, target / L[i]) : 0;
    return [a[0] + (b[0] - a[0]) * ff, a[1] + (b[1] - a[1]) * ff];
  };
}
var CIRCLE = (f) => {
  const a = -Math.PI / 2 + f * 2 * Math.PI;
  return [Math.cos(a) * 0.24, Math.sin(a) * 0.24];
};
var TRIANGLE = polyPath([
  [0, -0.26],
  [0.24, 0.16],
  [-0.24, 0.16]
]);
var SQUARE = polyPath([
  [0, -0.2],
  [0.2, -0.2],
  [0.2, 0.2],
  [-0.2, 0.2],
  [-0.2, -0.2]
]);
var CYCLE = [CIRCLE, TRIANGLE, SQUARE];
function morphN(d) {
  return Math.max(6, Math.round(34 * d));
}
var HOLD = 1.4;
var MORPH = 0.9;
var SEG = HOLD + MORPH;
function resolveMorphOutline(t, o) {
  const K = CYCLE.length;
  const tc = t % (SEG * K);
  const k = Math.floor(tc / SEG);
  const local = tc - k * SEG;
  const m = local > HOLD ? smoothE((local - HOLD) / MORPH) : 0;
  const sprd = o.spread ?? 1;
  const pA = CYCLE[k];
  const pB = CYCLE[(k + 1) % K];
  const M = 160;
  const points = [];
  for (let i = 0; i < M; i++) {
    const f = i / M;
    const a = pA(f);
    const b = pB(f);
    points.push([(a[0] + (b[0] - a[0]) * m) * sprd, (a[1] + (b[1] - a[1]) * m) * sprd]);
  }
  const pulse = 1 + 0.02 * Math.sin(local * 3.1);
  return { points, pulse };
}
var drawMorph = (ctx, size, t, dark, o) => {
  const { points: pts, pulse } = resolveMorphOutline(t, o);
  const M = pts.length;
  const L = [];
  let total = 0;
  for (let i = 0; i < M; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % M];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    L.push(l);
    total += l;
  }
  const n = morphN(o.iconD ?? 1);
  const re = (o.rDot ?? 0.021) * 1.35 * (o.spread ?? 1);
  const dots = [];
  const c2 = size / 2;
  let seg = 0;
  let acc = 0;
  for (let k2 = 0; k2 < n; k2++) {
    const target = k2 / n * total;
    while (acc + L[seg] < target && seg < M - 1) {
      acc += L[seg];
      seg++;
    }
    const a = pts[seg];
    const b = pts[(seg + 1) % M];
    const f = L[seg] ? Math.min(1, (target - acc) / L[seg]) : 0;
    const x = (a[0] + (b[0] - a[0]) * f) * pulse;
    const y = (a[1] + (b[1] - a[1]) * f) * pulse;
    dots.push({
      x: c2 + x * size,
      y: c2 + y * size,
      z: 0,
      r: Math.max(0.35, re * size),
      white: 0.1
    });
  }
  paint(ctx, dots, dark, o.rMin);
};

// src/engine/orbits.ts
var drawOrbits = (ctx, size, t, dark, o) => {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 * 0.82;
  const pt = makeProj(t * 0.08, 0.3, cx, cy, 1);
  const rs = radiusScale(size, o.rsPow ?? 0.6);
  const dots = [];
  const totalLanes = Math.max(4, o.orbitN ?? 12);
  const bandCount = Math.max(1, Math.round(o.bandCount ?? 2));
  const lanesPerBand = Math.max(2, Math.round(totalLanes / bandCount));
  const segments = Math.max(16, o.ghostN ?? 40);
  const particles = o.particles ?? 5;
  const shellCount = Math.max(12, Math.round(segments * 1.2));
  for (let index = 0; index < shellCount; index++) {
    const direction = fibDir(index, shellCount);
    const [px, py, z] = pt(
      direction[0] * R,
      direction[1] * R,
      direction[2] * R
    );
    const depth = (z / R + 1) / 2;
    dots.push({
      x: px,
      y: py,
      z,
      r: (o.ghostR ?? 0.9) * rs,
      white: 0.78,
      a: (o.ghostA ?? 0.5) * (0.18 + 0.34 * depth)
    });
  }
  for (let band = 0; band < bandCount; band++) {
    const direction = band % 2 === 0 ? 1 : -1;
    const phase = band / bandCount * Math.PI;
    const yaw = phase + t * 0.19 * direction;
    const tilt = 0.5 + band * 0.18 + 0.08 * Math.sin(t * 0.32 + phase);
    const ux = Math.cos(yaw);
    const uy = 0;
    const uz = Math.sin(yaw);
    const vx = -uz * Math.sin(tilt);
    const vy = Math.cos(tilt);
    const vz = ux * Math.sin(tilt);
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    for (let lane = 0; lane < lanesPerBand; lane++) {
      const edge = Math.abs(lane - (lanesPerBand - 1) / 2) / Math.max(1, (lanesPerBand - 1) / 2);
      const laneOffset = (lane - (lanesPerBand - 1) / 2) * (o.bandSpread ?? 0.064);
      for (let segment = 0; segment < segments; segment++) {
        const angle = segment / segments * Math.PI * 2;
        const wobble = (0.105 * Math.sin(
          angle * 3 - t * 1.35 * direction + lane * 0.2 + phase
        ) + 0.04 * Math.sin(angle * 5 + t * 0.78 - phase)) * (o.wobMul ?? 1);
        const offset = laneOffset + wobble;
        const x = ux * Math.cos(angle) + vx * Math.sin(angle) + nx * offset;
        const y = uy * Math.cos(angle) + vy * Math.sin(angle) + ny * offset;
        const z = uz * Math.cos(angle) + vz * Math.sin(angle) + nz * offset;
        const length = Math.sqrt(x * x + y * y + z * z);
        const [px, py, zr] = pt(
          x / length * R,
          y / length * R,
          z / length * R
        );
        const depth = (zr / R + 1) / 2;
        dots.push({
          x: px,
          y: py,
          z: zr,
          r: ((o.rBase ?? 1.1) + (o.rDepth ?? 1.7) * depth) * (1 - 0.25 * edge) * rs,
          white: 0.52 - 0.44 * depth + 0.18 * edge,
          a: 0.4 + 0.6 * depth
        });
      }
    }
    for (let particle = 0; particle < particles; particle++) {
      const lane = particle % lanesPerBand;
      const laneOffset = (lane - (lanesPerBand - 1) / 2) * (o.bandSpread ?? 0.064);
      const angle = t * (0.72 + band * 0.08) * direction + particle / particles * Math.PI * 2 + phase;
      const wobble = (0.105 * Math.sin(
        angle * 3 - t * 1.35 * direction + lane * 0.2 + phase
      ) + 0.04 * Math.sin(angle * 5 + t * 0.78 - phase)) * (o.wobMul ?? 1);
      const offset = laneOffset + wobble;
      const x = ux * Math.cos(angle) + vx * Math.sin(angle) + nx * offset;
      const y = uy * Math.cos(angle) + vy * Math.sin(angle) + ny * offset;
      const z = uz * Math.cos(angle) + vz * Math.sin(angle) + nz * offset;
      const length = Math.sqrt(x * x + y * y + z * z);
      const [px, py, zr] = pt(
        x / length * R,
        y / length * R,
        z / length * R
      );
      const depth = (zr / R + 1) / 2;
      dots.push({
        x: px,
        y: py,
        z: zr + 1,
        r: ((o.partR ?? 1.55) + (o.partRDepth ?? 2.1) * depth) * rs,
        white: 0.14 - 0.1 * depth
      });
    }
  }
  paint(ctx, dots, dark, o.rMin);
};

// src/engine/responding.ts
var drawResponding = (ctx, size, t, dark, opts) => {
  const center = size / 2;
  const total = Math.max(24, Math.round(opts.pulseN ?? 156));
  const shellCount = Math.max(2, Math.round(opts.shellCount ?? 3));
  const ribbonLineCount = Math.max(
    shellCount,
    Math.round(opts.ribbonLineCount ?? 25)
  );
  const baseLinesPerShell = Math.floor(ribbonLineCount / shellCount);
  const extraLineShells = ribbonLineCount % shellCount;
  const minimumSegments = size >= 64 ? 12 : 8;
  const segments = Math.max(
    minimumSegments,
    Math.floor(
      total * (opts.dotDensity ?? 2.8) / ribbonLineCount
    )
  );
  const rs = radiusScale(size, opts.rsPow ?? 0.6);
  const nearRadius = ((opts.rBase ?? 0.7) + (opts.rDepth ?? 1.6) * 0.25) * (opts.dotScale ?? 1.65) * rs;
  const dots = [];
  const bodyCount = Math.max(24, Math.round(total * 0.85));
  const bodyRadius = size * 0.39;
  const bodyProject = makeProj(
    t * 0.1,
    0.34 + 0.055 * Math.sin(t * 0.3),
    center,
    center,
    bodyRadius
  );
  for (let index = 0; index < bodyCount; index++) {
    const [x, y, z] = bodyProject(...fibDir(index, bodyCount));
    const depth = (z + 1) / 2;
    dots.push({
      x,
      y,
      z,
      r: nearRadius * 0.65 * (0.42 + 0.58 * depth + 0.16 * depth * depth),
      white: 0.64 - 0.4 * depth,
      a: 0.18 + 0.48 * depth
    });
  }
  for (let shell = 0; shell < shellCount; shell++) {
    const cycle = t * (opts.pulseSpeed ?? 0.17) * Math.PI * 2 + shell / shellCount * Math.PI * 2;
    const pulse = (1 - Math.cos(cycle)) / 2;
    const radius = size * (0.32 + 0.07 * pulse);
    const envelope2 = 0.45 + 0.55 * ((1 + Math.sin(cycle)) / 2);
    const yaw = t * 0.1 + shell * 0.82;
    const tilt = 0.5 + 0.12 * Math.sin(t * 0.25 + shell);
    const ux = Math.cos(yaw);
    const uy = 0;
    const uz = Math.sin(yaw);
    const vx = -uz * Math.sin(tilt);
    const vy = Math.cos(tilt);
    const vz = ux * Math.sin(tilt);
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const project = makeProj(0, 0.18, center, center, radius);
    const laneCount = baseLinesPerShell + (shell < extraLineShells ? 1 : 0);
    for (let lane = 0; lane < laneCount; lane++) {
      const laneOffset = (lane - (laneCount - 1) / 2) * (opts.bandSpread ?? 0.075);
      for (let segment = 0; segment < segments; segment++) {
        const angle = segment / segments * Math.PI * 2;
        const wobble = (0.085 * Math.sin(
          angle * 3 - t * 1.15 + lane * 0.24 + shell
        ) + 0.032 * Math.sin(angle * 5 + t * 0.72 - shell)) * (opts.wobMul ?? 1);
        const offset = laneOffset + wobble;
        const x = ux * Math.cos(angle) + vx * Math.sin(angle) + nx * offset;
        const y = uy * Math.cos(angle) + vy * Math.sin(angle) + ny * offset;
        const z = uz * Math.cos(angle) + vz * Math.sin(angle) + nz * offset;
        const length = Math.sqrt(x * x + y * y + z * z);
        const [px, py, zr] = project(x / length, y / length, z / length);
        const depth = (zr + 1) / 2;
        const frontDepth = Math.min(
          1,
          Math.max(0, (zr + 0.08) / 1.08)
        );
        const shimmerChunk = Math.floor(segment / segments * 16);
        const shimmerSeed = shell * 11 + lane;
        const shimmerTime = t * ((opts.shimmerSpeed ?? 0.55) / 0.55);
        const sparkle = Math.min(
          1,
          Math.max(
            0,
            0.62 + 0.25 * Math.sin(
              shimmerTime * 9.2 + shimmerSeed * 1.71 + shimmerChunk * 2.37
            ) + 0.13 * Math.sin(
              shimmerTime * 14.3 - shimmerSeed * 0.83 + shimmerChunk * 4.11
            )
          )
        );
        const shimmer = frontDepth * (0.48 + 0.52 * sparkle);
        dots.push({
          x: px,
          y: py,
          z: zr + Math.sin(cycle) * 0.04,
          r: nearRadius * (0.35 + 0.65 * depth + 0.2 * depth * depth),
          white: 0.62 - 0.38 * depth - 0.18 * shimmer,
          a: Math.min(
            1,
            0.14 + envelope2 * (0.34 + 0.28 * depth + 0.24 * shimmer)
          ),
          shimmer: true
        });
      }
    }
  }
  paint(ctx, dots, dark, opts.rMin);
};

// src/engine/ribbon.ts
var drawRibbon = (ctx, size, t, dark, o) => {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 * 0.78;
  const spin = o.spin ?? 1;
  const pt = makeProj(t * 0.1 * spin, 0.3, cx, cy, 1);
  const rs = radiusScale(size, o.rsPow ?? 0.6);
  const dots = [];
  const ghostN = o.ghostN ?? 150;
  for (let i = 0; i < ghostN; i++) {
    const d = fibDir(i, ghostN);
    const [px, py, z] = pt(d[0] * R, d[1] * R, d[2] * R);
    const depth = (z / R + 1) / 2;
    dots.push({ x: px, y: py, z, r: 0.8 * rs, white: 0.78, a: 0.1 + 0.22 * depth });
  }
  const ya = t * 0.24 * spin;
  const ta = 0.55 + 0.3 * Math.sin(t * 0.18) * spin;
  const ux = Math.cos(ya);
  const uy = 0;
  const uz = Math.sin(ya);
  const vx = -uz * Math.sin(ta);
  const vy = Math.cos(ta);
  const vz = ux * Math.sin(ta);
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  const baseLanes = o.lanes ?? 5;
  const segs = o.segs ?? 88;
  const lanes = Math.max(1, Math.round(baseLanes * (o.bandMul ?? 1)));
  for (let w = 0; w < lanes; w++) {
    const laneOff = (w - (lanes - 1) / 2) * 0.075;
    const edge = Math.abs(w - (lanes - 1) / 2) / Math.max(1, (lanes - 1) / 2);
    for (let k = 0; k < segs; k++) {
      const a = k / segs * 2 * Math.PI;
      const wob = (0.16 * Math.sin(a * 3 - t * 1.7 + w * 0.22) + 0.07 * Math.sin(a * 5 + t * 1.1)) * (o.wobMul ?? 1);
      const off = laneOff + wob;
      const x = ux * Math.cos(a) + vx * Math.sin(a) + nx * off;
      const y = uy * Math.cos(a) + vy * Math.sin(a) + ny * off;
      const z = uz * Math.cos(a) + vz * Math.sin(a) + nz * off;
      const l = Math.sqrt(x * x + y * y + z * z);
      const [px, py, zr] = pt(x / l * R, y / l * R, z / l * R);
      const depth = (zr / R + 1) / 2;
      dots.push({
        x: px,
        y: py,
        z: zr,
        r: ((o.rBase ?? 1.1) + (o.rDepth ?? 1.7) * depth) * (1 - 0.25 * edge) * rs,
        white: 0.52 - 0.44 * depth + 0.18 * edge,
        a: 0.4 + 0.6 * depth
      });
    }
  }
  paint(ctx, dots, dark, o.rMin);
};

// src/engine/registry.ts
var MODE_DRAWS = {
  idle: drawIdle,
  orbits: drawOrbits,
  connecting: drawConnecting,
  globe: drawGlobe,
  rubik: drawRubik,
  wave: drawWave,
  ribbon: drawRibbon,
  responding: drawResponding,
  morph: drawMorph
};

// src/engine/profiles.ts
var COUNT_PAIRS = [
  ["latRings", "lonDensity"],
  ["rings", "lonDensity"],
  ["lanes", "segs"]
];
var COUNT_KEYS = ["orbitN", "ghostN", "pulseN", "pointN"];
var ICON_DENSITY_KEYS = ["iconD"];
var RADIUS_KEYS = [
  "rBase",
  "rDepth",
  "rActive",
  "rDot",
  "ghostR",
  "partR",
  "partRDepth"
];
function scaleCounts(opts, scale) {
  const out = { ...opts };
  const done = /* @__PURE__ */ new Set();
  const rt = Math.sqrt(scale);
  for (const [a, b] of COUNT_PAIRS) {
    const va = out[a];
    const vb = out[b];
    if (va != null && vb != null && !done.has(a) && !done.has(b)) {
      out[a] = Math.max(2, Math.round(va * rt));
      out[b] = Math.max(2, Math.round(vb * rt));
      done.add(a);
      done.add(b);
    }
  }
  for (const k of COUNT_KEYS) {
    const v = out[k];
    if (v != null && !done.has(k)) out[k] = Math.max(1, Math.round(v * scale));
  }
  for (const k of ICON_DENSITY_KEYS) {
    const v = out[k];
    if (v != null) out[k] = Math.max(0.02, v * scale);
  }
  return out;
}
function scaleRadii(opts, scale) {
  const out = { ...opts };
  for (const k of RADIUS_KEYS) {
    const v = out[k];
    if (v != null) out[k] = v * scale;
  }
  out.rSizeMul = (out.rSizeMul ?? 1) * scale;
  return out;
}
var BASE_PROFILES = {
  idle: {
    pointN: 132,
    rBase: 0.68,
    rDepth: 1.5,
    rsPow: 0.6,
    rMin: 0.3
  },
  globe: {
    latRings: 17,
    lonDensity: 44,
    rBase: 0.6,
    rDepth: 1.7,
    rBoost: 1,
    inkFar: 0.62,
    inkSpan: 0.54,
    rsPow: 0.6,
    rMin: 0.3
  },
  orbits: {
    orbitN: 12,
    ghostN: 30,
    bandCount: 2,
    bandSpread: 0.064,
    wobMul: 1,
    ghostR: 0.9,
    ghostA: 0.5,
    rBase: 1.1,
    rDepth: 1.7,
    particles: 5,
    partR: 1.55,
    partRDepth: 2.1,
    rsPow: 0.6,
    rMin: 0.3
  },
  connecting: {
    pointN: 132,
    bodyRadius: 0.39,
    lobeRadius: 0.2,
    lobeGap: 0.17,
    gapPulse: 0.012,
    laneCount: 3,
    nodeMinSegments: 10,
    bridgeStrands: 3,
    signalSpeed: 0.28,
    rBase: 1.1,
    rDepth: 1.8,
    rsPow: 0.6,
    rMin: 0.3
  },
  rubik: {
    latRings: 15,
    lonDensity: 40,
    moveCount: 14,
    rBase: 0.6,
    rDepth: 1.7,
    rActive: 0.3,
    inkFar: 0.62,
    inkSpan: 0.54,
    rsPow: 0.6,
    rMin: 0.3
  },
  wave: {
    rings: 15,
    lonDensity: 40,
    rBase: 0.6,
    rDepth: 1.7,
    rsPow: 0.6,
    rMin: 0.3
  },
  ribbon: {
    lanes: 5,
    segs: 88,
    ghostN: 150,
    rBase: 1.1,
    rDepth: 1.7,
    rsPow: 0.6,
    rMin: 0.3
  },
  responding: {
    pulseN: 156,
    shellCount: 3,
    pulseSpeed: 0.17,
    ribbonLineCount: 25,
    bandSpread: 0.075,
    wobMul: 1,
    dotDensity: 2.8,
    dotScale: 1.75,
    shimmerSpeed: 0.55,
    rBase: 0.7,
    rDepth: 1.6,
    rsPow: 0.6,
    rMin: 0.3
  },
  morph: {
    rDot: 0.021,
    iconD: 1,
    rMin: 0.25
  }
};

// src/presets.ts
var STATE_TO_MODE = {
  idle: "idle",
  working: "orbits",
  connecting: "connecting",
  searching: "globe",
  solving: "rubik",
  listening: "wave",
  composing: "ribbon",
  responding: "responding",
  shaping: "morph"
};
var PRESETS = {
  idle: {
    128: { speed: 0.72, count: 1.55, size: 0.95 },
    96: { speed: 0.76, count: 1.15, size: 0.98 },
    64: { speed: 0.8, count: 0.78, size: 1 },
    32: { speed: 1, count: 0.2, size: 1.95 }
  },
  orbits: {
    128: { speed: 1.7, count: 1.9, size: 0.92 },
    96: { speed: 1.8, count: 1.45, size: 0.96 },
    64: { speed: 1.885, count: 1, size: 1 },
    32: { speed: 3.9, count: 0.238, size: 2.4 }
  },
  connecting: {
    128: { speed: 2.15, count: 1.4, size: 0.94 },
    96: { speed: 2.3, count: 1.05, size: 0.97 },
    64: { speed: 2.4, count: 0.72, size: 1 },
    32: { speed: 3, count: 0.24, size: 1.85 }
  },
  globe: {
    128: { speed: 1.85, count: 0.95, size: 1.02, extra: { scanMul: 4.08, dimBase: 0.45 } },
    96: { speed: 1.95, count: 0.68, size: 1.08, extra: { scanMul: 4.08, dimBase: 0.45 } },
    64: { speed: 2.015, count: 0.42, size: 1.15, extra: { scanMul: 4.08, dimBase: 0.45 } },
    32: { speed: 2.665, count: 0.105, size: 1.75, extra: { scanMul: 4.335, dimBase: 0.45 } }
  },
  rubik: {
    128: { speed: 1.65, count: 0.82, size: 0.95 },
    96: { speed: 1.72, count: 0.58, size: 1 },
    64: { speed: 1.82, count: 0.35, size: 1.05 },
    32: { speed: 1.95, count: 0.088, size: 1.9 }
  },
  wave: {
    128: { speed: 3.8, count: 0.8, size: 0.92 },
    96: { speed: 4.05, count: 0.56, size: 0.96 },
    64: { speed: 4.388, count: 0.341, size: 1 },
    32: { speed: 3.998, count: 0.105, size: 1.6 }
  },
  ribbon: {
    128: { speed: 2.1, count: 0.65, size: 0.78, extra: { spin: 0, bandMul: 3.9, wobMul: 1 } },
    96: { speed: 2.2, count: 0.44, size: 0.82, extra: { spin: 0, bandMul: 3.9, wobMul: 1 } },
    64: { speed: 2.34, count: 0.25, size: 0.85, extra: { spin: 0, bandMul: 3.9, wobMul: 1 } },
    32: { speed: 3.12, count: 0.051, size: 1.073, extra: { spin: 0, bandMul: 4.94, wobMul: 1 } }
  },
  responding: {
    128: { speed: 2.2, count: 1.75, size: 0.92 },
    96: { speed: 2.35, count: 1.3, size: 0.96 },
    64: { speed: 2.5, count: 0.9, size: 1 },
    32: { speed: 3.1, count: 0.22, size: 1.8 }
  },
  morph: {
    128: { speed: 2.1, count: 1, size: 0.3, extra: { spread: 1.45 } },
    96: { speed: 2.25, count: 0.75, size: 0.34, extra: { spread: 1.45 } },
    64: { speed: 2.405, count: 0.54, size: 0.395, extra: { spread: 1.45 } },
    32: { speed: 2.08, count: 0.53, size: 1.011, extra: { spread: 1.45 } }
  }
};
var cache = /* @__PURE__ */ new Map();
function resolvePreset(state, size) {
  const key = `${state}-${size}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const mode = STATE_TO_MODE[state];
  const preset = PRESETS[mode][size];
  let opts = { ...BASE_PROFILES[mode] };
  if (preset.count !== 1) opts = scaleCounts(opts, preset.count);
  if (preset.size !== 1) opts = scaleRadii(opts, preset.size);
  if (preset.extra) opts = { ...opts, ...preset.extra };
  const resolved = { mode, speed: preset.speed, opts };
  cache.set(key, resolved);
  return resolved;
}

// src/theme.ts
function ancestorTheme(element) {
  let node = element;
  while (node) {
    const theme = node.getAttribute("data-theme") ?? node.getAttribute("data-coreui-theme");
    if (theme === "dark") {
      return true;
    }
    if (theme === "light") {
      return false;
    }
    if (node.classList.contains("dark")) {
      return true;
    }
    if (node.classList.contains("light")) {
      return false;
    }
    node = node.parentElement;
  }
  return null;
}
function systemPrefersDark() {
  return typeof matchMedia === "undefined" || matchMedia("(prefers-color-scheme: dark)").matches;
}
function resolveDark(theme, element) {
  if (theme === "dark") {
    return true;
  }
  if (theme === "light") {
    return false;
  }
  return ancestorTheme(element) ?? systemPrefersDark();
}
function addMediaListener(mediaQuery, listener) {
  if (!mediaQuery) {
    return () => void 0;
  }
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }
  mediaQuery.addListener(listener);
  return () => mediaQuery.removeListener(listener);
}

// src/types.ts
var ORB_STATES = [
  "idle",
  "working",
  "connecting",
  "searching",
  "solving",
  "listening",
  "composing",
  "responding",
  "shaping"
];
var ORB_SIZES = [32, 64, 96, 128];
var ORB_THEMES = ["auto", "dark", "light"];
var ORB_VARIANTS = ["classic", "aurora", "glass"];

// src/thinking-orb.ts
var DEFAULT_LABELS = {
  idle: "Ready",
  working: "Working\u2026",
  connecting: "Connecting\u2026",
  searching: "Searching\u2026",
  solving: "Solving\u2026",
  listening: "Listening\u2026",
  composing: "Composing\u2026",
  responding: "Responding\u2026",
  shaping: "Shaping\u2026"
};
function includesValue(values, value) {
  return values.includes(value);
}
function resolveTarget(target) {
  const resolved = typeof target === "string" ? document.querySelector(target) : target;
  if (!resolved) {
    throw new Error("ThinkingOrb target was not found.");
  }
  if (resolved instanceof HTMLCanvasElement) {
    return { canvas: resolved, createdCanvas: false };
  }
  const canvas = document.createElement("canvas");
  canvas.dataset.thinkingOrbCanvas = "";
  resolved.append(canvas);
  return { canvas, createdCanvas: true };
}
function requestFrame(callback) {
  return typeof requestAnimationFrame === "function" ? requestAnimationFrame(callback) : window.setTimeout(() => callback(performance.now()), 16);
}
function cancelFrame(handle) {
  if (typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(handle);
    return;
  }
  window.clearTimeout(handle);
}
function createDistortionContext(context, distort) {
  const arc = (x, y, radius, start, end) => {
    const [px, py, influence] = distort(x, y, radius);
    context.arc(px, py, radius * (1 + 0.16 * influence), start, end);
  };
  const beginPath = context.beginPath.bind(context);
  const fill = context.fill.bind(context);
  return new Proxy(context, {
    get(target, property) {
      if (property === "arc") return arc;
      if (property === "beginPath") return beginPath;
      if (property === "fill") return fill;
      return Reflect.get(target, property, target);
    },
    set(target, property, value) {
      return Reflect.set(target, property, value, target);
    }
  });
}
var ThinkingOrb = class {
  canvas;
  createdCanvas;
  context;
  distortionContext;
  stateValue = "working";
  sizeValue = 64;
  themeValue = "auto";
  variantValue = "classic";
  speedValue = 1;
  pausedValue = false;
  interactiveValue = false;
  customAriaLabel = null;
  darkValue = true;
  reducedMotionValue = false;
  visibleValue = true;
  destroyed = false;
  running = false;
  frameHandle = 0;
  lastRenderedTime = 0.6;
  lastFrameAt = null;
  audioMeter = null;
  pointerX = 32;
  pointerY = 32;
  pointerStrength = 0;
  pointerTargetX = 32;
  pointerTargetY = 32;
  pointerTargetStrength = 0;
  intersectionObserver = null;
  mutationObserver = null;
  removeDarkMediaListener = () => void 0;
  removeMotionMediaListener = () => void 0;
  onVisibilityChange = () => {
    this.syncAnimation();
  };
  onThemeChange = () => {
    const nextDark = resolveDark(this.themeValue, this.canvas);
    if (nextDark === this.darkValue) {
      return;
    }
    this.darkValue = nextDark;
    this.render();
  };
  onReducedMotionChange = (event) => {
    this.reducedMotionValue = event.matches;
    if (event.matches) {
      this.pointerStrength = 0;
      this.pointerTargetStrength = 0;
    }
    this.render();
    this.syncAnimation();
  };
  onPointerMove = (event) => {
    if (!this.interactiveValue || this.reducedMotionValue) {
      return;
    }
    const bounds = this.canvas.getBoundingClientRect();
    const width = bounds.width || this.sizeValue;
    const height = bounds.height || this.sizeValue;
    this.pointerTargetX = Math.min(
      this.sizeValue,
      Math.max(0, (event.clientX - bounds.left) / width * this.sizeValue)
    );
    this.pointerTargetY = Math.min(
      this.sizeValue,
      Math.max(0, (event.clientY - bounds.top) / height * this.sizeValue)
    );
    this.pointerTargetStrength = 1;
    this.syncAnimation();
  };
  onPointerLeave = () => {
    if (!this.interactiveValue) {
      return;
    }
    this.pointerTargetStrength = 0;
    this.syncAnimation();
  };
  onPointerDown = (event) => {
    if (!this.interactiveValue || this.reducedMotionValue) {
      return;
    }
    if (event.pointerType !== "mouse") {
      event.preventDefault();
    }
    this.canvas.setPointerCapture?.(event.pointerId);
    this.onPointerMove(event);
  };
  onPointerUp = (event) => {
    this.canvas.releasePointerCapture?.(event.pointerId);
    if (event.pointerType !== "mouse") {
      this.onPointerLeave();
    }
  };
  constructor(target, options = {}) {
    if (typeof document === "undefined") {
      throw new Error("ThinkingOrb requires a browser DOM.");
    }
    const { canvas, createdCanvas } = resolveTarget(target);
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("ThinkingOrb requires CanvasRenderingContext2D support.");
    }
    this.canvas = canvas;
    this.createdCanvas = createdCanvas;
    this.context = context;
    this.distortionContext = createDistortionContext(
      context,
      this.distortPoint
    );
    if (options.className && createdCanvas) {
      canvas.className = options.className;
    }
    this.setupObservers();
    this.update(options);
  }
  get state() {
    return this.stateValue;
  }
  get size() {
    return this.sizeValue;
  }
  get theme() {
    return this.themeValue;
  }
  get variant() {
    return this.variantValue;
  }
  get speed() {
    return this.speedValue;
  }
  get paused() {
    return this.pausedValue;
  }
  get interactive() {
    return this.interactiveValue;
  }
  get snapshot() {
    return {
      state: this.stateValue,
      size: this.sizeValue,
      theme: this.themeValue,
      variant: this.variantValue,
      speed: this.speedValue,
      paused: this.pausedValue,
      interactive: this.interactiveValue,
      dark: this.darkValue,
      reducedMotion: this.reducedMotionValue,
      visible: this.visibleValue
    };
  }
  update(options = {}) {
    this.assertActive();
    if (options.state !== void 0) {
      if (!includesValue(ORB_STATES, options.state)) {
        throw new TypeError(`Unknown ThinkingOrb state: ${String(options.state)}`);
      }
      this.stateValue = options.state;
    }
    if (options.size !== void 0) {
      if (!includesValue(ORB_SIZES, options.size)) {
        throw new TypeError("ThinkingOrb size must be 32, 64, 96, or 128.");
      }
      this.sizeValue = options.size;
    }
    if (options.theme !== void 0) {
      if (!includesValue(ORB_THEMES, options.theme)) {
        throw new TypeError(`Unknown ThinkingOrb theme: ${String(options.theme)}`);
      }
      this.themeValue = options.theme;
    }
    if (options.variant !== void 0) {
      if (!includesValue(ORB_VARIANTS, options.variant)) {
        throw new TypeError(`Unknown ThinkingOrb variant: ${String(options.variant)}`);
      }
      this.variantValue = options.variant;
    }
    if (options.speed !== void 0) {
      if (!Number.isFinite(options.speed) || options.speed <= 0) {
        throw new TypeError("ThinkingOrb speed must be a positive number.");
      }
      this.speedValue = options.speed;
    }
    if (options.paused !== void 0) {
      this.pausedValue = Boolean(options.paused);
    }
    if (options.interactive !== void 0) {
      this.interactiveValue = Boolean(options.interactive);
      if (!this.interactiveValue) {
        this.pointerStrength = 0;
        this.pointerTargetStrength = 0;
      }
    }
    if ("ariaLabel" in options) {
      this.customAriaLabel = options.ariaLabel?.trim() || null;
    }
    this.darkValue = resolveDark(this.themeValue, this.canvas);
    this.configureCanvas();
    this.render();
    this.syncAnimation();
    return this;
  }
  setState(state) {
    return this.update({ state });
  }
  setTheme(theme) {
    return this.update({ theme });
  }
  setVariant(variant) {
    return this.update({ variant });
  }
  /** Read an existing Web Audio analyser. The caller owns its audio graph. */
  setAudioSource(analyser) {
    this.assertActive();
    this.audioMeter = analyser ? new AudioMeter(analyser) : null;
    return this.render();
  }
  setSpeed(speed) {
    return this.update({ speed });
  }
  setInteractive(interactive) {
    return this.update({ interactive });
  }
  pause() {
    return this.update({ paused: true });
  }
  resume() {
    return this.update({ paused: false });
  }
  get usesAmbientClock() {
    return this.variantValue === "aurora" || this.variantValue === "glass";
  }
  render(timeSeconds) {
    this.assertActive();
    const dpr = this.resizeBackingStore();
    const { mode, speed: baseSpeed, opts } = resolvePreset(
      this.stateValue,
      this.sizeValue
    );
    const now = performance.now();
    const elapsed = this.lastFrameAt === null ? 0 : (now - this.lastFrameAt) / 1e3;
    this.lastFrameAt = now;
    const rate = this.usesAmbientClock ? 1 : baseSpeed;
    const effectiveTime = timeSeconds ?? (this.reducedMotionValue ? 0.6 : this.lastRenderedTime + (this.pausedValue ? 0 : elapsed * rate * this.speedValue));
    this.lastRenderedTime = effectiveTime;
    if (!this.pausedValue && !this.reducedMotionValue && this.visibleValue && document.visibilityState !== "hidden") {
      this.audioMeter?.sample(elapsed);
    }
    const levels = this.reducedMotionValue ? SILENCE : this.audioMeter?.levels ?? SILENCE;
    const reacting = levels.bass + levels.mid + levels.high > 0;
    const interacting = this.interactiveValue && !this.reducedMotionValue && this.pointerStrength > 1e-3;
    if (this.variantValue === "glass") {
      const radius = this.sizeValue * 0.4;
      drawGlass(
        this.context,
        this.canvas.width,
        effectiveTime,
        this.darkValue,
        this.stateValue,
        (this.pointerX - this.sizeValue / 2) / radius,
        (this.pointerY - this.sizeValue / 2) / radius,
        interacting ? this.pointerStrength : 0,
        levels
      );
      return this;
    }
    this.context.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.context.clearRect(0, 0, this.sizeValue, this.sizeValue);
    if (this.variantValue === "aurora") {
      drawAurora(
        this.context,
        this.sizeValue,
        effectiveTime,
        this.darkValue,
        this.stateValue,
        interacting || reacting ? this.distortPoint : void 0
      );
      return this;
    }
    const drawContext = interacting || reacting ? this.distortionContext : this.context;
    MODE_DRAWS[mode](
      drawContext,
      this.sizeValue,
      effectiveTime,
      this.darkValue,
      opts
    );
    return this;
  }
  destroy(options = {}) {
    if (this.destroyed) {
      return;
    }
    this.stop();
    this.audioMeter = null;
    this.intersectionObserver?.disconnect();
    this.mutationObserver?.disconnect();
    this.removeDarkMediaListener();
    this.removeMotionMediaListener();
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.canvas.removeEventListener("pointerenter", this.onPointerMove);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
    this.canvas.removeEventListener("pointercancel", this.onPointerLeave);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    if ((options.removeCanvas ?? this.createdCanvas) && this.canvas.isConnected) {
      this.canvas.remove();
    }
    this.destroyed = true;
  }
  setupObservers() {
    const darkQuery = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
    const motionQuery = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
    this.reducedMotionValue = motionQuery?.matches ?? false;
    this.removeDarkMediaListener = addMediaListener(
      darkQuery,
      this.onThemeChange
    );
    this.removeMotionMediaListener = addMediaListener(
      motionQuery,
      this.onReducedMotionChange
    );
    if (typeof MutationObserver !== "undefined") {
      this.mutationObserver = new MutationObserver(this.onThemeChange);
      this.mutationObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "data-theme", "data-coreui-theme"],
        subtree: true
      });
    }
    if (typeof IntersectionObserver !== "undefined") {
      this.intersectionObserver = new IntersectionObserver(([entry]) => {
        this.visibleValue = entry?.isIntersecting ?? true;
        this.syncAnimation();
      });
      this.intersectionObserver.observe(this.canvas);
    }
    document.addEventListener("visibilitychange", this.onVisibilityChange);
    this.canvas.addEventListener("pointerenter", this.onPointerMove);
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerleave", this.onPointerLeave);
    this.canvas.addEventListener("pointercancel", this.onPointerLeave);
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    this.canvas.addEventListener("pointerup", this.onPointerUp);
  }
  configureCanvas() {
    this.canvas.dataset.thinkingOrbState = this.stateValue;
    this.canvas.dataset.thinkingOrbTheme = this.themeValue;
    this.canvas.dataset.thinkingOrbVariant = this.variantValue;
    this.canvas.dataset.thinkingOrbInteractive = String(this.interactiveValue);
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute(
      "aria-label",
      this.customAriaLabel ?? DEFAULT_LABELS[this.stateValue]
    );
    this.canvas.style.width = `${this.sizeValue}px`;
    this.canvas.style.height = `${this.sizeValue}px`;
    this.canvas.style.display = "block";
    this.canvas.style.cursor = this.interactiveValue ? "crosshair" : "";
    this.canvas.style.touchAction = this.interactiveValue ? "none" : "";
  }
  resizeBackingStore() {
    const displayed = this.canvas.clientWidth || this.sizeValue;
    const limit = this.variantValue === "glass" ? 320 : this.variantValue === "aurora" ? 640 : 1024;
    const width = Math.min(limit, Math.round(displayed * this.getDevicePixelRatio()));
    if (this.canvas.width !== width) {
      this.canvas.width = width;
    }
    if (this.canvas.height !== width) {
      this.canvas.height = width;
    }
    return width / this.sizeValue;
  }
  getDevicePixelRatio() {
    return Math.min(2, window.devicePixelRatio || 1);
  }
  syncAnimation() {
    if (this.shouldAnimate()) {
      this.start();
      return;
    }
    this.stop();
  }
  shouldAnimate() {
    const baseAnimation = !this.pausedValue && !this.reducedMotionValue;
    const pointerAnimation = this.interactionNeedsFrame();
    return !this.destroyed && this.visibleValue && document.visibilityState !== "hidden" && (baseAnimation || pointerAnimation);
  }
  start() {
    if (this.running) {
      return;
    }
    this.lastFrameAt = performance.now();
    this.running = true;
    let nextPaint = 0;
    const loop = (timestamp) => {
      if (!this.running) {
        return;
      }
      if (this.usesAmbientClock && !this.interactionNeedsFrame()) {
        const interval = 1e3 / 30;
        if (timestamp + 1 < nextPaint) {
          this.frameHandle = requestFrame(loop);
          return;
        }
        nextPaint = (timestamp - nextPaint >= interval ? timestamp : nextPaint) + interval;
      } else {
        nextPaint = 0;
      }
      this.stepInteraction();
      this.render(
        this.pausedValue || this.reducedMotionValue ? this.lastRenderedTime : void 0
      );
      if (!this.shouldAnimate()) {
        this.running = false;
        this.lastFrameAt = null;
        return;
      }
      this.frameHandle = requestFrame(loop);
    };
    this.frameHandle = requestFrame(loop);
  }
  stop() {
    this.lastFrameAt = null;
    this.running = false;
    cancelFrame(this.frameHandle);
  }
  stepInteraction() {
    const positionEase = 0.2;
    const strengthEase = this.pointerTargetStrength > this.pointerStrength ? 0.24 : 0.14;
    this.pointerX += (this.pointerTargetX - this.pointerX) * positionEase;
    this.pointerY += (this.pointerTargetY - this.pointerY) * positionEase;
    this.pointerStrength += (this.pointerTargetStrength - this.pointerStrength) * strengthEase;
    if (Math.abs(this.pointerStrength) < 5e-4) {
      this.pointerStrength = 0;
    }
  }
  interactionNeedsFrame() {
    if (!this.interactiveValue || this.reducedMotionValue) {
      return false;
    }
    return Math.abs(this.pointerTargetStrength - this.pointerStrength) > 1e-3 || this.pointerTargetStrength > 0 && (Math.abs(this.pointerTargetX - this.pointerX) > 0.05 || Math.abs(this.pointerTargetY - this.pointerY) > 0.05);
  }
  distortPoint = (x, y, dotRadius2) => {
    let energy = 0;
    if (this.audioMeter && !this.reducedMotionValue) {
      const { bass, mid, high } = this.audioMeter.levels;
      const center = this.sizeValue / 2;
      const dx = x - center;
      const dy = y - center;
      const ripple = Math.sin(dx * 15 / this.sizeValue + this.lastRenderedTime * 3);
      const expansion = 0.105 * bass + 0.035 * mid;
      const moveX = dx * expansion - dy * high * 0.08;
      const moveY = dy * expansion + ripple * this.sizeValue * (0.047 * mid + 0.023 * high);
      energy = bass + 1.5 * mid + 2 * high;
      const room = Math.max(0, center - Math.max(Math.abs(dx), Math.abs(dy)) - dotRadius2);
      const travel = Math.max(Math.abs(moveX), Math.abs(moveY)) + 0.16 * energy * dotRadius2;
      const gain = travel > 0 ? room / Math.sqrt(room * room + travel * travel) : 1;
      x += moveX * gain;
      y += moveY * gain;
      energy *= gain;
    }
    if (this.pointerStrength <= 1e-3) return [x, y, energy];
    const deltaX = x - this.pointerX;
    const deltaY = y - this.pointerY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const radius = this.sizeValue * 0.55;
    if (distance >= radius || distance <= 1e-4) {
      return [x, y, energy];
    }
    const normalized = 1 - distance / radius;
    const influence = normalized * normalized * (3 - 2 * normalized) * this.pointerStrength;
    const directionX = deltaX / distance;
    const directionY = deltaY / distance;
    const push = this.sizeValue * 0.105 * influence;
    const twist = this.sizeValue * 0.018 * influence;
    return [
      x + directionX * push - directionY * twist,
      y + directionY * push + directionX * twist,
      influence + energy
    ];
  };
  assertActive() {
    if (this.destroyed) {
      throw new Error("ThinkingOrb has been destroyed.");
    }
  }
};
function createThinkingOrb(target, options = {}) {
  return new ThinkingOrb(target, options);
}

// src/thinking-orb-element.ts
var HTMLElementBase = typeof globalThis.HTMLElement === "undefined" ? class {
} : globalThis.HTMLElement;
function stateAttribute(value) {
  return ORB_STATES.includes(value) ? value : "working";
}
function sizeAttribute(value) {
  const size = Number(value);
  return ORB_SIZES.includes(size) ? size : 64;
}
function themeAttribute(value) {
  return ORB_THEMES.includes(value) ? value : "auto";
}
function variantAttribute(value) {
  return ORB_VARIANTS.includes(value) ? value : "classic";
}
function speedAttribute(value) {
  const speed = Number(value);
  return Number.isFinite(speed) && speed > 0 ? speed : 1;
}
var ThinkingOrbElement = class extends HTMLElementBase {
  static observedAttributes = [
    "state",
    "size",
    "theme",
    "variant",
    "speed",
    "paused",
    "interactive",
    "aria-label"
  ];
  controller = null;
  connectedCallback() {
    if (this.controller || !(this instanceof HTMLElement)) {
      return;
    }
    this.style.display ||= "inline-block";
    this.style.lineHeight ||= "0";
    this.style.verticalAlign ||= "middle";
    const canvas = document.createElement("canvas");
    canvas.dataset.thinkingOrbCanvas = "";
    this.replaceChildren(canvas);
    this.controller = new ThinkingOrb(canvas, this.readOptions());
  }
  disconnectedCallback() {
    this.controller?.destroy({ removeCanvas: false });
    this.controller = null;
  }
  attributeChangedCallback() {
    this.controller?.update(this.readOptions());
  }
  get orb() {
    return this.controller;
  }
  get state() {
    return stateAttribute(this.getAttribute("state"));
  }
  set state(value) {
    this.setAttribute("state", value);
  }
  get variant() {
    return variantAttribute(this.getAttribute("variant"));
  }
  set variant(value) {
    this.setAttribute("variant", value);
  }
  get size() {
    return sizeAttribute(this.getAttribute("size"));
  }
  set size(value) {
    this.setAttribute("size", String(value));
  }
  get theme() {
    return themeAttribute(this.getAttribute("theme"));
  }
  set theme(value) {
    this.setAttribute("theme", value);
  }
  get speed() {
    return speedAttribute(this.getAttribute("speed"));
  }
  set speed(value) {
    this.setAttribute("speed", String(value));
  }
  get paused() {
    return this.hasAttribute("paused");
  }
  set paused(value) {
    this.toggleAttribute("paused", value);
  }
  get interactive() {
    return this.hasAttribute("interactive");
  }
  set interactive(value) {
    this.toggleAttribute("interactive", value);
  }
  readOptions() {
    return {
      state: this.state,
      size: this.size,
      theme: this.theme,
      variant: this.variant,
      speed: this.speed,
      paused: this.paused,
      interactive: this.interactive,
      ariaLabel: this.getAttribute("aria-label")
    };
  }
};
function defineThinkingOrb(tagName = "thinking-orb") {
  if (!tagName.includes("-")) {
    throw new TypeError("A custom-element name must contain a hyphen.");
  }
  if (typeof customElements !== "undefined" && !customElements.get(tagName)) {
    customElements.define(tagName, ThinkingOrbElement);
  }
  return ThinkingOrbElement;
}
export {
  MODE_DRAWS,
  ORB_SIZES,
  ORB_STATES,
  ORB_THEMES,
  ORB_VARIANTS,
  STATE_TO_MODE,
  ThinkingOrb,
  ThinkingOrbElement,
  createThinkingOrb,
  defineThinkingOrb,
  resolvePreset
};
