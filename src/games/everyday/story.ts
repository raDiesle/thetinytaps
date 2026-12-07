import type { StoryTranslation } from "@/components/ChapterBook";
import { byLanguage } from "@/content/texts";
import { recordedVoice } from "@/lib/voice";
import pictureFiles from "./bilder/*.webp?glob";
import voiceFiles from "./stimme/**/*.mp3?glob";

// What `EverydayGame.tsx` needs to read the stories: their pictures, their translations and Tapsi's voice. Kept here,
// since a `?glob` finds its files only relative to the importing file.

/** The stories in another language: each story's sections and pages by story id (`<language>.ts`). */
export type EverydayTranslation = Record<string, StoryTranslation>;

/** Tapsi's voice reading the pages, from `stimme/en/` (English first) and `stimme/<language>/`; a page not recorded yet stays silent. */
export const EVERYDAY_VOICE = recordedVoice(voiceFiles);

/** Each page's picture by its file name without extension (`<story id>-<page id>`). */
const PICTURES = new Map(Object.entries(pictureFiles).map(([file, url]) => [file.replace(/\.webp$/, ""), url]));

/** A page's picture finder for one story: by page id, nothing while it isn't made yet. */
export const picturesOf = (storyId: string) => (pageId: string) => PICTURES.get(`${storyId}-${pageId}`);

/** The stories in the other languages, German too, by language, as each language's texts load (`texts-<id>.ts`). */
export const EVERYDAY_TRANSLATIONS = byLanguage((texts) => texts.everydayStories);
