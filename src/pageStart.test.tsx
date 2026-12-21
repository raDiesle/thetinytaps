import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import {
  BOOT_WAIT,
  chunkClosure,
  countedHosts,
  pageModuleFor,
  pageModules,
  pageTextsParts,
  sceneModuleFor,
  startHealer,
  sceneModules,
  storyModulesFor,
  textsPreload,
  HEAL_GAP_MS,
  LATER_TEXTS_PARTS,
  laterTextsPartFor,
  STORY_TEXTS as STORY_TEXTS_IN_BUILD,
} from "../tools/pageStart";
import { STORY_ENTRIES, STORY_TEXTS } from "./games/everyday/catalog";
import { SCENE_ENTRIES } from "./games/scenes/catalog";
import { PageLoading } from "./components/PageLoading";
import { SEO_LANGUAGES } from "./content/seo";
import { SEO_PAGES } from "../tools/seoPages";
import { SEO_PART, TEXTS_PARTS } from "./content/texts";
import { APP_LANGUAGES } from "./lib/language";
import { CRAWLER, LANGUAGE_KEY, playLanguage } from "./lib/locale";

// A slow start shows the page's title on paper with a paw track (never a dark, empty screen), and a built page fetches
// its own page's code together with the start's (tools/pageStart.ts, tools/build.ts).

const app = readFileSync(join(import.meta.dir, "App.tsx"), "utf8");
const modules = pageModules(app);

test("every page for search engines knows the page code it opens with, so its built page fetches that at once", () => {
  const missing = SEO_PAGES.filter(({ path }) => {
    const module = pageModuleFor(path, modules);
    return (
      module === undefined || (module !== null && !(existsSync(join(import.meta.dir, "pages", `${module}.tsx`)) && app.includes(`import("@/pages/${module}")`)))
    );
  }).map(({ path }) => path);
  expect(missing).toEqual([]);
  expect(modules.get("/zaehne/")).toBe("TeethPage");
});

test("every part of the texts is loaded with a page, and that page's built page fetches it in the visitor's language", () => {
  const parts = pageTextsParts(app);
  expect(parts.get("TogetherPage")).toBe("together");
  expect(modules.get("/zusammen/")).toBe("TogetherPage");
  // The texts for search engines are no page's part: a built page holds its own, and the app fetches them after it (seoText.ts).
  // The Everyday Stories' translations are their stories' (LATER_TEXTS_PARTS), loaded with the first one read.
  expect([...new Set([...parts.values(), ...LATER_TEXTS_PARTS.values()])].sort()).toEqual(TEXTS_PARTS.filter((part) => part !== SEO_PART).sort());
  expect(parts.get("ScenePage")).toBe("scenes");
  expect(parts.get("PacifierStoryPage")).toBe("chapters");
  const build = readFileSync(join(import.meta.dir, "..", "tools", "build.ts"), "utf8");
  expect(build).toContain("textsOf(template, one.language, one.page.path)");
});

test("every picture of Lebendige Bilder knows its own chunk, so its built page fetches the picture with the start", () => {
  const scenes = sceneModules(readFileSync(join(import.meta.dir, "games", "scenes", "catalog.ts"), "utf8"));
  expect([...scenes.keys()].sort()).toEqual(SCENE_ENTRIES.map((entry) => entry.id).sort());
  expect(scenes.get("bauernhof")).toBe("Bauernhof");
  expect(scenes.get("winterbaustelle")).toBe("WinterBaustelle");
  const scenePages = SEO_PAGES.filter(({ path }) => pageModuleFor(path, modules) === "ScenePage");
  expect(scenePages.length).toBeGreaterThan(10);
  for (const { path } of scenePages) {
    const module = sceneModuleFor(path, scenes);
    expect({ path, found: !!module && existsSync(join(import.meta.dir, "games", "scenes", path.split("/")[2], `${module}.tsx`)) }).toEqual({
      path,
      found: true,
    });
  }
  expect(sceneModuleFor("/bilder/", scenes)).toBeUndefined();
  expect(sceneModuleFor("/zaehne/", scenes)).toBeUndefined();
});

test("every story of the Everyday Stories knows its own chunk, so its built page fetches the story with the start", () => {
  const stories = sceneModules(readFileSync(join(import.meta.dir, "games", "everyday", "catalog.ts"), "utf8"));
  expect([...stories.keys()]).toEqual(STORY_ENTRIES.map((entry) => entry.id));
  for (const [id, module] of stories)
    expect({ id, found: existsSync(join(import.meta.dir, "games", "everyday", `${module}.ts`)) }).toEqual({ id, found: true });
  expect(storyModulesFor("/alltagsgeschichten/krank/", stories)).toEqual(["feelingIll", "parents"]);
  expect(existsSync(join(import.meta.dir, "games", "everyday", "parents.ts"))).toBe(true);
  expect(storyModulesFor("/alltagsgeschichten/", stories)).toEqual([]);
  expect(storyModulesFor("/bilder/bauernhof/", stories)).toEqual([]);
});

