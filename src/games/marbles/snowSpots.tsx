// The snow run's own parts for its spots: three ice floes in a pool, an igloo the thing falls into, a snowdrift it digs
// through like a mole, a seal that tosses it, a sledge that carries it and a big snowflake that turns under it. Each is
// laid out in the spot's own frame (`localWay`), its way and its drawing from the same numbers. The snow world's shared
// colours and small motions are here too; its stations (`snowStations.tsx`) use them.

import { memo } from "react";
import { playBoing, playClimbNote, playPop, playPuff, playSleigh, playSplash, playThump, playTwinkle } from "@/lib/sfx";
import { decay, wobble, wobbleSeconds } from "./level";
import { arc, BALL_R, line, type Pt, quad } from "./path";
import { InSpot, SpotLayer } from "./spotParts";
import { localWay, type Part, type Slot, slotSize, spotHit } from "./track";
import { anyStirring, SETTLED_S, stirring } from "./trackPieces";
import { sample } from "./trackStretches";
import { INK, type SpotArtProps, type SpotPart } from "./trackTheme";

/** Fresh snow, and the soft blue shade on it. */
export const SNOW = "#fbfdff";
export const SHADE = "#d6e9f7";
/** Ice: its body, its lit edge, and the cold water under it. */
export const ICE = "#9fd3f5";
export const ICE_LIGHT = "#dff3fe";
export const WATER = "#2b86c9";
/** Warm colours that stand out from all the white: sledge red, beak orange, window yellow, pole wood. */
export const RED = "#e63946";
export const ORANGE = "#ff8c42";
export const YELLOW = "#ffd23f";
export const WOOD = "#c98a4b";

/** How fast a thing flies in an arc from one thing to the next here: evenly, so a hop isn't slower than the rows round it. */
export const HOP_SPEED = 480;

/** How fast it leaves a thing: as quick as a ball that rolled down there, or it would crawl along the next row. */
export const OFF_SPEED = 680;

/** 0 before `a`, 1 after `b`, and smoothly from one to the other between them. */
export const ease = (x: number, a: number, b: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Up within `rise` seconds of a hit, held until `hold`, and back down by `end`: 0 at rest. */
export const upAndBack = (age: number, rise: number, hold: number, end: number) => (age < 0 ? 0 : ease(age, 0, rise) * (1 - ease(age, hold, end)));

/** Seconds a carrier (the sledge, the crystal lift) waits where it let its rider off, and by when it is back at its start. */
const CARRIER_BACK = { from: 0.35, to: 1.5 };
/** The longest ride of any thing, the heavy iron one's: a ride nobody ended within this is over. */
const RIDE_MAX_S = 2.6;

/**
 * Where the empty carrier of a ride stands, from 0 (where things get on) to 1 (where they get off), `on` seconds after
 * one got on and `off` seconds after one got off; null while a thing rides it, since the world's `Carrier` draws it then.
 */
export function emptyCarrier(on: number, off: number): number | null {
  // Both at once is no ride but the song's dance, which stirs every step.
  if (Math.abs(on - off) < 0.2) return 0;
  if (on < off) return on < RIDE_MAX_S ? null : 0;
  return 1 - ease(off, CARRIER_BACK.from, CARRIER_BACK.to);
}

/** Whether the empty carrier lies still at its start. */
export const carrierStill = (on: number, off: number) => !stirring(on, RIDE_MAX_S) && !stirring(off, CARRIER_BACK.to);

/** A puff of snow thrown up round `x`, `y`, `age` seconds ago: five little balls flying apart and fading. */
export function SnowPuff({ x, y, age, size = 1 }: { x: number; y: number; age: number; size?: number }) {
  if (age < 0 || age > PUFF_S) return null;
  const k = age / PUFF_S;
  return (
    <g opacity={1 - k * k} fill={SNOW} stroke="#9cc4e2" strokeWidth="2" pointerEvents="none">
      {[-2, -1, 0, 1, 2].map((i) => (
        <circle
          key={i}
          cx={x + i * 22 * size * Math.sqrt(k)}
          cy={y - (46 - 9 * Math.abs(i)) * size * Math.sin(Math.PI * Math.min(1, k * 1.15))}
          r={(8 - Math.abs(i) + 4 * k) * size}
        />
      ))}
    </g>
  );
}
/** How long a puff of snow flies. */
export const PUFF_S = 0.7;

/** A way as an SVG path, `down` under the things' middle. */
const under = (pts: Pt[], down: number) => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${(p.y + down).toFixed(1)}`).join(" ");

/* ---------- Three ice floes ---------- */

/** The pool's surface lies this far under the way out, each floe's top this far above the water; half a floe's width. */
const FLOE = { water: 16, above: 15, half: 34, at: [0.2, 0.49, 0.78] };
/** How a floe dips as a thing lands on it: how deep, how fast it bobs, how quickly it calms down. */
const FLOE_BOB = [16, 8, 2] as const;
/** How far a thing goes down with the floe before it hops on, and how fast. */
const FLOE_DIP = { down: 9, speed: 100 };

/** Where the thing's middle is as it lands on floe `i`. */
const onFloe = (i: number, w: number, h: number): Pt => ({ x: w * FLOE.at[i], y: h + FLOE.water - FLOE.above - BALL_R });

const floesWay = localWay((w, h) => {
  const parts: Part[] = [];
  let at: Pt = { x: 0, y: 0 };
  FLOE.at.forEach((_, i) => {
    const land = onFloe(i, w, h);
    const dipped = { x: land.x + 5, y: land.y + FLOE_DIP.down };
    parts.push({
      pts: i ? quad(at, { x: (at.x + land.x) / 2, y: land.y - 130 }, land, 18) : quad(at, { x: land.x * 0.95, y: -6 }, land, 14),
      speed: HOP_SPEED,
    });
    parts.push({ pts: line(land, dipped, 4), event: spotHit(i), speed: FLOE_DIP.speed });
    at = dipped;
  });
  parts.push({ pts: quad(at, { x: (at.x + w) / 2, y: h - 110 }, { x: w, y: h }, 16), speed: OFF_SPEED });
  return parts;
});

/** One ice floe round `x`, its top at 0: a white top on a thick block of ice. */
const Floe = memo(function Floe({ x, y, flip }: { x: number; y: number; flip: boolean }) {
  const s = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} 1)`} strokeLinejoin="round">
      <path d={`M${-FLOE.half} 2 L${FLOE.half} 2 L${FLOE.half - 7} 22 L12 38 L-14 33 L${-FLOE.half + 8} 20 Z`} fill="#bfe6fb" stroke={INK} strokeWidth="3" />
      <path d={`M-14 33 L-8 12 L12 38 M-8 12 L${FLOE.half - 7} 22`} fill="none" stroke="#fff" strokeWidth="2.5" opacity="0.8" />
      <path
        d={`M${-FLOE.half} 0 Q${-FLOE.half} -5 ${-FLOE.half + 8} -5 H${FLOE.half - 8} Q${FLOE.half} -5 ${FLOE.half} 0 Q${FLOE.half} 9 18 8 Q8 14 -4 8 Q-20 12 ${-FLOE.half} 0 Z`}
        fill={SNOW}
        stroke={INK}
        strokeWidth="3"
      />
    </g>
  );
});

