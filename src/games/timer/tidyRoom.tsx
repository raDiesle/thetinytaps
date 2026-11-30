import { memo, useMemo, type CSSProperties, type ReactNode } from "react";
import { type Frame, keyframes } from "./keyframes";
import { Draw, INK, Layer, LeftGlow, STAGE_H, STAGE_W } from "./scenes";
import { ToyArt, type ToyKind } from "./tidy";
import { PLACE_IDS, type PlaceId, painted } from "./tidyPainted";
import { FLOOR_BLOCK, REST_BLOCK, SONG_BLOCKS, type SongTimeline, type SongVersion, UNDER_BED_BLOCK } from "./tidySong";

// The Tidy-Up Song's picture (H-135 with H-119, 30 November 2026): a children's room painted by Gemini, its five places
// along the wall – the toy box, the basket, the doll's bed, the toy garage and the shelf – and twenty toys lying about
// on the floor in front of them. The song tidies it place by place, one block a minute: its chorus lights the place
// whose turn it is, in its verse and break the place's toys hop into it one after the other in a high arc (the next one
// wiggling once a second while it waits), and on the block's last bars the box's lid shuts and the doll's bed's blanket
// is pulled up. The ten calm minutes take two blocks a place, with a rest halfway where only the light breathes. The
// verse peeking under the bed brings a toy out from under the doll's bed, the verse of the floor peeking through lays
// light on the free rug, and the count from five to one lights the places one by one. Every painted part is a cut-out
// of its own on a layer of its own, moved only by transform and opacity on keyframes written for the run; until
// Gemini has painted them (src/content/pictureQueue.ts), the dev server shows drawn stand-ins.

/** A toy's size lying on the floor (its layer is TOY × TOY, its bottom on the floor). */
export const ROOM_TOY = 96;

/** Where a toy sits in its place: its middle, its bottom and its size there as a share of its size on the floor. */
interface Slot {
  x: number;
  y: number;
  scale: number;
}

/** A place: its middle and size standing on the floor at `bottom`, where its front starts covering what is in it (`front`, none at 0), and its four slots. */
export interface Place {
  id: PlaceId;
  x: number;
  w: number;
  h: number;
  bottom: number;
  front: number;
  slots: Slot[];
}

/** The floor line, where wall meets floor. */
export const FLOOR = 560;

const slots = (xs: number[], y: number | number[], scale: number): Slot[] => xs.map((x, i) => ({ x, y: Array.isArray(y) ? y[i] : y, scale }));

/** The five places, side by side along the wall (stage x 270–1330, so a 4:3 tablet with the bar shows all of them). */
export const PLACES: Place[] = [
  { id: "box", x: 379, w: 206, h: 170, bottom: 612, front: 505, slots: slots([318, 359, 400, 442], 538, 0.62) },
  { id: "basket", x: 598, w: 170, h: 150, bottom: 612, front: 512, slots: slots([549, 583, 617, 651], [540, 530, 540, 530], 0.58) },
  { id: "bed", x: 813, w: 224, h: 160, bottom: 612, front: 520, slots: slots([748, 793, 838, 882], 548, 0.66) },
  { id: "garage", x: 1035, w: 215, h: 220, bottom: 612, front: 0, slots: slots([990, 1076, 990, 1076], [497, 497, 604, 604], 0.62) },
  { id: "shelf", x: 1241, w: 179, h: 360, bottom: 612, front: 0, slots: slots([1201, 1280, 1201, 1280], [377, 377, 496, 496], 0.78) },
];

/** The drawn stand-ins' toys per place, until Gemini paints them; the same kind comes in other colours. */
const STAND_IN: Record<PlaceId, ToyKind[]> = {
  box: ["block", "rings", "top", "drum"],
  basket: ["ball", "ball", "ball", "ball"],
  bed: ["duck", "duck", "duck", "duck"],
  garage: ["car", "car", "car", "car"],
  shelf: ["book", "book", "book", "book"],
};

