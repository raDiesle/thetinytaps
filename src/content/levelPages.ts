// The addresses below a game's own: every level of a game with cards has one (`/abenteuer/schatzinsel/`,
// src/lib/levelAddress.ts), which grown-ups share and bookmark. GitHub Pages answers an address without a built page
// with 404.html and status 404, so the build writes the game's page at each of them too, with the game's canonical
// link (tools/build.ts), and the running app takes the game's words for search engines there (`seoFor`).
// Only ids here, no imports: tools/build.ts and seo.ts read this file, and a game's own data would bring its pictures
// and code along. `levelPages.test.ts` checks every list against the game's real levels, so none falls behind.

/**
 * The levels of every game whose route takes one (`<Route path="abenteuer/:level?">` in App.tsx), by the game's
 * address, in the order of its cards. A new game with levels, or a new level, is added here.
 */
export const LEVEL_IDS: Record<string, readonly string[]> = {
  "/timer/": [
    "tidysong5",
    "tidysong10",
    "tidy",
    "disc",
    "sand",
    "clock",
    "pizza",
    "candle",
    "apple",
    "flower",
    "caterpillar",
    "sunset",
    "jump",
    "blocks",
    "tunnel",
    "jar",
    "swap",
    "marblerun",
    "race",
  ],
  // Its cards are the days of the little bear or, by the row above them, the feelings.
  "/gefuehle/": [
    ...Array.from({ length: 15 }, (_, i) => `tag-${i + 1}`),
    "traurig",
    "wuetend",
    "frust",
    "angst",
    "freude",
    "muede",
    "streit",
    "freunde",
    "igitt",
  ],
  "/wie-gehts-dir/": ["gefuehl", "brauche"],
  // One level per story (src/games/everyday/stories.ts).
  "/alltagsgeschichten/": [
    "krank",
    "kinderarzt",
    "pieks",
    "krankenhaus",
    "zahnarzt",
    "knie",
    "wiederkommen",
    "umzug",
    "verreisen",
    "lotta",
    "schatten",
    "traum",
    "gewitter",
    "silvester",
    "schwimmbad",
    "hund",
    "besuch",
    "zuschauen",
    "fest",
    "wut",
    "hauen",
    "abwechseln",
    "wiedergut",
    "allein",
    "anschnallen",
    "fliegen",
    "geschwister",
    "anziehen",
    "windel",
    "probieren",
    "krallen",
    "sonnencreme",
    "troesten",
    "geschenk",
    "verschieden",
    "stopp",
    "nachhause",
    "aufwachen",
    "hase",
    // Without a card (`EverydayStory.unlisted`): a pet dies, two homes – their addresses are their only way in.
    "hoppel",
    "zweizuhause",
  ],
  // Song or poster (the cards at the top of „Sprüche & Karten“, src/games/encourage/modeCards.tsx).
  "/mutmach-saetze/": ["lied", "vorlesen", "poster"],
  "/kettenreaktion/": [
    "track",
    "colortrack",
    "snowtrack",
    "spacetrack",
    "slidetrack",
    "sitetrack",
    "machine",
    "kitchen",
    "garden",
    "topple",
    "building",
    "circus",
    "space",
    "light",
    "bath",
    "farm",
    "night",
    "tidy",
    "carwash",
    "sneeze",
    "pegs",
    "water",
  ],
  "/kleine-abenteuer/": [
    "feuerwehr",
    "brief",
    "baecker",
    "garten",
    "krankenwagen",
    "korn",
    "haus",
    "muell",
    "hunger",
    "gutenacht",
    "pfuetzen",
    "drachen",
    "ball",
    "ballon",
    "lok",
    "floss",
    "sandburg",
    "picknick",
    "katze",
    "schneemann",
  ],
  // Only the stories the built site plays: one still `building` (catalog.ts, „Snowy Forest“) stays out, or the build
  // would write a page at its address, the menu's search list it and „What's new“ call it new, while the start screen
  // leaves it out – on the dev server it is opened from its card. It joins here when its mark is taken away.
  "/abenteuer/": ["schatzinsel", "wolkenreise", "feuerwehr"],
};

/**
 * The games whose every level is a page of its own for search engines, with its own title, text and canonical link
 * (an entry in `seo.ts` per level), rather than its game's page: each everyday story is something parents search for
 * by itself („Geschichte zum Impfen“, idea U-26, 8 December 2026).
 */
export const LEVELS_WITH_PAGES: readonly string[] = ["/alltagsgeschichten/"];

const withSlash = (pathname: string) => (pathname.endsWith("/") ? pathname : `${pathname}/`);

/**
 * The page an address belongs to: for an address one step below a game with levels that game's own
 * (`/abenteuer/schatzinsel/` → `/abenteuer/`), also where it names no level, since the game then shows its cards
 * (GameShell) – but a level of a game in `LEVELS_WITH_PAGES` is its own page; any other address as it is, with its
 * slash at the end.
 */
export function pageOfLevel(pathname: string): string {
  const path = withSlash(pathname);
  const [, game, level] = /^(\/[^/]+\/)([^/]+)\/$/.exec(path) ?? [];
  if (!game || !LEVEL_IDS[game]) return path;
  return LEVELS_WITH_PAGES.includes(game) && LEVEL_IDS[game].includes(level) ? path : game;
}

/**
 * The addresses of a game's levels that get the game's built page; none for a page without levels, nor for a game whose
 * levels are pages of their own (`LEVELS_WITH_PAGES`), which the build writes from their own entries.
 */
export const levelPaths = (game: string): string[] => (LEVELS_WITH_PAGES.includes(game) ? [] : (LEVEL_IDS[game] ?? []).map((id) => `${game}${id}/`));
