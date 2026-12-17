// The Farbenbahn's five stations on the upper wall, in the same painter's studio as its spots' parts (`colorSpots.tsx`):
// a giant paintbrush that swings ahead of the marble and paints a stroke on the wall, a row of cards with shapes that
// whirl round their rod, a palette whose blobs of paint swell as the marble rolls through them and whose thumb hole it
// falls into, four wobbly paint blobs to bounce on, and a caterpillar out of a colouring book that is painted as the
// marble rolls over its back. Each way and its drawing share the numbers; nothing here moves unless its cue was set off.

import { memo, type ReactNode, useId } from "react";
import { playBoing, playClimbNote, playCountNote, playGiggle, playGulp, playPlink, playPlop, playWhoosh } from "@/lib/sfx";
import { Drops, ease, PAINTS } from "./colorSpots";
import { SORT_COLORS } from "./colors";
import { wobble, wobbleSeconds } from "./level";
import { BALL_R, type Pt, quad } from "./path";
import { PLACES, type Place, rowY } from "./track";
import { anyStirring, Piece, SETTLED_S, stirring } from "./trackPieces";
import { Builder, railPath, sample, UNDER } from "./trackStretches";
import { INK, type StretchArtProps, type WorldStation } from "./trackTheme";

/** A striped rail like the run's straight ones under a curve of the marble's way (`side` as in `railPath`). */
const CurveRail = memo(function CurveRail({ pts, side }: { pts: Pt[]; side: 1 | -1 }) {
  const d = railPath(pts, UNDER, side);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth="20" />
      <path d={d} stroke={SORT_COLORS[2].fill} strokeWidth="14" />
      <path d={d} stroke={SORT_COLORS[1].fill} strokeWidth="9" />
      <path d={d} stroke={SORT_COLORS[0].fill} strokeWidth="4" />
    </g>
  );
});

/** Paint on something: there at once after its hit, and dried away again before the run holds the age (1 fresh, 0 gone). */
const wet = (age: number) => (age < 0 ? 0 : 1 - ease(age, 5, SETTLED_S - 0.3));

const rad = (deg: number) => (deg * Math.PI) / 180;

/* ---------- Swing: the paintbrush ---------- */

/**
 * The brush hangs from its nail at `x`, `y` and the marble runs round that nail at `r`: pushing the brush ahead of it it
 * swings `reach` degrees up to the left and back down, in `swingS` seconds. `ahead` is how many degrees the brush is
 * ahead of the marble, its hair just touching it, so there the marble meets it.
 */
const BRUSH = { x: 352, y: 398, r: 328, reach: 52, ahead: 9.5, swingS: 1.2 };

/** The marble's middle `deg` degrees to the left of straight under the nail. */
const brushSpot = (deg: number): Pt => ({ x: BRUSH.x - BRUSH.r * Math.sin(rad(deg)), y: BRUSH.y + BRUSH.r * Math.cos(rad(deg)) });

/** The swing as a pendulum's: the phase where it begins, how fast it goes on, and the marble's angle `t` seconds into it. */
const PHASE0 = -Math.asin(BRUSH.ahead / BRUSH.reach);
const OMEGA = (Math.PI - PHASE0) / BRUSH.swingS;
const swingDeg = (t: number) => BRUSH.reach * Math.sin(PHASE0 + OMEGA * t);
/** When it turns round at the top. */
const TOP_S = (Math.PI / 2 - PHASE0) / OMEGA;

/** How far the brush hangs to the left `age` seconds after the marble met it: ahead of the marble, then swinging out on its own. */
function brushDeg(age: number) {
  if (age < 0) return 0;
  if (age < BRUSH.swingS) return swingDeg(age) + BRUSH.ahead;
  const after = age - BRUSH.swingS;
  return BRUSH.ahead * (1 - ease(after, 0, 0.9)) + wobble(after, -BRUSH.reach, OMEGA, 3.2);
}

/** Where the row before it ends and the marble drops to the brush, and the curve it leaves by. */
const BRUSH_IN: Pt = { x: 506, y: 676 };
const BRUSH_DROP = quad(BRUSH_IN, { x: 450, y: 680 }, brushSpot(-BRUSH.ahead), 10);
const BRUSH_OUT = quad(brushSpot(0), { x: 440, y: brushSpot(0).y + 2 }, PLACES.swing.to, 14);

