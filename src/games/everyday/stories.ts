import type { StoryChapter } from "@/components/ChapterBook";
import type { EnglishFirst } from "@/lib/language";
import { ALL_BY_MYSELF } from "./allByMyself";
import { ANGER } from "./anger";
import { BAD_DREAM } from "./badDream";
import { BIG_DOG } from "./bigDog";
import { BUCKLE_UP } from "./buckleUp";
import { BYE_LOTTA } from "./byeLotta";
import { BYE_NAPPY } from "./byeNappy";
import { CHECK_UP } from "./checkUp";
import { CLAWS } from "./claws";
import { COMFORTING } from "./comforting";
import { DENTIST } from "./dentist";
import { DIFFERENT } from "./different";
import { FAMILY_PARTY } from "./familyParty";
import { FEELING_ILL } from "./feelingIll";
import { FLYING } from "./flying";
import { GETTING_DRESSED } from "./gettingDressed";
import { HOME_TIME } from "./homeTime";
import { HOPPEL } from "./hoppel";
import { HOSPITAL } from "./hospital";
import { JUST_WATCHING } from "./justWatching";
import { LITTLE_PRICK } from "./littlePrick";
import { LOST_BUNNY } from "./lostBunny";
import { MAKING_UP } from "./makingUp";
import { MAMA_COMES_BACK } from "./mamaComesBack";
import { MOVING } from "./moving";
import { STORY_TITLES } from "./names";
import { NEW_SIBLING } from "./newSibling";
import { NEW_YEAR } from "./newYear";
import { NO_HITTING } from "./noHitting";
import { PAPA_AWAY } from "./papaAway";
import { POOL } from "./pool";
import { PRESENT } from "./present";
import { SCRAPED_KNEE } from "./scrapedKnee";
import { SHADOW } from "./shadow";
import { STOP_MEANS_STOP } from "./stopMeansStop";
import { SUN_CREAM } from "./sunCream";
import { TAKING_TURNS } from "./takingTurns";
import { TASTING } from "./tasting";
import { THUNDER } from "./thunder";
import { TWO_HOMES } from "./twoHomes";
import { VISITOR } from "./visitor";
import { WAKING_UP } from "./wakingUp";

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
  | "baecker"
  | "ole"
  | "ida"
  | "tante"
  | "cousins"
  | "lina"
  | "linas_mama"
  | "mia"
  | "ben"
  | "ella"
  | "mo"
  | "lotta"
  | "emil"
  | "hoppel"
  | "mos_mama"
  | "mos_papa"
  | "baby"
  | "zahnaerztin";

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
  | "umkleide"
  | "garten"
  | "heimweg"
  | "park"
  | "baeckerei"
  | "oma_stube"
  | "oma_kammer"
  | "linas_tuer"
  | "geburtstag"
  | "kita_raum"
  | "kita_garten"
  | "kita_flur"
  | "lotta_spielzimmer"
  | "lotta_flur"
  | "baerengarten"
  | "mos_mama"
  | "mos_papa"
  | "baeren_schlafzimmer"
  | "wochenzimmer"
  | "bad"
  | "zahnarzt_warten"
  | "zahnarzt_zimmer"
  | "vorsorge"
  | "baerenbad"
  | "klinik_halle";

/** One page: the sentence read aloud and what its Gemini picture shows. */
export interface EverydayPage {
  /** Unique in its story; the picture's file is `bilder/<story id>-<page id>.webp`. */
  id: string;
  /** What is read aloud, English, present tense, at most `MAX_LINE` letters (`everyday.test.ts`). */
  text: string;
  place: Place;
  /** Everyone in the picture, each once („cousins“ are two, `GROUP_SIZE` in `pictures.ts`). */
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
  /**
   * No card, no trophy, and no „Weiter“ to it or from it: the story is read only from its own address, which parents find
   * by searching (its search page) – a story a child must not come upon by chance: a pet dies (U-20), parents living apart
   * (U-21). `GameMode.unlisted`.
   */
  unlisted?: true;
  /**
   * A long story: 28 to 32 pages in 6 to 8 sections instead of 8 to 12 pages in 3 to 5, for a big change a family lives
   * with for weeks (a new sibling, the first visit to the dentist, the check-up, the potty; user request, 16 December 2026: the short ones are
   * over too soon). Its card's „31 pages“ tells parents.
   */
  long?: true;
  chapters: EverydaySection[];
}

/** The longest sentence a page may have, so it fits under the picture on a phone. */
export const MAX_LINE = 110;

/** Every story, in the order of their cards (sorts in `SORTS` order, then as written), then the unlisted ones. */
export const EVERYDAY_STORIES: EverydayStory[] = [
  FEELING_ILL,
  CHECK_UP,
  LITTLE_PRICK,
  HOSPITAL,
  DENTIST,
  SCRAPED_KNEE,
  MAMA_COMES_BACK,
  MOVING,
  PAPA_AWAY,
  BYE_LOTTA,
  SHADOW,
  BAD_DREAM,
  THUNDER,
  NEW_YEAR,
  POOL,
  BIG_DOG,
  VISITOR,
  JUST_WATCHING,
  FAMILY_PARTY,
  ANGER,
  NO_HITTING,
  TAKING_TURNS,
  MAKING_UP,
  ALL_BY_MYSELF,
  BUCKLE_UP,
  FLYING,
  NEW_SIBLING,
  GETTING_DRESSED,
  BYE_NAPPY,
  TASTING,
  CLAWS,
  SUN_CREAM,
  COMFORTING,
  PRESENT,
  DIFFERENT,
  STOP_MEANS_STOP,
  HOME_TIME,
  WAKING_UP,
  LOST_BUNNY,
  // Without a card, read only from their address (`unlisted`), so they stand last.
  HOPPEL,
  TWO_HOMES,
];

/** A story's title, in every app language (`names.ts`). */
export const titleOf = (story: EverydayStory): EnglishFirst => STORY_TITLES[story.id];

/** Every page of a story, in reading order. */
export const pagesOf = (story: EverydayStory) => story.chapters.flatMap((c) => c.pages);
