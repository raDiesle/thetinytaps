// What stands at the snow run's five places (`PLACES`) beside its spots: a big fir whose branches bend and throw a thing
// on while its owl wakes up, a frozen lake with animals in its ice holes, a snow globe that whirls a thing round its
// little house, a penguin family to hop along from head to head, and a crystal cave with a whale that spouts a thing out.
// Each way is built step by step in world coordinates (`Builder`), and its drawing takes the same numbers.

import { memo, type PointerEvent, type ReactNode, useId } from "react";
import { playBlub, playBoing, playCountNote, playPlink, playPlop, playPop, playRustle, playSplash, playSwirl, playTwinkle, playWhoosh } from "@/lib/sfx";
import { decay, wobble, wobbleSeconds } from "./level";
import { BALL_R, type Pt } from "./path";
import { Drops, HOP_SPEED, ICE, ICE_LIGHT, OFF_SPEED, ORANGE, RED, SHADE, SNOW, SnowPuff, upAndBack, WATER, WOOD, YELLOW } from "./snowSpots";
import { PLACES, type Place } from "./track";
import { anyStirring, Piece, stirring } from "./trackPieces";
import { Builder, sample, TAU, UNDER } from "./trackStretches";
import { INK, type StretchArtProps, type WorldStation } from "./trackTheme";

/** A finger on one of a station's things. */
type Tap = (e: PointerEvent) => void;

/** Something to tap: its drawing and a clear field round it that takes the finger. */
function Tappable({ onTap, x, y, w, h, children }: { onTap: Tap; x: number; y: number; w: number; h: number; children?: ReactNode }) {
  return (
    <g data-tap onPointerDown={onTap}>
      <rect x={x} y={y} width={w} height={h} fill="transparent" />
      {children}
    </g>
  );
}

const pathOf = (pts: Pt[], down: number) => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${(p.y + down).toFixed(1)}`).join(" ");

/* ---------- Swing: the big fir ---------- */

/** The fir: its trunk, its foot, and the two long branches things land on – where they sit on the trunk, where a thing's middle lands, how far they bend. */
const FIR = {
  x: 196,
  foot: 842,
  branches: [
    { root: { x: 196, y: 676 }, land: { x: 462, y: 676 }, bend: 20 },
    { root: { x: 196, y: 752 }, land: { x: 384, y: 758 }, bend: 16 },
  ],
};
/** A branch swings after a throw: how fast and how quickly it calms down. */
const BRANCH_SWING = [7.5, 1.9] as const;
/** The tiers of the fir, from the lowest to the top: the tip of each, half its width and where it ends. */
const TIERS = [
  { top: 600, half: 154, foot: 806 },
  { top: 500, half: 124, foot: 690 },
  { top: 430, half: 92, foot: 578 },
  { top: 376, half: 60, foot: 478 },
];

function swingWay() {
  const { from, to } = PLACES.swing;
  const b = new Builder(from, 0);
  const [first, second] = FIR.branches;
  b.row({ x: 604, y: 673 });
  b.curve({ x: 530, y: 610 }, first.land, { speed: HOP_SPEED });
  b.line({ x: first.land.x - 2, y: first.land.y + first.bend }, { event: b.cue(), speed: 120 });
  b.curve({ x: 420, y: 590 }, second.land, { speed: HOP_SPEED });
  b.line({ x: second.land.x + 2, y: second.land.y + second.bend }, { event: b.cue(), speed: 120 });
  b.curve({ x: 455, y: 690 }, to, { speed: OFF_SPEED });
  return b.done();
}

/** One tier of the fir: green needles in scallops with a cap of snow. */
const Tier = ({ top, half, foot }: (typeof TIERS)[number]) => {
  const { x } = FIR;
  const w = half / 3;
  const scallops = Array.from({ length: 6 }, () => `q ${-w / 2} 20 ${-w} 0`).join(" ");
  const h = foot - top;
  return (
    <g strokeLinejoin="round">
      <path
        d={`M${x} ${top} Q${x + half * 0.42} ${top + h * 0.62} ${x + half} ${foot} ${scallops} Q${x - half * 0.42} ${top + h * 0.62} ${x} ${top} Z`}
        fill="#2f9e6e"
        stroke={INK}
        strokeWidth="4"
      />
      <path
        d={`M${x} ${top} Q${x + half * 0.42} ${top + h * 0.62} ${x + half - 3} ${foot - 3} Q${x + half * 0.72} ${foot - 4} ${x + half * 0.62} ${foot - h * 0.22} Q${x + half * 0.42} ${foot - 6} ${x + half * 0.26} ${foot - h * 0.3} Q${x + half * 0.04} ${foot - h * 0.1} ${x - half * 0.16} ${foot - h * 0.3} Q${x - half * 0.36} ${foot - 8} ${x - half * 0.6} ${foot - h * 0.22} Q${x - half * 0.72} ${foot - 4} ${x - half + 3} ${foot - 3} Q${x - half * 0.42} ${top + h * 0.62} ${x} ${top} Z`}
        fill={SNOW}
        stroke={INK}
        strokeWidth="3"
      />
      <path
        d={`M${x + half * 0.14} ${top + h * 0.36} Q${x + half * 0.36} ${top + h * 0.66} ${x + half * 0.7} ${foot - h * 0.16}`}
        fill="none"
        stroke={SHADE}
        strokeWidth="7"
        strokeLinecap="round"
      />
    </g>
  );
};

/** The fir standing in its snow. */
const Fir = memo(function Fir() {
  const { x, foot } = FIR;
  return (
    <g>
      <path d={`M${x - 20} 790 H${x + 20} L${x + 26} ${foot} H${x - 26} Z`} fill={WOOD} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      {TIERS.map((tier) => (
        <Tier key={tier.top} {...tier} />
      ))}
    </g>
  );
});

/** A long branch of the fir with a cushion of snow at its end, straight out from its root. */
const Branch = memo(function Branch({ root, land }: { root: Pt; land: Pt }) {
  const top = land.y + BALL_R;
  const tip = land.x + 46;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path
        d={`M${root.x} ${root.y + 8} Q${(root.x + land.x) / 2} ${top - 6} ${tip} ${top + 8} Q${tip + 4} ${top + 18} ${tip - 14} ${top + 20} q-10 16 -24 3 q-12 16 -26 1 q-12 14 -26 -2 q-14 12 -26 -4 L${root.x} ${root.y + 44} Z`}
        fill="#2f9e6e"
        stroke={INK}
        strokeWidth="4"
      />
      <path
        d={`M${land.x - 44} ${top + 9} Q${land.x - 46} ${top - 3} ${land.x - 26} ${top - 1} Q${land.x} ${top - 3} ${land.x + 26} ${top} Q${tip + 4} ${top} ${tip} ${top + 11} Q${land.x + 24} ${top + 18} ${land.x + 8} ${top + 11} Q${land.x - 14} ${top + 20} ${land.x - 44} ${top + 9} Z`}
        fill={SNOW}
        stroke={INK}
        strokeWidth="3"
      />
    </g>
  );
});

/** The fir's white owl, asleep. */
const OWL = { x: FIR.x - 2, y: 566, r: 37 };
const Owl = memo(function Owl() {
  const { x, y, r } = OWL;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x - 46} ${y + 54} Q${x} ${y + 48} ${x + 46} ${y + 54}`} fill="none" stroke={INK} strokeWidth="13" />
      <path d={`M${x - 46} ${y + 54} Q${x} ${y + 48} ${x + 46} ${y + 54}`} fill="none" stroke={WOOD} strokeWidth="6" />
      <path
        d={`M${x - r} ${y - 12} Q${x - r} ${y - 48} ${x} ${y - 48} Q${x + r} ${y - 48} ${x + r} ${y - 12} Q${x + r + 6} ${y + 40} ${x} ${y + 46} Q${x - r - 6} ${y + 40} ${x - r} ${y - 12} Z`}
        fill="#f7f3ea"
        stroke={INK}
        strokeWidth="4"
      />
      <path
        d={`M${x - r + 2} ${y + 4} Q${x - r + 18} ${y + 22} ${x - 14} ${y + 41} M${x + r - 2} ${y + 4} Q${x + r - 18} ${y + 22} ${x + 14} ${y + 41}`}
        fill="none"
        stroke={INK}
        strokeWidth="3"
      />
      <path d={`M${x - 7} ${y + 16} l4 5 l4 -5 M${x - 2} ${y + 28} l4 5 l4 -5`} fill="none" stroke="#c9b79c" strokeWidth="3" />
      {[-1, 1].map((side) => (
        <g key={side}>
          <circle cx={x + side * 16} cy={y - 10} r="16" fill="#e9dcc3" stroke={INK} strokeWidth="3" />
          <path d={`M${x + side * 16 - 9} ${y - 10} q9 8 18 0`} fill="none" stroke={INK} strokeWidth="3.5" />
        </g>
      ))}
      <path d={`M${x - 6} ${y - 3} H${x + 6} L${x} ${y + 9} Z`} fill={ORANGE} stroke={INK} strokeWidth="2.5" />
      <path d={`M${x - 16} ${y + 46} v5 M${x - 9} ${y + 46} v6 M${x + 9} ${y + 46} v6 M${x + 16} ${y + 46} v5`} stroke={ORANGE} strokeWidth="5" />
    </g>
  );
});

function FirArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const rest = !anyStirring(ages, 3);
  const shake = ages.reduce((sum, age) => sum + wobble(age, 1.3, 9, 2.4), 0);
  const turn = { deg: shake, x: FIR.x, y: FIR.foot };
  const awake = Math.max(...ages.map((age) => upAndBack(age, 0.12, 1.8, 2.3)));
  return (
    <g>
      <path d={`M44 846 Q90 826 ${FIR.x} 830 T352 846 Z`} fill={SNOW} stroke={SHADE} strokeWidth="4" />
      {/* The long branches reach out from behind the fir */}
      {FIR.branches.map(({ root, land, bend }, i) => (
        <Piece
          key={land.x}
          layer="back"
          rest={rest}
          box={{ x: root.x - 10, y: root.y - 30, w: land.x - root.x + 80, h: 100 }}
          turn={{ deg: wobble(ages[i], (bend / (land.x - root.x)) * 90, ...BRANCH_SWING) + shake / 2, ...root }}
        >
          <Tappable onTap={(e) => onTap(i, e)} x={land.x - 110} y={land.y - 14} w={170} h={80}>
            <Branch root={root} land={land} />
          </Tappable>
        </Piece>
      ))}
      <Piece layer="back" rest={rest} box={{ x: 34, y: 366, w: 330, h: 484 }} turn={turn}>
        <Tappable onTap={(e) => onTap(0, e)} x={FIR.x - 90} y={400} w={180} h={420}>
          <Fir />
        </Tappable>
      </Piece>
      <Piece layer="back" rest={rest} box={{ x: OWL.x - 56, y: OWL.y - 54, w: 112, h: 120 }} turn={turn}>
        <Tappable onTap={(e) => onTap(1, e)} x={OWL.x - 44} y={OWL.y - 48} w={88} h={100}>
          <Owl />
        </Tappable>
      </Piece>
      {/* Its eyes fly open */}
      <Piece layer="back" rest={rest} box={{ x: OWL.x - 40, y: OWL.y - 34, w: 80, h: 48 }} turn={turn} fade={awake}>
        {[-1, 1].map((side) => (
          <g key={side} pointerEvents="none">
            <circle cx={OWL.x + side * 16} cy={OWL.y - 10} r="16" fill={YELLOW} stroke={INK} strokeWidth="3" />
            <circle cx={OWL.x + side * 15} cy={OWL.y - 10} r="9" fill={INK} />
            <circle cx={OWL.x + side * 15 - 3} cy={OWL.y - 14} r="3.2" fill="#fff" />
          </g>
        ))}
        <path d={`M${OWL.x - 6} ${OWL.y - 3} H${OWL.x + 6} L${OWL.x} ${OWL.y + 9} Z`} fill={ORANGE} stroke={INK} strokeWidth="2.5" pointerEvents="none" />
      </Piece>
      {/* Snow falls off the branch that was hit, and off the fir */}
      {FIR.branches.map(({ land }, i) => (
        <Piece key={land.x} layer="back" rest={rest} box={{ x: land.x - 90, y: land.y - 50, w: 180, h: 100 }}>
          <SnowPuff x={land.x} y={land.y + 34} age={ages[i]} />
        </Piece>
      ))}
      <Piece layer="back" rest={rest} box={{ x: 30, y: 560, w: 340, h: 290 }}>
        {SLIPS.map(({ x, y, r, late, by }) => {
          const k = (ages[by] - late) / SLIP_S;
          if (k <= 0 || k >= 1) return null;
          return <circle key={x} cx={x} cy={y + 190 * k * k} r={r} fill={SNOW} stroke="#9cc4e2" strokeWidth="2.5" opacity={1 - k ** 4} pointerEvents="none" />;
        })}
      </Piece>
    </g>
  );
}

/** Lumps of snow that slip off the fir's tiers: from where, how big, how long after the hit and whose. */
const SLIPS = [
  { x: 92, y: 576, r: 11, late: 0.08, by: 0 },
  { x: 298, y: 580, r: 9, late: 0.16, by: 0 },
  { x: 66, y: 660, r: 12, late: 0.05, by: 1 },
  { x: 120, y: 640, r: 8, late: 0.2, by: 1 },
  { x: 312, y: 652, r: 12, late: 0.12, by: 1 },
];
/** How long such a lump falls. */
const SLIP_S = 0.8;

/* ---------- Left: the frozen lake ---------- */

