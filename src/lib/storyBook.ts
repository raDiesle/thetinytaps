import type { StoryChapter, StoryTranslation } from "@/components/ChapterBook";
import type { FlapBook } from "@/components/FlapPicture";
import type { ParentsNote } from "@/components/ParentsPage";
import type { TextsLanguageId } from "@/content/texts";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { pick, type Texts } from "@/lib/language";
import { minutesOf, withPictures } from "@/lib/storyPages";
import type { RecordedVoice } from "@/lib/voice";

/*
 * A chapter book's stories and what its choice shows of each (`StoryChoice.tsx`): kept apart from the components, so the
 * shelf's menu (`storyFacts` in src/components/partFacts.ts) reads a book's stories – their covers, pictures and minutes –
 * from its small `book.ts` without loading the book's page.
 */

/** One story of a chapter book, or one version of it (whole or short), to pick on the book's first page. */
export interface BookStory {
  /** Its address: the book's own, or one below it (`/abstillen/nachts/`, `/kita/kurz/`), so a link or a video lands right on it. */
  href: string;
  /** Its trophy's level, for a story at an address below the book's own (`ChapterBook`'s `level`); a version shares its story's. */
  level?: string;
  /** Its name on its line in the choice: what it is for where a book holds several stories, else the story's title. */
  kind: Texts;
  /** The story's own title, in the browser tab and small under `kind` where it differs. */
  title: Texts;
  /** Where the story has two versions, which one this is, on its start slip (`WHOLE_STORY`, `SHORT_STORY`). */
  version?: Texts;
  chapters: StoryChapter[];
  pictureOf: (id: string) => string | undefined;
  /** The page whose picture stands for the story in the choice. */
  cover: string;
  /** The colour of its line in the choice (`data-tone` in `chapterBook.css`). */
  tone?: "warm" | "rose" | "night";
  voice?: RecordedVoice;
  translations?: Partial<Record<TextsLanguageId, StoryTranslation>>;
  first?: "de" | "en";
  /** The letter of its pages' dev tags (`K<chapter>-<page>`). */
  code: string;
  /** Its chapters are only a short story's sections, headed by their names alone (`ChapterBook`'s `sections`). */
  sections?: boolean;
  /** Its pictures' paper flaps, which make it a flap book (`ChapterBook`'s `flaps`). */
  flaps?: FlapBook;
  /** The words for its parents after the end, read in the language shown (`ChapterBook`'s `parents`); its pages are counted then, since their link stands beside the number. */
  parents?: (language: string) => ParentsNote;
}

/** The start slip of a story's whole version, beside its short one. */
export const WHOLE_STORY = {
  en: "Whole story",
  de: "Ganze Geschichte",
  zh: "完整故事",
  hi: "पूरी कहानी",
  es: "Historia completa",
  ar: "القصة كاملة",
  ru: "Вся история",
};

/** The start slip of a story's short version, made of its own pages (`shortOf`). */
export const SHORT_STORY = {
  en: "Short version",
  de: "Kurzfassung",
  zh: "简短版",
  hi: "छोटी कहानी",
  es: "Versión corta",
  ar: "النسخة القصيرة",
  ru: "Короткая версия",
};

/** A story's size on its start slip: its pictures and about how long it takes. */
const SIZE = {
  en: "{n} pictures · about {m} min",
  de: "{n} Bilder · ca. {m} Min.",
  zh: "{n}幅图 · 约{m}分钟",
  hi: "{n} चित्र · लगभग {m} मिनट",
  es: "{n} imágenes · unos {m} min",
  ar: "الصور: {n} · نحو {m} د",
  ru: "Картинок: {n} · около {m} мин.",
};

/** A chapter book worked out once from its stories (`storyBook`), what its page and its game need. */
/**
 * A sort of a book's stories under a name of its own, as the start screens' sorts (user request, 22 December 2026:
 * „Sleep Tight“ shows its good-night stories apart from the two that prepare a child for a bed of its own).
 */
export interface BookSort {
  name: Texts;
  /** Its lines, one per story with its versions. */
  lines: BookStory[][];
}

export interface StoryBookPlan {
  /** The book's name over its choice (its name on the shelf). */
  name: Texts;
  /** The letter of its choice's dev tag (`<code>0`). */
  code: string;
  /** The lines players see: one per story, its versions side by side on it. */
  lines: BookStory[][];
  /** The same lines in their sorts, where the book has named sorts; a sort with no line players see is left out. */
  sorts: { name: Texts; lines: BookStory[][] }[];
  /** A story's chapters and pages as players read them. */
  read: Map<BookStory, { chapters: StoryChapter[]; pages: StoryChapter["pages"] }>;
  /** The story an address names: the one at that address, else the book's first. */
  storyAt: (pathname: string) => BookStory;
}

/**
 * A chapter book from its stories, one line each with its versions (user requests, 22 and 23 November 2026: every
 * chapter book opens like „Abstillen“, on its stories with their pictures and minutes, never on its chapters). A story
 * whose pictures are all still waiting is left out of the built site, while the dev server shows it with its
 * placeholders (root CLAUDE.md, „Players never see a picture that isn't made yet“).
 */
export function storyBook(name: Texts, code: string, given: BookStory[][] | BookSort[]): StoryBookPlan {
  const named = given.filter((sort): sort is BookSort => !Array.isArray(sort));
  const written = named.length > 0 ? named.flatMap((sort) => sort.lines) : (given as BookStory[][]);
  const read = new Map(
    written.flat().map((story) => {
      const chapters = withPictures(story.chapters, story.pictureOf);
      return [story, { chapters, pages: chapters.flatMap((c) => c.pages) }] as const;
    }),
  );
  const shown = (lines: BookStory[][]) =>
    lines.map((line) => line.filter((story) => (read.get(story)?.pages.length ?? 0) > 0)).filter((line) => line.length > 0);
  const lines = shown(written);
  const sorts = named.map((sort) => ({ name: sort.name, lines: shown(sort.lines) })).filter((sort) => sort.lines.length > 0);
  const storyAt = (pathname: string) => lines.flat().find((s) => s.href === (pathname.endsWith("/") ? pathname : `${pathname}/`)) ?? written[0][0];
  return { name, code, lines, sorts, read, storyAt };
}

/**
 * A story's size as its start slip tells it, in `language`: its pictures as players see them and about how long it takes
 * read aloud („24 pictures · about 6 min“, user request, 22 November 2026) – on the slip and in the shelf's menu alike.
 */
export function storySize(book: StoryBookPlan, story: BookStory, language: TargetLanguageId): string {
  const pages = book.read.get(story)?.pages ?? [];
  return pick(SIZE, language)
    .replace("{n}", String(pages.length))
    .replace("{m}", String(minutesOf(pages)));
}
