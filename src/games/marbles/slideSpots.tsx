// The parts of the „Wasserrutsche“'s six spots, all from a water park: a whale that gulps a thing and spouts it out of
// its blowhole, lily pads with a leaping frog, a water bucket that tips over, a see-through tube in two bends, an octopus
// that hands a thing from arm to arm, and a puffer fish that puffs itself up and flings it on. Each is laid out in the
// spot's own frame (`localWay`), as if the things always rolled to the right.

import { memo } from "react";
import { playBoing, playClimbNote, playCountNote, playGlug, playGulp, playInflate, playPlop, playPop } from "@/lib/sfx";
import { playCroak, playSplash } from "@/lib/realSounds";
import { decay, wobble } from "./level";
import { arc, BALL_R, line, type Pt, quad } from "./path";
import { InSpot, SpotLayer } from "./spotParts";
import { localWay, slotSize, spotHit } from "./track";
import { anyStirring } from "./trackPieces";
import { railPath } from "./trackStretches";
import { INK, type SpotArtProps, type SpotPart } from "./trackTheme";

/** The slide's water, and the foam on it. */
export const WATER = "#4cc9f0";
export const FOAM = "#e0f7ff";

/** Eased from 0 to 1 while `x` goes from 0 to 1, and held there before and after. */
export const ease = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

/** Something done and undone again: 0 at the hit, 1 from `up` seconds on, held for `hold`, back at 0 after `down` more. */
export const thereAndBack = (age: number, up: number, hold: number, down: number) => (age < 0 ? 0 : ease(age / up) - ease((age - up - hold) / down));

/** A round cartoon eye at `x`, `y`; `dx`, `dy` is where it looks. */
export function Eye({ x, y, r = 8, dx = 0, dy = 0 }: { x: number; y: number; r?: number; dx?: number; dy?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth="3" />
      <circle cx={x + dx} cy={y + dy} r={r * 0.55} fill={INK} />
      <circle cx={x + dx - r * 0.15} cy={y + dy - r * 0.2} r={r * 0.18} fill="#fff" />
    </g>
  );
}

/** A band of water along the foot of a spot's board, its surface `top` below the way in, for what swims in it. */
const Pond = memo(function Pond({ w, h, top }: { w: number; h: number; top: number }) {
  const waves = Math.round((w - 16) / 32);
  const step = (w - 16) / waves;
  return (
    <g pointerEvents="none">
      <path
        d={`M8 ${top} ${Array.from({ length: waves }, (_, i) => `q${step / 2} ${i % 2 ? -7 : 7} ${step} 0`).join(" ")} V${h + 40} Q${w - 8} ${h + 57} ${w - 26} ${h + 57} H26 Q8 ${h + 57} 8 ${h + 40} Z`}
        fill={WATER}
        fillOpacity="0.88"
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d={`M${w * 0.16} ${top + 14} h34 M${w * 0.5} ${top + 17} h26 M${w * 0.76} ${top + 13} h22`} stroke={FOAM} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
});

/** Drops thrown up on both sides of `x`, `y`, `half` away from it, `age` seconds ago, falling back: for inside a `SpotLayer`. */
function Spray({ x, y, age, half, high }: Pt & { age: number; half: number; high: number }) {
  const k = age / 0.75;
  if (k < 0 || k >= 1) return null;
  return (
    <g opacity={1 - k * k * k} fill={FOAM} stroke="#1b8fc4" strokeWidth="2" pointerEvents="none">
      {[-1, -0.55, -0.15, 0.3, 0.65, 1].map((i, n) => (
        <circle key={i} cx={x + Math.sign(i) * half * 0.7 + i * half * 0.6 * k} cy={y - 4 * high * k * (1 - k) * (1 - 0.35 * Math.abs(i))} r={n % 2 ? 5 : 7} />
      ))}
    </g>
  );
}

/* ---------- The whale ---------- */

/** The corner of the whale's mouth its lower jaw turns round, the jaw's tip and the upper lip, and its blowhole. */
const JAW = { x: 112, y: 98, tip: { x: 20, y: 82 }, lip: { x: 84, y: 20 } };
const BLOWHOLE = { x: 168, y: 20 };
/** How high over the way in the whale's jet carries a thing, and how far the jaw turns to shut. */
const JET_TOP = -78;
const JAW_SHUT = 59;
/** How long the whale moves after a step. */
const WHALE_S = 1.9;

/** Into the open mouth, through the whale, up on its jet and over its tail to the way out. */
const whaleWay = localWay((w, h) => {
  const mouth = { x: 80, y: 66 };
  const throat = { x: 138, y: 92 };
  const up = { x: BLOWHOLE.x, y: JET_TOP };
  return [
    { pts: quad({ x: 0, y: 0 }, { x: 52, y: -6 }, mouth) },
    { pts: [...line(mouth, throat), ...quad(throat, { x: BLOWHOLE.x, y: 96 }, BLOWHOLE).slice(1)], event: spotHit(0), speed: 285, inside: true },
    { pts: line(BLOWHOLE, up), event: spotHit(1), speed: 460 },
    { pts: quad(up, { x: w - 18, y: JET_TOP - 62 }, { x: w, y: h }, 24) },
  ];
});

const WHALE_BLUE = "#3f6fd8";

/** The whale's body without its lower jaw, its big round head up and its mouth open to the left. */
const WhaleBody = memo(function WhaleBody() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path
        d="M84 20 C82 -4 110 -12 136 -2 C174 8 208 40 222 80 C234 114 236 154 212 174 C188 194 128 198 96 182 C76 172 60 158 58 138 C58 116 86 100 112 98 C98 76 86 46 84 20 Z"
        fill={WHALE_BLUE}
        stroke={INK}
        strokeWidth="4"
      />
      {/* The pale belly with its folds */}
      <path
        d="M61 140 C62 118 88 102 112 100 C134 130 178 148 229 142 C228 156 222 166 211 172 C188 192 128 196 97 180 C78 171 65 158 61 140 Z"
        fill="#dce9ff"
      />
      <path d="M86 126 Q124 160 218 160 M72 140 Q112 178 190 178" fill="none" stroke="#9db8ea" strokeWidth="4" />
      <path d="M112 98 C134 130 178 149 230 142" fill="none" stroke={INK} strokeWidth="3" />
      <path d="M102 4 Q124 -2 146 10" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="6" />
      {/* Its side fin, its cheek and its eye */}
      <path d="M176 122 Q212 126 214 160 Q186 164 166 140 Z" fill="#2f58b8" stroke={INK} strokeWidth="3.5" />
      <ellipse cx="148" cy="110" rx="12" ry="7" fill="#ff9ab0" opacity="0.85" />
      <Eye x={138} y={76} r={13} dx={-4} dy={-3} />
      <ellipse cx={BLOWHOLE.x + 1} cy={BLOWHOLE.y - 4} rx="14" ry="6" fill={INK} transform={`rotate(36 ${BLOWHOLE.x + 1} ${BLOWHOLE.y - 4})`} />
    </g>
  );
});

