// The „Wasserrutsche“'s five stations on the upper wall: a giant rubber duck that swings like a ship with the thing on its
// back, a long aquarium the thing floats through, a dolphin that leaps through a hoop with it, four turtles standing in
// a cascade to hop over, and a fish that blows a bubble round it, in which it floats over glowing jellyfish.

import { memo, type ReactNode } from "react";
import { playBlub, playChimeNote, playCountNote, playDolphin, playInflate, playPlink, playPop, playTwinkle, playWhoosh } from "@/lib/sfx";
import { playQuack, playSplash } from "@/lib/realSounds";
import { decay, wobble, wobbleSeconds } from "./level";
import { arc, BALL_R, type Pt, quad } from "./path";
import { ease, Eye, FOAM, thereAndBack, WATER } from "./slideSpots";
import { type Place, PLACES } from "./track";
import { anyStirring, Piece, stirring, type WorldBox } from "./trackPieces";
import { Builder, sample } from "./trackStretches";
import { INK, type StretchArtProps, type WorldStation } from "./trackTheme";

/** Drops thrown up out of the water at `x`, `y`, `age` seconds ago: a small layer of their own while they fly. */
function Splash({ x, y, age, size = 1, layer = "front" }: Pt & { age: number; size?: number; layer?: "back" | "front" }) {
  const k = age / 0.8;
  if (k < 0 || k >= 1) return null;
  const half = 70 * size;
  return (
    <Piece layer={layer} rest={!stirring(age, 0.8)} box={{ x: x - half - 12, y: y - 80 * size - 12, w: 2 * half + 24, h: 80 * size + 34 }}>
      <g opacity={1 - k * k * k} fill={FOAM} stroke="#1b8fc4" strokeWidth="2.5" pointerEvents="none">
        {[-1, -0.6, -0.25, 0.15, 0.5, 0.9].map((i, n) => (
          <circle key={i} cx={x + i * half * (0.3 + 0.7 * k)} cy={y - 300 * size * k * (1 - k) * (1 - 0.4 * Math.abs(i)) + 14 * k} r={(n % 2 ? 6 : 9) * size} />
        ))}
      </g>
    </Piece>
  );
}

/* ---------- swing: the giant rubber duck ---------- */

/** The duck's swing: the axle it hangs from, how far below it a thing sits on its back, and the thing's places on it (SVG angles). */
const SWING = { x: 330, y: 398, r: 296, land: 76, left: 112, right: 68 };
/** How far the duck swings back on the left (degrees), how long that takes, and how long it stays there for a slow thing. */
const DUCK = { back: 18, out: 0.52, wait: 1.15, beat: 1.2 };
const DUCK_S = 5;

/** The duck swinging back after it was let go at `from` degrees, `age` seconds ago: to and fro, less and less. */
const swingFree = (from: number, age: number) => from * Math.cos((age * 2 * Math.PI) / DUCK.beat) * Math.max(0, 1 - age / 3.6) ** 1.6;
/** How far the duck has swung to the left after a thing landed on it: up, a moment's wait, and free again. */
const pushed = (age: number) => {
  if (age < 0) return 0;
  return age < DUCK.wait ? DUCK.back * ease(age / DUCK.out) : swingFree(DUCK.back, age - DUCK.wait);
};
/** The duck's turn (degrees, to the left) from the ages of its two cues: pushed to the left, and let go on the far side. */
function duckTurn([push, go]: number[]) {
  if (go < 0 || push < go) return pushed(push);
  const before = push - go;
  // Let go on the left where it was pushed to; tapped by itself, the duck gets a little push to the right.
  return before < DUCK.wait + 0.6 ? swingFree(pushed(before), go) : -18 * Math.sin((go * 2 * Math.PI) / DUCK.beat) * Math.max(0, 1 - go / 3.6) ** 1.6;
}

/** Onto the duck's back, up to the left, down and up to the right with it, and off over its tail. */
function swingWay() {
  const b = new Builder(PLACES.swing.from, 0);
  const land = arc(SWING.x, SWING.y, SWING.r, SWING.land, SWING.left)[0];
  b.row({ x: 520, y: 676 });
  b.curve({ x: 470, y: 618 }, land);
  b.go(arc(SWING.x, SWING.y, SWING.r, SWING.land, SWING.left), { event: b.cue(), speed: 400 });
  b.go(arc(SWING.x, SWING.y, SWING.r, SWING.left, SWING.right), { event: b.cue(), speed: 470 });
  // Up off the far side and down behind the tail, as the duck swings back from under it.
  b.curve({ x: 506, y: 476 }, PLACES.swing.to, { speed: 640 });
  return b.done();
}

/** The duck's far side: its two bars up to the axle, its tail and the back rim of its seat. */
const DuckBack = memo(function DuckBack() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {[-104, 104].map((dx) => (
        <g key={dx}>
          <line x1={SWING.x} y1={SWING.y} x2={SWING.x + dx} y2={704} stroke={INK} strokeWidth="18" />
          <line x1={SWING.x} y1={SWING.y} x2={SWING.x + dx} y2={704} stroke="#fff" strokeWidth="11" />
          <line x1={SWING.x} y1={SWING.y} x2={SWING.x + dx} y2={704} stroke="#ff5d73" strokeWidth="11" strokeDasharray="26 30" strokeLinecap="butt" />
        </g>
      ))}
      <ellipse cx={SWING.x + 4} cy="706" rx="122" ry="20" fill="#d99a00" stroke={INK} strokeWidth="4" />
    </g>
  );
});

/** The duck's near side: head, breast, wing and tail, its seat's near rim low enough to see who sits in it. */
const DuckFront = memo(function DuckFront() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* Body */}
      <path
        d="M196 694 C230 722 420 728 462 700 C476 688 492 668 508 660 C514 690 500 742 462 768 C420 796 250 798 206 768 C170 742 166 704 180 680 Z"
        fill="#ffd23f"
        stroke={INK}
        strokeWidth="5"
      />
      <path d="M190 742 C230 786 420 786 480 736 C470 758 458 770 446 776 C400 794 256 794 208 766 Z" fill="#f2b01e" />
      {/* Wing */}
      <path d="M300 734 C330 712 400 714 432 730 C424 760 380 776 340 766 C318 760 304 750 300 734 Z" fill="#ffe584" stroke={INK} strokeWidth="4" />
      <path d="M340 748 Q372 758 404 742" fill="none" stroke={INK} strokeWidth="3.5" />
      {/* Head, looking on to the left */}
      <circle cx="190" cy="636" r="56" fill="#ffd23f" stroke={INK} strokeWidth="5" />
      <path d="M152 660 C164 694 206 704 236 676 L214 712 L182 712 Z" fill="#ffd23f" />
      <path d="M144 632 C116 628 98 638 92 650 C106 664 134 666 150 656 Z" fill="#ff8c42" stroke={INK} strokeWidth="4" />
      <path d="M96 650 Q120 652 146 646" fill="none" stroke={INK} strokeWidth="3" />
      <Eye x={172} y={620} r={13} dx={-3} />
      <ellipse cx="186" cy="652" rx="12" ry="8" fill="#ff9a6b" opacity="0.8" />
      <path d="M186 594 Q206 590 222 604" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="8" />
      <path d="M190 580 C184 562 194 552 204 556 C200 564 202 572 206 582" fill="#ffd23f" stroke={INK} strokeWidth="4" />
    </g>
  );
});