function brushWay() {
  const b = new Builder(PLACES.swing.from, 0);
  b.row(BRUSH_IN);
  b.go(BRUSH_DROP);
  // Up and back in short pieces, each as fast as the pendulum is there.
  const leg = (from: number, to: number, n: number, first: ReturnType<Builder["cue"]>) => {
    for (let i = 0; i < n; i++) {
      const t0 = from + ((to - from) * i) / n;
      const t1 = from + ((to - from) * (i + 1)) / n;
      const pts = sample(4, (k) => brushSpot(swingDeg(t0 + (t1 - t0) * k)));
      const long = (BRUSH.r * rad(Math.abs(swingDeg(t1) - swingDeg(t0)))) / (t1 - t0);
      b.go(pts, { speed: long, event: i === 0 ? first : undefined });
    }
  };
  leg(0, TOP_S, 7, b.cue());
  leg(TOP_S, BRUSH.swingS, 7, b.cue());
  b.go(BRUSH_OUT);
  return b.done();
}

/** The bowl the marble runs in, from under the brush up to the left. */
const BRUSH_BOWL = sample(30, (k) => brushSpot(-3 + (BRUSH.reach + 12) * k));

/** The streaks of the stroke the brush leaves: how far from the nail, their paint, and where each begins and how far short of the end it stops, as a brush's hair does (degrees). */
const STREAKS = [
  { r: 334, paint: "#b15cff", from: 3, short: 3 },
  { r: 319, paint: "#ff6fb5", from: 0, short: 0 },
  { r: 303, paint: "#ff6fb5", from: 1.5, short: 4 },
  { r: 287, paint: "#ff9f1c", from: -1, short: 1.5 },
  { r: 272, paint: "#ffd23f", from: 4, short: 6 },
];

/** An arc round the nail at `r`, from `a` to `b` degrees to the left of straight down. */
function strokeArc(r: number, a: number, b: number) {
  const at = (deg: number) => `${(BRUSH.x - r * Math.sin(rad(deg))).toFixed(1)} ${(BRUSH.y + r * Math.cos(rad(deg))).toFixed(1)}`;
  return `M${at(a)} A${r} ${r} 0 0 1 ${at(b)}`;
}

/** The brush hanging straight down from its nail: handle, ring and a thick tuft dipped in paint. */
const BigBrush = memo(function BigBrush() {
  const { x, y } = BRUSH;
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <path
        d={`M${x - 11} ${y - 4} Q${x} ${y - 26} ${x + 11} ${y - 4} C${x + 12} ${y + 50} ${x + 25} ${y + 80} ${x + 21} ${y + 132} Q${x + 18} ${y + 172} ${x + 19} ${y + 200} H${x - 19} Q${x - 18} ${y + 172} ${x - 21} ${y + 132} C${x - 25} ${y + 80} ${x - 12} ${y + 50} ${x - 11} ${y - 4} Z`}
        fill="#00b4d8"
      />
      <path
        d={`M${x - 10} ${y + 70} Q${x - 14} ${y + 120} ${x - 10} ${y + 180}`}
        fill="none"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d={`M${x - 27} ${y + 246} C${x - 36} ${y + 280} ${x - 34} ${y + 318} ${x - 12} ${y + 334} Q${x + 2} ${y + 348} ${x + 10} ${y + 336} C${x + 34} ${y + 320} ${x + 36} ${y + 280} ${x + 27} ${y + 246} Z`}
        fill="#f6d9a8"
      />
      <path
        d={`M${x - 32.5} ${y + 278} C${x - 34} ${y + 310} ${x - 28} ${y + 324} ${x - 12} ${y + 334} Q${x + 2} ${y + 348} ${x + 10} ${y + 336} C${x + 28} ${y + 324} ${x + 34} ${y + 308} ${x + 32.5} ${y + 278} q-8 14 -16 2 q-8 -12 -16 4 q-8 14 -17 -2 q-8 -12 -16 -4 Z`}
        fill="#ff6fb5"
      />
      <path
        d={`M${x - 8} ${y + 300} Q${x - 8} ${y + 314} ${x - 3} ${y + 324} M${x + 12} ${y + 298} Q${x + 13} ${y + 310} ${x + 9} ${y + 320}`}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.4"
      />
      <path d={`M${x - 20} ${y + 198} H${x + 20} L${x + 29} ${y + 250} H${x - 29} Z`} fill="#dfe4f2" />
      <path d={`M${x - 22} ${y + 212} H${x + 22} M${x - 25} ${y + 234} H${x + 25}`} strokeWidth="3" opacity="0.5" />
      {/* Its nail, which stands still in the middle of the turn */}
      <circle cx={x} cy={y} r="8" fill="#ffd23f" />
    </g>
  );
});

