// What makes one marble run look like a world of its own (K-18): the same rows
// and the same joining in, but its own wall, rails, things on the shelf, its own parts in
// the spots (`pieces`), its own stations between the rows (`stations`), its own stretch
// down the lower wall (`trackStretches.ts`) and its own end. The wooden run is one of them (`WOODEN` in `trackParts.tsx`); the others each
// have a file (`snowTrack.tsx`, …).

import { type ComponentType, createContext, type PointerEvent } from "react";
import type { Localized } from "@/lib/language";
import type { BallLook } from "./parts";
import type { Pt } from "./path";
import type { MarbleLevel } from "./settings";
import type { Piece, Place, Roller, Slot, SpotKind, Station, Stretch } from "./track";

/** The outline colour of every drawing on the run. */
export const INK = "#2a1e5c";

/** A thing on the run, drawn around 0, 0 as if it were the roller `kind` (same size, same way of rolling). */
export interface ThingProps {
  kind: Roller;
  color: string;
  look?: BallLook;
  /** How far it has rolled, in radians. */
  spin: number;
  /** How much of the run lies behind it, 0 at the hopper and 1 at the end (the snowball grows with it). */
  grow: number;
}

/** What the end of the run (the basket, the snowman, …) draws. */
export interface EndProps {
  /** Drawn behind the things that have landed, or in front of them. */
  layer: "back" | "front";
  /** When each thing that came down arrived, in order (ms, like `t`). */
  parts: number[];
  t: number;
  /** Seconds since the end was full; negative before. */
  fullAge: number;
  /** Seconds since the end was tapped. */
  tapAge: number;
  /** In a run that sorts by colour (K-10), the tube that got full first; -1 before. */
  fullTube: number;
}

/**
 * A run that sorts by colour (K-10): the shelf always holds one marble of each
 * colour, the one taken pops up again, and each marble hops into the tube of
 * its colour at the end, where the voice counts it. The first full tube ends the run.
 */
export interface ColorSort {
  /** The shelf's marbles, one colour per place, left to right; the tubes in the same order. */
  colors: string[];
  /** Where the n-th marble (0 first) of the i-th colour comes to rest. */
  landAt: (tube: number, n: number) => Pt;
  /** How a marble hops from the run's end into its tube, `k` from 0 to 1. */
  hop: (from: Pt, to: Pt, k: number) => Pt;
  /** How long that hop takes (ms). */
  hopMs: number;
  /** Marbles of one colour that fill its tube. */
  full: number;
  /** Said as the n-th marble (from 1) of the i-th colour lands, „Drei rote!“; null for none. */
  count: (tube: number, n: number) => Localized | null;
}

/** What a world draws of its own stretch: behind the things (in the wall's big svg, drawn again only when `ages` change) or in front of them. */
export interface StretchArtProps {
  layer: "back" | "front";
  /** Seconds since each of the stretch's cues last fired, held at a few seconds once it is over. */
  ages: number[];
  /** A finger on the thing of cue `cue`: it moves and sounds as when a thing passes. */
  onTap: (cue: number, e: PointerEvent) => void;
}

/** What a spot's part draws, behind or in front of the rolling things. */
export interface SpotArtProps {
  layer: "back" | "front";
  slot: Slot;
  /** Seconds since each of the part's steps last happened (`SpotKind.steps`), held at `SETTLED_S` once it is over. */
  ages: number[];
  /** How far the spot's wheel has turned, in radians (`Part.spins`). */
  angle: number;
  /** Whether it turns just now: ridden by a thing, or still slowing down. Its hit's age doesn't tell, so this is its `rest`; left out, it stands still. */
  turning?: boolean;
}

/** A part that fits into every spot of a world's run, drawn and sounded its own way. */
export interface SpotPart extends SpotKind {
  /** Drawn with `InSpot` and `SpotLayer` (`spotParts.tsx`), so it fits a spot whichever way the things go through it. */
  Art: ComponentType<SpotArtProps>;
  /** What step `step` sounds like, set off by a thing of `kind`. */
  sound: (step: number, kind: Roller) => void;
  /** A ride: a rider (K-05) throws up its arms in it. */
  cheer?: boolean;
}

/** What stands at one of the upper wall's five places (`PLACES` in `track.ts`) in a world: its way, its drawing and its sounds. */
export interface WorldStation extends Station {
  /** Draws it, its cues numbered from 0 within the station. */
  Art: ComponentType<StretchArtProps>;
  /** What its cue `cue` sounds like, set off by a thing of `kind` or a finger. */
  sound: (cue: number, kind: Roller) => void;
}

/** One marble run's world. Everything not named here is the same on every run. */
export interface TrackTheme {
  /** The level it is, for its name. */
  level: MarbleLevel;
  /** The wall behind everything; it never changes, so it is drawn once (`memo`). */
  Backdrop: ComponentType;
  /** A rail just under the things' path from `a` to `b`. */
  Rail: ComponentType<{ a: Pt; b: Pt }>;
  /** The boards the spots sit on. */
  board: { fill: string; edge: string };
  /** The walls the things bounce off at the turns, and the beams. */
  post: string;
  /** The plank of the shelf, and the hopper. */
  shelf: string;
  hopper: string;
  tunnel: { fill: string; lines: string };
  /** Its own boot, which kicks every thing on over row 2 (`boots.tsx`). */
  Boot: ComponentType;
  /** Draws each of the five things. */
  Thing: ComponentType<ThingProps>;
  /** What each thing sounds like as it goes into the hopper, and as it lands at the end. */
  release: Record<Roller, () => void>;
  landSound: (kind: Roller) => void;
  /** Sound and line when the end is full. */
  fullSound: () => void;
  full: Localized;
  /** Who looks out of the tunnel. */
  peekers: string[];
  /** In the tunnel a marble changes colour and pattern (K-06); without this an animal looks out for every thing. */
  magic: boolean;
  /** Now and then a marble on the shelf is a clear ball with an animal riding in it (K-05; the wooden run, whose basket it climbs out onto). */
  riders?: boolean;
  End: ComponentType<EndProps>;
  /** Where the i-th thing to arrive goes; the basket's places if not given. */
  landAt?: (i: number) => Pt;
  /** Things that arrive become part of the end (the snowman) instead of lying there. */
  absorb?: boolean;
  /** Sorts the marbles into tubes by colour (K-10) instead of letting the five things fill one end. */
  sort?: ColorSort;
  /** How far the things lying at the end are lifted, `fullAge` seconds after it was full (the crane). */
  pileLift?: (fullAge: number) => number;
  /** The parts its spots take in turn as they are tapped; each world has its own. */
  pieces: SpotPart[];
  /** Which of them is in each spot before anyone swaps one. */
  build: Piece[];
  /** Its own stations on the upper wall; where it has none, the wooden run's stands (seesaw, xylophone, looping, drums, chimes). */
  stations?: Partial<Record<Place, WorldStation>>;
  /** The world's own way down the lower wall, from the end of row 9 to its end. */
  stretch: Stretch;
  /** Draws that stretch: its rails, towers, hills and whatever moves on it. */
  StretchArt: ComponentType<StretchArtProps>;
  /** What cue `cue` of the stretch sounds like, set off by a thing of `kind` or a finger. */
  cue: (cue: number, kind: Roller) => void;
  /** Drawn round a thing riding a part with `carry` (a chair, a bucket), around 0, 0, behind or in front of it; `by` is the part's name for what carries it, if it has one. */
  Carrier?: ComponentType<{ layer: "back" | "front"; by?: string }>;
}

/** The run's world, for the drawings deep inside it. */
export const TrackLook = createContext<TrackTheme | null>(null);