/** Inside the whale's mouth, between its upper lip and the jaw turned shut by `deg`. */
function Throat({ deg }: { deg: number }) {
  const a = (deg * Math.PI) / 180;
  const [x, y] = [JAW.tip.x - JAW.x, JAW.tip.y - JAW.y];
  // A point `k` of the way from the corner of the mouth to the jaw's tip, `sag` below that line, which the jaw's edge hides.
  const at = (k: number, sag = 0) => {
    const [px, py] = [k * x, k * y + sag];
    return `${(JAW.x + px * Math.cos(a) - py * Math.sin(a)).toFixed(1)} ${(JAW.y + px * Math.sin(a) + py * Math.cos(a)).toFixed(1)}`;
  };
  return (
    <g>
      <path
        d={`M${at(0.94)} Q${JAW.x - 34} ${JAW.y - 30} ${JAW.lip.x + 6} ${JAW.lip.y} L${JAW.x + 8} ${JAW.y + 8} L${at(0.2, 14)} Q${at(0.6, 26)} ${at(0.94)} Z`}
        fill="#8c2f55"
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d={`M${at(0.1)} L${at(0.68)} Q${JAW.x - 34} ${JAW.y - 22} ${at(0.1)} Z`} fill="#ff7b93" stroke="#ff7b93" strokeWidth="5" strokeLinejoin="round" />
    </g>
  );
}

/** A whale in the pond: its mouth snaps shut behind a thing, which comes out of the top of its head on a jet of water. */
function WhaleArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const [gulp, spout] = ages;
  const rest = !anyStirring(ages, WHALE_S);
  const squash = wobble(gulp, 0.07, 14, 4) + wobble(spout, 0.08, 16, 4);
  const jet = thereAndBack(spout, 0.12, 0.55, 0.45);
  const shut = JAW_SHUT * thereAndBack(gulp, 0.14, 1, 0.5);
  if (layer === "back") {
    return (
      <>
        <InSpot>
          {/* The tail, behind a thing coming down over it */}
          <path
            d="M196 176 C228 172 242 148 240 122 C224 120 214 106 216 90 C230 88 242 94 248 106 C252 92 264 84 276 86 C278 102 270 116 256 122 C260 156 240 190 200 190 Z"
            fill="#2f58b8"
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </InSpot>
        <SpotLayer layer="back" rest={rest} box={{ x: 10, y: 0, w: 120, h: 120 }}>
          <Throat deg={shut} />
        </SpotLayer>
        {jet > 0 && (
          <SpotLayer
            layer="back"
            rest={rest}
            box={{ x: BLOWHOLE.x - 70, y: JET_TOP - 24, w: 140, h: 130 }}
            turn={{ deg: 0, x: BLOWHOLE.x, y: BLOWHOLE.y + 10, scale: 0.3 + 0.7 * jet }}
            fade={Math.min(1, jet * 2)}
          >
            <Jet />
          </SpotLayer>
        )}
      </>
    );
  }
  return (
    <>
      <SpotLayer layer="front" rest={rest} box={{ x: 4, y: -30, w: 226, h: 226 }} turn={{ deg: 0, x: 140, y: 190, scale: 1 + squash }}>
        {/* The lower jaw swings up round the corner of the mouth */}
        <g transform={`rotate(${shut} ${JAW.x} ${JAW.y})`}>
          <path
            d="M20 80 C10 98 24 128 54 142 C80 154 108 142 122 120 L112 98 C86 106 48 102 20 80 Z"
            fill="#dce9ff"
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </g>
        <WhaleBody />
      </SpotLayer>
      <InSpot>
        <Pond w={w} h={h} top={h + 30} />
      </InSpot>
    </>
  );
}

