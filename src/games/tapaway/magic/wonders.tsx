import { type CSSProperties, useId } from "react";
import { type OwnSurprise, ownSurprise } from "@/games/letters/Surprises";
import { pick, shuffle } from "@/lib/random";
import {
  playBoing,
  playChimeNote,
  playClonk,
  playDing,
  playKnock,
  playLeaves,
  playPlink,
  playPlop,
  playRustle,
  playTwinkle,
  playWhirr,
  playWhoosh,
} from "@/lib/sfx";
import "./wonders.css";

// „Tippzauber“'s own surprises: wonders that move in a way no other surprise does (user request, 22 December 2026:
// „coole und lustige und interessante Dinge, die anders aussehen“) – a spinning top wobbling until it tips over, a
// paper plane looping the loop, dominoes toppling round a ring, a seed growing into a tree that drops its apple, a
// planet whose moon goes round it once, a crystal growing facet by facet. Like every surprise each is one thing at its
// spot, a few small HTML layers moved only by transform and opacity (`wonders.css`), drawn by the app in SVG, gone
// within its `lifeMs`.

/** CSS custom properties as a style. */
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** The outline round every drawing, as on the shared surprises. */
const LINE = "#5a3a2a";

const BRIGHT = ["#ff5d73", "#ffb703", "#3ec300", "#00b4d8", "#8e7dff", "#ff7bd0", "#ff8c42", "#2ec4b6"];

/** A small four-pointed sparkle, drawn round (0, 0) in a 20 × 20 box. */
function Sparkle({ color }: { color: string }) {
  return (
    <svg viewBox="-10 -10 20 20" role="presentation">
      <path d="M0 -9 Q1.6 -1.6 9 0 Q1.6 1.6 0 9 Q-1.6 1.6 -9 0 Q-1.6 -1.6 0 -9 Z" fill={color} stroke={LINE} strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

// ---------- Spinning top: it drops onto the spot, spins with its brim whirling, wobbles more and more, tips over. ----------

type TopParams = { body: string; dome: string; brim: [string, string]; knob: string };

/** When the top lands on its side, in ms (`tw-wd-top`, 72 % of 2.6 s). */
const TOP_TIPS_MS = 1870;

function TopView({ p }: { p: TopParams }) {
  // The brim: eight sectors in turn, seen from above and squashed by its layer, so turning it looks like spinning.
  const sectors = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const b = ((i + 1) * Math.PI) / 4;
    return `M0 0 L${46 * Math.cos(a)} ${46 * Math.sin(a)} A46 46 0 0 1 ${46 * Math.cos(b)} ${46 * Math.sin(b)} Z`;
  });
  return (
    <>
      <svg className="tw-wd-top-shadow" viewBox="-50 -10 100 20" role="presentation">
        <ellipse cx="0" cy="0" rx="40" ry="8" fill="#5a3a2a33" />
      </svg>
      <div className="tw-wd-top">
        <svg className="tw-wd-top-body" viewBox="-50 -60 100 120" role="presentation">
          <path d="M-44 0 Q-30 32 0 58 Q30 32 44 0 Z" fill={p.body} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
          <path d="M-20 18 Q-8 34 0 44" fill="none" stroke="#ffffff88" strokeWidth="4" strokeLinecap="round" />
          <path d="M-44 0 Q-40 -26 0 -30 Q40 -26 44 0 Z" fill={p.dome} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
          <rect x="-5" y="-52" width="10" height="24" rx="4" fill={p.knob} stroke={LINE} strokeWidth="2.5" />
          <circle cx="0" cy="-53" r="7" fill={p.knob} stroke={LINE} strokeWidth="2.5" />
        </svg>
        <span className="tw-wd-top-brim">
          <svg viewBox="-50 -50 100 100" role="presentation">
            {sectors.map((d, i) => (
              <path key={i} d={d} fill={p.brim[i % 2]} />
            ))}
            <circle cx="0" cy="0" r="46" fill="none" stroke={LINE} strokeWidth="4" />
            <circle cx="0" cy="0" r="14" fill={p.dome} stroke={LINE} strokeWidth="3" />
          </svg>
        </span>
      </div>
    </>
  );
}