/** Where the twenty toys lie on the floor before tidying: two loose rows on the rug, each place's toys spread over the room. */
const FLOOR_SPOTS: { x: number; y: number; tilt: number }[] = [
  ...[316, 425, 535, 644, 753, 863, 972, 1081, 1191, 1290].map((x, i) => ({ x, y: 712 + ((i * 37) % 3) * 8, tilt: ((i * 5) % 7) - 3 })),
  ...[343, 446, 549, 652, 755, 858, 961, 1064, 1167, 1270].map((x, i) => ({ x, y: 826 - ((i * 23) % 3) * 8, tilt: ((i * 3) % 7) - 3 })),
];

/** Which floor spot each place's toys lie on, so a place's toys are spread over the room (place by place, toy by toy). */
const SPOT_OF: number[][] = [
  [3, 11, 16, 8],
  [0, 14, 6, 19],
  [1, 12, 17, 5],
  [9, 13, 2, 18],
  [7, 10, 15, 4],
];

/** Where the toy hiding under the doll's bed lies: half under its frilled valance, half peeking out. */
const UNDER_BED = { x: 712, y: 606, tilt: 0 };
/** Where it comes out to, in front of the bed, when the verse peeks under the bed. */
const OUT_FROM_BED = { x: 666, y: 690 };

/** How long a toy's hop takes at most, in ms; a short run's toys hop quicker. */
const HOP_MS = 1300;
/** How long the lid or the blanket takes to close, in ms, on the block's last bars. */
const CLOSE_MS = 1100;
/** How long the toy under the bed takes to come out. */
const PEEK_MS = 1400;

/** One toy of a run: where it lies, where it goes and when. */
export interface RoomToy {
  place: PlaceId;
  /** Its number in its place (0–3), and its slot there. */
  n: number;
  from: { x: number; y: number; tilt: number };
  slot: Slot;
  /** It starts its hop, and lands. */
  hop: number;
  land: number;
  /** From when it is the next one and wiggles, once a second, until its hop. */
  waitFrom: number;
  /** The toy under the bed: when it comes out from there, before its hop. */
  peek?: number;
}

/** A place's moments in a run: lit in its first chorus, its toys in, closed, all in ms. */
export interface PlaceTimes {
  /** Its first block's chorus: its light comes on. */
  lit: number;
  /** Its blocks' verses begin (its light stays on until it is done). */
  blocks: number[];
  /** Its last toy is in, and the lid or blanket closes until `done`. */
  last: number;
  done: number;
}

/** The whole run worked out from the song's parts: every toy and every place. */
export interface RoomPlan {
  toys: RoomToy[];
  places: PlaceTimes[];
  timeline: SongTimeline;
  /** The rest of the ten minutes, where only the light breathes (none in the five). */
  rest?: { from: number; to: number; place: number };
  /** The verse of the floor peeking through begins. */
  floor: number;
}

/**
 * Works out the run along the song's blocks: block i tidies place ⌊i · 5 / blocks⌋, its toys landing evenly from its
 * verse to its last bars, which leave time for the lid. A rest block (the ten minutes' sixth) has no toys: they come in
 * the block before. Pure, so the tests can check it.
 */