test("the Everyday Stories' menu fetches no story's translation; a story's built page fetches its language's", () => {
  // Every story and parents' page in one language was 34–44 KB gzip that the menu fetched in every language but English.
  expect(pageTextsParts(app).get("EverydayPage")).toBeUndefined();
  expect(STORY_TEXTS_IN_BUILD).toBe(STORY_TEXTS);
  expect(LATER_TEXTS_PARTS.get("EverydayPage")).toBe(STORY_TEXTS);
  const stories = sceneModules(readFileSync(join(import.meta.dir, "games", "everyday", "catalog.ts"), "utf8"));
  expect(laterTextsPartFor("/alltagsgeschichten/krank/", stories)).toBe(STORY_TEXTS);
  expect(laterTextsPartFor("/alltagsgeschichten/", stories)).toBeUndefined();
  expect(laterTextsPartFor("/bilder/bauernhof/", stories)).toBeUndefined();
});

test("a page whose code is still loading shows the paw track on paper, the same as a built page before the app starts", () => {
  expect(app).not.toContain("fallback={null}");
  expect(app).toContain("fallback={<PageLoading />}");
  const markup = renderToStaticMarkup(<PageLoading />);
  expect(markup).toContain('class="boot"');
  expect(markup).toContain(BOOT_WAIT);
  expect(readFileSync(join(import.meta.dir, "..", "tools", "build.ts"), "utf8")).toContain('<div class="boot"><h1>');
});

test("a chunk's closure follows its static imports, never a page loaded later", async () => {
  const code: Record<string, string> = {
    "static/Page.a1.js": 'import{x}from"/static/shared.b2.js";import"/static/side.c3.js";const later=()=>import("/static/Other.d4.js");',
    "static/shared.b2.js": 'import{y}from"/static/deep.e5.js";',
    "static/side.c3.js": "",
    "static/deep.e5.js": "",
  };
  const files = await chunkClosure("static/Page.a1.js", async (file) => code[file] ?? "", "/static/");
  expect(files.sort()).toEqual(["static/Page.a1.js", "static/deep.e5.js", "static/shared.b2.js", "static/side.c3.js"]);
});

test("Umami counts on the site's host with and without www, wherever Pages serves it", () => {
  expect(countedHosts("https://www.littlestepstogrow.com/")).toBe("www.littlestepstogrow.com,littlestepstogrow.com");
  expect(countedHosts("https://littlestepstogrow.com/")).toBe("littlestepstogrow.com,www.littlestepstogrow.com");
});

/** What the script of `textsPreload` asks the browser to fetch, for a visitor with these languages, saved choice and user agent. */
function preloadedBy(script: string, visitor: { languages: string[]; saved?: string; userAgent?: string }) {
  const fetched: string[] = [];
  const code = script.replace(/^<script>/, "").replace(/<\/script>$/, "");
  const storage = { getItem: (key: string) => (key === LANGUAGE_KEY ? (visitor.saved ?? null) : null) };
  const document = { createElement: () => ({}), head: { appendChild: (link: { rel: string; href: string }) => fetched.push(`${link.rel} ${link.href}`) } };
  const navigator = { languages: visitor.languages, language: visitor.languages[0], userAgent: visitor.userAgent ?? "Mozilla/5.0 (Linux; Android 10)" };
  new Function("navigator", "localStorage", "document", code)(navigator, storage, document);
  return fetched;
}

