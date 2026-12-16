// The pictures of the pages search engines and messengers show: each page's own 1200 × 630 picture (its `og:image`,
// what a link shared in WhatsApp shows) and the two or three pictures of it beside its words below the first screen
// (idea V-10). They are still files, src/content/share/<name>.jpg, made by `bun run share` from pictures the app has
// already (tools/shareSources.ts says from which) and written by tools/build.ts to out/share/ – beside the bundle, so
// neither the service worker nor an offline copy ever keeps one. What each shows stands in
// src/content/share/<lang>.ts, for who can't see it and for search engines.
// No `@/` imports and no pictures here: tools/build.ts reads this file too.
import { LEVEL_IDS } from "./levelPages";

/** The size of every share picture: the shape Facebook, WhatsApp, X and the others show a link's picture in whole. */
export const SHARE_SIZE = { width: 1200, height: 630 };

/** The folder of the built site, and of the dev server's address, the share pictures are at. */
export const SHARE_FOLDER = "share";

/** The name of an address's own share picture: the address with dashes, `/bilder/zoo/` is `bilder-zoo`. */
export const shareName = (path: string) => path.replace(/^\/|\/$/g, "").replaceAll("/", "-");

/**
 * Pages whose own pictures are still to be painted (a story waiting in pictureQueue.ts): until then their links show
 * the picture named here, their game's. The test fails once the story's first picture is there: then it gets its recipe
 * in tools/shareSources.ts like the others, and its line here goes, with the one in `MORE`.
 */
export const WAITING_PAGES: Record<string, string> = {
  "/alltagsgeschichten/geschwister/": "alltagsgeschichten",
  "/alltagsgeschichten/zahnarzt/": "alltagsgeschichten",
};

/** The picture an address shows where its link is shared: its own, or its game's while it has none yet. */
export const sharedPicture = (path: string) => WAITING_PAGES[path] ?? shareName(path);

/** A picture's file in the built site, below its root. */
export const shareFile = (name: string) => `${SHARE_FOLDER}/${name}.jpg`;

/** The names of every level's picture of the game at `path`, in the order of its cards. */
const levelNames = (path: string) => (LEVEL_IDS[path] ?? []).map((id) => sharedPicture(`${path}${id}/`));

/**
 * The pictures beside a page's own in its words below the first screen, where they are not its second picture
 * (`<name>-2`): a page of cards shows two of its levels, a book two of its games, a story the other way it is told.
 */
const MORE: Record<string, string[]> = {
  // The home page keeps the site's picture (PREVIEW_IMAGE in seo.ts) for its links; its words show the shelf's books.
  "/": ["spiele-lebendige-welten", "spiele-gefuehle", "spiele-buchstaben-zahlen"],
  "/spiele/lebendige-welten/": ["bilder-bauernhof", "kettenreaktion-garden"],
  "/spiele/gefuehle/": ["gefuehle-freude", "du-waehlst"],
  "/spiele/buchstaben-zahlen/": ["buchstaben", "zaehlen"],
  "/spiele/zuordnen/": ["tiere", "socken"],
  "/bilder/": ["bilder-unterwasser", "bilder-feuerwache"],
  "/alltagsgeschichten/": ["alltagsgeschichten-pieks", "alltagsgeschichten-hase"],
  "/alltagsgeschichten/geschwister/": ["alltagsgeschichten-aufwachen"],
  "/alltagsgeschichten/zahnarzt/": ["alltagsgeschichten-pieks"],
  "/gefuehle/": ["gefuehle-wuetend", "gefuehle-tag-5"],
  "/wie-gehts-dir/": ["wie-gehts-dir-gefuehl", "wie-gehts-dir-brauche"],
  "/mutmach-saetze/": ["mutmach-saetze-lied", "mutmach-saetze-vorlesen"],
  "/timer/": ["timer-candle", "timer-tidysong5"],
  "/abenteuer/": ["abenteuer-wolkenreise", "abenteuer-feuerwehr"],
  "/kleine-abenteuer/": ["kleine-abenteuer-feuerwehr", "kleine-abenteuer-gutenacht"],
  "/kettenreaktion/": ["kettenreaktion-kitchen", "kettenreaktion-space"],
  "/abstillen/kurz/": ["abstillen", "abstillen-2"],
  "/flaeschchen/kurz/": ["flaeschchen", "flaeschchen-2"],
  "/schnullerfee/kurz/": ["schnullerfee", "schnullerfee-2"],
  "/schnullerfee/baum/kurz/": ["schnullerfee-baum", "schnullerfee-baum-2"],
  "/kita/kurz/": ["kita", "kita-2"],
  "/kita/tagesmutter/kurz/": ["kita-tagesmutter", "kita-tagesmutter-2"],
  "/haare-waschen/kurz/": ["haare-waschen", "haare-waschen-2"],
  "/haare-waschen/dusche/kurz/": ["haare-waschen-dusche", "haare-waschen-dusche-2"],
};

/** The pictures a page's words show, by the page's address: its own first (the home page's has none), then one or two more. */
export function picturesOf(path: string): string[] {
  const own = sharedPicture(path);
  return [...(own ? [own] : []), ...(MORE[path] ?? [`${own}-2`])];
}

/** Every share picture there has to be for these pages: their own and what their words show, and each level's. */
export const shareNames = (paths: readonly string[]) => [...new Set(paths.flatMap((path) => [...picturesOf(path), ...levelNames(path)]))];

/** What each picture shows, in one language, by the picture's name: its alt text. */
export type AltTexts = Record<string, string>;