/** The whale's jet, opening into two curls of water at its top. */
const Jet = memo(function Jet() {
  const { x, y } = BLOWHOLE;
  const curls = (
    <>
      <path d={`M${x} ${y} V${JET_TOP + 34}`} />
      <path d={`M${x} ${JET_TOP + 40} C${x - 4} ${JET_TOP - 6} ${x - 52} ${JET_TOP - 4} ${x - 50} ${JET_TOP + 44}`} />
      <path d={`M${x} ${JET_TOP + 40} C${x + 4} ${JET_TOP - 6} ${x + 52} ${JET_TOP - 4} ${x + 50} ${JET_TOP + 44}`} />
    </>
  );
  return (
    <g fill="none" strokeLinecap="round">
      <g stroke={INK} strokeWidth="25">
        {curls}
      </g>
      <g stroke={WATER} strokeWidth="18">
        {curls}
      </g>
      <g stroke={FOAM} strokeWidth="6">
        {curls}
      </g>
    </g>
  );
});

/* ---------- Lily pads ---------- */

/** Where a thing's middle lies on each of the three pads. */
const padsIn = (w: number, h: number): Pt[] => [
  { x: w * 0.2, y: h - 78 },
  { x: w * 0.48, y: h - 44 },
  { x: w * 0.77, y: h - 14 },
];
/** How long a pad bobs, and how long the frog is in the air: long enough for a slow thing to hop through under it. */
const PAD_BOB = [13, 12, 2.6] as const;
const PAD_S = 2;
const LEAP_S = 0.95;

/** How fast a thing hops over the pads. */
const LILY_SPEED = 620;
/** Hop, hop, hop from pad to pad. */
const lilyWay = localWay((w, h) => {
  const pads = padsIn(w, h);
  const ends = [...pads.slice(1), { x: w, y: h }];
  return [
    { pts: quad({ x: 0, y: 0 }, { x: w * 0.15, y: -8 }, pads[0]), speed: LILY_SPEED },
    ...pads.map((pad, i) => ({
      pts: quad(pad, { x: (pad.x + ends[i].x) / 2, y: pad.y - (i < 2 ? 60 : 46) }, ends[i], 16),
      event: spotHit(i),
      speed: LILY_SPEED,
    })),
  ];
});

/** A lily pad under `p`, on its stem. */
const Pad = memo(function Pad({ x, y, foot }: Pt & { foot: number }) {
  const top = y + BALL_R + 4;
  return (
    <g strokeLinejoin="round">
      <path d={`M${x} ${top} Q${x + 12} ${(top + foot) / 2} ${x - 4} ${foot + 12}`} fill="none" stroke={INK} strokeWidth="13" />
      <path d={`M${x} ${top} Q${x + 12} ${(top + foot) / 2} ${x - 4} ${foot + 12}`} fill="none" stroke="#1f8a5b" strokeWidth="7" />
      <path d={`M${x - 38} ${top} a38 13 0 0 0 76 0 v-3 a38 13 0 0 0 -76 0 Z`} fill="#1f8a5b" stroke={INK} strokeWidth="3.5" />
      <path d={`M${x} ${top - 3} L${x + 16} ${top - 15} A38 13 0 1 1 ${x - 5} ${top - 16} Z`} fill="#35b877" stroke={INK} strokeWidth="3" />
      <path d={`M${x - 27} ${top - 3} Q${x - 14} ${top - 9} ${x - 8} ${top - 4}`} fill="none" stroke="#a9efc6" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
});

/** The frog, its feet at 0, 0; in the air its long legs hang down. */
const Frog = memo(function Frog({ air }: { air: boolean }) {
  return (
    <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
      {air ? (
        <g fill="none">
          <path d="M-14 -14 L-27 2 L-18 18 L-30 22 M14 -14 L27 2 L18 18 L30 22" strokeWidth="11" />
          <path d="M-14 -14 L-27 2 L-18 18 L-30 22 M14 -14 L27 2 L18 18 L30 22" strokeWidth="5" stroke="#8fce3c" />
        </g>
      ) : (
        <path d="M-13 -8 C-32 -18 -36 0 -24 0 H24 C36 0 32 -18 13 -8 Z" fill="#8fce3c" />
      )}
      <path d="M-22 -18 C-22 -38 22 -38 22 -18 C22 -4 -22 -4 -22 -18 Z" fill="#b4e64f" />
      <circle cx="-12" cy="-36" r="9" fill="#b4e64f" />
      <circle cx="12" cy="-36" r="9" fill="#b4e64f" />
      <circle cx="-12" cy="-37" r="3.5" fill={INK} stroke="none" />
      <circle cx="12" cy="-37" r="3.5" fill={INK} stroke="none" />
      <path d="M-11 -20 Q0 -10 11 -20" fill={air ? "#8c2f55" : "none"} strokeWidth="3" />
    </g>
  );
});

/** Three pads on their stems; a frog sits on the middle one and leaps up as a thing comes, which hops on under it. */
function LilyArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const pads = padsIn(w, h);
  const top = h + 30;
  if (layer === "front")
    return (
      <InSpot>
        <Pond w={w} h={h} top={top} />
      </InSpot>
    );
  const rest = !anyStirring(ages, PAD_S);
  const k = ages[0] / LEAP_S;
  const air = k >= 0 && k < 1;
  const leap = air ? 112 * Math.sin(Math.PI * k) ** 0.7 : 0;
  // It lands on its pad with a little bob of its own.
  const bobs = ages.map((age, i) => wobble(age, ...PAD_BOB) + (i === 1 ? wobble(ages[0] - LEAP_S, 6, 12, 4) : 0));
  return (
    <>
      {pads.map((pad, i) => (
        <SpotLayer
          key={i}
          layer="back"
          rest={rest}
          box={{ x: pad.x - 44, y: pad.y, w: 88, h: top + 30 - pad.y }}
          turn={{ deg: 0, x: pad.x, y: top, dy: bobs[i] }}
        >
          <Pad x={pad.x} y={pad.y} foot={top} />
        </SpotLayer>
      ))}
      <SpotLayer
        layer="back"
        rest={rest}
        box={{ x: pads[1].x - 46, y: pads[1].y - 40, w: 92, h: 98 }}
        turn={{ deg: 0, x: pads[1].x, y: pads[1].y + BALL_R, dy: air ? -leap : bobs[1] }}
      >
        <g transform={`translate(${pads[1].x} ${pads[1].y + BALL_R})`}>
          <g transform="scale(1.22)">
            <Frog air={air} />
          </g>
        </g>
      </SpotLayer>
    </>
  );
}

