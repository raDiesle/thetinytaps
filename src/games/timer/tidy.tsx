import { memo, useMemo, type CSSProperties } from "react";
import { type Frame, holdToEnd, keyframes } from "./keyframes";
import { Draw, INK, Layer, LeftGlow, STAGE_H, STAGE_W } from "./scenes";
import { PLACE_IDS, painted } from "./tidyPainted";

// Tidy Up (H-118, user request, 21 November 2026: a timer for tidying up, best at five minutes): toys lie on the rug
// of a children's room, the open toy box stands at the right, and a toy gantry crane runs along its beam above them.
// One toy after the other it drives over a toy, lets its claw down, grips, lifts it, carries it over the box and lets
// it fall straight down onto its own place in the heap – nearest the box first, so the empty floor grows from the box
// outwards – until the floor is empty and the box full; the last one lands as the time is up. What lies on the floor is
// the time left. Everything that moves is a small layer on keyframes written once for the run (`TidyKeyframes`): the
// trolley, the rope, the claw and its fingers, and each toy, all from one plan (`tidyTimes`), so they move in step.

/** A toy's size on the floor (its layer is TOY × TOY, its painted picture standing on its bottom edge). */
export const TOY = 112;

/**
 * Where the toys lie on the rug: `x` the middle, `y` the bottom. Three rows, each half a toy aside from the next, so a
 * toy in front covers at most a corner of one behind and the claw reaches each from above.
 */
export const TOY_PLACES: { x: number; y: number }[] = [
  ...[336, 441, 546, 651, 756, 861, 966].map((x) => ({ x, y: 680 })),
  ...[288, 393, 498, 603, 708, 813, 918].map((x) => ({ x, y: 748 })),
  ...[340, 445, 550, 655, 760, 865].map((x) => ({ x, y: 816 })),
];

/**
 * How many toys lie on the floor, for a run of any length: one on every place, twenty, each a toy of its own.
 * Five minutes tidies one every 15 seconds, ten minutes (the Tidy-Up Song's long video) one every 30; a shorter or
 * longer run tidies all of them, only faster or slower (user request, 24 November 2026).
 */
export const MAX_TOYS = TOY_PLACES.length;

/**
 * The toys, painted (the Tidy-Up Song's twenty cut-outs, `bilder/aufraeumlied/spielzeug-*`): every one different, so no
 * toy lies twice on the rug (user request, 4 December 2026: the drawn eight kinds repeated). In the order the crane
 * takes them, the places' sorts taking turns, so two toys of a sort never follow each other.
 */
export const TOY_PICTURES: string[] = [0, 1, 2, 3].flatMap((n) => PLACE_IDS.map((place) => `spielzeug-${place}-${(n + PLACE_IDS.indexOf(place)) % 4}`));

/** The toy box, painted (the song's `platz-box`): its left and right edge, its top, where its front starts covering what is in it (`rim`), and the floor it stands on. */
export const BOX = { left: 1024, right: 1304, top: 632, rim: 670, bottom: 800 } as const;

/** The box's middle: the trolley waits above it before the first toy. */
export const BOX_MIDDLE = (BOX.left + BOX.right) / 2;

/** How big a toy lies in the heap, as a share of its size on the floor, so all of them fit in the box. */
export const HEAP_SCALE = 0.45;

/** How many toys lie in each row of the heap, from the bottom up: as many as `MAX_TOYS`. */
export const HEAP_ROWS = [5, 5, 5, 5] as const;

/**
 * Where the n-th toy to land lies in the box: `x` its middle, `y` its bottom. Rows from the bottom up, each row on the
 * one below, the bottom row half hidden behind the box's front, so the heap is seen growing over the rim.
 */