/** The giant paintbrush: it swings up ahead of the marble, paints a broad stroke on the wall, and swings out as the marble rolls away. */
function BrushArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const [met] = ages;
  const { x, y, r } = BRUSH;
  const painted = met < 0 ? 0 : met < TOP_S ? brushDeg(met) : BRUSH.reach + BRUSH.ahead;
  const fresh = wet(met);
  return (
    <g>
      {fresh > 0 && (
        <Piece layer="back" box={{ x: 20, y: y + 60, w: x + 40, h: r + 10 }} fade={fresh} rest={!stirring(met)}>
          <g fill="none" strokeWidth="19" strokeLinecap="round" pointerEvents="none">
            {STREAKS.map((s) => {
              const to = Math.min(painted, BRUSH.reach + BRUSH.ahead - s.short);
              return to > s.from && <path key={s.r} d={strokeArc(s.r, s.from, to)} stroke={s.paint} />;
            })}
            {/* Two dry hairs' lines through the wet paint */}
            {[311, 280].map(
              (at) => painted > 12 && <path key={at} d={strokeArc(at, 6, Math.min(painted, 50) - 4)} stroke="#fff" strokeWidth="3" opacity="0.6" />,
            )}
          </g>
        </Piece>
      )}
      <CurveRail pts={BRUSH_BOWL} side={-1} />
      <CurveRail pts={BRUSH_OUT} side={1} />
      <Piece
        layer="back"
        box={{ x: x - 44, y: y - 26, w: 88, h: 376 }}
        turn={{ deg: brushDeg(met), x, y }}
        rest={!stirring(met, BRUSH.swingS + wobbleSeconds(3.2))}
      >
        <g data-tap onPointerDown={(e) => onTap(0, e)}>
          <rect x={x - 42} y={y - 20} width="84" height="366" fill="transparent" />
          <BigBrush />
        </g>
      </Piece>
    </g>
  );
}

/* ---------- Left: the cards with shapes ---------- */

/** The cards on their rod between the two rows: how many, where the first hangs and how far apart, their size, and how long and how many times round one whirls. */
const CARDS = { count: 5, x0: 576, step: 134, w: 110, h: 88, whirlS: 1.7, turns: 2 };
/** The two rows: to the left and, under the cards, back to the right. */
const CARD_ROWS = {
  over: { from: PLACES.left.from, to: { x: 506, y: 900 } },
  under: { from: { x: 490, y: 1008 }, to: PLACES.left.to },
};
/** A card's middle: on the rod, half way between the two rails. */
const cardAt = (i: number): Pt => {
  const x = CARDS.x0 + i * CARDS.step;
  return { x, y: (rowY(CARD_ROWS.over, x) + rowY(CARD_ROWS.under, x)) / 2 + UNDER };
};

function cardsWay() {
  const b = new Builder(PLACES.left.from, 0);
  b.row(CARD_ROWS.over.to);
  b.wall(424, CARD_ROWS.under.from);
  // Each card whirls as the marble reaches its edge.
  b.row(
    CARD_ROWS.under.to,
    Array.from({ length: CARDS.count }, (_, i) => cardAt(i).x - CARDS.w / 2 + 10),
  );
  return b.done();
}

/** The shapes on the cards, round 0, 0 and about 56 high. */
const SHAPES: ReactNode[] = [
  <circle key="circle" r="27" />,
  <path key="triangle" d="M0 -28 L31 25 H-31 Z" />,
  <path key="heart" d="M0 27 C-44 -2 -28 -32 -9 -25 Q-2 -22 0 -14 Q2 -22 9 -25 C28 -32 44 -2 0 27 Z" />,
  <rect key="square" x="-25" y="-25" width="50" height="50" rx="3" />,
  <path key="star" d="M0 -31 L8.5 -11 L30 -9.5 L13.5 4.5 L18.5 26 L0 14.5 L-18.5 26 L-13.5 4.5 L-30 -9.5 L-8.5 -11 Z" />,
];
const CARD_PAINTS = [PAINTS[0], PAINTS[5], PAINTS[7], PAINTS[3], PAINTS[6]];