export function roomPlan(version: SongVersion, timeline: SongTimeline): RoomPlan {
  const n = SONG_BLOCKS[version];
  const rest = REST_BLOCK[version];
  const perPlace = n / PLACES.length;
  const toys: RoomToy[] = [];
  const places: PlaceTimes[] = PLACES.map((place, p) => {
    const own = Array.from({ length: perPlace }, (_, k) => p * perPlace + k);
    const working = own.filter((b) => b !== rest);
    const share = place.slots.length / working.length;
    let previous = timeline.blocks[own[0]].verse;
    working.forEach((b, w) => {
      const block = timeline.blocks[b];
      const count = Math.round((w + 1) * share) - Math.round(w * share);
      const first = Math.round(w * share);
      const close = w === working.length - 1 ? Math.min(CLOSE_MS, (block.end - block.verse) * 0.15) : 0;
      const span = block.end - close - block.verse;
      previous = block.verse;
      for (let k = 0; k < count; k++) {
        const land = block.verse + ((k + 1) * span) / count;
        const hop = land - Math.min(HOP_MS, (span / count) * 0.6);
        const t = first + k;
        const underBed = place.id === "bed" && t === 0 && b === UNDER_BED_BLOCK[version];
        toys.push({
          place: place.id,
          n: t,
          from: underBed ? UNDER_BED : FLOOR_SPOTS[SPOT_OF[p][t]],
          slot: place.slots[t],
          hop,
          land,
          waitFrom: previous,
          peek: underBed ? block.verse : undefined,
        });
        previous = land;
      }
    });
    const blocks = own.map((b) => timeline.blocks[b]);
    const last = Math.max(...toys.filter((t) => t.place === place.id).map((t) => t.land));
    return { lit: blocks[0].chorus, blocks: blocks.map((b) => b.verse), last, done: Math.max(last, blocks[blocks.length - 1].end) };
  });
  const restBlock = rest === undefined ? undefined : timeline.blocks[rest];
  return {
    toys,
    places,
    timeline,
    rest: restBlock && rest !== undefined ? { from: restBlock.chorus, to: restBlock.end, place: Math.floor(rest / perPlace) } : undefined,
    floor: timeline.blocks[FLOOR_BLOCK[version]].verse,
  };
}

/** A toy's place in its slot as a transform of its layer on the floor (scaled from its middle, its bottom on the slot). */
function inSlot(from: { x: number; y: number }, slot: Slot, rotate = 0) {
  const dx = ((slot.x - from.x) / ROOM_TOY) * 100;
  const dy = ((slot.y - (slot.scale * ROOM_TOY) / 2 - (from.y - ROOM_TOY / 2)) / ROOM_TOY) * 100;
  return `translate(${dx.toFixed(2)}%, ${dy.toFixed(2)}%) rotate(${rotate}deg) scale(${slot.scale})`;
}

/** A layer's opacity on keyframes written for the run, from moments in time order. */
function fades(name: string, total: number, frames: { at: number; opacity: number }[]) {
  const percent = (ms: number) => ((Math.max(0, Math.min(ms, total)) / total) * 100).toFixed(3);
  return `@keyframes ${name} {${frames.map((f) => `${percent(f.at)}% { opacity: ${f.opacity}; }`).join(" ")}}`;
}

/** Frames sorted by time, a later one at the same moment winning, so a keyframes rule never runs backwards. */
function inOrder<T extends { at: number }>(frames: T[]): T[] {
  return frames
    .map((f, i) => ({ f, i }))
    .sort((a, b) => a.f.at - b.f.at || a.i - b.i)
    .map(({ f }) => f);
}

