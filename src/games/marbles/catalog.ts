import type { ComponentType } from "react";
import { type LazyPart, lazyPart } from "@/lib/lazyPart";
import type { LevelProps } from "./level";
import type { MarbleLevel } from "./settings";

// Every level is a chunk of its own, loaded only when it is played: all 21 levels in the start screen's chunk were
// 454 KB of code, which the book's table of contents fetched ahead for one card (code review R-P12, November 2026).
// What the start screen, the address and „Weiter“ need before a level is loaded – its id and emoji, its name from
// content.ts – stands here; `catalog.test.ts` checks that nothing here, in MarbleGame.tsx or in MarblePlay.tsx imports
// a level statically. The six marble runs share one chunk: they are one `Run` drawn in six worlds (TrackLevel.tsx).

/** The sorts of levels, one group of cards each on the start screen, in this order: marble runs, machines, levels to join in. */
export type LevelKind = "runs" | "machines" | "joinIn";

/** A level as the start screen knows it before its code is loaded. */
export interface LevelEntry {
  id: MarbleLevel;
  emoji: string;
  /** Its sort, named once above its group of cards (`GameMode.kind`). */
  kind: LevelKind;
  /**
   * About how long the level runs after its tap, in seconds, rounded to five: a machine or a level to join in to its
   * end (the Nagelbrett with its twenty marbles dropped one after the other), a marble run until that tap's marble lies
   * in the basket (default build, the switch's shorter way; the iron ball takes nearly twice as long). It lies on the
   * card as a small tag for grown-ups (user requests, 12 and 16 December 2026); the levels' tests keep it true.
   */
  seconds: number;
  /** Loads the level's own chunk. */
  load: () => Promise<ComponentType<LevelProps>>;
}

const runs = () => import("./TrackLevel");

/**
 * The levels in menu order, one card each, sort by sort (the start screen groups the cards by `kind` in the order the
 * sorts first come, so a level stands with its sort here too); „Weiter“ at a level's end goes on with the next.
 */
export const LEVELS: LevelEntry[] = [
  { id: "track", emoji: "🎢", kind: "runs", seconds: 50, load: () => runs().then((m) => m.TrackLevel) },
  { id: "colortrack", emoji: "🎨", kind: "runs", seconds: 50, load: () => runs().then((m) => m.ColorTrackLevel) },
  { id: "snowtrack", emoji: "☃️", kind: "runs", seconds: 45, load: () => runs().then((m) => m.SnowTrackLevel) },
  { id: "spacetrack", emoji: "🪐", kind: "runs", seconds: 45, load: () => runs().then((m) => m.SpaceTrackLevel) },
  { id: "slidetrack", emoji: "🛟", kind: "runs", seconds: 50, load: () => runs().then((m) => m.SlideTrackLevel) },
  { id: "sitetrack", emoji: "🏗️", kind: "runs", seconds: 45, load: () => runs().then((m) => m.SiteTrackLevel) },
  { id: "machine", emoji: "⚙️", kind: "machines", seconds: 60, load: () => import("./MachineLevel").then((m) => m.MachineLevel) },
  { id: "kitchen", emoji: "🍳", kind: "machines", seconds: 60, load: () => import("./KitchenLevel").then((m) => m.KitchenLevel) },
  { id: "garden", emoji: "🌻", kind: "machines", seconds: 60, load: () => import("./GardenLevel").then((m) => m.GardenLevel) },
  { id: "topple", emoji: "📚", kind: "machines", seconds: 60, load: () => import("./ToppleLevel").then((m) => m.ToppleLevel) },
  { id: "building", emoji: "🚧", kind: "machines", seconds: 60, load: () => import("./BuildingLevel").then((m) => m.BuildingLevel) },
  { id: "circus", emoji: "🎪", kind: "machines", seconds: 60, load: () => import("./CircusLevel").then((m) => m.CircusLevel) },
  { id: "space", emoji: "🚀", kind: "machines", seconds: 60, load: () => import("./SpaceLevel").then((m) => m.SpaceLevel) },
  { id: "light", emoji: "🔦", kind: "machines", seconds: 60, load: () => import("./LightLevel").then((m) => m.LightLevel) },
  { id: "bath", emoji: "🛁", kind: "machines", seconds: 60, load: () => import("./BathLevel").then((m) => m.BathLevel) },
  { id: "farm", emoji: "🐓", kind: "machines", seconds: 60, load: () => import("./FarmLevel").then((m) => m.FarmLevel) },
  { id: "night", emoji: "🌙", kind: "machines", seconds: 60, load: () => import("./NightLevel").then((m) => m.NightLevel) },
  { id: "tidy", emoji: "🧸", kind: "machines", seconds: 60, load: () => import("./TidyLevel").then((m) => m.TidyLevel) },
  { id: "carwash", emoji: "🚗", kind: "machines", seconds: 60, load: () => import("./CarWashLevel").then((m) => m.CarWashLevel) },
  { id: "sneeze", emoji: "🤧", kind: "joinIn", seconds: 60, load: () => import("./SneezeLevel").then((m) => m.SneezeLevel) },
  { id: "pegs", emoji: "📍", kind: "joinIn", seconds: 65, load: () => import("./PegsLevel").then((m) => m.PegsLevel) },
  { id: "water", emoji: "🦆", kind: "joinIn", seconds: 60, load: () => import("./WaterLevel").then((m) => m.WaterLevel) },
];

/** The marble runs, the wooden one and its other worlds (K-18): they play their own notes, so no background song. */
export const RUNS: MarbleLevel[] = ["track", "colortrack", "snowtrack", "spacetrack", "slidetrack", "sitetrack"];

const parts = new Map<MarbleLevel, LazyPart<ComponentType<LevelProps>>>();
const partOf = (entry: LevelEntry) => {
  let part = parts.get(entry.id);
  if (!part) {
    part = lazyPart(entry.load);
    parts.set(entry.id, part);
  }
  return part;
};

/** The level's code, loaded once (the same promise every time, as `use()` needs); a failed download is tried again next time. */
export const loadLevel = (entry: LevelEntry): Promise<ComponentType<LevelProps>> => partOf(entry).load();

/** Fetches a level's code ahead, quietly: a failure (offline) leaves it to the tap, which shows the loading paper and tries again. */
export function prefetchLevel(entry: LevelEntry | undefined) {
  if (entry) loadLevel(entry).catch(() => {});
}
