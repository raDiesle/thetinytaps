// The building site's own parts for a run's six spots: a magnet on a crane's beam, three gear wheels, a tipper lorry, an
// excavator, stacks of old tyres and a scissor lift. Each is laid out once in the spot's own frame (`localWay`), as if the
// things always rolled to the right; what moves is a small layer of its own only while it moves (`SpotLayer`).

import { memo } from "react";
import { playBoing, playClonk, playCreak, playKnock, playLift, playPop, playThump, playTick } from "@/lib/sfx";
import { wobble } from "./level";
import { arc, BALL_R, line, type Pt, quad } from "./path";
import { InSpot, SpotLayer } from "./spotParts";
import { localWay, slotSize, spotHit } from "./track";
import { TrackRail } from "./trackLook";
import { anyStirring } from "./trackPieces";
import { INK, type SpotArtProps, type SpotPart } from "./trackTheme";

/** The building site's paints: a digger's yellow, a lorry's orange, warning red, steel in two shades and a window's blue. */
export const PAINT = { yellow: "#ffb703", amber: "#e09a00", orange: "#f4722b", red: "#e63946", steel: "#b8c0cc", dark: "#4a5062", glass: "#a8dcf5" };

/** How far something is on its way that begins `from` seconds after a hit and takes `seconds`: 0 to 1, gently at both ends. */
export function ramp(age: number, from: number, seconds: number) {
  const k = Math.min(1, Math.max(0, (age - from) / seconds));
  return k * k * (3 - 2 * k);
}

/** From a thing's middle down to the floor it stands on. */
const FLOOR = BALL_R + 1;

/* ---------- The magnet ---------- */

/** How deep under the way in the magnet carries a thing, where it picks it up, and how far above the thing its beam runs. */
const MAGNET = { u: 58, v: 34, beam: 92 };
/** Where the magnet lets go, in a spot `w` wide. */
const magnetDrop = (w: number) => Math.round(w * 0.62);
/** The empty magnet goes back to where it picks things up: it waits a moment, then takes this long. */
const MAGNET_BACK = { wait: 0.3, seconds: 1.1 };

/**
 * The red horseshoe on its trolley, round the thing it holds (its middle at 0, 0). While it `holds` one, little lines
 * at its tips show how it pulls. The run draws it round the thing it carries (`Carrier`), the spot while it waits.
 */
export function MagnetHook({ holds = false }: { holds?: boolean }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <line x1="0" y1={-MAGNET.beam + 14} x2="0" y2="-62" stroke={INK} strokeWidth="5" />
      <rect x="-20" y={-MAGNET.beam + 4} width="40" height="12" rx="5" fill={PAINT.orange} stroke={INK} strokeWidth="3" />
      {[-11, 11].map((x) => (
        <circle key={x} cx={x} cy={-MAGNET.beam + 2} r="6" fill={PAINT.steel} stroke={INK} strokeWidth="3" />
      ))}
      <path d="M-28 -14 V-38 A28 28 0 0 1 28 -38 V-14 H13 V-38 A13 13 0 0 0 -13 -38 V-14 Z" fill={PAINT.red} stroke={INK} strokeWidth="3.5" />
      <path d="M-28 -14 V-26 H-13 V-14 Z M28 -14 V-26 H13 V-14 Z" fill="#f3f5f8" stroke={INK} strokeWidth="3" />
      <path d="M-21 -38 A21 21 0 0 1 -8 -56" fill="none" stroke="#fff" strokeWidth="4" opacity="0.6" />
      {holds && <path d="M-36 -10 l-7 8 l8 3 l-6 9 M36 -10 l7 8 l-8 3 l6 9" fill="none" stroke={PAINT.orange} strokeWidth="4" />}
    </g>
  );
}