const spinningTop = ownSurprise<TopParams>({
  name: "spinning-top",
  lifeMs: 2800,
  params: () => {
    const [body, dome, a, b, knob] = shuffle(BRIGHT);
    return { body, dome, brim: [a, b], knob };
  },
  View: TopView,
  sound: (_p, later, extra) => {
    playWhirr();
    later(playClonk, TOP_TIPS_MS);
    if (extra) later(() => playKnock(900), TOP_TIPS_MS + 260);
  },
});

// ---------- Paper plane: it glides in, loops the loop round the spot and glides off, leaving puffs behind. ----------

type PlaneParams = { paper: string; fold: string; puffs: { x: number; y: number; delay: number }[] };

/** The plane's whole flight, in ms (`tw-wd-plane`). */
const PLANE_MS = 2400;
/** The loop's radius and how far the plane comes from and goes, as shares of the surprise's size. */
const LOOP_R = 0.26;
const PLANE_REACH = 0.5;
/** The loop's middle above the spot, so the whole flight stays round it. */
const LOOP_LIFT = 0.12;

/** Where the plane is at `t` (0–1) of its flight, as shares of the size – the same path as `tw-wd-plane`. */
export function planeAt(t: number) {
  if (t < 0.25) return { x: -PLANE_REACH + (t / 0.25) * PLANE_REACH, y: LOOP_R - LOOP_LIFT };
  if (t < 0.7) {
    const a = ((t - 0.25) / 0.45) * 2 * Math.PI;
    return { x: LOOP_R * Math.sin(a), y: LOOP_R * Math.cos(a) - LOOP_LIFT };
  }
  return { x: ((t - 0.7) / 0.3) * PLANE_REACH, y: LOOP_R - LOOP_LIFT };
}

/** How many puffs the plane leaves, and when the last one comes. */
const PUFFS = 10;
const LAST_PUFF = 0.75;

function PlaneView({ p }: { p: PlaneParams }) {
  return (
    <>
      {p.puffs.map((puff, i) => (
        <span key={i} className="tw-wd-puff" style={vars({ "--x": puff.x, "--y": puff.y, "--delay": `${puff.delay}ms` })} />
      ))}
      <span className="tw-wd-plane">
        <svg className="tw-wd-plane-art" viewBox="-50 -30 100 60" role="presentation">
          <path d="M48 0 L-46 -24 L-28 1 Z" fill={p.paper} stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M48 0 L-28 1 L-40 20 Z" fill={p.fold} stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M44 -1 L-36 -16" stroke="#ffffffaa" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
    </>
  );
}

const paperPlane = ownSurprise<PlaneParams>({
  name: "paper-plane",
  lifeMs: 2700,
  params: () => {
    const paper = pick(["#ffffff", "#d8f1ff", "#ffe0ec", "#e4dcff"]);
    const fold = pick(["#ffb703", "#00b4d8", "#ff7bd0", "#3ec300", "#8e7dff"]);
    const puffs = Array.from({ length: PUFFS }, (_, i) => {
      const t = 0.06 + (i / (PUFFS - 1)) * (LAST_PUFF - 0.06);
      // A puff is left a little behind the plane's tail, where it was a moment before.
      const at = planeAt(Math.max(0, t - 0.03));
      return { x: at.x, y: at.y, delay: Math.round(t * PLANE_MS) };
    });
    return { paper, fold, puffs };
  },
  View: PlaneView,
  sound: (_p, later, extra) => {
    playWhoosh();
    later(playWhoosh, PLANE_MS * 0.55);
    if (extra) later(playTwinkle, PLANE_MS * 0.72);
  },
});

// ---------- Dominoes: a ring of them pops up, then they topple one after the other round it, and a star pops up. ----------

