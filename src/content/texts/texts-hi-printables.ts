import { HI as printables } from "@/games/printables/printables.hi";
import type { LanguageTexts } from ".";

// Zum Ausdrucken in Hindi: a chunk of its own loaded with the game's page (`withTexts` in App.tsx), never with the
// language's texts before the first screen (see index.ts).

/** The Hindi texts of Zum Ausdrucken. */
export const TEXTS: LanguageTexts = { printables };