/** A magnet on a beam: it takes the thing off its belt, carries it over the gap and drops it. */
function MagnetArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const drop = magnetDrop(w);
  if (layer === "back") {
    const beam = MAGNET.v - MAGNET.beam;
    return (
      <InSpot>
        <rect x="14" y={beam - 10} width={drop + 24} height="11" rx="4" fill={PAINT.yellow} stroke={INK} strokeWidth="3.5" />
        {[14, drop + 26].map((u) => (
          <rect key={u} x={u} y={beam - 12} width="12" height="26" rx="4" fill={PAINT.amber} stroke={INK} strokeWidth="3.5" />
        ))}
        <TrackRail a={{ x: 0, y: 0 }} b={{ x: MAGNET.u - 6, y: MAGNET.v - 4 }} />
        <TrackRail a={{ x: drop - 2, y: h }} b={{ x: w, y: h }} />
      </InSpot>
    );
  }
  const [took, let_go] = ages;
  // From taking a thing until letting it go the run draws the magnet round it (`Carrier`), so this one is out of sight.
  const away = took < let_go;
  const back = ramp(let_go, MAGNET_BACK.wait, MAGNET_BACK.seconds);
  return (
    <SpotLayer
      layer="front"
      rest={!anyStirring(ages.slice(0, 2), 4)}
      box={{ x: MAGNET.u - 34, y: MAGNET.v - MAGNET.beam - 10, w: 68, h: MAGNET.beam + 2 }}
      turn={{ deg: 0, x: MAGNET.u, y: MAGNET.v, dx: (drop - MAGNET.u) * (1 - back) }}
      fade={away ? 0 : 1}
    >
      <g transform={`translate(${MAGNET.u} ${MAGNET.v})`}>
        <MagnetHook />
      </g>
    </SpotLayer>
  );
}

const MAGNET_PART: SpotPart = {
  id: "magnet",
  steps: 3,
  way: localWay((w, h) => {
    const pick = { x: MAGNET.u, y: MAGNET.v };
    const drop = { x: magnetDrop(w), y: MAGNET.v };
    const land = { x: drop.x + 24, y: h };
    return [
      { pts: line({ x: 0, y: 0 }, pick), speed: 430 },
      { pts: line(pick, drop), event: spotHit(0), speed: 165, carry: "magnet" },
      { pts: quad(drop, { x: drop.x + 4, y: h - 60 }, land), event: spotHit(1) },
      { pts: line(land, { x: w, y: h }), event: spotHit(2), speed: 560 },
    ];
  }),
  Art: MagnetArt,
  sound: (step) => (step === 0 ? playClonk() : step === 1 ? playPop() : playKnock(420)),
  cheer: true,
};

/* ---------- The gear wheels ---------- */

/** The gears: the big ones' and the small one's radius (to the middle of the teeth) and teeth, and how far a tooth stands out. */
const GEAR = { big: 48, bigTeeth: 16, small: 24, smallTeeth: 8, tooth: 6 };
/** How far from a big gear's middle a thing riding on its teeth is. */
const GEAR_RIDE = GEAR.big + GEAR.tooth + BALL_R;

/** Where the three gears sit in a spot `w` wide: two big ones turning the same way, and the small one below that joins them. */
function gearsIn(w: number) {
  const a = { x: 74, y: 84 };
  const b = { x: w - 76, y: 96 };
  const half = Math.hypot(b.x - a.x, b.y - a.y) / 2;
  const lean = Math.atan2(b.y - a.y, b.x - a.x);
  const under = Math.sqrt((GEAR.big + GEAR.small) ** 2 - half ** 2);
  const small = { x: (a.x + b.x) / 2 - under * Math.sin(lean), y: (a.y + b.y) / 2 + under * Math.cos(lean) };
  return { a, b, small };
}

