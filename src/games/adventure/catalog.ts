import type { TargetLanguageId } from "@/content/targetLanguages";
import { PROD } from "@/lib/buildInfo";
import { type LazyPart, lazyPart } from "@/lib/lazyPart";
import type { AdventureStoryId } from "./settings";
import type { Story, StoryLength, StoryTranslation } from "./stories/story";
import { TRANSLATIONS as CLOUD_TRIP_TRANSLATIONS } from "./stories/cloudTrip/translations";
import { TRANSLATIONS as FIRE_RESCUE_TRANSLATIONS } from "./stories/fireRescue/translations";
import { TRANSLATIONS as TREASURE_ISLAND_TRANSLATIONS } from "./stories/treasureIsland/translations";
import { TRANSLATIONS as WINTER_FOREST_TRANSLATIONS } from "./stories/winterForest/translations";

// Every story is a chunk of its own, loaded only when it is played, and three.js comes only with the player
// (`loadPlay`): the start screen with all three stories and three.js in its chunk was 1.17 MB of code, which the book's
// table of contents fetched ahead for one card (code review R-P11, November 2026). What the start screen, the address
// and „Weiter“ need before a story is loaded – its id, emoji, title and languages – stands here; `catalog.test.ts`
// checks it against the stories themselves and that nothing here or in AdventureGame.tsx imports them statically.

/**
 * A version of a story as its start slip tells it (user request, 29 November 2026: like „Abstillen“'s slips, with its
 * time and its stations): `catalog.test.ts` checks the numbers against the story played.
 */
export interface StorySize {
  /** Which length it is, where the story comes in several (`Story.versions`); left out where it has one. */
  length?: StoryLength;
  /** Its movement stations: the steps on the route along the picture's left edge. */
  stations: number;
  /** How long it plays, opening included (`storyTimes`), in whole seconds. */
  seconds: number;
}

/** A story as the start screen knows it before its code is loaded. */
export interface StoryEntry {
  id: AdventureStoryId;
  emoji: string;
  /** Its title in its first language (the sequence's `title`). */
  title: string;
  /** The language its own lines are written in (`Story.language`, German where left out there). */
  language: TargetLanguageId;
  /** Its translations, the same table the story carries (filled as the app's language chunk arrives). */
  translations?: Partial<Record<TargetLanguageId, StoryTranslation>>;
  /** Its versions, in the order the start slips offer them (`STORY_LENGTHS`), or its one length. */
  sizes: StorySize[];
  /**
   * Still being built: left out of the built site (`PROD`) – no card, no „Weiter“ to it, its address shows the cards –
   * while the dev server lists it like any other, with no label (root CLAUDE.md: no menu shows anything marked „in
   * Bearbeitung“; user decision, December 2026). Taking the mark away publishes it.
   */
  building?: true;
  /** Loads the story's own chunk. */
  load: () => Promise<Story>;
}

/** Every story, built or still being built, in the order of their cards. */
const EVERY_STORY: StoryEntry[] = [
  {
    id: "schatzinsel",
    emoji: "🏝️",
    title: "Die Schatzinsel",
    language: "de",
    translations: TREASURE_ISLAND_TRANSLATIONS,
    sizes: [
      { length: "kurz", stations: 12, seconds: 209 },
      { length: "normal", stations: 16, seconds: 285 },
      { length: "lang", stations: 24, seconds: 445 },
    ],
    load: () => import("./stories/treasureIsland").then((m) => m.TREASURE_ISLAND),
  },
  {
    id: "wolkenreise",
    emoji: "☁️",
    title: "Die Wolkenreise",
    language: "de",
    translations: CLOUD_TRIP_TRANSLATIONS,
    sizes: [{ stations: 11, seconds: 198 }],
    load: () => import("./stories/cloudTrip").then((m) => m.CLOUD_TRIP),
  },
  // Tapsi rides Robo, a hover robot, so it never has to walk (user idea, November 2026); English first.
  {
    id: "feuerwehr",
    emoji: "🚒",
    title: "Fire Rescue",
    language: "en",
    translations: FIRE_RESCUE_TRANSLATIONS,
    sizes: [{ stations: 8, seconds: 164 }],
    load: () => import("./stories/fireRescue").then((m) => m.FIRE_RESCUE),
  },
  // Tapsi rides Zippy, a red magic sled with a face, through a snowy forest (idea M-11); English first, still being built.
  {
    id: "winterwald",
    emoji: "❄️",
    title: "Snowy Forest",
    language: "en",
    translations: WINTER_FOREST_TRANSLATIONS,
    sizes: [{ stations: 9, seconds: 148 }],
    building: true,
    load: () => import("./stories/winterForest").then((m) => m.WINTER_FOREST),
  },
];

/**
 * The stories on the start screen, each a card, in this order: in the built site only those not `building`, so neither
 * a card, „Weiter“, a trophy's name nor an address leads to one still being built.
 */
export const STORIES: StoryEntry[] = PROD ? EVERY_STORY.filter((story) => !story.building) : EVERY_STORY;

/** The story's title in `language` (for grown-ups' screens), the one of its first language where it has none. */
export const entryTitle = (entry: StoryEntry, language: TargetLanguageId) => entry.translations?.[language]?.title ?? entry.title;

/** True if the story can be said in `language`: its own lines' language, or one it has a translation into. */
export const entryToldIn = (entry: StoryEntry, language: TargetLanguageId) => language === entry.language || Boolean(entry.translations?.[language]);

const parts = new Map<AdventureStoryId, LazyPart<Story>>();
const partOf = (entry: StoryEntry) => {
  let part = parts.get(entry.id);
  if (!part) {
    part = lazyPart(entry.load);
    parts.set(entry.id, part);
  }
  return part;
};

/** The story's code, loaded once (the same promise every time, as `use()` needs); a failed download is tried again next time. */
export const loadStory = (entry: StoryEntry): Promise<Story> => partOf(entry).load();

const player = lazyPart(() => import("./AdventurePlay"));

/** The player's code with three.js, loaded once: fetched ahead on the start screen, awaited when a story starts. */
export const loadPlay = player.load;
