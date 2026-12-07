import { ZH as printables } from "@/games/printables/printables.zh";
import type { LanguageTexts } from ".";

// Zum Ausdrucken in Chinese: a chunk of its own loaded with the game's page (`withTexts` in App.tsx), never with the
// language's texts before the first screen (see index.ts).

/** The Chinese texts of Zum Ausdrucken. */
export const TEXTS: LanguageTexts = { printables };
