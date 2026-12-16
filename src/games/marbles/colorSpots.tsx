// The parts for the Farbenbahn's six spots, out of a painter's studio: three open paint pots the marble hops across, a
// big paper pinwheel that carries it, a striped umbrella that twirls under it, a paint tube that swallows it and squirts
// it out again, a box of crayons as a staircase, and a canvas on an easel where a flower is painted as the marble rolls
// along behind it. Each is laid out in its spot's own frame (`localWay`), and its way and its drawing share the numbers.

import { memo } from "react";
import { playCountNote, playGulp, playInflate, playPlink, playPlop, playPop, playScrub, playSpit, playTwinkle, playWhirr } from "@/lib/sfx";
import { decay, wobble, wobbleSeconds } from "./level";
import { arc, BALL_R, line, type Pt, quad } from "./path";
import { InSpot, SpotLayer } from "./spotParts";
import { localWay, slotSize, spotHit } from "./track";
import { TrackRail } from "./trackLook";
import { anyStirring, SETTLED_S, stirring } from "./trackPieces";
import { sample, TAU } from "./trackStretches";
import { INK, type SpotArtProps, type SpotPart } from "./trackTheme";

/** The studio's paints, in the order of the rainbow. */
export const PAINTS = ["#ff4d4d", "#ff9f1c", "#ffd23f", "#3ec300", "#00b4d8", "#3a86ff", "#b15cff", "#ff6fb5"];