/** Three ice floes in a pool, each dipping and bobbing as a thing hops onto it. */
function FloesArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const top = h + FLOE.water;
  const foot = h + 54;
  const wave = `M9 ${top} q 11 -7 22 0 t 22 0 t 22 0 t 22 0 t 22 0 t 22 0 t 22 0 t 22 0 t 22 0 t 22 0`;
  if (layer === "front") {
    // The water in front of the floes, so they swim in it.
    return (
      <InSpot>
        <path d={`M12 ${top + 3} H${w - 12} V${foot - 14} Q${w - 12} ${foot} ${w - 26} ${foot} H26 Q12 ${foot} 12 ${foot - 14} Z`} fill={WATER} opacity="0.5" />
        <path
          d={`M26 ${top + 22} q 8 -5 16 0 M${w * 0.62} ${top + 28} q 8 -5 16 0`}
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.7"
        />
      </InSpot>
    );
  }
  const rest = !anyStirring(ages.slice(0, FLOE.at.length), wobbleSeconds(FLOE_BOB[2]));
  return (
    <>
      <InSpot>
        {/* The pool in its basin of ice, with the bank the thing comes from */}
        <path
          d={`M0 30 Q16 30 14 48 L8 ${h * 0.6} L12 ${top - 8} V${foot - 14} Q12 ${foot} 26 ${foot} H${w - 26} Q${w - 12} ${foot} ${w - 12} ${foot - 14} V${top + 4} H${w} V${foot + 5} Q${w} ${foot + 6} ${w - 14} ${foot + 6} H14 Q0 ${foot + 6} 0 ${foot - 8} Z`}
          fill={ICE}
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d={`M12 ${top} H${w - 12} V${foot - 14} Q${w - 12} ${foot} ${w - 26} ${foot} H26 Q12 ${foot} 12 ${foot - 14} Z`} fill={WATER} />
        <path d={wave} fill="none" stroke="#bfe6fb" strokeWidth="4" strokeLinecap="round" />
      </InSpot>
      {FLOE.at.map((_, i) => {
        const x = w * FLOE.at[i];
        const y = top - FLOE.above;
        const age = ages[i];
        return (
          <SpotLayer
            key={i}
            layer="back"
            rest={rest}
            box={{ x: x - 44, y: y - 14, w: 88, h: 64 }}
            turn={{ deg: wobble(age, 8, FLOE_BOB[1] * 0.8, FLOE_BOB[2]), x, y: y + 12, dy: wobble(age, ...FLOE_BOB) }}
          >
            <Floe x={x} y={y + 5} flip={i === 1} />
          </SpotLayer>
        );
      })}
      {FLOE.at.map((_, i) => {
        const age = ages[i];
        if (age > DROPS_S) return null;
        const x = w * FLOE.at[i];
        return (
          <SpotLayer key={i} layer="back" rest={!stirring(age, DROPS_S)} box={{ x: x - 64, y: top - 60, w: 128, h: 70 }}>
            <Drops x={x} y={top} age={age} />
          </SpotLayer>
        );
      })}
    </>
  );
}