/** The lake's ice seen at a slant, and how fast a thing glides on it. */
const LAKE = { left: 330, right: 1210, top: 902, bottom: 1056, speed: 690 };
/** The ice holes with the animals under them, from the right, as a thing on the far side comes past them. */
const HOLES = [
  { x: 1020, animal: "beluga" },
  { x: 800, animal: "walrus" },
  { x: 580, animal: "fish" },
] as const;
const HOLE = { y: 972, rx: 54, ry: 17 };
/** The far curve, the turn at the left end and the pirouette after it. */
const SKATE = { far: 902, near: 1016, turn: 452, spin: { x: 500, rx: 40, ry: 17 } };

/** The skating curves: along the far side, weaving softly, round the left end, a pirouette, and back along the near side. */
const FAR: Pt[] = sample(36, (k) => ({ x: 1150 - k * (1150 - SKATE.turn), y: SKATE.far + 5 - 7 * Math.sin(k * 3 * Math.PI) * Math.sin(k * Math.PI) }));
const ROUND_END: Pt[] = sample(16, (k) => ({
  x: SKATE.turn - 78 * Math.sin(k * Math.PI),
  y: (FAR[FAR.length - 1].y + SKATE.near) / 2 - ((SKATE.near - FAR[FAR.length - 1].y) / 2) * Math.cos(k * Math.PI),
}));
const PIROUETTE: Pt[] = sample(24, (k) => ({ x: SKATE.spin.x + SKATE.spin.rx * Math.sin(k * TAU), y: SKATE.near - SKATE.spin.ry * (1 - Math.cos(k * TAU)) }));
const NEAR: Pt[] = sample(32, (k) => ({
  x: SKATE.spin.x + k * (1150 - SKATE.spin.x),
  y: SKATE.near + 9 * k - 8 * Math.sin(k * 3 * Math.PI) * Math.sin(k * Math.PI),
}));

function leftWay() {
  const { from, to } = PLACES.left;
  const b = new Builder(from, 0);
  b.line(FAR[0], { speed: LAKE.speed });
  // The far side in pieces, each beginning at the hole that answers.
  let done = 0;
  for (const { x } of HOLES) {
    const i = FAR.findIndex((p) => p.x <= x + 8);
    b.go(FAR.slice(done, i + 1), { speed: LAKE.speed, event: done ? b.cue() : undefined });
    done = i;
  }
  b.go(FAR.slice(done), { speed: LAKE.speed, event: b.cue() });
  b.go(ROUND_END, { speed: LAKE.speed });
  b.line(PIROUETTE[0], { speed: LAKE.speed });
  b.go(PIROUETTE, { speed: LAKE.speed * 0.7, event: b.cue() });
  b.go(NEAR, { speed: LAKE.speed });
  b.line(to, { speed: LAKE.speed });
  return b.done();
}

/** The ice of the lake with its snowy bank, the curves skated into it, and the holes. */
const Lake = memo(function Lake() {
  const { left, right, top, bottom } = LAKE;
  const r = (bottom - top) / 2;
  const ice = `M${left + r} ${top} H${right - 40} Q${right} ${top} ${right} ${top + 46} V${bottom - 40} Q${right} ${bottom} ${right - 46} ${bottom} H${left + r} A${r} ${r} 0 0 1 ${left + r} ${top} Z`;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* The snow round it, a little thicker in front */}
      <path d={ice} transform="translate(0 6)" fill={INK} stroke={INK} strokeWidth="24" />
      <path d={ice} transform="translate(0 6)" fill={SHADE} stroke={SHADE} strokeWidth="17" />
      <path d={ice} fill={SNOW} stroke={SNOW} strokeWidth="15" />
      <path d={ice} fill="#b4def7" stroke={INK} strokeWidth="3.5" />
      {/* Shine on the ice */}
      <path
        d={`M${left + 60} ${bottom - 30} l46 -60 M${left + 100} ${bottom - 24} l26 -34 M690 ${bottom - 34} l36 -46 M1120 ${bottom - 50} l36 -46`}
        stroke="#fff"
        strokeWidth="9"
        opacity="0.75"
      />
      <g fill="none" stroke="#f4fbff" strokeWidth="4.5">
        <path d={pathOf([...FAR, ...ROUND_END, ...PIROUETTE, ...NEAR], BALL_R)} />
      </g>
      {HOLES.map(({ x }) => (
        <g key={x}>
          <path
            d={`M${x - HOLE.rx - 8} ${HOLE.y + 2} Q${x - 50} ${HOLE.y - 22} ${x - 12} ${HOLE.y - 23} Q${x + 40} ${HOLE.y - 28} ${x + HOLE.rx + 9} ${HOLE.y - 2} Q${x + 46} ${HOLE.y + 24} ${x} ${HOLE.y + 24} Q${x - 48} ${HOLE.y + 24} ${x - HOLE.rx - 8} ${HOLE.y + 2} Z`}
            fill={SNOW}
            stroke={INK}
            strokeWidth="3"
          />
          <ellipse cx={x} cy={HOLE.y} rx={HOLE.rx} ry={HOLE.ry} fill="#1f5f9e" stroke={INK} strokeWidth="3" />
          <path d={`M${x - 26} ${HOLE.y + 3} q 9 -6 18 0 M${x + 8} ${HOLE.y - 4} q 8 -5 16 0`} fill="none" stroke="#7cc4f0" strokeWidth="3" />
        </g>
      ))}
    </g>
  );
});

