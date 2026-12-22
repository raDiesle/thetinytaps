import type { FlapBook } from "@/components/FlapPicture";
import type { ParentsNote } from "@/components/ParentsPage";
import { byLanguage } from "@/content/texts";
import { PROD } from "@/lib/buildInfo";
import { partsOf } from "@/lib/flaps";
import { recordedVoice } from "@/lib/voice";
import pictureFiles from "./bilder/*.webp?glob";
import partFiles from "./bilder/teile/*.webp?glob";
import voiceFiles from "./stimme/**/*.mp3?glob-by-language";
import { SNOW_BLANKET_PARENTS, SNOW_BLANKET_SOURCES } from "./parents";
import { SNOW_BLANKET_FLAPS } from "./snowBlanket";

// What the book „Sleep Tight“ (`BedStoryGame.tsx` in src/games/bedstory) needs to read this story at
// `/schnee-deckt-zu/`: its pictures and paper parts, its translations, Tapsi's voice and the words for its parents.
// Kept here, since a `?glob` finds its files only relative to the importing file.

const byStem = (files: Readonly<Record<string, string>>) => new Map(Object.entries(files).map(([file, url]) => [file.replace(/\.webp$/, ""), url]));

/** Tapsi's voice reading the pages (`stimme/`); nothing is recorded yet (only when the user asks), and a page without its recording stays silent. */
export const SNOW_BLANKET_VOICE = recordedVoice(voiceFiles);

/** Each page's painted picture by its file name without extension (`schnee-<page id>`). */
const PICTURES = byStem(pictureFiles);

/** Each paper part's cut-out by its name (`teile/<part>.webp`). */
const PARTS = byStem(partFiles);

/**
 * A page's painted picture by its id, or nothing while it isn't made yet. In the built site a page counts as made only
 * once its paper parts are there too: missing snow would show a sleeper with nothing to tuck it in (root CLAUDE.md:
 * never a picture not made).
 */
export function snowBlanketPictureOf(id: string): string | undefined {
  if (PROD && partsOf(SNOW_BLANKET_FLAPS[id]).some((part) => !PARTS.has(part))) return undefined;
  return PICTURES.get(`schnee-${id}`);
}

/** Its paper parts and lights. */
export const SNOW_BLANKET_FLAP_BOOK: FlapBook = { pages: SNOW_BLANKET_FLAPS, pictureOf: (part) => PARTS.get(part) };

/**
 * The story in the other languages, German too, by language, as each language's texts load (`texts-<id>.ts`).
 */
export const SNOW_BLANKET_TRANSLATIONS = byLanguage((texts) => texts.snowBlanket);

/** The words for its parents (idea Q-09), in English where a language has none yet. */
export function snowBlanketParents(language: string): ParentsNote {
  const points = SNOW_BLANKET_TRANSLATIONS[language as keyof typeof SNOW_BLANKET_TRANSLATIONS]?.parents;
  return { points: points ?? SNOW_BLANKET_PARENTS, sources: SNOW_BLANKET_SOURCES, lang: points ? undefined : "en", together: false };
}