/** How long splashed drops fly. */
export const DROPS_S = 0.6;

/** Drops of water splashing up to both sides of `x` from the surface at `y`. */
export function Drops({ x, y, age, reach = 40 }: { x: number; y: number; age: number; reach?: number }) {
  if (age < 0 || age > DROPS_S) return null;
  const k = age / DROPS_S;
  return (
    <g fill="#7cc4f0" stroke={INK} strokeWidth="1.5" opacity={1 - k ** 3}>
      {[-1, -0.65, 0.65, 1].map((side) => (
        <circle key={side} cx={x + side * (reach * 0.7 + reach * 0.75 * k)} cy={y - (52 - 26 * Math.abs(side)) * 4 * k * (1 - k)} r={side % 1 ? 5 : 4} />
      ))}
    </g>
  );
}

const FLOES: SpotPart = {
  id: "floes",
  steps: FLOE.at.length,
  way: floesWay,
  Art: FloesArt,
  sound: (step) => (step ? playClimbNote(step * 2) : playSplash()),
};

/* ---------- The igloo ---------- */

/** The igloo's middle (as a share of the spot's width), its half width and height, the smoke hole on its roof and its way out. */
const IGLOO = { at: 0.46, rx: 104, ry: 112, hole: 31, rim: 22, mouth: 24 };
/** How an igloo shakes as something falls into it. */
const IGLOO_SHAKE = [0.06, 22, 5] as const;

/** Where the igloo stands in a spot: its middle, the ground and its top. */
const iglooIn = (w: number, h: number) => ({ x: w * IGLOO.at, ground: h + BALL_R + 1, top: h + BALL_R + 1 - IGLOO.ry });

const iglooWay = localWay((w, h) => {
  const { x, top } = iglooIn(w, h);
  const rim = { x, y: top - IGLOO.rim - 4 };
  const out = { x: w - IGLOO.mouth - BALL_R, y: h };
  return [
    { pts: quad({ x: 0, y: 0 }, { x: x * 0.62, y: -78 }, rim, 18), speed: HOP_SPEED },
    {
      pts: [...line(rim, { x: x + 4, y: h - 12 }), ...quad({ x: x + 4, y: h - 12 }, { x: x + 8, y: h }, out).slice(1)],
      event: spotHit(0),
      speed: 330,
      inside: true,
    },
    { pts: line(out, { x: w, y: h }), event: spotHit(1), speed: OFF_SPEED },
  ];
});

/** The igloo from outside: blocks of snow, its smoke hole on top and its way out to the right. */
const Igloo = memo(function Igloo({ w, h }: { w: number; h: number }) {
  const { x, ground, top } = iglooIn(w, h);
  const { rx, ry, hole, rim } = IGLOO;
  const door = w - IGLOO.mouth;
  /** Half the igloo's width `up` above the ground. */
  const half = (up: number) => rx * Math.sqrt(Math.max(0, 1 - (up / ry) ** 2));
  const rows = [26, 52, 78];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* The smoke hole's ring of blocks */}
      <path d={`M${x - hole} ${top - rim + 2} H${x + hole} V${top + 14} H${x - hole} Z`} fill={ICE_LIGHT} stroke={INK} strokeWidth="3.5" />
      <path d={`M${x - hole / 3} ${top - rim + 4} V${top} M${x + hole / 3} ${top - rim + 4} V${top}`} stroke="#8fc1e6" strokeWidth="3" />
      <path d={`M${x - rx} ${ground} A${rx} ${ry} 0 0 1 ${x + rx} ${ground} Z`} fill="#eef8ff" stroke={INK} strokeWidth="4" />
      {/* Shade on its right side */}
      <path
        d={`M${x + 30} ${ground - ry * 0.95} A${rx} ${ry} 0 0 1 ${x + rx - 3} ${ground - 2} H${x + rx - 34} Q${x + rx - 36} ${ground - ry * 0.6} ${x + 30} ${ground - ry * 0.95} Z`}
        fill={SHADE}
      />
      <g fill="none" stroke="#8fc1e6" strokeWidth="3">
        {rows.map((up) => (
          <path key={up} d={`M${x - half(up) + 3} ${ground - up} Q${x} ${ground - up - 9} ${x + half(up) - 3} ${ground - up}`} />
        ))}
        {rows.concat(104).map((up, row) => {
          const from = row ? rows[row - 1] : 0;
          const n = 4 - row;
          return Array.from({ length: n }, (_, i) => {
            const at = ((i + (row % 2 ? 0.9 : 0.5)) / n - 0.5) * 2 * half(up) * 0.92;
            return <path key={`${up}${i}`} d={`M${x + at} ${ground - from - (from ? 8 : 0)} L${x + at * 0.97} ${ground - up - 4}`} />;
          });
        })}
      </g>
      {/* The way out: a short vault of blocks, seen from the side */}
      <path
        d={`M${x + 62} ${ground} V${ground - 46} Q${x + 64} ${ground - 60} ${x + 84} ${ground - 60} H${door} V${ground} Z`}
        fill={ICE_LIGHT}
        stroke={INK}
        strokeWidth="4"
      />
      <path d={`M${door - 24} ${ground - 58} V${ground - 2} M${x + 66} ${ground - 30} H${door - 2}`} stroke="#8fc1e6" strokeWidth="3" />
      <path d={`M${x + 68} ${ground - 58} Q${(x + door) / 2 + 30} ${ground - 74} ${door + 4} ${ground - 58}`} fill="none" stroke={SNOW} strokeWidth="9" />
      {/* Light on its left */}
      <path d={`M${x - rx + 14} ${ground - 30} Q${x - rx + 18} ${ground - 66} ${x - 56} ${ground - 88}`} fill="none" stroke="#fff" strokeWidth="7" />
    </g>
  );
});