/** A giant rubber duck hanging from its frame as the swinging ship at a fair does: it swings out with the thing on its back, and swings on a while when it has hopped off. */
function SwingArt({ layer, ages, onTap }: StretchArtProps) {
  const rest = !anyStirring(ages, DUCK_S);
  const turn = { deg: duckTurn(ages), x: SWING.x, y: SWING.y };
  const box = { x: 84, y: SWING.y - 12, w: 436, h: 404 };
  if (layer === "front") {
    return (
      <Piece layer="front" rest={rest} box={box} turn={turn}>
        <g data-tap onPointerDown={(e) => onTap(0, e)}>
          <DuckFront />
        </g>
      </Piece>
    );
  }
  return (
    <>
      <g strokeLinecap="round" data-tap onPointerDown={(e) => onTap(1, e)}>
        {/* The frame it hangs in */}
        {[-1, 1].map((side) => (
          <g key={side}>
            <line x1={SWING.x} y1={SWING.y} x2={SWING.x + side * 128} y2="832" stroke={INK} strokeWidth="24" />
            <line x1={SWING.x} y1={SWING.y} x2={SWING.x + side * 128} y2="832" stroke="#3a86ff" strokeWidth="15" />
          </g>
        ))}
        {[-1, 1].map((side) => (
          <g key={side}>
            <line x1={SWING.x + side * 100} y1="836" x2={SWING.x + side * 156} y2="836" stroke={INK} strokeWidth="18" />
            <line x1={SWING.x + side * 100} y1="836" x2={SWING.x + side * 156} y2="836" stroke="#ff8c42" strokeWidth="10" />
          </g>
        ))}
      </g>
      <Piece layer="back" rest={rest} box={box} turn={turn}>
        <DuckBack />
      </Piece>
      <Hub />
    </>
  );
}

/** The axle's cap, a yellow sun. */
const Hub = memo(function Hub() {
  return (
    <g transform={`translate(${SWING.x} ${SWING.y})`} stroke={INK} strokeLinejoin="round">
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M-9 -24 L0 -37 L9 -24 Z" fill="#ff8c42" strokeWidth="3.5" transform={`rotate(${i * 45})`} />
      ))}
      <circle r="26" fill="#ffd23f" strokeWidth="5" />
      <circle r="8" fill="#fff" strokeWidth="4" />
    </g>
  );
});

/* ---------- left: the aquarium ---------- */

/** The aquarium: its glass, where its sand begins, and the way through it, in along the top, round on the left and out along the bottom. */
const TANK = { x0: 404, x1: 1176, y0: 856, y1: 1076, sand: 1052, top: 890, low: 1030, turn: 610, r: 70, speed: 560 };
/** What the aquarium's cues set off, along the way: where the sea horse, the fish, the chest, the weed and the crab are. */
const FISH_X = 652;
const HORSE_X = 1092;
const CHEST = { x: 474, y: 1058 };
const WEED_X = 806;
const CRAB = { x: 960, y: 984 };
const TANK_S = 2.6;

/** In through the upper round opening, floating up and down a little, round at the left and back out through the lower one. */
function leftWay() {
  const b = new Builder(PLACES.left.from, 0);
  const { speed, top, low, turn, x1, r } = TANK;
  const upper = (x: number): Pt => ({ x, y: top + 9 * Math.sin(((x1 - x) / (x1 - turn)) * 3 * Math.PI) });
  const lower = (x: number): Pt => ({ x, y: low - 7 * Math.sin(((x - turn) / (x1 - turn)) * 3 * Math.PI) });
  const float = (from: number, to: number, f: (x: number) => Pt) => sample(16, (k) => f(from + (to - from) * k));
  b.line({ x: x1, y: top });
  b.go(float(x1, HORSE_X + 24, upper), { speed });
  b.go(float(HORSE_X + 24, FISH_X + 60, upper), { event: b.cue(), speed });
  b.go(float(FISH_X + 60, turn, upper), { event: b.cue(), speed });
  b.go(arc(turn, top + r, r, 270, 180), { speed });
  b.go(arc(turn, top + r, r, 180, 90), { event: b.cue(), speed });
  b.go(float(turn, WEED_X - 20, lower), { speed });
  b.go(float(WEED_X - 20, CRAB.x - 40, lower), { event: b.cue(), speed });
  b.go(float(CRAB.x - 40, x1, lower), { event: b.cue(), speed });
  b.line(PLACES.left.to);
  return b.done();
}