export function heapSlot(n: number): { x: number; y: number } {
  let row = 0;
  let i = n;
  while (row < HEAP_ROWS.length - 1 && i >= HEAP_ROWS[row]) i -= HEAP_ROWS[row++];
  const inRow = HEAP_ROWS[row];
  // A small stagger, so the heap looks thrown in, not set in a grid; every other row shifted half a toy.
  const wobble = ((n * 7) % 5) - 2;
  const shift = row % 2 ? 10 : -10;
  return { x: BOX_MIDDLE + shift + (i - (inRow - 1) / 2) * 44 + 2 * wobble, y: BOX.rim + 22 - row * 34 + Math.abs(wobble) };
}

/** The crane's beam, from its left post to its right one: its top and height. */
export const BEAM = { left: 160, right: 1340, y: 110, h: 34 } as const;

/** The crane's posts: their left edges and width; they stand on the floor at `foot`. */
export const POSTS = { xs: [168, 1314], w: 26, foot: 830 } as const;

/** The trolley hanging under the beam: its size, its top at the beam's bottom. */
export const TROLLEY = { w: 100, h: 46, y: BEAM.y + BEAM.h } as const;

/** Where the rope leaves the trolley. */
const ROPE_TOP = TROLLEY.y + TROLLEY.h;

/**
 * The claw: its box, where a toy's top lies in it when gripped (`grip` below its top), and its top at rest, high
 * enough that a toy it carries passes over the full heap.
 */
export const CLAW = { w: 140, h: 100, grip: 30, rest: 234 } as const;

/** The bottom of a toy the claw carries: above the heap's top, so it never passes through it. */
export const CARRY_BOTTOM = CLAW.rest + CLAW.grip + TOY;

/** The claw's top when it grips the toy at `place`. */
export const gripTop = (place: { y: number }) => place.y - TOY - CLAW.grip;

/** The longest the rope gets: down to the front row. */
const ROPE_MAX = Math.max(...TOY_PLACES.map(gripTop)) - ROPE_TOP + 8;

/** The rope's length when the claw's top is at `top`, as a share of `ROPE_MAX` (it is a line scaled from the trolley). */
const ropeScale = (top: number) => (top - ROPE_TOP + 6) / ROPE_MAX;

/** How far the claw's fingers turn out when open, in degrees. */
const OPEN_DEG = 24;

/** A toy on the floor, where it lies in the heap, and its painted picture. */
export interface TidyToy {
  x: number;
  y: number;
  picture: string;
  slot: { x: number; y: number };
}

/**
 * The toys of a run with `count` of them, in the order the crane takes them: spread over the places, the one
 * nearest the box first (of two above each other the front one), so the empty floor grows from the box outwards.
 */
export function tidyToys(count: number): TidyToy[] {
  const n = TOY_PLACES.length;
  const picked = Array.from({ length: count }, (_, i) => (count === 1 ? n - 1 : Math.round((i * (n - 1)) / (count - 1))));
  return picked
    .map((i) => TOY_PLACES[i])
    .sort((a, b) => b.x - a.x || b.y - a.y)
    .map((place, k) => ({ ...place, picture: TOY_PICTURES[k % TOY_PICTURES.length], slot: heapSlot(k) }));
}

/**
 * How one toy's turn is shared out, after its fall is set aside: a short rest above the box, the way to the toy, the
 * claw going down, gripping, coming up and the way back to the box. They add up to one.
 */
export const CYCLE = { rest: 0.04, move: 0.28, lower: 0.15, grip: 0.08, raise: 0.15, carry: 0.3 } as const;

/** How long a toy falls from the open claw into the box at most, in ms (less when toys come quickly). */
export const FALL_MS = 600;

/** One toy's turn, in ms after the start. */
export interface ToyTimes {
  /** The trolley sets off from where the toy before landed. */
  leave: number;
  /** It stands over the toy, and the claw starts down. */
  over: number;
  /** The claw is down round the toy and closes. */
  down: number;
  /** It has gripped the toy and lifts it. */
  gripped: number;
  /** The toy is up, and the trolley carries it to the box. */
  up: number;
  /** Over its place in the box the claw opens, and the toy falls straight down. */
  open: number;
  /** It lies in the box. */
  land: number;
}

