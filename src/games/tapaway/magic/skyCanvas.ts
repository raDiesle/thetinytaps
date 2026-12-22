// Tippzauber's fireworks drawn on a canvas (user request, 22 December 2026: „mehr Effekte … die anders aussehen“):
// figures of light that live a moment after their bang – a dandelion whose seeds blow away, a jellyfish swimming up
// with waving tentacles, a cat's face that winks. Unlike Frei tippen's canvas kinds (`surpriseCanvas.ts`), which throw
// sparks and let them fly, these are drawn as figures: `step` works out where every part of the figure is at that
// moment as a short list of dots and lines (`frame`), and `draw` only paints that list. So the test can follow every
// part without a canvas. Everything is in the surprise's CSS pixels with (0, 0) at the spot; `size` is its size.

import { pick } from "@/lib/random";

/** The fireworks drawn on a canvas here. */
export const SKY_CANVAS_KINDS = ["dandelion", "jellyfish", "kitty"] as const;

/** One of them. */
export type SkyCanvasKind = (typeof SKY_CANVAS_KINDS)[number];

/** How long each runs, in seconds; its surprise stays a little longer, so the loop always ends by itself first. */
export const SKY_SECONDS: Record<SkyCanvasKind, number> = { dandelion: 2.8, jellyfish: 3.0, kitty: 2.8 };

/** The canvas's side, in surprise sizes: room for every part of every kind (they stay within 1.3 sizes of the spot). */
export const SKY_BOX = 2.7;

/** The finest a canvas is drawn: glowing dots need no more, and an old phone's 3× screen would raster 4× the pixels. */
export const SKY_MAX_DPR = 1.5;

/** One dandelion seed: its direction, how far out it sits, when it lets go and how it drifts. */
type Seed = { angle: number; reach: number; leave: number; drift: number; phase: number; color: string };

/** How a canvas firework looks this time; drawn once in `skyParams`, so drawing it again changes nothing. */
export type SkyParams =
  | { kind: "dandelion"; seeds: Seed[]; core: string; wind: 1 | -1 }
  | { kind: "jellyfish"; bell: string; inner: string; arms: string[]; tentacles: number[]; sway: 1 | -1 }
  | { kind: "kitty"; fur: string; eyes: string; wink: -1 | 0 | 1 };

// Bright colours that show on the light page as well as on a dark one.
const SETS = [
  ["#ff3d5a", "#ffb000", "#ff7a00"],
  ["#1e9bff", "#7b5cff", "#00c2ff"],
  ["#2fbf3a", "#ffc300", "#00a86b"],
  ["#ff4fb8", "#a24dff", "#ff3d5a"],
  ["#00b8a9", "#1e9bff", "#2fbf3a"],
  ["#a24dff", "#ff4fb8", "#1e9bff"],
];
const JELLIES = [
  { bell: "#ff4fb8", inner: "#a24dff", arms: ["#ff4fb8", "#ff7bd0", "#a24dff"] },
  { bell: "#00b4d8", inner: "#7b5cff", arms: ["#00c2ff", "#1e9bff", "#7b5cff"] },
  { bell: "#a24dff", inner: "#ff4fb8", arms: ["#a24dff", "#ff4fb8", "#00c2ff"] },
  { bell: "#ff7a00", inner: "#ff3d5a", arms: ["#ffb000", "#ff7a00", "#ff3d5a"] },
];
const FURS = ["#ff8c00", "#ff4fb8", "#a24dff", "#1e9bff", "#00b8a9", "#ff3d5a"];
const CAT_EYES = ["#2fbf3a", "#1e9bff", "#00a86b"];
const PUPIL = "#3a2340";
const NOSE = "#ff4f8b";

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (u: number) => 1 - (1 - clamp(u)) ** 3;

/** Draws this time's look of a canvas firework. */
export function skyParams(kind: SkyCanvasKind): SkyParams {
  switch (kind) {
    case "dandelion": {
      const colors = pick(SETS);
      const count = Math.round(rand(18, 23));
      const start = rand(0, Math.PI * 2);
      return {
        kind,
        core: colors[0],
        wind: pick([1, -1] as const),
        seeds: Array.from({ length: count }, (_, i) => ({
          angle: start + (i / count) * Math.PI * 2 + rand(-0.08, 0.08),
          reach: rand(0.88, 1.06),
          leave: rand(0, 0.65),
          drift: rand(0.1, 0.24),
          phase: rand(0, Math.PI * 2),
          color: colors[i % colors.length],
        })),
      };
    }
    case "jellyfish": {
      const look = pick(JELLIES);
      const n = pick([5, 6, 7]);
      return { kind, ...look, tentacles: Array.from({ length: n }, () => rand(0.85, 1.1)), sway: pick([1, -1] as const) };
    }
    case "kitty":
      return { kind, fur: pick(FURS), eyes: pick(CAT_EYES), wink: pick([-1, 0, 1] as const) };
  }
}

