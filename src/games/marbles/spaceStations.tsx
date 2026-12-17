// The Weltraumbahn's five stations between its rows (K-18, 16 December 2026: each run has elements of its own): a moon
// swing under a smiling star, a starry line that lights up to a whale made of stars, a galaxy the ball swirls through,
// a chain of drowsy asteroids with low gravity, and a row of radar dishes that look after the ball and call a satellite.

import { memo } from "react";
import { playClimbNote, playCountNote, playCreak, playGiggle, playHop, playPing, playSwirl, playTwinkle, playWhale } from "@/lib/sfx";
import { decay, wobble, wobbleSeconds } from "./level";
import { BALL_R, type Pt } from "./path";
import { bump, CYAN, Dust, DUST_S, ease, GLOW, GOLD, PALE, PINK, starPoints } from "./spaceSpots";
import { PLACES, type Place } from "./track";
import { TrackRail } from "./trackLook";
import { anyStirring, Piece, SETTLED_S, stirring } from "./trackPieces";
import { Builder, sample, TAU, UNDER } from "./trackStretches";
import { INK, type StretchArtProps, type WorldStation } from "./trackTheme";

/** A point `r` from `c` at `deg` from straight down, to the right when positive. */
const hung = (c: Pt, r: number, deg: number): Pt => ({ x: c.x + r * Math.sin((deg * Math.PI) / 180), y: c.y + r * Math.cos((deg * Math.PI) / 180) });

/* ---------- Swing: the moon swing ---------- */

/**
 * The moon hangs on two ropes from a star at `c`: the things roll `r` from the star along its inside (`inside` is where the
 * moon's skin lies), in over its right horn (`horn` degrees from straight down), up to `left` and out again at `out`.
 */
const SWING = { c: { x: 338, y: 454 }, r: 300, inside: 325, horn: 44, left: -35, out: 24, tip: 19 };
/** How long after the push to the left the moon hangs there with its right horn low, for the things to roll out. */
const SWING_HOLD_S = 1.5;

/** How far the moon has swung (degrees, to the left) `age` seconds after a thing pushed it: over, held, and swinging out to a stop. */
const swung = (age: number) =>
  age >= SETTLED_S
    ? 0
    : age < SWING_HOLD_S
      ? SWING.tip * ease(age / 0.55)
      : SWING.tip * Math.cos(2.7 * (age - SWING_HOLD_S)) * decay(1.45 * (age - SWING_HOLD_S));

const swing = (() => {
  const b = new Builder(PLACES.swing.from, 0);
  const { c, r, horn, left, out } = SWING;
  const along = (from: number, to: number) => sample(24, (k) => hung(c, r, from + (to - from) * k));
  b.line({ x: 612, y: 668 }, { speed: 540 });
  b.curve({ x: 560, y: 668 }, hung(c, r, horn - 8), { speed: 540 });
  b.go(along(horn - 8, left + 14), { event: b.cue(), speed: 620 });
  b.go(along(left + 14, left), { event: b.cue(), speed: 330 });
  b.go(along(left, left + 14), { speed: 330 });
  b.go(along(left + 14, out), { speed: 500 });
  b.curve({ x: PLACES.swing.to.x - 20, y: PLACES.swing.to.y - 34 }, PLACES.swing.to);
  return b.done();
})();

