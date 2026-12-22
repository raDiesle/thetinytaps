import type { FlapBook } from "@/components/FlapPicture";
import type { ParentsNote } from "@/components/ParentsPage";
import { byLanguage } from "@/content/texts";
import { DEV, PROD } from "@/lib/buildInfo";
import { partsOf } from "@/lib/flaps";
import { recordedVoice } from "@/lib/voice";
import pictureFiles from "./bilder/*.webp?glob";
import partFiles from "./bilder/teile/*.webp?glob";
import voiceFiles from "./stimme/**/*.mp3?glob-by-language";
import { NIGHT_WATCH_FLAPS } from "./nightWatch";
import { NIGHT_WATCH_PARENTS, NIGHT_WATCH_SOURCES } from "./parents";
import { standInOf } from "./standIns";

// What the book „Sleep Tight“ (`BedStoryGame.tsx` in src/games/bedstory) needs to read „Who Is Awake at Night?“ at its
// own address `/wer-ist-wach/`: its pictures and paper parts, its translations, Tapsi's voice and the words for its
// parents. Kept here, since a `?glob` finds its files relative to the importing file. The folders `bilder/`,
// `bilder/teile/` and `stimme/` are empty until the pictures and recordings are made: a `?glob` of a missing folder is
// empty, so the story plays on the dev server with stand-ins and stays out of the built site (`nightWatchPictureOf`).

/** Image files by name without extension. */
const byStem = (files: Readonly<Record<string, string>>) => new Map(Object.entries(files).map(([file, url]) => [file.replace(/\.webp$/, ""), url]));

/** Tapsi's voice reading the pages, once recorded (`recordedLines.ts`, only when the user asks). */
export const NIGHT_WATCH_VOICE = recordedVoice(voiceFiles);

const PICTURES = byStem(pictureFiles);
const PARTS = byStem(partFiles);

/** A page's painted picture; in the built site none while one of its paper parts is still missing, so the page is left out. */
export function nightWatchPictureOf(id: string): string | undefined {
  if (PROD && partsOf(NIGHT_WATCH_FLAPS[id]).some((part) => !PARTS.has(part))) return undefined;
  return PICTURES.get(`wach-${id}`);
}

/** Its paper parts and lights; on the dev server simple drawings stand in for the pictures still to make. */
export const NIGHT_WATCH_FLAP_BOOK: FlapBook = { pages: NIGHT_WATCH_FLAPS, pictureOf: (part) => PARTS.get(part), standIn: DEV ? standInOf : undefined };

/**
 * The story in the other app languages, loaded with each language's texts (`texts-<id>-chapters.ts`).
 */
export const NIGHT_WATCH_TRANSLATIONS = byLanguage((texts) => texts.nightWatch);

/** The words for its parents after the last page, in the app language where translated. */
export function nightWatchParents(language: string): ParentsNote {
  const points = NIGHT_WATCH_TRANSLATIONS[language as keyof typeof NIGHT_WATCH_TRANSLATIONS]?.parents;
  return { points: points ?? NIGHT_WATCH_PARENTS, sources: NIGHT_WATCH_SOURCES, lang: points ? undefined : "en", together: false };
}
