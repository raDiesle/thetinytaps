import type { ReactNode } from "react";
import { MASCOT_INK as INK } from "@/components/Mascot";
import {
  playBark,
  playBells,
  playBlow,
  playBuzz,
  playChatter,
  playCroak,
  playCrow,
  playGiggle,
  playHonk,
  playHoot,
  playLaunch,
  playMeow,
  playMunch,
  playOink,
  playRoar,
  playSplash,
  playSquawk,
  playTweet,
  playWhale,
} from "@/lib/realSounds";
import {
  playBeeps,
  playBlub,
  playBoing,
  playChime,
  playChimeNote,
  playClick,
  playClonk,
  playCoin,
  playCreak,
  playCrunch,
  playDing,
  playDrops,
  playGlug,
  playGulp,
  playHop,
  playInflate,
  playKettle,
  playKnock,
  playLittleRoar,
  playMelody,
  playPing,
  playPlink,
  playPlop,
  playPoof,
  playPop,
  playRandomNote,
  playRip,
  playRobot,
  playRumble,
  playRustle,
  playScrub,
  playSizzle,
  playSlide,
  playSnap,
  playSqueak,
  playStamp,
  playSwirl,
  playThump,
  playTick,
  playTrill,
  playTusch,
  playTwinkle,
  playWhirr,
  playWhoosh,
  playYum,
} from "@/lib/sfx";
import { TOTAL } from "./names";

// What each of the hundred blocks wears round its number (user request, 12 December 2026: every number looks like no
// other, and no element comes twice – not on another block, not as part of another block's dressing, whatever the
// block's colour). So there are exactly a hundred dressings, one per number in this order, each one thing of its own
// (or a few, named in `parts`), and `layout.test.ts` fails on a name or part used twice.
//
// And they belong to the block (same request): what grows out of it – ears, horns, plates, battlements, a teapot's
// spout – is `body`, drawn in the block's own colour as part of its outline, so the ear and the block are one shape
// with no line between them. What the block wears or what sits on it (a hat, a ladybug) has its own colours and its
// own outline, and lies behind the face (`back`), on it under the number (`inside`) or in front of it (`front`).
//
// Every drawing is in the block's 100 × 100 box, its face 5–95. The number's zone, x 20–80 and y 30–78, stays free of
// everything in front. Blocks stand side by side touching, and the next one covers what reaches out on the right, so
// things go up (to y -24, under the next floor's blocks), down (to y 120, over the beam below) or out on the left.

/** How a dressing's layers come as the block lands: up from behind it, down onto it, popping out, or sliding in. */
export type Arrive = "rise" | "drop" | "pop" | "slide";

/** One block's dressing. */
export interface Dress {
  /** Its name, the one thing it is. */
  id: string;
  /** Further things it is made of, each used nowhere else either. */
  parts?: string[];
  /** What grows out of the block, in its colour and inside its outline: shapes with no fill or stroke of their own. */
  body?: ReactNode;
  /** What is drawn on the body and the face, over the colour and under the number (an ear's pink, a frog's eyes). */
  marks?: ReactNode;
  /** Behind the face, a layer of its own. */
  back?: ReactNode;
  /** On the face under the number, clipped to it. */
  inside?: ReactNode;
  /** In front of the face round the number, a layer of its own. */
  front?: ReactNode;
  /** How its layers come; `pop` when not named. */
  move?: Arrive;
  /** Its own sound as it comes, played at most every `EXTRA_SOUND_GAP_MS`. */
  sound?: () => void;
}

/** The ink line round everything a block wears. */
const L = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** A light stroke on a shiny thing. */
const Shine = ({ d, w = 3 }: { d: string; w?: number }) => <path d={d} fill="none" stroke="#fff" strokeWidth={w} strokeLinecap="round" opacity={0.65} />;

/** Shapes merged into one, filled `fill` with one ink line round all of them – no lines where they overlap. */
function Merged({ fill, children }: { fill: string; children: ReactNode }) {
  return (
    <>
      <g fill={INK} stroke={INK} strokeWidth={6} strokeLinejoin="round">
        {children}
      </g>
      <g fill={fill}>{children}</g>
    </>
  );
}

/** A thick line with an ink edge: `color` over ink `w + 3.5` wide. */
const Rod = ({ d, color, w = 4.5 }: { d: string; color: string; w?: number }) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 3.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

/** Two of a thing, the second mirrored at the block's middle. */
const pair = (part: ReactNode) => (
  <>
    {part}
    <g transform="translate(100 0) scale(-1 1)">{part}</g>
  </>
);

/** A star of five points round (cx, cy). */
const starPath = (cx: number, cy: number, r: number) =>
  `${Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    return `${i ? "L" : "M"}${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)}`;
  }).join(" ")} Z`;