/** The keyframes of the run: each toy's way, each place's light, the lid, the blanket and the light on the free floor. */
function RoomKeyframes({ plan, total }: { plan: RoomPlan; total: number }) {
  const rules: string[] = [];
  plan.toys.forEach((toy, k) => {
    const start = `translate(0%, 0%) rotate(${toy.from.tilt}deg) scale(1)`;
    const frames: Frame[] = [{ at: 0, transform: start }];
    let at = toy.from;
    if (toy.peek !== undefined) {
      // Out from under the bed, sliding forwards, before its hop.
      const out = Math.min(toy.peek + PEEK_MS, toy.hop - 100);
      const moved = `translate(${(((OUT_FROM_BED.x - toy.from.x) / ROOM_TOY) * 100).toFixed(2)}%, ${(((OUT_FROM_BED.y - toy.from.y) / ROOM_TOY) * 100).toFixed(2)}%) rotate(0deg) scale(1)`;
      frames.push({ at: toy.peek, transform: start }, { at: out, transform: moved }, { at: toy.hop, transform: moved });
      at = { ...OUT_FROM_BED, tilt: 0 };
    } else frames.push({ at: toy.hop, transform: start });
    // A high arc: up to above both ends, then down into its slot.
    const peakY = Math.min(at.y, toy.slot.y) - 200;
    const midX = (at.x + toy.slot.x) / 2;
    const mid = (toy.hop + toy.land) / 2;
    const dx = ((midX - toy.from.x) / ROOM_TOY) * 100;
    const dy = ((peakY - ROOM_TOY - (toy.from.y - ROOM_TOY)) / ROOM_TOY) * 100;
    const midScale = (1 + toy.slot.scale) / 2;
    frames[frames.length - 1].ease = "ease-out";
    frames.push(
      { at: mid, transform: `translate(${dx.toFixed(2)}%, ${dy.toFixed(2)}%) rotate(0deg) scale(${midScale.toFixed(3)})`, ease: "ease-in" },
      { at: toy.land, transform: inSlot(toy.from, toy.slot) },
      { at: total, transform: inSlot(toy.from, toy.slot) },
    );
    rules.push(keyframes(`tm-room-toy-${k}`, total, frames));
  });
  // Each place's light: on in its chorus, warm while its toys come, soft once it is done, and once more in the count.
  const count = plan.timeline.done - plan.timeline.countdown;
  plan.places.forEach((p, i) => {
    const frames = [
      { at: 0, opacity: 0 },
      { at: p.lit, opacity: 0 },
      { at: p.lit + 1500, opacity: 1 },
      { at: p.done, opacity: 1 },
      { at: p.done + 1500, opacity: 0.25 },
    ];
    if (plan.rest && plan.rest.place === i) {
      // Halfway, take a breath: the light breathes slowly while nothing else moves.
      const breath = 4000;
      for (let t = plan.rest.from; t + breath <= plan.rest.to; t += breath)
        frames.push({ at: t, opacity: 1 }, { at: t + breath / 2, opacity: 0.45 }, { at: t + breath, opacity: 1 });
    }
    const call = plan.timeline.countdown + (i * count) / PLACES.length;
    frames.push({ at: call, opacity: 0.25 }, { at: call + count / 10, opacity: 1 }, { at: call + count / 5, opacity: 0.35 }, { at: total, opacity: 0.35 });
    rules.push(fades(`tm-room-light-${i}`, total, inOrder(frames)));
  });
  rules.push(
    fades(`tm-room-floor`, total, [
      { at: 0, opacity: 0 },
      { at: plan.floor, opacity: 0 },
      { at: plan.floor + 3000, opacity: 0.8 },
      { at: total, opacity: 0.8 },
    ]),
  );
  const box = plan.places[PLACE_IDS.indexOf("box")];
  rules.push(
    keyframes("tm-room-lid", total, [
      { at: 0, transform: "scaleY(-0.6)" },
      { at: box.last, transform: "scaleY(-0.6)", ease: "ease-in" },
      { at: box.done, transform: "scaleY(1)" },
      { at: total, transform: "scaleY(1)" },
    ]),
  );
  const bed = plan.places[PLACE_IDS.indexOf("bed")];
  rules.push(
    keyframes("tm-room-blanket", total, [
      { at: 0, transform: "translateY(70%) scaleY(0.2)" },
      { at: bed.last, transform: "translateY(70%) scaleY(0.2)", ease: "ease-out" },
      { at: bed.done, transform: "translateY(0%) scaleY(1)" },
      { at: total, transform: "translateY(0%) scaleY(1)" },
    ]),
    fades("tm-room-blanket-in", total, [
      { at: 0, opacity: 0 },
      { at: bed.last, opacity: 0 },
      { at: bed.last + 200, opacity: 1 },
      { at: total, opacity: 1 },
    ]),
  );
  return <style>{rules.join("\n")}</style>;
}

