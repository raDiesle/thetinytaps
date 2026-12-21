import { EVERYDAY_RU as everydayStories } from "@/games/everyday/ru";
import { PARENTS_RU as everydayParents } from "@/games/everyday/parents.ru";
import type { LanguageTexts } from ".";

// The Everyday Stories and their parents' pages in Russian: a chunk of its own loaded with the first story
// read (`loadStory` in src/games/everyday/catalog.ts), never with the game's menu nor with the language's texts before the first
// screen (see index.ts).

/** The Russian Everyday Stories and their parents' pages. */
export const TEXTS: LanguageTexts = { everydayStories, everydayParents };