/* ---------- The tipping bucket ---------- */

/** The bucket's axle, how far over it a thing floats on its water, and how far it tips. */
const bucketIn = (w: number) => ({ x: w * 0.45, y: 72, float: 44, tip: 112 });
/** How long the bucket takes to tip over, how long it stays so, and how long it takes to swing back. */
const TIP = { over: 0.5, hold: 0.45, back: 0.7 };
const BUCKET_S = 2.9;

/** Into the bucket, a moment on its water, round with it as it tips, and out with the water. */
const bucketWay = localWay((w, h) => {
  const b = bucketIn(w);
  const top = { x: b.x, y: b.y - b.float };
  const ride = arc(b.x, b.y, b.float, -86, -90 + b.tip);
  return [
    { pts: quad({ x: 0, y: 0 }, { x: b.x * 0.7, y: -62 }, top, 16) },
    { pts: line(top, ride[0], 2), event: spotHit(0), speed: 20 },
    { pts: ride, event: spotHit(1), speed: 215 },
    { pts: quad(ride[ride.length - 1], { x: w - 24, y: h - 24 }, { x: w, y: h }) },
  ];
});

/** A big bucket on a stand, full of water: it dips as a thing lands in it, tips over and pours the thing out, and swings back. */
function BucketArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const b = bucketIn(w);
  const [land, pour] = ages;
  const rest = !anyStirring(ages, BUCKET_S);
  const tipped = thereAndBack(pour, TIP.over, TIP.hold, TIP.back);
  const deg = b.tip * tipped + wobble(land, 5, 18, 5) + wobble(pour - TIP.over - TIP.hold - TIP.back, 9, 10, 3);
  const turn = { deg, x: b.x, y: b.y };
  const box = { x: b.x - 66, y: b.y - 62, w: 132, h: 124 };
  const wet = 1 - thereAndBack(pour, TIP.over, TIP.hold + TIP.back, 0.4);
  if (layer === "back") {
    const stream = thereAndBack(pour - 0.22, 0.16, 0.4, 0.4);
    return (
      <>
        <InSpot>
          {/* The stand, in front of it the bucket */}
          {[-1, 1].map((side) => (
            <g key={side} strokeLinecap="round">
              <line x1={b.x} y1={b.y} x2={b.x + side * 46} y2={h + 50} stroke={INK} strokeWidth="17" />
              <line x1={b.x} y1={b.y} x2={b.x + side * 46} y2={h + 50} stroke="#ffb703" strokeWidth="10" />
            </g>
          ))}
          <path d={`M${b.x - 62} ${h + 51} H${b.x + 62}`} stroke={INK} strokeWidth="15" strokeLinecap="round" />
          <path d={`M${b.x - 62} ${h + 51} H${b.x + 62}`} stroke="#ff8c42" strokeWidth="8" strokeLinecap="round" />
        </InSpot>
        {stream > 0 && (
          <SpotLayer layer="back" rest={rest} box={{ x: b.x + 30, y: b.y - 10, w: w - b.x - 20, h: h + 70 - b.y }} fade={stream}>
            <PourArt x0={b.x + 46} y0={b.y + 34} x1={w - 36} y1={h + 54} />
          </SpotLayer>
        )}
        <SpotLayer layer="back" rest={rest} box={box} turn={turn}>
          <ellipse cx={b.x} cy={b.y - 42} rx="52" ry="13" fill="#b23a4c" stroke={INK} strokeWidth="4" />
          <ellipse cx={b.x} cy={b.y - 37} rx="45" ry="9" fill={WATER} opacity={wet} />
        </SpotLayer>
      </>
    );
  }
  return (
    <SpotLayer layer="front" rest={rest} box={box} turn={turn}>
      <BucketFront x={b.x} y={b.y} />
      <path d={`M${b.x - 46} ${b.y - 36} A46 11 0 0 0 ${b.x + 46} ${b.y - 36}`} fill="none" stroke={WATER} strokeWidth="5" opacity={wet} />
    </SpotLayer>
  );
}