/** The room behind everything: the painted one, or a drawn stand-in on the dev server; drawn once. */
const RoomBackdrop = memo(function RoomBackdrop() {
  const url = painted("zimmer");
  return (
    <Layer x={0} y={0} w={STAGE_W} h={STAGE_H} className="tm-back">
      <Draw w={STAGE_W} h={STAGE_H} bleed>
        {url ? (
          <image href={url} width={STAGE_W} height={STAGE_H} preserveAspectRatio="xMidYMid slice" />
        ) : (
          <>
            <rect width={STAGE_W} height={FLOOR} fill="#fbe9cf" />
            {Array.from({ length: 16 }, (_, i) => (
              <path key={i} d={`M${i * 100 + 50} 0 V${FLOOR}`} stroke="#f4dcb8" strokeWidth="26" />
            ))}
            <rect x="620" y="90" width="360" height="230" rx="14" fill="#bfe3f7" stroke="#c48a4f" strokeWidth="14" />
            <path d="M800 90 V320 M620 205 H980" stroke="#c48a4f" strokeWidth="10" />
            <rect y={FLOOR} width={STAGE_W} height={STAGE_H - FLOOR} fill="#d9a66c" />
            {[640, 720, 810].map((y) => (
              <path key={y} d={`M0 ${y} H${STAGE_W}`} stroke="#c48f55" strokeWidth="4" />
            ))}
            <rect y={FLOOR - 18} width={STAGE_W} height="22" fill="#fff8ec" stroke="#e0cdb0" strokeWidth="3" />
            {/* The rug with a little road on it, where the toys lie. */}
            <rect x="200" y="650" width="1200" height="220" rx="40" fill="#9fd3a8" stroke="#7cb886" strokeWidth="8" />
            <path d="M260 760 H1340" stroke="#8a9199" strokeWidth="44" strokeLinecap="round" />
            <path d="M280 760 H1320" stroke="#fff" strokeWidth="5" strokeDasharray="30 26" />
          </>
        )}
      </Draw>
    </Layer>
  );
});

/** A place's drawn stand-in, in its own w × h box, until Gemini paints it. */
function PlaceStandIn({ place }: { place: Place }) {
  const { w, h } = place;
  const line = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const };
  const rim = h - (place.bottom - place.front);
  if (place.id === "box")
    return (
      <>
        <path d={`M8 ${rim} L24 ${rim - 26} H${w - 24} L${w - 8} ${rim} Z`} fill="#8a4b25" {...line} />
        <rect x="6" y={rim} width={w - 12} height={h - rim - 4} rx="10" fill="#e8413a" {...line} />
        <path d={`M${w / 2} ${rim + 22} l12 26 28 3 -21 18 7 28 -26 -15 -26 15 7 -28 -21 -18 28 -3 Z`} fill="#ffd43b" stroke={INK} strokeWidth="3" />
      </>
    );
  if (place.id === "basket")
    return (
      <>
        <ellipse cx={w / 2} cy={rim} rx={w / 2 - 8} ry="18" fill="#7a5230" {...line} />
        <path d={`M8 ${rim} L24 ${h - 4} H${w - 24} L${w - 8} ${rim} Z`} fill="#d9a35a" {...line} />
        {[0.35, 0.6, 0.85].map((f) => (
          <path key={f} d={`M${14 + f * 10} ${rim + (h - rim) * f} H${w - 14 - f * 10}`} stroke="#b07c3a" strokeWidth="5" />
        ))}
      </>
    );
  if (place.id === "bed")
    return (
      <>
        <rect x="6" y="10" width="30" height={h - 14} rx="10" fill="#f3a6c8" {...line} />
        <rect x={w - 36} y="40" width="30" height={h - 44} rx="10" fill="#f3a6c8" {...line} />
        <rect x="30" y={rim - 22} width={w - 60} height="24" rx="10" fill="#fff" {...line} />
        {/* The frilled valance down to the floor, which hides what lies under the bed. */}
        <path
          d={`M26 ${rim} H${w - 26} V${h - 8} Q${w - 50} ${h + 4} ${w - 74} ${h - 8} T${w / 2} ${h - 8} T74 ${h - 8} T26 ${h - 8} Z`}
          fill="#ffc9de"
          {...line}
        />
      </>
    );
  if (place.id === "garage")
    return (
      <>
        <rect x="8" y="30" width={w - 16} height={h - 34} rx="8" fill="#4dabf7" {...line} />
        <path d={`M0 36 L${w / 2} 4 L${w} 36 Z`} fill="#fa5252" {...line} />
        <rect x="20" y="44" width={w - 40} height="62" rx="6" fill="#e7f5ff" {...line} />
        <rect x="20" y="124" width={w - 40} height={h - 130} rx="6" fill="#e7f5ff" {...line} />
        <path d={`M8 ${h - 2} H${w - 8}`} stroke={INK} strokeWidth="6" />
      </>
    );
  return (
    <>
      <rect x="6" y="4" width={w - 12} height={h - 8} rx="8" fill="#c48a4f" {...line} />
      <rect x="22" y="20" width={w - 44} height={h - 40} fill="#f1d3ab" />
      {[0.38, 0.71].map((f) => (
        <rect key={f} x="18" y={h * f - 6} width={w - 36} height="12" fill="#a86f3c" stroke={INK} strokeWidth="4" />
      ))}
    </>
  );
}

