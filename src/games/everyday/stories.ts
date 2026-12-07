import type { StoryChapter } from "@/components/ChapterBook";
import type { EnglishFirst } from "@/lib/language";
import { BUCKLE_UP } from "./buckleUp";
import { STORY_TITLES } from "./names";

// „Everyday Stories“ (idea U-01, user request, 7 December 2026): short read-aloud stories about everyday troubles in the
// book „Feelings“, one card each, grouped by sort. Each story is a list of a few sections (`StoryChapter`, whose titles
// a parent would search for and a video takes as its chapter marks) of pages, read with the shared `ChapterBook`. The
// stories' rules stand in the ideas' area U (`src/content/ideas/u-everyday-stories.ts`) and this folder's `CLAUDE.md`.

/** A sort of story, named once over its cards (`GameMode.kind`). */
export type StorySort = "arzt" | "abschied" | "angst" | "wut" | "unterwegs" | "alltag";

/** Who can be in a story's pictures, each described once in `pictures.ts`. */
export type Cast = "bruno" | "papa" | "oma";

/** Where a page's picture is; each place's first page is drawn from the family pictures, its later pages from that one. */
export type Place = "zuhause" | "auto" | "fahrt" | "oma";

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
export const EVERYDAY_STORIES: EverydayStory[] = [BUCKLE_UP];

/** A story's title, in every app language (`names.ts`). */
export const titleOf = (story: EverydayStory): EnglishFirst => STORY_TITLES[story.id];

/** Every page of a story, in reading order. */
export const pagesOf = (story: EverydayStory) => story.chapters.flatMap((c) => c.pages);
