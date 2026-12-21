import { SEO_AR as seo } from "@/content/seo.ar";
import type { LanguageTexts } from ".";

// What search engines read, in Arabic (`content/seo.ar.ts`): a chunk of its own, never one the first screen waits for. It
// comes after the page has loaded (`useSeoWords` in src/lib/seoText.ts), for the tab's title, the words below a menu's
// first screen and the menu search; a built page holds its own words already (see index.ts).

/** The Arabic texts for search engines. */
export const TEXTS: LanguageTexts = { seo };