/** The animals of the ice holes, their middle at 0 and the water at y 0. */
const Beluga = memo(function Beluga() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-40 40 V-22 Q-40 -64 0 -66 Q40 -64 40 -22 V40 Z" fill="#f4f8fb" stroke={INK} strokeWidth="4" />
      <path d="M22 -56 Q34 -44 34 -20 V20" fill="none" stroke={SHADE} strokeWidth="7" />
      <circle cx="-20" cy="-30" r="5.5" fill={INK} />
      <circle cx="20" cy="-30" r="5.5" fill={INK} />
      <circle cx="-27" cy="-18" r="6" fill="#ff9aa8" opacity="0.7" />
      <circle cx="27" cy="-18" r="6" fill="#ff9aa8" opacity="0.7" />
      <path d="M-16 -18 Q0 -2 16 -18 Z" fill="#c2455a" stroke={INK} strokeWidth="3" />
    </g>
  );
});
const Walrus = memo(function Walrus() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-46 40 V-40 Q-44 -90 0 -92 Q44 -90 46 -40 V40 Z" fill="#b5774f" stroke={INK} strokeWidth="4" />
      <circle cx="-17" cy="-64" r="5.5" fill={INK} />
      <circle cx="17" cy="-64" r="5.5" fill={INK} />
      <path d="M-14 -32 L-18 -2 L-7 -30 Z M14 -32 L18 -2 L7 -30 Z" fill="#fffdf2" stroke={INK} strokeWidth="3" />
      <ellipse cx="-14" cy="-40" rx="18" ry="14" fill="#e8bd94" stroke={INK} strokeWidth="3" />
      <ellipse cx="14" cy="-40" rx="18" ry="14" fill="#e8bd94" stroke={INK} strokeWidth="3" />
      <ellipse cy="-51" rx="9" ry="6" fill={INK} />
      <path d="M-20 -42 h.1 M-12 -37 h.1 M20 -42 h.1 M12 -37 h.1" stroke={INK} strokeWidth="4" />
    </g>
  );
});
/** A fish on its way up, which the leap turns over. */
const Fish = memo(function Fish() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-26 0 L-50 -20 Q-44 0 -50 20 Z" fill="#ffb03a" stroke={INK} strokeWidth="3.5" />
      <path d="M-6 -18 Q6 -34 20 -16 Z" fill="#ffb03a" stroke={INK} strokeWidth="3" />
      <path d="M-32 0 Q-8 -28 24 -18 Q42 -10 42 0 Q42 10 24 18 Q-8 28 -32 0 Z" fill={ORANGE} stroke={INK} strokeWidth="3.5" />
      <path d="M-6 -20 Q4 0 -6 20 M-18 -12 Q-11 0 -18 12" fill="none" stroke="#fff" strokeWidth="5" />
      <circle cx="26" cy="-5" r="6" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <circle cx="27" cy="-5" r="2.8" fill={INK} />
      <path d="M33 7 q-6 3 -10 -1" fill="none" stroke={INK} strokeWidth="2.5" />
    </g>
  );
});

/** How long the fish is in the air, and how far it leaps up and to the side. */
const LEAP = { s: 1.15, high: 92, wide: 78 };
/** How long the other two look out of their holes. */
const LOOK_S = 2.1;

/** What comes out of hole `i`, `age` seconds after a thing came past. It is cut off at the water. */
function HoleAnimal({ i, age }: { i: number; age: number }) {
  const { x, animal } = HOLES[i];
  const rest = !stirring(age, LOOK_S + 0.4);
  const clip = { x: x - 90, y: 840, w: 180, h: HOLE.y + 5 - 840 };
  const splash = (
    <Piece layer="back" rest={rest} box={{ x: x - 90, y: HOLE.y - 60, w: 180, h: 80 }}>
      <Drops x={x} y={HOLE.y + 2} age={age} reach={48} />
      {animal === "fish" && age > LEAP.s - 0.1 && <Drops x={x + LEAP.wide / 2} y={HOLE.y + 2} age={age - LEAP.s + 0.1} reach={28} />}
    </Piece>
  );
  if (animal === "fish") {
    const k = Math.min(1, age / LEAP.s);
    const at = { x: x - LEAP.wide / 2 + LEAP.wide * k, y: HOLE.y + 40 - (LEAP.high + 40) * 4 * k * (1 - k) };
    return (
      <>
        {k < 1 && (
          <Piece layer="back" rest={rest} clip={clip} box={{ x: -56, y: -56, w: 112, h: 112 }} turn={{ deg: -68 + 136 * k, x: 0, y: 0, dx: at.x, dy: at.y }}>
            <g pointerEvents="none">
              <Fish />
            </g>
          </Piece>
        )}
        {splash}
      </>
    );
  }
  const up = upAndBack(age, 0.22, LOOK_S - 0.4, LOOK_S);
  const bob = up * wobble(age, 7, 6, 1.6);
  return (
    <>
      {up > 0 && (
        <Piece
          layer="back"
          rest={rest}
          clip={clip}
          box={{ x: -56, y: -100, w: 112, h: 144 }}
          turn={{ deg: wobble(age, 7, 7, 1.3), x: 0, y: 0, dx: x, dy: HOLE.y + 104 * (1 - up) + bob }}
        >
          <g pointerEvents="none">{animal === "walrus" ? <Walrus /> : <Beluga />}</g>
        </Piece>
      )}
      {splash}
    </>
  );
}

function LakeArt({ layer, ages, onTap }: StretchArtProps) {
  const spin = ages[HOLES.length];
  if (layer === "front") {
    // Ice dust thrown up by the pirouette.
    return (
      <Piece layer="front" rest={!stirring(spin, 1.2)} box={{ x: SKATE.spin.x - 130, y: 940, w: 260, h: 110 }}>
        <SnowPuff x={SKATE.spin.x} y={SKATE.near + 20} age={spin - 0.06} size={0.9} />
        <SnowPuff x={SKATE.spin.x + 10} y={SKATE.near + 22} age={spin - 0.34} size={0.7} />
      </Piece>
    );
  }
  return (
    <g>
      <Tappable onTap={(e) => onTap(HOLES.length, e)} x={LAKE.left} y={930} w={160} h={120} />
      <Lake />
      {HOLES.map(({ x }, i) => (
        <Tappable key={x} onTap={(e) => onTap(i, e)} x={x - 80} y={HOLE.y - 50} w={160} h={100} />
      ))}
      {HOLES.map(({ x }, i) => (
        <HoleAnimal key={x} i={i} age={ages[i]} />
      ))}
    </g>
  );
}

/* ---------- Round: the snow globe ---------- */

/** The snow globe: its middle, its glass, the ground inside, and the whirl a thing goes round in it. */
const GLOBE = { x: 430, y: 1230, r: 137, floor: 1312, rounds: 2.5, rx: 88, ry: 27, lift: 108, speed: 660 };
/** Where a thing rolls in on the right and out on the left. */
const GLOBE_DOOR = { in: { x: GLOBE.x + GLOBE.rx, y: 1312 }, out: { x: GLOBE.x - GLOBE.rx, y: 1318 } };

/** The whirl: round and round, up and down again. */
const WHIRL: Pt[] = sample(96, (k) => {
  const a = k * GLOBE.rounds * TAU;
  const up = Math.sin(k * Math.PI);
  return {
    x: GLOBE.x + (GLOBE.rx + 8 * up) * Math.cos(a),
    y: GLOBE_DOOR.in.y + (GLOBE_DOOR.out.y - GLOBE_DOOR.in.y) * k - GLOBE.lift * up ** 0.8 + GLOBE.ry * up * Math.sin(a),
  };
});

function roundWay() {
  const { to } = PLACES.round;
  const b = new Builder(PLACES.round.from, 0);
  b.row({ x: 590, y: 1311 });
  b.line(GLOBE_DOOR.in);
  const half = Math.round(WHIRL.length * 0.45);
  b.go(WHIRL.slice(0, half + 1), { event: b.cue(), speed: GLOBE.speed });
  b.go(WHIRL.slice(half), { event: b.cue(), speed: GLOBE.speed });
  b.line({ x: 272, y: 1321 }, { event: b.cue(), speed: GLOBE.speed });
  b.row(to);
  return b.done();
}