/** Works out every toy's turn for a run of `total` ms with `count` toys: each gets the same share, the last lands at the end. */
export function tidyTimes(total: number, count: number): ToyTimes[] {
  const unit = total / count;
  const fall = Math.min(FALL_MS, unit * 0.07);
  const work = unit - fall;
  return Array.from({ length: count }, (_, k) => {
    let at = k * unit;
    const step = (share: number) => {
      at += share * work;
      return at;
    };
    const leave = step(CYCLE.rest);
    const over = step(CYCLE.move);
    const down = step(CYCLE.lower);
    const gripped = step(CYCLE.grip);
    const up = step(CYCLE.raise);
    const open = step(CYCLE.carry);
    return { leave, over, down, gripped, up, open, land: (k + 1) * unit };
  });
}

/** A toy's place in the box as a transform of its layer on the floor (scaled from its middle). */
function inBox(toy: TidyToy) {
  const dx = ((toy.slot.x - toy.x) / TOY) * 100;
  const dy = ((toy.slot.y - (HEAP_SCALE * TOY) / 2 - (toy.y - TOY / 2)) / TOY) * 100;
  return `translate(${dx.toFixed(2)}%, ${dy.toFixed(2)}%) scale(${HEAP_SCALE})`;
}

/**
 * The crane's and the toys' ways as keyframes made for this run, since how many toys there are and when each is
 * carried depends on the time set. The layers name them by `--tm-anim`.
 */
function TidyKeyframes({ total, toys, times }: { total: number; toys: TidyToy[]; times: ToyTimes[] }) {
  const trolley: Frame[] = [{ at: 0, transform: "translateX(0%)" }];
  const claw: Frame[] = [{ at: 0, transform: "translateY(0%)" }];
  const rope: Frame[] = [{ at: 0, transform: `scaleY(${ropeScale(CLAW.rest).toFixed(4)})` }];
  const fingers: Frame[] = [{ at: 0, transform: `rotate(calc(var(--tm-side) * ${OPEN_DEG}deg))` }];
  const along = (x: number) => `translateX(${(((x - BOX_MIDDLE) / TROLLEY.w) * 100).toFixed(2)}%)`;
  const clawAt = (top: number) => `translateY(${(((top - CLAW.rest) / CLAW.h) * 100).toFixed(2)}%)`;
  const ropeAt = (top: number) => `scaleY(${ropeScale(top).toFixed(4)})`;
  const turned = (open: boolean) => `rotate(calc(var(--tm-side) * ${open ? OPEN_DEG : 0}deg))`;
  let x = BOX_MIDDLE;
  toys.forEach((toy, k) => {
    const t = times[k];
    const low = gripTop(toy);
    trolley.push({ at: t.leave, transform: along(x) }, { at: t.over, transform: along(toy.x) }, { at: t.up, transform: along(toy.x) });
    x = toy.slot.x;
    trolley.push({ at: t.open, transform: along(x) });
    for (const [frames, at] of [
      [claw, clawAt],
      [rope, ropeAt],
    ] as const)
      frames.push(
        { at: t.over, transform: at(CLAW.rest) },
        { at: t.down, transform: at(low) },
        { at: t.gripped, transform: at(low) },
        { at: t.up, transform: at(CLAW.rest) },
      );
    fingers.push(
      { at: t.down, transform: turned(true) },
      { at: t.gripped, transform: turned(false) },
      { at: t.open, transform: turned(false) },
      { at: t.open + Math.min(200, (t.land - t.open) / 2), transform: turned(true) },
    );
  });
  const end = (frames: Frame[]) => holdToEnd(frames, total);
  const toyFrames = toys.map((toy, k) => {
    const t = times[k];
    const lift = ((CARRY_BOTTOM - toy.y) / TOY) * 100;
    const carried = (dx: number) => `translate(${dx.toFixed(2)}%, ${lift.toFixed(2)}%) scale(1)`;
    return keyframes(`tm-tidy-toy-${k}`, total, [
      { at: 0, transform: "translate(0%, 0%) scale(1)" },
      { at: t.gripped, transform: "translate(0%, 0%) scale(1)" },
      { at: t.up, transform: carried(0) },
      { at: t.open, transform: carried(((toy.slot.x - toy.x) / TOY) * 100), ease: "ease-in" },
      { at: t.land, transform: inBox(toy) },
      { at: total, transform: inBox(toy) },
    ]);
  });
  // Which toy covers which: on the rug the rows in front cover those behind, in the box each toy landing lies over
  // those already in it (it changes as it starts falling, high above the others).
  const stackFrames = toys.map((toy, k) => {
    const at = ((times[k].open / total) * 100).toFixed(3);
    return `@keyframes tm-tidy-z-${k} {0% { z-index: ${rowOf(toy)}; animation-timing-function: step-end; } ${at}% { z-index: ${10 + k}; } 100% { z-index: ${10 + k}; }}`;
  });
  return (
    <style>
      {[
        keyframes("tm-tidy-trolley", total, end(trolley)),
        keyframes("tm-tidy-claw", total, end(claw)),
        keyframes("tm-tidy-rope", total, end(rope)),
        keyframes("tm-tidy-fingers", total, end(fingers)),
        ...toyFrames,
        ...stackFrames,
      ].join("\n")}
    </style>
  );
}