/** The igloo: a thing falls in through its smoke hole, its window glows while it is inside, and it rolls out with a puff. */
function IglooArt({ slot, layer, ages: [into, out] }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const { x, ground } = iglooIn(w, h);
  const door = w - IGLOO.mouth;
  if (layer === "back") {
    return (
      <InSpot>
        {/* The dark inside, seen in the way out and in the smoke hole */}
        <ellipse cx={door} cy={ground - 29} rx="10" ry="29" fill="#24508a" stroke={INK} strokeWidth="3.5" />
        <path
          d={`M4 ${ground + 2} Q30 ${ground - 8} ${x} ${ground - 2} T${w} ${ground + 1} V${h + 44} Q${w} ${h + 58} ${w - 16} ${h + 58} H16 Q0 ${h + 58} 0 ${h + 44} Z`}
          fill={SNOW}
          stroke={SHADE}
          strokeWidth="3"
        />
      </InSpot>
    );
  }
  const rest = !stirring(into, 2.5) && !stirring(out, 1.5);
  const inside = into < out;
  // Lit from the moment something falls in until it has rolled out (or a while after, if nothing ever does).
  const lit = ease(into, 0, 0.12) * (inside ? 1 - ease(into, 1.6, 2.4) : 1 - ease(out, 0.1, 0.9)) * (into < SETTLED_S ? 1 : 0);
  const win = { x: x - 42, y: ground - 42 };
  return (
    <>
      <SpotLayer
        layer="front"
        rest={rest}
        box={{ x: -8, y: -8, w: w + 16, h: ground + 16 }}
        turn={{ deg: 0, x, y: ground, scale: 1 + wobble(into, ...IGLOO_SHAKE) + wobble(out, 0.03, 20, 6) }}
      >
        <Igloo w={w} h={h} />
        <circle cx={win.x} cy={win.y} r="21" fill="#2f5f9e" stroke={INK} strokeWidth="4" />
        <path d={`M${win.x - 20} ${win.y} h40 M${win.x} ${win.y - 20} v40`} stroke={INK} strokeWidth="4" />
      </SpotLayer>
      {/* The warm light in its window */}
      <SpotLayer layer="front" rest={rest} fade={lit} box={{ x: win.x - 46, y: win.y - 46, w: 92, h: 92 }}>
        <circle cx={win.x} cy={win.y} r="42" fill={YELLOW} opacity="0.28" />
        <circle cx={win.x} cy={win.y} r="31" fill={YELLOW} opacity="0.4" />
        <circle cx={win.x} cy={win.y} r="21" fill="#ffe27a" stroke={INK} strokeWidth="4" />
        <path d={`M${win.x - 20} ${win.y} h40 M${win.x} ${win.y - 20} v40`} stroke="#b5651d" strokeWidth="4" />
      </SpotLayer>
      <SpotLayer layer="front" rest={rest} box={{ x: w - 80, y: h - 50, w: 110, h: 84 }}>
        <SnowPuff x={door + 6} y={ground - 4} age={out} size={0.8} />
      </SpotLayer>
      <SpotLayer layer="front" rest={rest} box={{ x: x - 70, y: -50, w: 140, h: 90 }}>
        <SnowPuff x={x} y={ground - IGLOO.ry - IGLOO.rim} age={into} size={0.8} />
      </SpotLayer>
    </>
  );
}

const IGLOO_PART: SpotPart = { id: "igloo", steps: 2, way: iglooWay, Art: IglooArt, sound: (step) => (step ? playPop() : playPuff()), cheer: true };

/* ---------- The snowdrift ---------- */

/** Where the thing dives into the drift, where the snow bulges over it as it digs on, and where it comes out (shares of the width). */
const DRIFT = { dive: 0.27, bulges: [0.47, 0.68], out: 0.86, high: 30, wide: 24 };

/** The drift's surface at `u`: a high heap under the way in, running out flat to the way out. */
const driftTop = (u: number, w: number, h: number) => {
  const k = u / w;
  return h + BALL_R - (h - 32) * decay(((k - 0.25) / 0.36) ** 2) * (k > 0.8 ? 1 - ease(k, 0.8, 1) : 1);
};

const driftWay = localWay((w, h) => {
  const at = (k: number, deep: number): Pt => ({ x: w * k, y: Math.min(h, driftTop(w * k, w, h) + deep) });
  const dive = at(DRIFT.dive, -6);
  const stops = [dive, at(DRIFT.bulges[0], 26), at(DRIFT.bulges[1], 24), at(DRIFT.out, 10)];
  return [
    { pts: quad({ x: 0, y: 0 }, { x: dive.x * 0.75, y: -90 }, dive, 18), speed: HOP_SPEED },
    ...stops.slice(1).map((to, i): Part => ({ pts: line(stops[i], to, 10), event: spotHit(i), speed: 300, inside: true })),
    { pts: quad(stops[3], { x: w * 0.93, y: h - 46 }, { x: w, y: h }, 10), event: spotHit(3), speed: OFF_SPEED },
  ];
});