type Domino = { x: number; y: number; k: number; rot: number; sy: number; color: string; delay: number };
type DominoParams = { dominoes: Domino[]; star: string };

/** How many dominoes stand in the ring, and how long after each other they come and fall. */
const DOMINOES = 12;
const DOMINO_STEP_MS = 60;
/** When the star in the middle pops up, just after the last domino fell (`tw-wd-domino`: falls at 35–45 % of 2.3 s). */
const DOMINO_STAR_MS = 1650;

function DominoView({ p }: { p: DominoParams }) {
  return (
    <>
      {p.dominoes.map((d, i) => (
        <span
          key={i}
          className="tw-wd-domino"
          style={vars({ "--x": d.x, "--y": d.y, "--k": d.k, "--rot": `${d.rot}deg`, "--sy": d.sy, "--delay": `${d.delay}ms` })}
        >
          <svg viewBox="-10 -24 20 48" role="presentation">
            <rect x="-8" y="-22" width="16" height="44" rx="3.5" fill={d.color} stroke={LINE} strokeWidth="2.5" />
            <path d="M-6 0 H6" stroke="#ffffffaa" strokeWidth="2" />
            <circle cx="0" cy="-11" r="2.6" fill="#ffffff" />
            <circle cx="-3" cy="9" r="2.2" fill="#ffffff" />
            <circle cx="3" cy="14" r="2.2" fill="#ffffff" />
          </svg>
        </span>
      ))}
      <span className="tw-wd-domino-star" style={vars({ "--delay": `${DOMINO_STAR_MS}ms` })}>
        <svg viewBox="-50 -50 100 100" role="presentation">
          <path
            d="M0 -44 L12 -14 L44 -12 L19 8 L28 40 L0 22 L-28 40 L-19 8 L-44 -12 L-12 -14 Z"
            fill={p.star}
            stroke={LINE}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="-9" cy="2" r="3" fill={LINE} />
          <circle cx="9" cy="2" r="3" fill={LINE} />
          <path d="M-7 12 Q0 18 7 12" fill="none" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </span>
    </>
  );
}

const dominoes = ownSurprise<DominoParams>({
  name: "dominoes",
  lifeMs: 3000,
  params: () => {
    const colors = shuffle(BRIGHT);
    const start = Math.random() * Math.PI * 2;
    const turn = pick([1, -1]);
    const rx = 0.38;
    const ry = 0.15;
    const dominoes = Array.from({ length: DOMINOES }, (_, i) => {
      const a = start + turn * ((i * 2 * Math.PI) / DOMINOES);
      // The ring is seen from the front and a little above: the dominoes in front stand lower and bigger.
      const x = rx * Math.cos(a);
      const y = ry * Math.sin(a);
      // Each falls along the ring, onto the next: sideways where the ring runs across, shortened where it runs away.
      const tx = -rx * Math.sin(a) * turn;
      const ty = ry * Math.cos(a) * turn;
      const length = Math.hypot(tx / rx, ty / ry) || 1;
      const across = tx / rx / length;
      return {
        x,
        y,
        k: 0.85 + 0.15 * Math.sin(a),
        rot: Math.round(78 * across),
        sy: Math.round((1 - 0.6 * Math.abs(ty / ry / length)) * 100) / 100,
        color: colors[i % colors.length],
        delay: i * DOMINO_STEP_MS,
      };
    });
    // Drawn from the back of the ring to its front, so the dominoes in front stand before those behind them.
    dominoes.sort((a, b) => a.y - b.y);
    return { dominoes, star: pick(["#ffd23f", "#ffb703", "#ffe066"]) };
  },
  View: DominoView,
  sound: (_p, later, extra) => {
    playKnock(1200);
    later(playRustle, 820);
    if (extra) later(playDing, DOMINO_STAR_MS);
  },
});

// ---------- Apple tree: a seed drops into a mound, a tree shoots up, an apple ripens and drops with a bounce. ----------

type TreeParams = { leaves: string; dark: string; apple: string; left: boolean };

