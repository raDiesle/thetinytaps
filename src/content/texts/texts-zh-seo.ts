import { SEO_ZH as seo } from "@/content/seo.zh";
import type { LanguageTexts } from ".";

// What search engines read, in Chinese (`content/seo.zh.ts`): a chunk of its own, never one the first screen waits for. It
// comes after the page has loaded (`useSeoWords` in src/lib/seoText.ts), for the tab's title, the words below a menu's
// first screen and the menu search; a built page holds its own words already (see index.ts).

/** The Chinese texts for search engines. */
export const TEXTS: LanguageTexts = { seo };
