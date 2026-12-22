import { type CSSProperties, useEffect, useRef } from "react";
import { type OwnSurprise, ownSurprise } from "@/games/letters/Surprises";
import { pick, shuffle } from "@/lib/random";
import { playMeow } from "@/lib/realSounds";
import { playBlub, playCrackle, playFirework, playTwinkle, playWhoosh } from "@/lib/sfx";
import { SKY_BOX, SKY_MAX_DPR, SKY_SECONDS, type SkyCanvasKind, type SkyParams, skyEffect, skyParams } from "./skyCanvas";
import "./sky.css";

// „Tippzauber“'s own surprises: fireworks that look unlike the shared ones (user request, 22 December 2026: „mehr
// Effekte … coole und lustige und interessante Dinge, die anders aussehen“). Frei tippen's fireworks throw sparks
// into rings, figures and showers; these are things of light that live a moment after their bang – a dandelion
// blowing its seeds away, a jellyfish swimming up, a cat's face that winks – and a string of crackers popping round
// in a ring before the big bang. Each is aimed at its spot and gone within its `lifeMs` (`sky.test.ts`).

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** The canvas firework's loop runs this much shorter than its surprise stays, so it always ends by itself first. */
const CANVAS_SPARE_MS = 200;

/** One small canvas round the spot, drawn by its own animation frame loop – never by React – which ends by itself. */
function SkyCanvas({ p, size }: { p: SkyParams; size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const box = SKY_BOX * size;
    const dpr = Math.min(window.devicePixelRatio || 1, SKY_MAX_DPR);
    canvas.width = Math.round(box * dpr);
    canvas.height = Math.round(box * dpr);
    const effect = skyEffect(p, size);
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const alive = effect.step(dt);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!alive) return;
      ctx.setTransform(dpr, 0, 0, dpr, (box / 2) * dpr, (box / 2) * dpr);
      effect.draw(ctx);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [p, size]);
  return <canvas ref={ref} className="tw-sky-canvas" style={vars({ "--box": `${SKY_BOX * size}px` })} />;
}

/** A canvas firework of `kind` as an own surprise, with its sounds. */
const canvasFirework = (kind: SkyCanvasKind, sound: (later: (run: () => void, ms: number) => unknown, extra: boolean) => void) =>
  ownSurprise<SkyParams>({
    name: kind,
    lifeMs: SKY_SECONDS[kind] * 1000 + CANVAS_SPARE_MS,
    params: () => skyParams(kind),
    View: SkyCanvas,
    sound: (_p, later, extra) => sound(later, extra),
  });

/** How the cracker ring looks this time. */
type CrackerParams = {
  pops: { x: number; y: number; color: string; turn: number }[];
  streaks: { angle: number; color: string }[];
  flash: string;
};

/** How many crackers pop round the ring, one after the other. */
const CRACKERS = 12;
/** Seconds between two crackers. */
export const CRACKER_STEP = 0.085;
/** When the big bang in the middle comes, in seconds: as the last cracker has popped. */
export const CRACKER_BANG = CRACKERS * CRACKER_STEP + 0.38;

const CRACKER_SETS = [
  ["#ff3d5a", "#ffb000"],
  ["#1e9bff", "#ff4fb8"],
  ["#2fbf3a", "#ff7a00"],
  ["#a24dff", "#ffc300"],
  ["#00b8a9", "#ff3d5a"],
];

function crackerParams(size: number): CrackerParams {
  const colors = pick(CRACKER_SETS);
  const start = Math.random() * Math.PI * 2;
  const turn = pick([1, -1]);
  return {
    pops: Array.from({ length: CRACKERS }, (_, i) => {
      const a = start + turn * (i / CRACKERS) * Math.PI * 2;
      return { x: Math.cos(a) * size * 0.45, y: Math.sin(a) * size * 0.45, color: colors[i % 2], turn: Math.random() * 45 };
    }),
    streaks: Array.from({ length: 16 }, (_, i) => ({ angle: (i / 16) * 360, color: shuffle(colors)[0] })),
    flash: colors[0],
  };
}

/** The ring of crackers: a string of small star-shaped pops running round the spot, then one bang in its middle. */
function CrackerView({ p }: { p: CrackerParams; size: number }) {
  return (
    <div className="tw-sky-cracker">
      <svg className="tw-sky-fuse" viewBox="-50 -50 100 100" aria-hidden="true">
        <circle r="45" fill="none" stroke="#c98a3a" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
      </svg>
      {p.pops.map((pop, i) => (
        <span
          key={i}
          className="tw-sky-pop"
          style={vars({ "--x": `${pop.x}px`, "--y": `${pop.y}px`, "--delay": `${(i * CRACKER_STEP).toFixed(3)}s`, "--r": `${pop.turn}deg` })}
        >
          <svg viewBox="-10 -10 20 20" aria-hidden="true">
            <polygon points={STAR_POINTS} fill={pop.color} />
            <circle r="2.8" fill="#fff" />
          </svg>
        </span>
      ))}
      <span className="tw-sky-bang" style={vars({ "--c": p.flash })} />
      <div className="tw-sky-ring">
        {p.streaks.map((streak, i) => (
          <span key={i} className="tw-sky-streak" style={vars({ "--a": `${streak.angle}deg`, "--c": streak.color })} />
        ))}
      </div>
    </div>
  );
}

/** An eight-rayed star of a pop, in a box of -10…10. */
const STAR_POINTS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  const r = i % 2 ? 3.6 : 10;
  return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
}).join(" ");

/** This file's surprises. */
export const SKY_FIREWORKS: readonly OwnSurprise[] = [
  canvasFirework("dandelion", (later, extra) => {
    playFirework(0.35, false);
    // The wind blowing the seeds away.
    later(playWhoosh, 950);
    if (extra) later(playTwinkle, 1500);
  }),
  canvasFirework("jellyfish", (later, extra) => {
    playFirework(0.4, false);
    later(playBlub, 900);
    if (extra) later(playTwinkle, 1700);
  }),
  canvasFirework("kitty", (later, extra) => {
    playFirework(0.35, false);
    // It meows as it winks.
    later(playMeow, 1250);
    if (extra) later(playTwinkle, 1900);
  }),
  ownSurprise<CrackerParams>({
    name: "crackers",
    lifeMs: 2500,
    params: crackerParams,
    View: CrackerView,
    sound: (_p, later, extra) => {
      // The string crackling round, then the bang in the middle.
      playCrackle();
      later(() => playFirework(0.05, false), Math.round(CRACKER_BANG * 1000) - 50);
      if (extra) later(playTwinkle, Math.round(CRACKER_BANG * 1000) + 400);
    },
  }),
];
