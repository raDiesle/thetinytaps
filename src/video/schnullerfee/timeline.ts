// The read-aloud video of „Tapsi und die Schnullerfee“ (Y-08, user request, 14 December 2026): the intro's book, then
// the whole story page by page as the app's book reads it – each page's painted picture with a slow camera move over it,
// Tapsi's voice reading its sentence from the recording, the page turning over to the next as in the book –, then the
// pin board. Every page is placed here in seconds of the video, measured from its recording's length, so the frame at
// any second and the sound under it come from the same numbers.

import type { StoryTranslation } from "@/components/ChapterBook";
import { PACIFIER_STORY } from "@/games/pacifierstory/pacifierStory";
import type { Chapter, SaidLine } from "../captions";
import { BOOK_INTRO_SECONDS } from "../intro/bookIntro";
import { PINBOARD_SECONDS } from "../outro/pinboard";

/** A language the video is made in: every app language, since the story is read in each. */
export type VideoLanguage = "de" | "en" | "zh" | "hi" | "es" | "ar" | "ru";

/** Every language there is a video in, in the app's order. */
export const VIDEO_LANGUAGES: readonly VideoLanguage[] = ["de", "en", "zh", "hi", "es", "ar", "ru"];

/** The video's name: on the intro's cover (`INTRO_VIDEOS`), for the tool, in YouTube's texts and the files' names. */
export const VIDEO_NAME = "schnullerfee";

/** The story begins as the intro's book lies open, its first page the story's first picture. */
export const STORY_START = BOOK_INTRO_SECONDS;

/** How long a page lies still before Tapsi reads it: a breath to look at the picture first, as a grown-up waits. */
export const LEAD = 0.9;

/** How long a page stays after its sentence, before the next one turns over it: time to look and take it in. */
export const AFTER = 1.8;

/** A page stays at least this long, however short its sentence. */
export const MIN_PAGE = 5;

/** A new chapter comes after a longer breath, as a grown-up pauses between two parts of a story. */
export const CHAPTER_REST = 1.2;

/** The last page stays this long after its sentence before the paper fades into the pin board. */
export const LAST_AFTER = 3;

/** How long a page takes to turn: slowly, as a grown-up turns it for a child, never a quick flick. */
export const TURN = 1.4;

/** How long the paper takes to fade into the pin board and out of it. */
export const SEAM_SECONDS = 0.5;

/** The book's paper, which the pin board starts from. */
export const PAPER = "#fffaf0";

/** How much a page's picture grows each second it lies still: a slow, even move towards it. */
export const ZOOM_PER_SECOND = 0.005;

/** It grows at most this much, however long it stays. */
export const MAX_ZOOM = 0.06;

/**
 * Where the camera moves towards on each page, in turn (a point of the canvas as CSS's transform-origin): the picture
 * grows from there, so the eye drifts gently over it – never the same way twice in a row.
 */
export const DRIFTS: readonly string[] = ["38% 42%", "62% 46%", "50% 36%", "42% 58%", "58% 54%"];

/** One page of the story as the video reads it, in the video's language. */
export interface ReadPage {
  /** The page's id, also its picture's name (`fee-<id>.webp`). */
  id: string;
  /** The sentence Tapsi reads, in the video's language (German where a page lacks it). */
  text: string;
  /** Its chapter's id and title, in the video's language. */
  chapter: string;
  chapterTitle: string;
  /** Whether it is its chapter's first page. */
  opens: boolean;
}

/** The story's pages in `language`, each with its sentence and chapter title there (`translation` is its `<lang>.ts`). */
export function readPages(language: VideoLanguage, translation: StoryTranslation | undefined): ReadPage[] {
  const own = language === "de" ? undefined : translation;
  return PACIFIER_STORY.flatMap((chapter) =>
    chapter.pages.map((page, i) => ({
      id: page.id,
      text: own?.pages[page.id] ?? page.text,
      chapter: chapter.id,
      chapterTitle: own?.chapters[chapter.id] ?? chapter.title,
      opens: i === 0,
    })),
  );
}

/** A page on the video's time line, in seconds of the story (0 is the intro's last frame). */
export interface PlacedPage extends ReadPage {
  /** It lies still from here (its turn has landed, or the book has opened on it) … */
  from: number;
  /** … Tapsi reads it from here, for `seconds` … */
  said: number;
  seconds: number;
  /** … and the next page starts to turn over it here (the last page: the paper fades into the pin board). */
  until: number;
}

/** One language's video: its pages placed, and where the pin board begins. */
export interface FairyVideo {
  language: VideoLanguage;
  pages: readonly PlacedPage[];
  /** The pin board begins as the last page has been looked at. */
  outroStart: number;
  /** The whole video, in seconds. */
  videoSeconds: number;
}

