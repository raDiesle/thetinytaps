import type { ComponentType } from "react";
import type { TargetLanguageId } from "@/content/targetLanguages";

/** x, y, width, height in scene units. */
export type Box = [number, number, number, number];

/**
 * Moves a drawing to where it stands in the picture: translate(x, y) scale(scale).
 * Smaller further back, so the picture gets depth without redrawing anything.
 */
export interface Placement {
  x: number;
  y: number;
  scale: number;
}

/** The box as it appears in the picture once the placement is applied. */
export function placeBox([x, y, w, h]: Box, place?: Placement): Box {
  if (!place) return [x, y, w, h];
  const { x: dx, y: dy, scale: s } = place;
  return [dx + x * s, dy + y * s, w * s, h * s];
}

/** The items with a tap area closer than `reach` to (x, y), in picture units (the torch's light, a passing vehicle). */
export function itemsNear(items: readonly SceneItem[], x: number, y: number, reach: number) {
  return items.filter((item) =>
    (item.hitAreas ?? [item.box]).some((area) => {
      const [bx, by, w, h] = placeBox(area, item.place);
      return Math.hypot(Math.max(bx - x, 0, x - (bx + w)), Math.max(by - y, 0, y - (by + h))) < reach;
    }),
  );
}

/** Synthesized effect played with an item's animation, see lib/sfx. */
export type SceneSound =
  | "engine"
  | "beeps"
  | "tweet"
  | "boing"
  | "knocks"
  | "chime"
  | "drops"
  | "rattle"
  | "rotor"
  | "quack"
  | "bark"
  | "squeak"
  | "melody"
  | "sniff"
  | "pop"
  | "buzz"
  | "rumble"
  | "hum"
  | "saw"
  | "honk"
  | "siren"
  | "bells"
  | "ring"
  | "coo"
  | "meow"
  | "moo"
  | "oink"
  | "baa"
  | "cluck"
  | "crow"
  | "neigh"
  | "hoot"
  | "croak"
  | "roar"
  | "trumpet"
  | "chatter"
  | "squawk"
  | "munch"
  | "snap"
  | "blub"
  | "whale"
  | "ping"
  | "dolphin"
  | "launch"
  | "twinkle"
  | "beam"
  | "robot"
  | "alien"
  | "alarm"
  | "trill"
  | "whoosh"
  | "flush"
  | "blow"
  | "scrub"
  | "splash"
  | "tick"
  | "peck"
  | "cuckoo"
  | "kettle"
  | "sizzle"
  | "crunch"
  | "sleigh"
  | "crackle"
  | "yawn"
  | "musicbox"
  | "train"
  | "jet"
  | "giggle"
  | "creak"
  | "rustle"
  | "sneeze"
  | "heartbeat";

/** What an item is like, for the questions "Was ist rot?", "Wer kann fliegen?" (see quests.ts). */
export type SceneTrait = "red" | "yellow" | "blue" | "green" | "flies" | "big" | "small" | "animal" | "wheels";

export interface SceneItem {
  id: string;
  /** With article, as used inside a sentence: "der Bagger" (in another language: its translation, see localize.ts). */
  name: string;
  /** Spoken when the item is tapped while exploring, one after the other: "Der Bagger baggert!" */
  sentences: string[];
  sound: SceneSound;
  /** Bounds of the drawing; used for the tap area, the hint ring and the thumbnail. */
  box: Box;
  /** Tap areas to use instead of `box` when it would cover other items (e.g. the crane). */
  hitAreas?: Box[];
  /** Where the drawing stands in the picture; box, hit areas and shadow move along. */
  place?: Placement;
  /** Shadow on the ground below the item: centre x, centre y, radius x. */
  shadow?: [number, number, number];
  /** Keys mode: the key this item should get, e.g. "B" for the digger; else its first letter if free. */
  key?: string;
  /** Questions mode: what the item is like. Only clear cases, so every answer is obviously right. */
  traits?: SceneTrait[];
  /** The name is a plural ("die Küken"), so questions say "Wo sind …?". */
  plural?: boolean;
  /** Grammatical gender of a translated name ("красный/красная/красное", "rojo/roja"); set by localizeScene, German names have none. */
  gender?: "m" | "f" | "n";
  /** Length of the tap animation; taps on the same item are ignored meanwhile. */
  durationMs: number;
  /**
   * The drawing has a `<Hideout>` behind a door, window, lid or in a sand pile, where
   * something else peeks out on every tap (idea B-01, see hideout.tsx). `true`: it is
   * out from 20 % to 80 % of the animation; or [open, close] to match when the door is open.
   */
  hideout?: true | [open: number, close: number];
  /**
   * The drawing, in its own scene coordinates (before `place`). While the animation runs its
   * group has the class `playing`; the scene's CSS animates the parts.
   */
  Art: ComponentType;
}

