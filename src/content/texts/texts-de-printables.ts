import { DE as printables } from "@/games/printables/printables.de";
import type { LanguageTexts } from ".";

// Zum Ausdrucken in German: a chunk of its own loaded with the game's page (`withTexts` in App.tsx), never with the
// language's texts before the first screen (see index.ts).

/** The German texts of Zum Ausdrucken. */
export const TEXTS: LanguageTexts = { printables };