/** The bucket's near side with its stripe and its axle, round its axle at `x`, `y`. */
const BucketFront = memo(function BucketFront({ x, y }: Pt) {
  return (
    <g strokeLinejoin="round">
      <path
        d={`M${x - 52} ${y - 42} A52 13 0 0 0 ${x + 52} ${y - 42} L${x + 38} ${y + 46} Q${x} ${y + 60} ${x - 38} ${y + 46} Z`}
        fill="#ff6b6b"
        stroke={INK}
        strokeWidth="4"
      />
      <path
        d={`M${x - 46.5} ${y - 8} Q${x} ${y + 8} ${x + 46.5} ${y - 8} L${x + 42.5} ${y + 18} Q${x} ${y + 34} ${x - 42.5} ${y + 18} Z`}
        fill="#fff"
        stroke={INK}
        strokeWidth="3"
      />
      <path d={`M${x - 36} ${y - 20} L${x - 33} ${y - 10}`} stroke="#fff" strokeOpacity="0.8" strokeWidth="6" strokeLinecap="round" />
      <circle cx={x} cy={y + 9} r="11" fill="#ffd23f" stroke={INK} strokeWidth="3.5" />
      <circle cx={x} cy={y + 9} r="3.5" fill={INK} />
    </g>
  );
});

