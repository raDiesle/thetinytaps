import { AR as printables } from "@/games/printables/printables.ar";
import type { LanguageTexts } from ".";

// Zum Ausdrucken in Arabic: a chunk of its own loaded with the game's page (`withTexts` in App.tsx), never with the
// language's texts before the first screen (see index.ts).

/** The Arabic texts of Zum Ausdrucken. */
export const TEXTS: LanguageTexts = { printables };