test("a built page fetches the texts of the language the app will play in at once, chosen as the app chooses it", () => {
  // The pages for search engines come in exactly the app's languages, so every language the app plays in has a chunk.
  expect([...SEO_LANGUAGES] as string[]).toEqual(APP_LANGUAGES);
  const chunks = Object.fromEntries(APP_LANGUAGES.map((id) => [id, [`/static/texts-${id}.x.js`, `/static/shared-${id}.y.js`]]));
  const crawler = "Mozilla/5.0 (Linux; Android 6.0.1) Chrome/130 Mobile Safari/537.36 (compatible; Googlebot/2.1)";
  const visitors = [
    { languages: ["de-DE", "en"] },
    { languages: ["en-US"] },
    { languages: ["fr-FR", "es-ES"] },
    { languages: ["fr-FR"] },
    { languages: ["zh-Hans-CN"] },
    { languages: ["en-US"], saved: "de" },
    { languages: ["de-DE"], saved: "ru" },
    { languages: ["de-DE"], saved: "it" },
    { languages: ["en-US"], userAgent: crawler },
  ];
  for (const address of ["de", "ar"] as const) {
    const script = textsPreload(chunks, address, { key: LANGUAGE_KEY, crawler: CRAWLER });
    expect(script).not.toContain("</script><");
    for (const visitor of visitors) {
      const saved = visitor.saved && APP_LANGUAGES.includes(visitor.saved as (typeof APP_LANGUAGES)[number]) ? visitor.saved : undefined;
      const original = { ...globalThis.navigator };
      Object.defineProperty(globalThis.navigator, "languages", { value: visitor.languages, configurable: true });
      const app = saved ?? playLanguage(APP_LANGUAGES, false, CRAWLER.test(visitor.userAgent ?? ""), address);
      Object.defineProperty(globalThis.navigator, "languages", { value: original.languages, configurable: true });
      const expected = chunks[app].map((file) => `modulepreload ${file}`);
      expect({ address, visitor, fetched: preloadedBy(script, visitor) }).toEqual({ address, visitor, fetched: expected });
    }
  }
});

test("the texts' script stands before the stylesheet in every built page's head, which would hold it back", () => {
  const build = readFileSync(join(import.meta.dir, "..", "tools", "build.ts"), "utf8");
  expect(build).toMatch(/\$\{textsPreload\(texts, address, [^\n]*\)\}\$\{stylesheet\}/);
  expect(build).toContain("const stylesheet = '<link rel=\"stylesheet\"';");
});

/** Runs the start's healer in a fake page at https://site.test/zaehne/ and tells what it did. */
function healerPage(stored: Map<string, string> = new Map()) {
  const listeners: Record<string, ((event: { target: unknown }) => void)[]> = {};
  const did: string[] = [];
  const code = startHealer().replace(/^<script>|<\/script>$/g, "");
  new Function("addEventListener", "location", "sessionStorage", "fetch", code)(
    (type: string, listener: (event: { target: unknown }) => void) => {
      listeners[type] = [...(listeners[type] ?? []), listener];
    },
    { href: "https://site.test/zaehne/", origin: "https://site.test", reload: () => did.push("reload") },
    { getItem: (key: string) => stored.get(key) ?? null, setItem: (key: string, value: string) => void stored.set(key, value) },
    (url: string, init: { cache: string }) => {
      did.push(`fetch ${url} ${init.cache}`);
      return Promise.resolve();
    },
  );
  const fire = (type: string, target: unknown = {}) => {
    for (const listener of listeners[type] ?? []) listener({ target });
  };
  return { did, fire, stored, settle: () => new Promise((resolve) => setTimeout(resolve, 0)) };
}

test("a start script of the site's own that fails to load fetches the page past every cache and starts it again (21 December 2026)", async () => {
  const page = healerPage();
  page.fire("error", { tagName: "SCRIPT", src: "https://site.test/src/index.tsx" });
  await page.settle();
  expect(page.did).toEqual(["fetch https://site.test/zaehne/ reload", "reload"]);
  // The page that comes then fails again at once: it waits HEAL_GAP_MS, so a missing file never loops.
  const again = healerPage(page.stored);
  again.fire("error", { tagName: "LINK", rel: "modulepreload", href: "/static/index.ab12.js" });
  await again.settle();
  expect(again.did).toEqual([]);
  expect(HEAL_GAP_MS).toBeGreaterThanOrEqual(30_000);
});

test("the healer leaves alone what is no failed start: other hosts' scripts, pictures, icons, and everything after load", async () => {
  const page = healerPage();
  page.fire("error", { tagName: "SCRIPT", src: "https://cloud.umami.is/script.js" });
  page.fire("error", { tagName: "IMG", src: "https://site.test/static/cover.ab12.webp" });
  page.fire("error", { tagName: "LINK", rel: "icon", href: "/favicon.png" });
  page.fire("load");
  page.fire("error", { tagName: "SCRIPT", src: "https://site.test/static/zaehne.ab12.js" });
  await page.settle();
  expect(page.did).toEqual([]);
  // A stylesheet of the site's own counts like a script.
  const styled = healerPage();
  styled.fire("error", { tagName: "LINK", rel: "stylesheet", href: "/static/index.ab12.css" });
  await styled.settle();
  expect(styled.did).toContain("reload");
});

test("every built page starts with the healer, first in its head", () => {
  const build = readFileSync(join(import.meta.dir, "..", "tools", "build.ts"), "utf8");
  expect(build).toContain('replaceOnce(bundled, "<head>", `<head>${startHealer()}`)');
});