/** A heart round (cx, cy). */
const heartPath = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy + r * 0.9} C${cx - r * 1.6} ${cy - r * 0.2} ${cx - r * 0.7} ${cy - r * 1.4} ${cx} ${cy - r * 0.5} C${cx + r * 0.7} ${cy - r * 1.4} ${cx + r * 1.6} ${cy - r * 0.2} ${cx} ${cy + r * 0.9} Z`;

const PINK = "#ffb3c6";
const GOLD = "#fcc419";
const WOOD = "#e9c08a";
const BROWN = "#a9714b";

/** The hundred dressings, for 1 to 100 in turn: each floor mixes things on top, below, on the face and beside it. */
export const DRESSES: Dress[] = [
  // 1–10
  {
    id: "cat ears",
    body: pair(<path d="M8 18 Q9 -2 14 -18 Q17 -22 21 -19 Q32 -8 42 8 Z" />),
    marks: pair(<path d="M15 6 Q16 -4 18 -11 Q26 -4 32 6 Z" fill={PINK} />),
    sound: playMeow,
  },
  {
    id: "wheels",
    front: pair(
      <>
        <circle cx="24" cy="99" r="13" fill="#343a40" {...L} />
        <circle cx="24" cy="99" r="6" fill="#ced4da" stroke={INK} strokeWidth="2" />
        <circle cx="24" cy="99" r="1.8" fill={INK} />
        <Shine d="M15 93 Q19 88 26 88" w={2} />
      </>,
    ),
    move: "slide",
    sound: playHonk,
  },
  {
    id: "crown",
    front: (
      <>
        <path d="M24 12 L20 -14 L36 -2 L50 -20 L64 -2 L80 -14 L76 12 Z" fill={GOLD} {...L} />
        <rect x="22" y="4" width="56" height="10" rx="3" fill="#f59f00" {...L} strokeWidth={2.5} />
        {[
          [20, -15],
          [50, -21],
          [80, -15],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3.6" fill="#ffe066" stroke={INK} strokeWidth="2" />
        ))}
        <Shine d="M30 0 L28 -6" />
      </>
    ),
    move: "drop",
    sound: playTwinkle,
  },
  {
    id: "water",
    inside: (
      <>
        <path d="M0 60 Q12 52 24 60 T48 60 T72 60 T96 60 T120 60 V100 H0 Z" fill="#339af0" opacity="0.9" />
        <path d="M0 74 Q14 68 28 74 T56 74 T84 74 T112 74 V100 H0 Z" fill="#1c7ed6" opacity="0.8" />
        <path d="M0 60 Q12 52 24 60 T48 60 T72 60 T96 60 T120 60" fill="none" stroke="#fff" strokeWidth="3" opacity="0.7" />
      </>
    ),
    sound: playSplash,
  },
  {
    id: "bunny ears",
    body: pair(
      <g transform="rotate(-8 30 10)">
        <path d="M20 14 Q14 -18 22 -24 Q30 -29 36 -23 Q42 -12 38 14 Z" />
      </g>,
    ),
    marks: pair(
      <g transform="rotate(-8 30 10)">
        <path d="M25 7 Q22 -12 27 -18 Q32 -20 33 -14 Q35 -4 33 7 Z" fill={PINK} />
      </g>,
    ),
    sound: () => playHop(),
  },
  {
    id: "sneakers",
    front: pair(
      <>
        <path d="M4 108 V97 Q4 86 16 86 H26 Q40 88 45 99 Q47 108 38 108 Z" fill="#4263eb" {...L} strokeWidth={2.5} />
        <path d="M16 90 L24 94 M20 88 L28 92" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <path d="M6 103 H44" stroke="#fff" strokeWidth="2.5" opacity="0.85" />
      </>,
    ),
    sound: () => playStamp(),
  },
  {
    id: "ladybug",
    front: (
      <g transform="translate(76 -6) scale(1.5)">
        <path d="M-6 6 L-9 10 M0 8 L0 12 M6 6 L9 10" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="-11" cy="1" r="5.5" fill={INK} />
        <ellipse cx="0" cy="0" rx="11" ry="9" fill="#e03131" {...L} strokeWidth={2.5} />
        <path d="M-3 -8 Q-1 0 -3 8" stroke={INK} strokeWidth="1.8" fill="none" />
        <circle cx="4" cy="-4" r="2.6" fill={INK} />
        <circle cx="5" cy="4" r="2" fill={INK} />
        <circle cx="-7" cy="-2" r="2.1" fill={INK} />
        <circle cx="-12.5" cy="-0.5" r="1.1" fill="#fff" />
        <Shine d="M2 -6 Q6 -7 8 -4" w={1.6} />
      </g>
    ),
    sound: () => playPlink(4),
  },
  {
    id: "headphones",
    front: (
      <>
        <path d="M12 46 Q10 -16 50 -16 Q90 -16 88 46" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        <path d="M12 46 Q10 -16 50 -16 Q90 -16 88 46" fill="none" stroke="#868e96" strokeWidth="6" strokeLinecap="round" />
        {pair(
          <>
            <rect x="-3" y="38" width="19" height="34" rx="8" fill="#e64980" {...L} />
            <rect x="1" y="44" width="7" height="22" rx="3.5" fill="#fff" opacity="0.45" />
          </>,
        )}
      </>
    ),
    move: "drop",
    sound: playMelody,
  },
  {
    id: "dino plates",
    body: (
      <>
        {[
          [20, 10],
          [40, 18],
          [60, 18],
          [80, 10],
        ].map(([x, h]) => (
          <path key={x} d={`M${x - 12} 12 Q${x - 8} ${-h} ${x} ${-h - 4} Q${x + 8} ${-h} ${x + 12} 12 Z`} />
        ))}
      </>
    ),
    marks: (
      <g stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.4">
        <path d="M20 -8 V2 M40 -16 V0 M60 -16 V0 M80 -8 V2" />
      </g>
    ),
    sound: playLittleRoar,
  },
  {
    id: "gift ribbon",
    parts: ["rosette"],
    inside: (
      <g fill="#ffd43b" stroke={INK} strokeWidth="2" strokeOpacity="0.4">
        <rect x="42" y="-2" width="16" height="104" />
        <rect x="-2" y="80" width="104" height="10" />
      </g>
    ),
    front: (
      <g transform="translate(50 -2)">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <circle key={i} cx={9 * Math.cos(a)} cy={9 * Math.sin(a)} r="6.5" fill="#fa5252" stroke={INK} strokeWidth="2" />;
        })}
        <circle r="7" fill="#ffd43b" stroke={INK} strokeWidth="2.5" />
      </g>
    ),
    sound: playDing,
  },
  // 11–20
  {
    id: "frog eyes",
    body: (
      <>
        <circle cx="28" cy="4" r="17" />
        <circle cx="72" cy="4" r="17" />
      </>
    ),
    marks: pair(
      <>
        <circle cx="28" cy="2" r="11" fill="#fff" stroke={INK} strokeWidth="2.5" />
        <circle cx="30" cy="0" r="5.5" fill={INK} />
        <circle cx="28" cy="-2" r="1.8" fill="#fff" />
      </>,
    ),
    sound: playCroak,
  },
  {
    id: "bow tie",
    front: (
      <g transform="translate(0 4)">
        <path d="M50 85 L25 74 Q20 85 25 96 Z M50 85 L75 74 Q80 85 75 96 Z" fill="#e03131" {...L} strokeWidth={2.5} />
        <path d="M31 80 L31 90 M69 80 L69 90" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        <circle cx="50" cy="85" r="6.5" fill="#c92a2a" stroke={INK} strokeWidth="2.5" />
      </g>
    ),
  },
  {
    id: "sun rays",
    back: (
      <g fill="#ffd43b" {...L} strokeWidth={2.5}>
        {Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI + ((i + 0.5) * Math.PI) / 9;
          const tip = (r: number, da: number) => `${(50 + r * Math.cos(a + da)).toFixed(1)} ${(50 + r * Math.sin(a + da)).toFixed(1)}`;
          return <path key={i} d={`M${tip(40, -0.12)} L${tip(72, 0)} L${tip(40, 0.12)} Z`} />;
        })}
      </g>
    ),
    move: "rise",
  },
  {
    id: "battlements",
    body: (
      <>
        <rect x="5" y="-14" width="20" height="28" rx="2" />
        <rect x="40" y="-14" width="20" height="28" rx="2" />
        <rect x="75" y="-14" width="20" height="28" rx="2" />
      </>
    ),
    marks: (
      <g stroke={INK} strokeWidth="2" opacity="0.22">
        <path d="M5 -4 H25 M40 -4 H60 M75 -4 H95 M15 -4 V5 M50 -14 V-4 M85 -4 V5" />
      </g>
    ),
    sound: playClonk,
  },
  {
    id: "spring",
    front: (
      <>
        <path d="M50 92 L34 96 L66 100 L34 104 L66 108 L34 112 L50 115" fill="none" stroke={INK} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
        <path
          d="M50 92 L34 96 L66 100 L34 104 L66 108 L34 112 L50 115"
          fill="none"
          stroke="#ced4da"
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <rect x="30" y="114" width="40" height="6" rx="3" fill="#868e96" {...L} strokeWidth={2.5} />
      </>
    ),
    sound: playBoing,
  },
  {
    id: "owl",
    front: (
      <g transform="translate(22 -10)">
        <path d="M-10 -8 L-10 -19 L-3 -12 M10 -8 L10 -19 L3 -12" fill={BROWN} {...L} strokeWidth={2.5} />
        <ellipse cx="0" cy="0" rx="12" ry="13" fill={BROWN} {...L} strokeWidth={2.5} />
        <ellipse cx="0" cy="6" rx="7" ry="6" fill="#f1d7a4" />
        <circle cx="-5" cy="-4" r="5" fill="#fff" stroke={INK} strokeWidth="2" />
        <circle cx="5" cy="-4" r="5" fill="#fff" stroke={INK} strokeWidth="2" />
        <circle cx="-4.5" cy="-4" r="2.3" fill={INK} />
        <circle cx="5.5" cy="-4" r="2.3" fill={INK} />
        <path d="M-2 1 L2 1 L0 5 Z" fill="#ff922b" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M-6 13 L-6 16 M-3 13 L-3 16 M3 13 L3 16 M6 13 L6 16" stroke="#ff922b" strokeWidth="2" strokeLinecap="round" />
      </g>
    ),
    move: "drop",
    sound: playHoot,
  },
  {
    id: "scarf",
    front: (
      <>
        <path d="M14 90 L9 117 L25 117 L26 92 Z" fill="#e03131" {...L} strokeWidth={2.5} />
        <path d="M11 112 L23 112" stroke="#fff" strokeWidth="3" />
        <path d="M5 80 Q50 90 95 80 V93 Q50 103 5 93 Z" fill="#e03131" {...L} strokeWidth={2.5} />
        <path d="M22 84 V96 M38 86 V99 M62 86 V99 M78 84 V96" stroke="#fff" strokeWidth="3.5" />
      </>
    ),
    move: "slide",
    sound: playWhoosh,
  },
  {
    id: "rocket fins",
    parts: ["rocket fire"],
    back: (
      <>
        {pair(<path d="M18 58 L-8 92 L-6 110 L18 96 Z" fill="#e03131" {...L} />)}
        <path d="M32 92 Q34 112 50 124 Q66 112 68 92 Z" fill="#ff922b" {...L} />
        <path d="M41 94 Q43 106 50 114 Q57 106 59 94 Z" fill="#ffe066" />
      </>
    ),
    sound: playLaunch,
  },
  {
    id: "bear ears",
    body: (
      <>
        <circle cx="22" cy="6" r="16" />
        <circle cx="78" cy="6" r="16" />
      </>
    ),
    marks: pair(<circle cx="22" cy="4" r="8.5" fill="#fff" opacity="0.45" />),
  },
  {
    id: "rainbow",
    back: (
      <g fill="none" strokeWidth="7.5">
        <path d="M-15.5 46 A65.5 65.5 0 0 1 115.5 46" stroke={INK} strokeWidth="3" />
        {["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7"].map((color, i) => {
          const r = 62 - i * 7;
          return <path key={color} d={`M${50 - r} 46 A${r} ${r} 0 0 1 ${50 + r} 46`} stroke={color} />;
        })}
        <path d="M23.5 46 A26.5 26.5 0 0 1 76.5 46" stroke={INK} strokeWidth="3" />
      </g>
    ),
    move: "rise",
    sound: playSwirl,
  },
  // 21–30
  {
    id: "unicorn horn",
    back: (
      <>
        <path d="M36 12 L50 -26 L64 12 Z" fill="#fff3bf" {...L} />
        <path d="M40 3 L60 -1 M44 -8 L55.5 -11 M47 -17 L52.5 -19" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    move: "rise",
    sound: playTrill,
  },
  {
    id: "skis",
    front: (
      <>
        <path d="M6 112 H94 Q104 112 106 104" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <path d="M6 112 H94 Q104 112 106 104" fill="none" stroke="#1c7ed6" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M-2 104 H90 Q100 104 102 96" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <path d="M-2 104 H90 Q100 104 102 96" fill="none" stroke="#4dabf7" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="24" y="97" width="12" height="7" rx="2" fill="#495057" stroke={INK} strokeWidth="2" />
        <rect x="62" y="97" width="12" height="7" rx="2" fill="#495057" stroke={INK} strokeWidth="2" />
      </>
    ),
    move: "slide",
    sound: playSlide,
  },
  {
    id: "music notes",
    front: (
      <g stroke={INK} strokeLinecap="round">
        <path d="M25 -1 V-22 Q33 -18 31 -9" fill="none" strokeWidth="3" />
        <ellipse cx="20" cy="-1" rx="6" ry="4.5" transform="rotate(-20 20 -1)" fill="#7048e8" strokeWidth="2" />
        <path d="M71 -4 V-22 L87 -26 V-8" fill="none" strokeWidth="3" />
        <path d="M71 -22 L87 -26" strokeWidth="5" />
        <ellipse cx="66" cy="-4" rx="6" ry="4.5" transform="rotate(-20 66 -4)" fill="#e64980" strokeWidth="2" />
        <ellipse cx="82" cy="-8" rx="6" ry="4.5" transform="rotate(-20 82 -8)" fill="#e64980" strokeWidth="2" />
      </g>
    ),
    sound: playRandomNote,
  },
  {
    id: "pig tail",
    back: <Rod d="M16 14 Q-10 8 -6 -8 Q-2 -22 10 -16 Q20 -10 8 -4 Q-2 0 -2 -12" color="#f783ac" w={6} />,
    move: "rise",
    sound: playOink,
  },
  {
    id: "hard hat",
    front: (
      <>
        <path d="M26 10 Q26 -18 50 -18 Q74 -18 74 10 Z" fill={GOLD} {...L} />
        <path d="M44 -17 Q44 0 44 8 H56 Q56 0 56 -17" fill="#ffe066" stroke={INK} strokeWidth="2" />
        <rect x="16" y="6" width="68" height="8" rx="4" fill="#fab005" {...L} />
        <Shine d="M32 -4 Q34 -12 40 -15" />
      </>
    ),
    move: "drop",
    sound: () => playKnock(900),
  },
  {
    id: "icicles",
    front: (
      <g fill="#d0ebff" {...L} strokeWidth={2.5}>
        {[
          [14, 16],
          [30, 10],
          [46, 22],
          [62, 12],
          [78, 18],
        ].map(([x, len]) => (
          <path key={x} d={`M${x - 6} 91 L${x} ${91 + len} L${x + 6} 91 Z`} />
        ))}
        <path d="M5 91 H95" stroke="#fff" strokeWidth="5" />
      </g>
    ),
    sound: playPing,
  },
  {
    id: "bee",
    front: (
      <>
        <path d="M40 2 Q50 -14 62 -8" fill="none" stroke={INK} strokeWidth="1.8" strokeDasharray="2 4" opacity="0.5" />
        <g transform="translate(78 -4) scale(1.3)">
          <ellipse cx="-4" cy="-8" rx="5.5" ry="7.5" fill="#e7f5ff" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="4" cy="-8" rx="5.5" ry="7.5" fill="#e7f5ff" stroke={INK} strokeWidth="1.8" />
          <path d="M10 0 L15 0" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="0" cy="0" rx="11" ry="7.5" fill="#ffd43b" {...L} strokeWidth={2.5} />
          <path d="M-1 -7 V7 M5 -6 V6" stroke={INK} strokeWidth="3" />
          <circle cx="-7" cy="-1" r="1.6" fill={INK} />
          <path d="M-9 -6 Q-12 -12 -15 -11" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </>
    ),
    sound: playBuzz,
  },
  {
    id: "studs",
    body: (
      <>
        <rect x="17" y="-10" width="26" height="22" rx="2" />
        <rect x="57" y="-10" width="26" height="22" rx="2" />
      </>
    ),
    marks: pair(<ellipse cx="30" cy="-9" rx="12" ry="3.5" fill="#fff" opacity="0.4" />),
    sound: playClick,
  },
  {
    id: "zipper",
    front: (
      <>
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={i % 2 ? 11 : 14} y={24 + i * 7} width="6" height="4" rx="1" fill="#ced4da" stroke={INK} strokeWidth="1.2" />
        ))}
        <rect x="9" y="7" width="12" height="16" rx="3.5" fill="#868e96" {...L} strokeWidth={2.2} />
        <rect x="13" y="11" width="4" height="7" rx="2" fill={INK} />
      </>
    ),
    move: "slide",
    sound: playRip,
  },
  {
    id: "balloon",
    back: (
      <>
        <path d="M4 8 Q0 14 8 18 Q14 21 18 26" fill="none" stroke={INK} strokeWidth="2" />
        <path d="M0 8 L8 8 L4 3 Z" fill="#fa5252" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <ellipse cx="4" cy="-9" rx="14" ry="13.5" fill="#fa5252" {...L} />
        <Shine d="M-4 -14 Q-2 -19 3 -20" />
      </>
    ),
    move: "rise",
    sound: playInflate,
  },
  // 31–40
  {
    id: "giraffe horns",
    body: (
      <>
        <rect x="29" y="-12" width="10" height="24" rx="5" />
        <rect x="61" y="-12" width="10" height="24" rx="5" />
      </>
    ),
    marks: pair(<circle cx="34" cy="-14" r="6.5" fill="#5c3d22" stroke={INK} strokeWidth="2.5" />),
  },
  {
    id: "tracks",
    front: (
      <>
        <rect x="1" y="92" width="98" height="22" rx="11" fill="#495057" {...L} />
        <rect x="9" y="98" width="82" height="10" rx="5" fill="#868e96" stroke={INK} strokeWidth="2" />
        <path
          d="M18 92 V96 M30 92 V96 M42 92 V96 M54 92 V96 M66 92 V96 M78 92 V96 M18 110 V114 M30 110 V114 M42 110 V114 M54 110 V114 M66 110 V114 M78 110 V114"
          stroke={INK}
          strokeWidth="2.5"
        />
      </>
    ),
    move: "slide",
    sound: playRumble,
  },
  {
    id: "plaster",
    front: (
      <g transform="rotate(-40 22 20)">
        <rect x="4" y="14" width="36" height="12" rx="6" fill="#ffd8a8" {...L} strokeWidth={2.5} />
        <rect x="16" y="15.5" width="12" height="9" rx="2" fill="#ffe8cc" stroke={INK} strokeWidth="1.5" />
        <path d="M9 18 H11 M9 22 H11 M33 18 H35 M33 22 H35" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
      </g>
    ),
  },
  {
    id: "chef hat",
    front: (
      <>
        <Merged fill="#fff">
          <circle cx="36" cy="-9" r="11" />
          <circle cx="50" cy="-15" r="12" />
          <circle cx="64" cy="-9" r="11" />
          <rect x="30" y="-8" width="40" height="16" />
        </Merged>
        <rect x="29" y="3" width="42" height="9" rx="2" fill="#fff" {...L} strokeWidth={2.5} />
        <path d="M42 -4 V2 M58 -4 V2" stroke={INK} strokeWidth="2" opacity="0.3" />
      </>
    ),
    move: "drop",
    sound: playSizzle,
  },
  {
    id: "tentacles",
    body: (
      <>
        {[18, 39, 61, 82].map((x, i) => {
          const k = i % 2 ? -1 : 1;
          return <path key={x} d={`M${x - 8} 90 Q${x - 8} 104 ${x - 3 + 4 * k} 113 Q${x + 4 * k} 119 ${x + 3 + 4 * k} 113 Q${x + 8} 104 ${x + 8} 90 Z`} />;
        })}
      </>
    ),
    marks: (
      <g fill="#fff" opacity="0.5">
        {[18, 39, 61, 82].map((x) => (
          <g key={x}>
            <circle cx={x} cy="100" r="2.6" />
            <circle cx={x + (x < 50 ? 1 : -1)} cy="107" r="1.8" />
          </g>
        ))}
      </g>
    ),
    sound: playBlub,
  },
  {
    id: "bell",
    front: (
      <>
        <circle cx="50" cy="-23" r="3.5" fill={GOLD} stroke={INK} strokeWidth="2" />
        <circle cx="50" cy="10" r="4.5" fill="#e67700" stroke={INK} strokeWidth="2" />
        <path d="M36 6 Q36 -20 50 -20 Q64 -20 64 6 Q67 8 66 10 H34 Q33 8 36 6 Z" fill={GOLD} {...L} />
        <Shine d="M42 -2 Q42 -12 47 -15" />
      </>
    ),
    move: "drop",
    sound: playBells,
  },
  {
    id: "crab claws",
    back: pair(
      <>
        <Rod d="M18 34 Q6 22 3 6" color="#fa5252" />
        <path d="M3 8 Q-12 2 -9 -14 Q-7 -21 -1 -18 L-2 -8 Q3 -10 7 -18 Q14 -10 9 -1 Q7 7 3 8 Z" fill="#fa5252" {...L} />
      </>,
    ),
    move: "rise",
    sound: playSnap,
  },
  {
    id: "grass",
    front: (
      <>
        {Array.from({ length: 12 }, (_, i) => {
          const x = 6 + i * 8;
          const top = 84 + (i % 3) * 4;
          const lean = i % 2 ? 4 : -4;
          return (
            <path
              key={i}
              d={`M${x - 5} 106 Q${x - 2} ${top + 6} ${x + lean} ${top} Q${x + 1} ${top + 8} ${x + 5} 106 Z`}
              fill={i % 2 ? "#51cf66" : "#40c057"}
              stroke={INK}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          );
        })}
      </>
    ),
    sound: playRustle,
  },
  {
    id: "light bulb",
    front: (
      <>
        <rect x="43" y="-2" width="14" height="11" rx="2" fill="#adb5bd" {...L} strokeWidth={2.5} />
        <path d="M43 2 H57 M43 5.5 H57" stroke={INK} strokeWidth="1.5" />
        <circle cx="50" cy="-12" r="12" fill="#fff3bf" {...L} />
        <path d="M47 -2 V-10 M53 -2 V-10" stroke="#868e96" strokeWidth="1.6" />
        <ellipse cx="50" cy="-11" rx="4" ry="2.5" fill="none" stroke="#f59f00" strokeWidth="2.2" />
        <Shine d="M42 -16 Q43 -20 47 -21" />
      </>
    ),
    move: "drop",
    sound: () => playPlink(7),
  },
  {
    id: "yo-yo",
    front: (
      <>
        <circle cx="11" cy="9" r="3" fill="none" stroke={INK} strokeWidth="2" />
        <path d="M11 12 V58" stroke={INK} strokeWidth="1.8" />
        <circle cx="11" cy="68" r="11" fill="#7048e8" {...L} />
        <circle cx="11" cy="68" r="4" fill="#b197fc" stroke={INK} strokeWidth="2" />
        <Shine d="M4 62 Q6 58 10 58" w={2} />
      </>
    ),
    move: "drop",
  },
  // 41–50
  {
    id: "bat wings",
    back: pair(
      <>
        <path d="M24 16 Q8 12 -2 -6 Q-10 -14 -16 -10 Q-12 -4 -8 2 Q-16 0 -18 6 Q-10 10 -4 12 Q-8 16 -6 22 Q10 22 24 30 Z" fill="#5f3dc4" {...L} />
        <path d="M22 18 L-14 -8 M20 20 L-14 6" fill="none" stroke="#9775fa" strokeWidth="1.8" />
      </>,
    ),
    move: "rise",
  },
  {
    id: "cherry",
    front: (
      <>
        <path d="M49 -4 Q52 -16 61 -22" fill="none" stroke="#2f9e44" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="48" cy="-1" r="10.5" fill="#e03131" {...L} />
        <Shine d="M42 -5 Q43 -8 46 -9" />
      </>
    ),
    move: "drop",
  },
  {
    id: "anchor",
    front: (
      <>
        <circle cx="18" cy="94" r="5" fill="none" stroke={INK} strokeWidth="7" />
        <circle cx="18" cy="94" r="5" fill="none" stroke="#adb5bd" strokeWidth="3.5" />
        <Rod d="M18 100 V118 M4 107 Q18 126 32 107 M10 103 H26" color="#adb5bd" w={4.5} />
        <path d="M4 107 L1 102 L8 105 Z M32 107 L35 102 L28 105 Z" fill="#adb5bd" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      </>
    ),
    move: "drop",
    sound: playThump,
  },
  {
    id: "top hat",
    front: (
      <>
        <rect x="34" y="-23" width="32" height="30" rx="3" fill="#343a40" {...L} />
        <rect x="34" y="-3" width="32" height="7" fill="#e03131" stroke={INK} strokeWidth="2" />
        <rect x="24" y="5" width="52" height="7" rx="3.5" fill="#343a40" {...L} />
        <Shine d="M40 -19 V-8" w={2.5} />
      </>
    ),
    move: "drop",
    sound: playPoof,
  },
  {
    id: "ghost hem",
    body: <path d="M5 80 V103 Q13 113 21 103 Q29 93 37 103 Q45 113 53 103 Q61 93 69 103 Q77 113 85 103 Q91 96 95 101 V80 Z" />,
  },
  {
    id: "mushroom",
    front: (
      <>
        <rect x="43" y="-7" width="14" height="16" rx="4" fill="#fff4e6" {...L} strokeWidth={2.5} />
        <path d="M27 -4 Q27 -24 50 -24 Q73 -24 73 -4 Q50 1 27 -4 Z" fill="#fa5252" {...L} />
        <circle cx="40" cy="-13" r="3.5" fill="#fff" />
        <circle cx="56" cy="-18" r="3" fill="#fff" />
        <circle cx="63" cy="-9" r="2.5" fill="#fff" />
      </>
    ),
    move: "drop",
  },
  {
    id: "string lights",
    front: (
      <>
        <rect x="5" y="5" width="90" height="90" rx="12" fill="none" stroke={INK} strokeWidth="1.5" />
        {[
          [14, 5],
          [32, 5],
          [50, 5],
          [68, 5],
          [86, 5],
          [95, 22],
          [95, 40],
          [95, 58],
          [95, 76],
          [86, 95],
          [68, 95],
          [50, 95],
          [32, 95],
          [14, 95],
          [5, 76],
          [5, 58],
          [5, 40],
          [5, 22],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4.8" fill={["#ffe066", "#ff8787", "#74c0fc", "#8ce99a"][i % 4]} stroke={INK} strokeWidth="1.8" />
        ))}
      </>
    ),
    sound: playBeeps,
  },
  {
    id: "squirrel tail",
    back: (
      <>
        <Merged fill="#e8590c">
          <circle cx="8" cy="40" r="10" />
          <circle cx="0" cy="28" r="12" />
          <circle cx="-7" cy="12" r="13" />
          <circle cx="-5" cy="-4" r="13" />
          <circle cx="7" cy="-12" r="11" />
          <circle cx="19" cy="-10" r="8.5" />
        </Merged>
        <path d="M2 34 Q-10 16 -6 -2 Q-2 -12 8 -14" fill="none" stroke="#ffa94d" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
    move: "rise",
    sound: playChatter,
  },
  {
    id: "pencil tip",
    parts: ["eraser"],
    back: (
      <>
        <path d="M30 90 L50 120 L70 90 Z" fill="#ffd8a8" {...L} />
        <path d="M44 111 L50 120 L56 111 Z" fill="#495057" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      </>
    ),
    front: (
      <>
        <rect x="34" y="-16" width="32" height="12" rx="4" fill="#f783ac" {...L} />
        <rect x="32" y="-6" width="36" height="12" rx="1.5" fill="#ced4da" {...L} />
        <path d="M32 -2 H68 M32 2 H68" stroke={INK} strokeWidth="1.5" opacity="0.5" />
      </>
    ),
    sound: playScrub,
  },
  {
    id: "cloud",
    front: (
      <>
        <Merged fill="#fff">
          <circle cx="62" cy="-5" r="10" />
          <circle cx="76" cy="-12" r="12" />
          <circle cx="89" cy="-4" r="9" />
          <rect x="56" y="-6" width="40" height="10" rx="5" />
        </Merged>
        <path d="M66 -2 Q74 2 84 -1" fill="none" stroke="#d0ebff" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  // 51–60
  {
    id: "antlers",
    back: pair(<Rod d="M34 10 Q28 -6 16 -16 M24 -8 Q14 -8 6 -2 M21 -12 Q24 -20 20 -25" color={BROWN} w={4.5} />),
    move: "rise",
  },
  {
    id: "popsicle stick",
    back: (
      <>
        <rect x="42" y="84" width="16" height="34" rx="8" fill={WOOD} {...L} />
        <path d="M47 100 Q50 106 47 112" fill="none" stroke={INK} strokeWidth="1.5" opacity="0.3" />
      </>
    ),
    sound: playMunch,
  },
  {
    id: "heart sticker",
    front: (
      <g transform="rotate(12 82 18)">
        <path d={heartPath(82, 19, 8)} fill="#fff" stroke={INK} strokeWidth="9" strokeLinejoin="round" />
        <path d={heartPath(82, 19, 8)} fill="#fff" stroke="#fff" strokeWidth="5.5" strokeLinejoin="round" />
        <path d={heartPath(82, 19, 8)} fill="#f03e3e" />
      </g>
    ),
  },
  {
    id: "propeller",
    front: (
      <>
        <path d="M50 8 V-12" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="36" cy="-14" rx="14" ry="4" fill="#ffd43b" stroke={INK} strokeWidth="2.2" />
        <ellipse cx="64" cy="-14" rx="14" ry="4" fill="#ff6b6b" stroke={INK} strokeWidth="2.2" />
        <circle cx="50" cy="-14" r="4.5" fill="#4dabf7" stroke={INK} strokeWidth="2.2" />
      </>
    ),
    move: "drop",
    sound: playWhirr,
  },
  {
    id: "snow",
    front: (
      <>
        <path
          d="M3 18 Q2 0 14 -4 Q22 -12 34 -6 Q44 -14 56 -8 Q68 -14 78 -6 Q92 -8 97 6 L97 16 Q93 24 89 16 Q85 12 80 18 Q76 28 70 18 Q64 12 58 16 Q52 26 46 16 Q38 10 32 18 Q26 24 22 16 Q16 12 12 20 Q6 26 3 18 Z"
          fill="#fff"
          {...L}
        />
        <path d="M12 8 Q30 2 48 6 Q66 2 86 6" fill="none" stroke="#a5d8ff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      </>
    ),
    move: "drop",
  },
  {
    id: "caterpillar",
    front: (
      <>
        {[
          [62, "#69db7c"],
          [52, "#8ce99a"],
          [42, "#69db7c"],
          [32, "#8ce99a"],
        ].map(([x, color]) => (
          <g key={x}>
            <path d={`M${Number(x) - 2} 6 V9 M${Number(x) + 2} 6 V9`} stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
            <circle cx={x} cy="-1" r="7.5" fill={String(color)} stroke={INK} strokeWidth="2.2" />
          </g>
        ))}
        <path d="M19 -10 Q16 -18 12 -18 M24 -11 Q24 -19 21 -21" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="22" cy="-3" r="8.5" fill="#51cf66" stroke={INK} strokeWidth="2.2" />
        <circle cx="19" cy="-5" r="2" fill={INK} />
      </>
    ),
  },
  {
    id: "wind-up key",
    back: (
      <>
        <rect x="47" y="-10" width="6" height="18" fill={GOLD} {...L} strokeWidth={2.5} />
        <Merged fill={GOLD}>
          <circle cx="38" cy="-16" r="9" />
          <circle cx="62" cy="-16" r="9" />
          <rect x="44" y="-20" width="12" height="8" />
        </Merged>
        <circle cx="38" cy="-16" r="3.5" fill="#e67700" />
        <circle cx="62" cy="-16" r="3.5" fill="#e67700" />
      </>
    ),
    move: "rise",
    sound: playTick,
  },
  {
    id: "rooster comb",
    back: <path d="M30 12 Q24 -4 34 -8 Q32 -22 44 -18 Q48 -28 56 -20 Q66 -26 66 -12 Q76 -8 70 12 Z" fill="#f03e3e" {...L} />,
    move: "rise",
    sound: playCrow,
  },
  {
    id: "gems",
    front: (
      <>
        {(
          [
            [16, 17, "#4dabf7"],
            [84, 17, "#51cf66"],
            [16, 86, "#f783ac"],
            [84, 86, "#9775fa"],
          ] as const
        ).map(([x, y, color]) => (
          <g key={`${x} ${y}`}>
            <path d={`M${x} ${y - 8} L${x + 7} ${y} L${x} ${y + 8} L${x - 7} ${y} Z`} fill={color} {...L} strokeWidth={2} />
            <path d={`M${x - 7} ${y} H${x + 7}`} stroke={INK} strokeWidth="1.2" opacity="0.4" />
            <Shine d={`M${x - 3} ${y - 3} L${x} ${y - 6}`} w={1.8} />
          </g>
        ))}
      </>
    ),
    sound: () => playCoin(3),
  },
  {
    id: "ladder",
    front: (
      <>
        <Rod d="M4 116 L8 -16 M18 116 L22 -16" color="#c08552" w={3.5} />
        <path d="M5 100 H19 M6 80 H19.5 M6.5 60 H20 M7 40 H20.5 M7.5 20 H21 M8 0 H21.5" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    move: "slide",
    sound: playCreak,
  },
  // 61–70
  {
    id: "butterfly wings",
    back: pair(
      <>
        <path d="M26 16 Q2 -8 -6 -18 Q-17 -24 -15 -8 Q-12 8 18 24 Z" fill="#f783ac" {...L} />
        <circle cx="-6" cy="-10" r="4" fill="#fff" opacity="0.75" />
        <circle cx="4" cy="-1" r="2.5" fill="#fff" opacity="0.75" />
      </>,
    ),
    move: "rise",
  },
  {
    id: "ice-cream cone",
    back: (
      <>
        <path d="M18 88 L50 122 L82 88 Z" fill={WOOD} {...L} />
        <path d="M30 94 L52 114 M42 92 L60 108 M56 92 L66 102 M70 94 L48 114 M58 92 L40 110 M44 92 L34 102" stroke={INK} strokeWidth="1.6" opacity="0.3" />
      </>
    ),
    sound: playYum,
  },
  {
    id: "spider web",
    front: (
      <>
        <g fill="none" stroke="#fff" strokeWidth="1.8" opacity="0.85" strokeLinecap="round">
          <path d="M7 7 L7 30 M7 7 L19 26 M7 7 L26 19 M7 7 L30 7" />
          <path d="M7 15 Q11 14 12 13 Q13 12 15 7 M7 22 Q14 21 16 19 Q20 16 22 7 M7 29 Q17 28 21 24 Q26 19 29 7" />
        </g>
        <path d="M26 7 V20" stroke={INK} strokeWidth="1.2" />
        <path d="M21 20 L24 23 L21 26 M31 20 L28 23 L31 26" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="26" cy="23" r="4" fill={INK} />
        <circle cx="24.6" cy="22" r="1" fill="#fff" />
        <circle cx="27.4" cy="22" r="1" fill="#fff" />
      </>
    ),
  },
  {
    id: "party hat",
    front: (
      <g transform="rotate(10 50 6)">
        <path d="M36 8 L52 -22 L66 8 Z" fill="#4dabf7" {...L} />
        <path d="M42 -3 H60 M46.5 -12 H56.5" stroke="#ffd43b" strokeWidth="4" />
        <path d="M52 -22 Q56 -29 61 -25 Q65 -20 70 -26" fill="none" stroke="#e64980" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
    move: "drop",
    sound: playTusch,
  },
  {
    id: "robot antenna",
    parts: ["bolts"],
    back: (
      <>
        <path d="M50 8 V-12" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <circle cx="50" cy="-16" r="6" fill="#ff6b6b" stroke={INK} strokeWidth="2.5" />
        <Shine d="M47 -18 Q48 -20 50 -20" w={1.8} />
      </>
    ),
    front: (
      <>
        {[
          [13, 13],
          [87, 13],
          [13, 87],
          [87, 87],
        ].map(([x, y]) => (
          <g key={`${x} ${y}`}>
            <circle cx={x} cy={y} r="4.2" fill="#ced4da" stroke={INK} strokeWidth="2" />
            <path d={`M${x - 2.5} ${y} H${x + 2.5}`} stroke={INK} strokeWidth="1.6" />
          </g>
        ))}
      </>
    ),
    move: "rise",
    sound: playRobot,
  },
  {
    id: "mouse",
    front: (
      <>
        <circle cx="13" cy="-11" r="7" fill="#adb5bd" {...L} strokeWidth={2.5} />
        <circle cx="33" cy="-11" r="7" fill="#adb5bd" {...L} strokeWidth={2.5} />
        <circle cx="13" cy="-11" r="3.5" fill={PINK} />
        <circle cx="33" cy="-11" r="3.5" fill={PINK} />
        <ellipse cx="23" cy="-1" rx="12" ry="9" fill="#ced4da" {...L} strokeWidth={2.5} />
        <circle cx="19" cy="-3" r="1.8" fill={INK} />
        <circle cx="27" cy="-3" r="1.8" fill={INK} />
        <circle cx="23" cy="2" r="2.2" fill="#f783ac" />
        <path d="M17 3 L9 1 M17 5 L9 6 M29 3 L37 1 M29 5 L37 6" stroke={INK} strokeWidth="1" />
        <ellipse cx="15" cy="7" rx="4" ry="3" fill="#ced4da" stroke={INK} strokeWidth="2" />
        <ellipse cx="31" cy="7" rx="4" ry="3" fill="#ced4da" stroke={INK} strokeWidth="2" />
      </>
    ),
    sound: playSqueak,
  },
  {
    id: "sail",
    back: (
      <>
        <Rod d="M50 8 V-24" color="#8b5a2b" w={3} />
        <path d="M54 -23 Q72 -12 84 4 L54 4 Z" fill="#fff" {...L} />
        <path d="M46 -18 L46 4 L28 4 Z" fill="#e7f5ff" {...L} />
        <path d="M56 -6 Q66 -6 72 -2" fill="none" stroke="#4dabf7" strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
    move: "rise",
  },
  {
    id: "mug handle",
    body: <path d="M10 28 C-15 26 -15 74 10 72 L10 61 C-5 62 -5 38 10 39 Z" />,
    sound: playGulp,
  },
  {
    id: "star",
    front: (
      <>
        <path d={starPath(50, -7, 15)} fill={GOLD} {...L} />
        <Shine d="M46 -11 L48 -15" w={2.5} />
      </>
    ),
    move: "drop",
    sound: () => playChimeNote(4),
  },
  {
    id: "arms",
    body: pair(
      <>
        <path d="M8 40 Q-6 30 -6 6 Q-6 -4 1 -6 Q9 -6 9 4 Q9 20 14 26 Z" />
        <circle cx="-1" cy="-10" r="8" />
      </>,
    ),
    sound: playGiggle,
  },
  // 71–80
  {
    id: "mane",
    back: (
      <Merged fill="#e8590c">
        {[
          ...[8, 24, 40, 56, 72, 88].flatMap((x) => [
            [x, 3],
            [x, 97],
          ]),
          ...[22, 40, 58, 76].flatMap((y) => [
            [3, y],
            [97, y],
          ]),
        ].map(([x, y]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r="11" />
        ))}
      </Merged>
    ),
    move: "rise",
    sound: playRoar,
  },
  {
    id: "sweet wrapper",
    body: (
      <>
        <path d="M40 10 L46 -2 L34 -20 Q50 -14 66 -20 L54 -2 L60 10 Z" />
        <path d="M40 90 L46 102 L34 118 Q50 112 66 118 L54 102 L60 90 Z" />
      </>
    ),
    marks: (
      <path
        d="M46 -2 L41 -15 M54 -2 L59 -15 M50 -3 V-14 M46 102 L41 113 M54 102 L59 113 M50 103 V112"
        stroke={INK}
        strokeWidth="1.8"
        opacity="0.3"
        strokeLinecap="round"
      />
    ),
    sound: playCrunch,
  },
  {
    id: "halo",
    front: (
      <>
        <ellipse cx="50" cy="-14" rx="24" ry="7" fill="none" stroke={INK} strokeWidth="9" />
        <ellipse cx="50" cy="-14" rx="24" ry="7" fill="none" stroke="#ffd43b" strokeWidth="5" />
        <Shine d="M34 -18 Q40 -21 48 -21.5" w={2} />
      </>
    ),
    move: "drop",
    sound: playChime,
  },
  {
    id: "worm",
    front: (
      <>
        <ellipse cx="64" cy="9" rx="10" ry="3.5" fill={INK} opacity="0.55" />
        <Rod d="M64 9 Q60 -3 67 -11" color="#faa2c1" w={9} />
        <path d="M59 2 L68 0 M60 -4 L68 -5" stroke={INK} strokeWidth="1.5" opacity="0.4" strokeLinecap="round" />
        <circle cx="68" cy="-15" r="7" fill="#faa2c1" stroke={INK} strokeWidth="2.5" />
        <circle cx="66" cy="-16" r="1.5" fill={INK} />
        <circle cx="71" cy="-16" r="1.5" fill={INK} />
      </>
    ),
  },
  {
    id: "feather",
    back: (
      <g transform="rotate(-25 20 0)">
        <path d="M20 14 Q2 -6 20 -27 Q38 -6 20 14 Z" fill="#20c997" {...L} />
        <path d="M20 18 V-24" stroke={INK} strokeWidth="1.8" />
        <path
          d="M20 6 L11 -2 M20 -2 L10 -10 M20 -10 L13 -17 M20 6 L29 -2 M20 -2 L30 -10 M20 -10 L27 -17"
          stroke="#c3fae8"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>
    ),
    move: "rise",
  },
  {
    id: "stairs",
    body: (
      <>
        <rect x="50" y="-8" width="45" height="20" rx="2" />
        <rect x="72" y="-22" width="23" height="20" rx="2" />
      </>
    ),
    marks: <path d="M52 -6 H70 M74 -20 H93" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />,
  },
  {
    id: "umbrella",
    back: (
      <>
        <path d="M50 -21 V-26" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M10 -2 C10 -28 90 -28 90 -2 Q83 -8 76 -2 Q70 -8 63 -2 Q57 -8 50 -2 Q43 -8 37 -2 Q30 -8 24 -2 Q17 -8 10 -2 Z" fill="#e64980" {...L} />
        <path d="M50 -21 Q36 -14 37 -2 M50 -21 Q64 -14 63 -2 M50 -21 V-2" fill="none" stroke={INK} strokeWidth="1.8" />
      </>
    ),
    move: "rise",
    sound: playDrops,
  },
  {
    id: "fish tail",
    body: <path d="M12 36 L-14 20 Q-8 50 -14 80 L12 64 Z" />,
    marks: <path d="M2 40 L-8 32 M2 50 L-10 50 M2 60 L-8 68" stroke={INK} strokeWidth="1.8" opacity="0.3" strokeLinecap="round" />,
  },
  {
    id: "price tag",
    front: (
      <>
        <path d="M8 6 Q10 10 14 12" fill="none" stroke={INK} strokeWidth="1.5" />
        <path d="M10 19 L15 11 H30 V27 H15 Z" fill="#fff4e6" {...L} strokeWidth={2.5} />
        <circle cx="16" cy="19" r="2" fill={INK} />
        <path d="M21 16 H27 M21 22 H25" stroke={INK} strokeWidth="1.5" opacity="0.4" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: "beanie",
    parts: ["pompom"],
    front: (
      <>
        <circle cx="50" cy="-18" r="7" fill="#fff" {...L} strokeWidth={2.5} />
        <path d="M26 10 Q26 -14 50 -14 Q74 -14 74 10 Z" fill="#20c997" {...L} />
        <rect x="24" y="2" width="52" height="10" rx="4" fill="#12b886" {...L} strokeWidth={2.5} />
        <path d="M32 3 V11 M40 3 V11 M48 3 V11 M56 3 V11 M64 3 V11" stroke={INK} strokeWidth="1.5" opacity="0.3" />
      </>
    ),
    move: "drop",
  },
  // 81–90
  {
    id: "peacock fan",
    back: (
      <>
        {Array.from({ length: 7 }, (_, i) => {
          const turn = -60 + i * 20;
          return (
            <g key={i} transform={`rotate(${turn} 50 44)`}>
              <ellipse cx="50" cy="-6" rx="7.5" ry="15" fill="#12b886" stroke={INK} strokeWidth="2.2" />
              <circle cx="50" cy="-11" r="4.5" fill="#1971c2" />
              <circle cx="50" cy="-11" r="2" fill="#ffd43b" />
            </g>
          );
        })}
      </>
    ),
    move: "rise",
    sound: playSquawk,
  },
  {
    id: "straw",
    back: (
      <>
        <path d="M72 10 V-8 Q72 -14 78 -16 L90 -21" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M72 10 V-8 Q72 -14 78 -16 L90 -21" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M72 10 V-8 Q72 -14 78 -16 L90 -21" fill="none" stroke="#fa5252" strokeWidth="6" strokeDasharray="4 5" strokeLinejoin="round" />
      </>
    ),
    move: "rise",
    sound: playGlug,
  },
  {
    id: "soap bubbles",
    front: (
      <g fill="#e7f5ff" fillOpacity="0.55" stroke="#74c0fc" strokeWidth="2">
        <circle cx="18" cy="-11" r="9" />
        <circle cx="40" cy="-19" r="5" />
        <circle cx="62" cy="-21" r="4" />
        <circle cx="78" cy="-9" r="11" />
        <path d="M13 -15 Q15 -18 18 -18 M72 -14 Q74 -18 78 -18" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <path d="M84 -2 Q87 -5 88 -9" fill="none" stroke="#f783ac" strokeWidth="1.5" opacity="0.7" />
      </g>
    ),
    sound: playBlow,
  },
  {
    id: "graduation cap",
    parts: ["tassel"],
    front: (
      <>
        <path d="M30 -6 V8 Q50 14 70 8 V-6 Q50 2 30 -6 Z" fill="#495057" {...L} />
        <path d="M50 -24 L86 -12 L50 0 L14 -12 Z" fill="#343a40" {...L} />
        <path d="M50 -12 Q72 -10 79 -3 V9" fill="none" stroke={GOLD} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="76" y="8" width="6" height="8" rx="2" fill={GOLD} stroke={INK} strokeWidth="1.5" />
        <circle cx="50" cy="-12" r="2.5" fill={GOLD} />
      </>
    ),
    move: "drop",
  },
  {
    id: "periscope",
    back: (
      <>
        <rect x="24" y="-14" width="12" height="28" fill="#868e96" {...L} />
        <rect x="22" y="-24" width="32" height="12" rx="3" fill="#868e96" {...L} />
        <rect x="48" y="-22" width="7" height="8" rx="1.5" fill="#74c0fc" stroke={INK} strokeWidth="2" />
        <path d="M27 -10 V10" stroke="#fff" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
      </>
    ),
    move: "rise",
  },
  {
    id: "magnet",
    front: (
      <>
        <path d="M74 2 V14 Q74 26 84 26 Q94 26 94 14 V2 H88 V14 Q88 20 84 20 Q80 20 80 14 V2 Z" fill="#e03131" {...L} strokeWidth={2.5} />
        <rect x="74" y="2" width="6" height="6" fill="#ced4da" stroke={INK} strokeWidth="2" />
        <rect x="88" y="2" width="6" height="6" fill="#ced4da" stroke={INK} strokeWidth="2" />
      </>
    ),
  },
  {
    id: "apple stalk",
    parts: ["leaf"],
    front: (
      <>
        <path d="M50 8 Q50 -6 56 -14" fill="none" stroke="#5c3d22" strokeWidth="4" strokeLinecap="round" />
        <path d="M54 -6 Q66 -16 77 -8 Q66 0 54 -6 Z" fill="#51cf66" {...L} strokeWidth={2.5} />
        <path d="M57 -6 Q66 -8 73 -8" fill="none" stroke="#2f9e44" strokeWidth="1.5" />
      </>
    ),
    move: "drop",
  },
  {
    id: "bunting",
    front: (
      <>
        <path d="M4 6 Q50 30 96 6" fill="none" stroke={INK} strokeWidth="1.8" />
        {[0.12, 0.31, 0.5, 0.69, 0.88].map((t, i) => {
          const x = 4 + 92 * t;
          const y = 6 + 24 * t * (1 - t);
          return (
            <path
              key={t}
              d={`M${x - 7} ${y} L${x + 7} ${y} L${x} ${y + 13} Z`}
              fill={["#ff6b6b", "#ffd43b", "#4dabf7", "#69db7c", "#b197fc"][i]}
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          );
        })}
      </>
    ),
    move: "slide",
  },
  {
    id: "dog ears",
    body: pair(<path d="M12 16 Q14 -8 30 -6 Q38 -2 32 10 Q20 30 2 42 Q-10 44 -8 30 Q-6 18 12 16 Z" />),
    marks: pair(<path d="M26 2 Q16 22 2 34" fill="none" stroke={INK} strokeWidth="2" opacity="0.25" strokeLinecap="round" />),
    sound: playBark,
  },
  {
    id: "clothes peg",
    front: (
      <g transform="rotate(-8 30 0)">
        <rect x="24" y="-18" width="12" height="34" rx="3" fill={WOOD} {...L} strokeWidth={2.5} />
        <path d="M30 -18 V16" stroke={INK} strokeWidth="1.5" />
        <circle cx="30" cy="-3" r="4.5" fill="none" stroke="#868e96" strokeWidth="3" />
      </g>
    ),
  },
  // 91–100
  {
    id: "whale spout",
    back: (
      <>
        <path d="M46 10 Q44 -6 48 -12 Q36 -14 32 -24 Q42 -22 50 -16 Q58 -22 68 -24 Q64 -14 52 -12 Q56 -6 54 10 Z" fill="#74c0fc" {...L} />
        <circle cx="28" cy="-14" r="3" fill="#74c0fc" stroke={INK} strokeWidth="2" />
        <circle cx="72" cy="-14" r="3" fill="#74c0fc" stroke={INK} strokeWidth="2" />
      </>
    ),
    move: "rise",
    sound: playWhale,
  },
  {
    id: "teapot spout",
    parts: ["lid"],
    body: (
      <>
        <path d="M8 66 Q-2 62 -5 44 L-14 30 Q-12 25 -7 28 L2 40 Q8 46 8 50 Z" />
        <ellipse cx="50" cy="8" rx="24" ry="9" />
        <circle cx="50" cy="-2" r="6" />
      </>
    ),
    marks: <path d="M27 13 Q50 21 73 13" fill="none" stroke={INK} strokeWidth="2" opacity="0.3" strokeLinecap="round" />,
    sound: playKettle,
  },
  {
    id: "kite",
    back: (
      <>
        <path d="M30 6 Q22 8 26 14 Q30 20 22 24" fill="none" stroke="#e64980" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M30 -26 L48 -10 L30 6 L12 -10 Z" fill="#fab005" {...L} />
        <path d="M30 -26 L48 -10 L30 -10 Z M30 -10 L12 -10 L30 6 Z" fill="#f76707" />
        <path d="M30 -26 L48 -10 L30 6 L12 -10 Z" fill="none" {...L} />
        <path d="M30 -26 V6 M12 -10 H48" stroke={INK} strokeWidth="2" />
      </>
    ),
    move: "rise",
  },
  {
    id: "bottle neck",
    parts: ["cork"],
    body: <path d="M34 12 Q34 0 42 -4 V-12 H58 V-4 Q66 0 66 12 Z" />,
    marks: (
      <>
        <rect x="43" y="-22" width="14" height="12" rx="2" fill="#c08552" stroke={INK} strokeWidth="2.5" />
        <path d="M47 -18 H49 M52 -14 H54" stroke={INK} strokeWidth="1.5" opacity="0.4" strokeLinecap="round" />
      </>
    ),
    sound: playPop,
  },
  {
    id: "drawing pin",
    front: (
      <>
        <ellipse cx="18" cy="20" rx="9" ry="4" fill={INK} opacity="0.18" />
        <circle cx="17" cy="16" r="9" fill="#f03e3e" {...L} />
        <circle cx="17" cy="16" r="4.5" fill="#ff8787" />
        <Shine d="M12 12 Q13 10 16 9" w={2} />
      </>
    ),
  },
  {
    id: "acorn cap",
    front: (
      <>
        <path d="M50 -8 Q50 -18 57 -20" fill="none" stroke="#5c3d22" strokeWidth="4" strokeLinecap="round" />
        <path d="M3 16 C3 -18 97 -18 97 16 Q50 6 3 16 Z" fill={BROWN} {...L} />
        {[
          [20, 4],
          [36, -2],
          [50, -4],
          [64, -2],
          [80, 4],
          [28, 9],
          [44, 6],
          [58, 6],
          [72, 9],
        ].map(([x, y]) => (
          <path key={`${x} ${y}`} d={`M${x - 4} ${y} Q${x} ${y + 4} ${x + 4} ${y}`} fill="none" stroke={INK} strokeWidth="1.5" opacity="0.4" />
        ))}
      </>
    ),
    move: "drop",
  },
  {
    id: "arrow tip",
    body: <path d="M14 14 L50 -22 L86 14 Z" />,
    marks: <path d="M24 2 L46 -18" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />,
  },
  {
    id: "nest",
    parts: ["chick"],
    front: (
      <>
        <circle cx="50" cy="-8" r="10" fill="#ffd43b" {...L} strokeWidth={2.5} />
        <path d="M47 -18 Q48 -23 52 -22" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M59 -9 L66 -6 L59 -3 Z" fill="#ff922b" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="53" cy="-11" r="1.8" fill={INK} />
        <ellipse cx="50" cy="5" rx="26" ry="9" fill={BROWN} {...L} strokeWidth={2.5} />
        <path d="M28 3 Q40 9 52 3 M48 7 Q62 11 72 4 M32 9 L44 5" fill="none" stroke="#5c3d22" strokeWidth="2" />
      </>
    ),
    move: "drop",
    sound: playTweet,
  },
  {
    id: "flowers",
    back: (
      <>
        {(
          [
            [24, -6, "#ff6b6b"],
            [50, -14, "#ffd43b"],
            [76, -6, "#748ffc"],
          ] as const
        ).map(([x, y, color]) => (
          <g key={x}>
            <path d={`M${x} 12 V${y}`} stroke="#2f9e44" strokeWidth="4" />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle
                key={a}
                cx={x + 6 * Math.cos((a * Math.PI) / 180)}
                cy={y + 6 * Math.sin((a * Math.PI) / 180)}
                r="5"
                fill={color}
                stroke={INK}
                strokeWidth="1.5"
              />
            ))}
            <circle cx={x} cy={y} r="3.5" fill="#fff3bf" stroke={INK} strokeWidth="1.2" />
          </g>
        ))}
      </>
    ),
    move: "rise",
    sound: playPlop,
  },
  {
    id: "snail",
    parts: ["shell"],
    front: (
      <>
        <path d="M24 -6 L20 -17 M28 -6 L30 -17" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <circle cx="20" cy="-18" r="2.6" fill={INK} />
        <circle cx="30" cy="-18" r="2.6" fill={INK} />
        <path d="M17 7 Q15 -6 25 -8 Q30 -8 32 -4 L74 -2 Q80 0 78 7 Z" fill="#ffe066" {...L} strokeWidth={2.5} />
        <circle cx="54" cy="-13" r="13" fill="#e8590c" {...L} />
        <path d="M54 -13 Q58 -17 60 -13 Q61 -6 54 -6 Q46 -6 46 -14 Q46 -24 57 -24" fill="none" stroke="#ffc078" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },
];

/** What number `n`'s block wears: its own, one of a hundred. */
export const dressOf = (n: number): Dress => DRESSES[(Math.min(Math.max(n, 1), TOTAL) - 1) % DRESSES.length];