/** A toy's row on the rug, from the back (1) to the front (3), so the rows in front cover those behind. */
const rowOf = (toy: { y: number }) => [...new Set(TOY_PLACES.map((p) => p.y))].sort((a, b) => a - b).indexOf(toy.y) + 1;

/** The crane's red, its light and shaded sides, and the yellow beam's (a toy building set's colours). */
const RED = { face: "#e8483c", light: "#f47f72", dark: "#b8332a", hole: "#7d1d17" };
const YELLOW = { face: "#ffd43b", light: "#ffe98a", dark: "#e3a008", hole: "#b9800a" };

/**
 * The room (the Tidy-Up Song's painted room: window, wallpaper, floorboards, the green rug), the crane's frame – two
 * red posts on little wheeled feet, braced to a yellow beam with holes like a toy building set's, the rail the trolley
 * runs on under it – and the soft shadows on the floor; drawn once.
 */
const TidyBackdrop = memo(function TidyBackdrop() {
  const rail = BEAM.y + BEAM.h;
  return (
    <Layer x={0} y={0} w={STAGE_W} h={STAGE_H} className="tm-back">
      <Draw w={STAGE_W} h={STAGE_H} bleed>
        <image href={painted("zimmer")} width={STAGE_W} height={STAGE_H} preserveAspectRatio="xMidYMid slice" />
        {/* Shadows on the floor: under the box and the posts' feet. */}
        <ellipse cx={BOX_MIDDLE} cy={BOX.bottom - 2} rx={(BOX.right - BOX.left) * 0.56} ry="16" fill="#3b2a20" opacity="0.2" />
        {POSTS.xs.map((x) => (
          <ellipse key={x} cx={x + POSTS.w / 2} cy={POSTS.foot + 10} rx="58" ry="9" fill="#3b2a20" opacity="0.2" />
        ))}
        {/* The posts, each with its brace to the beam, lit from the left. */}
        {POSTS.xs.map((x, i) => {
          const inward = i === 0 ? 1 : -1;
          const edge = i === 0 ? x + POSTS.w : x;
          const brace = `M${edge} ${rail + 96} L${edge + inward * 96} ${rail}`;
          return (
            <g key={x}>
              <path d={brace} stroke={INK} strokeWidth="18" strokeLinecap="round" />
              <path d={brace} stroke={RED.face} strokeWidth="9" strokeLinecap="round" />
              <rect x={x} y={BEAM.y} width={POSTS.w} height={POSTS.foot - BEAM.y - 18} fill={RED.face} />
              <rect x={x} y={BEAM.y} width="7" height={POSTS.foot - BEAM.y - 18} fill={RED.light} />
              <rect x={x + POSTS.w - 7} y={BEAM.y} width="7" height={POSTS.foot - BEAM.y - 18} fill={RED.dark} />
              <rect x={x} y={BEAM.y} width={POSTS.w} height={POSTS.foot - BEAM.y - 18} fill="none" stroke={INK} strokeWidth="5" />
              {Array.from({ length: 10 }, (_, k) => (
                <circle key={k} cx={x + POSTS.w / 2} cy={rail + 40 + k * 60} r="5" fill={RED.hole} />
              ))}
              {/* The foot: a little carriage on two wheels. */}
              <rect x={x - 26} y={POSTS.foot - 30} width={POSTS.w + 52} height="22" rx="9" fill={RED.dark} stroke={INK} strokeWidth="5" />
              <rect x={x - 20} y={POSTS.foot - 27} width={POSTS.w + 40} height="6" rx="3" fill={RED.light} opacity="0.7" />
              {[x - 8, x + POSTS.w + 8].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy={POSTS.foot - 2} r="12" fill="#495057" stroke={INK} strokeWidth="4" />
                  <circle cx={cx} cy={POSTS.foot - 2} r="4" fill="#ced4da" />
                </g>
              ))}
            </g>
          );
        })}
        {/* The beam: its top seen a little from above, its front with holes, its shaded underside and the rail below. */}
        <path
          d={`M${BEAM.left} ${BEAM.y} L${BEAM.left + 14} ${BEAM.y - 12} H${BEAM.right - 14} L${BEAM.right} ${BEAM.y} Z`}
          fill={YELLOW.light}
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <rect x={BEAM.left} y={BEAM.y} width={BEAM.right - BEAM.left} height={BEAM.h} fill={YELLOW.face} />
        <rect x={BEAM.left} y={rail - 9} width={BEAM.right - BEAM.left} height="9" fill={YELLOW.dark} />
        {Array.from({ length: 19 }, (_, i) => (
          <circle key={i} cx={BEAM.left + 40 + i * 61} cy={BEAM.y + BEAM.h / 2 - 2} r="7" fill={YELLOW.hole} />
        ))}
        <rect x={BEAM.left} y={BEAM.y} width={BEAM.right - BEAM.left} height={BEAM.h} fill="none" stroke={INK} strokeWidth="5" />
        <rect x={BEAM.left + 24} y={rail} width={BEAM.right - BEAM.left - 48} height="7" rx="3" fill="#868e96" stroke={INK} strokeWidth="3" />
        {/* Red plates holding beam and posts together, a bolt in each corner. */}
        {POSTS.xs.map((x) => (
          <g key={x}>
            <rect x={x - 10} y={BEAM.y - 6} width={POSTS.w + 20} height={BEAM.h + 12} rx="7" fill={RED.face} stroke={INK} strokeWidth="5" />
            {[
              [x - 2, BEAM.y + 2],
              [x + POSTS.w + 2, BEAM.y + 2],
              [x - 2, rail - 2],
              [x + POSTS.w + 2, rail - 2],
            ].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.5" fill={RED.light} stroke={INK} strokeWidth="1.5" />
            ))}
          </g>
        ))}
      </Draw>
    </Layer>
  );
});