/** A place's picture filling its box: painted, or drawn while it is not. */
function PlaceArt({ place }: { place: Place }) {
  const url = painted(`platz-${place.id}`);
  return url ? (
    <img src={url} alt="" draggable={false} />
  ) : (
    <Draw w={place.w} h={place.h}>
      <PlaceStandIn place={place} />
    </Draw>
  );
}

/** The places' own pictures, behind the toys in them, and each place's warm light behind it; drawn once. */
const Places = memo(function Places({ calm }: { calm: boolean }) {
  return (
    <>
      {calm && <div className="tm-room-evening" />}
      {PLACES.map((place, i) => (
        <Layer
          key={`light-${place.id}`}
          x={place.x - place.w * 0.95}
          y={place.bottom - place.h * 1.55}
          w={place.w * 1.9}
          h={place.h * 1.9}
          className="tm-room-light"
          style={{ "--tm-anim": `tm-room-light-${i}` } as CSSProperties}
        />
      ))}
      <Layer x={260} y={640} w={1080} h={240} className="tm-room-floor" style={{ "--tm-anim": "tm-room-floor" } as CSSProperties} />
      {PLACES.map((place) => (
        <Layer key={place.id} x={place.x - place.w / 2} y={place.bottom - place.h} w={place.w} h={place.h} className="tm-room-place">
          <PlaceArt place={place} />
        </Layer>
      ))}
    </>
  );
});

/**
 * The places' fronts, over the toys in them: the same picture again, seen only from `front` down through a window
 * (overflow hidden, still – never a clip path, which drops out while the page turns), so a toy sits in the box, the
 * basket or the bed, and the one under the bed hides behind its valance; drawn once.
 */
const Fronts = memo(function Fronts() {
  return (
    <>
      {PLACES.filter((p) => p.front > 0).map((place) => {
        const top = place.bottom - place.h;
        const seen = place.bottom - place.front;
        return (
          <Layer key={place.id} x={place.x - place.w / 2} y={place.front} w={place.w} h={seen} className="tm-room-front">
            <div style={{ top: `${(-(place.front - top) / seen) * 100}%`, height: `${(place.h / seen) * 100}%` }}>
              <PlaceArt place={place} />
            </div>
          </Layer>
        );
      })}
    </>
  );
});

/** One toy: painted, or the stand-in of its place in its own colour. */
function RoomToyArt({ toy }: { toy: RoomToy }) {
  const url = painted(`spielzeug-${toy.place}-${toy.n}`);
  if (url) return <img src={url} alt="" draggable={false} />;
  return (
    <div className="tm-room-stand-in" style={{ filter: toy.n ? `hue-rotate(${toy.n * 90}deg)` : undefined }}>
      <ToyArt kind={STAND_IN[toy.place][toy.n]} />
    </div>
  );
}

/**
 * The toys, each a small layer on its own keyframes (`tm-room-toy-<n>`): it lies on the floor until its hop, the next
 * one wiggling once a second while it waits, flies up in an arc and lands in its slot. While it lies on the floor a tap
 * lights it (H-51: what is left).
 */