/**
 * The video in `language`: every page of `pages` after the one before, each standing `LEAD`, its sentence (`seconds`
 * gives its recording's length, 0 where there is none) and `AFTER` – at least `MIN_PAGE` –, a chapter's first page
 * after a longer breath, and the turn to it in between.
 */
export function fairyVideo(language: VideoLanguage, pages: readonly ReadPage[], seconds: (text: string) => number): FairyVideo {
  const placed: PlacedPage[] = [];
  let at = 0;
  pages.forEach((page, i) => {
    const said = at + LEAD;
    const length = seconds(page.text);
    const last = i === pages.length - 1;
    const rest = !last && pages[i + 1]!.opens ? CHAPTER_REST : 0;
    const until = Math.max(said + length + (last ? LAST_AFTER : AFTER), at + MIN_PAGE) + rest;
    placed.push({ ...page, from: at, said, seconds: length, until });
    at = until + TURN;
  });
  const outroStart = STORY_START + placed.at(-1)!.until;
  return { language, pages: placed, outroStart, videoSeconds: outroStart + PINBOARD_SECONDS };
}

/** A second of the story as a second of the video. */
export const storyToVideo = (storySecond: number) => STORY_START + storySecond;

/** Where the video is at second `t`: its part and the second within it. */
export type VideoPart = { part: "intro"; t: number } | { part: "story"; t: number } | { part: "outro"; t: number };

/** The part shown at second `t` of `video`. */
export function partAt(video: FairyVideo, t: number): VideoPart {
  if (t < STORY_START) return { part: "intro", t };
  if (t < video.outroStart) return { part: "story", t: t - STORY_START };
  return { part: "outro", t: Math.min(t - video.outroStart, PINBOARD_SECONDS) };
}

/**
 * How much of the paper lies over the picture at second `t` (0–1): only over the pin board's seam, so the last page
 * fades through the book's paper into it. Between the intro and the story there is none: the book's first page already
 * is the story's first picture.
 */
export function paperAt(video: FairyVideo, t: number): number {
  const d = Math.abs(t - video.outroStart);
  return d < SEAM_SECONDS ? 1 - d / SEAM_SECONDS : 0;
}

/** A page's picture as it stands at a second: how far it has grown, towards which point. */
export interface PageLook {
  id: string;
  scale: number;
  origin: string;
}

/**
 * What shows at second `t` of the story: the page lying there, and while the next one turns over it, that one too with
 * how far it has come down (`turn`, 0 just lifted at the spine to 1 lying flat on the page before).
 */
export interface PagesNow {
  page: PageLook;
  turning?: { page: PageLook; turn: number };
}

/** Page `i`'s picture at second `t`: still at its start until it lies, then growing slowly towards its drift point. */
function lookOf(video: FairyVideo, i: number, t: number): PageLook {
  const page = video.pages[i]!;
  return { id: page.id, scale: 1 + Math.min(Math.max(t - page.from, 0) * ZOOM_PER_SECOND, MAX_ZOOM), origin: DRIFTS[i % DRIFTS.length]! };
}

/** The frame at second `t` of the story. */
export function pagesAt(video: FairyVideo, t: number): PagesNow {
  const pages = video.pages;
  let i = 0;
  while (i + 1 < pages.length && pages[i]!.until + TURN <= t) i++;
  const page = pages[i]!;
  if (i + 1 < pages.length && t >= page.until) return { page: lookOf(video, i, t), turning: { page: lookOf(video, i + 1, t), turn: (t - page.until) / TURN } };
  return { page: lookOf(video, i, t) };
}

/** The lines Tapsi reads, in seconds of the video: the subtitles. */
export const readLines = (video: FairyVideo): SaidLine[] =>
  video.pages.filter((page) => page.seconds > 0).map((page) => ({ at: storyToVideo(page.said), seconds: page.seconds, text: page.text }));

/** The word over the chapter marks in the description, in each language. */
const CHAPTERS_HEADING: Record<VideoLanguage, string> = {
  de: "Kapitel",
  en: "Chapters",
  zh: "章节",
  hi: "अध्याय",
  es: "Capítulos",
  ar: "الفصول",
  ru: "Главы",
};

/** The word over the chapter marks in the description, in the video's language. */
export const chaptersHeading = (language: VideoLanguage) => CHAPTERS_HEADING[language];

/**
 * The video's chapters (YouTube's description): the story's own chapters by their titles in the video's language, each
 * from the turn that brings its first page (the first from the start), and the pin board.
 */
export function chapters(video: FairyVideo): Chapter[] {
  const marks: Chapter[] = [];
  video.pages.forEach((page, i) => {
    if (!page.opens) return;
    const turnsIn = i === 0 ? 0 : storyToVideo(video.pages[i - 1]!.until);
    marks.push({ at: turnsIn, title: page.chapterTitle });
  });
  marks.push({ at: video.outroStart, title: "Little Steps to Grow" });
  return marks;
}