/** A toy's painted picture, standing on the bottom of its layer. */
function ToyPicture({ name }: { name: string }) {
  return <img src={painted(name)} alt="" draggable={false} />;
}

/**
 * The toys, each a small layer on its own keyframes (`tm-tidy-toy-<n>`, its stacking `tm-tidy-z-<n>`): it lies on the
 * floor until the claw has it, goes up and across with the claw and falls straight down onto its place in the heap.
 * While it lies on the floor it has a soft shadow, and a tap lights it (H-51: what is left); once it is taken, both
 * are gone with it.
 */
const TidyToys = memo(function TidyToys({ toys, times, glow }: { toys: TidyToy[]; times: ToyTimes[]; glow: number }) {
  return (
    <div className="tm-tidy-toys">
      {toys.map((toy, k) => {
        const taken = { "--tm-at": `${times[k].gripped}ms` } as CSSProperties;
        return (
          <Layer
            key={k}
            x={toy.x - TOY / 2}
            y={toy.y - TOY}
            w={TOY}
            h={TOY}
            className="tm-toy tm-tidy-toy"
            style={{ "--tm-anim": `tm-tidy-toy-${k}`, "--tm-z": `tm-tidy-z-${k}`, "--tm-end": inBox(toy), "--tm-z-end": 10 + k } as CSSProperties}
          >
            <div className="tm-tidy-shadow" style={taken} />
            <ToyPicture name={toy.picture} />
            <div className="tm-toy-left" style={taken}>
              <LeftGlow n={glow} />
            </div>
          </Layer>
        );
      })}
    </div>
  );
});