/** A little flag stuck into the snow at `x`, `y`. */
const Flag = ({ x, y, color, lean }: { x: number; y: number; color: string; lean: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${lean})`} strokeLinejoin="round">
    <line y1="8" y2="-44" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <path d="M0 -44 L28 -34 L0 -23 Z" fill={color} stroke={INK} strokeWidth="3" />
  </g>
);

/** The snowdrift: a thing dives in with a puff, the snow bulges over it as it digs on and lifts the flags, and out it pops. */
function DriftArt({ slot, layer, ages }: SpotArtProps) {
  if (layer === "back") return null;
  const { w, h } = slotSize(slot);
  const [dive, first, second, out] = ages;
  const rest = !anyStirring([dive, first, second, out], 1.2);
  const bulge = (age: number) => DRIFT.high * upAndBack(age, 0.14, 0.18, 0.75);
  const marks = [
    { k: DRIFT.dive, up: -wobble(dive, 22, 9, 4) },
    { k: DRIFT.bulges[0], up: bulge(first) },
    { k: DRIFT.bulges[1], up: bulge(second) },
    { k: DRIFT.out, up: -wobble(out, 10, 10, 5) },
  ];
  const top = (u: number) => driftTop(u, w, h) - marks.reduce((sum, { k, up }) => sum + up * decay(((u - k * w) / DRIFT.wide) ** 2), 0);
  const pts = sample(54, (k) => ({ x: k * w, y: top(k * w) }));
  const line0 = under(pts, 0);
  const foot = h + 58;
  const crest = DRIFT.dive * w;
  return (
    <>
      <SpotLayer layer="front" rest={rest} box={{ x: -6, y: -40, w: w + 12, h: foot + 46 }}>
        {DRIFT.bulges.map((k, i) => (
          <Flag key={k} x={k * w + 6} y={top(k * w + 6)} color={i ? YELLOW : RED} lean={6 + wobble(i ? second : first, 22, 13, 4)} />
        ))}
        <path
          d={`${line0} V${foot - 14} Q${w} ${foot} ${w - 16} ${foot} H16 Q0 ${foot} 0 ${foot - 14} Z`}
          fill={SNOW}
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Soft blue hollows that follow the surface */}
        <path d={under(pts.slice(26, 50), 26)} fill="none" stroke={SHADE} strokeWidth="9" strokeLinecap="round" />
        <path d={under(pts.slice(3, 24), 40)} fill="none" stroke={SHADE} strokeWidth="11" strokeLinecap="round" />
        <path d={`M${w * 0.12} ${h + 18} Q${w * 0.35} ${h - 12} ${w * 0.56} ${h + 22}`} fill="none" stroke={SHADE} strokeWidth="10" strokeLinecap="round" />
        {/* The hole it dives into, half filled again */}
        <path
          d={`M${crest - 24} ${top(crest - 24) + 5} Q${crest} ${top(crest) + 22} ${crest + 24} ${top(crest + 24) + 5}`}
          fill="none"
          stroke="#9cc4e2"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </SpotLayer>
      <SpotLayer layer="front" rest={rest} box={{ x: crest - 80, y: -50, w: 160, h: 110 }}>
        <SnowPuff x={crest} y={driftTop(crest, w, h) + 4} age={dive} size={1.1} />
      </SpotLayer>
      <SpotLayer layer="front" rest={rest} box={{ x: w * DRIFT.out - 70, y: h - 70, w: 130, h: 110 }}>
        <SnowPuff x={w * DRIFT.out} y={h + 14} age={out} />
      </SpotLayer>
    </>
  );
}

const DRIFT_PART: SpotPart = {
  id: "drift",
  steps: 4,
  way: driftWay,
  Art: DriftArt,
  sound: (step) => (step === 0 ? playPuff() : step === 3 ? playPop() : playClimbNote(step + 1)),
};

/* ---------- The seal ---------- */

/** Where the seal's nose points up to, from the spot's left edge and above its way out, and how far it gives under a thing. */
const NOSE = { x: 92, up: 52, dip: 12 };
/** How the seal's neck gives as a thing lands on its nose, and its flippers' clapping. */
const NOD = [0.17, 8.6, 2.6] as const;
const CLAP = [44, 11, 1.7] as const;

const sealWay = localWay((w, h) => {
  const nose = { x: NOSE.x, y: h - NOSE.up - BALL_R - 2 };
  const low = { x: nose.x + 2, y: nose.y + NOSE.dip };
  return [
    { pts: quad({ x: 0, y: 0 }, { x: nose.x * 0.85, y: -24 }, nose, 16), speed: HOP_SPEED },
    { pts: line(nose, low, 4), event: spotHit(), speed: 100 },
    { pts: quad(low, { x: w * 0.62, y: -190 }, { x: w, y: h }, 26), speed: HOP_SPEED * 1.2 },
  ];
});

const SEAL = "#8d9bb0";
const SEAL_LIGHT = "#c9d3df";

/** The seal's body lying on its block of ice, tail up at the right, drawn round its neck at 0, 0. */
const SealBody = memo(function SealBody({ w, h }: { w: number; h: number }) {
  const g = h + 34;
  const tail = w - 34;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path
        d={`M6 ${g + 4} Q8 ${g - 4} 24 ${g - 4} H${w - 26} Q${w - 8} ${g - 4} ${w - 6} ${g + 6} L${w - 16} ${h + 54} Q${w - 18} ${h + 58} ${w - 26} ${h + 58} H26 Q18 ${h + 58} 16 ${h + 54} Z`}
        fill={ICE}
        stroke={INK}
        strokeWidth="3.5"
      />
      <path d={`M14 ${g + 2} H${w - 16}`} stroke={SNOW} strokeWidth="8" />
      {/* Tail fins, then the body */}
      <path
        d={`M${tail - 18} ${g - 24} Q${tail - 6} ${g - 62} ${tail + 8} ${g - 64} Q${tail + 6} ${g - 46} ${tail + 4} ${g - 40} Q${tail + 18} ${g - 50} ${tail + 28} ${g - 42} Q${tail + 18} ${g - 18} ${tail - 14} ${g - 8} Z`}
        fill={SEAL}
        stroke={INK}
        strokeWidth="3.5"
      />
      <path
        d={`M${NOSE.x - 12} ${h - 2} Q${NOSE.x - 24} ${g - 18} ${NOSE.x - 20} ${g - 5} H${tail - 24} Q${tail} ${g - 8} ${tail + 2} ${g - 24} Q${tail - 24} ${g - 24} ${NOSE.x + 88} ${g - 46} Q${NOSE.x + 46} ${g - 72} ${NOSE.x + 24} ${h - 6} Z`}
        fill={SEAL}
        stroke={INK}
        strokeWidth="3.5"
      />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={NOSE.x + 70 + i * 17} cy={g - 34 + i * 4 + (i % 2) * 8} r="4" fill="#6f7e94" />
      ))}
    </g>
  );
});

/** The seal's head on its stretched neck, its nose pointing at the sky. */
const SealHead = memo(function SealHead({ h }: { h: number }) {
  const n = { x: NOSE.x, y: h - NOSE.up };
  return (
    <g transform={`translate(${n.x} ${n.y})`} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-9 1 Q0 -5 9 1 Q32 14 31 42 Q31 58 36 78 H-36 Q-31 58 -31 42 Q-32 14 -9 1 Z" fill={SEAL} stroke={INK} strokeWidth="3.5" />
      <path d="M-20 56 Q-22 68 -25 76 H25 Q22 68 20 56 Q0 66 -20 56 Z" fill={SEAL_LIGHT} />
      {/* The light muzzle under its nose, whiskers, eyes and smile */}
      <ellipse cy="18" rx="17" ry="12" fill={SEAL_LIGHT} />
      <ellipse cy="5" rx="9" ry="6.5" fill={INK} />
      <path d="M-14 17 l-17 -5 M-14 22 l-17 2 M14 17 l17 -5 M14 22 l17 2" stroke={INK} strokeWidth="2.2" />
      <path d="M-8 22 Q0 31 8 22" fill="none" stroke={INK} strokeWidth="3" />
      {[-1, 1].map((side) => (
        <g key={side}>
          <circle cx={side * 14} cy="39" r="7" fill={INK} />
          <circle cx={side * 14 - 2.5} cy="36.5" r="2.6" fill="#fff" />
          <circle cx={side * 22} cy="50" r="4.5" fill="#ff9aa8" opacity="0.75" />
        </g>
      ))}
    </g>
  );
});

/** A seal that catches a thing on its nose, tosses it high and claps. */
function SealArt({ slot, layer, ages: [hit] }: SpotArtProps) {
  if (layer === "front") return null;
  const { w, h } = slotSize(slot);
  const rest = !stirring(hit, wobbleSeconds(CLAP[2]));
  const g = h + 34;
  const flap = Math.abs(wobble(hit, ...CLAP));
  return (
    <>
      <InSpot>
        <SealBody w={w} h={h} />
      </InSpot>
      <SpotLayer
        layer="back"
        rest={rest}
        box={{ x: NOSE.x - 48, y: h - NOSE.up - 8, w: 96, h: 92 }}
        turn={{ deg: 0, x: NOSE.x, y: g, sy: 1 - wobble(hit, ...NOD) }}
      >
        <SealHead h={h} />
      </SpotLayer>
      {/* Its two front flippers, clapping */}
      {[-1, 1].map((side) => {
        const at = { x: NOSE.x + side * 27, y: g - 15 };
        return (
          <SpotLayer key={side} layer="back" rest={rest} box={{ x: at.x - 52, y: at.y - 46, w: 104, h: 92 }} turn={{ deg: -side * flap * 1.6, ...at }}>
            <path
              d={`M${at.x - side * 8} ${at.y - 4} Q${at.x + side * 4} ${at.y - 12} ${at.x + side * 8} ${at.y - 2} Q${at.x + side * 22} ${at.y + 10} ${at.x + side * 30} ${at.y + 19} Q${at.x + side * 8} ${at.y + 24} ${at.x - side * 8} ${at.y + 14} Z`}
              fill="#74839a"
              stroke={INK}
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </SpotLayer>
        );
      })}
    </>
  );
}

const SEAL_PART: SpotPart = { id: "seal", way: sealWay, Art: SealArt, sound: playBoing, cheer: true };

/* ---------- The sledge ---------- */

/** The sledge's ride, from the top of its hill to the bottom, as offsets from the way in and the way out, and how fast it goes. */
const SLEDGE = { on: { x: 34, y: 6 }, off: { x: -56, y: -27 }, speed: 310 };
/** How far under a rider's middle the sledge's runners touch the snow. */
const RUNNERS = BALL_R + 21;
/** The sledge tips to the hill's slope; every spot's is within two degrees of it. */
const SLEDGE_TILT = 32;

/** Where the things get on and off the sledge. */
const sledgeRide = (w: number, h: number) => ({ on: SLEDGE.on, off: { x: w + SLEDGE.off.x, y: h + SLEDGE.off.y } });

const sledgeWay = (slot: Slot): Part[] => {
  const way = localWay((w, h) => {
    const { on, off } = sledgeRide(w, h);
    return [
      { pts: quad({ x: 0, y: 0 }, { x: 18, y: -8 }, on, 6) },
      { pts: line(on, off, 12), event: spotHit(0), speed: SLEDGE.speed, carry: slot.dir > 0 ? "sledge" : "sledge-left" },
      { pts: quad(off, { x: w - 22, y: h - 40 }, { x: w, y: h }, 10), event: spotHit(1), speed: OFF_SPEED },
    ];
  });
  return way(slot);
};

/** The wooden sledge with red runners, going right and tipped to its hill, round its rider's middle at 0, 0. */
export const Sledge = memo(function Sledge({ dir }: { dir: 1 | -1 }) {
  const deck = BALL_R + 4;
  return (
    <g transform={`scale(${dir} 1) rotate(${SLEDGE_TILT})`} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M-26 ${deck} V${RUNNERS - 5} M16 ${deck} V${RUNNERS - 5}`} stroke={INK} strokeWidth="7" />
      <path d={`M-40 ${RUNNERS - 4} H26 Q50 ${RUNNERS - 4} 48 ${deck - 6} Q46 ${deck - 18} 36 ${deck - 12}`} fill="none" stroke={INK} strokeWidth="11" />
      <path d={`M-40 ${RUNNERS - 4} H26 Q50 ${RUNNERS - 4} 48 ${deck - 6} Q46 ${deck - 18} 36 ${deck - 12}`} fill="none" stroke={RED} strokeWidth="5.5" />
      <rect x="-40" y={deck - 4} width="76" height="11" rx="5" fill="#e6ad6c" stroke={INK} strokeWidth="3" />
      <path d={`M-20 ${deck - 2} v7 M-2 ${deck - 2} v7 M16 ${deck - 2} v7`} stroke="#9b6330" strokeWidth="2.5" />
    </g>
  );
});