/** When the apple lands, in ms (`tw-wd-apple`, 79 % of 2.9 s). */
const APPLE_LANDS_MS = 2290;

function TreeView({ p }: { p: TreeParams }) {
  return (
    <div className={p.left ? "tw-wd-tree tw-wd-tree-left" : "tw-wd-tree"}>
      <svg className="tw-wd-mound" viewBox="-50 -14 100 28" role="presentation">
        <path d="M-46 12 Q-40 -12 0 -12 Q40 -12 46 12 Z" fill="#a8743f" stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M-40 10 Q0 4 40 10" fill="none" stroke="#7d5330" strokeWidth="2" />
      </svg>
      <svg className="tw-wd-seed" viewBox="-10 -14 20 28" role="presentation">
        <path d="M0 -12 Q9 -2 0 12 Q-9 -2 0 -12 Z" fill="#8a5a2b" stroke={LINE} strokeWidth="2" />
      </svg>
      <svg className="tw-wd-trunk" viewBox="-30 -60 60 120" role="presentation">
        <path d="M-6 58 Q-4 10 -5 -20 L5 -20 Q4 10 6 58 Z" fill="#9b6a3a" stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M-3 0 Q-14 -8 -20 -26" fill="none" stroke={LINE} strokeWidth="7" strokeLinecap="round" />
        <path d="M-3 0 Q-14 -8 -20 -26" fill="none" stroke="#9b6a3a" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M3 -8 Q14 -14 18 -32" fill="none" stroke={LINE} strokeWidth="7" strokeLinecap="round" />
        <path d="M3 -8 Q14 -14 18 -32" fill="none" stroke="#9b6a3a" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
      <svg className="tw-wd-crown" viewBox="-50 -36 100 72" role="presentation">
        <path
          d="M-30 30 Q-48 28 -46 10 Q-50 -10 -32 -16 Q-30 -34 -10 -32 Q2 -42 16 -32 Q36 -34 36 -14 Q50 -6 46 12 Q46 30 28 30 Q0 38 -30 30 Z"
          fill={p.leaves}
          stroke={LINE}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M-28 14 Q-16 22 -4 16 M8 20 Q20 26 30 16 M-18 -10 Q-6 -2 6 -10" fill="none" stroke={p.dark} strokeWidth="3" strokeLinecap="round" />
        <circle cx="-18" cy="-18" r="5" fill="#ffffff55" />
      </svg>
      <svg className="tw-wd-apple" viewBox="-14 -16 28 30" role="presentation">
        <path d="M0 -8 Q2 -14 6 -15" fill="none" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M1 -11 Q8 -16 11 -10 Q5 -8 1 -11 Z" fill="#3ec300" stroke={LINE} strokeWidth="1.5" />
        <path d="M0 -6 Q-12 -12 -12 1 Q-11 13 0 12 Q11 13 12 1 Q12 -12 0 -6 Z" fill={p.apple} stroke={LINE} strokeWidth="2.2" />
        <ellipse cx="-5" cy="-2" rx="2.5" ry="3.5" fill="#ffffff88" />
      </svg>
    </div>
  );
}

const appleTree = ownSurprise<TreeParams>({
  name: "apple-tree",
  lifeMs: 3000,
  params: () => {
    const [leaves, dark] = pick([
      ["#5cc254", "#2f8f3a"],
      ["#3fb37f", "#1f7a52"],
      ["#8fcf3c", "#4e8f1c"],
    ]);
    return { leaves, dark, apple: pick(["#ff3d5a", "#e8336d", "#ffc300", "#8fcf3c"]), left: Math.random() < 0.5 };
  },
  View: TreeView,
  sound: (_p, later, extra) => {
    playPlop();
    later(playBoing, APPLE_LANDS_MS);
    if (extra) later(playLeaves, 950);
  },
});

// ---------- Planet: a ringed planet turns up, its moon goes round it once – behind it and in front – and stars twinkle. ----------