/** Card `i`: white paint on its colour, and on its back the colour on white. */
const Card = memo(function Card({ i, back }: { i: number; back: boolean }) {
  const { x, y } = cardAt(i);
  const { w, h } = CARDS;
  const paint = CARD_PAINTS[i];
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="12" fill={back ? "#fff" : paint} stroke={INK} strokeWidth="4" />
      <path
        d={`M${-w / 2 + 11} ${h / 2 - 22} V${-h / 2 + 20} q0 -9 9 -9 H${-w / 2 + 44}`}
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        opacity={back ? 0 : 0.55}
      />
      <g fill={back ? paint : "#fff"} stroke={INK} strokeWidth="3.5">
        {SHAPES[i]}
      </g>
    </g>
  );
});

/** Five painted cards on a rod: each whirls over and over as the marble runs past in front of it, and comes to rest as it was. */
function CardsArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const rest = !anyStirring(ages, CARDS.whirlS);
  const first = cardAt(0);
  const last = cardAt(CARDS.count - 1);
  const rod = { x1: first.x - CARDS.w / 2 - 26, y1: first.y, x2: last.x + CARDS.w / 2 + 26, y2: last.y };
  return (
    <g>
      <line {...rod} stroke={INK} strokeWidth="13" strokeLinecap="round" />
      <line {...rod} stroke="#8e7dff" strokeWidth="6" strokeLinecap="round" />
      {[first.x - CARDS.w / 2 - 26, last.x + CARDS.w / 2 + 26].map((x, i) => (
        <circle key={x} cx={x} cy={i ? last.y : first.y} r="12" fill="#ffd23f" stroke={INK} strokeWidth="4" />
      ))}
      {ages.map((age, i) => {
        const { x, y } = cardAt(i);
        const k = age < 0 ? 1 : Math.min(1, age / CARDS.whirlS);
        // Quick at first, slower and slower until it hangs as before.
        const front = Math.cos(2 * Math.PI * CARDS.turns * (1 - (1 - k) ** 2.2));
        return (
          <Piece
            key={i}
            layer="back"
            box={{ x: x - CARDS.w / 2 - 4, y: y - CARDS.h / 2 - 4, w: CARDS.w + 8, h: CARDS.h + 8 }}
            turn={{ deg: 0, x, y, sy: Math.max(0.06, Math.abs(front)) }}
            rest={rest}
          >
            <g data-tap onPointerDown={(e) => onTap(i, e)}>
              <Card i={i} back={front < 0} />
            </g>
          </Piece>
        );
      })}
    </g>
  );
}

/* ---------- Round: the palette ---------- */

/** The palette's middle and the round the marble makes on it past the blobs of paint (an ellipse), and the blobs' places on it in degrees. */
const PALETTE = { x: 412, y: 1198, rx: 172, ry: 56, blobs: [-4, -50, -92, -134, -180], speed: 540 };
/** The thumb hole the marble falls into, and how big it is. */
const HOLE = { x: 446, y: 1276, rx: 30, ry: 25 };
/** The palette's outline, with a notch beside the thumb hole. */
const PALETTE_EDGE =
  "M176 1212 C174 1126 290 1096 412 1096 C560 1096 660 1140 660 1204 C660 1252 612 1266 572 1262 C532 1258 516 1280 522 1298 C528 1320 486 1324 446 1323 C292 1322 178 1298 176 1212 Z";

/** The marble's middle `deg` degrees round the palette. */
const paletteSpot = (deg: number): Pt => ({ x: PALETTE.x + PALETTE.rx * Math.cos(rad(deg)), y: PALETTE.y + PALETTE.ry * Math.sin(rad(deg)) });
const PALETTE_UP = quad(PLACES.round.from, { x: 604, y: 1306 }, paletteSpot(PALETTE.blobs[0] + 8), 22);

