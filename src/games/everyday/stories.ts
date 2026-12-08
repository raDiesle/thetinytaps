import type { StoryChapter } from "@/components/ChapterBook";
import type { EnglishFirst } from "@/lib/language";
import { ALL_BY_MYSELF } from "./allByMyself";
import { ANGER } from "./anger";
import { BIG_DOG } from "./bigDog";
import { BUCKLE_UP } from "./buckleUp";
import { CLAWS } from "./claws";
import { COMFORTING } from "./comforting";
import { FEELING_ILL } from "./feelingIll";
import { FLYING } from "./flying";
import { GETTING_DRESSED } from "./gettingDressed";
import { HOME_TIME } from "./homeTime";
import { HOSPITAL } from "./hospital";
import { LITTLE_PRICK } from "./littlePrick";
import { LOST_BUNNY } from "./lostBunny";
import { MAKING_UP } from "./makingUp";
import { MAMA_COMES_BACK } from "./mamaComesBack";
import { MOVING } from "./moving";
import { STORY_TITLES } from "./names";
import { NEW_YEAR } from "./newYear";
import { NO_HITTING } from "./noHitting";
import { PAPA_AWAY } from "./papaAway";
import { POOL } from "./pool";
import { SHADOW } from "./shadow";
import { TAKING_TURNS } from "./takingTurns";
import { TASTING } from "./tasting";
import { THUNDER } from "./thunder";
import { VISITOR } from "./visitor";

// „Everyday Stories“ (idea U-01, user request, 7 December 2026): short read-aloud stories about everyday troubles, a book
// of its own on the shelf (since 8 December 2026), one card each, grouped by sort. Each story is a list of a few sections (`StoryChapter`, whose titles
// a parent would search for and a video takes as its chapter marks) of pages, read with the shared `ChapterBook`. The
// stories' rules stand in the ideas' area U (`src/content/ideas/u-everyday-stories.ts`) and this folder's `CLAUDE.md`.

/** A sort of story, named once over its cards (`GameMode.kind`). */
export type StorySort = "arzt" | "abschied" | "angst" | "wut" | "unterwegs" | "alltag";

/** Who can be in a story's pictures, each described once in `pictures.ts`. */
export type Cast =
  | "bruno"
  | "papa"
  | "mama_baer"
  | "oma"
  | "tapsi"
  | "mama"
  | "papa_fuchs"
  | "lena"
  | "aerztin"
  | "pfleger"
  | "onkel"
  | "hundefrau"
  | "grosser_hund"
  | "kleiner_hund"
  | "baecker";

/**
 * Where a page's picture is; each place's first page is drawn from the family pictures, its later pages from that one –
 * except Tapsi's home (`wohnzimmer`, `kinderzimmer`), drawn from the chapter books' pictures, so every book shows one home.
 */
export type Place =
  | "zuhause"
  | "auto"
  | "fahrt"
  | "oma"
  | "wohnzimmer"
  | "kinderzimmer"
  | "wartezimmer"
  | "sprechzimmer"
  | "spielplatz"
  | "umzug"
  | "neues_zimmer"
  | "krankenzimmer"
  | "narkose"
  | "oma_zimmer"
  | "schnee"
  | "kueche"
  | "flughafen"
  | "flugzeug"
  | "ferienzimmer"
  | "strand"
  | "schwimmbad"
  | "garten"
  | "heimweg"
  | "park"
  | "baeckerei";

/** One page: the sentence read aloud and what its Gemini picture shows. */
export interface EverydayPage {
  /** Unique in its story; the picture's file is `bilder/<story id>-<page id>.webp`. */
  id: string;
  /** What is read aloud, English, present tense, at most `MAX_LINE` letters (`everyday.test.ts`). */
  text: string;
  place: Place;
  /** Everyone in the picture, each once. */
  cast: Cast[];
  /** What happens in the picture, in English, for its prompt (`pictures.ts` adds place, cast and style). */
  picture: string;
}

/** A section of a story: its title (plain words parents search for) over its first page. */
export interface EverydaySection extends StoryChapter {
  pages: EverydayPage[];
}

/** One story of the book: its card, its sort and its sections. */
export interface EverydayStory {
  /** Its level's address below the game's (`/alltagsgeschichten/<id>/`), its trophy's level and its pictures' prefix. */
  id: string;
  /** The card's sign while its menu picture isn't made yet. */
  emoji: string;
  sort: StorySort;
  /** The page whose picture stands for the story on its card (cut by `bun run previews`). */
  cover: string;
  chapters: EverydaySection[];
}

/** The longest sentence a page may have, so it fits under the picture on a phone. */
export const MAX_LINE = 110;

/** Every story, in the order of their cards (sorts in `SORTS` order, then as written). */
export const EVERYDAY_STORIES: EverydayStory[] = [
  FEELING_ILL,
  LITTLE_PRICK,
  HOSPITAL,
  MAMA_COMES_BACK,
  MOVING,
  PAPA_AWAY,
  SHADOW,
  THUNDER,
  NEW_YEAR,
  POOL,
  BIG_DOG,
  VISITOR,
  ANGER,
  NO_HITTING,
  TAKING_TURNS,
  MAKING_UP,
  ALL_BY_MYSELF,
  BUCKLE_UP,
  FLYING,
  GETTING_DRESSED,
  TASTING,
  CLAWS,
  COMFORTING,
  HOME_TIME,
  LOST_BUNNY,
];

/** A story's title, in every app language (`names.ts`). */
export const titleOf = (story: EverydayStory): EnglishFirst => STORY_TITLES[story.id];

/** Every page of a story, in reading order. */
export const pagesOf = (story: EverydayStory) => story.chapters.flatMap((c) => c.pages);