type PlanetParams = { body: string; band: string; ring: string; moon: string; stars: { x: number; y: number; delay: number; color: string }[] };

/** When the moon comes round in front again, in ms (`tw-wd-moon`). */
const MOON_FRONT_MS = 350 + 2200;

function PlanetView({ p }: { p: PlanetParams }) {
  const clip = useId();
  return (
    <>
      <div className="tw-wd-planet">
        <svg className="tw-wd-planet-art" viewBox="-50 -50 100 100" role="presentation">
          <defs>
            <clipPath id={clip}>
              <circle cx="0" cy="0" r="24" />
            </clipPath>
          </defs>
          <g transform="rotate(-18)">
            <path d="M-46 0 A46 12 0 0 1 46 0" fill="none" stroke={LINE} strokeWidth="10" />
            <path d="M-46 0 A46 12 0 0 1 46 0" fill="none" stroke={p.ring} strokeWidth="5" />
          </g>
          <circle cx="0" cy="0" r="24" fill={p.body} />
          <g clipPath={`url(#${clip})`}>
            <path d="M-30 -10 Q0 -4 30 -12 L30 -4 Q0 4 -30 -2 Z" fill={p.band} />
            <path d="M-30 8 Q0 14 30 6 L30 11 Q0 19 -30 13 Z" fill={p.band} />
            <circle cx="9" cy="-14" r="4" fill="#ffffff44" />
          </g>
          <circle cx="0" cy="0" r="24" fill="none" stroke={LINE} strokeWidth="3" />
          <g transform="rotate(-18)">
            <path d="M-46 0 A46 12 0 0 0 46 0" fill="none" stroke={LINE} strokeWidth="10" strokeLinecap="round" />
            <path d="M-46 0 A46 12 0 0 0 46 0" fill="none" stroke={p.ring} strokeWidth="5" strokeLinecap="round" />
          </g>
        </svg>
      </div>
      <span className="tw-wd-orbit">
        <span className="tw-wd-moon">
          <svg viewBox="-12 -12 24 24" role="presentation">
            <circle cx="0" cy="0" r="10" fill={p.moon} stroke={LINE} strokeWidth="2.2" />
            <circle cx="-3" cy="-2" r="2.5" fill="#00000018" />
            <circle cx="4" cy="3" r="1.8" fill="#00000018" />
          </svg>
        </span>
      </span>
      {p.stars.map((s, i) => (
        <span key={i} className="tw-wd-star" style={vars({ "--x": s.x, "--y": s.y, "--delay": `${s.delay}ms` })}>
          <Sparkle color={s.color} />
        </span>
      ))}
    </>
  );
}

const planet = ownSurprise<PlanetParams>({
  name: "planet",
  lifeMs: 2800,
  params: () => {
    const [body, band, ring] = pick([
      ["#ffb36b", "#ff8c42", "#ffe08a"],
      ["#8ed0ff", "#4aa8e8", "#ffd6e0"],
      ["#c9a6ff", "#9a6bff", "#ffe066"],
      ["#7fe0b0", "#3fb37f", "#ffc3a0"],
      ["#ff9fb8", "#ff6b93", "#b8f0ff"],
    ]);
    const corners = shuffle([
      [-0.38, -0.3],
      [0.36, -0.32],
      [-0.4, 0.28],
      [0.4, 0.26],
    ]).slice(0, 3);
    const stars = corners.map(([x, y], i) => ({ x, y, delay: 300 + i * 380, color: pick(["#ffd23f", "#ffb703", "#ff9fd0"]) }));
    return { body, band, ring, moon: pick(["#ffe9a8", "#f6d36b", "#ffd7a8"]), stars };
  },
  View: PlanetView,
  sound: (_p, later, extra) => {
    playChimeNote(2);
    later(playTwinkle, 500);
    if (extra) later(() => playChimeNote(6), MOON_FRONT_MS - 300);
  },
});

// ---------- Crystal: a gem grows facet by facet, turns once to catch the light, and sparkles away. ----------

