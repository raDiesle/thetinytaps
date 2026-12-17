// The wooden run's own new parts for its spots, beside the four that came first (`spotParts.tsx`): toys out of a wooden
// toy box – organ pipes as stairs, a row of dominoes, a chick on a spring in its box and a cuckoo clock. Each is laid
// out in the spot's own frame (`localWay`), its way and its drawing from the same numbers.

import { playClimbNote, playKnock, playPop, playTick, playWhee } from "@/lib/sfx";
import { playCuckoo } from "@/lib/realSounds";
import { wobble, wobbleSeconds } from "./level";
import { BALL_R, line, type Pt, quad } from "./path";
import { InSpot, SpotLayer } from "./spotParts";
import { localWay, slotSize, spotHit } from "./track";
import { anyStirring, stirring } from "./trackPieces";
import { INK, type SpotArtProps, type SpotPart } from "./trackTheme";

/** 0 before `a`, 1 after `b`, and smoothly from one to the other between them. */
const ease = (x: number, a: number, b: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Up within `rise` seconds of a hit, held until `hold`, and back down by `end`: 0 at rest. */
const upAndBack = (age: number, rise: number, hold: number, end: number) => (age < 0 ? 0 : ease(age, 0, rise) * (1 - ease(age, hold, end)));

/** A rail through `pts` of the marble's middle, drawn under it. */
function Chute({ pts }: { pts: Pt[] }) {
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y + BALL_R + 5}`).join(" ");
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth="14" />
      <path d={d} stroke="#c98a4b" strokeWidth="8" />
      <path d={d} stroke="#fff" strokeWidth="2" opacity="0.45" transform="translate(0 -2)" />
    </g>
  );
}

// Organ pipes

/** How many pipes the stairs have. */
const PIPES = 4;
/** The pipes' colours, tall to short. */
const PIPE_COLORS = ["#ff595e", "#ffb703", "#43aa8b", "#3a86ff"];
/** How far a pipe sinks under a marble, and how quickly it comes up again. */
const PIPE_DIP = [9, 20, 5] as const;

/** Where the marble's middle lands on pipe `i`. */
const pipeTop = (i: number, w: number, h: number): Pt => ({ x: (w * (i + 0.5)) / PIPES, y: (h * (i + 1)) / PIPES });

/** Down four organ pipes like stairs, each sinking a little and singing its note. */
function PipesArt({ slot, layer, ages }: SpotArtProps) {
  if (layer === "front") return null;
  const { w, h } = slotSize(slot);
  const rest = !anyStirring(ages, wobbleSeconds(PIPE_DIP[2]));
  const foot = h + 52;
  const pw = w / PIPES - 7;
  return (
    <>
      {ages.map((age, i) => {
        const { x, y } = pipeTop(i, w, h);
        const top = y + BALL_R + 2;
        const puff = upAndBack(age, 0.08, 0.1, 0.5);
        return (
          <SpotLayer key={i} layer="back" rest={rest} box={{ x: x - pw / 2 - 6, y: top - 14, w: pw + 12, h: foot - top + 20 }}>
            <g transform={`translate(0 ${Math.abs(wobble(age, ...PIPE_DIP))})`}>
              <rect x={x - pw / 2} y={top} width={pw} height={foot - top - 10} rx="9" fill={PIPE_COLORS[i]} stroke={INK} strokeWidth="3.5" />
              {foot - top > 50 && <rect x={x - pw / 2 + 6} y={top + 14} width="7" height={foot - top - 34} rx="3.5" fill="#fff" opacity="0.4" />}
              {/* The pipe's mouth, which opens as it sings; the shortest has no room for one */}
              {foot - top > 50 && <ellipse cx={x} cy={foot - 33} rx={11 + 2 * puff} ry={4.5 + 7 * puff} fill={INK} />}
              <rect x={x - pw / 2 - 3} y={top - 5} width={pw + 6} height="12" rx="6" fill="#fff3da" stroke={INK} strokeWidth="3.5" />
            </g>
          </SpotLayer>
        );
      })}
      <InSpot>
        <rect x="-4" y={foot - 12} width={w + 8} height="16" rx="8" fill="#a8703a" stroke={INK} strokeWidth="3.5" />
      </InSpot>
    </>
  );
}

const PIPE_STAIRS: SpotPart = {
  id: "pipes",
  steps: PIPES,
  way: localWay((w, h) => {
    const tops = Array.from({ length: PIPES }, (_, i) => pipeTop(i, w, h));
    return [
      { pts: quad({ x: 0, y: 0 }, { x: tops[0].x, y: -8 }, tops[0], 12) },
      ...tops.map((a, i) => {
        const b = tops[i + 1] ?? { x: w, y: h };
        return { pts: tops[i + 1] ? quad(a, { x: (a.x + b.x) / 2 + 12, y: a.y - 58 }, b, 16) : line(a, b), event: spotHit(i), speed: 420 };
      }),
    ];
  }),
  Art: PipesArt,
  sound: (step) => playClimbNote(PIPES - 1 - step),
};

// Dominoes

/** How many dominoes stand in the row, and how tall and thick one is. */
const DOMINO = { n: 6, h: 80, w: 14, colors: ["#ff595e", "#ffb703", "#8ac926", "#1fb6d8", "#6a4c93", "#ff8fab"] };
/** How far one falls (degrees), when they get up again and when they all stand. */
const FALL = { deg: 64, up: 1.5, standing: 2.1 };

/** The flat end of the dominoes' chute begins here. */
const dominoRow = (w: number, h: number): [Pt, Pt] => [
  { x: 46, y: h - 26 },
  { x: w, y: h },
];
/** Where domino `i` stands along the row (the marble's middle as it passes it). */
const dominoAt = (i: number, w: number, h: number): Pt => {
  const [a, b] = dominoRow(w, h);
  const x = 66 + (i * (w - 118)) / (DOMINO.n - 1);
  return { x, y: a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y) };
};

/** Along a row of dominoes falling one after the other with the marble; a moment later they all stand again. */
function DominoesArt({ slot, layer, ages }: SpotArtProps) {
  if (layer === "front") return null;
  const { w, h } = slotSize(slot);
  const rest = !anyStirring(ages, FALL.standing);
  return (
    <>
      {ages.map((age, i) => {
        const { x, y } = dominoAt(i, w, h);
        const foot = y + BALL_R + 1;
        const deg = age < 0 ? 0 : FALL.deg * ease(age, 0, 0.22) * (1 - ease(age, FALL.up, FALL.standing));
        return (
          <SpotLayer
            key={i}
            layer="back"
            rest={rest}
            box={{ x: x - 12, y: foot - DOMINO.h - 5, w: 24, h: DOMINO.h + 10 }}
            turn={{ deg, x: x + DOMINO.w / 2, y: foot }}
          >
            <rect x={x - DOMINO.w / 2} y={foot - DOMINO.h} width={DOMINO.w} height={DOMINO.h} rx="4" fill={DOMINO.colors[i]} stroke={INK} strokeWidth="3" />
            <path d={`M${x - DOMINO.w / 2 + 2} ${foot - DOMINO.h / 2}h${DOMINO.w - 4}`} stroke={INK} strokeWidth="2" />
            <circle cx={x} cy={foot - DOMINO.h * 0.75} r="2.8" fill="#fff" />
            <circle cx={x} cy={foot - DOMINO.h * 0.25} r="2.8" fill="#fff" />
          </SpotLayer>
        );
      })}
      <InSpot>
        <Chute pts={[...quad({ x: 8, y: 2 }, { x: 14, y: h - 34 }, dominoRow(w, h)[0], 12), { x: w, y: h }]} />
      </InSpot>
    </>
  );
}

const DOMINOES: SpotPart = {
  id: "dominoes",
  steps: DOMINO.n,
  way: localWay((w, h) => {
    const at = Array.from({ length: DOMINO.n }, (_, i) => dominoAt(i, w, h));
    const [a, b] = dominoRow(w, h);
    const start = { x: at[0].x - 16, y: a.y + ((at[0].x - 16 - a.x) / (b.x - a.x)) * (b.y - a.y) };
    const hits = [start, ...at.slice(1).map((p) => ({ x: p.x - 16, y: p.y - (16 * (b.y - a.y)) / (b.x - a.x) })), b];
    return [
      { pts: [...quad({ x: 0, y: 0 }, { x: 12, y: h - 34 }, a, 14), start], speed: 420 },
      ...hits.slice(1).map((p, i) => ({ pts: line(hits[i], p), event: spotHit(i), speed: 310 })),
    ];
  }),
  Art: DominoesArt,
  sound: (step) => playKnock(560 + 60 * step),
};

// A chick on a spring in its box

/** The box, its top's middle at `x`, `top` below the way out. */
const BOX = { w: 108, h: 74, lid: 12 };
/** Where the box stands and the marble lands on its lid. */
const boxAt = (w: number, h: number) => ({ x: w * 0.4, top: h - 16 });
/** The chick's way up and down: up after `rise` seconds, staying till `hold`, back in its box by `end`. */
const CHICK = { up: 92, rise: 0.16, hold: 1, end: 1.6 };
/** How the chick sways on its spring. */
const CHICK_SWAY = [13, 15, 2.6] as const;

/** Onto the lid of a box, out of which a chick on a spring jumps and tosses the marble on. */
function ChickArt({ slot, layer, ages: [age] }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const { x, top } = boxAt(w, h);
  const out = upAndBack(age, CHICK.rise, CHICK.hold, CHICK.end);
  const rest = !stirring(age, CHICK.end);
  const reach = 14 + CHICK.up * out;
  if (layer === "front")
    return (
      <InSpot>
        <rect x={x - BOX.w / 2} y={top} width={BOX.w} height={BOX.h} rx="8" fill="#ff595e" stroke={INK} strokeWidth="4" />
        <rect x={x - BOX.w / 2 + 9} y={top + 12} width={BOX.w - 18} height={BOX.h - 24} rx="6" fill="#ffd166" stroke={INK} strokeWidth="3" />
        <path d={starPath(x, top + BOX.h / 2, 19)} fill="#fff3da" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        {/* Its crank */}
        <path d={`M${x - BOX.w / 2} ${top + 44}h-16v-16`} fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={x - BOX.w / 2 - 16} cy={top + 25} r="7" fill="#3a86ff" stroke={INK} strokeWidth="3" />
      </InSpot>
    );
  return (
    <>
      <SpotLayer
        layer="back"
        rest={rest}
        box={{ x: x - 50, y: top - CHICK.up - 40, w: 100, h: CHICK.up + 90 }}
        turn={{ deg: out * wobble(age, ...CHICK_SWAY), x, y: top + 20 }}
        fade={rest ? 0 : 1}
      >
        <path d={springPath(x, top + 20, top + 20 - reach)} fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <path d={springPath(x, top + 20, top + 20 - reach)} fill="none" stroke="#cfd8e3" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${x} ${top + 14 - reach})`}>
          <path d="M-25 2q-15-4-16-18q14-2 19 8zM25 2q15-4 16-18q-14-2-19 8z" fill="#ffb703" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <circle r="27" fill="#ffd93d" stroke={INK} strokeWidth="3.5" />
          <path d="M-5-26q-4-12 3-13q0 6 3 6q3-6 8-4q-4 4-5 11" fill="#ffb703" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="-10" cy="-5" r="4" fill={INK} />
          <circle cx="10" cy="-5" r="4" fill={INK} />
          <circle cx="-8.7" cy="-6.5" r="1.4" fill="#fff" />
          <circle cx="11.3" cy="-6.5" r="1.4" fill="#fff" />
          <path d="M-7 4q7-5 14 0q-7 10-14 0z" fill="#ff7b00" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="-17" cy="5" r="4" fill="#ff8fab" opacity="0.7" />
          <circle cx="17" cy="5" r="4" fill="#ff8fab" opacity="0.7" />
        </g>
      </SpotLayer>
      <SpotLayer
        layer="back"
        rest={rest}
        box={{ x: x - BOX.w / 2 - 10, y: top - BOX.lid - 6, w: BOX.w + 20, h: BOX.lid + 12 }}
        turn={{ deg: -112 * out, x: x - BOX.w / 2, y: top }}
      >
        <rect x={x - BOX.w / 2 - 4} y={top - BOX.lid} width={BOX.w + 8} height={BOX.lid} rx="6" fill="#3a86ff" stroke={INK} strokeWidth="3.5" />
      </SpotLayer>
    </>
  );
}