/** The round rubber openings the thing comes in and goes out through, `near` their halves in front of it. */
function Port({ y, near }: { y: number; near: boolean }) {
  const d = `M${TANK.x1} ${y - 34} A15 34 0 0 ${near ? 1 : 0} ${TANK.x1} ${y + 34}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth="18" />
      <path d={d} stroke="#ff8c42" strokeWidth="10" />
    </g>
  );
}

/** The aquarium's water, sand and back wall. */
const TankBack = memo(function TankBack() {
  const { x0, x1, y0, y1, sand, top, low } = TANK;
  const w = x1 - x0;
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={y1 - y0} rx="22" fill="#3fb4e3" stroke={INK} strokeWidth="9" />
      <path
        d={`M${x0 + 5} ${y0 + 92} C${x0 + 150} ${y0 + 70} ${x0 + 300} ${y0 + 124} ${x0 + 450} ${y0 + 96} S${x1 - 100} ${y0 + 74} ${x1 - 5} ${y0 + 100} V${sand + 4} H${x0 + 5} Z`}
        fill="#2b9fd6"
      />
      <path
        d={`M${x0 + 5} ${sand + 4} C${x0 + 120} ${sand - 12} ${x0 + 260} ${sand + 12} ${x0 + 400} ${sand + 2} S${x1 - 120} ${sand - 10} ${x1 - 5} ${sand + 6} V${y1 - 20} Q${x1 - 5} ${y1 - 5} ${x1 - 22} ${y1 - 5} H${x0 + 22} Q${x0 + 5} ${y1 - 5} ${x0 + 5} ${y1 - 20} Z`}
        fill="#ffe08a"
      />
      <Port y={top} near={false} />
      <Port y={low} near={false} />
    </g>
  );
});

/** The glass in front of it all: a breath of blue, its shine and its frame. */
const TankFront = memo(function TankFront() {
  const { x0, x1, y0, y1, top, low } = TANK;
  return (
    <g pointerEvents="none">
      <rect x={x0 + 4} y={y0 + 4} width={x1 - x0 - 8} height={y1 - y0 - 8} rx="18" fill={WATER} opacity="0.16" />
      <path
        d={`M${x0 + 34} ${y0 + 96} L${x0 + 92} ${y0 + 22} M${x0 + 60} ${y0 + 106} L${x0 + 124} ${y0 + 24}`}
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path d={`M${x0 + 26} ${y0 + 12} H${x1 - 26}`} stroke="#fff" strokeOpacity="0.7" strokeWidth="5" strokeLinecap="round" />
      <Port y={top} near />
      <Port y={low} near />
    </g>
  );
});

/** A little fish looking to the left, its middle at `x`, `y`. */
function SmallFish({ x, y, color }: Pt & { color: string }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M16 0 L34 -13 Q29 0 34 13 Z" fill={color} />
      <ellipse rx="22" ry="14" fill={color} />
      <path d="M2 -13 Q12 0 2 13 L-4 13.5 Q6 0 -4 -13.5 Z" fill="#fff" strokeWidth="2" />
      <circle cx="-12" cy="-3" r="4.5" fill="#fff" strokeWidth="2" />
      <circle cx="-13" cy="-3" r="2" fill={INK} stroke="none" />
    </g>
  );
}

/** The sea horse, looking to the right, its tail curled round nothing at 0, 0. */
const SeaHorse = memo(function SeaHorse() {
  const body = "M2 -62 C26 -54 24 -30 14 -16 C6 -4 8 8 -4 12 C-16 14 -18 0 -8 -1";
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M-4 -44 C-24 -48 -26 -28 -8 -26 Z" fill="#ffd23f" stroke={INK} strokeWidth="3" />
      <path d={body} fill="none" stroke={INK} strokeWidth="25" />
      <path d={body} fill="none" stroke="#ff7ab6" strokeWidth="18" />
      <path d="M-6 -82 L-1 -92 L6 -82 L14 -90 L17 -78" fill="#ffd23f" stroke={INK} strokeWidth="3" />
      <path d="M14 -74 L36 -64 Q38 -56 30 -55 L12 -58 Z" fill="#ff7ab6" stroke={INK} strokeWidth="3" />
      <circle cx="6" cy="-69" r="15" fill="#ff7ab6" stroke={INK} strokeWidth="3" />
      <path d="M12 -60 L28 -58" stroke="#ff7ab6" strokeWidth="6" />
      <Eye x={9} y={-71} r={6} dx={1} />
      <path d="M8 -42 H20 M6 -30 H20 M2 -18 H14" stroke="#ffc2de" strokeWidth="4" />
    </g>
  );
});

/** The chest in the sand, its lid opened by `open` degrees, gold in it. */
function Chest({ open }: { open: number }) {
  const { x, y } = CHEST;
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      {open > 2 && (
        <g fill="#ffd23f" strokeWidth="3">
          <circle cx={x - 18} cy={y - 34} r="10" />
          <circle cx={x + 16} cy={y - 35} r="10" />
          <circle cx={x} cy={y - 40} r="11" />
        </g>
      )}
      <g transform={`rotate(${-open} ${x - 38} ${y - 32})`}>
        <path
          d={`M${x - 38} ${y - 32} V${y - 42} Q${x - 36} ${y - 62} ${x - 12} ${y - 62} H${x + 14} Q${x + 36} ${y - 62} ${x + 38} ${y - 42} V${y - 32} Z`}
          fill="#b5651d"
        />
        <path d={`M${x - 24} ${y - 60} V${y - 33} M${x + 24} ${y - 60} V${y - 33}`} stroke="#ffd23f" strokeWidth="6" />
      </g>
      <rect x={x - 38} y={y - 32} width="76" height="36" rx="4" fill="#d07a2d" />
      <path d={`M${x - 24} ${y - 30} V${y + 2} M${x + 24} ${y - 30} V${y + 2}`} stroke="#ffd23f" strokeWidth="6" />
      <rect x={x - 9} y={y - 34} width="18" height="17" rx="4" fill="#ffd23f" strokeWidth="3" />
      <circle cx={x} cy={y - 25} r="2.5" fill={INK} stroke="none" />
    </g>
  );
}

/** Bubbles rising from `x`, `y`, `age` seconds ago. */
function Bubbles({ x, y, age, high }: Pt & { age: number; high: number }) {
  return (
    <g fill="#fff" fillOpacity="0.45" stroke="#fff" strokeWidth="2.5" pointerEvents="none">
      {[0, 1, 2, 3, 4].map((i) => {
        const k = (age - i * 0.11) / 1.1;
        if (k <= 0 || k >= 1) return null;
        return (
          <circle
            key={i}
            cx={x + [-14, 12, -2, 20, -22][i] + 5 * Math.sin(k * 9 + i)}
            cy={y - high * k}
            r={[8, 6, 10, 5, 7][i]}
            opacity={Math.min(1, 5 * (1 - k))}
          />
        );
      })}
    </g>
  );
}

/** Three blades of sea weed, their feet at 0, 0. */
const Weed = memo(function Weed() {
  return (
    <g fill="none" strokeLinecap="round">
      {["M-16 6 C-30 -22 -2 -42 -18 -78", "M2 6 C16 -30 -12 -62 6 -112", "M18 6 C34 -16 8 -40 26 -70"].map((d, i) => (
        <g key={d}>
          <path d={d} stroke={INK} strokeWidth="18" />
          <path d={d} stroke={["#2fa866", "#4fc978", "#2fa866"][i]} strokeWidth="11" />
        </g>
      ))}
    </g>
  );
});

/** The rock with its tunnel the thing goes through. */
const Rock = memo(function Rock() {
  const { x, y } = CRAB;
  return (
    <g strokeLinejoin="round">
      <path
        d={`M${x - 78} 1072 C${x - 84} 1030 ${x - 70} ${y + 8} ${x - 34} ${y + 2} C${x - 10} ${y - 4} ${x + 26} ${y - 2} ${x + 48} ${y + 8} C${x + 80} ${y + 24} ${x + 80} 1040 ${x + 78} 1072 Z`}
        fill="#8d7bd6"
        stroke={INK}
        strokeWidth="4"
      />
      <path
        d={`M${x - 58} 1030 q8 -18 24 -22 M${x + 30} 1010 q18 4 24 20 M${x - 14} 1054 q12 -6 24 0`}
        fill="none"
        stroke="#b9adf0"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  );
});

/** The crab on the rock without its claws, its middle at 0, 0. */
const CrabBody = memo(function CrabBody() {
  return (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-22 8 L-36 18 M-16 12 L-26 22 M22 8 L36 18 M16 12 L26 22" strokeWidth="6" />
      <path d="M-9 -14 V-26 M9 -14 V-26" strokeWidth="5" />
      <ellipse rx="28" ry="17" fill="#ff5d4d" />
      <circle cx="-9" cy="-28" r="6.5" fill="#fff" />
      <circle cx="9" cy="-28" r="6.5" fill="#fff" />
      <circle cx="-9" cy="-27" r="3" fill={INK} stroke="none" />
      <circle cx="9" cy="-27" r="3" fill={INK} stroke="none" />
      <path d="M-9 1 Q0 9 9 1" fill="none" />
    </g>
  );
});

/** One of the crab's claws, held up from 0, 0 to the right. */
const Claw = memo(function Claw() {
  return (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M0 0 L14 -10" strokeWidth="9" strokeLinecap="round" />
      <path d="M12 -8 C6 -26 18 -36 28 -32 L22 -22 L34 -28 C40 -16 30 -2 12 -8 Z" fill="#ff5d4d" />
    </g>
  );
});

/**
 * A long aquarium the thing floats through: the sea horse bows to it, little fish dart away, the chest at the end
 * opens and lets its bubbles out, the sea weed sways, and the crab on its rock claps its claws as it goes through under it.
 */
function LeftArt({ layer, ages, onTap }: StretchArtProps) {
  const rest = !anyStirring(ages, TANK_S);
  const [horse, fish, chest, weed, crab] = ages;
  const tap = (cue: number, box: WorldBox, children: ReactNode) => (
    <g data-tap onPointerDown={(e) => onTap(cue, e)}>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="transparent" />
      {children}
    </g>
  );
  if (layer === "front") {
    const weedBox = { x: WEED_X - 50, y: 930, w: 100, h: 140 };
    const rockBox = { x: CRAB.x - 84, y: CRAB.y - 50, w: 168, h: 138 };
    const clap = crab >= 0 ? 34 * decay(crab * 1.6) * Math.abs(Math.sin(crab * 9)) * Math.max(0, 1 - crab / TANK_S) : 0;
    return (
      <>
        {tap(4, rockBox, <Rock />)}
        <Piece layer="front" rest={rest} box={weedBox} turn={{ deg: wobble(weed, 17, 7, 1.9), x: WEED_X, y: 1066 }}>
          {tap(
            3,
            weedBox,
            <g transform={`translate(${WEED_X} 1060)`}>
              <Weed />
            </g>,
          )}
        </Piece>
        <Piece
          layer="front"
          rest={rest}
          box={{ x: CRAB.x - 80, y: CRAB.y - 70, w: 160, h: 84 }}
          turn={{ deg: 0, x: CRAB.x, y: CRAB.y, dy: -Math.abs(wobble(crab, 12, 9, 1.8)) }}
        >
          <g transform={`translate(${CRAB.x} ${CRAB.y - 18})`} data-tap onPointerDown={(e) => onTap(4, e)}>
            <CrabBody />
            <g transform={`translate(24 -6) rotate(${-clap})`}>
              <Claw />
            </g>
            <g transform={`translate(-24 -6) scale(-1 1) rotate(${-clap})`}>
              <Claw />
            </g>
          </g>
        </Piece>
        <TankFront />
      </>
    );
  }
  const chestBox = { x: CHEST.x - 62, y: CHEST.y - 190, w: 124, h: 206 };
  const fishBox = { x: FISH_X - 70, y: 922, w: 150, h: 96 };
  const dart = thereAndBack(fish, 0.22, 0.5, 1.3);
  const horseBox = { x: HORSE_X - 34, y: 922, w: 80, h: 112 };
  return (
    <>
      <TankBack />
      <Piece layer="back" rest={rest} box={fishBox} turn={{ deg: 0, x: FISH_X, y: 970, dx: 66 * dart, dy: wobble(fish, 5, 12, 2) }}>
        {tap(
          1,
          fishBox,
          <>
            <SmallFish x={FISH_X + 34} y={946} color="#ff8c42" />
            <SmallFish x={FISH_X - 28} y={966} color="#ffd23f" />
            <SmallFish x={FISH_X + 28} y={990} color="#ff5fa2" />
          </>,
        )}
      </Piece>
      <Piece layer="back" rest={rest} box={horseBox} turn={{ deg: wobble(horse, 22, 8, 2), x: HORSE_X, y: 1010, dy: -Math.abs(wobble(horse, 8, 8, 2)) }}>
        {tap(
          0,
          horseBox,
          <g transform={`translate(${HORSE_X} 1014)`}>
            <SeaHorse />
          </g>,
        )}
      </Piece>
      <Piece layer="back" rest={rest} box={chestBox}>
        {tap(
          2,
          { x: chestBox.x, y: CHEST.y - 70, w: chestBox.w, h: 80 },
          <>
            <Chest open={62 * thereAndBack(chest, 0.16, 1, 0.7)} />
            <Bubbles x={CHEST.x} y={CHEST.y - 50} age={chest} high={128} />
          </>,
        )}
      </Piece>
    </>
  );
}

/* ---------- round: the dolphin ---------- */

/** The dolphin's pool, and its leap out of it, over in a high arch and back in. */
const POOL = { x0: 178, x1: 738, y: 1346, bottom: 1398 };
const LEAP = { from: { x: 652, y: 1332 }, over: { x: 428, y: 946 }, to: { x: 214, y: 1334 }, speed: 380, steps: 40 };
/** The hoop it leaps through, at the top of its arch. */
const HOOP = { x: 430, y: 1164, rx: 26, ry: 74 };
/** Where it waits for a thing, its head out of the water. */
const WAIT = { x: 606, y: 1350 };
/** How long after a thing sat on it the dolphin comes up again to wait. */
const DOLPHIN_BACK_S = 2.5;
const DOLPHIN_S = 3.2;

/**
 * Onto the dolphin's back, through the hoop and into the water with it, and out onto the rail. The dolphin is drawn
 * round the thing (`SlideCarrier`), so it goes exactly as fast; each short piece of the leap names how it lies there.
 */
function roundWay() {
  const b = new Builder(PLACES.round.from, 0);
  b.row({ x: 744, y: 1310 });
  b.curve({ x: 690, y: 1288 }, LEAP.from);
  const { steps, speed } = LEAP;
  const leap = quad(LEAP.from, LEAP.over, LEAP.to, steps * 2);
  for (let i = 0; i < steps; i++) {
    const pts = leap.slice(2 * i, 2 * i + 3);
    const [p, q] = [pts[0], pts[2]];
    const deg = (Math.atan2(p.y - q.y, p.x - q.x) * 180) / Math.PI;
    // It comes up out of the water under the thing, and dives on ahead of it at the end.
    const k = i / (steps - 1);
    const ahead = k > 0.84 ? 170 * ((k - 0.84) / 0.16) ** 1.4 : k < 0.14 ? -70 * (1 - k / 0.14) : 0;
    const event = i === 0 || i === steps / 2 ? b.cue() : undefined;
    b.go(pts, { event, speed, carry: ["dolphin", deg, ahead, POOL.y - pts[1].y].map((v) => (typeof v === "number" ? v.toFixed(1) : v)).join(" ") });
  }
  b.curve({ x: 190, y: 1352 }, { x: 150, y: 1353 }, { event: b.cue(), speed: 560 });
  b.row(PLACES.round.to);
  return b.done();
}

/** The dolphin, looking to the left, its back at 0, 0 where a thing sits on it. */
const Dolphin = memo(function Dolphin() {
  return (
    <g stroke={INK} strokeLinejoin="round" strokeLinecap="round" strokeWidth="4">
      {/* Tail */}
      <path d="M78 30 C100 24 112 8 130 2 C134 14 128 24 120 28 C130 34 134 46 130 56 C112 54 98 44 78 44 Z" fill="#4b7fd1" />
      {/* Back fin */}
      <path d="M30 6 C34 -12 46 -22 60 -24 C56 -10 60 2 68 12 Z" fill="#4b7fd1" />
      {/* Body */}
      <path d="M-104 34 C-112 30 -112 22 -102 20 L-82 16 C-70 -4 -36 -6 0 0 C44 4 76 18 92 34 C76 46 44 58 0 58 C-40 58 -66 54 -80 40 Z" fill="#6ea8f7" />
      <path d="M-101 33 L-78 34 C-40 42 30 46 86 35 C70 46 40 56 0 56 C-38 56 -64 52 -78 39 Z" fill="#fff" stroke="none" />
      <path d="M-104 28 Q-88 34 -74 28" fill="none" strokeWidth="3" />
      <path d="M-34 42 C-36 60 -26 74 -10 80 C-4 68 -6 52 -10 44 Z" fill="#4b7fd1" />
      <circle cx="-62" cy="16" r="6" fill={INK} stroke="none" />
      <circle cx="-64" cy="14" r="2" fill="#fff" stroke="none" />
      <path d="M-48 6 Q-30 0 -8 4" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="5" />
    </g>
  );
});

/** The hoop's far half behind what leaps through it, or its near half in front. */
function HoopHalf({ near }: { near: boolean }) {
  const { x, y, rx, ry } = HOOP;
  const d = `M${x} ${y - ry} A${rx} ${ry} 0 0 ${near ? 0 : 1} ${x} ${y + ry}`;
  return (
    <g fill="none">
      <path d={d} stroke={INK} strokeWidth="20" />
      <path d={d} stroke={near ? "#ff5d73" : "#d63f58"} strokeWidth="12" />
      <path d={d} stroke={near ? "#fff" : "#ffd9de"} strokeWidth="12" strokeDasharray="21 21" />
    </g>
  );
}

/** A dolphin in its pool: it waits with its head out of the water, takes the thing on its back, leaps through the hoop with it and dives. */
function RoundArt({ layer, ages, onTap }: StretchArtProps) {
  const [jump, hoop, dive] = ages;
  const rest = !anyStirring(ages, DOLPHIN_S);
  const shine = { deg: wobble(hoop, 7, 16, 2.6), x: HOOP.x, y: POOL.y, scale: 1 };
  const hoopBox = { x: HOOP.x - 46, y: HOOP.y - HOOP.ry - 16, w: 92, h: POOL.y - HOOP.y + HOOP.ry + 16 };
  if (layer === "front") {
    return (
      <>
        <Piece layer="front" rest={rest} box={hoopBox} turn={shine}>
          <HoopHalf near />
        </Piece>
        <g data-tap onPointerDown={(e) => onTap(2, e)}>
          <PoolFront />
        </g>
        <Splash x={LEAP.from.x - 10} y={POOL.y} age={jump} />
        <Splash x={LEAP.to.x + 6} y={POOL.y} age={dive} size={0.9} />
      </>
    );
  }
  const glow = thereAndBack(hoop, 0.1, 0.35, 0.6);
  const under = thereAndBack(jump, 0.12, DOLPHIN_BACK_S, 0.5);
  const waitBox = { x: WAIT.x - 70, y: POOL.y - 110, w: 130, h: 230 };
  return (
    <>
      <path
        d={`M${POOL.x0 + 10} ${POOL.y + 16} Q${POOL.x0 + 10} ${POOL.y - 10} ${POOL.x0 + 40} ${POOL.y - 10} H${POOL.x1 - 40} Q${POOL.x1 - 10} ${POOL.y - 10} ${POOL.x1 - 10} ${POOL.y + 16} Z`}
        fill={WATER}
        stroke={INK}
        strokeWidth="4"
      />
      {glow > 0 && (
        <Piece layer="back" rest={rest} box={{ x: HOOP.x - 84, y: HOOP.y - 78, w: 168, h: 156 }} fade={glow}>
          <g stroke="#ffd23f" strokeWidth="9" strokeLinecap="round">
            {[-40, -15, 15, 40, 140, 165, 195, 220].map((a) => {
              const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
              return <line key={a} x1={HOOP.x + 48 * c} y1={HOOP.y + 84 * s} x2={HOOP.x + 72 * c} y2={HOOP.y + 102 * s} />;
            })}
          </g>
        </Piece>
      )}
      <Piece layer="back" rest={rest} box={hoopBox} turn={shine}>
        <g data-tap onPointerDown={(e) => onTap(1, e)}>
          <rect x={hoopBox.x} y={hoopBox.y} width={hoopBox.w} height={hoopBox.h} fill="transparent" />
          <line x1={HOOP.x} y1={HOOP.y + HOOP.ry} x2={HOOP.x} y2={POOL.y} stroke={INK} strokeWidth="18" />
          <line x1={HOOP.x} y1={HOOP.y + HOOP.ry} x2={HOOP.x} y2={POOL.y} stroke="#ffb703" strokeWidth="10" />
          <HoopHalf near={false} />
        </g>
      </Piece>
      {/* The waiting dolphin, only what is over the water */}
      <Piece
        layer="back"
        rest={rest}
        box={waitBox}
        clip={{ x: waitBox.x, y: waitBox.y, w: waitBox.w, h: POOL.y + 4 - waitBox.y }}
        turn={{ deg: 0, x: WAIT.x, y: WAIT.y, dy: 112 * under }}
      >
        <g data-tap onPointerDown={(e) => onTap(0, e)} transform={`translate(${WAIT.x} ${WAIT.y}) rotate(68) translate(16 -28)`}>
          <Dolphin />
        </g>
      </Piece>
    </>
  );
}

/** The pool's near side, a paddling pool of two blown-up rings, its water lapping over the first. */
const PoolFront = memo(function PoolFront() {
  const { x0, x1, y, bottom } = POOL;
  const waves = 12;
  const step = (x1 - x0 - 24) / waves;
  return (
    <g strokeLinejoin="round">
      <path
        d={`M${x0 + 12} ${y} ${Array.from({ length: waves }, (_, i) => `q${step / 2} ${i % 2 ? -9 : 9} ${step} 0`).join(" ")} V${y + 20} H${x0 + 12} Z`}
        fill={WATER}
        fillOpacity="0.9"
        stroke={INK}
        strokeWidth="3.5"
      />
      <rect x={x0} y={y + 10} width={x1 - x0} height="22" rx="11" fill="#ff8fb3" stroke={INK} strokeWidth="4" />
      <rect x={x0 + 6} y={y + 30} width={x1 - x0 - 12} height={bottom - y - 30} rx="11" fill="#ffd23f" stroke={INK} strokeWidth="4" />
      <path
        d={`M${x0 + 18} ${y + 17} H${x1 - 60} M${x0 + 24} ${y + 37} H${x0 + 200}`}
        stroke="#fff"
        strokeOpacity="0.75"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
  );
});

/* ---------- hops: the turtles ---------- */

/** Where a thing's middle is on each turtle's shell, and how far below it the turtle's feet stand. */
const TURTLES: Pt[] = [
  { x: 300, y: 1488 },
  { x: 462, y: 1518 },
  { x: 624, y: 1546 },
  { x: 786, y: 1570 },
];
const FEET = 72;
const TURTLE_S = 1.9;
const SHELLS = ["#ff8c42", "#ff5fa2", "#9b5de5", "#3a86ff"];

/** Hop, hop, hop, hop over the turtles' shells. */
function hopsWay() {
  const b = new Builder(PLACES.hops.from, 0);
  const hop = (a: Pt, to: Pt): Pt => ({ x: (a.x + to.x) / 2, y: a.y - 108 });
  b.row({ x: 206, y: 1437 });
  b.curve({ x: 258, y: 1424 }, TURTLES[0]);
  TURTLES.forEach((at, i) => {
    const to = TURTLES[i + 1] ?? { x: 920, y: 1601 };
    b.curve(hop(at, to), to, { event: b.cue(), speed: 600 });
  });
  b.row(PLACES.hops.to);
  return b.done();
}

/** A turtle's shell with its belly and its feet, a thing lying on it at 0, 0. */
const TurtleBody = memo(function TurtleBody({ color }: { color: string }) {
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d={`M-50 58 q-12 -2 -18 6 l16 3 Z`} fill="#7bd35f" />
      <path d={`M-40 ${FEET - 16} h22 v10 q0 6 -6 6 h-14 q-6 0 -5 -6 Z M16 ${FEET - 16} h22 l3 10 q1 6 -5 6 h-14 q-6 0 -6 -6 Z`} fill="#7bd35f" />
      <path d="M-52 60 C-52 36 -34 24 0 24 C34 24 52 36 52 60 Z" fill={color} />
      <path d="M-18 30 L-12 48 H12 L18 30 M-12 48 L-20 60 M12 48 L20 60 M-12 48 L-36 40 M12 48 L36 40" fill="none" strokeWidth="3" strokeOpacity="0.55" />
      <path d="M-34 36 Q-24 29 -12 28" fill="none" stroke="#fff" strokeOpacity="0.65" strokeWidth="5" />
      <rect x="-58" y="56" width="116" height="11" rx="5.5" fill="#ffe9a8" />
    </g>
  );
});

/** A turtle's head on its neck, looking on to the right and up. */
const TurtleHead = memo(function TurtleHead() {
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M40 54 Q58 54 62 40" fill="none" strokeWidth="20" />
      <path d="M40 54 Q58 54 62 40" fill="none" stroke="#7bd35f" strokeWidth="13" />
      <circle cx="66" cy="30" r="17" fill="#7bd35f" />
      <circle cx="70" cy="24" r="5.5" fill="#fff" strokeWidth="2.5" />
      <circle cx="71.5" cy="22.5" r="2.5" fill={INK} stroke="none" />
      <path d="M68 37 Q75 39 79 32" fill="none" strokeWidth="3" />
      <circle cx="60" cy="35" r="3.5" fill="#ff9a8b" stroke="none" />
    </g>
  );
});

/** The cascade the turtles stand in: four steps of tiles, water running over each. */
const Cascade = memo(function Cascade() {
  return (
    <g strokeLinejoin="round">
      {TURTLES.map(({ x, y }) => {
        const top = y + FEET + 2;
        const [x0, x1] = [x - 81, x + 81];
        return (
          <g key={x}>
            <path d={`M${x0} ${top} H${x1} V1672 H${x0} Z`} fill="#fff" stroke={INK} strokeWidth="4" />
            <path
              d={`${top + 46 < 1668 ? `M${x0 + 2} ${top + 46} H${x1 - 2} ` : ""}M${x0 + 54} ${top + 14} V1670 M${x0 + 108} ${top + 14} V1670`}
              stroke="#b6e2f2"
              strokeWidth="4"
            />
            <path
              d={`M${x0} ${top} H${x1} v10 q-13.5 12 -27 0 q-13.5 -8 -27 4 q-13.5 14 -27 0 q-13.5 -10 -27 2 q-13.5 12 -27 0 q-13.5 -9 -27 -2 Z`}
              fill={WATER}
              stroke={INK}
              strokeWidth="3.5"
            />
            <path d={`M${x0 + 14} ${top + 5} h30 M${x0 + 96} ${top + 5} h22`} stroke={FOAM} strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
});

/** Four turtles in a cascade: each ducks into its shell under a thing, then pops out and looks after it. */
function HopsArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const rest = !anyStirring(ages, TURTLE_S);
  return (
    <>
      <Cascade />
      {TURTLES.map(({ x, y }, i) => {
        const age = ages[i];
        const duck = thereAndBack(age, 0.08, 0.32, 0.22);
        const squash = { deg: 0, x, y: y + FEET, sy: 1 - 0.24 * thereAndBack(age, 0.07, 0.03, 0.2) + wobble(age - 0.3, 0.08, 18, 5) };
        // Out again, it stretches its neck up for a while.
        const peek = thereAndBack(age - 0.42, 0.2, 0.5, 0.5);
        return (
          <g key={x}>
            <Piece
              layer="back"
              rest={rest}
              box={{ x: x + 14, y: y - 4, w: 92, h: 78 }}
              turn={{ deg: -12 * peek, x: x + 40, y: y + 54, dx: -48 * duck, dy: 10 * duck - 7 * peek }}
            >
              <g transform={`translate(${x} ${y})`} data-tap onPointerDown={(e) => onTap(i, e)}>
                <TurtleHead />
              </g>
            </Piece>
            <Piece layer="back" rest={rest} box={{ x: x - 74, y: y + 10, w: 140, h: FEET - 4 }} turn={squash}>
              <g transform={`translate(${x} ${y})`} data-tap onPointerDown={(e) => onTap(i, e)}>
                <rect x="-70" y="12" width="140" height="62" fill="transparent" />
                <TurtleBody color={SHELLS[i]} />
              </g>
            </Piece>
          </g>
        );
      })}
    </>
  );
}

/* ---------- hang: the bubble over the jellyfish ---------- */

/** The starfish under the rail, and how long its cartwheel takes. */
const STAR = { x: 1290, y: 1958 };
const STAR_TURN_S = 0.95;
/** Where the rail ends and the fish blows its bubble, and where the bubble pops. */
const BLOWER = { x: 984, y: 1848 };
const POP = { x: 662, y: 1782 };
/** The jellyfish: the middle of the bubble over each of them, how big they are, and their colours. */
const JELLIES = [
  { x: 888, y: 1752, size: 0.92, dome: "#ff8fc7", edge: "#e8559f" },
  { x: 796, y: 1764, size: 1.02, dome: "#b48cff", edge: "#8455e0" },
  { x: 708, y: 1756, size: 0.88, dome: "#ffc145", edge: "#f08c1a" },
];
/** The bubble's size round a thing. */
const BUBBLE_R = 37;
/** How fast it floats on. */
const BUBBLE_SPEED = 320;
/** Until a jellyfish hangs still again: its tentacles swing the longest. */
const JELLY_S = wobbleSeconds(1.6);

/** Along the rail, up in a bubble, gently over the three jellyfish, and down onto the rail as it pops. */
function hangWay() {
  const b = new Builder(PLACES.hang.from, 0);
  const carry = "bubble";
  b.row({ x: BLOWER.x + 22, y: 1850 }, [STAR.x + 40]);
  for (const part of b.parts) part.speed = 540;
  b.line(BLOWER);
  b.curve({ x: BLOWER.x - 4, y: 1730 }, JELLIES[0], { event: b.cue(), speed: BUBBLE_SPEED, carry });
  JELLIES.forEach((at, i) => {
    const to = JELLIES[i + 1] ?? POP;
    b.curve({ x: (at.x + to.x) / 2, y: Math.min(at.y, to.y) - 44 }, to, { event: b.cue(), speed: BUBBLE_SPEED, carry });
  });
  b.curve({ x: 652, y: 1790 }, { x: 644, y: 1860 }, { event: b.cue(), speed: 560 });
  b.line(PLACES.hang.to);
  return b.done();
}

/** A jellyfish's bell with its face, hanging from 0, 0, its top. */
const JellyBell = memo(function JellyBell({ dome, edge }: { dome: string; edge: string }) {
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-42 48 C-46 14 -26 0 0 0 C26 0 46 14 42 48 q-10.5 11 -21 0 q-10.5 11 -21 0 q-10.5 11 -21 0 q-10.5 11 -21 0 Z" fill={dome} />
      <path d="M-40 42 q9.5 8 20 0 q10 8 20 0 q10 8 20 0 q10.5 8 20 0" fill="none" stroke={edge} strokeWidth="5" />
      <path d="M-30 24 Q-26 11 -12 8" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="6" />
      <circle cx="-12" cy="25" r="4" fill={INK} stroke="none" />
      <circle cx="12" cy="25" r="4" fill={INK} stroke="none" />
      <path d="M-5 31 Q0 36 5 31" fill="none" strokeWidth="3" />
    </g>
  );
});

/** A jellyfish's tentacles, hanging from under its bell at 0, 0. */
const Tentacles = memo(function Tentacles({ edge, dome }: { dome: string; edge: string }) {
  const arms = ["M-28 0 c-14 26 12 40 -2 70", "M-10 0 c-12 34 14 56 0 98", "M10 0 c12 34 -14 56 0 98", "M28 0 c14 26 -12 40 2 70"];
  return (
    <g fill="none" strokeLinecap="round">
      {arms.map((d, i) => (
        <g key={d}>
          <path d={d} stroke={INK} strokeWidth="14" />
          <path d={d} stroke={i % 2 ? edge : dome} strokeWidth="7" />
        </g>
      ))}
    </g>
  );
});

/** A starfish with a smile, its middle at 0, 0. */
const Starfish = memo(function Starfish() {
  const at = (r: number, deg: number) => `${(r * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(-r * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;
  const arms = [0, 72, 144, 216, 288];
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path
        d={`M${at(34, -36)} ${arms.map((a) => `C${at(56, a - 22)} ${at(76, a - 16)} ${at(72, a)} C${at(76, a + 16)} ${at(56, a + 22)} ${at(34, a + 36)}`).join(" ")} Z`}
        fill="#ff6b5e"
      />
      {arms.map((a) => (
        <g key={a} transform={`rotate(${a})`} fill="#ffd0c2" stroke="none">
          <circle cy="-58" r="4" />
          <circle cy="-45" r="5" />
        </g>
      ))}
      <path d="M-12 -64 Q-15 -54 -15 -42" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="5" />
      <Eye x={-13} y={-8} r={10} dy={-3} />
      <Eye x={13} y={-8} r={10} dy={-3} />
      <path d="M-11 11 Q0 24 11 11 Z" fill="#8c2f55" strokeWidth="3" />
    </g>
  );
});

/** The fish that blows the bubble, standing on its tail under the gap in the rail, its lips at 0, 0. */
const BlowFish = memo(function BlowFish() {
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-12 104 C-34 108 -44 124 -40 138 C-22 140 -8 132 0 120 C8 132 22 140 40 138 C44 124 34 108 12 104 Z" fill="#ff8c42" />
      <path d="M-36 56 C-56 54 -62 70 -56 82 C-44 82 -36 76 -32 70 Z M36 56 C56 54 62 70 56 82 C44 82 36 76 32 70 Z" fill="#ff8c42" />
      <path d="M0 12 C30 14 42 40 38 64 C34 92 16 112 0 112 C-16 112 -34 92 -38 64 C-42 40 -30 14 0 12 Z" fill="#35c9b0" />
      <path d="M-22 78 Q0 90 22 78 M-16 94 Q0 104 16 94" fill="none" stroke="#1c8f7c" />
      <Eye x={-16} y={46} r={10} dy={-4} />
      <Eye x={16} y={46} r={10} dy={-4} />
      <ellipse cx="0" cy="11" rx="17" ry="9" fill="#ff7b93" />
      <ellipse cx="0" cy="9" rx="8" ry="3.5" fill="#8c2f55" strokeWidth="3" />
    </g>
  );
});