/** The night in the globe, its snow, a fir and the little house. */
const GlobeWorld = memo(function GlobeWorld() {
  const id = useId();
  const { x, y, r, floor } = GLOBE;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={`${id}glass`}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
      </defs>
      {/* The foot it stands on */}
      <path
        d={`M${x - 92} 1340 H${x + 92} L${x + 112} 1388 Q${x + 114} 1398 ${x + 102} 1398 H${x - 102} Q${x - 114} 1398 ${x - 112} 1388 Z`}
        fill={RED}
        stroke={INK}
        strokeWidth="4"
      />
      <path d={`M${x - 100} 1384 H${x + 100}`} stroke={YELLOW} strokeWidth="6" />
      <circle cx={x} cy={y} r={r} fill="#2c5fa8" stroke={INK} strokeWidth="5" />
      <g clipPath={`url(#${id}glass)`}>
        <circle cx={x} cy={y + 30} r={r - 22} fill="#3a74c4" />
        <path
          d={`M${x - 150} ${floor + 18} Q${x - 70} ${floor - 12} ${x} ${floor + 8} T${x + 150} ${floor + 10} V${y + r + 6} H${x - 150} Z`}
          fill={SNOW}
          stroke={INK}
          strokeWidth="3.5"
        />
        {/* A fir, and the house with its snowy roof */}
        <path d={`M${x + 46} ${floor - 78} l20 34 h-10 l18 28 h-12 l16 24 h-64 l16 -24 h-12 l18 -28 h-10 Z`} fill="#2f9e6e" stroke={INK} strokeWidth="3.5" />
        <rect x={x - 56} y={floor - 44} width="66" height="54" fill={ORANGE} stroke={INK} strokeWidth="3.5" />
        <path
          d={`M${x - 70} ${floor - 40} L${x - 23} ${floor - 84} L${x + 24} ${floor - 40} Q${x + 10} ${floor - 30} ${x - 4} ${floor - 40} Q${x - 23} ${floor - 28} ${x - 42} ${floor - 40} Q${x - 56} ${floor - 30} ${x - 70} ${floor - 40} Z`}
          fill={SNOW}
          stroke={INK}
          strokeWidth="3.5"
        />
        <rect x={x - 38} y={floor - 26} width="30" height="26" rx="3" fill="#7a3b22" stroke={INK} strokeWidth="3" />
      </g>
    </g>
  );
});

/** The flakes in the globe, scattered over a disc round 0, 0. */
const FLAKES = Array.from({ length: 26 }, (_, i) => {
  const a = i * 2.4;
  const r = 20 + 92 * Math.sqrt((i + 0.5) / 26);
  return { x: r * Math.cos(a), y: r * Math.sin(a), r: 3.5 + (i % 3) * 1.7 };
});
/** How long the flakes whirl after a thing came in. */
const FLURRY_S = 4;

