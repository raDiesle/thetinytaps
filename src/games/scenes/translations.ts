import { onTexts } from "@/content/texts";
import type { TargetLanguageId } from "@/content/targetLanguages";
import type { SceneTranslations } from "./types";

// The translations of every scene, by scene id: each scene folder has a ru.ts, en.ts, zh.ts, hi.ts, es.ts and ar.ts
// with its words in that language, listed in the part src/content/texts/texts-<language>-scenes.ts, which comes with
// /bilder/ and its pictures (`withTexts`). The titles (titles.<language>.ts) come with the language's texts before the
// first screen, since the menu, the trophies and the search name a picture before it is played. A scene or item
// without a translation is said in German.

/** Translations by scene id, in the languages loaded so far. */
export const SCENE_TRANSLATIONS: Record<string, SceneTranslations> = {};

/** Each picture's title by scene id, in the languages loaded so far (German is the scene's own `title`). */
export const SCENE_TITLES: Record<string, Partial<Record<TargetLanguageId, string>>> = {};

onTexts((language, texts) => {
  for (const [sceneId, translation] of Object.entries(texts.scenes ?? {}))
    SCENE_TRANSLATIONS[sceneId] = { ...SCENE_TRANSLATIONS[sceneId], [language]: translation };
  for (const [sceneId, title] of Object.entries(texts.sceneTitles ?? {})) SCENE_TITLES[sceneId] = { ...SCENE_TITLES[sceneId], [language]: title };
});
