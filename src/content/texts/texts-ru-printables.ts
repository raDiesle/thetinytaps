import { RU as printables } from "@/games/printables/printables.ru";
import type { LanguageTexts } from ".";

// Zum Ausdrucken in Russian: a chunk of its own loaded with the game's page (`withTexts` in App.tsx), never with the
// language's texts before the first screen (see index.ts).

/** The Russian texts of Zum Ausdrucken. */
export const TEXTS: LanguageTexts = { printables };