function GlobeArt({ layer, ages, onTap }: StretchArtProps) {
  const { x, y, r, floor } = GLOBE;
  const [into, high, out] = ages;
  const rest = !anyStirring([into, high, out], FLURRY_S + 0.2);
  if (layer === "front") {
    return (
      <g pointerEvents="none">
        {/* The shine on the glass in front of everything, and the two short tubes things come and go through */}
        <path
          d={`M${x - 108} ${y - 34} Q${x - 96} ${y - 88} ${x - 48} ${y - 110}`}
          fill="none"
          stroke="#fff"
          strokeWidth="13"
          strokeLinecap="round"
          opacity="0.8"
        />
        <circle cx={x - 112} cy={y - 8} r="6.5" fill="#fff" opacity="0.8" />
        {[
          { at: GLOBE_DOOR.in, side: 1 },
          { at: GLOBE_DOOR.out, side: -1 },
        ].map(({ at, side }) => (
          <g key={side} transform={`translate(${at.x + side * 36} ${at.y}) scale(${side} 1)`}>
            <path d={`M-20 -31 H18 V31 H-32 Q-22 2 -20 -31 Z`} fill="#bfe6fb" opacity="0.45" />
            <path d={`M-20 -31 H18 M18 31 H-32`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            <rect x="12" y="-36" width="12" height="72" rx="6" fill={YELLOW} stroke={INK} strokeWidth="3.5" />
          </g>
        ))}
      </g>
    );
  }
  const age = Math.min(into, high);
  const snowing = Math.max(upAndBack(into, 0.25, 2.2, FLURRY_S), upAndBack(high, 0.25, 2.2, FLURRY_S));
  const lit = Math.max(upAndBack(high, 0.1, 1.8, 2.8), 0);
  return (
    <g>
      <Piece
        layer="back"
        rest={rest}
        box={{ x: x - 160, y: y - r - 14, w: 320, h: r + 186 }}
        turn={{ deg: wobble(into, 2.2, 12, 2.6) + wobble(out, -2, 12, 3), x, y: 1398 }}
      >
        <Tappable onTap={(e) => onTap(0, e)} x={x - r} y={y - r} w={2 * r} h={2 * r + 34}>
          <GlobeWorld />
        </Tappable>
      </Piece>
      <Piece layer="back" rest={rest} box={{ x: x - 66, y: floor - 60, w: 86, h: 84 }} fade={lit}>
        <g pointerEvents="none">
          <circle cx={x - 23} cy={floor - 13} r="34" fill={YELLOW} opacity="0.4" />
          <rect x={x - 38} y={floor - 26} width="30" height="26" rx="3" fill="#ffe98a" stroke={INK} strokeWidth="3" />
          <path d={`M${x - 23} ${floor - 26} v26 M${x - 38} ${floor - 13} h30`} stroke="#b5651d" strokeWidth="3" />
        </g>
      </Piece>
      <Piece layer="back" rest={rest} box={{ x: x - 122, y: y - 122, w: 244, h: 244 }} fade={snowing} turn={{ deg: -300 * (1 - decay(age * 0.9)), x, y }}>
        <g transform={`translate(${x} ${y})`} fill="#fff" pointerEvents="none">
          {FLAKES.map((f) => (
            <circle key={f.x} cx={f.x} cy={f.y} r={f.r} />
          ))}
        </g>
      </Piece>
    </g>
  );
}

/* ---------- Hops: the penguin family ---------- */

/** The penguins from tall to small: where each stands, how high its head is, where its feet are, and its scarf. */
const PENGUINS = [
  { x: 236, head: 1502, feet: 1712, half: 60, scarf: RED },
  { x: 424, head: 1528, feet: 1700, half: 52, scarf: YELLOW },
  { x: 606, head: 1553, feet: 1682, half: 44, scarf: "#3ddc97" },
  { x: 776, head: 1578, feet: 1664, half: 36, scarf: "#ff6fb5" },
];
/** How far a head gives under a thing, and how it springs back. */
const HEAD_DIP = 11;
const SQUASH = [0.1, 11, 3] as const;
/** How the wings beat: how far (degrees), how fast, how quickly they stop. */
const WINGS = [105, 12, 2.2] as const;

function hopsWay() {
  const { from, to } = PLACES.hops;
  const b = new Builder(from, 0);
  PENGUINS.forEach(({ x, head }, i) => {
    const land = { x, y: head - BALL_R - 2 };
    if (i) b.curve({ x: (b.at.x + x) / 2, y: land.y - 100 }, land, { speed: HOP_SPEED * 1.2 });
    else b.curve({ x: 175, y: 1404 }, land, { speed: HOP_SPEED * 1.2 });
    b.line({ x: x + 2, y: land.y + HEAD_DIP }, { event: b.cue(), speed: 120 });
  });
  b.curve({ x: 850, y: 1488 }, { x: 904, y: 1588 }, { speed: OFF_SPEED });
  b.row(to);
  return b.done();
}

/** A penguin with its feet at 0, 0: `h` tall and `half` half as wide, its eyes shut with joy while something is on its head. */
const Penguin = memo(function Penguin({ h, half, scarf, happy }: { h: number; half: number; scarf: string; happy: boolean }) {
  const face = -h + half * 0.86;
  const eye = half * 0.36;
  const s = half / 52;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path
        d={`M${-half * 0.75} 1 Q${-half * 0.7} -12 ${-half * 0.35} -12 Q${-half * 0.05} -10 ${-half * 0.06} 1 Z M${half * 0.75} 1 Q${half * 0.7} -12 ${half * 0.35} -12 Q${half * 0.05} -10 ${half * 0.06} 1 Z`}
        fill={ORANGE}
        stroke={INK}
        strokeWidth="3.5"
      />
      <path
        d={`M0 ${-h} Q${half * 0.86} ${-h} ${half * 0.86} ${face + half * 0.2} Q${half * 1.04} ${-h * 0.36} ${half * 0.9} -18 Q${half * 0.7} -5 0 -5 Q${-half * 0.7} -5 ${-half * 0.9} -18 Q${-half * 1.04} ${-h * 0.36} ${-half * 0.86} ${face + half * 0.2} Q${-half * 0.86} ${-h} 0 ${-h} Z`}
        fill="#34457c"
        stroke={INK}
        strokeWidth="4"
      />
      {/* The white face in two round halves, and the belly */}
      <path
        d={`M0 ${face - half * 0.36} Q${half * 0.2} ${face - half * 0.6} ${half * 0.46} ${face - half * 0.42} Q${half * 0.78} ${face - half * 0.1} ${half * 0.56} ${face + half * 0.5} H${-half * 0.56} Q${-half * 0.78} ${face - half * 0.1} ${-half * 0.46} ${face - half * 0.42} Q${-half * 0.2} ${face - half * 0.6} 0 ${face - half * 0.36} Z`}
        fill="#fff"
      />
      <path
        d={`M${-half * 0.56} ${face + half * 0.6} H${half * 0.56} Q${half * 0.78} ${-h * 0.3} ${half * 0.6} -20 Q0 -4 ${-half * 0.6} -20 Q${-half * 0.78} ${-h * 0.3} ${-half * 0.56} ${face + half * 0.6} Z`}
        fill="#fff"
      />
      {happy ? (
        <path
          d={`M${-eye - 7 * s} ${face + 2} q${7 * s} ${-11 * s} ${14 * s} 0 M${eye - 7 * s} ${face + 2} q${7 * s} ${-11 * s} ${14 * s} 0`}
          fill="none"
          stroke={INK}
          strokeWidth="4"
        />
      ) : (
        <g fill={INK}>
          <circle cx={-eye} cy={face - 2} r={6.5 * s} />
          <circle cx={eye} cy={face - 2} r={6.5 * s} />
          <circle cx={-eye - 2 * s} cy={face - 4.5 * s} r={2.2 * s} fill="#fff" />
          <circle cx={eye - 2 * s} cy={face - 4.5 * s} r={2.2 * s} fill="#fff" />
        </g>
      )}
      <circle cx={-half * 0.56} cy={face + half * 0.22} r={5.5 * s} fill="#ff9aa8" opacity="0.75" />
      <circle cx={half * 0.56} cy={face + half * 0.22} r={5.5 * s} fill="#ff9aa8" opacity="0.75" />
      {/* The beak, open while it is happy */}
      {happy && <path d={`M${-8 * s} ${face + half * 0.18} H${8 * s} L0 ${face + half * 0.46} Z`} fill="#c2455a" stroke={INK} strokeWidth="3" />}
      <path
        d={`M${-11 * s} ${face + half * 0.17} Q0 ${face - half * 0.06} ${11 * s} ${face + half * 0.17} Q0 ${face + half * (happy ? 0.24 : 0.46)} ${-11 * s} ${face + half * 0.17} Z`}
        fill={ORANGE}
        stroke={INK}
        strokeWidth="3"
      />
      {/* The scarf */}
      <path
        d={`M${half * 0.2} ${face + half * 0.72} L${half * 0.3} ${face + half * 1.34} H${half * 0.66} L${half * 0.56} ${face + half * 0.7} Z`}
        fill={scarf}
        stroke={INK}
        strokeWidth="3.5"
      />
      <path
        d={`M${-half * 0.86} ${face + half * 0.42} Q0 ${face + half * 0.72} ${half * 0.86} ${face + half * 0.42} L${half * 0.9} ${face + half * 0.72} Q0 ${face + half * 1.04} ${-half * 0.9} ${face + half * 0.72} Z`}
        fill={scarf}
        stroke={INK}
        strokeWidth="3.5"
      />
    </g>
  );
});

/** The long drift the penguins stand on. */
const PenguinHill = memo(function PenguinHill() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path
        d="M96 1764 Q60 1764 74 1738 Q110 1704 236 1704 Q330 1702 424 1692 Q520 1686 606 1674 Q700 1662 776 1656 Q852 1652 874 1668 Q880 1682 840 1682 Q700 1684 620 1712 Q560 1764 470 1766 Z"
        fill={SNOW}
        stroke={INK}
        strokeWidth="4"
      />
      <path d="M130 1742 Q300 1744 440 1730 Q540 1718 600 1696" fill="none" stroke={SHADE} strokeWidth="11" />
    </g>
  );
});

function PenguinsArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const rest = !anyStirring(ages, wobbleSeconds(WINGS[2]));
  return (
    <g>
      <PenguinHill />
      {PENGUINS.map(({ x, head, feet, half, scarf }, i) => {
        const h = feet - head;
        const age = ages[i];
        const sy = 1 - wobble(age, SQUASH[0] * (130 / h) ** 0.5, SQUASH[1], SQUASH[2]);
        const shoulder = feet - (h - half * 1.95);
        const beat = Math.abs(wobble(age, ...WINGS));
        const wing = Math.min(h * 0.42, half * 1.25);
        return (
          <g key={x}>
            {[-1, 1].map((side) => (
              <Piece
                key={side}
                layer="back"
                rest={rest}
                box={{ x: x + side * half * 0.8 - wing - 8, y: shoulder - wing - 8, w: 2 * wing + 16, h: 2 * wing + 16 }}
                turn={{ deg: -side * (14 + Math.min(112, beat)), x: x + side * half * 0.78, y: shoulder, dy: (1 - sy) * (feet - shoulder) }}
              >
                <path
                  d={`M${x + side * half * 0.6} ${shoulder - 8} Q${x + side * half * 1.2} ${shoulder + wing * 0.3} ${x + side * half * 1.02} ${shoulder + wing} Q${x + side * half * 0.6} ${shoulder + wing * 0.9} ${x + side * half * 0.56} ${shoulder + 10} Z`}
                  fill="#26335f"
                  stroke={INK}
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
              </Piece>
            ))}
            <Piece layer="back" rest={rest} box={{ x: x - half - 8, y: head - 16, w: 2 * half + 16, h: h + 24 }} turn={{ deg: 0, x, y: feet, sy }}>
              <Tappable onTap={(e) => onTap(i, e)} x={x - half - 20} y={head - 14} w={2 * half + 40} h={h + 20}>
                <g transform={`translate(${x} ${feet})`}>
                  <Penguin h={h} half={half} scarf={scarf} happy={stirring(age, 1.1)} />
                </g>
              </Tappable>
            </Piece>
          </g>
        );
      })}
    </g>
  );
}

/* ---------- Hang: the crystal cave and its whale ---------- */

/** The cave: how deep a thing rolls in it, and its crystals from the right, each with its colour and height. */
const CAVE = { y: 1962, speed: 560 };
const CRYSTALS = [
  { x: 1180, tall: 104, color: "#ff6fb5", light: "#ffc2e0" },
  { x: 1070, tall: 124, color: YELLOW, light: "#fff0b0" },
  { x: 958, tall: 136, color: "#3ddc97", light: "#b9f7da" },
  { x: 842, tall: 156, color: "#a06cff", light: "#dcc9ff" },
];
/** The whale in its pool at the left: its blowhole, and how high its spout lifts a thing. */
const WHALE = { x: 716, top: 1984, high: 1806, speed: 380 };

function hangWay() {
  const { from, to } = PLACES.hang;
  const b = new Builder(from, 0);
  b.row({ x: 1424, y: 1849 });
  b.go(SLIDE);
  for (const { x } of CRYSTALS) {
    const first = b.cues === 0;
    b.line({ x: x + 14, y: CAVE.y }, { speed: CAVE.speed, event: first ? undefined : b.cue() });
    if (first) b.line({ x: x + 10, y: CAVE.y }, { speed: CAVE.speed, event: b.cue() });
  }
  b.line({ x: WHALE.x, y: WHALE.top - BALL_R }, { speed: CAVE.speed, event: b.cue() });
  b.line({ x: WHALE.x - 2, y: WHALE.high }, { speed: WHALE.speed, event: b.cue() });
  b.curve({ x: 668, y: 1772 }, to, { speed: HOP_SPEED });
  return b.done();
}

/** The way down into the cave from its mouth on the right. */
const SLIDE: Pt[] = sample(22, (k) => ({ x: 1424 - k * 184, y: 1849 + (CAVE.y - 1849) * (k * k * (3 - 2 * k)) }));

/** The mountain cut open: snow all round, the dark blue cave inside, open at its mouth and over the whale. */
const CaveBack = memo(function CaveBack() {
  const slope = pathOf(SLIDE, UNDER);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`${slope} L1240 2046 H664 V1848 L758 1816 Q776 1726 860 1722 L920 1724 L1040 1846 H1376 Z`} fill="#274a8f" />
      <path d={`M690 1990 Q760 1830 860 1806 Q960 1880 1100 1890 Q1220 1890 1250 1950 V1996 H690 Z`} fill="#31599f" />
      {/* The roof */}
      <path
        d="M756 1824 Q740 1816 746 1796 Q764 1716 846 1700 Q890 1682 934 1714 Q986 1750 1002 1806 Q1016 1834 1080 1831 Q1220 1822 1372 1830 Q1390 1832 1388 1842 Q1384 1850 1360 1850 Q1180 1848 1080 1860 Q984 1858 962 1806 Q932 1752 862 1752 Q796 1752 782 1812 Q774 1828 756 1824 Z"
        fill={SNOW}
        stroke={INK}
        strokeWidth="4"
      />
      <path d="M770 1780 Q790 1724 850 1718 M1110 1840 H1260" fill="none" stroke={SHADE} strokeWidth="7" />
      {/* The wall on the left and the slope on the right, joined under the floor */}
      <path
        d={`M640 1858 Q640 1844 654 1844 Q668 1844 668 1858 V2044 H1236 ${pathOf([...SLIDE].reverse(), UNDER).replace(/^M/, "L")} Q1444 1880 1436 1902 Q1400 1986 1330 2030 Q1306 2052 1272 2052 H652 Q640 2052 640 2040 Z`}
        fill={SNOW}
        stroke={INK}
        strokeWidth="4"
      />
      <path d="M1290 2022 Q1362 1984 1396 1920" fill="none" stroke={SHADE} strokeWidth="9" />
      {/* Two bunches of icicles under the ceiling */}
      {[
        { x: 1006, y: 1850, h: 20 },
        { x: 1022, y: 1855, h: 40 },
        { x: 1038, y: 1858, h: 26 },
        { x: 1226, y: 1851, h: 18 },
        { x: 1241, y: 1850, h: 32 },
        { x: 1256, y: 1850, h: 15 },
      ].map(({ x, y, h }) => (
        <path key={x} d={`M${x - 8} ${y} H${x + 8} L${x + 2} ${y + h} Q${x} ${y + h + 4} ${x - 2} ${y + h} Z`} fill={ICE_LIGHT} stroke={INK} strokeWidth="3" />
      ))}
    </g>
  );
});

/** A cluster of crystals growing from the cave's floor. */
const Crystal = memo(function Crystal({ x, tall, color, light }: (typeof CRYSTALS)[number]) {
  const foot = CAVE.y + UNDER;
  const spike = (dx: number, h: number, w: number, lean: number) => {
    const tip = { x: x + dx + lean, y: foot - h };
    return (
      <g key={dx}>
        <path
          d={`M${x + dx - w} ${foot} L${tip.x - w} ${tip.y + w * 1.4} L${tip.x} ${tip.y} L${tip.x + w} ${tip.y + w * 1.4} L${x + dx + w} ${foot} Z`}
          fill={color}
          stroke={INK}
          strokeWidth="3.5"
        />
        <path
          d={`M${x + dx - w + 4} ${foot - 4} L${tip.x - w + 4} ${tip.y + w * 1.5} L${tip.x} ${tip.y + 6} L${tip.x - 1} ${tip.y + w * 1.8} L${x + dx - 2} ${foot - 4} Z`}
          fill={light}
        />
      </g>
    );
  };
  return (
    <g strokeLinejoin="round">
      {spike(-28, tall * 0.56, 11, -16)}
      {spike(28, tall * 0.64, 12, 16)}
      {spike(0, tall, 17, 0)}
    </g>
  );
});

