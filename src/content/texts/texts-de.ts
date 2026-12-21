import { TRANSLATION as fireRescue } from "@/games/adventure/stories/fireRescue/lines.de";
import { TRANSLATION as winterForest } from "@/games/adventure/stories/winterForest/lines.de";
import type { LanguageTexts } from ".";

// The German translations of what is written English first (root CLAUDE.md, since November 2026), one chunk loaded
// only when the app plays in German (see index.ts). The older games are written German first into their own code and
// need nothing here; the chapter stories' translations and the texts for search engines are parts of their own
// (texts-de-chapters.ts, texts-de-seo.ts). A new German file is listed here or in a part; texts.test.ts checks that none is missing.

/** The German texts. */
export const TEXTS: LanguageTexts = {
  stories: { fireRescue, winterForest },
};
