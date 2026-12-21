import { EVERYDAY_DE as everydayStories } from "@/games/everyday/de";
import { PARENTS_DE as everydayParents } from "@/games/everyday/parents.de";
import type { LanguageTexts } from ".";

// The Everyday Stories and their parents' pages in German: a chunk of its own loaded with the first story
// read (`loadStory` in src/games/everyday/catalog.ts), never with the game's menu nor with the language's texts before the first
// screen (see index.ts).

/** The German Everyday Stories and their parents' pages. */
export const TEXTS: LanguageTexts = { everydayStories, everydayParents };