/** The whale: its broad head out of the water, round its blowhole at 0, 0. */
const Whale = memo(function Whale() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-76 74 Q-82 4 -18 0 H18 Q82 4 76 74 Z" fill="#4a8fe0" stroke={INK} strokeWidth="4" />
      <path d="M-52 18 Q-40 8 -24 8" fill="none" stroke="#9cc8fa" strokeWidth="7" />
      <path d="M-12 2 Q0 9 12 2" fill="none" stroke={INK} strokeWidth="5" />
      <circle cx="-36" cy="23" r="7" fill={INK} />
      <circle cx="36" cy="23" r="7" fill={INK} />
      <circle cx="-38.500" cy="20.5" r="2.600" fill="#fff" />
      <circle cx="33.500" cy="20.5" r="2.600" fill="#fff" />
      <path d="M-16 26 Q0 41 16 26" fill="none" stroke={INK} strokeWidth="4" />
    </g>
  );
});

/** How a crystal's light comes and goes, and how long the whale's spout stands. */
const GLOW = [0.06, 1.1, 2] as const;
const SPOUT = [0.14, 0.75, 1.15] as const;

function CaveArt({ layer, ages, onTap }: StretchArtProps) {
  const spout = ages[CRYSTALS.length + 1];
  const whale = ages[CRYSTALS.length];
  const foot = CAVE.y + UNDER;
  const splashing = stirring(spout, SPOUT[2] + 0.6) || stirring(whale, wobbleSeconds(2.4));
  if (layer === "front") {
    // The pool's water in front of the whale.
    return (
      <g pointerEvents="none">
        <path d="M670 2027 q 10 -8 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 V2044 H670 Z" fill={WATER} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      </g>
    );
  }
  const rise = upAndBack(spout, ...SPOUT);
  const jet = WHALE.top - WHALE.high - BALL_R;
  const ducks = wobble(whale, 7, 9, 2.4) - 6 * rise;
  return (
    <g>
      <CaveBack />
      {CRYSTALS.map((c, i) => {
        const age = ages[i];
        const rest = !anyStirring(ages.slice(0, CRYSTALS.length), GLOW[2] + 0.1);
        return (
          <g key={c.x}>
            {/* Dark while nothing passes: the light in it fades in over it */}
            <Tappable onTap={(e) => onTap(i, e)} x={c.x - 52} y={foot - c.tall - 8} w={104} h={c.tall + 16}>
              <Crystal {...c} />
            </Tappable>
            <Piece layer="back" rest={rest} box={{ x: c.x - 66, y: foot - c.tall - 14, w: 132, h: c.tall + 26 }} fade={upAndBack(age, ...GLOW)}>
              <g pointerEvents="none">
                <ellipse cx={c.x} cy={foot - c.tall * 0.5} rx="60" ry={c.tall * 0.5 + 8} fill={c.light} opacity="0.35" />
                <Crystal {...c} color={c.light} light="#ffffff" />
              </g>
            </Piece>
          </g>
        );
      })}
      {/* The floor of ice, up to the pool */}
      <path d={`M796 2044 V${foot + 6} Q796 ${foot} 806 ${foot} H1240 V2044 Z`} fill={ICE} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d={`M808 ${foot + 4} H1238`} stroke={SNOW} strokeWidth="7" strokeLinecap="round" />
      {/* The spout, which lifts a thing up through the open roof */}
      <Piece layer="back" rest={!splashing} box={{ x: WHALE.x - 60, y: WHALE.high - 30, w: 120, h: jet + 90 }}>
        {rise > 0 && (
          <g pointerEvents="none" strokeLinejoin="round">
            <path
              d={`M${WHALE.x - 9} ${WHALE.top + 6} Q${WHALE.x - 8} ${WHALE.top - jet * rise * 0.6} ${WHALE.x - 20} ${WHALE.top - jet * rise} Q${WHALE.x} ${WHALE.top - jet * rise - 16} ${WHALE.x + 20} ${WHALE.top - jet * rise} Q${WHALE.x + 8} ${WHALE.top - jet * rise * 0.6} ${WHALE.x + 9} ${WHALE.top + 6} Z`}
              fill="#8fd3fb"
              stroke={INK}
              strokeWidth="3"
            />
            <path d={`M${WHALE.x - 1} ${WHALE.top - 4} V${WHALE.top - jet * rise + 6}`} stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            {[-1, 1].map((side) => (
              <path
                key={side}
                d={`M${WHALE.x + side * 14} ${WHALE.top - jet * rise} q${side * 24} -14 ${side * 30} ${16}`}
                fill="none"
                stroke={INK}
                strokeWidth="12"
                strokeLinecap="round"
              />
            ))}
            {[-1, 1].map((side) => (
              <path
                key={side}
                d={`M${WHALE.x + side * 14} ${WHALE.top - jet * rise} q${side * 24} -14 ${side * 30} ${16}`}
                fill="none"
                stroke="#8fd3fb"
                strokeWidth="7"
                strokeLinecap="round"
              />
            ))}
          </g>
        )}
      </Piece>
      <Piece
        layer="back"
        rest={!splashing}
        clip={{ x: 670, y: 1960, w: 126, h: 82 }}
        box={{ x: WHALE.x - 82, y: WHALE.top - 6, w: 164, h: 84 }}
        turn={{ deg: 0, x: WHALE.x, y: WHALE.top, dy: ducks }}
      >
        <Tappable onTap={(e) => onTap(CRYSTALS.length + 1, e)} x={WHALE.x - 80} y={WHALE.top - 4} w={160} h={80}>
          <g transform={`translate(${WHALE.x} ${WHALE.top})`}>
            <Whale />
          </g>
        </Tappable>
      </Piece>
    </g>
  );
}

/* ---------- All five ---------- */

const swing = swingWay();
const left = leftWay();
const round = roundWay();
const hops = hopsWay();
const hang = hangWay();

/** The snow run's stations at their places. */
export const SNOW_STATIONS: Record<Place, WorldStation> = {
  swing: { ...swing, Art: FirArt, sound: (cue) => (cue ? playBoing() : playRustle()) },
  left: { ...left, Art: LakeArt, sound: (cue) => [playPlop, playBlub, playSplash, playSwirl][cue]() },
  round: { ...round, Art: GlobeArt, sound: (cue) => [playWhoosh, playTwinkle, playPop][cue]() },
  hops: { ...hops, Art: PenguinsArt, sound: (cue) => playCountNote(cue + 1) },
  hang: { ...hang, Art: CaveArt, sound: (cue) => (cue < CRYSTALS.length ? playPlink(cue * 2) : cue === CRYSTALS.length ? playBlub() : playSplash()) },
};