const Toys = memo(function Toys({ plan, glow }: { plan: RoomPlan; glow: number }) {
  return (
    <>
      {plan.toys.map((toy, k) => {
        const waits = Math.floor((toy.hop - toy.waitFrom) / 1000);
        return (
          <Layer
            key={k}
            x={toy.from.x - ROOM_TOY / 2}
            y={toy.from.y - ROOM_TOY}
            w={ROOM_TOY}
            h={ROOM_TOY}
            className="tm-hop tm-room-toy"
            style={{ "--tm-anim": `tm-room-toy-${k}`, "--tm-end": inSlot(toy.from, toy.slot) } as CSSProperties}
          >
            <div
              className="tm-hop-wait"
              style={waits > 0 ? ({ "--tm-wait": `${toy.waitFrom}ms`, "--tm-waits": waits } as CSSProperties) : undefined}
              data-waits={waits > 0 ? "" : undefined}
            >
              <RoomToyArt toy={toy} />
            </div>
            <div className="tm-toy-left" style={{ "--tm-at": `${toy.hop}ms` } as CSSProperties}>
              <LeftGlow n={glow} />
            </div>
          </Layer>
        );
      })}
    </>
  );
});

/** A cover closing over a place on its last bars: the box's lid, the doll's bed's blanket; painted, or drawn while not. */
function Cover({ name, w, h, children }: { name: string; w: number; h: number; children: ReactNode }) {
  const url = painted(name);
  return url ? (
    <img src={url} alt="" draggable={false} />
  ) : (
    <Draw w={w} h={h}>
      {children}
    </Draw>
  );
}

/**
 * The box's lid, hinged at its back edge: open it stands up behind the toys (flipped up about its top edge), and once the
 * box's last toy is in it swings over and lies on the box, covering what pokes out over the rim; the bed's blanket,
 * pulled up then.
 */
const Covers = memo(function Covers() {
  const box = PLACES[0];
  const bed = PLACES[2];
  const lid = { w: box.w + 10, h: 48 };
  const blanket = { w: bed.w - 56, h: 54 };
  return (
    <>
      <Layer x={box.x - lid.w / 2} y={box.front - 28} w={lid.w} h={lid.h} className="tm-room-lid" style={{ "--tm-anim": "tm-room-lid" } as CSSProperties}>
        <Cover name="deckel" w={lid.w} h={lid.h}>
          <rect x="3" y="3" width={lid.w - 6} height={lid.h - 6} rx="10" fill="#c92a2a" stroke={INK} strokeWidth="6" />
        </Cover>
      </Layer>
      <Layer x={bed.x - blanket.w / 2} y={bed.front - 26} w={blanket.w} h={blanket.h} className="tm-room-blanket">
        <div className="tm-room-blanket-in" style={{ "--tm-anim": "tm-room-blanket-in" } as CSSProperties}>
          <div className="tm-room-blanket-pull" style={{ "--tm-anim": "tm-room-blanket" } as CSSProperties}>
            <Cover name="bettdecke" w={blanket.w} h={blanket.h}>
              <rect x="3" y="3" width={blanket.w - 6} height={blanket.h - 6} rx="16" fill="#91a7ff" stroke={INK} strokeWidth="5" />
              {[0.25, 0.5, 0.75].map((f) => (
                <circle key={f} cx={blanket.w * f} cy={blanket.h / 2} r="7" fill="#fff" />
              ))}
            </Cover>
          </div>
        </div>
      </Layer>
    </>
  );
});

/**
 * The whole picture of the Tidy-Up Song for a run of `total` ms along `timeline` (the measured song, or its blocks
 * planned evenly while it is not made). The calm ten minutes lie in the evening's light.
 */
export function TidyRoomScene({ version, total, timeline, glow }: { version: SongVersion; total: number; timeline: SongTimeline; glow: number }) {
  const plan = useMemo(() => roomPlan(version, timeline), [version, timeline]);
  return (
    <>
      <RoomBackdrop />
      <RoomKeyframes plan={plan} total={total} />
      <Places calm={version === 10} />
      <Toys plan={plan} glow={glow} />
      <Fronts />
      <Covers />
    </>
  );
}