/** The crescent of the moon as a bowl, its ropes and its face, awake or asleep; the star at `SWING.c` is drawn apart. */
const MoonSwing = memo(function MoonSwing({ awake }: { awake: boolean }) {
  const { c, inside, horn } = SWING;
  const [l, r] = [hung(c, inside, -horn), hung(c, inside, horn)];
  const thick = 66;
  // The outer edge's circle goes through both horns and `thick` under the inside's lowest point.
  const half = r.x - c.x;
  const sag = c.y + inside + thick - r.y;
  const outer = (half * half + sag * sag) / (2 * sag);
  const face = c.y + inside + thick / 2 - 2;
  return (
    <g>
      {[l, r].map((p) => (
        <g key={p.x} strokeLinecap="round">
          <line x1={c.x} y1={c.y} x2={p.x} y2={p.y} stroke={INK} strokeWidth="11" />
          <line x1={c.x} y1={c.y} x2={p.x} y2={p.y} stroke={PALE} strokeWidth="5" />
        </g>
      ))}
      <path
        d={`M${l.x} ${l.y} A${inside} ${inside} 0 0 0 ${r.x} ${r.y} A${outer} ${outer} 0 0 1 ${l.x} ${l.y} Z`}
        fill="#ffe58a"
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d={`M${c.x - 118} ${c.y + 350} Q${c.x} ${c.y + 408} ${c.x + 118} ${c.y + 350}`}
        fill="none"
        stroke="#f2bd45"
        strokeWidth="9"
        strokeLinecap="round"
        opacity="0.7"
      />
      <g transform={`translate(${c.x} ${face})`} stroke={INK} strokeLinecap="round">
        <circle cx="-60" cy="4" r="10" fill={PINK} stroke="none" opacity="0.8" />
        <circle cx="60" cy="4" r="10" fill={PINK} stroke="none" opacity="0.8" />
        {awake ? (
          <g>
            <circle cx="-32" cy="-5" r="9" fill={INK} stroke="none" />
            <circle cx="32" cy="-5" r="9" fill={INK} stroke="none" />
            <circle cx="-29" cy="-8" r="3" fill="#fff" stroke="none" />
            <circle cx="35" cy="-8" r="3" fill="#fff" stroke="none" />
            <path d="M-13 4 Q0 24 13 4 Z" fill="#b23a98" strokeWidth="3.5" strokeLinejoin="round" />
          </g>
        ) : (
          <path d="M-42 -6 Q-32 4 -22 -6 M22 -6 Q32 4 42 -6 M-9 9 Q0 15 9 9" fill="none" strokeWidth="4.5" />
        )}
      </g>
      {[l, r].map((p) => (
        <circle key={p.x} cx={p.x} cy={p.y} r="9" fill={GOLD} stroke={INK} strokeWidth="3.5" />
      ))}
    </g>
  );
});

/** The big star that holds the moon swing. */
const SwingStar = memo(function SwingStar() {
  const { x, y } = SWING.c;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="66" fill={GLOW} opacity="0.3" />
      <polygon points={starPoints(52, 30)} fill={GOLD} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M-17 -4 Q-11 -12 -5 -4 M5 -4 Q11 -12 17 -4" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M-8 7 Q0 15 8 7" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M-5 -36 L-12 -22" stroke="#fff6c9" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
});