/** How far from 0 to 1 a motion is that begins at `from` and ends at `to` seconds, starting and stopping softly. */
export const ease = (age: number, from: number, to: number) => {
  const k = Math.min(1, Math.max(0, (age - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

/** How long drops fly: gone before they have fallen far past what they came out of. */
const DROPS_S = 0.6;

/** Drops thrown up from `at` and falling back, `age` seconds after they flew off, each its own way; nothing once they are gone. */
export function Drops({ at, age, color, wide = 120, high = 260 }: { at: Pt; age: number; color: string; wide?: number; high?: number }) {
  if (age < 0 || age > DROPS_S) return null;
  return (
    <g fill={color} stroke={INK} strokeWidth="2.5" opacity={Math.min(1, (DROPS_S - age) * 5)}>
      {[-1, -0.55, -0.1, 0.4, 0.9].map((k, i) => (
        <circle key={k} cx={at.x + k * wide * age} cy={at.y - (high - (i % 2) * 70) * age + 620 * age * age} r={9 - (i % 3) * 2} />
      ))}
    </g>
  );
}

/* ---------- Paint pots ---------- */

/** The three pots: where in the spot's width they stand, how deep the marble's middle comes down in each, and their paint. */
const POTS = [
  { at: 0.19, v: 44, paint: PAINTS[0] },
  { at: 0.48, v: 84, paint: PAINTS[2] },
  { at: 0.77, v: 122, paint: PAINTS[4] },
];
/** A pot: half its width, its height, and how far its rim lies under the marble that dips into it. */
const POT = { half: 33, high: 58, rim: 6 };
/** How a pot is squashed by a landing. */
const POT_SQUASH = [0.2, 17, 5] as const;

const potsWay = localWay((w, h) => {
  const spots = POTS.map((p) => ({ x: p.at * w, y: p.v }));
  const stops = [...spots, { x: w, y: h }];
  return [
    { pts: quad({ x: 0, y: 0 }, { x: spots[0].x * 0.7, y: -34 }, spots[0], 14), speed: 360 },
    ...spots.map((a, i) => {
      const b = stops[i + 1];
      return { pts: quad(a, { x: (a.x + b.x) / 2, y: a.y - 78 }, b, 18), event: spotHit(i), speed: 360 };
    }),
  ];
});

/** A pot's far side: the inside of its rim, full of paint. */
const PotBack = memo(function PotBack({ x, y, paint }: { x: number; y: number; paint: string }) {
  return <ellipse cx={x} cy={y} rx={POT.half} ry="10" fill={paint} stroke={INK} strokeWidth="4" />;
});

/** A pot's near side: the tin with paint run down over its rim, and its wire handle. */
const PotFront = memo(function PotFront({ x, y, paint }: { x: number; y: number; paint: string }) {
  const { half, high } = POT;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path
        d={`M${x - half} ${y} L${x - half + 4} ${y + high} Q${x} ${y + high + 9} ${x + half - 4} ${y + high} L${x + half} ${y} A${half} 10 0 0 1 ${x - half} ${y} Z`}
        fill="#f4f6fb"
        stroke={INK}
        strokeWidth="4"
      />
      <path d={`M${x + half - 9} ${y + 16} L${x + half - 12} ${y + high - 4}`} stroke="#c9cfe0" strokeWidth="7" />
      {/* The paint run over the rim, one long drip and two short ones */}
      <path
        d={`M${x - half} ${y} A${half} 10 0 0 0 ${x + half} ${y} L${x + half - 1} ${y + 12} Q${x + 25} ${y + 22} ${x + 18} ${y + 14} Q${x + 13} ${y + 10} ${x + 10} ${y + 22} L${x + 10} ${y + 36} Q${x + 3} ${y + 45} ${x - 4} ${y + 36} L${x - 4} ${y + 22} Q${x - 8} ${y + 14} ${x - 13} ${y + 22} Q${x - 20} ${y + 34} ${x - 26} ${y + 22} L${x - half + 1} ${y + 12} Z`}
        fill={paint}
        stroke={INK}
        strokeWidth="3.5"
      />
      <path d={`M${x - 24} ${y + 13} L${x - 23} ${y + 18}`} stroke="#fff" strokeWidth="5" opacity="0.75" />
    </g>
  );
});

/** Three paint pots on little shelves: each squashes as the marble plops in, and its paint splashes up. */
function PotsArt({ slot, layer, ages }: SpotArtProps) {
  const { w } = slotSize(slot);
  const rest = !anyStirring(ages, wobbleSeconds(POT_SQUASH[2]));
  return (
    <g>
      {layer === "back" && (
        <InSpot>
          {POTS.map((p) => (
            <rect
              key={p.at}
              x={p.at * w - POT.half - 4}
              y={p.v + POT.rim + POT.high + 4}
              width={2 * POT.half + 8}
              height="11"
              rx="5"
              fill="#8e7dff"
              stroke={INK}
              strokeWidth="3.5"
            />
          ))}
        </InSpot>
      )}
      {POTS.map((p, i) => {
        const x = p.at * w;
        const y = p.v + POT.rim;
        const foot = y + POT.high + 5;
        return (
          <SpotLayer
            key={p.at}
            layer={layer}
            box={{ x: x - 44, y: y - 34, w: 88, h: POT.high + 46 }}
            turn={{ deg: 0, x, y: foot, sy: 1 - wobble(ages[i], ...POT_SQUASH) }}
            rest={rest}
          >
            {layer === "back" ? <PotBack x={x} y={y} paint={p.paint} /> : <PotFront x={x} y={y} paint={p.paint} />}
          </SpotLayer>
        );
      })}
      {layer === "front" && (
        <SpotLayer layer="front" box={{ x: -20, y: -80, w: w + 40, h: 280 }} rest={rest}>
          {POTS.map((p, i) => (
            <Drops key={p.at} at={{ x: p.at * w, y: p.v }} age={ages[i]} color={p.paint} />
          ))}
        </SpotLayer>
      )}
    </g>
  );
}

/* ---------- Pinwheel ---------- */

/** The pinwheel: the height of its pin, how far its paper reaches, and the circle the marble rides on, from angle `a0` to `a1`. */
const PIN = { v: 76, r: 98, path: 74, a0: 222, a1: 402, speed: 215 };

const pinwheelWay = localWay((w, h) => {
  const ride = arc(w / 2, PIN.v, PIN.path, PIN.a0, PIN.a1);
  const off = ride[ride.length - 1];
  return [
    { pts: quad({ x: 0, y: 0 }, { x: ride[0].x * 0.6, y: 2 }, ride[0], 10) },
    { pts: ride, event: spotHit(), speed: PIN.speed, spins: PIN.path },
    { pts: quad(off, { x: off.x + 18, y: h - 4 }, { x: w, y: h }, 12) },
  ];
});

/** The pinwheel's six paper wings round 0, 0, each folded back to the pin, and the button that holds them. */
const PinwheelPaper = memo(function PinwheelPaper() {
  const { r } = PIN;
  const tip = `${r * 0.97} ${-r * 0.2}`;
  return (
    <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
      {[0, 2, 4, 1, 6, 3].map((paint, i) => (
        <g key={paint} transform={`rotate(${i * 60})`}>
          {/* The wing, round at its back and running out into a point, and its corner folded over to the pin, the paper's light side out */}
          <path d={`M0 0 C${r * 0.02} ${-r * 0.5} ${r * 0.4} ${-r * 0.9} ${tip} Q${r * 0.5} ${r * 0.04} 0 0 Z`} fill={PAINTS[paint]} />
          <path d={`M0 0 Q${r * 0.4} ${-r * 0.5} ${tip} Q${r * 0.5} ${r * 0.04} 0 0 Z`} fill="#fff" />
          <path d={`M0 0 Q${r * 0.4} ${-r * 0.5} ${tip} Q${r * 0.5} ${r * 0.04} 0 0 Z`} fill={PAINTS[paint]} opacity="0.4" />
        </g>
      ))}
      <circle r="14" fill="#fff" />
      <circle r="6" fill={PAINTS[7]} stroke="none" />
    </g>
  );
});

/** A big paper pinwheel on a striped stick; it turns with the marble that rides it and slowly comes to rest. */
function PinwheelArt({ slot, layer, ages: [hit], angle }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  if (layer === "front") return null;
  const x = w / 2;
  const r = PIN.r + 5;
  return (
    <g>
      <InSpot>
        <line x1={x} y1={PIN.v} x2={x} y2={h + 50} stroke={INK} strokeWidth="19" strokeLinecap="round" />
        <line x1={x} y1={PIN.v} x2={x} y2={h + 50} stroke="#fff" strokeWidth="12" strokeLinecap="round" />
        <line x1={x} y1={PIN.v} x2={x} y2={h + 50} stroke="#ff6fb5" strokeWidth="12" strokeDasharray="12 12" />
      </InSpot>
      <SpotLayer
        layer="back"
        box={{ x: x - r, y: PIN.v - r, w: 2 * r, h: 2 * r }}
        turn={{ deg: (Math.abs(angle) * 180) / Math.PI, x, y: PIN.v }}
        rest={!stirring(hit)}
      >
        <g transform={`translate(${x} ${PIN.v})`}>
          <PinwheelPaper />
        </g>
      </SpotLayer>
    </g>
  );
}

/* ---------- Umbrella ---------- */

/** The umbrella: where its middle is in the spot's width, the edge of its cloth, half its width, its height, and how it sinks under the marble. */
const SHADE = { at: 0.46, v: 112, half: 104, high: 64, dip: 15, dipS: 0.45 };
/** Its cloth's panels all round, and how long it twirls after a landing. */
const PANELS = PAINTS.length;
const TWIRL_S = 2.8;

const umbrellaWay = localWay((w, h) => {
  const x = SHADE.at * w;
  const gap = BALL_R + 4;
  const top = { x, y: SHADE.v - SHADE.high - gap };
  const slide = sample(16, (k) => {
    const a = ((-88 + 70 * k) * Math.PI) / 180;
    return { x: x + (SHADE.half + gap) * Math.cos(a), y: SHADE.v + (SHADE.high + gap) * Math.sin(a) };
  });
  const off = slide[slide.length - 1];
  return [
    { pts: quad({ x: 0, y: 0 }, { x: x * 0.55, y: -66 }, top, 18), speed: 360 },
    // Sinking with the umbrella and lifted again, which takes it about `dipS` seconds.
    {
      pts: sample(12, (k) => ({ x: x + (slide[0].x - x) * k, y: top.y + SHADE.dip * Math.sin(Math.PI * k) })),
      event: spotHit(),
      speed: (2 * SHADE.dip) / SHADE.dipS,
    },
    { pts: slide },
    { pts: quad(off, { x: w - 4, y: off.y + 24 }, { x: w, y: h }, 10) },
  ];
});

/** The umbrella's cloth turned by `turn` radians round its stick: the panels on the side towards us, each narrower the further it is to the side. */
function Cloth({ x, turn }: { x: number; turn: number }) {
  const { v, half, high } = SHADE;
  const step = TAU / PANELS;
  return (
    <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
      {PAINTS.map((paint, i) => {
        // The panel from angle a to b, 0 towards us, cut at the two sides.
        const mid = ((((i + 0.5) * step + turn) % TAU) + TAU) % TAU;
        const at = mid > Math.PI ? mid - TAU : mid;
        const a = Math.max(-Math.PI / 2, at - step / 2);
        const b = Math.min(Math.PI / 2, at + step / 2);
        if (b - a < 0.02) return null;
        const xa = half * Math.sin(a);
        const xb = half * Math.sin(b);
        const rib = (to: number) => `${Math.abs(to).toFixed(1)} ${high} 0 0`;
        return (
          <path
            key={paint}
            d={`M${x} ${v - high} A${rib(xa)} ${xa < 0 ? 0 : 1} ${(x + xa).toFixed(1)} ${v} Q${(x + (xa + xb) / 2).toFixed(1)} ${v - 15} ${(x + xb).toFixed(1)} ${v} A${rib(xb)} ${xb < 0 ? 1 : 0} ${x} ${v - high} Z`}
            fill={paint}
          />
        );
      })}
      <path
        d={`M${x - half * 0.72} ${v - high * 0.42} Q${x - half * 0.5} ${v - high * 0.78} ${x - half * 0.22} ${v - high * 0.88}`}
        fill="none"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path d={`M${x} ${v - high - 1} v-9`} strokeWidth="7" strokeLinecap="round" />
    </g>
  );
}

/** An open umbrella in all the paints: it sinks as the marble lands, twirls round its stick and lets it slide off its edge. */
function UmbrellaArt({ slot, layer, ages: [hit] }: SpotArtProps) {
  if (layer === "front") return null;
  const { w, h } = slotSize(slot);
  const x = SHADE.at * w;
  const k = hit < 0 ? 1 : Math.min(1, hit / TWIRL_S);
  const dip = hit < 0 ? 0 : hit < SHADE.dipS ? SHADE.dip * Math.sin((Math.PI * hit) / SHADE.dipS) : wobble(hit - SHADE.dipS, -5, 16, 5);
  return (
    <SpotLayer
      layer="back"
      box={{ x: x - SHADE.half - 6, y: SHADE.v - SHADE.high - 18, w: 2 * SHADE.half + 12, h: SHADE.high + h - SHADE.v + 78 }}
      turn={{ deg: wobble(hit - SHADE.dipS, 5, 11, 2.5), x, y: h + 40, dy: dip }}
      rest={!stirring(hit, TWIRL_S)}
    >
      <path d={`M${x} ${SHADE.v - 20} V${h + 28} q0 18 -17 18 q-15 0 -15 -15`} fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" />
      <path d={`M${x} ${SHADE.v - 20} V${h + 28} q0 18 -17 18 q-15 0 -15 -15`} fill="none" stroke="#ffb703" strokeWidth="7" strokeLinecap="round" />
      <Cloth x={x} turn={TAU * (1 - (1 - k) ** 3)} />
    </SpotLayer>
  );
}

/* ---------- Paint tube ---------- */

/** The tube: where it opens (`in`), where its nozzle ends (measured from the way out), half its width, and how fast it presses a marble through. */
const TUBE = { in: { x: 36, y: 6 }, out: { x: -58, y: -32 }, half: 41, nozzle: 28, speed: 400 };

/** The tube in its spot: its length and its slant in degrees. */
const tubeIn = (w: number, h: number) => {
  const dx = w + TUBE.out.x - TUBE.in.x;
  const dy = h + TUBE.out.y - TUBE.in.y;
  return { long: Math.hypot(dx, dy), deg: (Math.atan2(dy, dx) * 180) / Math.PI };
};

const tubeWay = localWay((w, h) => {
  const out = { x: w + TUBE.out.x, y: h + TUBE.out.y };
  return [
    { pts: line({ x: 0, y: 0 }, TUBE.in, 8) },
    { pts: line(TUBE.in, out, 12), event: spotHit(0), speed: TUBE.speed, inside: true },
    { pts: quad(out, { x: w - 26, y: h - 12 }, { x: w, y: h }, 10), event: spotHit(1), speed: 480 },
  ];
});

/** The tube lying along x from its open end at 0 to its nozzle at `long`, with a bulge where the marble is (`at`, NaN for none). */
function TubeSkin({ long, at }: { long: number; at: number }) {
  const { half, nozzle } = TUBE;
  const body = long - 46;
  // Half its width `s` along it: flaring at the open end, swelling where the marble is, sucked in a little behind it.
  const wide = (s: number) => half + 7 * decay(s / 14) + (Number.isNaN(at) ? 0 : 13 * decay(((s - at) / 26) ** 2) - 9 * decay(((s - at + 52) / 24) ** 2));
  const edge = sample(26, (k) => ({ x: k * body, y: wide(k * body) }));
  const side = (from: number, to: number) => edge.filter((p) => p.x >= from && p.x <= to);
  const band = (from: number, to: number) =>
    `M${[
      ...side(from, to).map((p) => `${p.x.toFixed(1)} ${(-p.y).toFixed(1)}`),
      ...side(from, to)
        .reverse()
        .map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`),
    ].join(" L")} Z`;
  const end = wide(body);
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      {/* The nozzle with its thread, then the shoulder, then the body over both */}
      <rect x={body + 12} y={-nozzle} width={long - body - 12} height={2 * nozzle} rx="6" fill={PAINTS[7]} />
      <path d={`M${body + 24} ${-nozzle + 3} V${nozzle - 3} M${body + 35} ${-nozzle + 3} V${nozzle - 3}`} strokeWidth="3" opacity="0.5" />
      <path d={`M${body} ${-end} L${body + 16} ${-nozzle - 3} V${nozzle + 3} L${body} ${end} Z`} fill="#dfe4f2" />
      <path d={band(0, body)} fill="#fff" />
      <path d={band(0, 14)} fill="#dfe4f2" strokeWidth="3" />
      <path d={band(38, body - 14)} fill={PAINTS[7]} strokeWidth="3" />
      {/* Its label: a drop of the paint in it */}
      <circle cx={body / 2 + 12} cy="0" r="27" fill="#fff" strokeWidth="3" />
      <path
        d={`M${body / 2 - 8} 0 Q${body / 2 + 8} -4 ${body / 2 + 14} -11 A12.5 12.5 0 1 1 ${body / 2 + 14} 11 Q${body / 2 + 8} 4 ${body / 2 - 8} 0 Z`}
        fill={PAINTS[7]}
        strokeWidth="3"
      />
      <path d={`M20 ${-half + 13} L${body - 8} ${-half + 13}`} stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

/** A giant paint tube: the marble rolls in at its open end, bulges along inside it and is squirted out of the nozzle in a splash of paint. */
function TubeArt({ slot, layer, ages: [swallow, squirt] }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const { long, deg } = tubeIn(w, h);
  const place = `translate(${TUBE.in.x} ${TUBE.in.y}) rotate(${deg})`;
  if (layer === "back") {
    return (
      <InSpot>
        {/* The two pegs it lies on, and the dark inside of its open end */}
        {[0.3, 0.72].map((k) => (
          <circle
            key={k}
            cx={TUBE.in.x + k * (w + TUBE.out.x - TUBE.in.x) - 26}
            cy={TUBE.in.y + k * (h + TUBE.out.y - TUBE.in.y) + 44}
            r="10"
            fill="#8e7dff"
            stroke={INK}
            strokeWidth="3.5"
          />
        ))}
        <g transform={place}>
          <ellipse cx="0" cy="0" rx="13" ry={TUBE.half + 7} fill="#7a3f70" stroke={INK} strokeWidth="4" />
        </g>
      </InSpot>
    );
  }
  const at = swallow >= 0 && swallow * TUBE.speed < long ? swallow * TUBE.speed : Number.NaN;
  const nose = { x: w + TUBE.out.x, y: h + TUBE.out.y };
  // The blob of paint that comes out with the marble and is sucked in again.
  const jet = 1.25 * ease(squirt, 0, 0.16) * (1 - ease(squirt, 0.5, 1.1));
  return (
    <SpotLayer
      layer="front"
      box={{ x: -14, y: -66, w: w + 40, h: h + 120 }}
      turn={{ deg: wobble(squirt, -4, 18, 5), x: TUBE.in.x, y: TUBE.in.y }}
      rest={!stirring(swallow, 2.6)}
    >
      <g transform={place}>
        {jet > 0 && (
          <path
            d="M-6 -20 C18 -28 28 -42 40 -33 C50 -24 32 -15 46 -13 C64 -12 66 5 50 7 C38 9 50 20 46 29 C40 39 28 32 22 22 C14 18 4 24 -6 20 Z"
            transform={`translate(${long} 0) scale(${jet})`}
            fill={PAINTS[7]}
            stroke={INK}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        )}
        <TubeSkin long={long} at={at} />
      </g>
      <Drops at={nose} age={squirt} color={PAINTS[7]} wide={170} high={200} />
    </SpotLayer>
  );
}

/* ---------- Crayons ---------- */

/** The crayons in their box: how many, where the first stands and how far apart (shares of the spot's width), the marble's height on the first and how much lower each next one is. */
const CRAYONS = { count: 5, at: 0.1, step: 0.185, v: 20, down: 17, half: 20 };
const crayonAt = (i: number, w: number): Pt => ({ x: (CRAYONS.at + i * CRAYONS.step) * w, y: CRAYONS.v + i * CRAYONS.down });
/** How a crayon sinks into the box and comes up again. */
const CRAYON_DIP = [26, 13, 4.5] as const;
const CRAYON_PAINTS = [PAINTS[0], PAINTS[1], PAINTS[3], PAINTS[5], PAINTS[6]];

const crayonsWay = localWay((w, h) => {
  const tips = Array.from({ length: CRAYONS.count }, (_, i) => crayonAt(i, w));
  const stops = [...tips, { x: w, y: h }];
  return [
    { pts: quad({ x: 0, y: 0 }, { x: tips[0].x * 0.7, y: -8 }, tips[0], 6), speed: 320 },
    ...tips.map((a, i) => {
      const b = stops[i + 1];
      return { pts: quad(a, { x: (a.x + b.x) / 2, y: a.y - 30 }, b, 10), event: spotHit(i), speed: 320 };
    }),
  ];
});

/** A fat wax crayon standing on its end, its round tip at `x`, `y`, `long` from there to its foot, in its paper sleeve. */
const Crayon = memo(function Crayon({ x, y, long, paint }: { x: number; y: number; long: number; paint: string }) {
  const { half } = CRAYONS;
  return (
    <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
      <path d={`M${x - half + 4} ${y + 36} L${x - 10} ${y + 5} Q${x} ${y - 4} ${x + 10} ${y + 5} L${x + half - 4} ${y + 36} Z`} fill={paint} />
      <rect x={x - half} y={y + 34} width={2 * half} height={long - 34} rx="4" fill={paint} />
      {long > 80 && <path d={`M${x - half} ${y + 45} h${2 * half} v10 h${-2 * half} Z`} fill={INK} stroke="none" opacity="0.75" />}
      <path d={`M${x - 5} ${y + 11} L${x - 9} ${y + 26}`} stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity="0.6" />
    </g>
  );
});

/** A box of crayons standing like stairs: each sinks into the box under the marble and springs up again. */
function CrayonsArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  if (layer === "back") {
    const rest = !anyStirring(ages, wobbleSeconds(CRAYON_DIP[2]));
    return (
      <g>
        {CRAYON_PAINTS.map((paint, i) => {
          const tip = crayonAt(i, w);
          const x = tip.x;
          const y = tip.y + BALL_R;
          return (
            <SpotLayer
              key={paint}
              layer="back"
              box={{ x: x - 24, y: y - 34, w: 48, h: h + 66 - y }}
              turn={{ deg: 0, x, y, dy: Math.max(-8, wobble(ages[i], ...CRAYON_DIP)) }}
              rest={rest}
            >
              <Crayon x={x} y={y} long={h + 35 - y} paint={paint} />
            </SpotLayer>
          );
        })}
      </g>
    );
  }
  const left = CRAYONS.at * w - CRAYONS.half - 8;
  const right = crayonAt(CRAYONS.count - 1, w).x + CRAYONS.half + 8;
  const foot = h + 53;
  return (
    <InSpot>
      <path d={`M${left} 112 L${right} ${h + 34} V${foot} H${left} Z`} fill="#ffd23f" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d={`M${left} 143 L${right} ${foot - 7} V${foot} H${left} Z`} fill="#3ec300" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d={`M${left + 8} 124 L${right - 8} ${h + 42}`} stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
    </InSpot>
  );
}

/* ---------- Canvas ---------- */

/** The canvas on its easel, its left and right edge measured from the spot's middle; the marble rolls along behind it. */
const CANVAS = { half: 84, top: -44, bottom: 118, speed: 360 };
/** The flower painted on it: its middle's height, how far its petals reach, and when the paint has dried away. */
const FLOWER = { v: 22, r: 35, dryS: 5.5 };

const canvasWay = localWay((w, h) => {
  const on = { x: w * 0.16, y: 12 };
  const off = { x: w / 2 + CANVAS.half + BALL_R + 2, y: 84 };
  return [
    { pts: line({ x: 0, y: 0 }, on, 12) },
    { pts: line(on, off, 12), event: spotHit(0), speed: CANVAS.speed, inside: true },
    { pts: quad(off, { x: w - 2, y: off.y + 14 }, { x: w, y: h }, 10), event: spotHit(1) },
  ];
});

/** The flower's petals round 0, 0, the first one up. */
const petal = `M0 -10 C-24 -16 -24 ${-FLOWER.r - 18} 0 ${-FLOWER.r - 18} C24 ${-FLOWER.r - 18} 24 -16 0 -10 Z`;

/** The flower: its pencil lines, which are always there, and what is painted of it so far (`grown` per petal, stalk and leaf; its face once `happy`). */
function Flower({ x, grown, happy }: { x: number; grown: (i: number) => number; happy: number }) {
  return (
    <g transform={`translate(${x} ${FLOWER.v})`} strokeLinejoin="round" strokeLinecap="round">
      <g fill="none" stroke="#cfc6e6" strokeWidth="3">
        <path d="M0 14 V86 M0 70 q26 2 34 -22 q-28 0 -34 22" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={petal} transform={`rotate(${i * 60})`} />
        ))}
        <circle r="15" fill="#fff" />
      </g>
      <g stroke={INK} strokeWidth="3.5">
        {grown(0) > 0 && (
          <g>
            <path d={`M0 86 V${86 - 72 * grown(0)}`} stroke={INK} strokeWidth="13" />
            <path d={`M0 86 V${86 - 72 * grown(0)}`} stroke={PAINTS[3]} strokeWidth="7" />
            <path d="M0 70 q26 2 34 -22 q-28 0 -34 22" fill={PAINTS[3]} transform={`translate(0 70) scale(${grown(0)}) translate(0 -70)`} />
          </g>
        )}
        {[0, 1, 2, 4, 6, 7].map((paint, i) => {
          const k = grown(i + 1);
          return k > 0 && <path key={paint} d={petal} fill={PAINTS[paint]} transform={`rotate(${i * 60}) scale(${k})`} />;
        })}
        {grown(1) > 0 && <circle r={17 * grown(1)} fill="#fff3c4" />}
      </g>
      {happy > 0 && (
        <g opacity={happy} fill="none" stroke={INK} strokeWidth="3.5">
          <path d="M-7 -4 v1 M7 -4 v1" strokeWidth="5" />
          <path d="M-7 4 Q0 11 7 4" />
        </g>
      )}
    </g>
  );
}

/** A canvas on an easel: the marble rolls along behind it, and meanwhile a flower is painted on it, which smiles as the marble comes out. */
function CanvasArt({ slot, layer, ages: [brush, out] }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const x = w / 2;
  const { half, top, bottom } = CANVAS;
  if (layer === "back") {
    const leg = (d: string) => (
      <g fill="none" strokeLinecap="round">
        <path d={d} stroke={INK} strokeWidth="15" />
        <path d={d} stroke="#c98a4b" strokeWidth="8" />
      </g>
    );
    return (
      <InSpot>
        {leg(`M${x} ${top - 14} L${x - 74} ${h + 48} M${x} ${top - 14} L${x + 74} ${h + 48}`)}
        <TrackRail a={{ x: 0, y: 0 }} b={{ x: x + half + 8, y: 78 }} />
      </InSpot>
    );
  }
  const dry = ease(brush, FLOWER.dryS, SETTLED_S - 0.3);
  return (
    <g>
      <InSpot>
        <rect x={x - half} y={top} width={2 * half} height={bottom - top} rx="6" fill="#fff" stroke={INK} strokeWidth="4" />
        <path d={`M${x - half + 8} ${bottom - 7} H${x + half - 7} V${top + 8}`} fill="none" stroke="#e6dff5" strokeWidth="7" />
        {/* The easel's ledge and its clamp on top hold the canvas */}
        <rect x={x - half - 12} y={bottom - 2} width={2 * half + 24} height="15" rx="6" fill="#c98a4b" stroke={INK} strokeWidth="4" />
        <rect x={x - 13} y={top - 16} width="26" height="22" rx="6" fill="#c98a4b" stroke={INK} strokeWidth="4" />
        <Flower x={x} grown={() => 0} happy={0} />
      </InSpot>
      {brush >= 0 && dry < 1 && (
        <SpotLayer layer="front" box={{ x: x - half, y: top, w: 2 * half, h: bottom - top }} fade={1 - dry} rest={!stirring(brush)}>
          <Flower
            x={x}
            grown={(i) => Math.max(0, ease(brush, i * 0.1, i * 0.1 + 0.22) + wobble(brush - i * 0.1 - 0.22, 0.14, 16, 6))}
            happy={ease(out, 0, 0.2) * (out >= 0 ? 1 : 0)}
          />
        </SpotLayer>
      )}
    </g>
  );
}

/** The colour run's parts, in the order a tap brings them. */
export const COLOR_SPOTS: SpotPart[] = [
  {
    id: "paintpots",
    steps: POTS.length,
    way: potsWay,
    Art: PotsArt,
    sound: (step) => {
      playPlop();
      playPlink(step * 2);
    },
  },
  { id: "pinwheel", way: pinwheelWay, Art: PinwheelArt, sound: playWhirr, cheer: true },
  { id: "umbrella", way: umbrellaWay, Art: UmbrellaArt, sound: playInflate, cheer: true },
  {
    id: "painttube",
    steps: 2,
    way: tubeWay,
    Art: TubeArt,
    sound: (step) => {
      if (step === 0) playGulp();
      else {
        playPop();
        playSpit();
      }
    },
    cheer: true,
  },
  { id: "crayons", steps: CRAYONS.count, way: crayonsWay, Art: CrayonsArt, sound: (step) => playCountNote(step) },
  { id: "canvas", steps: 2, way: canvasWay, Art: CanvasArt, sound: (step) => (step === 0 ? playScrub() : playTwinkle()) },
];