/** A sledge hill: the sledge takes a thing from its top to its foot, then glides back up for the next one. */
function SledgeArt({ slot, layer, ages: [on, off] }: SpotArtProps) {
  if (layer === "front") return null;
  const { w, h } = slotSize(slot);
  const ride = sledgeRide(w, h);
  const empty = emptyCarrier(on, off);
  const at = empty ?? 0;
  const rest = carrierStill(on, off) && !stirring(off, PUFF_S);
  /** How far the snow lies under the rider's middle, straight down, on the slope. */
  const deep = RUNNERS / Math.cos((SLEDGE_TILT * Math.PI) / 180);
  const foot = h + 58;
  const dy = ride.off.y - ride.on.y;
  const dx = ride.off.x - ride.on.x;
  const y = (u: number) => ride.on.y + deep + ((u - ride.on.x) * dy) / dx;
  return (
    <>
      <InSpot>
        <path
          d={`M0 34 Q4 ${y(0) - 4} 18 ${y(18)} L${ride.off.x - 8} ${y(ride.off.x - 8)} Q${ride.off.x + 18} ${h + BALL_R + 2} ${w} ${h + BALL_R + 2} V${foot - 14} Q${w} ${foot} ${w - 16} ${foot} H16 Q0 ${foot} 0 ${foot - 14} Z`}
          fill={SNOW}
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* The track its runners have pressed into the snow */}
        <path d={`M22 ${y(22) + 12} L${ride.off.x - 14} ${y(ride.off.x - 14) + 12}`} stroke={ICE} strokeWidth="6" strokeLinecap="round" />
        <path d={`M20 ${h + 26} Q${w * 0.2} ${h - 12} ${w * 0.4} ${h + 24}`} fill="none" stroke={SHADE} strokeWidth="11" strokeLinecap="round" />
        {/* Little firs on the hill */}
        {[
          { x: 34, y: h + 8, s: 1 },
          { x: 88, y: h + 36, s: 0.8 },
        ].map(({ x, y: base, s }) => (
          <g key={x} transform={`translate(${x} ${base}) scale(${s})`} stroke={INK} strokeWidth="3" strokeLinejoin="round">
            <rect x="-4" y="-6" width="8" height="12" fill={WOOD} />
            <path d="M0 -52 L18 -24 H9 L24 -4 H-24 L-9 -24 H-18 Z" fill="#2f9e6e" />
          </g>
        ))}
      </InSpot>
      <SpotLayer
        layer="back"
        rest={rest}
        fade={empty === null ? 0 : 1}
        box={{ x: ride.on.x - 70, y: ride.on.y - 34, w: 140, h: 120 }}
        turn={{ deg: wobble(on < off ? SETTLED_S : off, 5, 16, 6), x: ride.on.x, y: ride.on.y + RUNNERS, dx: dx * at, dy: dy * at }}
      >
        <g transform={`translate(${ride.on.x} ${ride.on.y})`}>
          <Sledge dir={1} />
        </g>
      </SpotLayer>
      <SpotLayer layer="back" rest={rest} box={{ x: w - 100, y: h - 40, w: 130, h: 80 }}>
        <SnowPuff x={ride.off.x + 34} y={h + 20} age={off} size={0.9} />
      </SpotLayer>
    </>
  );
}