/** The moon swing: it rocks as a thing drops in, swings over as the thing runs up its left side, and lets it roll out over its lowered right horn. */
function SwingArt({ layer, ages: [landed, pushed], onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const { c, inside } = SWING;
  const rest = !anyStirring([landed, pushed]);
  return (
    <g>
      <TrackRail a={PLACES.swing.from} b={{ x: 616, y: 668 }} />
      <Piece
        layer="back"
        box={{ x: 40, y: c.y - 10, w: 630, h: inside + 90 }}
        turn={{ deg: swung(pushed) + wobble(landed, 2.5, 5, 1.2), x: c.x, y: c.y }}
        rest={rest}
      >
        <g data-tap onPointerDown={(e) => onTap(1, e)}>
          <rect x="100" y={c.y + 210} width="476" height="180" fill="transparent" />
          <MoonSwing awake={stirring(landed, 3) || stirring(pushed, 3)} />
        </g>
      </Piece>
      <Piece layer="back" box={{ x: c.x - 70, y: c.y - 70, w: 140, h: 140 }} turn={{ deg: wobble(landed, 14, 7, 1.2), x: c.x, y: c.y }} rest={rest}>
        <g data-tap onPointerDown={(e) => onTap(0, e)}>
          <circle cx={c.x} cy={c.y} r="68" fill="transparent" />
          <SwingStar />
        </g>
      </Piece>
    </g>
  );
}

/* ---------- Left: the whale made of stars ---------- */

/** The stars the things roll over, from right to left, as the middle of a thing on them; the whale's nose sends it back at `nose`. */
const LINE_STARS: Pt[] = [
  { x: 1120, y: 892 },
  { x: 985, y: 884 },
  { x: 850, y: 897 },
  { x: 715, y: 889 },
];
/** Where the starry line ends, how far left the things fly onto the whale's nose, and where the rail back begins. */
const WHALE = { end: { x: 628, y: 896 }, nose: 566, back: { x: 640, y: 988 }, cue: LINE_STARS.length };
/** How long a star stays lit, and the whale; then the light goes out within a second. */
const LIT_S = 2.4;

const starLine = (() => {
  const b = new Builder(PLACES.left.from, 0);
  for (const star of LINE_STARS) {
    b.line({ x: star.x + 18, y: star.y - 1 }, { speed: 520 });
    b.line(star, { event: b.cue(), speed: 520 });
  }
  b.line(WHALE.end, { speed: 520 });
  b.curve({ x: WHALE.nose + 4, y: 903 }, { x: WHALE.nose, y: 934 }, { speed: 440 });
  b.curve({ x: WHALE.nose + 14, y: 984 }, WHALE.back, { event: b.cue(), speed: 380 });
  b.row(PLACES.left.to);
  return b.done();
})();

/** The joined stars the line goes along, as what a thing rolls on. */
const LINE_POINTS: Pt[] = [PLACES.left.from, ...LINE_STARS, WHALE.end].map((p) => ({ x: p.x, y: p.y + UNDER }));
/** How bright something lit `age` seconds ago still is. */
const lit = (age: number, stays = LIT_S) => (age >= SETTLED_S ? 0 : Math.min(1, age / 0.12) * (1 - ease(age - stays)));

/** One star of the starry line at 0, 0, still dim or shining. */
const LineStar = memo(function LineStar({ shining }: { shining: boolean }) {
  return (
    <g>
      {shining && <circle r="40" fill={GLOW} opacity="0.55" />}
      <polygon points={starPoints(26, 14)} fill={shining ? GOLD : "#9d92e0"} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <circle cx="-5" cy="-7" r="4" fill={shining ? "#fff" : PALE} />
    </g>
  );
});

/** The whale's stars: its nose first, then along its back to the fluke and back along its belly. */
const WHALE_STARS: Pt[] = [
  { x: 536, y: 944 },
  { x: 470, y: 884 },
  { x: 372, y: 872 },
  { x: 262, y: 896 },
  { x: 178, y: 936 },
  { x: 82, y: 876 },
  { x: 74, y: 988 },
  { x: 186, y: 972 },
  { x: 268, y: 1030 },
  { x: 390, y: 1054 },
  { x: 494, y: 1022 },
];
const WHALE_SHAPE =
  "M536 944 C528 908 504 892 470 884 C436 874 404 870 372 872 C330 874 296 882 262 896 C232 908 208 928 178 936 C162 914 132 884 82 876 C70 904 84 926 112 942 C84 950 70 966 74 988 C112 996 152 990 186 972 C206 1002 234 1020 268 1030 C306 1046 348 1054 390 1054 C430 1054 466 1044 494 1022 C524 1002 542 974 536 944 Z";

/** The whale drawn into the sky, its stars joined: asleep and faint, or shining with its eye open. */
const StarWhale = memo(function StarWhale({ shining }: { shining: boolean }) {
  const line = shining ? "#bff3ff" : "#7f78c9";
  return (
    <g>
      <path d={WHALE_SHAPE} fill={shining ? "#3f8fe0" : "#2c2a70"} stroke={line} strokeWidth="5" strokeLinejoin="round" />
      <path d="M300 1024 C340 1038 420 1040 488 1004" fill="none" stroke={line} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <path
        d="M360 985 C340 1004 318 1010 296 1004 C304 984 326 972 350 966"
        fill={shining ? "#2f76c4" : "#25235f"}
        stroke={line}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {shining ? (
        <g>
          <circle cx="458" cy="944" r="13" fill="#fff" />
          <circle cx="462" cy="943" r="8" fill={INK} />
          <circle cx="465" cy="939" r="3" fill="#fff" />
          <path d="M486 978 Q512 984 526 964" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <circle cx="446" cy="972" r="10" fill={PINK} opacity="0.75" />
        </g>
      ) : (
        <path d="M446 944 Q458 954 470 944 M490 980 Q508 982 520 968" fill="none" stroke={line} strokeWidth="5" strokeLinecap="round" />
      )}
      {WHALE_STARS.map((p, i) => (
        <polygon
          key={i}
          points={starPoints(i % 3 ? 11 : 15, i % 3 ? 5 : 7)}
          transform={`translate(${p.x} ${p.y})`}
          fill={shining ? GOLD : "#a79ee0"}
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
});

/** A starry line lighting up star by star under the things, until one bumps the whale's nose and the whole whale shines. */
function StarLineArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const rest = !anyStirring(ages, LIT_S + 1);
  const whale = ages[WHALE.cue];
  const [last, end] = LINE_POINTS.slice(-2);
  const points = (list: Pt[]) => list.map((p) => `${p.x},${p.y}`).join(" ");
  return (
    <g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline points={points(LINE_POINTS)} stroke={INK} strokeWidth="18" />
        <polyline points={points(LINE_POINTS)} stroke="#7d74c9" strokeWidth="10" />
        <polyline points={points(LINE_POINTS)} stroke={PALE} strokeWidth="2.5" opacity="0.6" />
      </g>
      {LINE_STARS.map((star, i) => {
        const at = { x: star.x, y: star.y + UNDER + 16 };
        // The line from the star before lights up with the star.
        const [a, b] = [LINE_POINTS[i], LINE_POINTS[i + 1]];
        const shine = lit(ages[i]);
        return (
          <g key={star.x}>
            <Piece layer="back" box={{ x: b.x - 12, y: Math.min(a.y, b.y) - 12, w: a.x - b.x + 24, h: Math.abs(a.y - b.y) + 24 }} fade={shine} rest={rest}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={GOLD} strokeWidth="10" strokeLinecap="round" />
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            </Piece>
            <Piece
              layer="back"
              box={{ x: at.x - 44, y: at.y - 44, w: 88, h: 88 }}
              turn={{ deg: wobble(ages[i], 22, 8, 1.6), x: at.x, y: at.y, scale: 1 + 0.2 * bump(ages[i], 0.5) }}
              rest={rest}
            >
              <g data-tap onPointerDown={(e) => onTap(i, e)} transform={`translate(${at.x} ${at.y})`}>
                <circle r="44" fill="transparent" />
                <LineStar shining={shine > 0.5} />
              </g>
            </Piece>
          </g>
        );
      })}
      {/* The line's last piece, over to the whale, shines with it */}
      <Piece layer="back" box={{ x: end.x - 12, y: end.y - 20, w: last.x - end.x + 24, h: 40 }} fade={lit(whale)} rest={rest}>
        <line x1={last.x} y1={last.y} x2={end.x} y2={end.y} stroke={GOLD} strokeWidth="10" strokeLinecap="round" />
        <line x1={last.x} y1={last.y} x2={end.x} y2={end.y} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </Piece>
      <Piece
        layer="back"
        box={{ x: 50, y: 852, w: 510, h: 222 }}
        turn={{ deg: wobble(whale, 2.2, 5, 1.4), x: 420, y: 960, dx: -10 * bump(whale, 0.4) }}
        rest={rest}
      >
        <g data-tap onPointerDown={(e) => onTap(WHALE.cue, e)}>
          <StarWhale shining={stirring(whale, LIT_S + 0.4)} />
        </g>
      </Piece>
    </g>
  );
}

/* ---------- Round: the galaxy ---------- */

/** The galaxy lies tilted (`flat`): the things swirl in from its rim `r` to `near` round its bright heart and out again, `turns` round. */
const GALAXY = { c: { x: 440, y: 1232 }, r: 268, near: 104, flat: 0.47, turns: 1.24, from: 0.11, core: 40 };
/** The seconds the galaxy turns on after a thing came in, and how far: half a turn, after which its two arms look the same again. */
const GALAXY_SPIN_S = 4.5;

/** Where a thing is in the galaxy, `k` from 0 to 1. */
const galaxyAt = (k: number): Pt => {
  const { c, r, near, flat, turns, from } = GALAXY;
  const a = TAU * (from + turns * k);
  const out = near + (r - near) * Math.cos(Math.PI * k) ** 2;
  return { x: c.x + out * Math.cos(a), y: c.y + out * flat * Math.sin(a) };
};

const galaxy = (() => {
  const b = new Builder(PLACES.round.from, 0);
  const speed = 670;
  const into = galaxyAt(0);
  b.line({ x: 730, y: 1311 });
  b.curve({ x: 700, y: 1312 }, into);
  for (let i = 0; i < 4; i++)
    b.go(
      sample(24, (k) => galaxyAt((i + k) / 4)),
      { event: b.cue(), speed },
    );
  b.curve({ x: 170, y: 1350 }, PLACES.round.to, { speed: 500 });
  return b.done();
})();

/** One arm of the galaxy, a band winding out from its heart (drawn round 0, 0, seen from above), `wide` at its rim. */
const armPath = (wide: number, turn: number) => {
  const edge = (side: 1 | -1) =>
    sample(40, (k) => {
      const a = TAU * (0.78 * k + turn);
      const r = 30 + (GALAXY.r + 4 - 30) * k + side * wide * Math.sin(Math.PI * Math.min(1, k * 0.96 + 0.04)) * 0.5;
      return { x: r * Math.cos(a), y: r * Math.sin(a) };
    });
  return `M${[...edge(1), ...edge(-1).reverse()].map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L")} Z`;
};
/** The galaxy's little stars: how far out (0–1), where round (turns), how big. */
const GALAXY_STARS = [
  [0.9, 0.06, 9],
  [0.72, 0.3, 7],
  [0.97, 0.36, 6],
  [0.55, 0.14, 6],
  [0.82, 0.2, 5],
  [0.62, 0.44, 5],
];

/** The turning disc of the galaxy from above, round 0, 0: two pairs of arms and stars, the same again after half a turn. */
const GalaxyDisc = memo(function GalaxyDisc() {
  return (
    <g>
      <circle r={GALAXY.r + 26} fill="#b56be8" opacity="0.14" />
      <circle r={GALAXY.r * 0.78} fill="#b56be8" opacity="0.2" />
      <circle r={GALAXY.r * 0.5} fill="#ff8fb3" opacity="0.28" />
      {[0, 0.5].map((half) => (
        <g key={half}>
          <path d={armPath(84, half)} fill="#ff8fb3" />
          <path d={armPath(40, half + 0.012)} fill="#ffd9b8" />
          <path d={armPath(52, half + 0.25)} fill="#9a5be0" />
          <path d={armPath(22, half + 0.26)} fill="#ffa65c" />
          {GALAXY_STARS.map(([out, turn, size]) => {
            const a = TAU * (turn + half);
            return <circle key={turn} cx={GALAXY.r * out * Math.cos(a)} cy={GALAXY.r * out * Math.sin(a)} r={size * 1.15} fill="#fff" />;
          })}
        </g>
      ))}
    </g>
  );
});

/** The galaxy's bright heart round 0, 0. */
const GalaxyHeart = memo(function GalaxyHeart() {
  const { core } = GALAXY;
  return (
    <g>
      <ellipse rx={core * 1.75} ry={core * 1.15} fill="#ffc86b" opacity="0.55" />
      <ellipse rx={core * 1.35} ry={core * 0.9} fill="#ffe08a" />
      <ellipse rx={core * 0.9} ry={core * 0.6} fill="#fff8dc" />
      <path d="M0 -44 Q4 -4 46 0 Q4 4 0 44 Q-4 4 -46 0 Q-4 -4 0 -44 Z" fill="#fff" />
    </g>
  );
});

/** A galaxy seen from the side: it turns as a thing swirls in, and its heart swells with each quarter of the way. */
function GalaxyArt({ layer, ages, onTap }: StretchArtProps) {
  const { c, r, flat, core } = GALAXY;
  const rest = !anyStirring(ages, GALAXY_SPIN_S);
  const swell = ages.reduce((sum, age) => sum + bump(age, 0.6), 0);
  if (layer === "front") {
    return (
      <Piece
        layer="front"
        box={{ x: c.x - core * 2.3, y: c.y - core * 1.7, w: core * 4.6, h: core * 3.4 }}
        turn={{ deg: 0, x: c.x, y: c.y, scale: 1 + 0.2 * Math.min(1, swell) }}
        rest={rest}
      >
        <g data-tap onPointerDown={(e) => onTap(1, e)} transform={`translate(${c.x} ${c.y})`}>
          <circle r={core * 1.5} fill="transparent" />
          <GalaxyHeart />
        </g>
      </Piece>
    );
  }
  const half = r + 30;
  return (
    <g>
      <Piece
        layer="back"
        box={{ x: c.x - half, y: c.y - half, w: 2 * half, h: 2 * half }}
        turn={{ deg: ages[0] < GALAXY_SPIN_S ? 180 * (1 - (1 - ages[0] / GALAXY_SPIN_S) ** 2) : 0, x: c.x, y: c.y, sy: flat }}
        rest={rest}
      >
        <g data-tap onPointerDown={(e) => onTap(0, e)} transform={`translate(${c.x} ${c.y})`}>
          <circle r={half} fill="transparent" />
          <GalaxyDisc />
        </g>
      </Piece>
      <TrackRail a={PLACES.round.from} b={{ x: 738, y: 1311 }} />
      <TrackRail a={{ x: 176, y: 1350 }} b={PLACES.round.to} />
    </g>
  );
}

/* ---------- Hops: drowsy asteroids ---------- */

/** The asteroids: where a thing's middle is as it touches down, half the rock's width and height, and its colours. */
const ROCKS = [
  { x: 188, y: 1506, rx: 84, ry: 68, color: "#c7a6ff", dark: "#a37fe6" },
  { x: 402, y: 1532, rx: 78, ry: 57, color: "#ffb38a", dark: "#ea9065" },
  { x: 604, y: 1542, rx: 72, ry: 51, color: "#7fe0c3", dark: "#57c2a3" },
  { x: 790, y: 1556, rx: 63, ry: 45, color: "#8cc8ff", dark: "#62a8e6" },
];
/** How high over the higher end of a hop a thing flies, where it comes down on the rail, and how fast it goes: there is little gravity up here. */
const FLOAT = { rise: 80, down: { x: 934, y: 1603 }, speed: 500 };
/** How far a rock sinks under a landing (`wobble`'s arguments: a slow bob, as things float). */
const ROCK_BOB = [16, 6, 1.3] as const;
const ROCK_REST_S = Math.max(wobbleSeconds(ROCK_BOB[2]), 1.4);

const asteroids = (() => {
  const b = new Builder(PLACES.hops.from, 0);
  const hop = (to: Pt, rise: number, extra = {}) => {
    const a = b.at;
    // A parabola whose top lies `rise` over the higher of its ends.
    const top = Math.min(a.y, to.y) - rise;
    b.curve({ x: (a.x + to.x) / 2, y: 2 * top - (a.y + to.y) / 2 }, to, { speed: FLOAT.speed, ...extra });
  };
  hop(ROCKS[0], 6);
  ROCKS.forEach((_, i) => {
    hop(ROCKS[i + 1] ?? FLOAT.down, i === ROCKS.length - 1 ? 50 : FLOAT.rise, { event: b.cue() });
  });
  b.line(PLACES.hops.to);
  return b.done();
})();

/** An asteroid round 0, 0 with craters and a sleepy face; just hopped on it is wide awake. */
const Rock = memo(function Rock({ i, awake }: { i: number; awake: boolean }) {
  const { rx, ry, color, dark } = ROCKS[i];
  const p = (x: number, y: number) => `${(x * rx).toFixed(1)} ${(y * ry).toFixed(1)}`;
  return (
    <g>
      <path
        d={`M${p(-0.6, -0.86)} Q${p(0, -1.1)} ${p(0.58, -0.88)} Q${p(0.96, -0.6)} ${p(0.98, -0.1)} Q${p(1.04, 0.5)} ${p(0.6, 0.8)} Q${p(0.2, 1.08)} ${p(-0.3, 0.94)} Q${p(-0.86, 0.8)} ${p(-0.96, 0.24)} Q${p(-1.04, -0.5)} ${p(-0.6, -0.86)} Z`}
        fill={color}
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d={`M${p(-0.7, 0.5)} Q${p(-0.2, 0.86)} ${p(0.5, 0.6)}`} fill="none" stroke={dark} strokeWidth={ry * 0.18} strokeLinecap="round" />
      <ellipse cx={-0.68 * rx} cy={-0.28 * ry} rx={rx * 0.13} ry={ry * 0.15} fill={dark} />
      <ellipse cx={0.7 * rx} cy={-0.36 * ry} rx={rx * 0.11} ry={ry * 0.13} fill={dark} />
      <ellipse cx={0.76 * rx} cy={0.2 * ry} rx={rx * 0.08} ry={ry * 0.1} fill={dark} />
      <path d={`M${p(-0.46, -0.8)} Q${p(0, -0.94)} ${p(0.4, -0.82)}`} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      {awake ? (
        <g>
          {[-1, 1].map((side) => (
            <g key={side}>
              <circle cx={side * rx * 0.28} cy={-ry * 0.16} r={ry * 0.24} fill="#fff" stroke={INK} strokeWidth="3" />
              <circle cx={side * rx * 0.28 + 1} cy={-ry * 0.22} r={ry * 0.12} fill={INK} />
            </g>
          ))}
          <ellipse cy={ry * 0.36} rx={ry * 0.13} ry={ry * 0.16} fill={INK} />
        </g>
      ) : (
        <path
          d={`M${p(-0.42, -0.14)} Q${p(-0.28, 0.1)} ${p(-0.14, -0.14)} M${p(0.14, -0.14)} Q${p(0.28, 0.1)} ${p(0.42, -0.14)} M${p(-0.1, 0.34)} Q${p(0, 0.46)} ${p(0.1, 0.34)}`}
          fill="none"
          stroke={INK}
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
    </g>
  );
});

/** Four asteroids floating in a chain: each sinks under a thing's landing, looks up surprised and puffs dust. */
function AsteroidsArt({ layer, ages, onTap }: StretchArtProps) {
  const rest = !anyStirring(ages, ROCK_REST_S);
  if (layer === "front") {
    return (
      <g>
        {ROCKS.map(
          ({ x, y }, i) =>
            stirring(ages[i], DUST_S) && (
              <Piece key={x} layer="front" box={{ x: x - 90, y: y - 40, w: 180, h: 80 }} rest={false}>
                <Dust at={{ x, y: y + BALL_R }} age={ages[i]} spread={62} />
              </Piece>
            ),
        )}
      </g>
    );
  }
  return (
    <g>
      <TrackRail a={{ x: 900, y: 1601 }} b={PLACES.hops.to} />
      {ROCKS.map(({ x, y, rx, ry }, i) => {
        const cy = y + BALL_R + ry * 0.96;
        return (
          <Piece
            key={x}
            layer="back"
            box={{ x: x - rx - 10, y: cy - ry - 10, w: 2 * rx + 20, h: 2 * ry + 20 }}
            turn={{ deg: wobble(ages[i], 7, 5, 1.3), x, y: cy, dy: wobble(ages[i], ...ROCK_BOB) }}
            rest={rest}
          >
            <g data-tap onPointerDown={(e) => onTap(i, e)} transform={`translate(${x} ${cy})`}>
              <ellipse rx={rx + 10} ry={ry + 10} fill="transparent" />
              <Rock i={i} awake={stirring(ages[i], 1.4)} />
            </g>
          </Piece>
        );
      })}
    </g>
  );
}

/* ---------- Hang: radar dishes and a satellite ---------- */

/** The four dishes under the row, from right to left; each looks towards a thing `early` before it is over it. */
const DISHES = [1300, 1130, 960, 790];
const DISH = { y: 1978, ground: 2046, early: 240, pace: 470, look: 42, watch: 0.44 };
/** The satellite over the row's end, and where on the row it answers. */
const SATELLITE = { x: 812, y: 1752, at: 860 };
/** How long the satellite's wings stay open. */
const WINGS_S = 2.6;

const dishes = (() => {
  const b = new Builder(PLACES.hang.from, 0);
  const { from, to } = PLACES.hang;
  // At an even pace, so every dish meets the thing with the same look; the rail is drawn as any row's.
  const at = (x: number): Pt => ({ x, y: from.y + ((to.y - from.y) * (from.x - x)) / (from.x - to.x) });
  const cues = [...DISHES.map((x) => x + DISH.early), SATELLITE.at];
  b.line(at(cues[0]), { speed: DISH.pace });
  cues.forEach((_, i) => {
    b.line(i + 1 < cues.length ? at(cues[i + 1]) : to, { event: b.cue(), speed: DISH.pace });
  });
  return { ...b.done(), rails: [{ from, to }] };
})();

/** Where dish turns to, `age` seconds after a thing came near (degrees): to it, after it, and back to looking straight up. */
const dishTurn = (age: number) => {
  const { look, watch } = DISH;
  if (age < 0.18) return look * ease(age / 0.18);
  if (age < 0.18 + watch) return look - 2 * look * ((age - 0.18) / watch);
  return -look * (1 - ease((age - 0.4 - watch) / 0.9));
};
const DISH_REST_S = 2.4;

/** A dish on its joint at 0, 0, looking straight up, its lamp on while it watches. */
const Dish = memo(function Dish({ on, color }: { on: boolean; color: string }) {
  return (
    <g>
      <path d="M-30 -24 L0 -62 L30 -24" fill="none" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <path d="M-30 -24 L0 -62 L30 -24" fill="none" stroke={PALE} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M-52 -34 C-44 14 44 14 52 -34 Z" fill={color} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <ellipse cy="-34" rx="52" ry="11" fill="#fff" stroke={INK} strokeWidth="4" />
      <ellipse cy="-33" rx="38" ry="6" fill="#d9d2ff" />
      {on && <circle cy="-62" r="20" fill={GOLD} opacity="0.5" />}
      <circle cy="-62" r="9" fill={on ? GOLD : "#ff5d73"} stroke={INK} strokeWidth="3.5" />
    </g>
  );
});

/** A dish's foot on its small mound, its joint at 0, 0. */
const DishFoot = memo(function DishFoot() {
  const h = DISH.ground - DISH.y;
  return (
    <g>
      <path d={`M-40 ${h} Q0 ${h - 34} 40 ${h} Z`} fill={GLOW} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d={`M-9 ${h - 12} L-6 0 L6 0 L9 ${h - 12} Z`} fill={PALE} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <circle r="9" fill={PALE} stroke={INK} strokeWidth="3.5" />
    </g>
  );
});

/** One wing of the satellite, its root at 0, 0, reaching to the right. */
const Wing = memo(function Wing() {
  return (
    <g>
      <line x2="18" stroke={INK} strokeWidth="13" />
      <line x2="18" stroke={PALE} strokeWidth="7" />
      <rect x="14" y="-30" width="92" height="60" rx="6" fill="#3a86ff" stroke={INK} strokeWidth="4" />
      <path d="M45 -28 V28 M75 -28 V28 M16 0 H104" stroke="#a8ceff" strokeWidth="3" />
    </g>
  );
});

/** The satellite's body at 0, 0: asleep, or awake with its lamp on. */
const Satellite = memo(function Satellite({ awake }: { awake: boolean }) {
  return (
    <g>
      <path d="M0 -38 V-56" stroke={INK} strokeWidth="8" />
      <path d="M0 -38 V-56" stroke={PALE} strokeWidth="4" />
      {awake && <circle cy="-58" r="16" fill={GOLD} opacity="0.4" />}
      <circle cy="-58" r="8" fill={awake ? GOLD : "#ff5d73"} stroke={INK} strokeWidth="3.5" />
      <rect x="-42" y="-40" width="84" height="76" rx="20" fill="#ffd9a0" stroke={INK} strokeWidth="4" />
      <path d="M-30 -30 H18" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      {awake ? (
        <g>
          <circle cx="-17" cy="-6" r="9" fill="#fff" stroke={INK} strokeWidth="3" />
          <circle cx="17" cy="-6" r="9" fill="#fff" stroke={INK} strokeWidth="3" />
          <circle cx="-16" cy="-2" r="4.5" fill={INK} />
          <circle cx="18" cy="-2" r="4.5" fill={INK} />
          <path d="M-11 13 Q0 28 11 13 Z" fill="#b23a98" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </g>
      ) : (
        <path d="M-25 -6 Q-17 2 -9 -6 M9 -6 Q17 2 25 -6 M-7 15 Q0 20 7 15" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      )}
    </g>
  );
});

/** Dishes turning after each thing as it rolls over them, and the satellite that wakes to their call and opens its wings. */
function DishesArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const called = ages[DISHES.length];
  const rest = !anyStirring(ages, WINGS_S + 1);
  // Folded, only a narrow piece of each wing looks out beside the body.
  const open = 0.22 + 0.78 * (called >= SETTLED_S ? 0 : ease(called / 0.4) * (1 - ease(called - WINGS_S)));
  const bob = wobble(called, 8, 5, 1.6);
  const { x, y } = SATELLITE;
  return (
    <g>
      {DISHES.map((dx, i) => {
        const on = stirring(ages[i], DISH.watch + 0.3);
        return (
          <g key={dx}>
            <g transform={`translate(${dx} ${DISH.y})`}>
              <DishFoot />
            </g>
            <Piece
              layer="back"
              box={{ x: dx - 62, y: DISH.y - 84, w: 124, h: 100 }}
              turn={{ deg: stirring(ages[i], DISH_REST_S) ? dishTurn(ages[i]) : 0, x: dx, y: DISH.y }}
              rest={rest}
            >
              <g data-tap onPointerDown={(e) => onTap(i, e)} transform={`translate(${dx} ${DISH.y})`}>
                <circle cy="-24" r="60" fill="transparent" />
                <Dish on={on} color={i % 2 ? PINK : CYAN} />
              </g>
            </Piece>
          </g>
        );
      })}
      {[1, -1].map((side) => (
        <Piece
          key={side}
          layer="back"
          box={{ x: side > 0 ? x + 30 : x - 152, y: y - 44, w: 122, h: 88 }}
          turn={{ deg: 0, x: x + side * 38, y, dx: -side * 70 * (1 - open), dy: bob }}
          rest={rest}
        >
          <g transform={`translate(${x + side * 38} ${y}) scale(${side} 1)`}>
            <Wing />
          </g>
        </Piece>
      ))}
      <Piece layer="back" box={{ x: x - 60, y: y - 76, w: 120, h: 120 }} turn={{ deg: 0, x, y, dy: bob }} rest={rest}>
        <g data-tap onPointerDown={(e) => onTap(DISHES.length, e)} transform={`translate(${x} ${y})`}>
          <circle r="60" fill="transparent" />
          <Satellite awake={stirring(called, WINGS_S + 0.5)} />
        </g>
      </Piece>
    </g>
  );
}

/** The space run's stations between the rows. */
export const SPACE_STATIONS: Record<Place, WorldStation> = {
  swing: { ...swing, Art: SwingArt, sound: (cue) => (cue ? playGiggle() : playCreak()) },
  left: { ...starLine, Art: StarLineArt, sound: (cue) => (cue < WHALE.cue ? playCountNote(cue) : playWhale()) },
  round: { ...galaxy, Art: GalaxyArt, sound: (cue) => (cue ? playClimbNote(2 + 2 * cue) : playSwirl()) },
  hops: { ...asteroids, Art: AsteroidsArt, sound: () => playHop() },
  hang: { ...dishes, Art: DishesArt, sound: (cue) => (cue < DISHES.length ? playPing() : playTwinkle()) },
};