function paletteWay() {
  const b = new Builder(PLACES.round.from, 0);
  const { blobs, speed } = PALETTE;
  b.go(PALETTE_UP, { speed });
  const stops = [blobs[0] + 8, ...blobs];
  // From blob to blob, each swelling as the marble gets to its middle.
  stops.slice(1).forEach((to, i) => {
    b.go(
      sample(10, (k) => paletteSpot(stops[i] + (to - stops[i]) * k)),
      { speed, event: i > 0 ? b.cue() : undefined },
    );
  });
  b.curve({ x: PALETTE.x - PALETTE.rx + 8, y: HOLE.y + 12 }, HOLE, { speed, event: b.cue() });
  // Through the hole, behind the palette's edge and out under it.
  b.curve({ x: HOLE.x, y: 1334 }, { x: HOLE.x - 56, y: 1341 }, { speed: 460, event: b.cue(), inside: true });
  b.row(PLACES.round.to);
  return b.done();
}

const BLOB_PAINTS = [PAINTS[0], PAINTS[2], PAINTS[3], PAINTS[5], PAINTS[6]];

/** The palette's board with its thumb hole, `under` with the dark of the hole behind it. */
const PaletteBoard = memo(function PaletteBoard({ under }: { under: boolean }) {
  const hole = `M${HOLE.x - HOLE.rx} ${HOLE.y} a${HOLE.rx} ${HOLE.ry} 0 1 0 ${2 * HOLE.rx} 0 a${HOLE.rx} ${HOLE.ry} 0 1 0 ${-2 * HOLE.rx} 0 Z`;
  return (
    <g strokeLinejoin="round">
      {under && <ellipse cx={HOLE.x} cy={HOLE.y} rx={HOLE.rx} ry={HOLE.ry} fill="#5b3a6e" />}
      <path d={`${PALETTE_EDGE} ${hole}`} fillRule="evenodd" fill="#e9b378" stroke={INK} strokeWidth="5" />
      <path d="M196 1206 C200 1146 290 1120 380 1115" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.5" />
      <path
        d="M250 1284 C300 1300 350 1306 396 1307 M610 1238 Q628 1234 636 1220"
        fill="none"
        stroke="#c98a4b"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.7"
      />
    </g>
  );
});

/** One blob of paint on the palette, squeezed out in a little heap. */
const PaletteBlob = memo(function PaletteBlob({ paint }: { paint: string }) {
  return (
    <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
      <path d="M-27 3 C-34 -14 -16 -26 -4 -22 C8 -32 30 -20 26 -4 C36 8 22 24 8 19 C-2 29 -22 22 -27 3 Z" fill={paint} />
      <path d="M-14 -6 Q-10 -14 -1 -14" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" opacity="0.8" />
    </g>
  );
});