/**
 * A little chain reaction: when `start` is tapped while exploring, the steps
 * react one after another ("Der Hund bellt → die Katze erschrickt → der Vogel fliegt weg").
 */
export interface SceneChain {
  start: string;
  steps: { item: string; sentence: string }[];
}

/**
 * What comes out of the background where a tap hits no item and no `<Poke>` (see spots.tsx):
 * a gust of wind in the sky (`flurry`: with snowflakes, for winter), a beetle crawling out of the floor tiles, a spider
 * on its thread on a wall, …
 */
export type SpotKind = "wind" | "flurry" | "stars" | "fireflies" | "bug" | "spider" | "flower" | "mole" | "splash" | "bubbles" | "crab" | "snow";

/** A part of the background and what a tap there brings out; several kinds take turns, one per tap. */
export interface SceneSpot {
  box: Box;
  kinds: SpotKind[];
}

/** A "living picture": a drawn scene whose items move and talk when tapped. */
export interface Scene {
  id: string;
  title: string;
  emoji: string;
  /** One line for the scene menu. */
  description: string;
  width: number;
  height: number;
  /** Colours above and below the picture when the screen has another aspect ratio. */
  sky: string;
  ground: string;
  /** Everything that is not an item. Drawn first; things in it wrapped in `<Poke>` move when tapped. */
  Background: ComponentType;
  /**
   * What a tap on the background brings out, by part of the picture: the first spot whose box holds the tap
   * wins, and together they cover the whole picture, so every tap brings something out (scenes.test.ts).
   */
  spots: SceneSpot[];
  /** Tappable items, in drawing order (later ones are on top). */
  items: SceneItem[];
  /** Two or three chain reactions between items. */
  chains?: SceneChain[];
  /**
   * Bedtime picture (explore mode): a tapped item says good night and stays asleep (class `asleep`),
   * and once all are asleep the room goes dark (class `night` on the scene) instead of the evening light and the bows.
   */
  bedtime?: boolean;
  /** Drawn above the items and not tappable, e.g. falling snow. */
  Overlay?: ComponentType;
}

/** An item's words in another language (by its id in `SceneTranslation.items`). */
export interface SceneItemTranslation {
  /**
   * The name as used inside a sentence: "экскаватор"; without the article the engine adds (English "excavator",
   * Spanish "excavadora"), with it where it belongs to the word (Arabic "الحفارة"); Chinese a bare noun.
   */
  name: string;
  /** Spoken one after the other when the item is tapped, like the German `sentences` (same meaning, not word for word). */
  sentences: string[];
  /**
   * Grammatical gender of the name, for sentences that need it (see phrases.ts): Russian "m"/"f"/"n", left out for
   * plurals; Spanish, Hindi and Arabic always "m" or "f", plurals too (Arabic plurals of things "f"); English and Chinese none.
   */
  gender?: "m" | "f" | "n";
  /** The name is a plural ("цыплята", "chicks"); never in Chinese. */
  plural?: boolean;
}

/**
 * A scene's words in another language: its description, every item by id and the chain sentences. Its title stands
 * apart (`titles.<lang>.ts`, `SCENE_TITLES`), loaded before the first screen for the menu, trophies and search.
 */
export interface SceneTranslation {
  description: string;
  items: Record<string, SceneItemTranslation>;
  /** For each chain of the scene, in order: the sentence of each step, in order. */
  chains?: string[][];
}

/** A scene's translations by language; German is the scene itself. */
export type SceneTranslations = Partial<Record<TargetLanguageId, SceneTranslation>>;