type CrystalParams = { light: string; mid: string; dark: string; glints: string };

/** The gem's facets, with which shade each takes and the point it grows from (its middle, in the 100 × 100 box). */
const FACETS: { points: string; shade: "light" | "mid" | "dark"; cx: number; cy: number }[] = [
  { points: "-24,-30 24,-30 14,-12 -14,-12", shade: "light", cx: 0, cy: -22 },
  { points: "-24,-30 -42,-12 -14,-12", shade: "mid", cx: -27, cy: -18 },
  { points: "24,-30 42,-12 14,-12", shade: "mid", cx: 27, cy: -18 },
  { points: "-14,-12 14,-12 0,40", shade: "mid", cx: 0, cy: 5 },
  { points: "-42,-12 -14,-12 0,40", shade: "dark", cx: -19, cy: 5 },
  { points: "42,-12 14,-12 0,40", shade: "dark", cx: 19, cy: 5 },
];
/** How long after each other the facets grow, in ms. */
const FACET_STEP_MS = 120;
/** When the gem is whole, in ms: the last facet's grow (`tw-wd-facet`, 0.5 s). */
const CRYSTAL_WHOLE_MS = (FACETS.length - 1) * FACET_STEP_MS + 500;
/** Where the glints flash on the gem, and when. */
const GLINTS = [
  { x: -0.25, y: -0.07, delay: CRYSTAL_WHOLE_MS },
  { x: 0.15, y: -0.18, delay: CRYSTAL_WHOLE_MS + 220 },
  { x: 0, y: 0.02, delay: 2300 },
];

function CrystalView({ p }: { p: CrystalParams }) {
  return (
    <>
      <div className="tw-wd-gem">
        {FACETS.map((f, i) => (
          <svg
            key={i}
            className="tw-wd-facet"
            viewBox="-50 -50 100 100"
            role="presentation"
            style={vars({ "--delay": `${i * FACET_STEP_MS}ms`, transformOrigin: `${f.cx + 50}% ${f.cy + 50}%` })}
          >
            <polygon points={f.points} fill={p[f.shade]} stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
            {i === 0 && <path d="M-16 -25 L8 -25" stroke="#ffffffcc" strokeWidth="3" strokeLinecap="round" />}
          </svg>
        ))}
      </div>
      {GLINTS.map((g, i) => (
        <span
          key={i}
          className={i === GLINTS.length - 1 ? "tw-wd-glint tw-wd-glint-last" : "tw-wd-glint"}
          style={vars({ "--x": g.x, "--y": g.y, "--delay": `${g.delay}ms` })}
        >
          <Sparkle color={p.glints} />
        </span>
      ))}
    </>
  );
}

const crystal = ownSurprise<CrystalParams>({
  name: "crystal",
  lifeMs: 2900,
  params: () =>
    pick([
      { light: "#ffc2cf", mid: "#ff3d5a", dark: "#c21d3f", glints: "#ffe066" },
      { light: "#bfe6ff", mid: "#1e9bff", dark: "#1257b0", glints: "#ffe066" },
      { light: "#bff5c9", mid: "#2fbf3a", dark: "#14803a", glints: "#ffe066" },
      { light: "#e6d4ff", mid: "#a24dff", dark: "#6a22b8", glints: "#ffe066" },
      { light: "#fff0b0", mid: "#ffb000", dark: "#c27a00", glints: "#ff9fd0" },
      { light: "#c8fbf2", mid: "#2ec4b6", dark: "#14807a", glints: "#ffe066" },
    ]),
  View: CrystalView,
  sound: (_p, later, extra) => {
    playPlink(3);
    later(playDing, CRYSTAL_WHOLE_MS);
    if (extra) later(playTwinkle, GLINTS[2].delay);
  },
});

/** This file's surprises. */
export const WONDERS: readonly OwnSurprise[] = [spinningTop, paperPlane, dominoes, appleTree, planet, crystal];