const SLEDGE_PART: SpotPart = { id: "sledge", steps: 2, way: sledgeWay, Art: SledgeArt, sound: (step) => (step ? playThump() : playSleigh()), cheer: true };

/* ---------- The snowflake ---------- */

/** The big snowflake: how far its arms reach, how far from its middle a thing lies between two of them, and the piece of its round it rides. */
const FLAKE = { r: 98, ride: 57, from: 212, to: 38, speed: 240 };
/** Seconds after a ride until the flake has stopped turning. */
const FLAKE_SPIN_S = 6.5;

const flakeWay = localWay((w, h) => {
  const c = { x: w / 2, y: h / 2 + 2 };
  const ride = arc(c.x, c.y, FLAKE.ride, FLAKE.from, FLAKE.to);
  const off = ride[ride.length - 1];
  return [
    { pts: quad({ x: 0, y: 0 }, { x: ride[0].x - 12, y: -2 }, ride[0], 8), speed: HOP_SPEED },
    { pts: ride, event: spotHit(), speed: FLAKE.speed, spins: FLAKE.ride },
    { pts: quad(off, { x: off.x + 18, y: h - 4 }, { x: w, y: h }, 10), speed: OFF_SPEED },
  ];
});

/** A snowflake of six feathered arms of ice, alike after every sixth of a turn, round 0, 0. */
const Snowflake = memo(function Snowflake() {
  const r = FLAKE.r;
  const arm = `M14 0 H${r - 8} M${r * 0.74} 0 l17 -19 M${r * 0.74} 0 l17 19`;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} d={arm} transform={`rotate(${a})`} stroke={INK} strokeWidth="15" />
      ))}
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={arm} stroke="#4fb3ee" strokeWidth="9" />
          <path d={`M18 -1.5 H${r - 10}`} stroke="#e8f7ff" strokeWidth="3.5" />
        </g>
      ))}
      <path d="M20 0 L10 17 H-10 L-20 0 L-10 -17 H10 Z" fill="#e8f7ff" stroke={INK} strokeWidth="4" />
      <circle r="7" fill={YELLOW} stroke={INK} strokeWidth="3" />
    </g>
  );
});

