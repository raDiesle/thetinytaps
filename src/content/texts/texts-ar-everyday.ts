import { EVERYDAY_AR as everydayStories } from "@/games/everyday/ar";
import { PARENTS_AR as everydayParents } from "@/games/everyday/parents.ar";
import type { LanguageTexts } from ".";

// The Everyday Stories and their parents' pages in Arabic: a chunk of its own loaded with the first story
// read (`loadStory` in src/games/everyday/catalog.ts), never with the game's menu nor with the language's texts before the first
// screen (see index.ts).

/** The Arabic Everyday Stories and their parents' pages. */
export const TEXTS: LanguageTexts = { everydayStories, everydayParents };