/** A round dot of light, or an oval one (`ry`), with a soft glow round it unless `glow` is 0. */
export type SkyDot = { x: number; y: number; r: number; ry?: number; color: string; alpha: number; glow?: number };
/** A line through `points` (x, y, x, y …), or a filled shape when `fill`. */
export type SkyLine = { points: number[]; width: number; color: string; alpha: number; fill?: boolean };

/** What one moment of a canvas firework shows. */
export interface SkyFrame {
  glows: SkyDot[];
  lines: SkyLine[];
  dots: SkyDot[];
}

/** A canvas firework running: `step` moves it on (false once it is over), `draw` paints the present moment. */
export interface SkyEffect {
  step: (dt: number) => boolean;
  draw: (ctx: CanvasRenderingContext2D) => void;
  /** What the present moment shows (for the test). */
  frame: () => SkyFrame;
}

/** Builds the running effect for `p` at `size` px. */
export function skyEffect(p: SkyParams, size: number): SkyEffect {
  const s = size;
  const total = SKY_SECONDS[p.kind];
  let t = 0;
  let frame: SkyFrame = { glows: [], lines: [], dots: [] };
  /** Glitter shed by the jellyfish's tentacles: each falls slowly and twinkles out. */
  const drips: { x: number; y: number; age: number; color: string }[] = [];
  let dripClock = 0;

  /** A rocket rising from below to the spot within `rise` s, a short trail of light behind it. */
  const rocket = (f: SkyFrame, rise: number, color: string) => {
    if (t >= rise) return;
    const u = easeOut(t / rise);
    const y = s * 0.9 * (1 - u);
    for (let k = 1; k <= 5; k++) f.dots.push({ x: 0, y: y + k * s * 0.07, r: s * 0.022 * (1 - k * 0.14), color, alpha: 0.85 - k * 0.15, glow: 0 });
    f.dots.push({ x: 0, y, r: s * 0.035, color: "#ffffff", alpha: 1, glow: 3 });
    f.glows.push({ x: 0, y, r: s * 0.12, color, alpha: 0.8 });
  };
  /** The flash of the bang at `at` s, gone within 0.3 s. */
  const flash = (f: SkyFrame, at: number, color: string) => {
    const k = (t - at) / 0.3;
    if (k >= 0 && k < 1) f.glows.push({ x: 0, y: 0, r: s * (0.35 + 0.3 * k), color, alpha: 1 - k });
  };

  const dandelion = (f: SkyFrame, q: Extract<SkyParams, { kind: "dandelion" }>) => {
    const bang = 0.35;
    rocket(f, bang, q.core);
    flash(f, bang, q.core);
    if (t < bang) return;
    const grow = easeOut((t - bang) / 0.35);
    // The seed head's heart glows until most seeds have gone.
    const coreAlpha = 1 - clamp((t - 1.5) / 0.5);
    if (coreAlpha > 0) f.dots.push({ x: 0, y: 0, r: s * 0.07 * grow, color: q.core, alpha: coreAlpha, glow: 2.4 });
    for (const seed of q.seeds) {
      const leaveAt = 1.0 + seed.leave;
      const dx = Math.cos(seed.angle);
      const dy = Math.sin(seed.angle);
      const r = s * 0.4 * seed.reach * grow;
      let x = dx * r;
      let y = dy * r;
      // Its tuft points outwards on the head and turns upwards once it flies, as a seed hangs under its little umbrella.
      let facing = seed.angle;
      const twinkle = 0.75 + 0.25 * Math.sin(t * 9 + seed.phase);
      if (t < leaveAt) {
        f.lines.push({ points: [dx * s * 0.05, dy * s * 0.05, x, y], width: s * 0.012, color: seed.color, alpha: 0.75 });
      } else {
        const fly = t - leaveAt;
        // A gust lifts it first, then it sinks slowly, rocking from side to side.
        x += q.wind * seed.drift * s * fly + dx * s * 0.12 * fly + Math.sin(fly * 4 + seed.phase) * s * 0.04;
        y += s * (-0.24 * fly + 0.13 * fly * fly) + dy * s * 0.06 * fly;
        const up = -Math.PI / 2;
        const turn = clamp(fly / 0.35);
        let delta = up - seed.angle;
        delta = Math.atan2(Math.sin(delta), Math.cos(delta));
        facing = seed.angle + delta * turn + Math.sin(fly * 4 + seed.phase) * 0.35 * turn;
        // Its stalk, long on the head, shrinks to the seed's own short stem.
        const stem = s * (0.03 + 0.04 * turn);
        f.lines.push({
          points: [x, y, x - Math.cos(facing) * stem, y - Math.sin(facing) * stem],
          width: s * 0.014,
          color: seed.color,
          alpha: twinkle,
        });
        f.dots.push({ x: x - Math.cos(facing) * stem, y: y - Math.sin(facing) * stem, r: s * 0.014, color: seed.color, alpha: twinkle, glow: 0 });
      }
      // The tuft: a little fan of hairs of light.
      const hair = s * 0.06 * grow;
      for (let h = -2; h <= 2; h++) {
        const a = facing + h * 0.42;
        f.lines.push({ points: [x, y, x + Math.cos(a) * hair, y + Math.sin(a) * hair], width: s * 0.01, color: seed.color, alpha: twinkle });
      }
      f.dots.push({ x, y, r: s * 0.018, color: "#ffffff", alpha: twinkle, glow: 0 });
      f.glows.push({ x, y, r: s * 0.09, color: seed.color, alpha: 0.45 * twinkle });
    }
  };

  const jellyfish = (f: SkyFrame, q: Extract<SkyParams, { kind: "jellyfish" }>, dt: number) => {
    const bang = 0.4;
    rocket(f, bang, q.bell);
    flash(f, bang, q.bell);
    if (t < bang) return;
    const life = t - bang;
    const grow = easeOut(life / 0.35);
    // It swims upwards in pushes: each squeeze of its bell sends it on a little.
    const beat = life * 1.5;
    const pulse = 1 + 0.1 * Math.sin(beat * Math.PI * 2) * grow;
    const cy = -s * (0.18 * easeOut(life / 2.4) + 0.03 * Math.sin(beat * Math.PI * 2 - 1));
    const rx = s * 0.36 * grow * pulse;
    const ry = s * 0.3 * grow * (2 - pulse);
    // The bang's sparks, flying out once round the forming bell.
    const k = life / 0.55;
    if (k < 1)
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const r = s * (0.18 + 0.5 * easeOut(k));
        const tail = s * 0.1;
        f.lines.push({
          points: [Math.cos(a) * (r - tail), Math.sin(a) * (r - tail), Math.cos(a) * r, Math.sin(a) * r],
          width: s * 0.022,
          color: q.arms[i % q.arms.length],
          alpha: 1 - k,
        });
      }
    // The bell: a soft dome of light with a scalloped rim, dots along its edge and a smaller arc inside.
    const dome: number[] = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI + (i / 16) * Math.PI;
      dome.push(Math.cos(a) * rx, cy + Math.sin(a) * ry);
    }
    for (let i = 0; i <= 12; i++) {
      const x = rx - (i / 12) * 2 * rx;
      dome.push(x, cy + Math.abs(Math.sin((i / 12) * Math.PI * 4)) * s * 0.045 * grow);
    }
    f.lines.push({ points: dome, width: 0, color: q.bell, alpha: 0.22, fill: true });
    f.lines.push({ points: dome, width: s * 0.016, color: q.bell, alpha: 0.85 });
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      f.dots.push({ x: Math.cos(a) * rx, y: cy + Math.sin(a) * ry, r: s * 0.024, color: q.bell, alpha: 1, glow: 2.2 });
    }
    for (let i = 1; i < 8; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      f.dots.push({ x: Math.cos(a) * rx * 0.55, y: cy + Math.sin(a) * ry * 0.55, r: s * 0.016, color: q.inner, alpha: 0.9, glow: 1.8 });
    }
    // Two small eyes and a blink, so it is someone.
    const eyesIn = clamp((life - 0.35) / 0.15);
    const blink = Math.abs(life - 1.45) < 0.09 ? 0.15 : 1;
    if (eyesIn > 0)
      for (const side of [-1, 1])
        f.dots.push({ x: side * rx * 0.3, y: cy - ry * 0.32, r: s * 0.028 * eyesIn, ry: s * 0.034 * eyesIn * blink, color: PUPIL, alpha: 1, glow: 0 });
    // The tentacles: lines of light growing down from the rim, a wave running along each.
    const n = q.tentacles.length;
    const reach = s * 0.6 * easeOut((life - 0.1) / 0.9);
    for (let i = 0; i < n; i++) {
      const baseX = rx * 0.78 * (-1 + (2 * i) / (n - 1));
      const len = reach * q.tentacles[i];
      const color = q.arms[i % q.arms.length];
      const pts: number[] = [];
      for (let j = 0; j <= 10; j++) {
        const d = (len * j) / 10;
        const wave = Math.sin((d / s) * 9 - t * 5 * q.sway + i * 1.3) * s * 0.07 * (j / 10);
        pts.push(baseX + wave, cy + s * 0.03 + d);
      }
      // Thinner towards its tip, in a few pieces.
      for (let j = 0; j < 10; j += 2) f.lines.push({ points: pts.slice(j * 2, j * 2 + 6), width: s * (0.026 - j * 0.0018), color, alpha: 0.95 - j * 0.04 });
      for (let j = 2; j <= 10; j += 4) f.glows.push({ x: pts[j * 2], y: pts[j * 2 + 1], r: s * 0.06, color, alpha: 0.4 });
      if (len > s * 0.3 && dripClock <= 0 && Math.random() < 1 / n && life < 2.1) drips.push({ x: pts[20], y: pts[21], age: 0, color });
    }
    dripClock = dripClock <= 0 ? 0.1 : dripClock - dt;
    for (const drip of drips) {
      const a = (1 - drip.age / 0.7) * (0.6 + 0.4 * Math.sin(drip.age * 20));
      f.dots.push({ x: drip.x, y: drip.y, r: s * 0.016, color: drip.color, alpha: Math.max(0, a), glow: 2.5 });
    }
  };

  /** The cat's outline round the spot, as unit points: a round head, its two ears pointed tips on it. */
  const outline: [number, number][] = [];
  for (let i = 0; i < 34; i++) {
    const a = -Math.PI / 2 + (i / 34) * Math.PI * 2;
    let r = 1;
    for (const ear of [-Math.PI / 2 - 0.62, -Math.PI / 2 + 0.62]) {
      const off = Math.abs(Math.atan2(Math.sin(a - ear), Math.cos(a - ear)));
      if (off < 0.36) r = Math.max(r, 1 + 0.6 * (1 - off / 0.36));
    }
    outline.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const kitty = (f: SkyFrame, q: Extract<SkyParams, { kind: "kitty" }>) => {
    const bang = 0.35;
    rocket(f, bang, q.fur);
    flash(f, bang, q.fur);
    if (t < bang) return;
    const life = t - bang;
    const head = s * 0.4;
    const fly = easeOut(life / 0.4);
    // From 1.55 s on, the figure lets go: its sparks sag and fall as a real firework's do, the face fading first.
    const sag = Math.max(0, life - 1.55);
    const fall = 0.5 * s * 0.7 * sag * sag;
    const face = 1 - clamp((life - 1.55) / 0.35);
    for (let i = 0; i < outline.length; i++) {
      const [ux, uy] = outline[i];
      const x = ux * head * fly;
      const y = uy * head * fly + fall * (0.7 + 0.3 * Math.sin(i * 2.1));
      const twinkle = sag > 0 ? 0.6 + 0.4 * Math.sin(t * 16 + i) : 1;
      if (fly < 0.97) {
        // Still flying out: a streak along its way.
        f.lines.push({ points: [x * 0.78, y * 0.78, x, y], width: s * 0.026, color: q.fur, alpha: 1 });
      }
      f.dots.push({ x, y, r: s * 0.027, color: i % 2 ? q.fur : "#ffd23f", alpha: twinkle, glow: 2.4 });
    }
    if (face <= 0) return;
    const show = (from: number, dur = 0.18) => clamp((life - from) / dur) * face;
    // The eyes pop in, and one of them winks (or both blink) once.
    const eyes = show(0.35);
    if (eyes > 0)
      for (const side of [-1, 1] as const) {
        const closing = q.wink === 0 || q.wink === side ? Math.abs(life - 1.0) < 0.14 : false;
        const open = closing ? 0.12 : 1;
        const x = side * head * 0.38;
        const y = -head * 0.1;
        const pop = Math.min(1, eyes * 1.25);
        f.dots.push({ x, y, r: head * 0.13 * pop, ry: head * 0.17 * pop * open, color: q.eyes, alpha: eyes, glow: 2 });
        if (!closing) {
          f.dots.push({ x, y, r: head * 0.045 * pop, ry: head * 0.14 * pop, color: PUPIL, alpha: eyes, glow: 0 });
          f.dots.push({ x: x + head * 0.04, y: y - head * 0.07, r: head * 0.03 * pop, color: "#ffffff", alpha: eyes, glow: 0 });
        }
      }
    // Its nose and little mouth.
    const nose = show(0.42);
    if (nose > 0) {
      const ny = head * 0.18;
      const w = head * 0.09;
      f.lines.push({ points: [-w, ny, w, ny, 0, ny + w * 0.9], width: 0, color: NOSE, alpha: nose, fill: true });
      const mouth: number[] = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        mouth.push((u - 0.5) * head * 0.44, ny + w * 0.9 + Math.abs(Math.sin(u * Math.PI * 2)) * head * 0.1);
      }
      f.lines.push({ points: mouth, width: s * 0.018, color: q.fur, alpha: nose });
    }
    // Three whiskers on each side grow out, then twitch.
    const whiskers = show(0.48, 0.25);
    if (whiskers > 0) {
      const twitch = life > 0.8 && life < 1.4 ? Math.sin((life - 0.8) * 22) * 0.09 * (1 - (life - 0.8) / 0.6) : 0;
      for (const side of [-1, 1])
        for (const k of [-1, 0, 1]) {
          const x0 = side * head * 0.3;
          const y0 = head * 0.28;
          const a = (side > 0 ? 0 : Math.PI) + side * (k * 0.22 + twitch);
          const len = head * 0.85 * easeOut(whiskers);
          f.lines.push({ points: [x0, y0, x0 + Math.cos(a) * len, y0 + Math.sin(a) * len], width: s * 0.017, color: q.fur, alpha: whiskers * 0.9 });
        }
    }
  };

  return {
    frame: () => frame,
    step(dt) {
      t += dt;
      if (t >= total) {
        frame = { glows: [], lines: [], dots: [] };
        return false;
      }
      const f: SkyFrame = { glows: [], lines: [], dots: [] };
      for (let i = drips.length - 1; i >= 0; i--) {
        const drip = drips[i];
        drip.age += dt;
        drip.y += s * 0.18 * dt;
        if (drip.age >= 0.7) drips.splice(i, 1);
      }
      if (p.kind === "dandelion") dandelion(f, p);
      else if (p.kind === "jellyfish") jellyfish(f, p, dt);
      else kitty(f, p);
      // The whole firework fades over its last 0.4 s, so nothing vanishes at once.
      const fade = clamp((total - t) / 0.4);
      if (fade < 1) for (const part of [...f.glows, ...f.lines, ...f.dots]) part.alpha *= fade;
      frame = f;
      return true;
    },
    draw(ctx) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const g of frame.glows) {
        if (g.alpha <= 0) continue;
        ctx.globalAlpha = Math.min(1, g.alpha) * 0.55;
        ctx.drawImage(glowSprite(g.color), g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
      }
      for (const l of frame.lines) {
        if (l.alpha <= 0 || l.points.length < 4) continue;
        ctx.globalAlpha = Math.min(1, l.alpha);
        ctx.beginPath();
        ctx.moveTo(l.points[0], l.points[1]);
        for (let i = 2; i < l.points.length; i += 2) ctx.lineTo(l.points[i], l.points[i + 1]);
        if (l.fill) {
          ctx.closePath();
          ctx.fillStyle = l.color;
          ctx.fill();
        } else {
          ctx.strokeStyle = l.color;
          ctx.lineWidth = l.width;
          ctx.stroke();
        }
      }
      for (const d of frame.dots) {
        if (d.alpha <= 0 || d.r <= 0) continue;
        const glow = d.glow ?? 2;
        if (glow > 0) {
          ctx.globalAlpha = Math.min(1, d.alpha) * 0.4;
          const g = d.r * glow;
          ctx.drawImage(glowSprite(d.color), d.x - g, d.y - g, g * 2, g * 2);
        }
        ctx.globalAlpha = Math.min(1, d.alpha);
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, d.r, d.ry ?? d.r, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}

const sprites = new Map<string, HTMLCanvasElement>();

/** A soft round glow in `color`, drawn once per colour and then only copied. */
function glowSprite(color: string): HTMLCanvasElement {
  let sprite = sprites.get(color);
  if (!sprite) {
    sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const g = sprite.getContext("2d");
    if (g) {
      const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(0.25, color);
      gradient.addColorStop(1, `${color}00`);
      g.fillStyle = gradient;
      g.fillRect(0, 0, 64, 64);
    }
    sprites.set(color, sprite);
  }
  return sprite;
}
