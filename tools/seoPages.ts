import { isPublished, type PageSeo, seoPathFor } from "../src/content/seo";
import { SEO_TEXTS } from "../src/content/seo.de";

// The pages with their German texts, for the build and the tests: never imported by the app, whose start knows only
// the addresses (seo.ts) and reads each language's texts from its language chunk (seo.de.ts through texts-de.ts).
// It lives in tools/ so no module of the app can import it (texts.test.ts: seo.de.ts belongs to texts-de.ts alone).

/** Every page that should be found, with its German texts: all but the games and stories still waiting (`isPublished`). */
export const SEO_PAGES: PageSeo[] = SEO_TEXTS.filter((page) => isPublished(page.path));

/** The German entry for an address (`seoPathFor`): a level's address has its game's. */
export function seoFor(pathname: string): PageSeo | undefined {
  const path = seoPathFor(pathname);
  return path === undefined ? undefined : SEO_PAGES.find((page) => page.path === path);
}