/** A five-pointed star round `x`, `y`. */
const starPath = (x: number, y: number, r: number) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.46 : r;
    return `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
  }).join("L")}Z`;

/** A spring zigzagging up from `y0` to `y1` round `x`. */
const springPath = (x: number, y0: number, y1: number) =>
  `M${x} ${y0}${Array.from({ length: 7 }, (_, i) => `L${x + (i % 2 ? -13 : 13)} ${(y0 + ((i + 0.5) / 7) * (y1 - y0)).toFixed(1)}`).join("")}L${x} ${y1.toFixed(1)}`;

const CHICK_BOX: SpotPart = {
  id: "chick",
  way: localWay((w, h) => {
    const { x, top } = boxAt(w, h);
    const lid = { x, y: top - BOX.lid - BALL_R - 1 };
    return [
      { pts: quad({ x: 0, y: 0 }, { x: x - 18, y: 0 }, lid, 14) },
      { pts: quad(lid, { x: (lid.x + w) / 2 - 6, y: -h - 70 }, { x: w, y: h }, 28), event: spotHit(), speed: 420 },
    ];
  }),
  Art: ChickArt,
  sound: () => {
    playPop();
    playWhee();
  },
  cheer: true,
};

// A cuckoo clock

/** The clock's case: its left and right wall, its eaves and its foot, and its face round `cy`. */
const CLOCK = { x0: 48, x1: 208, eaves: 4, foot: 170, cy: 92, r: 43 };
/** The middle between its walls. */
const CLOCK_CX = (CLOCK.x0 + CLOCK.x1) / 2;
/** How long the hands run round once the marble is inside, and the cuckoo's way out and back in. */
const CLOCK_RUN_S = 1;
const CUCKOO = { rise: 0.15, hold: 1, end: 1.35 };

