import { existsSync, readdirSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { LEVEL_IDS, LEVELS_WITH_PAGES } from "./levelPages";
import { describe, expect, test } from "bun:test";
import {
  CATEGORIES,
  SHELF,
  UNFINISHED,
  bookIdOf,
  calendarHref,
  bookPage,
  categoryHref,
  categoryOf,
  hasPage,
  listedGames,
  pagesBetween,
  seeAlsoGames,
  shelfVolumes,
} from "./games";
import { areaKey, MASCOT_STATUS, IDEA_AREAS, LANGUAGE_STATUS, type LanguageState, languageStateOf, TOP_PICKS } from "./ideas";
import { keyMatches, keyOf, LANGUAGES, languageFor, letterIndex, toLower } from "./languages";
import { RESEARCH } from "./research";
import {
  MOVED_PATHS,
  NO_INDEX_PATHS,
  PREVIEW_IMAGE,
  SEO_LANGUAGES,
  SEO_PATHS,
  ROOT_LANGUAGE,
  OLD_ENGLISH_PREFIX,
  SITE_NAME,
  type SeoTranslation,
  TITLE_WIDTH,
  fullTitle,
  splitLanguage,
  titleWidth,
} from "./seo";
import { SEO_TEXTS, SITE_PROMISE } from "./seo.de";
import { SEO_PAGES } from "../../tools/seoPages";
import { SEO_AR } from "./seo.ar";
import { SEO_EN } from "./seo.en";
import { SEO_ES } from "./seo.es";
import { SEO_HI } from "./seo.hi";
import { SEO_RU } from "./seo.ru";
import { SEO_ZH } from "./seo.zh";
import { APP_LANGUAGES, pick } from "../lib/language";
import { SCENES } from "../games/scenes";
import { WORLDS } from "../components/Worlds";
import { TARGET_LANGUAGES } from "./targetLanguages";
import { LOGO_WORDS } from "../components/Logo";
import { structuredData } from "../../tools/structuredData";
import { isTest } from "../testSources";

describe("home menu", () => {
  const app = readFileSync("src/App.tsx", "utf8");
  // A game with cards takes its level as an optional last part (`abenteuer/:level?`): its own address is the part before.
  const routes = new Set([...app.matchAll(/path="([^"]+)"/g)].map((match) => `/${match[1].replace(/\/:level\?$/, "")}/`));
  const games = CATEGORIES.flatMap((category) => category.games);

  test.each(games.flatMap((game) => [game.href, ...(game.also ?? [])]).map((href) => [href] as const))("%s has a route in App.tsx", (href) => {
    expect(routes).toContain(href);
  });

  test("every game with cards has an address for each level (`/:level?`), which GameShell keeps in step", () => {
    // Which page shows which game: the pages import the games' start screens, App.tsx loads the pages.
    const pageFiles = new Map(
      [...app.matchAll(/const (\w+) = page\(\s*(?:withTexts\("\w+",\s*)?\(\) => import\("@\/pages\/(\w+)"\)/g)].map((m) => [m[1], m[2]]),
    );
    const routeOf = new Map([...app.matchAll(/<Route path="([^"]+)" element=\{<(\w+) \/>\}/g)].map((m) => [m[2], m[1]]));
    const withCards: string[] = [];
    for (const dir of readdirSync("src/games")) {
      for (const file of readdirSync(`src/games/${dir}`).filter((f) => f.endsWith("Game.tsx"))) {
        const code = readFileSync(`src/games/${dir}/${file}`, "utf8");
        if (!/<GameShell[^>]*\smodes=/s.test(code)) continue;
        for (const [, name] of code.matchAll(/export function (\w+)/g)) {
          for (const [variable, pageFile] of pageFiles) {
            const page = readFileSync(`src/pages/${pageFile}.tsx`, "utf8");
            if (!new RegExp(`import \\{[^}]*\\b${name}\\b`).test(page)) continue;
            const route = routeOf.get(variable);
            if (route) withCards.push(route);
          }
        }
      }
    }
    expect(withCards.length).toBeGreaterThan(5);
    // A menu of games (`Game.under`, „Du wählst“) has no levels: its cards open games of their own.
    const hubs = new Set(games.flatMap((game) => (game.under ? [game.under] : [])));
    for (const route of withCards.filter((r) => !hubs.has(`/${r}/`))) expect(route).toEndWith("/:level?");
  });

  test("a book of one game opens it directly, without a menu of one card", () => {
    for (const category of CATEGORIES) {
      const href = category.apart ? "/" : category.games.length === 1 ? category.games[0].href : `/spiele/${category.id}/`;
      expect(categoryHref(category), category.id).toBe(href);
    }
  });

  test("a game leads back to its book's page, or to the shelf when it is the book's only game or a book of its own", () => {
    for (const category of CATEGORIES) {
      for (const game of category.games) expect(categoryOf(game.href)?.id, game.href).toBe(hasPage(category) ? category.id : undefined);
    }
  });

  // The books on the shelf show a picture painted for them, not emojis (user decision, October 2026).
  test("every picture book on the shelf has a cover picture", () => {
    for (const category of CATEGORIES.filter((c) => !c.apart && !c.toy))
      expect(existsSync(`src/components/bilder/cover-${category.id}.webp`), category.id).toBe(true);
  });

  // A book spine out carries a small picture from its own game on its label, never an emoji: the pictures look better
  // (user feedback, November 2026).
  test("every book spine out on the shelf has a picture from its game", () => {
    for (const entry of SHELF.filter((e) => e.game)) {
      for (const href of (entry.game && shelfVolumes(entry.game))?.map((v) => v.href) ?? [entry.href]) {
        expect(existsSync(`src/components/bilder/spine-${bookIdOf(href)}.webp`), href).toBe(true);
      }
    }
  });

  // The name on a book's spine is short, one plain word where the language has one, so it is read at a glance and set
  // bigger (user request, 1 December 2026: „Schnuller“, „Töpfchen“, „Schlafen“ for „Schlaf gut“) – in every app language.
  test("every book spine out has a short name on its spine in every app language, never longer than its title", () => {
    for (const entry of SHELF.filter((e) => e.game && !e.game.calendar)) {
      const game = entry.game!;
      expect(game.spine, entry.href).toBeDefined();
      for (const language of APP_LANGUAGES) {
        const short = game.spine?.[language];
        expect(short, `${entry.href} ${language}`).toBeDefined();
        expect([...short!].length, `${entry.href} ${language}`).toBeLessThanOrEqual([...pick(game.title, language)].length);
      }
    }
  });

  // Taken out, a book spine out shows its spine picture big as its cover: at 160 px Zähne putzen's crop of a face
  // looked like a half-drawn page still loading (user feedback, November 2026).
  test("every spine picture is big enough to be the book's cover", () => {
    for (const file of readdirSync("src/components/bilder").filter((f) => /^spine-.*\.webp$/.test(f))) {
      const { width, height } = webpSize(readFileSync(`src/components/bilder/${file}`));
      expect(width, file).toBe(height);
      expect(width, file).toBeGreaterThanOrEqual(480);
    }
  });

  // A spine picture cut from a game that draws the child shows it as „Junge / Mädchen“ chooses (`useSpine` in
  // Bookshelf.tsx), beside the boy's under the same name with „-maedchen“: the spine and the cover flying out of the
  // shelf showed the boy to a girl (user request, November 2026). Painted pictures (Gemini) never get one.
  test("a spine picture showing the child has the girl's version beside it, and every girl's version its boy's", () => {
    const files = readdirSync("src/components/bilder");
    for (const id of SPINES_SHOWING_THE_CHILD) expect(files, id).toContain(`spine-${id}-maedchen.webp`);
    for (const file of files.filter((f) => /^spine-.*-maedchen\.webp$/.test(f))) expect(files, file).toContain(file.replace("-maedchen", ""));
  });

  test("every category has its world (backdrop, card colours, the picture on its card)", () => {
    for (const category of CATEGORIES.filter((c) => !c.toy)) expect(WORLDS as readonly string[], category.id).toContain(category.id);
  });

  test("every card has a short line for grown-ups that fits in two lines", () => {
    const lines = [...games.map((g) => [g.href, g.blurb] as const), ...CATEGORIES.map((c) => [c.id, c.blurb] as const)];
    for (const [where, blurb] of lines) {
      expect(blurb && pick(blurb, "de"), where).toBeDefined();
      for (const text of Object.values(blurb ?? {})) expect(text.length, where).toBeLessThanOrEqual(42);
    }
  });

  test("Frei tippen, Zählen, Mitmachen, Wörter tippen and Wo ist das kleine b? are games in their book's table of contents, not ways to play of one", () => {
    const book = CATEGORIES.find((category) => category.id === "buchstaben-zahlen");
    expect(book && hasPage(book)).toBe(true);
    expect(book?.games.map((game) => game.href)).toEqual(["/buchstaben/", "/zaehlen/", "/zaehlturm/", "/mitmachen/", "/woerter/", "/gross-klein/"]);
  });

  test("category ids and game addresses are unique", () => {
    const ids = CATEGORIES.map((category) => category.id);
    expect(new Set(ids).size).toBe(ids.length);
    const hrefs = games.map((game) => game.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});

// A book's table of contents numbers its games from 1 (user feedback, October 2026: not from 2), and
// going between two of its pages turns as many pages as lie between them, in one go.
describe("pages of a book", () => {
  const books = CATEGORIES.filter(hasPage);

  test("the first game is on page 1, the table of contents before it", () => {
    for (const c of books) {
      expect(bookPage(categoryHref(c))).toEqual({ book: c.id, page: 0 });
      listedGames(c).forEach((g, i) => expect(bookPage(g.href), g.href).toEqual({ book: c.id, page: i + 1 }));
    }
  });

  test("back from a game to the table of contents turns as many pages as its number", () => {
    for (const c of books) listedGames(c).forEach((g, i) => expect(pagesBetween(g.href, categoryHref(c))).toBe(i + 1));
    // Out of a book, or between two books, one page turns.
    expect(pagesBetween(books[0].games.at(-1)!.href, categoryHref(books[1]))).toBe(1);
    expect(pagesBetween("/", categoryHref(books[0]))).toBe(1);
  });

  test("a „see also“ line points to a published game of another book, which keeps its own place", () => {
    for (const c of CATEGORIES.filter((c) => c.seeAlso)) {
      expect(hasPage(c), c.id).toBe(true);
      const games = seeAlsoGames(c);
      expect(
        games.map((g) => g.href),
        c.id,
      ).toEqual(c.seeAlso!);
      for (const g of games)
        expect(
          c.games.some((own) => own.href === g.href),
          g.href,
        ).toBe(false);
    }
    // „Gefühle“ leads to the read-aloud stories (user request, 8 December 2026).
    expect(CATEGORIES.find((c) => c.id === "gefuehle")?.seeAlso).toContain("/alltagsgeschichten/");
  });
});

describe("ideas", () => {
  const ideas = IDEA_AREAS.flatMap((area) => area.ideas.map((idea) => ({ area, idea })));

  test("ids are unique and belong to their area", () => {
    const ids = ideas.map(({ idea }) => idea.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const { area, idea } of ideas) expect(idea.id).toMatch(new RegExp(`^${area.prefix}-\\d{2,}$`));
  });

  test("each area has its own key and sits in one group", () => {
    const keys = IDEA_AREAS.map(areaKey);
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
  });

  test("top picks name existing ideas", () => {
    const ids = new Set(ideas.map(({ idea }) => idea.id));
    for (const pick of TOP_PICKS) expect(ids).toContain(pick.id);
  });

  test("a rejected idea is not marked as done", () => {
    expect(ideas.filter(({ idea }) => idea.rejected && idea.done).map(({ idea }) => idea.id)).toEqual([]);
  });

  // An idea is done once it is built; what is still left becomes a new idea of its own, so nothing stays „teilweise“
  // on /management/ for ever (user feedback, November 2026). Missing translations and recordings are no such rest:
  // languageStatus.ts and the voice list track them.
  test("no open idea is partly done", () => {
    expect(ideas.filter(({ idea }) => idea.partial && !idea.done && !idea.rejected).map(({ idea }) => idea.id)).toEqual([]);
  });

  // A parked idea waits for the user's own words, which it names (H-88: the girl's potty pictures); done or rejected
  // it waits for nothing, and the mark would only mislead.
  test("only open ideas are parked, each saying what starts it", () => {
    const parked = ideas.filter(({ idea }) => idea.parked !== undefined);
    expect(parked.filter(({ idea }) => idea.done || idea.rejected || !idea.parked?.includes("„")).map(({ idea }) => idea.id)).toEqual([]);
    expect(parked.map(({ idea }) => idea.id)).toContain("H-88");
  });
});

/** Every language's search texts besides German, as the build has them. */
const TRANSLATIONS: Record<string, SeoTranslation> = { en: SEO_EN, zh: SEO_ZH, hi: SEO_HI, es: SEO_ES, ar: SEO_AR, ru: SEO_RU };

/**
 * How long a description may be, in characters as JavaScript counts them: Google cuts by width, so Chinese, twice as
 * wide a character, gets half, and Hindi, whose vowel signs count as characters of their own, more.
 */
const SEO_LIMITS: Record<string, { min: number; max: number }> = {
  default: { min: 80, max: 160 },
  zh: { min: 40, max: 90 },
  hi: { min: 80, max: 200 },
};

/**
 * A title as the tab and Google show it fits in a search result (TITLE_WIDTH, by `titleWidth` in every script): it
 * leaves the site's name out where both would be cut off. Only the home page always keeps the name and may run a
 * little over, since there the name is what is searched for.
 */
function expectTitleFits(page: { title: string }, path: string) {
  const title = fullTitle({ ...page, description: "", text: "" }, path);
  expect(titleWidth(title), title).toBeLessThanOrEqual(path === "/" ? 70 : TITLE_WIDTH);
  if (path === "/") expect(title).toEndWith(` | ${SITE_NAME}`);
}

describe("search engine texts (seo.ts)", () => {
  const paths = SEO_TEXTS.map((page) => page.path);

  test("every page of the menu and every scene has one, and nothing else", () => {
    const wanted = [
      "/",
      ...CATEGORIES.filter(hasPage).map((category) => `/spiele/${category.id}/`),
      ...CATEGORIES.flatMap((category) => category.games.flatMap((game) => [game.href, ...(game.also ?? [])])),
      ...SCENES.map((scene) => `/bilder/${scene.id}/`),
      // A level that is a page of its own (the everyday stories, U-26).
      ...LEVELS_WITH_PAGES.flatMap((game) => LEVEL_IDS[game].map((id) => `${game}${id}/`)),
    ];
    expect([...paths].sort()).toEqual([...new Set(wanted)].sort());
  });

  test("the start's list of addresses names exactly the pages that have German texts", () => {
    // SEO_PATHS stands in the start's code, the German texts load with the German chunk (seo.de.ts): both must agree.
    expect(SEO_PATHS).toEqual(paths);
  });

  test.each(SEO_TEXTS.map((page) => [page.path, page] as const))("%s: title and description fit in a search result", (_, page) => {
    expectTitleFits(page, page.path);
    expect(page.description.length, page.description).toBeGreaterThanOrEqual(80);
    expect(page.description.length, page.description).toBeLessThanOrEqual(160);
    expect(page.text.length).toBeGreaterThan(60);
  });

  test("titles and descriptions are not shared between pages", () => {
    for (const key of ["title", "description"] as const) {
      const values = SEO_TEXTS.map((page) => page[key]);
      expect(values.filter((v, i) => values.indexOf(v) !== i)).toEqual([]);
    }
  });

  test("every language of the app has pages for search engines", () => {
    expect([...SEO_LANGUAGES].sort() as string[]).toEqual([...APP_LANGUAGES].sort());
    expect(Object.keys(TRANSLATIONS).sort()).toEqual(SEO_LANGUAGES.filter((id) => id !== "de").sort());
  });

  // A book's page is found by the games in it, so its text names each of them, in every language where the game has
  // a name of its own: when a game came into a book or was renamed, the book's text was easily left behind
  // (Mitmachen was missing from „Buchstaben & Zahlen“, November 2026).
  test.each(CATEGORIES.filter(hasPage).map((category) => [category.id, category] as const))("/spiele/%s/ names each of its games", (id, category) => {
    const texts: [string, string | undefined][] = [
      ["de", SEO_TEXTS.find((page) => page.path === `/spiele/${id}/`)?.text],
      ...Object.entries(TRANSLATIONS).map(([language, seo]): [string, string | undefined] => [language, seo.pages[`/spiele/${id}/`]?.text]),
    ];
    for (const game of category.games.filter((game) => !game.unfinished)) {
      for (const [language, text] of texts) {
        const name = (game.title as Record<string, string | undefined>)[language];
        if (name) expect(text?.toLowerCase(), `${language}: ${name}`).toContain(name.toLowerCase());
      }
    }
  });

  describe.each(Object.entries(TRANSLATIONS))("%s", (language, seo) => {
    const { min, max } = SEO_LIMITS[language] ?? SEO_LIMITS.default;

    test("has every page and nothing else, fitting in a search result like German", () => {
      expect(Object.keys(seo.pages).sort()).toEqual([...paths].sort());
      for (const [path, page] of Object.entries(seo.pages)) {
        expectTitleFits(page, path);
        expect(page.description.length, `${path}: ${page.description}`).toBeGreaterThanOrEqual(min);
        expect(page.description.length, `${path}: ${page.description}`).toBeLessThanOrEqual(max);
        expect(page.text.length, path).toBeGreaterThan(min / 2);
      }
      for (const key of ["title", "description"] as const) {
        const values = Object.values(seo.pages).map((page) => page[key]);
        expect(values.filter((v, i) => values.indexOf(v) !== i)).toEqual([]);
      }
    });

    // Russian, Chinese, Hindi and Arabic write names in their own script (Tapsi → Тапси), never Latin letters inside
    // a sentence; only the site's name stays as it is.
    test.if(["ru", "zh", "hi", "ar"].includes(language))("has no Latin letters but the site's name", () => {
      for (const text of [seo.promise, seo.imageAlt, ...Object.values(seo.pages).flatMap((page) => [page.title, page.description, page.text])]) {
        expect(text.replaceAll(SITE_NAME, "").match(/[A-Za-z]+/g), text).toBeNull();
      }
    });
  });

  // Many titles ran past what a search result shows once „ | Little Steps to Grow“ stood after them (Spanish 31 of 54), and
  // Google cut the end off: the name gives way, the words parents search for stay whole.
  test("a title keeps the site's name only where both fit in a search result; the home page always keeps it", () => {
    const text = { description: "", text: "" };
    expect(fullTitle({ title: "Zähne putzen mit Lied", ...text }, "/zaehne/")).toBe(`Zähne putzen mit Lied | ${SITE_NAME}`);
    const long = "Wimmelbild Winter-Baustelle für Kleinkinder zum Antippen";
    expect(titleWidth(`${long} | ${SITE_NAME}`)).toBeGreaterThan(TITLE_WIDTH);
    expect(fullTitle({ title: long, ...text }, "/bilder/winterbaustelle/")).toBe(long);
    expect(fullTitle({ title: long, ...text }, "/")).toBe(`${long} | ${SITE_NAME}`);
    // By width, not by count: a Chinese sign is as wide as two letters, a Hindi vowel sign above its letter as none.
    expect(titleWidth("刷牙歌")).toBe(6);
    expect(titleWidth("abc")).toBe(3);
    expect(titleWidth("कि")).toBe(2);
    expect(titleWidth("कु")).toBe(1);
    expect(fullTitle({ title: "小".repeat(19), ...text }, "/zaehne/")).toBe("小".repeat(19));
    expect(fullTitle({ title: "小".repeat(18), ...text }, "/zaehne/")).toBe(`${"小".repeat(18)} | ${SITE_NAME}`);
    // The built page and the running app take the same title, from the one function.
    expect(readFileSync("tools/build.ts", "utf8")).toContain("fullTitle(one.text, one.page.path)");
    expect(readFileSync("src/lib/title.ts", "utf8")).toContain("fullTitle(seo, seo.path)");
  });

  test("an address finds its language and page: English at the root, the others under their prefix", () => {
    expect(ROOT_LANGUAGE).toBe("en");
    expect(splitLanguage("/de/zaehne/")).toEqual({ language: "de", path: "/zaehne/" });
    expect(splitLanguage("/de/")).toEqual({ language: "de", path: "/" });
    expect(splitLanguage("/de")).toEqual({ language: "de", path: "/" });
    expect(splitLanguage("/zh/timer/")).toEqual({ language: "zh", path: "/timer/" });
    expect(splitLanguage("/ar/")).toEqual({ language: "ar", path: "/" });
    expect(splitLanguage("/zaehne/")).toEqual({ language: "en", path: "/zaehne/" });
    expect(splitLanguage("/")).toEqual({ language: "en", path: "/" });
    // An address that merely starts with the letters of a prefix stays English.
    expect(splitLanguage("/deutsch/")).toEqual({ language: "en", path: "/deutsch/" });
    for (const path of paths) expect(splitLanguage(path).language, path).toBe("en");
    // No page's own address starts like a language's prefix, or the old English addresses (/en/…), which send on.
    for (const path of paths) expect(path.startsWith(`${OLD_ENGLISH_PREFIX}/`), path).toBe(false);
    // …and the build writes those pages that send on, for every page, level and page for grown-ups.
    expect(readFileSync("tools/build.ts", "utf8")).toContain("`${OLD_ENGLISH_PREFIX}${path}index.html`");
  });

  test("the picture for link previews is there, in the size the tags give", async () => {
    const file = Bun.file(`${import.meta.dir}/../../public${PREVIEW_IMAGE.path}`);
    expect(await file.exists()).toBe(true);
    // A JPEG's size sits in its SOF0 marker (FF C0): height, then width, two bytes each.
    const bytes = new Uint8Array(await file.arrayBuffer());
    const sof = bytes.findIndex((byte, i) => byte === 0xff && bytes[i + 1] === 0xc0);
    expect([(bytes[sof + 7] << 8) | bytes[sof + 8], (bytes[sof + 5] << 8) | bytes[sof + 6]]).toEqual([PREVIEW_IMAGE.width, PREVIEW_IMAGE.height]);
  });

  test("grown-up pages and games still being built are never in the search pages", () => {
    const found = SEO_PAGES.map((page) => page.path);
    for (const path of NO_INDEX_PATHS) expect(found).not.toContain(path);
    for (const game of UNFINISHED) expect(NO_INDEX_PATHS, game.href).toContain(game.href);
  });

  // The scene pages had one template's 45 words each and stood among the pages „gecrawlt – zurzeit nicht indexiert“
  // (November 2026): each tells in sentences of its own what is in its picture and what happens there.
  test("every scene page tells what is its own, in every language", () => {
    const scenes = SEO_TEXTS.filter((page) => /^\/bilder\/[^/]+\/$/.test(page.path));
    expect(scenes.length).toBeGreaterThan(10);
    for (const page of scenes) {
      expect(page.text.length, page.path).toBeGreaterThan(400);
      for (const [language, seo] of Object.entries(TRANSLATIONS)) {
        expect(seo.pages[page.path].text.length, `${language} ${page.path}`).toBeGreaterThan(language === "zh" ? 150 : 400);
      }
    }
  });

  test("a moved page leads to a page for search engines, and the app leads its old address there too", () => {
    const found = SEO_PAGES.map((page) => page.path);
    const app = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");
    for (const [from, to] of Object.entries(MOVED_PATHS)) {
      expect(found, from).not.toContain(from);
      expect(found, from).toContain(to);
      expect(app, from).toContain(`<Route path="${from.slice(1, -1)}" element={<Navigate to="${to}" replace />} />`);
    }
  });
});

describe("no age to start at", () => {
  // Each family decides when its child starts with screens (the home page's foot says so), so nothing about the site
  // names an age it is for – no „ab 2“, „2- bis 3-Jährige“, „Ages 2+“ (user decision, October 2026).
  const AGE =
    /\b(ab|aged?|ages|from|für) (2|zwei|two)\b|\b2\s*(-|–| bis | to | and )\s*3\b|-Jährige|year.?olds?|Ages? \d\+|\d\s*(лет|года|años|岁|周岁|साल|वर्ष|سنوات|سنة)/i;

  test.each([
    ["SITE_PROMISE", SITE_PROMISE],
    ...Object.entries(TRANSLATIONS).map(([language, seo]) => [`SEO_${language.toUpperCase()}.promise`, seo.promise]),
    ...SEO_TEXTS.map((page) => [page.path, `${page.title} ${page.description} ${page.text}`]),
    ...Object.entries(TRANSLATIONS).flatMap(([language, seo]) =>
      Object.entries(seo.pages).map(([path, page]) => [`/${language}${path}`, `${page.title} ${page.description} ${page.text}`]),
    ),
    ...["index.html", "public/manifest.webmanifest", "README.md", "src/pages/LegalPage.tsx", "src/pages/Home.tsx"].map((file) => [
      file,
      readFileSync(file, "utf8"),
    ]),
  ])("%s names no age", (_, text) => {
    expect(text.match(AGE)?.[0]).toBeUndefined();
  });

  // The home pages' JSON-LD once said `audience: { suggestedMinAge: 2, suggestedMaxAge: 4 }`: what only search
  // engines read names no age either.
  test("the structured data the build writes into a page's head names no age", () => {
    for (const language of SEO_LANGUAGES) {
      for (const page of SEO_PAGES) {
        const text = language === "de" ? page : TRANSLATIONS[language].pages[page.path];
        const data = JSON.stringify(
          structuredData({ path: page.path, language, text, titleOf: (path) => path, urlOf: (path) => `https://example.org${path}` }),
        );
        expect(data.match(/audience|"\w*Age\w*"|"age\w*"/)?.[0], `${language} ${page.path}`).toBeUndefined();
        expect(data.match(AGE)?.[0], `${language} ${page.path}`).toBeUndefined();
      }
    }
    expect(readFileSync("tools/build.ts", "utf8")).not.toMatch(/audience|suggested\w*Age/);
  });
});

describe("the app's name", () => {
  test("is the same wherever it stands: browser tab, installed app, the title over the bookshelf", () => {
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    expect(manifest.name.startsWith(SITE_NAME), manifest.name).toBe(true);
    expect(manifest.short_name).toBe(SITE_NAME);
    const html = readFileSync("index.html", "utf8");
    expect(html).toContain(`<title>${SITE_NAME} – `);
    expect(html).toContain(`name="apple-mobile-web-app-title" content="${SITE_NAME}"`);
    expect(readFileSync("src/components/Logo.tsx", "utf8")).toContain("aria-label={SITE_NAME}");
    expect(readFileSync("src/components/Bookshelf.tsx", "utf8")).toContain("<Logo ");
  });

  test("lives at one domain only, www.littlestepstogrow.com: no other domain's zone redirects there (user decision, 27 November 2026)", () => {
    expect(readdirSync("tools").filter((file) => file.endsWith(".zone"))).toEqual(["littlestepstogrow.com.zone"]);
    expect(readFileSync("tools/build.ts", "utf8")).toContain('"https://www.littlestepstogrow.com"');
  });

  // In two or three lines the sign over the shelf stood tall and looked odd (user request, 29 November 2026): the name
  // stands in one line, never broken, on a sign hanging at the shelf's far left – no words are carved beside the everyday
  // helpers any more. What grown-ups read about the app is a wooden „i“ block standing under the shelf at its left (user
  // request, 8 December 2026: alone on the lowest board it looked lost), the menu a pinned paper sign in the helpers' top
  // right corner – nothing hangs under the name's sign any more.
  test("the title stands in one line on its sign at the shelf's far left; the „i“ block stands under the shelf, the menu's sign in it", () => {
    expect(LOGO_WORDS.join(" ")).toBe(SITE_NAME);
    expect(LOGO_WORDS.at(-1)).toContain("o");
    const logo = readFileSync("src/components/Logo.tsx", "utf8");
    expect(logo.match(/className="logo-line"/g)?.length).toBe(1);
    const css = readFileSync("src/styles/bookshelf.css", "utf8");
    const rule = (selector: string) => css.match(new RegExp(`\n${selector.replace(/[.*+?^${}()|[\]\\>]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
    expect(rule(".room .shelf .shelf-sign .logo-line")).toContain("flex-wrap: nowrap");
    expect(rule(".room .shelf .shelf-sign .logo")).toContain("white-space: nowrap");
    expect(rule(".shelf-sign")).toContain("left: 0;");
    expect(rule(".shelf-sign")).not.toContain("translate");
    const shelf = readFileSync("src/components/Bookshelf.tsx", "utf8");
    expect(shelf).toMatch(/<Logo secretProps=\{secretProps\} \/>\s*<\/div>/);
    expect(shelf).toMatch(/<div className="shelf-under left">\s*<RoomNotes \/>/);
    expect(shelf).toContain("<RoomSearch {...searchSignAt(layout)} />");
    // The sign is the grown-ups' menu, not a search (user request, 8 December 2026), and opens with the overview in view:
    // a phone's keyboard waits for a tap on the field.
    const sign = readFileSync("src/components/SiteSearch.tsx", "utf8");
    expect(sign).toContain("const label = t(MENU_LABEL);");
    expect(sign).toMatch(/<SearchGlass \/>\s*<span>\{label\}<\/span>/);
    expect(readFileSync("src/components/SearchSheet.tsx", "utf8")).toContain("autoFocus={!touchOnly()}");
    expect(css).not.toContain("shelf-sign-more");
    expect(rule(".shelf-under")).toContain("position: absolute;");
    expect(rule(".shelf-search-sign")).toContain("position: absolute;");
    const books = readFileSync("src/styles/bookshelf-books.css", "utf8");
    for (const text of [shelf, css, books]) expect(text).not.toContain("shelf-carving");
    // About us and feedback are one object, the „i“ block with a letter leaning against it: its menu ends with the words
    // asking for feedback and the mail button, and no feedback slip of its own lies beside it (user request, 8 December 2026).
    const options = readFileSync("src/components/RoomOptions.tsx", "utf8");
    const notes = options.slice(options.indexOf("export function RoomNotes"), options.indexOf("function FeedbackNote"));
    expect(notes).toMatch(/<ParentsNote \/>\s*<FeedbackNote \/>/);
    expect(notes).toContain("room-info-envelope");
    // Big enough to be found: sized by the legs up to 64 px, never at the drawer's small `--under` (user request, 8 December 2026).
    const infoWidth = rule(".shelf-under .room-info").match(/\n\s*width: ([^;]+);/)?.[1];
    expect(infoWidth).toContain("var(--legs)");
    expect(infoWidth).not.toContain("--under");
    for (const text of [shelf, css, options]) expect(text).not.toMatch(/RoomFeedback|room-feedback/);
  });

  test("the title's o of „Grow“ is the picture of Papa Fox reading to his child, and that picture is there", () => {
    const logo = readFileSync("src/components/Logo.tsx", "utf8");
    const file = logo.match(/pictures\["([^"]+)"\]/)?.[1];
    expect(file).toBe("logo-fuchs-o.webp");
    expect(existsSync(`src/components/bilder/${file}`)).toBe(true);
  });

  test("the bookshelf fills the screen and nothing follows below it: Impressum and Datenschutz stand in its corner", () => {
    const shelf = readFileSync("src/components/Bookshelf.tsx", "utf8");
    expect(shelf.match(/export function Bookshelf\(\{([^}]*)\}/)?.[1]).not.toContain("children");
    expect(shelf).toContain('className="room-legal"');
    const home = readFileSync("src/pages/Home.tsx", "utf8");
    expect(home).toMatch(/<Bookshelf [^>]*legal=\{<LegalLinks \/>\} \/>/);
  });

  test("the shelf's sign hangs above an upright shelf, never touching it", () => {
    const css = readFileSync("src/styles/bookshelf.css", "utf8");
    const sign = css.match(/\n\.shelf-sign \{([^}]*)\}/)?.[1] ?? "";
    expect(sign).toMatch(/bottom: calc\(100% \+ [^;]+\);/);
    expect(css).toMatch(/\.shelf-sign::before/);
  });

  // Browsers show how to leave fullscreen at the bottom (or top) of the screen's middle, over what lies there (user
  // feedback, November 2026): a wide shelf starts high and stands on legs, so only legs and floor lie at the bottom's
  // middle; its sign hangs on its chains in front of it at its far left, its top left corner where the plan puts it
  // (shelfLayout.test.ts).
  test("a wide shelf stands on legs, its sign hanging into it, leaving the bottom's middle to legs and floor", () => {
    const css = readFileSync("src/styles/bookshelf.css", "utf8");
    const rule = (selector: string) => css.match(new RegExp(`\\n${selector.replace(/[.[\]="]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
    expect(rule('.room-scene[data-plan="wide"] .shelf-sign')).toContain("bottom: auto;");
    expect(css).not.toMatch(/\[data-plan="wide"\] \.shelf-sign::(before|after)/);
    const shelf = readFileSync("src/components/Bookshelf.tsx", "utf8");
    expect(shelf).toContain("left: layout.sign.x, top: layout.sign.y");
    expect(shelf).toContain('className="shelf-legs"');
    expect(shelf).toMatch(/"--legs": `\$\{layout\.legs\}px`/);
  });

  // User feedback, November 2026: a game's name on its spine stands in one line, never broken („Zähne / putzen“); and
  // the books only filling the shelf look plainly unlike the ones to take (dull, no paper label), yet answer a tap by
  // rocking, so a child sees the tap was felt.
  test("names on the spines stay in one line, and the books only filling the shelf answer a tap", () => {
    const css = ["src/styles/bookshelf.css", "src/styles/bookshelf-books.css"].map((file) => readFileSync(file, "utf8")).join("\n");
    const title = css.match(/\n\.shelf-daily-title \{([^}]*)\}/)?.[1] ?? "";
    expect(title).toContain("white-space: nowrap;");
    expect(title).not.toContain("hyphens");
    expect(css).not.toMatch(/\.shelf-spines > \.shelf-spine[^{]*\{[^}]*#f3e6c8/);
    expect(css).toMatch(/\.shelf-box :is\([^)]*\.shelf-spines > \.shelf-spine[^)]*\.shelf-lying[^)]*\) \{\s*pointer-events: auto;/);
    expect(css).toMatch(/\.shelf-spines > \.shelf-spine\.nudged \{[^}]*animation: shelf-nudge /);
    const shelf = readFileSync("src/components/Bookshelf.tsx", "utf8");
    expect(shelf).toContain('<div className="shelf-box" onPointerDown={nudge}>');
  });

  test("the old name is gone from what players and search engines see", () => {
    const seen = ["index.html", "public/manifest.webmanifest", ...readdirSync("src", { recursive: true, encoding: "utf8" }).map((f) => `src/${f}`)].filter(
      (file) => /\.(tsx?|html|webmanifest|css)$/.test(file) && !file.includes("/ideas/") && !file.includes("/research/") && !isTest(file),
    );
    for (const file of seen) expect(readFileSync(file, "utf8").includes("Tiny Taps"), file).toBe(false);
  });
});

describe("research on the management page", () => {
  const ideaIds = new Set(IDEA_AREAS.flatMap((area) => area.ideas.map((idea) => idea.id)));
  const hrefs = new Set(CATEGORIES.flatMap((category) => category.games.flatMap((game) => [game.href, ...(game.also ?? [])])));

  test.each(RESEARCH.map((r) => [r.id, r] as const))("%s names existing ideas and games", (_, research) => {
    for (const id of [...research.ideas, ...research.topics.flatMap((topic) => topic.ideas)]) expect(ideaIds, id).toContain(id);
    for (const game of research.games) expect(hrefs, game.href).toContain(game.href);
    expect(research.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("checked domains come best first, each ending once as free or taken", () => {
    for (const research of RESEARCH) {
      const domains = research.domains ?? [];
      const ranks = domains.map((d) => d.rank);
      expect(ranks, research.id).toEqual([...ranks].sort((a, b) => a - b));
      expect(new Set(domains.map((d) => d.name)).size, research.id).toBe(domains.length);
      for (const { name, free, taken } of domains) {
        const endings = [...free, ...taken];
        expect(new Set(endings).size, name).toBe(endings.length);
        // Only endings like "com" or "co.uk" – a taken spelling of the name (plural, other word) goes into `why`.
        for (const ending of endings) expect(ending, name).toMatch(/^[a-z]{2,}(\.[a-z]{2,})?$/);
      }
    }
  });

  test("ids are unique and the newest comes first", () => {
    const ids = RESEARCH.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    const dates = RESEARCH.map((r) => r.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

describe("fox and bear table on the management page", () => {
  test("names every game of the home menu once, in menu order, then the home page", () => {
    const hrefs = [...CATEGORIES.flatMap((category) => category.games.map((game) => game.href)), "/"];
    expect(MASCOT_STATUS.map((row) => row.href)).toEqual(hrefs);
  });

  test("every task names an idea that exists and says how many pictures a picture needs", () => {
    const ids = new Set(IDEA_AREAS.flatMap((area) => area.ideas.map((idea) => idea.id)));
    for (const row of MASCOT_STATUS) {
      expect(row.tasks.length, row.href).toBeGreaterThan(0);
      for (const task of row.tasks) {
        expect(ids, `${row.href} ${task.label}`).toContain(task.idea ?? "D-18");
        expect(task.work === "picture" ? task.pictures : undefined, `${row.href} ${task.label}: pictures only on a picture`).toBe(task.pictures);
        if (task.work === "picture") expect(task.pictures, `${row.href} ${task.label}`).toBeGreaterThan(0);
      }
    }
  });
});

describe("language status on the management page", () => {
  test("names every game of the home menu once, in menu order, then the home page", () => {
    const hrefs = [...CATEGORIES.flatMap((category) => category.games.map((game) => game.href)), "/"];
    expect(LANGUAGE_STATUS.map((row) => row.href)).toEqual(hrefs);
  });

  test("Buchstaben & Zahlen speaks exactly the wanted languages that have a language pack", () => {
    const packs = LANGUAGES.map((language) => language.id as string).filter((id) => TARGET_LANGUAGES.some((target) => target.id === id));
    const row = LANGUAGE_STATUS.find((r) => r.href === "/buchstaben/");
    expect(Object.keys(row?.languages ?? {}).sort()).toEqual(packs.sort());
  });

  test("a game has its languages either as a whole or part by part, and only parts with recordings can lack them", () => {
    for (const row of LANGUAGE_STATUS) {
      expect(!!row.languages !== !!row.parts?.length, `${row.href}: languages or parts`).toBe(true);
      for (const part of row.parts ?? [row]) {
        const text = Object.entries(part.languages ?? {}).filter(([, state]) => state === "text");
        if (!row.recorded && !part.recorded) expect(text, row.href).toEqual([]);
      }
    }
  });

  test("a game with parts is done only where every part is", () => {
    const row = (...states: (LanguageState | undefined)[]) => ({ href: "/", parts: states.map((s) => ({ label: "", languages: s ? { en: s } : {} })) });
    expect(languageStateOf(row("done", "done"), "en")).toBe("done");
    expect(languageStateOf(row("done", "text"), "en")).toBe("text");
    expect(languageStateOf(row("done", undefined), "en")).toBe("partial");
    expect(languageStateOf(row(undefined, undefined), "en")).toBeUndefined();
  });

  // What a story speaks follows from its files: lines.ts in the story's first language (German, or English for the
  // new ones), lines.<language>.ts the translations, stimme/ (German) or stimme/<language>/ the recordings
  // (src/games/adventure/CLAUDE.md).
  test.each([
    ["🏝️ Die Schatzinsel", "treasureIsland", "de"],
    ["☁️ Die Wolkenreise", "cloudTrip", "de"],
    ["🚒 Fire Rescue", "fireRescue", "en"],
    ["❄️ Snowy Forest", "winterForest", "en"],
  ])("Bewegungsabenteuer: %s shows the translations and recordings it has", (label, folder, first) => {
    const dir = `src/games/adventure/stories/${folder}`;
    const recorded = (path: string) => existsSync(path) && readdirSync(path).some((f) => f.endsWith(".mp3"));
    const translated = new Set([first, ...readdirSync(dir).flatMap((f) => /^lines\.([a-z]+)\.ts$/.exec(f)?.[1] ?? [])]);
    const part = LANGUAGE_STATUS.find((r) => r.href === "/abenteuer/")?.parts?.find((p) => p.label === label);
    // A story recorded once is "text" again while lines changed since wait for theirs: whether every line has its
    // recording is checked in src/games/adventure/voice.test.ts.
    const expected = Object.fromEntries(
      TARGET_LANGUAGES.flatMap((l): [string, LanguageState][] => {
        if (!translated.has(l.id)) return [];
        const some = recorded(l.id === "de" ? `${dir}/stimme` : `${dir}/stimme/${l.id}`);
        return [[l.id, some && part?.languages[l.id] !== "text" ? "done" : "text"]];
      }),
    );
    expect(part?.languages).toEqual(expected);
  });

  test("Zähne putzen: the sung song speaks exactly the wanted languages it has a song in", () => {
    const sung = readdirSync("src/games/teeth/musik").flatMap((f) => /^musik-zaehneputzen-lied-([a-z]{2})\.mp3$/.exec(f)?.[1] ?? []);
    const wanted = sung.filter((id) => TARGET_LANGUAGES.some((l) => l.id === id));
    const part = LANGUAGE_STATUS.find((r) => r.href === "/zaehne/")?.parts?.find((p) => p.label.startsWith("🎵"));
    expect(part?.languages).toEqual(Object.fromEntries(wanted.map((id) => [id, "done"])));
  });

  test("German is wanted first and no language twice", () => {
    const ids = TARGET_LANGUAGES.map((language) => language.id);
    expect(ids[0]).toBe("de");
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe.each(LANGUAGES.map((language) => [language.id, language] as const))("language %s", (_, { pack }) => {
  test("every letter has words that start with it (or, for a letter no word starts with, have it inside)", () => {
    for (const letter of pack.letters) {
      expect(letter.words.length, letter.upper).toBeGreaterThan(0);
      // Counted in the pieces a word is typed by (its pinyin for Chinese), the plain form counts (أ for ا).
      for (const word of letter.words) {
        const at = letterIndex(word, letter, pack);
        if (letter.inWord) expect(at, word.word).toBeGreaterThan(0);
        else expect(at, word.word).toBe(0);
      }
    }
  });

  test("every letter has a spoken name, a matching lower case and comes once", () => {
    for (const letter of pack.letters) {
      expect(letter.spoken.trim(), letter.upper).not.toBe("");
      expect(letter.lower, letter.upper).toBe(toLower(letter.upper, pack));
    }
    const uppers = pack.letters.map((l) => l.upper);
    expect(new Set(uppers).size).toBe(uppers.length);
  });

  test("a thing to count shows one of it, never a pair or a group", () => {
    // 🧦 and 🧤 draw two socks, two gloves: a child counted two where the voice said one (user feedback, December 2026).
    const many = ["🧦", "🧤", "👀", "👥", "👫", "👬", "👭", "👪", "🎶", "🍒", "🍇", "🐾", "👣", "🩰", "👯"];
    expect(pack.countables.map((c) => c.emoji).filter((e) => many.includes(e))).toEqual([]);
  });

  test("countables have every form for 0–9, and a word stands under one letter only", () => {
    for (const thing of pack.countables) for (let n = 0; n <= 9; n++) expect(pack.countSentence(n, thing), `${thing.singular} ${n}`).not.toMatch(/undefined/);
    const words = pack.letters.flatMap((l) => l.words.map((w) => w.word));
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  });

  test("every letter can be typed on the keyboard", () => {
    const keys = [...pack.keyboardRows.join("")];
    for (const letter of pack.letters)
      expect(
        keys.some((key) => keyMatches(key, letter.upper, pack)),
        letter.upper,
      ).toBe(true);
  });

  test("numbers 0–9 have words", () => {
    expect(pack.numberWords).toHaveLength(10);
  });
});

describe("Russian", () => {
  const { pack } = languageFor("ru");

  test("has the 33 letters of the alphabet in order", () => {
    expect(pack.letters.map((l) => l.upper).join("")).toBe("АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ");
  });

  test("only Ъ, Ы and Ь have their words with the letter inside", () => {
    expect(pack.letters.filter((l) => l.inWord).map((l) => l.upper)).toEqual(["Ъ", "Ы", "Ь"]);
  });

  test("counts with the right plural forms", () => {
    const duck = pack.countables.find((c) => c.emoji === "🦆")!;
    expect([0, 1, 2, 3, 4, 5, 9].map((n) => pack.countSentence(n, duck))).toEqual([
      "ноль уток!",
      "одна утка!",
      "две утки!",
      "три утки!",
      "четыре утки!",
      "пять уток!",
      "девять уток!",
    ]);
    const bus = pack.countables.find((c) => c.emoji === "🚌")!;
    expect([1, 2, 5].map((n) => pack.countSentence(n, bus))).toEqual(["один автобус!", "два автобуса!", "пять автобусов!"]);
    const apple = pack.countables.find((c) => c.emoji === "🍎")!;
    expect([1, 2].map((n) => pack.countSentence(n, apple))).toEqual(["одно яблоко!", "два яблока!"]);
  });

  test("a German keyboard types Russian letters by their place", () => {
    expect(keyOf({ key: "q", code: "KeyQ" }, pack)).toBe("Й");
    expect(keyOf({ key: "z", code: "KeyY" }, pack)).toBe("Н");
    expect(keyOf({ key: "ö", code: "Semicolon" }, pack)).toBe("Ж");
    expect(keyOf({ key: "ф", code: "KeyA" }, pack)).toBe("Ф");
    expect(keyOf({ key: "3", code: "Digit3" }, pack)).toBe("3");
    expect(keyOf({ key: "Enter", code: "Enter" }, pack)).toBe("Enter");
    // Other languages keep the key itself.
    expect(keyOf({ key: "z", code: "KeyY" }, languageFor("de").pack)).toBe("z");
  });

  test("Й is its own key, Е also finds Ё", () => {
    expect(keyMatches("И", "Й", pack)).toBe(false);
    expect(keyMatches("Е", "Ё", pack)).toBe(true);
  });

  test("speaks in Russian and asks about letters", () => {
    const b = pack.letters[1];
    expect(pack.letterSentence(b, b.words[0])).toBe("бэ – как банан!");
    const y = pack.letters.find((l) => l.upper === "Ы")!;
    expect(pack.letterSentence(y, y.words[0])).toBe("ы – в слове сыр!");
    expect(pack.findPrompt(b)).toBe("Где буква бэ?");
  });
});

// User feedback, November 2026: the everyday helpers are what parents need most, so they stand first on the shelf
// (top left); the Zeitplan, „Wie lange warten?“ and the Belohnungstafel, the shelf's eye-catcher, stand tied together
// right of Aufs Töpfchen in that order, „Wie lange warten?“ left of the Belohnungstafel, and the newer helpers after them
// once they are finished. The Timer is the very first book, top left (user decision, November 2026), and „Abstillen“
// stood right of it until Zähne putzen and Aufs Töpfchen moved there (user request, 8 December 2026).
test("the Alltagshelfer stand first on the shelf, the Timer top left, Zähne putzen and Aufs Töpfchen beside it, then the stories from Abstillen to the Everyday Stories, Belohnungstafel & Zeitplan as one ring calendar", () => {
  expect(CATEGORIES[0].apart).toBe(true);
  expect(SHELF.filter((e) => e.category.id === CATEGORIES[0].id).map((e) => e.href)).toEqual([
    "/timer/",
    "/zaehne/",
    "/toepfchen/",
    "/abstillen/",
    "/flaeschchen/",
    "/schnullerfee/",
    "/kita/",
    "/haare-waschen/",
    "/grosses-bett/",
    "/alltagsgeschichten/",
    "/belohnungstafel/",
  ]);
  // Its three parts stand as one ring-bound calendar opening the Zeitplan's editor (user request, 26 November 2026).
  expect(SHELF[10].game?.calendar).toBe(true);
  expect(SHELF[10].game?.volumes?.map((v) => v.href)).toEqual(["/tagesplan/", "/belohnungstafel/", "/wie-lange-warten/"]);
  expect(calendarHref(SHELF[10].game!)).toBe("/tagesplan/");
  expect(shelfVolumes(SHELF[10].game!)).toBeUndefined();
  // „Abstillen“ is one book holding both its stories, chosen on its first page (user request, 22 November 2026).
  expect(shelfVolumes(SHELF[3].game!)).toBeUndefined();
  // The read-aloud stories stand together as one series, under their own sign (user request, 8
  // December 2026): one run of books, after the routines, none of the routines among them.
  const helpers = SHELF.filter((e) => e.category.id === CATEGORIES[0].id);
  expect(helpers.filter((e) => e.game?.series).map((e) => e.href)).toEqual([
    "/abstillen/",
    "/flaeschchen/",
    "/schnullerfee/",
    "/kita/",
    "/haare-waschen/",
    "/grosses-bett/",
    "/alltagsgeschichten/",
  ]);
  const runs = helpers
    .map((e) => (e.game?.series ? "s" : "-"))
    .join("")
    .match(/s+/g);
  expect(runs).toHaveLength(1);
  // „More Stories“ lies as a pile of books, one per sort, the series' last thing (`ShelfStack`, user choice, 8
  // December 2026): only one, and only a story of the series.
  const series = helpers.filter((e) => e.game?.series);
  expect(SHELF.filter((e) => e.game?.stack).map((e) => e.href)).toEqual(["/alltagsgeschichten/"]);
  expect(series.at(-1)?.game?.stack).toBe(true);
});

// User decision, November 2026: a game still being built is reached only from the management page, so no child or
// search engine finds it until it is done.
test("games still being built stand nowhere on the shelf or in a book", () => {
  for (const game of UNFINISHED.filter((game) => game.unfinished === true)) {
    expect(
      SHELF.map((e) => e.href),
      game.href,
    ).not.toContain(game.href);
    expect(bookPage(game.href), game.href).toBeUndefined();
  }
});

// User decision, 8 December 2026: no game, story or card stands in a menu marked „in Bearbeitung“ – what a menu shows
// plays for everyone, and what is still being built is `unfinished: true`, found only from the management page.
test("no menu marks a game or card „in Bearbeitung“", () => {
  const files = execSync("git ls-files 'src/*.ts' 'src/*.tsx'", { encoding: "utf8" })
    .split("\n")
    .filter((file) => file && !file.endsWith(".test.ts") && !file.includes("/content/ideas/") && !file.includes("/pages/management/"));
  for (const file of files) {
    const code = readFileSync(file, "utf8");
    expect(/["'`]in Bearbeitung["'`]|UNFINISHED_LABEL|"labelled"/.test(code), file).toBe(false);
  }
});

/**
 * The books spine out whose spine picture is cut from their game's svg with the child in it. None since 1 December 2026,
 * when Zähne putzen's face gave way to its mouth seen from the side, the same for boy and girl (user request).
 */
const SPINES_SHOWING_THE_CHILD: string[] = [];

/** The width and height a webp file says in its header (VP8X, lossy VP8 or lossless VP8L). */
function webpSize(bytes: Buffer) {
  const chunk = bytes.toString("ascii", 12, 16);
  if (chunk === "VP8X") return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) };
  if (chunk === "VP8 ") return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
  const bits = bytes.readUInt32LE(21);
  return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
}
