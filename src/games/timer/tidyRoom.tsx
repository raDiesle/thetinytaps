import { memo, useMemo, type CSSProperties } from "react";
import { type Frame, keyframes } from "./keyframes";
import { Draw, Layer, LeftGlow, STAGE_H, STAGE_W } from "./scenes";
import { PLACE_IDS, type PlaceId, painted } from "./tidyPainted";
import { FLOOR_BLOCK, REST_BLOCK, SONG_BLOCKS, type SongTimeline, type SongVersion } from "./tidySong";

// The Tidy-Up Song's picture (H-135 with H-119, 30 November 2026): a children's room painted by Gemini, its five places
// along the wall – the toy box, the basket, the doll's bed, the toy garage and the shelf – and twenty toys lying about
// on the floor in front of them. The song tidies it place by place, one block a minute: its chorus lights the place
// whose turn it is, in its verse and break the place's toys hop into it one after the other in a high arc (the next one
// wiggling once a second while it waits), and on the block's last bars the box's lid shuts. The cuddly toys sit whole on
// the doll's bed, with no blanket over them (user feedback, 2 December 2026: half of them cut off by the blanket and the
// bed's front made no sense). The ten calm minutes take two blocks a place, with a rest halfway where only the light
// breathes. The verse of the floor peeking through lays light on the free rug, and the count from five to one lights the
// places one by one. Every painted part is a cut-out of its own on a layer of its own, moved only by transform and
// opacity on keyframes written for the run.

/** A toy's size lying on the floor (its layer is TOY × TOY, its bottom on the floor). */
export const ROOM_TOY = 96;

/** Where a toy sits in its place: its middle, its bottom and its size there as a share of its size on the floor. */
interface Slot {
  x: number;
  y: number;
  scale: number;
}

/** An opening seen from a little above, an ellipse in stage units: its middle and its two radii. */
interface Opening {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

/**
 * A place: its middle and size standing on the floor at `bottom`, where its front starts covering what is in it
 * (`front`, none at 0), and its four slots. A place with a round opening (the basket) has its front start at the
 * opening's middle and leaves the opening's near half open (`hole`), so what is in it shows only inside the dark oval,
 * never over the woven rim in front of it.
 */
export interface Place {
  id: PlaceId;
  x: number;
  w: number;
  h: number;
  bottom: number;
  front: number;
  hole?: Opening;
  slots: Slot[];
}

/** The floor line, where wall meets floor. */
export const FLOOR = 560;

const slots = (xs: number[], y: number | number[], scale: number): Slot[] => xs.map((x, i) => ({ x, y: Array.isArray(y) ? y[i] : y, scale }));

/** The five places, side by side along the wall (stage x 270–1330, so a 4:3 tablet with the bar shows all of them). */
export const PLACES: Place[] = [
  { id: "box", x: 379, w: 232, h: 140, bottom: 612, front: 504, slots: slots([318, 359, 400, 442], 538, 0.62) },
  // The basket's dark oval, measured in its picture, lies at y 472–505: the balls sink in deep enough that their tops
  // stay inside it.
  {
    id: "basket",
    x: 598,
    w: 180,
    h: 150,
    bottom: 612,
    front: 488,
    hole: { x: 598, y: 488, rx: 72, ry: 15 },
    slots: slots([556, 584, 614, 644], [526, 522, 522, 526], 0.5),
  },
  // The cuddly toys sit whole on the mattress, between the pillow and the footboard (its top's front edge at y 532).
  { id: "bed", x: 813, w: 224, h: 163, bottom: 612, front: 0, slots: slots([748, 782, 816, 848], 528, 0.5) },
  // The cars stand on the garage's two floors, between each floor's back and front edge (517 above, 594 below).
  { id: "garage", x: 1035, w: 188, h: 220, bottom: 612, front: 0, slots: slots([990, 1076, 990, 1076], [517, 517, 594, 594], 0.62) },
  { id: "shelf", x: 1241, w: 196, h: 360, bottom: 612, front: 0, slots: slots([1201, 1280, 1201, 1280], [377, 377, 496, 496], 0.78) },
];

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

/** How long a toy's hop takes at most, in ms; a short run's toys hop quicker. */
const HOP_MS = 1300;
/** How long the lid takes to close, in ms, on the block's last bars (every place's last toy lands that early). */
const CLOSE_MS = 1100;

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
}