/** The snowflake, which turns with the thing that lies between its arms, and glitters. */
function FlakeArt({ slot, layer, ages: [hit], angle }: SpotArtProps) {
  if (layer === "front") return null;
  const { w, h } = slotSize(slot);
  const c = { x: w / 2, y: h / 2 + 2 };
  const reach = FLAKE.r + 8;
  return (
    <>
      <InSpot>
        {/* The frosty disc it turns on */}
        <circle cx={c.x} cy={c.y} r={FLAKE.r + 3} fill="#bfe0f7" stroke="#8fbfe3" strokeWidth="4" />
        <circle cx={c.x} cy={c.y} r={FLAKE.r - 18} fill="none" stroke="#e8f7ff" strokeWidth="3" strokeDasharray="2 14" strokeLinecap="round" />
      </InSpot>
      {/* The thing passes under the middle, so the flake turns the other way round than `angle`, which is for a ride over the top. */}
      <SpotLayer
        layer="back"
        rest={!stirring(hit, FLAKE_SPIN_S)}
        box={{ x: c.x - reach, y: c.y - reach, w: 2 * reach, h: 2 * reach }}
        turn={{ deg: (-angle * slot.dir * 180) / Math.PI, ...c, scale: 1 + wobble(hit, 0.05, 14, 4) }}
      >
        <g transform={`translate(${c.x} ${c.y})`}>
          <Snowflake />
        </g>
      </SpotLayer>
    </>
  );
}

const FLAKE_PART: SpotPart = { id: "snowflake", way: flakeWay, Art: FlakeArt, sound: playTwinkle, cheer: true };

/** The parts that fit into the snow run's spots, in the order a tap swaps them. */
export const SNOW_SPOTS: SpotPart[] = [FLOES, IGLOO_PART, SEAL_PART, SLEDGE_PART, DRIFT_PART, FLAKE_PART];
