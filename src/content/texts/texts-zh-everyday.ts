import { EVERYDAY_ZH as everydayStories } from "@/games/everyday/zh";
import { PARENTS_ZH as everydayParents } from "@/games/everyday/parents.zh";
import type { LanguageTexts } from ".";

// The Everyday Stories and their parents' pages in Chinese: a chunk of its own loaded with the game's page (`withTexts` in App.tsx),
// never with the language's texts before the first screen (see index.ts).

/** The Chinese Everyday Stories and their parents' pages. */
export const TEXTS: LanguageTexts = { everydayStories, everydayParents };
