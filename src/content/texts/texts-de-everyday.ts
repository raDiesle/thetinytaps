import { EVERYDAY_DE as everydayStories } from "@/games/everyday/de";
import { PARENTS_DE as everydayParents } from "@/games/everyday/parents.de";
import type { LanguageTexts } from ".";

// The Everyday Stories and their parents' pages in German: a chunk of its own loaded with the game's page (`withTexts` in App.tsx),
// never with the language's texts before the first screen (see index.ts).

/** The German Everyday Stories and their parents' pages. */
export const TEXTS: LanguageTexts = { everydayStories, everydayParents };
