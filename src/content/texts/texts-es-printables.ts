import { ES as printables } from "@/games/printables/printables.es";
import type { LanguageTexts } from ".";

// Zum Ausdrucken in Spanish: a chunk of its own loaded with the game's page (`withTexts` in App.tsx), never with the
// language's texts before the first screen (see index.ts).

/** The Spanish texts of Zum Ausdrucken. */
export const TEXTS: LanguageTexts = { printables };
