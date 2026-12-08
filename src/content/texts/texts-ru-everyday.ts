import { EVERYDAY_RU as everydayStories } from "@/games/everyday/ru";
import { PARENTS_RU as everydayParents } from "@/games/everyday/parents.ru";
import type { LanguageTexts } from ".";

// The Everyday Stories and their parents' pages in Russian: a chunk of its own loaded with the game's page (`withTexts` in App.tsx),
// never with the language's texts before the first screen (see index.ts).

/** The Russian Everyday Stories and their parents' pages. */
export const TEXTS: LanguageTexts = { everydayStories, everydayParents };