/** A starfish turns a cartwheel under the rail; then a fish blows a bubble round the thing, which floats in it over three jellyfish; each sinks a little, lights up and sounds, until the bubble pops over the rail. */
function HangArt({ layer, ages, onTap }: StretchArtProps) {
  const rest = !anyStirring(ages, JELLY_S);
  const pop = ages[5];
  if (layer === "front") {
    const k = pop / 0.4;
    if (k < 0 || k >= 1) return null;
    return (
      <Piece
        layer="front"
        rest={!stirring(pop, 0.4)}
        box={{ x: POP.x - 70, y: POP.y - 70, w: 140, h: 140 }}
        turn={{ deg: 0, x: POP.x, y: POP.y, scale: 0.75 + 0.35 * k }}
        fade={1 - k * k}
      >
        <g stroke="#fff" strokeWidth="6" strokeLinecap="round" pointerEvents="none">
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i * Math.PI) / 5;
            return <line key={i} x1={POP.x + 40 * Math.cos(a)} y1={POP.y + 40 * Math.sin(a)} x2={POP.x + 56 * Math.cos(a)} y2={POP.y + 56 * Math.sin(a)} />;
          })}
        </g>
      </Piece>
    );
  }
  const [star, blow] = ages;
  const at = { x: BLOWER.x, y: BLOWER.y + BUBBLE_R + 4 };
  return (
    <>
      <Piece
        layer="back"
        rest={rest}
        box={{ x: STAR.x - 78, y: STAR.y - 78, w: 156, h: 156 }}
        turn={{
          deg: -360 * ease(star / STAR_TURN_S) * (star >= 0 && star < STAR_TURN_S ? 1 : 0),
          x: STAR.x,
          y: STAR.y,
          dy: -10 * thereAndBack(star, 0.35, 0.1, 0.5),
        }}
      >
        <g data-tap onPointerDown={(e) => onTap(0, e)} transform={`translate(${STAR.x} ${STAR.y})`}>
          <circle r="76" fill="transparent" />
          <Starfish />
        </g>
      </Piece>
      {/* All the glows first, so that none lies over another's face */}
      {JELLIES.map(({ x, y, dome }, i) => {
        const glow = thereAndBack(ages[i + 2], 0.12, 0.5, 1.2);
        const top = y + BUBBLE_R + 1;
        return glow > 0 ? (
          <Piece key={x} layer="back" rest={rest} box={{ x: x - 84, y: top - 54, w: 168, h: 168 }} fade={glow}>
            <circle cx={x} cy={top + 30} r="80" fill="#fff" opacity="0.5" />
            <circle cx={x} cy={top + 30} r="60" fill={dome} opacity="0.55" />
          </Piece>
        ) : null;
      })}
      {JELLIES.map(({ x, y, size, dome, edge }, i) => {
        const age = ages[i + 2];
        const top = y + BUBBLE_R + 1;
        const dip = wobble(age, 15, 5.5, 1.7);
        const under = top + 46 * size;
        return (
          <g key={x} data-tap onPointerDown={(e) => onTap(i + 2, e)}>
            <Piece
              layer="back"
              rest={rest}
              box={{ x: x - 50, y: under - 10, w: 100, h: 130 }}
              turn={{ deg: wobble(age, 11, 6, 1.6), x, y: under, scale: 1, dy: dip }}
            >
              <g data-tap onPointerDown={(e) => onTap(i + 2, e)} transform={`translate(${x} ${under}) scale(${size})`}>
                <Tentacles dome={dome} edge={edge} />
              </g>
            </Piece>
            <Piece
              layer="back"
              rest={rest}
              box={{ x: x - 56, y: top - 6, w: 112, h: 72 }}
              turn={{ deg: 0, x, y: top + 60, dy: dip, sy: 1 - wobble(age, 0.2, 9, 2.4) }}
            >
              <g data-tap onPointerDown={(e) => onTap(i + 2, e)} transform={`translate(${x} ${top}) scale(${size})`}>
                <JellyBell dome={dome} edge={edge} />
              </g>
            </Piece>
          </g>
        );
      })}
      <Piece
        layer="back"
        rest={rest}
        box={{ x: at.x - 70, y: at.y - 6, w: 140, h: 152 }}
        turn={{ deg: 0, x: at.x, y: at.y + 100, scale: 1 + 0.1 * thereAndBack(blow, 0.12, 0.1, 0.4), sy: 1 + wobble(blow, 0.1, 14, 4) }}
      >
        <g data-tap onPointerDown={(e) => onTap(1, e)} transform={`translate(${at.x} ${at.y})`}>
          <BlowFish />
        </g>
      </Piece>
    </>
  );
}