/** The angle (degrees) from `p` to `q`. */
const angleTo = (p: Pt, q: Pt) => (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;

/**
 * How far (degrees) the gear at `q`, with a tooth every `stepQ`, is turned so its gaps meet the teeth of the gear at
 * `p`, which stands at `turnP` with a tooth every `stepP`.
 */
function meshed(p: Pt, turnP: number, stepP: number, q: Pt, stepQ: number) {
  const along = angleTo(p, q);
  return along + 180 - (((turnP - along) / stepP) % 1) * stepQ - stepQ / 2;
}

/** A gear wheel's outline round 0, 0: `teeth` blunt teeth round the radius `r`. */
function gearPath(r: number, teeth: number) {
  const step = (2 * Math.PI) / teeth;
  const at = (a: number, d: number) => `${(d * Math.cos(a)).toFixed(1)} ${(d * Math.sin(a)).toFixed(1)}`;
  const tooth = (i: number) => {
    const a = i * step;
    return [at(a - step * 0.3, r - GEAR.tooth), at(a - step * 0.17, r + GEAR.tooth), at(a + step * 0.17, r + GEAR.tooth), at(a + step * 0.3, r - GEAR.tooth)];
  };
  return `M${Array.from({ length: teeth }, (_, i) => tooth(i).join(" L")).join(" L")} Z`;
}

/** One gear wheel round 0, 0, with round holes in it and its axle. */
const Gear = memo(function Gear({ r, teeth, fill, light }: { r: number; teeth: number; fill: string; light: string }) {
  const big = r > 30;
  return (
    <g>
      <path d={gearPath(r, teeth)} fill={fill} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <circle r={r - GEAR.tooth - 5} fill="none" stroke={light} strokeWidth="4" />
      {big &&
        Array.from({ length: 5 }, (_, i) => (
          <circle
            key={i}
            cx={(r * 0.5 * Math.cos((i * 2 * Math.PI) / 5)).toFixed(1)}
            cy={(r * 0.5 * Math.sin((i * 2 * Math.PI) / 5)).toFixed(1)}
            r="8"
            fill="#f7e7b0"
            stroke={INK}
            strokeWidth="3"
          />
        ))}
      <circle r={big ? 9 : 7} fill={PAINT.steel} stroke={INK} strokeWidth="3" />
      <circle r="2.5" fill={INK} />
    </g>
  );
});

/** Three gear wheels that turn each other while a thing rides over the two big ones. */
function GearsArt({ slot, layer, ages, angle }: SpotArtProps) {
  if (layer === "front") return null;
  const { a, b, small } = gearsIn(slotSize(slot).w);
  const bigStep = 360 / GEAR.bigTeeth;
  const smallStep = 360 / GEAR.smallTeeth;
  const turnA = angleTo(a, small);
  const turnSmall = meshed(a, turnA, bigStep, small, smallStep);
  const turnB = meshed(small, turnSmall, smallStep, b, bigStep);
  // `angle` already turns the way the things go on the wall; the spot's frame is mirrored with them.
  const deg = (angle * slot.dir * 180) / Math.PI;
  const wheels = [
    { at: small, r: GEAR.small, teeth: GEAR.smallTeeth, fill: PAINT.yellow, light: "#ffe08a", from: turnSmall, turn: (-deg * GEAR.bigTeeth) / GEAR.smallTeeth },
    { at: a, r: GEAR.big, teeth: GEAR.bigTeeth, fill: PAINT.orange, light: "#ffab7a", from: turnA, turn: deg },
    { at: b, r: GEAR.big, teeth: GEAR.bigTeeth, fill: "#3f88c5", light: "#8ec1ea", from: turnB, turn: deg },
  ];
  return (
    <g>
      <InSpot>
        {/* The steel plate their axles sit in */}
        <path d={`M${a.x} ${a.y} L${b.x} ${b.y} L${small.x} ${small.y} Z`} fill={PAINT.dark} stroke={INK} strokeWidth="32" strokeLinejoin="round" />
        <path d={`M${a.x} ${a.y} L${b.x} ${b.y} L${small.x} ${small.y} Z`} fill={PAINT.dark} stroke={PAINT.dark} strokeWidth="25" strokeLinejoin="round" />
      </InSpot>
      {wheels.map((wheel, i) => {
        const r = wheel.r + GEAR.tooth + 4;
        return (
          <SpotLayer
            key={i}
            layer="back"
            // Its turning dies away by itself after the last thing, over several seconds.
            rest={!anyStirring(ages.slice(0, 2))}
            box={{ x: wheel.at.x - r, y: wheel.at.y - r, w: 2 * r, h: 2 * r }}
            turn={{ deg: wheel.turn, x: wheel.at.x, y: wheel.at.y }}
          >
            <g transform={`translate(${wheel.at.x} ${wheel.at.y}) rotate(${wheel.from})`}>
              <Gear r={wheel.r} teeth={wheel.teeth} fill={wheel.fill} light={wheel.light} />
            </g>
          </SpotLayer>
        );
      })}
    </g>
  );
}

const GEARS_PART: SpotPart = {
  id: "gears",
  steps: 2,
  way: localWay((w, h) => {
    const { a, b } = gearsIn(w);
    // Over the first gear down to where the two rides cross, over the second and off it at its right shoulder.
    const lean = angleTo(a, b);
    const cross = (Math.acos(Math.hypot(b.x - a.x, b.y - a.y) / 2 / GEAR_RIDE) * 180) / Math.PI;
    const over = arc(a.x, a.y, GEAR_RIDE, -122, lean - cross);
    const on = arc(b.x, b.y, GEAR_RIDE, lean - 180 + cross, -38);
    const off = on[on.length - 1];
    return [
      { pts: line({ x: 0, y: 0 }, over[0]) },
      { pts: over, event: spotHit(0), speed: 290, spins: GEAR_RIDE },
      { pts: [over[over.length - 1], ...on], event: spotHit(1), speed: 290, spins: GEAR_RIDE },
      { pts: quad(off, { x: w - 1, y: off.y + 24 }, { x: w, y: h }), speed: 520 },
    ];
  }),
  Art: GearsArt,
  sound: playTick,
  cheer: true,
};

/* ---------- The tipper lorry ---------- */

/** Where a thing lies in the lorry's bed, and the hinge the bed tips round, in a spot `h` high. */
const bedIn = (h: number) => ({ lie: { x: 132, y: h - 30 - FLOOR }, hinge: { x: 208, y: h - 18 } });
/** The bed goes up by this much, this quickly, stays up and comes down again. */
const TIP = { deg: 40, up: 0.35, hold: 0.8, down: 0.7 };

/** How far the bed is tipped up, `age` seconds after it began. */
const tipAt = (age: number) => TIP.deg * (ramp(age, 0, TIP.up) - ramp(age, TIP.hold, TIP.down));

/** A wheel with a hub, round 0, 0. */
export function Tyre({ r }: { r: number }) {
  return (
    <g>
      <circle r={r} fill="#3a3f4d" stroke={INK} strokeWidth="3.5" />
      <circle r={r * 0.5} fill={PAINT.steel} stroke={INK} strokeWidth="3" />
      <circle r={r * 0.15} fill={INK} />
    </g>
  );
}

/** A tipper lorry: the thing drops into its bed, the bed tips up and the thing rolls out behind. */
function LorryArt({ slot, layer, ages: [landed, tipped] }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const { hinge } = bedIn(h);
  const sag = wobble(landed, 5, 18, 5);
  const bed = {
    layer,
    rest: !anyStirring([landed, tipped], TIP.hold + TIP.down + 0.1),
    box: { x: 58, y: h - 92, w: 172, h: 92 },
    turn: { deg: tipAt(tipped), x: hinge.x, y: hinge.y, dy: Math.max(0, sag) },
  } as const;
  if (layer === "back") {
    return (
      <g>
        <InSpot>
          <TrackRail a={{ x: 232, y: h }} b={{ x: w, y: h }} />
          {/* The chassis, the ram under the bed and the cab with its window and lamp */}
          <rect x="14" y={h - 16} width="204" height="13" rx="4" fill={PAINT.dark} stroke={INK} strokeWidth="3.5" />
          <path
            d={`M6 ${h - 4} V${h - 48} Q6 ${h - 56} 12 ${h - 62} L22 ${h - 92} Q24 ${h - 98} 31 ${h - 98} H56 Q62 ${h - 98} 62 ${h - 92} V${h - 4} Z`}
            fill={PAINT.yellow}
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d={`M19 ${h - 62} L28 ${h - 89} H52 V${h - 62} Z`} fill={PAINT.glass} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d={`M32 ${h - 70} l7 -13`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <circle cx="13" cy={h - 32} r="6" fill="#fff3b0" stroke={INK} strokeWidth="3" />
          <path d={`M50 ${h - 48} h-9`} stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </InSpot>
        <SpotLayer {...bed}>
          {/* The bed's far side, behind the thing in it */}
          <path d={`M66 ${h - 78} H216 L210 ${h - 24} H78 Z`} fill="#a8461a" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        </SpotLayer>
      </g>
    );
  }
  return (
    <g>
      <SpotLayer {...bed}>
        <path d={`M65 ${h - 56} H220 L212 ${h - 18} H78 Z`} fill={PAINT.orange} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d={`M104 ${h - 46} L106 ${h - 23} M143 ${h - 46} V${h - 23} M182 ${h - 46} L180 ${h - 23}`} stroke="#c9551a" strokeWidth="6" />
        <path d={`M75 ${h - 48} H208`} stroke="#ffb48a" strokeWidth="5" strokeLinecap="round" />
      </SpotLayer>
      <InSpot>
        {[44, 150, 192].map((u) => (
          <g key={u} transform={`translate(${u} ${h + 6})`}>
            <Tyre r={19} />
          </g>
        ))}
      </InSpot>
    </g>
  );
}

const LORRY_PART: SpotPart = {
  id: "lorry",
  steps: 2,
  way: localWay((w, h) => {
    const { lie, hinge } = bedIn(h);
    const settled = { x: lie.x + 8, y: lie.y };
    const out = { x: hinge.x + 16, y: hinge.y - 34 };
    return [
      { pts: quad({ x: 0, y: 0 }, { x: 104, y: 0 }, lie, 16) },
      { pts: line(lie, settled), event: spotHit(0), speed: 40 },
      { pts: quad(settled, { x: settled.x + 14, y: h - 96 }, out, 16), event: spotHit(1), speed: 260 },
      { pts: quad(out, { x: w - 12, y: h - 22 }, { x: w, y: h }), speed: 520 },
    ];
  }),
  Art: LorryArt,
  sound: (step) => (step === 0 ? playThump() : playLift(0.6, true)),
  cheer: true,
};

/* ---------- The excavator ---------- */

/** The excavator's arm: where it is joined to the house, its elbow, and the bucket's joint at its end. */
const ARM = { foot: { x: 78, y: 92 }, elbow: { x: 150, y: -44 }, hand: { x: 184, y: 30 } };
/** Where a thing lies in the bucket, seen from the bucket's joint. */
const SCOOPED = { x: -28, y: 14 };
/** The bucket turns by this much to let the thing fall, this quickly, stays open and curls up again. */
const POUR = { deg: -112, open: 0.28, hold: 0.8, close: 0.7 };

/** The excavator's bucket round its joint at 0, 0, curled up so it holds a thing; its side in front of the thing, or the rest behind it. */
function Bucket({ layer }: { layer: "back" | "front" }) {
  if (layer === "back") return <path d="M8 -4 L-58 2 L-50 40 Q-30 62 2 54 Q22 44 18 8 Z" fill="#8a5c00" stroke={INK} strokeWidth="4" strokeLinejoin="round" />;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-66 4 l-8 -16 l17 9 Z" fill="#f3f5f8" stroke={INK} strokeWidth="3" />
      <path d="M-66 4 L-34 22 L2 12 L14 -8 Q28 10 22 40 Q8 64 -24 62 Q-52 56 -66 4 Z" fill={PAINT.yellow} stroke={INK} strokeWidth="4" />
      <path d="M-46 30 Q-34 50 -14 52" fill="none" stroke="#ffe08a" strokeWidth="5" />
      <circle r="8" fill={PAINT.steel} stroke={INK} strokeWidth="3.5" />
    </g>
  );
}

/** An excavator holding its bucket out: the thing drops in, the bucket nods under it, turns over and lets it fall. */
function DiggerArt({ slot, layer, ages: [caught, poured] }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const { foot, elbow, hand } = ARM;
  const deg = POUR.deg * (ramp(poured, 0, POUR.open) - ramp(poured, POUR.hold, POUR.close)) + wobble(caught, -9, 15, 5);
  const bucket = (
    <SpotLayer
      layer={layer}
      rest={!anyStirring([caught, poured], 1.6)}
      box={{ x: hand.x - 84, y: hand.y - 84, w: 168, h: 168 }}
      turn={{ deg, x: hand.x, y: hand.y }}
    >
      <g transform={`translate(${hand.x} ${hand.y})`}>
        <Bucket layer={layer} />
      </g>
    </SpotLayer>
  );
  if (layer === "front") return bucket;
  return (
    <g>
      <InSpot>
        <TrackRail a={{ x: 0, y: 0 }} b={{ x: 46, y: 6 }} />
        <TrackRail a={{ x: hand.x - 8, y: h }} b={{ x: w, y: h }} />
        {/* Its crawler track, the turning house with the engine, and the cab */}
        <rect x="2" y={h - 12} width="118" height="36" rx="18" fill="#3a3f4d" stroke={INK} strokeWidth="4" />
        {[22, 48, 74, 100].map((u) => (
          <circle key={u} cx={u} cy={h + 6} r="8" fill={PAINT.steel} stroke={INK} strokeWidth="3" />
        ))}
        <path
          d={`M6 ${h - 16} V${h - 52} H92 Q104 ${h - 52} 106 ${h - 40} L108 ${h - 16} Z`}
          fill={PAINT.yellow}
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <rect x="12" y={h - 96} width="46" height="58" rx="7" fill={PAINT.yellow} stroke={INK} strokeWidth="4" />
        <rect x="20" y={h - 88} width="30" height="30" rx="4" fill={PAINT.glass} stroke={INK} strokeWidth="3" />
        <path d={`M28 ${h - 66} l10 -14`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        <path d={`M16 ${h - 26} H46`} stroke={PAINT.amber} strokeWidth="6" strokeLinecap="round" />
        {/* The arm in two pieces, with the ram that lifts it */}
        <line x1="98" y1={h - 46} x2="112" y2="34" stroke={INK} strokeWidth="12" strokeLinecap="round" />
        <line x1="98" y1={h - 46} x2="112" y2="34" stroke={PAINT.steel} strokeWidth="6" strokeLinecap="round" />
        <path
          d={`M${foot.x} ${foot.y} L${elbow.x} ${elbow.y} L${hand.x} ${hand.y}`}
          fill="none"
          stroke={INK}
          strokeWidth="27"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={`M${foot.x} ${foot.y} L${elbow.x} ${elbow.y} L${hand.x} ${hand.y}`}
          fill="none"
          stroke={PAINT.yellow}
          strokeWidth="20"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {[foot, elbow].map((p) => (
          <circle key={p.x} cx={p.x} cy={p.y} r="7" fill={PAINT.steel} stroke={INK} strokeWidth="3" />
        ))}
      </InSpot>
      {bucket}
    </g>
  );
}

const DIGGER_PART: SpotPart = {
  id: "digger",
  steps: 2,
  way: localWay((w, h) => {
    const lie = { x: ARM.hand.x + SCOOPED.x, y: ARM.hand.y + SCOOPED.y };
    const settled = { x: lie.x + 8, y: lie.y + 2 };
    const land = { x: settled.x + 20, y: h };
    return [
      { pts: line({ x: 0, y: 0 }, { x: 46, y: 6 }) },
      { pts: quad({ x: 46, y: 6 }, { x: lie.x - 24, y: -8 }, lie, 16) },
      { pts: line(lie, settled), event: spotHit(0), speed: 34 },
      { pts: quad(settled, { x: settled.x + 2, y: h - 40 }, land, 16), event: spotHit(1), speed: 300 },
      { pts: line(land, { x: w, y: h }), speed: 560 },
    ];
  }),
  Art: DiggerArt,
  sound: (step) => (step === 0 ? playClonk() : playCreak()),
};

/* ---------- The stacks of tyres ---------- */

/** One lying tyre: how wide and how thick; the stacks' middles, as shares of a spot's width, and how many tyres lie in each. */
const TYRE = { w: 82, h: 27, at: [0.2, 0.51, 0.82], count: [4, 3, 2] };
/** The top tyre of each stack is painted, as beside a race track, by how many lie in it. */
const TYRE_PAINTS = [PAINT.yellow, PAINT.red, "#3f88c5"];
/** How far a stack is squashed as a thing lands on it, and how it springs back (`wobble`'s speed and damping). */
const SQUASH = [0.26, 17, 5] as const;

/** Each stack's middle, and the height of its top and of the floor, in a spot `w` wide and `h` high. */
const stacksIn = (w: number, h: number) => TYRE.at.map((share, i) => ({ x: w * share, top: h + 52 - TYRE.count[i] * TYRE.h, floor: h + 52 }));

/** A stack of `count` tyres lying on each other, the lowest one's floor at 0. */
const TyreStack = memo(function TyreStack({ count }: { count: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const y = -(i + 1) * TYRE.h;
        // They lie a little askew, as if thrown there.
        const x = -TYRE.w / 2 + [0, 4, -3, 2][i];
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect
              width={TYRE.w}
              height={TYRE.h}
              rx="12"
              fill={i === count - 1 ? TYRE_PAINTS[count % 3] : i % 2 ? "#4d5366" : "#3a3f4d"}
              stroke={INK}
              strokeWidth="3.5"
            />
            {[14, 27, 40, 53, 66].map((u) => (
              <path
                key={u}
                d={`M${u - 3} 8 l6 6 l-6 6`}
                fill="none"
                stroke={i === count - 1 ? INK : "#7b839a"}
                strokeOpacity={i === count - 1 ? 0.45 : 1}
                strokeWidth="3.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            <path d={`M14 5 H${TYRE.w - 14}`} stroke={i === count - 1 ? "#fff" : "#8d96ad"} strokeOpacity="0.7" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
});

/** Three stacks of old tyres, each lower than the one before, that squash and spring as a thing bounces down them. */
function TyresArt({ slot, layer, ages }: SpotArtProps) {
  if (layer === "front") return null;
  const { w, h } = slotSize(slot);
  const rest = !anyStirring(ages.slice(0, TYRE.at.length), 1.2);
  return (
    <g>
      {stacksIn(w, h).map((stack, i) => (
        <SpotLayer
          key={i}
          layer="back"
          rest={rest}
          box={{ x: stack.x - TYRE.w / 2 - 6, y: stack.top - 6, w: TYRE.w + 14, h: stack.floor - stack.top + 10 }}
          turn={{ deg: 0, x: stack.x, y: stack.floor, sy: 1 - wobble(ages[i], ...SQUASH) }}
        >
          <g transform={`translate(${stack.x} ${stack.floor})`}>
            <TyreStack count={TYRE.count[i]} />
          </g>
        </SpotLayer>
      ))}
    </g>
  );
}

const TYRES_PART: SpotPart = {
  id: "tyres",
  steps: 3,
  way: localWay((w, h) => {
    const on = stacksIn(w, h).map((stack) => ({ x: stack.x, y: stack.top - FLOOR }));
    const hop = (a: Pt, b: Pt, up: number) => quad(a, { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - up }, b, 16);
    return [
      { pts: quad({ x: 0, y: 0 }, { x: on[0].x - 6, y: 0 }, on[0]), speed: 520 },
      { pts: hop(on[0], on[1], 84), event: spotHit(0), speed: 570 },
      { pts: hop(on[1], on[2], 76), event: spotHit(1), speed: 570 },
      { pts: hop(on[2], { x: w, y: h }, 50), event: spotHit(2), speed: 560 },
    ];
  }),
  Art: TyresArt,
  sound: playBoing,
  cheer: true,
};

/* ---------- The scissor lift ---------- */

/** The scissor lift: how many steps it goes down in, its platform, where a thing stands on it, and its folding arms. */
const LIFT = { steps: 4, x0: 34, x1: 152, stand: 92, plate: 13, arm: 96, crosses: 3, step: 0.1 };
/** After its last step it waits a moment, then goes back up. */
const LIFT_BACK = { wait: 0.55, seconds: 0.8 };

/** How far down the platform is, as a share of its whole way, from the ages of its steps. */
function liftDown(ages: number[]) {
  const last = LIFT.steps - 1;
  // All at once is no ride but the whole run dancing: it only nods.
  if (ages[0] === ages[last]) return Math.max(0, wobble(ages[0], 0.07, 14, 4));
  // The step it made last is the youngest.
  const step = ages.indexOf(Math.min(...ages));
  const down = (step + ramp(ages[step], 0, LIFT.step)) / LIFT.steps;
  return step === last ? down * (1 - ramp(ages[last], LIFT_BACK.wait, LIFT_BACK.seconds)) : down;
}

/** A scissor lift: the thing rolls onto its platform and goes down with it, knock by knock, while its arms fold up. */
function LiftArt({ slot, layer, ages }: SpotArtProps) {
  if (layer === "front") return null;
  const { w, h } = slotSize(slot);
  const top = FLOOR + h * liftDown(ages.slice(0, LIFT.steps));
  const base = h + 46;
  const cross = (base - top - LIFT.plate) / LIFT.crosses;
  const half = Math.sqrt(LIFT.arm ** 2 - cross ** 2) / 2;
  const mid = (LIFT.x0 + LIFT.x1) / 2;
  const arms = (slant: 1 | -1) =>
    Array.from({ length: LIFT.crosses }, (_, i) => {
      const y = top + LIFT.plate + i * cross;
      return `M${mid - slant * half} ${y} L${mid + slant * half} ${y + cross}`;
    }).join(" ");
  return (
    <g>
      <InSpot>
        <TrackRail a={{ x: 0, y: 0 }} b={{ x: LIFT.x0 - 16, y: 0 }} />
        <TrackRail a={{ x: LIFT.x1 + 18, y: h }} b={{ x: w, y: h }} />
        <rect x={LIFT.x0 - 4} y={base} width={LIFT.x1 - LIFT.x0 + 8} height="11" rx="5" fill={PAINT.dark} stroke={INK} strokeWidth="3.5" />
      </InSpot>
      <SpotLayer
        layer="back"
        rest={!anyStirring(ages.slice(0, LIFT.steps), LIFT_BACK.wait + LIFT_BACK.seconds + 0.2)}
        box={{ x: LIFT.x0 - 8, y: FLOOR - 52, w: LIFT.x1 - LIFT.x0 + 16, h: base - FLOOR + 54 }}
      >
        {/* The folding arms, the ones behind darker */}
        <path d={arms(-1)} stroke={INK} strokeWidth="13" strokeLinecap="round" />
        <path d={arms(-1)} stroke={PAINT.amber} strokeWidth="7" strokeLinecap="round" />
        <path d={arms(1)} stroke={INK} strokeWidth="13" strokeLinecap="round" />
        <path d={arms(1)} stroke={PAINT.yellow} strokeWidth="7" strokeLinecap="round" />
        {Array.from({ length: LIFT.crosses }, (_, i) => (
          <circle key={i} cx={mid} cy={top + LIFT.plate + (i + 0.5) * cross} r="5" fill={PAINT.steel} stroke={INK} strokeWidth="2.5" />
        ))}
        {/* The platform with its railing behind the thing, open where it rolls on and off */}
        <path
          d={`M${LIFT.x0 + 22} ${top} V${top - 44} H${LIFT.x1 - 22} V${top} M${LIFT.x0 + 22} ${top - 22} H${LIFT.x1 - 22}`}
          fill="none"
          stroke={INK}
          strokeWidth="9"
          strokeLinejoin="round"
        />
        <path
          d={`M${LIFT.x0 + 22} ${top} V${top - 44} H${LIFT.x1 - 22} V${top} M${LIFT.x0 + 22} ${top - 22} H${LIFT.x1 - 22}`}
          fill="none"
          stroke={PAINT.orange}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <rect x={LIFT.x0} y={top} width={LIFT.x1 - LIFT.x0} height={LIFT.plate} rx="4" fill={PAINT.orange} stroke={INK} strokeWidth="3.5" />
        <path d={`M${LIFT.x0 + 8} ${top + 4.5} H${LIFT.x1 - 8}`} stroke="#ffb48a" strokeWidth="3" strokeLinecap="round" />
      </SpotLayer>
    </g>
  );
}

const LIFT_PART: SpotPart = {
  id: "lift",
  steps: LIFT.steps,
  way: localWay((w, h) => {
    const stand = (i: number, on = 0): Pt => ({ x: LIFT.stand + 3 * (i + on), y: (h * i) / LIFT.steps });
    return [
      { pts: line({ x: 0, y: 0 }, stand(0)) },
      // Down a step at once, then a breath on it: so the platform and whatever rolls at its own pace stay together.
      ...Array.from({ length: LIFT.steps }, (_, i) => [
        { pts: line(stand(i), { x: stand(i).x, y: stand(i + 1).y }), event: spotHit(i), speed: h / LIFT.steps / LIFT.step },
        { pts: line({ x: stand(i).x, y: stand(i + 1).y }, stand(i + 1)), speed: 42 },
      ]).flat(),
      { pts: line(stand(LIFT.steps), { x: w, y: h }), speed: 560 },
    ];
  }),
  Art: LiftArt,
  sound: (step) => playKnock(760 - 110 * step),
};

/** The building site's parts, in the order a tap changes them. */
export const SITE_SPOTS: SpotPart[] = [DIGGER_PART, GEARS_PART, MAGNET_PART, TYRES_PART, LORRY_PART, LIFT_PART];
