import { EVERYDAY_HI as everydayStories } from "@/games/everyday/hi";
import { PARENTS_HI as everydayParents } from "@/games/everyday/parents.hi";
import type { LanguageTexts } from ".";

// The Everyday Stories and their parents' pages in Hindi: a chunk of its own loaded with the game's page (`withTexts` in App.tsx),
// never with the language's texts before the first screen (see index.ts).

/** The Hindi Everyday Stories and their parents' pages. */
export const TEXTS: LanguageTexts = { everydayStories, everydayParents };