/* ---------- What carries a thing ---------- */

/** The bubble round a thing. */
const Bubble = memo(function Bubble() {
  return (
    <g>
      <circle r={BUBBLE_R} fill="#fff" fillOpacity="0.28" stroke="#fff" strokeWidth="5" />
      <circle r={BUBBLE_R + 3} fill="none" stroke="#1b8fc4" strokeWidth="2.5" />
      <path d="M-25 -10 A27 27 0 0 1 -8 -26" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <circle cx="20" cy="18" r="4" fill="#fff" />
    </g>
  );
});

/**
 * Drawn round a thing that is carried: the fish's bubble, or the dolphin under it, whose part names how far it is
 * turned, how far it has slid ahead, and how far below the thing the water lies, which hides what is under it (`roundWay`).
 */
export function SlideCarrier({ layer, by }: { layer: "back" | "front"; by?: string }) {
  if (by === "bubble") return layer === "front" ? <Bubble /> : null;
  if (layer === "front" || !by?.startsWith("dolphin")) return null;
  const [deg, ahead, water] = by.split(" ").slice(1).map(Number);
  const a = (deg * Math.PI) / 180;
  // What lies over the water, as a half-plane in the dolphin's own turned frame: cut with a wide box turned back.
  return (
    <svg x="-260" y="-260" width="520" height={Math.max(0, 260 + water + 4)} viewBox={`-260 -260 520 ${Math.max(1, 260 + water + 4)}`} overflow="hidden">
      <g transform={`translate(${-ahead * Math.cos(a)} ${-ahead * Math.sin(a)}) rotate(${deg}) translate(14 ${BALL_R - 2})`}>
        <Dolphin />
      </g>
    </svg>
  );
}

/* ---------- All of them ---------- */

/** The water slide's own stations. */
export const SLIDE_STATIONS: Record<Place, WorldStation> = {
  swing: { ...swingWay(), Art: SwingArt, sound: (cue) => (cue ? playWhoosh() : playQuack()) },
  left: {
    ...leftWay(),
    Art: LeftArt,
    sound: (cue) => {
      if (cue === 2) playBlub();
      else playPlink([0, 2, 0, 4, 6][cue]);
    },
  },
  round: { ...roundWay(), Art: RoundArt, sound: (cue) => [playDolphin, playTwinkle, playSplash][cue]() },
  hops: { ...hopsWay(), Art: HopsArt, sound: (cue) => playCountNote(cue) },
  hang: {
    ...hangWay(),
    Art: HangArt,
    sound: (cue) => {
      if (cue === 0) playTwinkle();
      else if (cue === 1) playInflate();
      else if (cue === 5) playPop();
      else playChimeNote(cue - 1);
    },
  },
};