/** The painted toy box's size in its layer, the same picture behind the toys and in front of them. */
const BOX_W = BOX.right - BOX.left;
const BOX_H = BOX.bottom - BOX.top;

/** The box as painted, behind the toys: its dark inside shows over its front's rim; drawn once. */
const BoxBack = memo(function BoxBack() {
  return (
    <Layer x={BOX.left} y={BOX.top} w={BOX_W} h={BOX_H} className="tm-tidy-box">
      <img src={painted("platz-box")} alt="" draggable={false} />
    </Layer>
  );
});

/**
 * The box's front, over the toys that fell in: the same picture again, seen only from its rim down through a window
 * (overflow hidden, still – never a clip path, which drops out while the page turns), so the toys sink in; drawn once.
 */
const BoxFront = memo(function BoxFront() {
  const seen = BOX.bottom - BOX.rim;
  return (
    <Layer x={BOX.left} y={BOX.rim} w={BOX_W} h={seen} className="tm-tidy-box tm-tidy-front">
      <div style={{ top: `${(-(BOX.rim - BOX.top) / seen) * 100}%`, height: `${(BOX_H / seen) * 100}%` }}>
        <img src={painted("platz-box")} alt="" draggable={false} />
      </div>
    </Layer>
  );
});

/**
 * The crane's moving part: the trolley running along the beam's rail, its rope growing down and the claw at its end – a
 * yellow pulley block with two steel fingers, each a small layer turning round its pivot, rubber pads at their tips.
 * The claw sways a little every second, so even a long run never looks stuck (H-63).
 */