/** The water falling out of the tipped bucket, from `x0`, `y0` to the ground at `x1`, `y1`. */
const PourArt = memo(function PourArt({ x0, y0, x1, y1 }: { x0: number; y0: number; x1: number; y1: number }) {
  const fall = (dx: number) => `M${x0} ${y0} C${x0 + 34 + dx} ${y0 - 4} ${x1 + dx} ${y0 + 30} ${x1 + dx} ${y1 - 12}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={fall(0)} stroke={INK} strokeWidth="45" />
      <path d={fall(0)} stroke={WATER} strokeWidth="38" />
      <path d={fall(-8)} stroke={FOAM} strokeWidth="6" />
      <path d={fall(8)} stroke={FOAM} strokeWidth="4" />
      <g fill={FOAM} stroke="#1b8fc4" strokeWidth="2">
        <circle cx={x1 - 34} cy={y1 - 12} r="9" />
        <circle cx={x1 - 14} cy={y1 - 5} r="11" />
        <circle cx={x1 + 12} cy={y1 - 7} r="10" />
        <circle cx={x1 + 30} cy={y1 - 14} r="7" />
      </g>
    </g>
  );
});

/* ---------- The tube slide ---------- */

/** The tube's two bends and how wide it is. */
const tubeIn = (w: number, h: number) => ({ right: w - 74, left: 72, r: h / 4, d: 2 * BALL_R + 14 });
/** How far inside its spot the tube begins and ends, with a collar there. */
const COLLAR_IN = 14;
/** How long a collar of the tube pops. */
const COLLAR_S = 1.1;

/** Along the tube to the right, round and back to the left, round again and out: from collar to collar, one at each end of the tube, one in its middle and one on each bend. */
function tubeParts(w: number, h: number) {
  const { right, left, r } = tubeIn(w, h);
  const start = { x: COLLAR_IN, y: 0 };
  const mid = { x: w / 2, y: h / 2 };
  const top = arc(right, r, r, -90, 0);
  const down = arc(right, r, r, 0, 90);
  const back = arc(left, 3 * r, r, 270, 180);
  const under = arc(left, 3 * r, r, 180, 90);
  return [
    line({ x: 0, y: 0 }, start),
    [...line(start, top[0]), ...top.slice(1)],
    [...down, ...line(down[down.length - 1], mid).slice(1)],
    [...line(mid, back[0]), ...back.slice(1)],
    [...under, ...line(under[under.length - 1], { x: w - COLLAR_IN, y: h }).slice(1)],
    line({ x: w - COLLAR_IN, y: h }, { x: w, y: h }),
  ];
}
const tubeWay = localWay((w, h) => tubeParts(w, h).map((pts, i) => (i ? { pts, event: spotHit(i - 1), speed: 670 } : { pts })));

/** The colours of the tube's collars, one after the other. */
const COLLARS = ["#ffd23f", "#ff8c42", "#7bd35f", "#9b5de5", "#3a86ff"];

/** The tube itself, behind what slides in it (`near` false) or its shine in front of it. */
const Tube = memo(function Tube({ w, h, near }: { w: number; h: number; near: boolean }) {
  const { d } = tubeIn(w, h);
  const pts = tubeParts(w, h).slice(1, -1).flat();
  const way = railPath(pts, 0);
  if (near)
    return (
      <g fill="none" pointerEvents="none">
        <path d={way} stroke="#ff5fa2" strokeOpacity="0.26" strokeWidth={d} strokeLinejoin="round" />
        <path d={railPath(pts, d / 2 - 12, -1)} stroke="#fff" strokeOpacity="0.85" strokeWidth="5" strokeLinecap="round" strokeDasharray="52 20 12 30" />
      </g>
    );
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={way} stroke={INK} strokeWidth={d + 8} />
      <path d={way} stroke="#ffd3e6" strokeWidth={d} />
    </g>
  );
});

/** A see-through tube in two bends; each of its collars pops bigger as a thing slides through it. */
function TubeArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  if (layer === "back")
    return (
      <InSpot>
        <Tube w={w} h={h} near={false} />
      </InSpot>
    );
  const { d } = tubeIn(w, h);
  const rest = !anyStirring(ages, COLLAR_S);
  const parts = tubeParts(w, h);
  return (
    <>
      <InSpot>
        <Tube w={w} h={h} near />
      </InSpot>
      {COLLARS.map((color, i) => {
        const { x, y } = parts[i + 1][0];
        // On a bend the tube runs downwards, so the collar lies flat across it.
        const flat = i % 2 === 1;
        const [cw, ch] = flat ? [d + 16, 20] : [20, d + 16];
        return (
          <SpotLayer
            key={color}
            layer="front"
            rest={rest}
            box={{ x: x - cw / 2 - 4, y: y - ch / 2 - 4, w: cw + 8, h: ch + 8 }}
            turn={{ deg: 0, x, y, scale: 1 + 0.32 * thereAndBack(ages[i], 0.07, 0.04, 0.16) + wobble(ages[i] - 0.27, 0.1, 20, 6) }}
          >
            <rect x={x - cw / 2} y={y - ch / 2} width={cw} height={ch} rx="9" fill={color} stroke={INK} strokeWidth="4" />
            {flat ? (
              <path d={`M${x - cw / 2 + 11} ${y - 3} h14`} stroke="#fff" strokeOpacity="0.8" strokeWidth="4" strokeLinecap="round" />
            ) : (
              <path d={`M${x - 3} ${y - ch / 2 + 11} v14`} stroke="#fff" strokeOpacity="0.8" strokeWidth="4" strokeLinecap="round" />
            )}
          </SpotLayer>
        );
      })}
    </>
  );
}

/* ---------- The octopus ---------- */

/** Where a thing's middle lies on the octopus' left arm, on its head and on its right arm. */
const octopusIn = (w: number, h: number): Pt[] => [
  { x: 46, y: 44 },
  { x: w / 2, y: 12 },
  { x: w - 48, y: h - 58 },
];
const OCTOPUS_S = 1.6;
const OCTOPUS = "#a66be0";

/** From arm to head to arm. */
const octopusWay = localWay((w, h) => {
  const spots = octopusIn(w, h);
  const ends = [...spots.slice(1), { x: w, y: h }];
  return [
    { pts: quad({ x: 0, y: 0 }, { x: 38, y: -8 }, spots[0]) },
    ...spots.map((at, i) => ({ pts: quad(at, { x: (at.x + ends[i].x) / 2 + (i === 2 ? 14 : 0), y: [-58, -50, h - 104][i] }, ends[i], 16), event: spotHit(i) })),
  ];
});

/** One of its arms along the path `d`, with pale suckers at `dots`. */
function Arm({ d, dots = [] }: { d: string; dots?: [number, number][] }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth="27" />
      <path d={d} stroke={OCTOPUS} strokeWidth="19" />
      {dots.map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r="3.5" fill="#f3d9ff" />
      ))}
    </g>
  );
}

/** An octopus bathing in a swim ring: the arm that holds a thing dips and tosses it up onto its head, the head onto the other arm. */
function OctopusArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const cx = w / 2;
  const top = h + 37;
  if (layer === "front")
    return (
      <InSpot>
        {/* The swim ring round it, half in the water */}
        <path
          d={`M${cx - 84} ${h + 14} A84 20 0 0 0 ${cx + 84} ${h + 14} v14 A84 22 0 0 1 ${cx - 84} ${h + 28} Z`}
          fill="#fff"
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {[-0.62, 0, 0.62].map((a) => (
          <path
            key={a}
            d={`M${cx + 84 * Math.sin(a) - 12} ${h + 15 + 20 * Math.cos(a)} h24 v14 h-24 Z`}
            fill="#ff5d73"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        ))}
        <Pond w={w} h={h} top={top} />
      </InSpot>
    );
  const rest = !anyStirring(ages, OCTOPUS_S);
  const [left, head, right] = octopusIn(w, h);
  const squash = -wobble(ages[1], 0.2, 15, 4.5);
  return (
    <>
      <InSpot>
        {/* The ring's far side */}
        <ellipse cx={cx} cy={h + 14} rx="84" ry="20" fill="#ffc2cb" stroke={INK} strokeWidth="4" />
      </InSpot>
      <SpotLayer
        layer="back"
        rest={rest}
        box={{ x: -6, y: left.y - 10, w: cx, h: h - left.y + 50 }}
        turn={{ deg: -wobble(ages[0], 17, 12, 3.6), x: cx - 34, y: h + 12 }}
      >
        <Arm
          d={`M${cx - 34} ${h + 14} C${cx - 78} ${h + 12} ${left.x + 44} ${left.y + 46} ${left.x + 14} ${left.y + 36} S${left.x - 26} ${left.y + 38} ${left.x - 31} ${left.y + 20}`}
          dots={[
            [left.x - 16, left.y + 33],
            [left.x + 2, left.y + 33],
            [left.x + 19, left.y + 36],
          ]}
        />
      </SpotLayer>
      <SpotLayer
        layer="back"
        rest={rest}
        box={{ x: cx, y: right.y - 10, w: w - cx + 6, h: h - right.y + 50 }}
        turn={{ deg: wobble(ages[2], 17, 12, 3.6), x: cx + 34, y: h + 12 }}
      >
        <Arm
          d={`M${cx + 34} ${h + 16} C${cx + 62} ${h + 14} ${right.x - 34} ${right.y + 42} ${right.x - 12} ${right.y + 36} S${right.x + 24} ${right.y + 40} ${right.x + 31} ${right.y + 22}`}
          dots={[
            [right.x - 14, right.y + 33],
            [right.x + 2, right.y + 33],
            [right.x + 17, right.y + 35],
          ]}
        />
      </SpotLayer>
      <SpotLayer layer="back" rest={rest} box={{ x: cx - 66, y: head.y - 4, w: 132, h: h + 34 - head.y }} turn={{ deg: 0, x: cx, y: h + 12, sy: 1 + squash }}>
        <OctopusHead x={cx} top={head.y + BALL_R + 2} foot={h + 26} />
      </SpotLayer>
    </>
  );
}

/** The octopus' big round head, from `top` down to `foot`. */
const OctopusHead = memo(function OctopusHead({ x, top, foot }: { x: number; top: number; foot: number }) {
  const eyes = top + 66;
  return (
    <g strokeLinejoin="round">
      <path
        d={`M${x} ${top} C${x + 44} ${top} ${x + 60} ${top + 34} ${x + 54} ${top + 64} C${x + 50} ${top + 88} ${x + 46} ${foot - 24} ${x + 50} ${foot} H${x - 50} C${x - 46} ${foot - 24} ${x - 50} ${top + 88} ${x - 54} ${top + 64} C${x - 60} ${top + 34} ${x - 44} ${top} ${x} ${top} Z`}
        fill={OCTOPUS}
        stroke={INK}
        strokeWidth="4"
      />
      <path
        d={`M${x - 38} ${top + 34} Q${x - 32} ${top + 16} ${x - 16} ${top + 12}`}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.6"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx={x + 24} cy={top + 22} r="6" fill="#8a4fc9" />
      <circle cx={x + 37} cy={top + 38} r="4" fill="#8a4fc9" />
      <Eye x={x - 20} y={eyes} r={14} dy={-4} />
      <Eye x={x + 20} y={eyes} r={14} dy={-4} />
      <ellipse cx={x - 38} cy={eyes + 18} rx="8" ry="5" fill="#ff9ad5" />
      <ellipse cx={x + 38} cy={eyes + 18} rx="8" ry="5" fill="#ff9ad5" />
      <path d={`M${x - 13} ${eyes + 19} Q${x} ${eyes + 34} ${x + 13} ${eyes + 19} Z`} fill="#6b2a86" stroke={INK} strokeWidth="3" />
    </g>
  );
});

/* ---------- The puffer fish ---------- */

/** The puffer fish: its middle, its size, and how much bigger it is puffed up. */
const pufferIn = (w: number, h: number) => ({ x: w * 0.46, y: h - 24, r: 40, puff: 0.62 });
const PUFFER_S = 2.8;

/** Down onto the puffer fish, and flung up over to the way out as it puffs itself up. */
const pufferWay = localWay((w, h) => {
  const p = pufferIn(w, h);
  const on = { x: p.x, y: p.y - p.r - BALL_R + 2 };
  return [
    { pts: quad({ x: 0, y: 0 }, { x: p.x * 0.75, y: -34 }, on, 16) },
    { pts: quad(on, { x: (p.x + w) / 2 + 16, y: -236 }, { x: w, y: h }, 28), event: spotHit() },
  ];
});

/** The round yellow fish with its spikes, `wide` open eyes when it is puffed up. */
const PufferFish = memo(function PufferFish({ x, y, r, wide }: Pt & { r: number; wide: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${-r + 5} 2 C${-r - 14} -18 ${-r - 22} -12 ${-r - 18} 0 C${-r - 22} 14 ${-r - 12} 20 ${-r + 6} 8 Z`} fill="#ff8c42" strokeWidth="3" />
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M-6 ${-r + 3} L0 ${-r - (wide ? 13 : 7)} L6 ${-r + 3} Z`} fill="#ffe28a" strokeWidth="2.5" transform={`rotate(${-130 + i * 25})`} />
      ))}
      <circle r={r} fill="#ffc93c" strokeWidth="3.5" />
      <path d={`M${-r + 3} 10 A${r - 2} ${r - 2} 0 0 0 ${r - 3} 10 Q0 26 ${-r + 3} 10 Z`} fill="#fff6d6" stroke="none" />
      <circle cx="-20" cy="-20" r="4" fill="#e09b12" stroke="none" />
      <circle cx="-7" cy="-29" r="3.5" fill="#e09b12" stroke="none" />
      <circle cx="8" cy="-30" r="3" fill="#e09b12" stroke="none" />
      <Eye x={-2} y={-8} r={wide ? 11 : 9} dx={1} dy={-2} />
      <Eye x={24} y={-8} r={wide ? 11 : 9} dx={1} dy={-2} />
      <ellipse cx="-14" cy="7" rx="6" ry="4" fill="#ff9a8b" stroke="none" />
      {wide ? <circle cx="12" cy="13" r="5" fill="#8c2f55" strokeWidth="3" /> : <path d="M5 10 Q12 17 19 10" fill="none" strokeWidth="3" />}
      <path d="M-24 4 Q-12 12 -22 24 Q-32 18 -34 8 Z" fill="#ff8c42" strokeWidth="3" />
    </g>
  );
});

/** A puffer fish in a round basin: a thing lands on it, and it puffs itself up and flings the thing high up. */
function PufferArt({ slot, layer, ages: [hit] }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const p = pufferIn(w, h);
  const rim = h + 18;
  const rest = !anyStirring([hit], PUFFER_S);
  if (layer === "front")
    return (
      <>
        <InSpot>
          <path
            d={`M${p.x - 74} ${rim} A74 13 0 0 0 ${p.x + 74} ${rim} C${p.x + 70} ${rim + 26} ${p.x + 40} ${rim + 38} ${p.x} ${rim + 38} S${p.x - 70} ${rim + 26} ${p.x - 74} ${rim} Z`}
            fill="#ff8fb3"
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d={`M${p.x - 67} ${rim + 10} A72 14 0 0 0 ${p.x + 67} ${rim + 10}`} fill="none" stroke="#fff" strokeWidth="7" strokeDasharray="16 13" />
        </InSpot>
        {!rest && (
          <SpotLayer layer="front" rest={rest} box={{ x: p.x - 100, y: rim - 90, w: 200, h: 110 }}>
            <Spray x={p.x} y={rim} age={hit} half={p.r + 30} high={48} />
          </SpotLayer>
        )}
      </>
    );
  const puffed = thereAndBack(hit, 0.13, 1, 0.9);
  return (
    <>
      <InSpot>
        <ellipse cx={p.x} cy={rim} rx="74" ry="13" fill={WATER} stroke={INK} strokeWidth="4" />
      </InSpot>
      <SpotLayer
        layer="back"
        rest={rest}
        box={{ x: p.x - 68, y: p.y - 58, w: 124, h: 116 }}
        turn={{ deg: wobble(hit, 5, 22, 3), x: p.x, y: p.y + p.r, scale: 1 + p.puff * puffed + (hit > 0 ? 0.07 * decay(hit * 4) * Math.sin(hit * 34) : 0) }}
      >
        <PufferFish x={p.x} y={p.y} r={p.r} wide={puffed > 0.4} />
      </SpotLayer>
    </>
  );
}

/* ---------- All of them ---------- */

/** The water slide's own parts for its six spots. */
export const SLIDE_SPOTS: SpotPart[] = [
  { id: "whale", steps: 2, way: whaleWay, Art: WhaleArt, sound: (step) => (step ? playSplash() : playGulp()), cheer: true },
  {
    id: "lilies",
    steps: 3,
    way: lilyWay,
    Art: LilyArt,
    sound: (step) => {
      playCountNote(step * 2);
      if (step === 0) playCroak();
    },
  },
  { id: "bucket", steps: 2, way: bucketWay, Art: BucketArt, sound: (step) => (step ? playGlug() : playPlop()), cheer: true },
  { id: "tube", steps: 5, way: tubeWay, Art: TubeArt, sound: (step) => playClimbNote(step), cheer: true },
  { id: "octopus", steps: 3, way: octopusWay, Art: OctopusArt, sound: (step) => (step === 1 ? playBoing() : playPop()) },
  {
    id: "puffer",
    way: pufferWay,
    Art: PufferArt,
    sound: () => {
      playInflate();
      playBoing();
    },
    cheer: true,
  },
];
