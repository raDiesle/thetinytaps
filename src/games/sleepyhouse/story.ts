import type { FlapBook } from "@/components/FlapPicture";
import type { ParentsNote } from "@/components/ParentsPage";
import { byLanguage } from "@/content/texts";
import { DEV, PROD } from "@/lib/buildInfo";
import { partsOf } from "@/lib/flaps";
import { recordedVoice } from "@/lib/voice";
import pictureFiles from "./bilder/*.webp?glob";
import partFiles from "./bilder/teile/*.webp?glob";
import voiceFiles from "./stimme/**/*.mp3?glob-by-language";
import { SLEEPY_HOUSE_PARENTS, SLEEPY_HOUSE_SOURCES } from "./parents";
import { SLEEPY_HOUSE_FLAPS } from "./sleepyHouse";
import { standInOf } from "./standIns";

// What the book „Sleep Tight“ (`BedStoryGame.tsx` in src/games/bedstory) needs to read this story: its pictures and
// paper parts, its translations, Tapsi's voice and the words for its parents. Kept here, since a `?glob` finds its files
// only relative to the importing file. Its address is `SLEEPY_HOUSE_PATH`.

/** The story's own address. */
export const SLEEPY_HOUSE_PATH = "/das-haus-schlaeft/";

const byStem = (files: Readonly<Record<string, string>>) => new Map(Object.entries(files).map(([file, url]) => [file.replace(/\.webp$/, ""), url]));

/** Tapsi's voice reading the pages; nothing is recorded yet (only when the user asks), and a page without its recording stays silent. */
export const SLEEPY_HOUSE_VOICE = recordedVoice(voiceFiles);

/** Each page's painted picture by its file name without extension (`schlafhaus-<page id>`). */
const PICTURES = byStem(pictureFiles);

/** Each paper part's cut-out by its name (`teile/<part>.webp`). */
const PARTS = byStem(partFiles);

/**
 * A page's painted picture by its id, or nothing while it isn't made yet. In the built site a page counts as made only
 * once its paper parts are there too: a door missing would leave an empty hole (root CLAUDE.md: never a picture not made).
 */
export function sleepyHousePictureOf(id: string): string | undefined {
  if (PROD && partsOf(SLEEPY_HOUSE_FLAPS[id]).some((part) => !PARTS.has(part))) return undefined;
  return PICTURES.get(`schlafhaus-${id}`);
}

/** Its paper parts and lights; on the dev server plain drawings stand in for what isn't painted yet (`standIns.tsx`). */
export const SLEEPY_HOUSE_FLAP_BOOK: FlapBook = {
  pages: SLEEPY_HOUSE_FLAPS,
  pictureOf: (part) => PARTS.get(part),
  standIn: DEV ? standInOf : undefined,
};

/** The story in the other languages, German too, by language, as each language's texts load (`texts-<id>-chapters.ts`). */
export const SLEEPY_HOUSE_TRANSLATIONS = byLanguage((texts) => texts.sleepyHouse);

/** The words for its parents, in English where a language has none yet. */
export function sleepyHouseParents(language: string): ParentsNote {
  const points = SLEEPY_HOUSE_TRANSLATIONS[language as keyof typeof SLEEPY_HOUSE_TRANSLATIONS]?.parents;
  return { points: points ?? SLEEPY_HOUSE_PARENTS, sources: SLEEPY_HOUSE_SOURCES, lang: points ? undefined : "en", together: false };
}
