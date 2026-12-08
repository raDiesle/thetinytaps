import { EVERYDAY_ES as everydayStories } from "@/games/everyday/es";
import { PARENTS_ES as everydayParents } from "@/games/everyday/parents.es";
import type { LanguageTexts } from ".";

// The Everyday Stories and their parents' pages in Spanish: a chunk of its own loaded with the game's page (`withTexts` in App.tsx),
// never with the language's texts before the first screen (see index.ts).

/** The Spanish Everyday Stories and their parents' pages. */
export const TEXTS: LanguageTexts = { everydayStories, everydayParents };