/** A painter's palette: each blob of paint swells and splashes as the marble rolls through it; then it falls into the thumb hole, the palette rocks, and it comes out below. */
function PaletteArt({ layer, ages, onTap }: StretchArtProps) {
  const id = useId();
  const gulp = ages[PALETTE.blobs.length];
  const rest = !anyStirring(ages, 1.8);
  const turn = { deg: wobble(gulp, 2.6, 13, 3), x: PALETTE.x, y: 1096 };
  const box = { x: 160, y: 1084, w: 516, h: 250 };
  if (layer === "front") {
    // The palette's edge under the hole, in front of the marble that has fallen through.
    return (
      <Piece layer="front" box={box} turn={turn} rest={rest}>
        <defs>
          <clipPath id={`${id}lip`}>
            <rect x={HOLE.x - HOLE.rx - 2} y={HOLE.y} width={2 * HOLE.rx + 4} height="60" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}lip)`} pointerEvents="none">
          <PaletteBoard under={false} />
        </g>
      </Piece>
    );
  }
  return (
    <g>
      <CurveRail pts={PALETTE_UP.slice(0, 16)} side={-1} />
      <Piece layer="back" box={box} turn={turn} rest={rest}>
        <g data-tap onPointerDown={(e) => onTap(PALETTE.blobs.length, e)}>
          <PaletteBoard under />
          {/* The nail it hangs from */}
          <circle cx={PALETTE.x} cy="1107" r="6" fill="#ffd23f" stroke={INK} strokeWidth="3.5" />
        </g>
        {PALETTE.blobs.map((deg, i) => {
          const at = paletteSpot(deg);
          return (
            <g key={deg} data-tap onPointerDown={(e) => onTap(i, e)}>
              <circle cx={at.x} cy={at.y} r="42" fill="transparent" />
              <g transform={`translate(${at.x} ${at.y}) scale(${1 + Math.max(-0.1, wobble(ages[i], 0.55, 8, 3))})`}>
                <PaletteBlob paint={BLOB_PAINTS[i]} />
              </g>
              <Drops at={at} age={ages[i]} color={BLOB_PAINTS[i]} wide={130} high={190} />
            </g>
          );
        })}
      </Piece>
    </g>
  );
}

/* ---------- Hops: the paint blobs ---------- */

/** The four blobs on their shelf: where each sits, where the marble's middle lands on it, and its paint; and the shelf's top. */
const BLOBS = [
  { x: 198, y: 1496, paint: PAINTS[3] },
  { x: 402, y: 1528, paint: PAINTS[1] },
  { x: 606, y: 1520, paint: PAINTS[6] },
  { x: 806, y: 1538, paint: PAINTS[4] },
];
const BLOB_SHELF = 1650;
/** Half a blob's width at its foot, and how it is squashed: how far, how fast, and how quickly it is calm again. */
const BLOB_HALF = 80;
const BLOB_SQUASH = [0.34, 12, 2.6] as const;

function blobsWay() {
  const b = new Builder(PLACES.hops.from, 0);
  const hop = (to: Pt, up: number) => quad(b.at, { x: (b.at.x + to.x) / 2, y: Math.min(b.at.y, to.y) - up }, to, 20);
  b.go(hop(BLOBS[0], 50), { speed: 540 });
  BLOBS.forEach((_, i) => {
    const next = BLOBS[i + 1] ?? PLACES.hops.to;
    b.go(hop(next, 130), { speed: 640, event: b.cue() });
  });
  return b.done();
}

/** A blob `high` from its foot at 0, 0 to its top, with a face that squints and laughs while it is `squashed`. */
const PaintBlob = memo(function PaintBlob({ high, paint, squashed }: { high: number; paint: string; squashed: boolean }) {
  const w = BLOB_HALF;
  const eye = -high * 0.56;
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path
        d={`M${-w} -7 C${-w - 4} -20 ${-w * 0.8} -22 ${-w * 0.74} ${-high * 0.42} C${-w * 0.7} ${-high * 0.86} ${-w * 0.42} ${-high} 0 ${-high} C${w * 0.42} ${-high} ${w * 0.7} ${-high * 0.86} ${w * 0.74} ${-high * 0.42} C${w * 0.8} -22 ${w + 4} -20 ${w} -7 Q${w - 6} 1 ${w - 22} -2 Q${w * 0.4} 5 ${w * 0.16} 0 Q${-w * 0.2} 6 ${-w * 0.42} 0 Q${-w + 6} 3 ${-w} -7 Z`}
        fill={paint}
      />
      <path
        d={`M${-w * 0.54} ${-high * 0.5} Q${-w * 0.52} ${-high * 0.78} ${-w * 0.26} ${-high * 0.87}`}
        fill="none"
        stroke="#fff"
        strokeWidth="7"
        opacity="0.65"
      />
      {squashed ? (
        <g fill="none" strokeWidth="4.5">
          <path d={`M-31 ${eye + 3} Q-22 ${eye - 8} -13 ${eye + 3} M13 ${eye + 3} Q22 ${eye - 8} 31 ${eye + 3}`} />
          <path d={`M-14 ${eye + 14} H14 Q12 ${eye + 34} 0 ${eye + 34} Q-12 ${eye + 34} -14 ${eye + 14} Z`} fill="#7a1f4b" strokeWidth="3.5" />
        </g>
      ) : (
        <g>
          {[-21, 21].map((dx) => (
            <g key={dx}>
              <circle cx={dx} cy={eye} r="11" fill="#fff" strokeWidth="3.5" />
              <circle cx={dx + 2} cy={eye + 1} r="5" fill={INK} stroke="none" />
            </g>
          ))}
          <path d={`M-10 ${eye + 19} Q0 ${eye + 28} 10 ${eye + 19}`} fill="none" />
        </g>
      )}
    </g>
  );
});

/** Four wobbly blobs of paint on a shelf: each is squashed flat and laughs as the marble bounces on it, and wobbles back into shape. */
function BlobsArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const rest = !anyStirring(ages, wobbleSeconds(BLOB_SQUASH[2]));
  const left = BLOBS[0].x - BLOB_HALF - 16;
  return (
    <g>
      <rect x={left} y={BLOB_SHELF - 3} width={BLOBS[3].x + BLOB_HALF + 16 - left} height="18" rx="8" fill="#8e7dff" stroke={INK} strokeWidth="4" />
      {BLOBS.map((blob, i) => {
        const high = BLOB_SHELF - blob.y - BALL_R;
        const squash = wobble(ages[i], ...BLOB_SQUASH);
        return (
          <Piece
            key={blob.x}
            layer="back"
            box={{ x: blob.x - BLOB_HALF - 60, y: blob.y - 70, w: 2 * BLOB_HALF + 120, h: BLOB_SHELF - blob.y + 78 }}
            // Flatter and wider, then taller and thinner.
            turn={{ deg: 0, x: blob.x, y: BLOB_SHELF, scale: 1 + squash * 0.5, sy: (1 - squash) / (1 + squash * 0.5) }}
            rest={rest}
          >
            <g data-tap onPointerDown={(e) => onTap(i, e)} transform={`translate(${blob.x} ${BLOB_SHELF})`}>
              <PaintBlob high={high} paint={blob.paint} squashed={ages[i] >= 0 && ages[i] < 1.1} />
            </g>
          </Piece>
        );
      })}
    </g>
  );
}

/* ---------- Hang: the caterpillar ---------- */

/** The caterpillar's rounds from its tail to its head: their middle, how big they are, and their paint. */
const ROUNDS = [
  { x: 1398, y: 1946, r: 54, paint: PAINTS[6] },
  { x: 1284, y: 1940, r: 60, paint: PAINTS[5] },
  { x: 1166, y: 1946, r: 60, paint: PAINTS[3] },
  { x: 1048, y: 1940, r: 60, paint: PAINTS[2] },
  { x: 930, y: 1946, r: 60, paint: PAINTS[1] },
  { x: 790, y: 1926, r: 78, paint: PAINTS[0] },
];
/** The twig it sits on. */
const TWIG_Y = 2030;
/** Where the marble drops onto it from the rail, and where it leaves its head. */
const ON_TAIL = 1436;
const OFF_HEAD = 742;

/** The marble's middle over the caterpillar at `x`: rolling on whichever round carries it higher. */
const onBack = (x: number): Pt => ({
  x,
  y: Math.min(
    ...ROUNDS.map((c) => {
      const far = (c.r + BALL_R + 2) ** 2 - (x - c.x) ** 2;
      return far > 0 ? c.y - Math.sqrt(far) : Number.POSITIVE_INFINITY;
    }),
  ),
});

/** Where the marble comes from one round onto the next: the lowest place between them. */
const VALLEYS = ROUNDS.slice(1).map((c, i) => {
  const from = ROUNDS[i].x;
  return sample(80, (k) => onBack(from + (c.x - from) * k)).reduce((low, p) => (p.y > low.y ? p : low)).x;
});

function caterpillarWay() {
  const b = new Builder(PLACES.hang.from, 0);
  b.row({ x: 1500, y: 1839 });
  b.curve({ x: 1458, y: 1842 }, onBack(ON_TAIL));
  const stops = [ON_TAIL, ...VALLEYS, OFF_HEAD];
  ROUNDS.forEach((_, i) => {
    b.go(
      sample(14, (k) => onBack(stops[i] + (stops[i + 1] - stops[i]) * k)),
      { speed: 480, event: b.cue() },
    );
  });
  b.curve({ x: 690, y: b.at.y - 14 }, PLACES.hang.to);
  return b.done();
}

/** One round of the caterpillar with its two feet: an outline as in a colouring book, filled with its paint as far as `full`, which fades by `fresh`. */
const BodyRound = memo(function BodyRound({ i, full, fresh }: { i: number; full: number; fresh: number }) {
  const { x, y, r, paint } = ROUNDS[i];
  const head = i === ROUNDS.length - 1;
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      {[-r * 0.4, r * 0.4].map((dx) => (
        <path key={dx} d={`M${dx - 11} ${r * 0.8} V${TWIG_Y - y - 10} q0 8 11 8 t11 -8 V${r * 0.8} Z`} fill="#fff" />
      ))}
      {head && (
        <g fill="none">
          <path d={`M${-r * 0.5} ${-r * 0.8} q-16 -22 -34 -16 M${r * 0.16} ${-r * 0.95} q-2 -26 -20 -28`} strokeWidth="5" />
          <circle cx={-r * 0.5 - 36} cy={-r * 0.8 - 15} r="7" fill="#fff" />
          <circle cx={r * 0.16 - 22} cy={-r * 0.95 - 28} r="7" fill="#fff" />
        </g>
      )}
      <circle r={r} fill="#fff" />
      {/* A light wash of the colour it wants to be */}
      <circle r={r - 2} fill={paint} stroke="none" opacity="0.16" />
      {full > 0 && <circle r={(r - 1.5) * full} fill={paint} stroke="none" opacity={fresh} />}
      <path d={`M${-r * 0.62} ${-r * 0.3} Q${-r * 0.45} ${-r * 0.66} ${-r * 0.1} ${-r * 0.7}`} fill="none" stroke="#fff" strokeWidth="7" opacity="0.7" />
      {head && (
        <g>
          {[-34, 12].map((dx) => (
            <g key={dx}>
              <circle cx={dx} cy="-10" r="14" fill="#fff" strokeWidth="3.5" />
              <circle cx={dx - 3} cy="-8" r="7" fill={INK} stroke="none" />
              <circle cx={dx - 5.5} cy="-11" r="2.5" fill="#fff" stroke="none" />
            </g>
          ))}
          {full > 0 ? <path d="M-32 18 H10 Q8 46 -11 46 Q-30 46 -32 18 Z" fill="#7a1f4b" /> : <path d="M-26 20 Q-11 33 4 20" fill="none" />}
          <g fill="#ff6fb5" stroke="none" opacity="0.7">
            <circle cx="-52" cy="14" r="9" />
            <circle cx="36" cy="14" r="9" />
          </g>
        </g>
      )}
    </g>
  );
});

/** A caterpillar out of a colouring book: round by round it is painted as the marble rolls over its back, and at last it laughs. */
function CaterpillarArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const rest = !anyStirring(ages);
  return (
    <g>
      <path d={`M700 ${TWIG_Y + 6} H1474`} stroke={INK} strokeWidth="19" strokeLinecap="round" />
      <path d={`M700 ${TWIG_Y + 6} H1474`} stroke="#3ec300" strokeWidth="11" strokeLinecap="round" />
      {ROUNDS.map((c, i) => (
        <Piece
          key={c.x}
          layer="back"
          box={{ x: c.x - c.r - 24, y: c.y - c.r - 48, w: 2 * c.r + 48, h: TWIG_Y - c.y + c.r + 60 }}
          // Pressed down a little on its feet, then up again.
          turn={{ deg: 0, x: c.x, y: TWIG_Y, sy: 1 - wobble(ages[i], 0.13, 14, 3.5) }}
          rest={rest}
        >
          <g data-tap onPointerDown={(e) => onTap(i, e)}>
            <BodyRound i={i} full={ages[i] < 0 || wet(ages[i]) === 0 ? 0 : 0.35 + 0.65 * ease(ages[i], 0, 0.3)} fresh={wet(ages[i])} />
          </g>
        </Piece>
      ))}
    </g>
  );
}

/** The colour run's stations, by the place they stand at. */
export const COLOR_STATIONS: Record<Place, WorldStation> = {
  swing: { ...brushWay(), Art: BrushArt, sound: (cue) => (cue === 0 ? playWhoosh() : playPlop()) },
  left: { ...cardsWay(), Art: CardsArt, sound: (cue) => playCountNote(cue) },
  round: { ...paletteWay(), Art: PaletteArt, sound: (cue) => (cue < PALETTE.blobs.length ? playPlink(cue) : playGulp()) },
  hops: {
    ...blobsWay(),
    Art: BlobsArt,
    sound: (cue) => {
      playBoing();
      playCountNote(cue * 2);
    },
  },
  hang: { ...caterpillarWay(), Art: CaterpillarArt, sound: (cue) => (cue < ROUNDS.length - 1 ? playClimbNote(cue) : playGiggle()) },
};