const Crane = memo(function Crane({ end }: { end: string }) {
  const part = (x: number, y: number, w: number, h: number): CSSProperties => ({
    left: `${(x / TROLLEY.w) * 100}%`,
    top: `${(y / TROLLEY.h) * 100}%`,
    width: `${(w / TROLLEY.w) * 100}%`,
    height: `${(h / TROLLEY.h) * 100}%`,
  });
  // One finger, drawn on the left; the right one is the same mirrored, each turning round its own pivot.
  const bend = "M46 34 Q20 52 16 74 Q16 88 28 95";
  const finger = (mirror: boolean) => (
    <svg viewBox={`0 0 ${CLAW.w} ${CLAW.h}`} style={mirror ? { transform: "scaleX(-1)" } : undefined}>
      <path d={bend} fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
      <path d={bend} fill="none" stroke="#9aa3ab" strokeWidth="8" strokeLinecap="round" />
      <path d="M42 38 Q22 54 19 72" fill="none" stroke="#e9ecef" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="29" cy="96" r="7.5" fill="#e8590c" stroke={INK} strokeWidth="3.5" />
    </svg>
  );
  return (
    <Layer
      x={BOX_MIDDLE - TROLLEY.w / 2}
      y={TROLLEY.y}
      w={TROLLEY.w}
      h={TROLLEY.h}
      className="tm-tidy-trolley"
      style={{ "--tm-anim": "tm-tidy-trolley", "--tm-trolley-end": end } as CSSProperties}
    >
      <div
        className="tm-tidy-rope"
        style={{ ...part(TROLLEY.w / 2 - 3, TROLLEY.h, 6, ROPE_MAX), "--tm-anim": "tm-tidy-rope", "--tm-rope-rest": ropeScale(CLAW.rest) } as CSSProperties}
      />
      <div
        className="tm-tidy-claw"
        style={{ ...part((TROLLEY.w - CLAW.w) / 2, CLAW.rest - TROLLEY.y, CLAW.w, CLAW.h), "--tm-anim": "tm-tidy-claw" } as CSSProperties}
      >
        <div className="tm-tidy-sway">
          <div className="tm-tidy-finger tm-tidy-left" style={FINGERS}>
            {finger(false)}
          </div>
          <div className="tm-tidy-finger tm-tidy-right" style={FINGERS}>
            {finger(true)}
          </div>
          <svg viewBox={`0 0 ${CLAW.w} ${CLAW.h}`}>
            <rect x="34" y="28" width="72" height="14" rx="6" fill="#868e96" stroke={INK} strokeWidth="4" />
            <rect x="42" y="0" width="56" height="34" rx="11" fill={YELLOW.face} stroke={INK} strokeWidth="5" />
            <path d="M47 7 H93" stroke={YELLOW.light} strokeWidth="4" strokeLinecap="round" />
            <circle cx="70" cy="17" r="9" fill="#495057" stroke={INK} strokeWidth="3" />
            <circle cx="70" cy="17" r="3" fill="#ced4da" />
            {[46, 94].map((cx) => (
              <circle key={cx} cx={cx} cy="35" r="4" fill="#dee2e6" stroke={INK} strokeWidth="2" />
            ))}
          </svg>
        </div>
      </div>
      <Draw w={TROLLEY.w} h={TROLLEY.h}>
        {[22, 78].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="2" r="10" fill="#495057" stroke={INK} strokeWidth="4" />
            <circle cx={cx} cy="2" r="3.5" fill="#ced4da" />
          </g>
        ))}
        <rect x="6" y="9" width={TROLLEY.w - 12} height={TROLLEY.h - 11} rx="10" fill="#fd7e14" />
        <rect x="10" y="12" width={TROLLEY.w - 20} height="7" rx="3.5" fill="#ffa94d" />
        <rect x="6" y={TROLLEY.h - 10} width={TROLLEY.w - 12} height="8" rx="4" fill="#d9480f" />
        <rect x="6" y="9" width={TROLLEY.w - 12} height={TROLLEY.h - 11} rx="10" fill="none" stroke={INK} strokeWidth="5" />
        {/* The drum the rope winds onto. */}
        <rect x="34" y="20" width="32" height="16" rx="5" fill="#ffe8cc" stroke={INK} strokeWidth="3" />
        {[40, 46, 52, 58].map((x) => (
          <path key={x} d={`M${x} 21 L${x + 4} 35`} stroke="#8a6a52" strokeWidth="2.5" />
        ))}
        {[16, 84].map((cx) => (
          <circle key={cx} cx={cx} cy="27" r="3.5" fill="#ffd8a8" stroke={INK} strokeWidth="2" />
        ))}
      </Draw>
    </Layer>
  );
});

/** The fingers' keyframes, named on each finger (the claw names its own, which they would take over). */
const FINGERS = { "--tm-anim": "tm-tidy-fingers" } as CSSProperties;

/** Where the trolley stands at the end, over the last toy's place, for `--tm-trolley-end`. */
function trolleyEnd(toys: TidyToy[]) {
  const last = toys.at(-1);
  return `${((((last ? last.slot.x : BOX_MIDDLE) - BOX_MIDDLE) / TROLLEY.w) * 100).toFixed(2)}%`;
}

/** The whole picture: the room, the box, the toys, the box's front and the crane. */
export function TidyScene({ count, total, glow }: { count: number; total: number; glow: number }) {
  // Worked out once for the run, so the memoised parts are not drawn again when a tap lights the toys.
  const toys = useMemo(() => tidyToys(count), [count]);
  const times = useMemo(() => tidyTimes(total, count), [total, count]);
  return (
    <>
      <TidyBackdrop />
      <TidyKeyframes total={total} toys={toys} times={times} />
      <BoxBack />
      <TidyToys toys={toys} times={times} glow={glow} />
      <BoxFront />
      <Crane end={trolleyEnd(toys)} />
    </>
  );
}