/** Into a cuckoo clock, whose hands run round; as the marble comes out below, the cuckoo looks out above. */
function ClockArt({ slot, layer, ages: [inAge, outAge] }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const cx = CLOCK_CX;
  if (layer === "back")
    return (
      <InSpot>
        <Chute
          pts={[
            { x: 4, y: 2 },
            { x: CLOCK.x0 + 24, y: 12 },
          ]}
        />
        <Chute
          pts={[
            { x: CLOCK.x1 - 40, y: h - 14 },
            { x: w, y: h },
          ]}
        />
      </InSpot>
    );
  const turn = inAge < 0 ? 360 : 360 * ease(inAge, 0, CLOCK_RUN_S);
  const handsRest = !stirring(inAge, CLOCK_RUN_S);
  const bird = upAndBack(outAge, CUCKOO.rise, CUCKOO.hold, CUCKOO.end);
  const birdRest = !stirring(outAge, CUCKOO.end);
  const door = { x: cx, y: 14 };
  return (
    <>
      <InSpot>
        <rect
          x={CLOCK.x0}
          y={CLOCK.eaves - 10}
          width={CLOCK.x1 - CLOCK.x0}
          height={CLOCK.foot - CLOCK.eaves + 10}
          rx="10"
          fill="#b5773c"
          stroke={INK}
          strokeWidth="4"
        />
        <path d={`M${CLOCK.x0 + 14} ${CLOCK.foot - 12}h${CLOCK.x1 - CLOCK.x0 - 28}`} stroke="#8a5a2b" strokeWidth="5" strokeLinecap="round" />
        <path d={`M${CLOCK.x0 - 2} ${CLOCK.eaves - 6}L${cx} -50L${CLOCK.x1 + 2} ${CLOCK.eaves - 6}z`} fill="#b5773c" />
        {/* The openings the marble goes in and comes out by */}
        <path d={`M${CLOCK.x0 + 2} -14h12a26 26 0 0 1 0 52h-12z`} fill="#4a2c17" stroke={INK} strokeWidth="3" />
        <path d={`M${CLOCK.x1 - 2} ${h - 36}h-12a26 26 0 0 0 0 52h12z`} fill="#4a2c17" stroke={INK} strokeWidth="3" />
        <path
          d={`M${CLOCK.x0 - 18} ${CLOCK.eaves - 12}L${cx} -66L${CLOCK.x1 + 18} ${CLOCK.eaves - 12}l-13 13L${cx} -36L${CLOCK.x0 - 5} ${CLOCK.eaves + 1}z`}
          fill="#43aa8b"
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <circle cx={cx} cy={CLOCK.cy} r={CLOCK.r} fill="#fff8ea" stroke={INK} strokeWidth="4" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <circle key={i} cx={cx + 34 * Math.sin(a)} cy={CLOCK.cy - 34 * Math.cos(a)} r={i % 3 ? 2 : 3.5} fill={i % 3 ? "#b5773c" : "#ff595e"} />;
        })}
        <path d={`M${door.x - 17} ${door.y + 20}v-20a17 17 0 0 1 34 0v20z`} fill="#4a2c17" stroke={INK} strokeWidth="3.5" />
      </InSpot>
      {[
        { deg: turn / 12 + 60, length: 18, width: 7 },
        { deg: turn, length: 27, width: 5 },
      ].map((hand, i) => (
        <SpotLayer key={i} layer="front" rest={handsRest} box={{ x: cx - 34, y: CLOCK.cy - 34, w: 68, h: 68 }} turn={{ deg: hand.deg, x: cx, y: CLOCK.cy }}>
          <path d={`M${cx} ${CLOCK.cy}v${-hand.length}`} stroke={INK} strokeWidth={hand.width} strokeLinecap="round" />
          <circle cx={cx} cy={CLOCK.cy} r="5" fill="#ff595e" stroke={INK} strokeWidth="2.5" />
        </SpotLayer>
      ))}
      <SpotLayer
        layer="front"
        rest={birdRest}
        box={{ x: door.x - 34, y: door.y - 34, w: 76, h: 66 }}
        turn={{ deg: wobble(outAge, 10, 18, 2.5) * bird, x: door.x, y: door.y + 12, scale: 0.45 + 0.55 * bird }}
        fade={bird}
      >
        <path d={`M${door.x - 14} ${door.y + 6}l-16-6l3 13z`} fill="#1b6ca8" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx={door.x} cy={door.y + 4} rx="20" ry="18" fill="#3aa0e0" stroke={INK} strokeWidth="3.5" />
        <ellipse cx={door.x + 4} cy={door.y + 12} rx="11" ry="8" fill="#fff3da" />
        <path d={`M${door.x + 17} ${door.y - 4}l18 6l-17 7z`} fill="#ffb703" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <circle cx={door.x + 7} cy={door.y - 3} r="4" fill={INK} />
        <circle cx={door.x + 8.4} cy={door.y - 4.4} r="1.4" fill="#fff" />
      </SpotLayer>
      {/* The shutters, shut at rest and folded aside while the cuckoo is out */}
      {[-1, 1].map((side) => (
        <SpotLayer
          key={side}
          layer="front"
          rest={birdRest}
          box={{ x: door.x - 24, y: door.y - 24, w: 48, h: 48 }}
          turn={{ deg: side * 8 * bird, x: door.x, y: door.y, dx: side * 22 * bird }}
        >
          <path
            d={side < 0 ? `M${door.x} ${door.y - 17}a17 17 0 0 0-17 17v20h17z` : `M${door.x} ${door.y - 17}a17 17 0 0 1 17 17v20h-17z`}
            fill="#ffd166"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx={door.x + side * 5} cy={door.y + 6} r="2.2" fill={INK} />
        </SpotLayer>
      ))}
    </>
  );
}

const CUCKOO_CLOCK: SpotPart = {
  id: "clock",
  steps: 2,
  way: localWay((w, h) => {
    const into = { x: CLOCK.x0 + 24, y: 12 };
    const out = { x: CLOCK.x1 - 26, y: h - 10 };
    return [
      { pts: line({ x: 0, y: 0 }, into) },
      {
        pts: [...quad(into, { x: CLOCK_CX, y: 30 }, { x: CLOCK_CX, y: 80 }, 10), ...quad({ x: CLOCK_CX, y: 80 }, { x: CLOCK_CX, y: h - 26 }, out, 10).slice(1)],
        event: spotHit(0),
        speed: 270,
        inside: true,
      },
      { pts: line(out, { x: w, y: h }), event: spotHit(1) },
    ];
  }),
  Art: ClockArt,
  sound: (step) => (step ? playCuckoo() : playTick()),
};

/** The wooden toy box's own parts. */
export const WOOD_TOYS: SpotPart[] = [PIPE_STAIRS, CUCKOO_CLOCK, DOMINOES, CHICK_BOX];