/** A place's moments in a run: lit in its first chorus, its toys in, closed, all in ms. */
export interface PlaceTimes {
  /** Its first block's chorus: its light comes on. */
  lit: number;
  /** Its blocks' verses begin (its light stays on until it is done). */
  blocks: number[];
  /** Its last toy is in, and the box's lid closes until `done`. */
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
        toys.push({ place: place.id, n: t, from: FLOOR_SPOTS[SPOT_OF[p][t]], slot: place.slots[t], hop, land, waitFrom: previous });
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

/** The keyframes of the run: each toy's way, each place's light, the lid and the light on the free floor. */
function RoomKeyframes({ plan, total }: { plan: RoomPlan; total: number }) {
  const rules: string[] = [];
  plan.toys.forEach((toy, k) => {
    const start = `translate(0%, 0%) rotate(${toy.from.tilt}deg) scale(1)`;
    const frames: Frame[] = [
      { at: 0, transform: start },
      { at: toy.hop, transform: start },
    ];
    const at = toy.from;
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
  return <style>{rules.join("\n")}</style>;
}

/** The room behind everything, painted once; on a screen wider than the stage its edges go on mirrored (`bleed`). */
const RoomBackdrop = memo(function RoomBackdrop() {
  return (
    <Layer x={0} y={0} w={STAGE_W} h={STAGE_H} className="tm-back">
      <Draw w={STAGE_W} h={STAGE_H} bleed>
        <image href={painted("zimmer")} width={STAGE_W} height={STAGE_H} preserveAspectRatio="xMidYMid slice" />
      </Draw>
    </Layer>
  );
});

/** A place's painted picture filling its box. */
function PlaceArt({ place }: { place: Place }) {
  return <img src={painted(`platz-${place.id}`)} alt="" draggable={false} />;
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
 * (overflow hidden, still – never a clip path, which drops out while the page turns), so a toy sits in the box or the
 * basket; drawn once. A round opening (`hole`) is left open by a still mask, so the basket's balls show inside its dark
 * oval and its woven rim curves over them – a straight cut showed them over the rim's front.
 */
/** A mask leaving a place's round opening open in its front's window (`seen` high from `front` down), or none. */
function holeMask(place: Place, seen: number): CSSProperties | undefined {
  const hole = place.hole;
  if (!hole) return undefined;
  const left = place.x - place.w / 2;
  const pct = (v: number) => `${v.toFixed(2)}%`;
  const mask = `radial-gradient(ellipse ${pct((hole.rx / place.w) * 100)} ${pct((hole.ry / seen) * 100)} at ${pct(((hole.x - left) / place.w) * 100)} ${pct(((hole.y - place.front) / seen) * 100)}, transparent 97%, #000 100%)`;
  return { maskImage: mask, WebkitMaskImage: mask };
}

const Fronts = memo(function Fronts() {
  return (
    <>
      {PLACES.filter((p) => p.front > 0).map((place) => {
        const top = place.bottom - place.h;
        const seen = place.bottom - place.front;
        return (
          <Layer key={place.id} x={place.x - place.w / 2} y={place.front} w={place.w} h={seen} className="tm-room-front" style={holeMask(place, seen)}>
            <div style={{ top: `${(-(place.front - top) / seen) * 100}%`, height: `${(place.h / seen) * 100}%` }}>
              <PlaceArt place={place} />
            </div>
          </Layer>
        );
      })}
    </>
  );
});

/** One toy's painted cut-out. */
function RoomToyArt({ toy }: { toy: RoomToy }) {
  return <img src={painted(`spielzeug-${toy.place}-${toy.n}`)} alt="" draggable={false} />;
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

/** The cover closing over a place on its last bars: the box's lid. */
function Cover({ name }: { name: string }) {
  return <img src={painted(name)} alt="" draggable={false} />;
}

/**
 * The box's lid, hinged at its back edge: open it stands up behind the toys (flipped up about its top edge), and once the
 * box's last toy is in it swings over and lies on the box, covering what pokes out over the rim.
 */
const Covers = memo(function Covers() {
  const box = PLACES[0];
  // The painted lid squashed a little to the height a plank lying on the box shows at a small child's eye height.
  const lid = { w: box.w + 10, h: 64 };
  return (
    <Layer x={box.x - lid.w / 2} y={box.bottom - box.h} w={lid.w} h={lid.h} className="tm-room-lid" style={{ "--tm-anim": "tm-room-lid" } as CSSProperties}>
      <Cover name="deckel" />
    </Layer>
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
