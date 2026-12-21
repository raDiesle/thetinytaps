import { createHash } from "node:crypto";
import { copyFile, link, mkdir, readdir, readFile, rename, rm, rmdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  fullTitle,
  languagePrefix,
  MOVED_PATHS,
  OLD_ENGLISH_PREFIX,
  ROOT_LANGUAGE,
  NO_INDEX_PATHS,
  type PageSeo,
  type PageText,
  PREVIEW_IMAGE,
  SEO_LANGUAGES,
  type SeoLanguage,
  type SeoTranslation,
  SITE_NAME,
} from "../src/content/seo";
import { SEO_AR } from "../src/content/seo.ar";
import { SEO_DE } from "../src/content/seo.de";
import { SEO_EN } from "../src/content/seo.en";
import { SEO_ES } from "../src/content/seo.es";
import { SEO_HI } from "../src/content/seo.hi";
import { SEO_RU } from "../src/content/seo.ru";
import { SEO_ZH } from "../src/content/seo.zh";
import { shelfEntryOf } from "../src/content/games";
import { SEO_PAGES } from "./seoPages";
import { levelPaths } from "../src/content/levelPages";
import { appPlugin, type MediaFiles, PRODUCTION } from "./appPlugin";
import { checkMediaHost, MEDIA_ORIGIN, mediaHost, uploadMedia } from "./media";
import { localMp3 } from "./mediaStore";
import { inParallel } from "./parallel";
import {
  fileNamesLanguage,
  isBackgroundSong,
  isVoice,
  languageOf,
  needsEnglish,
  type OfflineManifest,
  type OfflinePart,
  textsPartLanguage,
} from "../src/lib/offlineParts";
import {
  BOOT_WAIT,
  chunkClosure,
  countedHosts,
  fontsAsFiles,
  namedByOwnBytes,
  pageModuleFor,
  pageModules,
  pageTextsParts,
  LATER_TEXTS_PARTS,
  laterTextsPartFor,
  PICTURE_IN_CODE,
  sceneModuleFor,
  sceneModules,
  startHealer,
  storyModulesFor,
  textsPreload,
} from "./pageStart";
import { type AltTexts, picturesOf, SHARE_FOLDER, SHARE_SIZE, shareFile, sharedPicture, shareNames } from "../src/content/sharePictures";
import ALT_AR from "../src/content/share/ar";
import ALT_DE from "../src/content/share/de";
import ALT_EN from "../src/content/share/en";
import ALT_ES from "../src/content/share/es";
import ALT_HI from "../src/content/share/hi";
import ALT_RU from "../src/content/share/ru";
import ALT_ZH from "../src/content/share/zh";
import { structuredDataTags } from "./structuredData";
import { CRAWLER, LANGUAGE_KEY } from "../src/lib/locale";

// `bun run build`: the site for players in out/, built by Bun from index.html (which starts src/index.tsx).
// After bundling it adds what GitHub Pages and an offline app need: public/, the manifest and icon links,
// an own index.html for every page search engines should find, 404.html, sitemap.xml, robots.txt and sw.js.

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "out");

// The site lives at the root of its domain; PUBLIC_BASE_PATH only to try it under a folder (/<repo>/).
const base = (process.env.PUBLIC_BASE_PATH || "/").replace(/\/$/, "");

// Where the site is online, for links that search engines keep (canonical, sitemap).
// GitHub Pages serves it on its own domain (repo settings → Pages, DNS in tools/littlestepstogrow.com.zone).
const siteUrl = `${process.env.SITE_ORIGIN || "https://www.littlestepstogrow.com"}${base}`;

// The recordings, songs and sounds on the media host (Cloudflare R2, tools/media.ts) where the deploy passes the R2
// settings, or with `--dry`, which builds the same site and uploads nothing; otherwise they stay in out/ – but those
// that are only there (tools/mediaList.ts), which every build names by their address.
const media = mediaHost(process.env, process.argv);
const mediaFiles: MediaFiles = { origin: media?.origin ?? MEDIA_ORIGIN, all: !!media, files: new Map(), listed: new Map() };
/**
 * The keys of every MP3 this build has on the media host, sorted: the plugin fills the maps in the order Bun happens to
 * load the modules, and the worker's version and the offline manifest's name are hashed over this list – unsorted, both
 * changed with every build, so each deploy, even one that changed nothing, installed a new worker for every visitor and
 * had installed apps fetch the 6.6 MB manifest again (code review, December 2026; buildTools.test.ts).
 */
const onMediaHost = () => [...mediaFiles.files.keys(), ...mediaFiles.listed.keys()].sort();
/** The media host's origin where this build has anything there (known once it is bundled), else null. */
const mediaOrigin = () => (mediaFiles.all || mediaFiles.listed.size ? mediaFiles.origin : null);
/** Where `--dry` puts the files it would upload (as links to src/), to serve them as the media host when looking at such a build. */
const MEDIA_OUT = join(ROOT, "media-out");

// READABLE=1 (`bun run perf --profile`): the same build with its names and lines kept, so a profile shows where time goes.
const minify = process.env.READABLE === "1" ? { syntax: true, whitespace: false, identifiers: false } : true;

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The address of a page or file inside the site, with the base path. */
const href = (path: string) => `${base}${path}`;

/** Replaces exactly one match, so a changed index.html (or src/sw.js, `where`) fails the build instead of silently losing a tag. */
function replaceOnce(html: string, search: RegExp | string, replacement: string, where = "index.html") {
  if (!(typeof search === "string" ? html.includes(search) : search.test(html))) throw new Error(`build: ${search} not found in ${where}`);
  return html.replace(search, () => replacement);
}

/** Every file written into out/ after the bundled site (`writeSite`), as paths relative to it with "/". */
const written = new Set<string>();

/**
 * Writes a file into out/ (its folders too) and notes it for the closing count; a file already there with the same
 * content stays as it is, as in `writeSite`.
 */
async function put(file: string, data: string | Uint8Array) {
  written.add(file);
  const path = join(OUT, file);
  const there = Bun.file(path);
  const bytes = typeof data === "string" ? Buffer.from(data) : data;
  if ((await there.exists()) && there.size === bytes.length && Buffer.from(await there.bytes()).equals(bytes)) return;
  await mkdir(join(path, ".."), { recursive: true });
  await writeFile(path, bytes);
}

/** `put` for many files, a few at a time: the pages are thousands, and one after the other they took half a build. */
const putAll = (files: [string, string | Uint8Array][]) => inParallel(files, 32, ([file, data]) => put(file, data));

/** All files below a folder, as paths relative to it with "/". */
async function filesIn(dir: string) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) =>
      join(entry.parentPath, entry.name)
        .slice(dir.length + 1)
        .split("\\")
        .join("/"),
    )
    .sort();
}

/** The bundled site before its pages: each file's path relative to out/ with "/", and its content. */
type Site = Map<string, Blob | string>;

/**
 * Writes the bundled site into out/, leaving the files already there with the same content (R-P10: rewriting all
 * 28,000 files, mostly recordings, took most of a build's 25 s). A file named by its own bytes is compared by its size
 * only, every other file byte by byte (the code is small, and a chunk's name may not tell every change of its imports).
 * A file is written under another name and then renamed, so a build cut off halfway never leaves a half-written file
 * that a later build would take for done.
 */
async function writeSite(site: Site) {
  let wrote = 0;
  const one = async ([file, content]: [string, Blob | string]) => {
    const path = join(OUT, file);
    const there = Bun.file(path);
    const size = typeof content === "string" ? Buffer.byteLength(content) : content.size;
    if ((await there.exists()) && there.size === size) {
      if (namedByOwnBytes(file)) return;
      const bytes = typeof content === "string" ? Buffer.from(content) : new Uint8Array(await content.arrayBuffer());
      if (Buffer.from(await there.bytes()).equals(bytes)) return;
    }
    await mkdir(join(path, ".."), { recursive: true });
    const part = `${path}.part-${process.pid}`;
    await Bun.write(part, content);
    await rename(part, path);
    wrote++;
  };
  await inParallel([...site], 32, one);
  return wrote;
}

/** Deletes from out/ every file this build did not make (and folders left empty), so out/ holds exactly this build. */
async function removeOthers(keep: ReadonlySet<string>) {
  const entries = await readdir(OUT, { recursive: true, withFileTypes: true });
  const path = (entry: (typeof entries)[number]) => join(entry.parentPath, entry.name);
  const stale = entries.filter(
    (entry) =>
      !entry.isDirectory() &&
      !keep.has(
        path(entry)
          .slice(OUT.length + 1)
          .split("\\")
          .join("/"),
      ),
  );
  await Promise.all(stale.map((entry) => rm(path(entry))));
  // The deepest folders first, so a folder emptied by its subfolders goes too; one with files stays (rmdir fails).
  const folders = entries
    .filter((entry) => entry.isDirectory())
    .map(path)
    .sort((a, b) => b.length - a.length);
  for (const folder of folders) await rmdir(folder).catch(() => {});
  return stale.length;
}

/** The bundled site, read once (`walkOut`): its files, each chunk by its name, and their code. */
interface Built {
  /** Every file, relative to out/ with "/", sorted. */
  files: string[];
  /** A chunk's file by its name (`TeethPage` → `static/TeethPage.<hash>.js`), or undefined; never two. */
  chunkOf(name: string): string | undefined;
  /** A file's text, read once. */
  read(file: string): Promise<string>;
  /** `chunkClosure` of a chunk over `read`, worked out once for each chunk and kind (every caller passes the same `stop`). */
  closure(first: string, later?: { stop: ReadonlySet<string> }): Promise<string[]>;
}

/**
 * The bundled site's files, taken once after bundling and before the pages are written (R-D9: out/ was walked four
 * times, 27k files each). From the build itself, never from out/, which may still hold an earlier build's files.
 */
function walkOut(site: Site): Built {
  const files = [...site.keys()].sort();
  const chunks = new Map<string, string[]>();
  for (const file of files) {
    const name = /^static\/(.+)\.[a-z0-9]+\.js$/.exec(file)?.[1];
    if (name) chunks.set(name, [...(chunks.get(name) ?? []), file]);
  }
  const texts = new Map<string, Promise<string>>();
  const read = (file: string) => {
    const text = texts.get(file) ?? readFile(join(OUT, file), "utf8");
    texts.set(file, text);
    return text;
  };
  const closures = new Map<string, Promise<string[]>>();
  return {
    files,
    chunkOf: (name) => {
      const found = chunks.get(name) ?? [];
      if (found.length > 1) throw new Error(`build: ${found.length} chunks for ${name}`);
      return found[0];
    },
    read,
    closure: (first, later) => {
      const key = `${later ? "later" : "now"} ${first}`;
      if (!closures.has(key)) closures.set(key, chunkClosure(first, read, `${base}/static/`, later ? { later: true, stop: later.stop } : {}));
      return closures.get(key) as Promise<string[]>;
    },
  };
}

/**
 * Every stylesheet the code imports, minified (path → CSS). Done in one go beforehand: the plugin moves them into
 * their chunks, and a Bun.build inside a plugin never finishes.
 */
async function minifiedStyles() {
  const paths = (await filesIn(join(ROOT, "src"))).filter((file) => file.endsWith(".css") && file !== "globals.css").map((file) => join(ROOT, "src", file));
  const result = await Bun.build({ entrypoints: paths, root: join(ROOT, "src"), minify: true, throw: false });
  if (!result.success) {
    for (const log of result.logs) console.error(log);
    process.exit(1);
  }
  return new Map(await Promise.all(result.outputs.map(async (output) => [join(ROOT, "src", output.path), await output.text()] as const)));
}

/**
 * Bundles the app in memory (`writeSite` puts it into out/): index.html with its script, every lazy page a chunk of
 * its own, files named by their content.
 */
async function bundle() {
  const result = await Bun.build({
    entrypoints: [join(ROOT, "index.html")],
    splitting: true,
    minify,
    ...PRODUCTION,
    sourcemap: "none",
    publicPath: `${base}/`,
    naming: { entry: "[dir]/[name].[ext]", chunk: "static/[name].[hash].[ext]", asset: "static/[name].[hash].[ext]" },
    // Bun embeds the font (src/styles/font.css) into the stylesheet; fontsOutOfStyles takes it out again afterwards.
    plugins: [appPlugin({ DEV: false, PROD: true, BASE_URL: base || "/" }, await minifiedStyles(), mediaFiles)],
    throw: false,
  });
  if (!result.success) {
    for (const log of result.logs) console.error(log);
    process.exit(1);
  }
  return result;
}

// The manifest and the icons are files of public/, which Bun can't follow from index.html, so their
// links are added after bundling, with the base path, so they also work under /<repo-name>/.
const APP_LINKS = [
  `<link rel="manifest" href="${href("/manifest.webmanifest")}" />`,
  `<link rel="icon" href="${href("/icons/icon.svg")}" type="image/svg+xml" />`,
  // A PNG beside it: Google's results and older browsers take no SVG icon, and Google wants at least 48 × 48.
  `<link rel="icon" type="image/png" sizes="48x48" href="${href("/icons/favicon-48.png")}" />`,
  `<link rel="apple-touch-icon" href="${href("/icons/apple-touch-icon.png")}" />`,
];

// Visits are counted by Cloudflare Web Analytics: no cookies, nothing kept on the device, so no consent
// banner a child would have to get past. Its site token is the repository variable CF_BEACON_TOKEN (set in
// GitHub, passed in by deploy.yml); without it, as in every local build, nothing is counted.
const beaconToken = process.env.CF_BEACON_TOKEN?.trim();
if (beaconToken && !/^[0-9a-f]{32}$/i.test(beaconToken)) throw new Error("build: CF_BEACON_TOKEN is not a Cloudflare Web Analytics site token");
// How long each game is played is sent to Umami Cloud (src/lib/analytics.ts), which sets no cookies either. Its
// website id is no secret (it stands in every page), so it lives here; the script counts only on the site's own
// hosts (with and without www, `countedHosts`), so a build looked at locally sends nothing, and it leaves out the address's query (?level=…).
const UMAMI_WEBSITE_ID = "5915235d-f8fa-4fe2-b12e-bc41fc38b348";
const ANALYTICS = [
  ...(beaconToken
    ? [`<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${beaconToken}", "spa": true}'></script>`]
    : []),
  `<script defer src="https://cloud.umami.is/script.js" data-website-id="${UMAMI_WEBSITE_ID}" data-domains="${countedHosts(siteUrl)}" data-exclude-search="true"></script>`,
];

/** One built page: a page of seo.ts in one language. */
interface BuiltPage {
  language: SeoLanguage;
  /** The page's German entry; its address without the language's prefix. */
  page: PageSeo;
  /** Its texts in `language`. */
  text: PageText;
}

/** Each language's texts (seo.<id>.ts). */
const TRANSLATIONS: Record<SeoLanguage, SeoTranslation> = { de: SEO_DE, en: SEO_EN, zh: SEO_ZH, hi: SEO_HI, es: SEO_ES, ar: SEO_AR, ru: SEO_RU };

const textIn = (page: PageSeo, language: SeoLanguage): PageText => {
  const text = TRANSLATIONS[language].pages[page.path];
  if (!text) throw new Error(`build: ${page.path} has no texts in seo.${language}.ts`);
  return text;
};

/** The full address of a page in a language. */
const urlOf = (path: string, language: SeoLanguage) => `${siteUrl}${languagePrefix(language)}${path}`;

/** What a page shows before the app has started, and all a crawler without JavaScript sees: its text and links to the other pages. */
function staticBody({ language, page, text }: BuiltPage) {
  const isScene = (p: PageSeo) => p.path.startsWith("/bilder/") && p.path !== "/bilder/";
  const links = SEO_PAGES.filter((p) => p.path !== page.path && (!isScene(p) || page.path.startsWith("/bilder/")));
  const promise = TRANSLATIONS[language].promise;
  // The same page in the other languages, named in their own language.
  const others = SEO_LANGUAGES.filter((other) => other !== language).map(
    (other) => `<a href="${href(`${languagePrefix(other)}${page.path}`)}" hreflang="${other}">${LANGUAGE_NAMES[other]}</a>`,
  );
  // First the title on a sheet of paper with the paw track coming and going, filling the screen while the app's code
  // loads (tools/pageStart.ts); the text and links below it, for search engines.
  return [
    '<main class="seo-page">',
    `<div class="boot"><h1>${escapeHtml(text.title)}</h1>${BOOT_WAIT}</div>`,
    '<div class="seo-page-text">',
    `<p>${escapeHtml(text.text)}</p>`,
    // The page's pictures for who reads it without JavaScript; in <noscript>, so no visitor loads them for nothing
    // before the app starts, which shows them itself below the words (SeoPictures).
    "<noscript>",
    ...picturesOf(page.path).map(
      (name) =>
        `<img src="${href(`/${shareFile(name)}`)}" alt="${escapeHtml(ALTS[language][name])}" width="${SHARE_SIZE.width}" height="${SHARE_SIZE.height}" loading="lazy">`,
    ),
    "</noscript>",
    `<p>${escapeHtml(promise)}</p>`,
    "<nav><ul>",
    ...links.map((p) => `<li><a href="${href(`${languagePrefix(language)}${p.path}`)}">${escapeHtml(textIn(p, language).title)}</a></li>`),
    "</ul></nav>",
    `<p>${others.join(" · ")}</p>`,
    "</div>",
    "</main>",
  ].join("");
}

/** What each share picture shows, by language and name. */
const ALTS: Record<SeoLanguage, AltTexts> = { de: ALT_DE, en: ALT_EN, zh: ALT_ZH, hi: ALT_HI, es: ALT_ES, ar: ALT_AR, ru: ALT_RU };

/** Each language by its own name, for the link to the same page in it. */
const LANGUAGE_NAMES: Record<SeoLanguage, string> = { de: "Deutsch", en: "English", zh: "中文", hi: "हिन्दी", es: "Español", ar: "العربية", ru: "Русский" };

const LINK_TAGS = "<!-- link -->";

/**
 * The address and picture a shared link to `path` shows (WhatsApp, Messenger): the page's own picture, a level's its
 * own (sharePictures.ts), the home page's the site's (PREVIEW_IMAGE), with what it shows in the page's language. A
 * level names its own address here though its canonical link is its game's: a messenger follows `og:url` and would show
 * the game's picture.
 */
function linkTags(path: string, language: SeoLanguage) {
  const name = sharedPicture(path);
  const picture = name ? { path: `/${shareFile(name)}`, ...SHARE_SIZE, alt: ALTS[language][name] } : { ...PREVIEW_IMAGE, alt: TRANSLATIONS[language].imageAlt };
  if (!picture.alt) throw new Error(`build: src/content/share/${language}.ts doesn't say what the picture „${name}“ shows`);
  return [
    meta("og:url", urlOf(path, language)),
    meta("og:image", `${siteUrl}${picture.path}`),
    meta("og:image:type", "image/jpeg"),
    meta("og:image:width", String(picture.width)),
    meta("og:image:height", String(picture.height)),
    meta("og:image:alt", picture.alt),
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join("\n    ");
}

const meta = (property: string, content: string) => `<meta property="${property}" content="${escapeHtml(content)}" />`;

/**
 * Tags for search engines and link previews (WhatsApp, Messenger) in the page's head. `LINK_TAGS` stands where the
 * shared link's own address and picture go: they are the level's on a level's page, which is else its game's
 * (`linkTags`).
 */
function headTags({ language, page, text }: BuiltPage) {
  const url = urlOf(page.path, language);
  const locale = (id: SeoLanguage) => TRANSLATIONS[id].locale;
  const tags = [
    `<link rel="canonical" href="${url}" />`,
    // The same page in every language, itself included, and English for everyone else (x-default).
    ...SEO_LANGUAGES.map((id) => `<link rel="alternate" hreflang="${id}" href="${urlOf(page.path, id)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${urlOf(page.path, "en")}" />`,
    meta("og:type", "website"),
    meta("og:site_name", SITE_NAME),
    meta("og:locale", locale(language)),
    ...SEO_LANGUAGES.filter((id) => id !== language).map((id) => meta("og:locale:alternate", locale(id))),
    meta("og:title", text.title),
    meta("og:description", text.description),
    LINK_TAGS,
  ];
  // What the site is on its home pages, and on every other page the way to it from the home page (structuredData.ts).
  const titleOf = (path: string) => {
    const other = SEO_PAGES.find((p) => p.path === path);
    if (!other) throw new Error(`build: ${page.path} names ${path} on its way from the home page, which is no page`);
    return textIn(other, language).title;
  };
  tags.push(...structuredDataTags({ path: page.path, language, text, titleOf, urlOf: (path) => urlOf(path, language) }));
  return tags.join("\n    ");
}

/**
 * The pages' own pictures for shared links and beside their words (src/content/share/, sharePictures.ts) into
 * out/share/. Only the names the pages use, so a forgotten file is no part of the site, and written after the bundle was
 * walked (`walkOut`), so neither the service worker's list nor an offline copy ever holds one (V-10).
 */
async function writeSharePictures() {
  await inParallel(shareNames(SEO_PAGES.map((page) => page.path)), 32, async (name) =>
    put(shareFile(name), new Uint8Array(await readFile(join(ROOT, "src/content/share", `${name}.jpg`)))),
  );
}

// Search engines: GitHub Pages answers every address but the start page with 404.html and status 404,
// which Google does not index. So every page of src/content/seo.ts gets an index.html of its own (status
// 200) with its title, description, canonical link, preview tags and its text in #root, which the app
// replaces when it starts – once in English at its plain address (ROOT_LANGUAGE) and once in every other language of
// SEO_LANGUAGES under its prefix (/de/zaehne/), linked to each other with hreflang. The English pages' old addresses
// under /en/ (OLD_ENGLISH_PREFIX, until December 2026) send on to the plain ones. Then sitemap.xml and
// robots.txt, which names the sitemap (robots.txt only counts at the root of a domain, so under a folder the
// sitemap has to be given to the Search Console by hand).
// The pages for grown-ups only (NO_INDEX_PATHS) get a page too, with a noindex tag: Google has to be let in to
// read that tag, so robots.txt must not block them – a blocked page that is linked (the Impressum is, from the
// home page) can still turn up in results, as a bare address. The sitemap has no <lastmod>: the build date on
// every page would be wrong, and Google ignores lastmod on a site where it is often wrong.
// A level of a game with cards has an address of its own (/abenteuer/schatzinsel/, src/content/levelPages.ts), which
// is shared and bookmarked: it gets the game's page as it is, canonical link and hreflang naming the game's address,
// so it opens with status 200 and Google counts it as the game's page. It stays out of the sitemap, which lists only
// the addresses to be found.
// 404.html stays the plain (English) start page, so any other deep link still boots the app.
async function writePages(template: string, out: Built) {
  const { preloadsOf, textsOf } = await pagePreloads(template, out);
  const pages: [string, string][] = [["404.html", textsOf(template, ROOT_LANGUAGE)]];
  const built = SEO_LANGUAGES.flatMap((language) => SEO_PAGES.map((page): BuiltPage => ({ language, page, text: textIn(page, language) })));
  for (const one of built) {
    let html = replaceOnce(textsOf(template, one.language, one.page.path), '<html lang="en">', `<html lang="${one.language}">`);
    html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(fullTitle(one.text, one.page.path))}</title>`);
    html = replaceOnce(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(one.text.description)}" />`);
    html = replaceOnce(html, "</head>", `  ${[headTags(one), ...(await preloadsOf(one))].join("\n    ")}\n  </head>`);
    html = replaceOnce(html, '<div id="root"></div>', `<div id="root">${staticBody(one)}</div>`);
    // A level's page is its game's, but a link to it shows the level's own picture.
    for (const path of [one.page.path, ...levelPaths(one.page.path)]) {
      pages.push([`${languagePrefix(one.language)}${path}index.html`.slice(1), replaceOnce(html, LINK_TAGS, linkTags(path, one.language))]);
    }
  }
  for (const language of SEO_LANGUAGES) {
    for (const path of NO_INDEX_PATHS) {
      const html = replaceOnce(textsOf(template, language), '<html lang="en">', `<html lang="${language}">`);
      pages.push([`${languagePrefix(language)}${path}index.html`.slice(1), replaceOnce(html, "</head>", '<meta name="robots" content="noindex" /></head>')]);
    }
  }
  // A moved page sends on to its new address in the same language: GitHub Pages can't answer 301, and Google takes a
  // meta refresh at once with a canonical link as one (MOVED_PATHS).
  for (const language of SEO_LANGUAGES) {
    for (const [from, to] of Object.entries(MOVED_PATHS))
      pages.push([`${languagePrefix(language)}${from}index.html`.slice(1), sendOn(language, urlOf(to, language))]);
  }
  // Every address the English pages had under /en/ sends on to the same page at its plain address, so the links in
  // search results, bookmarks and the published videos (littlestepstogrow.com/en/zaehne) keep working.
  const english = [...SEO_PAGES.flatMap((page) => [page.path, ...levelPaths(page.path)]), ...NO_INDEX_PATHS];
  for (const path of english) pages.push([`${OLD_ENGLISH_PREFIX}${path}index.html`.slice(1), sendOn("en", urlOf(path, "en"))]);
  for (const [from, to] of Object.entries(MOVED_PATHS)) pages.push([`${OLD_ENGLISH_PREFIX}${from}index.html`.slice(1), sendOn("en", urlOf(to, "en"))]);
  const urls = built.map(({ language, page }) => `  <url><loc>${urlOf(page.path, language)}</loc></url>`);
  pages.push([
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
  ]);
  pages.push(["robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`]);
  // A page written twice (two entries at one address) would be written by whichever came last: never on purpose.
  const twice = pages.map(([file]) => file).filter((file, i, all) => all.indexOf(file) !== i);
  if (twice.length) throw new Error(`build: ${twice.length} pages written twice: ${twice.slice(0, 3).join(", ")}`);
  await putAll(pages);
}

/** A page that sends on to `target` at once: GitHub Pages can't answer 301, and Google takes this as one. */
const sendOn = (language: SeoLanguage, target: string) =>
  `<!doctype html>\n<html lang="${language}">\n<head>\n<meta charset="utf-8" />\n<title>${SITE_NAME}</title>\n<link rel="canonical" href="${target}" />\n<meta http-equiv="refresh" content="0; url=${target}" />\n</head>\n<body><a href="${target}">${target}</a></body>\n</html>\n`;

/**
 * The chunks a page needs beyond the start's, as `<link rel="modulepreload">` tags (`preloadsOf`): its own page's code,
 * on a picture of Lebendige Bilder that picture's chunk, and on a story of the Everyday Stories that story's and its parents' pages' and, in `textsOf`, its translations (App.tsx, ScenePage and EverydayGame load them lazily, so without these
 * tags they were fetched only after the start's code had run, one round trip after another). And `textsOf`, which puts the script into a page's head that fetches the texts of the language the visitor
 * will play in (textsPreload) – the browser's, not the address's: a German page played in English needs the English
 * texts, an English page played in German none. They come down together with the start's code, while the page's title
 * waits on paper (`.boot`). On the page of a game whose texts are a part of their own (`withTexts` in App.tsx), the
 * same script fetches that part in the same language beside them (R-P4).
 */
async function pagePreloads(template: string, built: Built) {
  const app = await readFile(join(ROOT, "src/App.tsx"), "utf8");
  const modules = pageModules(app);
  const textsParts = pageTextsParts(app);
  const scenes = sceneModules(await readFile(join(ROOT, "src/games/scenes/catalog.ts"), "utf8"));
  const stories = sceneModules(await readFile(join(ROOT, "src/games/everyday/catalog.ts"), "utf8"));
  const linked = new Set([...template.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1]));
  const chunkOf = (name: string) => {
    const found = built.chunkOf(name);
    if (!found) throw new Error(`build: no chunk for ${name}`);
    return found;
  };
  const unlinked = async (first: string) => (await built.closure(first)).map((file) => href(`/${file}`)).filter((url) => !linked.has(url));
  const own: Record<string, string[]> = {};
  for (const language of SEO_LANGUAGES) own[language] = await unlinked(chunkOf(`texts-${language}`));
  /** Each language's texts with the chunks of `part` in it (German has none). */
  const withPart = async (part: string) => {
    const all: Record<string, string[]> = {};
    for (const language of SEO_LANGUAGES) {
      const chunk = built.chunkOf(`texts-${language}-${part}`);
      all[language] = [...new Set([...own[language], ...(chunk ? await unlinked(chunk) : [])])];
    }
    return all;
  };
  const byPart = new Map<string, Record<string, string[]>>();
  for (const part of new Set([...textsParts.values(), ...LATER_TEXTS_PARTS.values()])) byPart.set(part, await withPart(part));
  const stylesheet = '<link rel="stylesheet"';
  return {
    preloadsOf: async ({ page }: BuiltPage) => {
      const module = pageModuleFor(page.path, modules);
      if (module === undefined) throw new Error(`build: no page of App.tsx opens ${page.path}`);
      // A picture of Lebendige Bilder needs its own chunk too, which ScenePage would ask for only once it runs.
      const scene = sceneModuleFor(page.path, scenes);
      if (module === "ScenePage" && !scene) throw new Error(`build: no picture of src/games/scenes/catalog.ts is at ${page.path}`);
      // A story of the Everyday Stories likewise, with the parents' pages it ends with.
      const story = (await Promise.all(storyModulesFor(page.path, stories).map((name) => unlinked(chunkOf(name))))).flat();
      const urls = new Set([...(module ? await unlinked(chunkOf(module)) : []), ...(scene ? await unlinked(chunkOf(scene)) : []), ...story]);
      return [...urls].map((url) => `<link rel="modulepreload" crossorigin href="${url}">`);
    },
    textsOf: (html: string, address: SeoLanguage, path?: string) => {
      const module = path === undefined ? undefined : pageModuleFor(path, modules);
      // A story of the Everyday Stories fetches its game's translations, which its menu's page leaves to the story.
      const part = (module ? textsParts.get(module) : undefined) ?? (path === undefined ? undefined : laterTextsPartFor(path, stories));
      const texts = (part && byPart.get(part)) || own;
      return replaceOnce(html, stylesheet, `${textsPreload(texts, address, { key: LANGUAGE_KEY, crawler: CRAWLER })}${stylesheet}`);
    },
  };
}

// Offline support (PWA): writes out/sw.js from src/sw.js, so the service worker can keep the built files in the
// browser. It names only the few files not named by their content (UNHASHED); the content hashes of the others go into
// static/built.<hash>.txt, which the worker fetches only at install (R-P9: listed in sw.js they made it 246 KB). The
// version is a hash over the worker and all files – the names of all, and the content of each whose name doesn't carry
// a hash of its own bytes (`namedByOwnBytes`) – so every change installs a new one. 404.html is left out: the worker answers deep links with
// index.html itself, and so is the picture for link previews (PREVIEW_IMAGE), which only other sites fetch. So are songs (files named musik-*.mp3): music can be switched off for all games,
// and then they must not be downloaded; the worker keeps a song once a page has fetched it. The same
// for Tapsi's voice in languages besides German (en-<hash>.mp3 and so on, src/lib/voiceName.ts)
// and the texts of each language (texts-ru.<hash>.js, src/content/texts): only the chosen one is needed, and
// the worker keeps the one a page asks for (TEXTS, by language).
async function writeServiceWorker(built: Built) {
  const offline = await writeOfflineManifest(built);
  // The files on the media host count as the build's too: their names go into BUILT and the version like any other.
  const all = [...built.files, ...onMediaHost()];
  const texts = Object.fromEntries(
    all.flatMap(
      (file) =>
        /^static\/texts-([a-z]{2})\.[^/]*\.js$/
          .exec(file)
          ?.slice(1, 2)
          .map((id) => [id, `./${file}`]) ?? [],
    ),
  );
  // Offline every address opens index.html (src/sw.js), so the other pages, written for search engines, stay out.
  const files = all.filter(
    (file) =>
      (file === "index.html" || !/\.(html|xml|txt)$/.test(file)) &&
      file !== "sw.js" &&
      `/${file}` !== PREVIEW_IMAGE.path &&
      !/\.(map|LICENSE\.txt)$/.test(file) &&
      !/(^|\/)(musik-[^/]*|[a-z]{2}-[0-9a-f]{8}[^/]*)\.mp3$/.test(file) &&
      !Object.values(texts).includes(`./${file}`),
  );
  const unhashed = files.filter((file) => !file.startsWith("static/"));
  const hashes = files
    .filter((file) => file.startsWith("static/"))
    .map((file) => {
      const hash = /^static\/[^/]+\.([a-z0-9]+)\.[a-z0-9]+$/.exec(file)?.[1];
      if (!hash) throw new Error(`build: static/ holds ${file}, which is not named by its content: the service worker would keep it for good`);
      return hash;
    });
  // Only a handful: everything else must be named by its content, or the worker's start grows again.
  if (unhashed.length > 30) throw new Error(`build: ${unhashed.length} files outside static/, each named in sw.js: ${unhashed.slice(0, 5).join(", ")} …`);
  const list = [...new Set(hashes)].sort().join("\n");
  const builtList = `./static/built.${createHash("sha256").update(list).digest("hex").slice(0, 8)}.txt`;
  await put(builtList.slice(2), list);
  const shell = await shellFiles();
  const template = await readFile(join(ROOT, "src/sw.js"), "utf8");
  const hash = createHash("sha256")
    .update(template)
    .update(mediaOrigin() ?? "");
  // Every file's name, and the content of each whose name doesn't stand for it (R-P10: reading the recordings and
  // pictures too took 2.8 s). The build's time in index.html is left out, so a build that changed nothing installs no new worker.
  for (const file of files) {
    hash.update(file);
    if (namedByOwnBytes(file)) continue;
    const bytes = await readFile(join(OUT, file));
    hash.update(file.endsWith(".html") ? bytes.toString("utf8").replace(/<meta name="build-time" content="[^"]*" \/>/, "") : bytes);
  }
  const fills: [string, string][] = [
    ['"__VERSION__"', JSON.stringify(hash.digest("hex").slice(0, 12))],
    ["__UNHASHED__", JSON.stringify(unhashed.map((file) => `./${file}`))],
    ["__BUILT__", JSON.stringify(builtList)],
    ["__SHELL__", JSON.stringify(shell.map((file) => `./${file}`))],
    ["__TEXTS__", JSON.stringify(texts)],
    ["__OFFLINE__", JSON.stringify(offline)],
    ["__MEDIA__", JSON.stringify(mediaOrigin())],
  ];
  await put(
    "sw.js",
    fills.reduce((code, [placeholder, value]) => replaceOnce(code, placeholder, value, "src/sw.js"), template),
  );
}

/**
 * The offline copy by book and language (src/lib/offlineParts.ts), as static/offline.<hash>.json; returns its address.
 * A file belongs to the books whose pages' code names it: each lazy page of App.tsx with every chunk it imports (and
 * loads later itself, but no other page), less what the start already needs, which every book shares. The other
 * languages' voices and songs are told apart by their names; an English recording stands in for the languages whose
 * recordings in the same game's code fall short (`needsEnglish`). A voice's file names split by language
 * (`files-<language>.<hash>.js`, `fileNamesLanguage`) go with their language, the English ones with every language but German;
 * a game's part of the texts (`texts-<language>-<part>.<hash>.js`, `textsPartLanguage`) with its language and its page's book.
 */
async function writeOfflineManifest({ files: ownFiles, read, chunkOf, closure }: Built) {
  const literal = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  const escaped = literal(`${base}/static/`);
  // A file on the media host is named in the code by its full address there, and kept offline by it.
  const fromMedia = `(?:${literal(`${mediaFiles.origin}/static/`)}|${escaped})`;
  const files = [...ownFiles, ...onMediaHost()];
  const app = await readFile(join(ROOT, "src/App.tsx"), "utf8");
  const modules = pageModules(app);
  const textsParts = pageTextsParts(app);
  const pageChunks = new Set([...new Set(modules.values())].map(chunkOf).filter((chunk): chunk is string => !!chunk));
  /** The files a chunk's code names (pictures, sounds), besides itself. */
  const named = async (chunk: string) => [
    chunk,
    ...[...(await read(chunk)).matchAll(new RegExp(`${fromMedia}([\\w.-]+\\.(?:mp3|webp|png|jpe?g|svg|woff2?))(?![\\w.-])`, "g"))].map((m) => `static/${m[1]}`),
  ];

  // index.html as writePages left it (the home page's), read anew: `read` keeps what it read once.
  const html = await readFile(join(OUT, "index.html"), "utf8");
  const start = new Set<string>();
  for (const [, name] of html.matchAll(new RegExp(`${escaped}([\\w.-]+\\.js)`, "g"))) for (const chunk of await closure(`static/${name}`)) start.add(chunk);
  const shared = new Set<string>();
  for (const chunk of start) for (const file of await named(chunk)) shared.add(file);

  /** The chunks of `part` in `language` (none where the language has no such part). */
  const textsChunks = async (language: string, part: string) => {
    const first = chunkOf(`texts-${language}-${part}`);
    return first ? await closure(first) : [];
  };
  const books = new Map<string, Set<string>>();
  const english = new Map<string, Set<string>>();
  for (const [path, module] of modules) {
    const book = shelfEntryOf(path)?.id;
    const chunk = chunkOf(module);
    if (!book || !chunk) continue;
    const used: string[] = [];
    // A chunk with the chunks it imports, statically or later, but never another page. The parts of the texts are
    // reached through the start's code here (src/content/texts loads them all), so they are left to the lines below.
    for (const each of await closure(chunk, { stop: pageChunks })) if (!start.has(each) && !textsPartLanguage(each)) used.push(...(await named(each)));
    // Its part of the texts in every language (`withTexts`): the start's code loads it, but only for this page.
    const part = textsParts.get(module) ?? LATER_TEXTS_PARTS.get(module);
    if (part) for (const language of SEO_LANGUAGES) for (const each of await textsChunks(language, part)) if (!start.has(each)) used.push(each);
    const lacking = needsEnglish(used)(SEO_LANGUAGES);
    for (const file of used) {
      if (shared.has(file)) continue;
      books.set(file, (books.get(file) ?? new Set()).add(book));
      if (languageOf(file) === "en" && lacking.length) english.set(file, new Set([...(english.get(file) ?? []), ...lacking]));
    }
  }

  const parts: OfflinePart[] = [];
  for (const file of files) {
    // Pages for search engines, the worker, the texts by language (the worker keeps those by TEXTS) stay out.
    if ((/\.(html|xml|txt|map)$/.test(file) && file !== "index.html") || file === "sw.js" || /^static\/texts-[a-z]{2}\./.test(file)) continue;
    if (`/${file}` === PREVIEW_IMAGE.path) continue;
    const onDisk = mediaFiles.files.get(file);
    const mediaBytes = onDisk ? Bun.file(onDisk).size : mediaFiles.listed.get(file)?.bytes;
    const part: OfflinePart = mediaBytes
      ? { path: `${mediaFiles.origin}/${file}`, bytes: mediaBytes }
      : { path: `./${file}`, bytes: (await Bun.file(join(OUT, file)).size) as number };
    const inBooks = books.get(file);
    if (inBooks) part.books = [...inBooks].sort();
    const language = languageOf(file) ?? fileNamesLanguage(file) ?? textsPartLanguage(file);
    if (language) part.language = language;
    // English file names come with every language but German: the voice looks its stand-ins up there (src/lib/voice.ts).
    if (fileNamesLanguage(file) === "en") english.set(file, new Set(SEO_LANGUAGES.filter((l) => l !== "de" && l !== "en")));
    if (isBackgroundSong(file)) part.music = true;
    if (isVoice(file)) part.voice = true;
    const standsIn = english.get(file);
    if (standsIn) part.standsIn = [...standsIn].sort();
    parts.push(part);
  }
  const manifest: OfflineManifest = { parts };
  const json = JSON.stringify(manifest);
  const name = `static/offline.${createHash("sha256").update(json).digest("hex").slice(0, 8)}.json`;
  await put(name, json);
  return `./${name}`;
}

/**
 * The most the service worker's install may download (`shellFiles`), in files and in MB. The bytes are what a first
 * visit pays; the files grow with every book on the shelf (its spine picture) and with Bun's small shared chunks, so
 * 70 files stopped every deploy from 8 to 9 December 2026 at 76 files and 1.51 MB – less than the 67 files' 1.56 MB
 * before. Raised to 90 then; the bytes stay the limit that matters.
 */
const MAX_SHELL = { files: 90, megabytes: 1.6 };

/**
 * What the service worker keeps at install, so the app starts offline on its home page even right after an update:
 * index.html, the scripts and styles it links (Bun lists every chunk the start needs as a modulepreload) and the
 * pictures those name (the shelf's covers, the logo) – not the sounds they name, which only a game plays, and not the
 * menus' and trophies' previews (`vorschau/` folders, which the start's code names through trophyPictures.ts): 82 of
 * them made 1 MB that every first visit downloaded for a trophy room or a book it may never open (R-P3). A preview is
 * kept once a page shows it, like every other file – and so are the share pictures index.html names beside its words
 * for search engines (three made 0.24 MB). Fails above `MAX_SHELL`, so the start can't silently grow again.
 */
async function shellFiles() {
  const html = await readFile(join(OUT, "index.html"), "utf8");
  const linked = [...html.matchAll(/(?:href|src)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((ref) => ref.startsWith(`${base}/`) && !ref.endsWith("/"))
    .map((ref) => ref.slice(base.length + 1))
    // The pictures beside the words for search engines load only where someone scrolls to them (SeoPictures).
    .filter((file) => !file.startsWith(`${SHARE_FOLDER}/`));
  // The previews, known by their content: their built names say nothing of the folder they came from.
  const digest = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
  const previews = new Set<string>();
  for (const file of await filesIn(join(ROOT, "src")))
    if (/(^|\/)vorschau(-maedchen)?\/[^/]+\.webp$/.test(file)) previews.add(digest(await readFile(join(ROOT, "src", file))));
  const pictures = new Set<string>();
  for (const file of linked.filter((file) => /\.(js|css)$/.test(file))) {
    for (const match of (await readFile(join(OUT, file), "utf8")).matchAll(PICTURE_IN_CODE))
      if (!previews.has(digest(await readFile(join(OUT, match[0]))))) pictures.add(match[0]);
  }
  // The preloaded font is linked and named by the stylesheet too: kept once.
  const shell = [...new Set(["index.html", ...linked, ...pictures])];
  const megabytes = shell.reduce((sum, file) => sum + Bun.file(join(OUT, file)).size, 0) / 1e6;
  console.log(`service worker's start: ${shell.length} files, ${megabytes.toFixed(2)} MB`);
  // A readable build (`perf --profile`) keeps names and whitespace, so it weighs more than the real start: only measured.
  if (minify === true && (shell.length > MAX_SHELL.files || megabytes > MAX_SHELL.megabytes)) {
    console.error(
      `build: the service worker's start is ${shell.length} files and ${megabytes.toFixed(2)} MB, over ${MAX_SHELL.files} files or ${MAX_SHELL.megabytes} MB: every first visit downloads it`,
    );
    // Names what is in it, biggest first, so a failed deploy says at once what made the start grow.
    for (const file of shell.toSorted((a, b) => Bun.file(join(OUT, b)).size - Bun.file(join(OUT, a)).size))
      console.error(`  ${(Bun.file(join(OUT, file)).size / 1e3).toFixed(0).padStart(5)} KB  ${file}`);
    process.exit(1);
  }
  return shell;
}

/** The font every page preloads: the Latin part, which every language's menus use (the others only for a few letters). */
const PRELOADED_FONT = "fredoka-latin-wght-normal";

/**
 * Takes the fonts Bun embedded into the built stylesheets out again into files of their own (`fontsAsFiles`), named
 * after the files src/styles/font.css names; returns the preload tag of `PRELOADED_FONT`. The latin-ext part stays a
 * file the browser fetches only for a letter it covers (`unicode-range`): Chinese pinyin's tone marks (bō, ǎ) need it.
 */
async function fontsOutOfStyles(site: Site) {
  const source = await readFile(join(ROOT, "src/styles/font.css"), "utf8");
  const names = new Map<string, string>();
  for (const [, path] of source.matchAll(/url\("([^"]+\.woff2)"\)/g)) {
    const bytes = await readFile(join(ROOT, "src/styles", path));
    names.set(createHash("sha256").update(bytes).digest("hex"), path.slice(path.lastIndexOf("/") + 1, -".woff2".length));
  }
  const written: string[] = [];
  for (const [file, content] of [...site].filter(([name]) => /^static\/[^/]+\.css$/.test(name))) {
    const { css, files } = fontsAsFiles(typeof content === "string" ? content : await content.text(), names, `${base}/static/`);
    if (css.includes("data:font")) throw new Error(`build: ${file} still embeds a font that is no woff2`);
    for (const font of files) site.set(font.path, new Blob([Buffer.from(font.bytes)]));
    written.push(...files.map((font) => font.path));
    site.set(file, css);
  }
  const preloaded = written.find((path) => path.startsWith(`static/${PRELOADED_FONT}.`));
  if (!preloaded) throw new Error(`build: no ${PRELOADED_FONT} font came out of the stylesheets`);
  return `<link rel="preload" as="font" type="font/woff2" crossorigin href="${href(`/${preloaded}`)}" />`;
}

/**
 * Puts the build's MP3s on the media host (tools/media.ts): fails when one still landed in out/ (an MP3 reached by a
 * way the plugin doesn't see), then uploads what the bucket lacks – before the pages naming them go online, since the
 * deploy publishes out/ only after the build – or, on a dry run, links them into media-out/ to look at such a build.
 */
async function toMediaHost(site: Site, { origin, files, listed }: MediaFiles) {
  const left = [...site.keys()].filter((file) => file.endsWith(".mp3"));
  if (left.length) throw new Error(`build: ${left.length} MP3s would still go into out/ with the media host on: ${left.slice(0, 3).join(", ")} …`);
  const megabytes = Math.round([...files.values()].reduce((sum, path) => sum + Bun.file(path).size, 0) / 1e6);
  if (media?.bucket) {
    const uploaded = await uploadMedia(media.bucket, files, listed.keys());
    const sample = uploaded[0] ?? onMediaHost()[0];
    if (sample) for (const problem of await checkMediaHost(origin, sample, new URL(siteUrl).origin)) console.warn(`warning: ${problem}`);
    return;
  }
  await mkdir(join(MEDIA_OUT, "static"), { recursive: true });
  // Those only on R2 come from the second copy on this computer (tools/mediaStore.ts), fetched once where it lacks them.
  const all = new Map(files);
  for (const [key, { path }] of listed) all.set(key, (await localMp3(path)) ?? path);
  // Like out/, media-out/ is changed only where this build differs: each file is named by its content, so one there is
  // the same file. Emptied and linked anew, its 41,000 files took 15 s of every dry build (code review,
  // December 2026). A file is linked or copied under a temp name and renamed, so a build cut off leaves no half a copy.
  const there = new Set((await readdir(join(MEDIA_OUT, "static"))).map((name) => `static/${name}`));
  await inParallel(
    [...there].filter((key) => !all.has(key)),
    32,
    (key) => rm(join(MEDIA_OUT, key), { force: true }),
  );
  const missing = [...all].filter(([key]) => !there.has(key));
  await inParallel(missing, 32, async ([key, path]) => {
    const part = `${join(MEDIA_OUT, key)}.part-${process.pid}`;
    await rm(part, { force: true });
    await link(path, part).catch(() => copyFile(path, part));
    await rename(part, join(MEDIA_OUT, key));
  });
  console.log(`media host (dry run): ${all.size} files, ${megabytes} MB for ${origin}, not uploaded; ${missing.length} linked anew into media-out/`);
}

/** The most out/ may weigh, in MB: GitHub Pages publishes at most 1 GB, and the deploy should fail long before. */
const MAX_SITE_MB = 800;

const started = performance.now();
// A build writes over the last one in out/, changing only what changed (`writeSite`, `removeOthers`); `--clean`
// empties it first. GitHub's runner has no out/, so the deploy always builds from nothing.
if (process.argv.includes("--clean")) await rm(OUT, { recursive: true, force: true });
const result = await bundle();
const site: Site = new Map(result.outputs.map((output) => [output.path.replace(/^\.\//, ""), output]));
if (media) await toMediaHost(site, mediaFiles);
// public/ goes in as it is, over a bundled file of the same name.
for (const file of await filesIn(join(ROOT, "public"))) site.set(file, Bun.file(join(ROOT, "public", file)));
const fontPreload = await fontsOutOfStyles(site);
// The time of this build stands in every page (`buildDate` in src/lib/pwa.ts reads it), never in the code: a value
// that changes with each build renamed most chunks every time, so returning visitors downloaded every game again.
const BUILD_TIME_TAG = `<meta name="build-time" content="${new Date().toISOString()}" />`;
// The font's preload stands before the stylesheet, so its download starts as early as the stylesheet's.
const bundled = replaceOnce(await (site.get("index.html") as Blob).text(), '<link rel="stylesheet"', `${fontPreload}<link rel="stylesheet"`);
// With the media host, the browser opens its connection early: a game's first line comes from there.
const mediaLinks = mediaOrigin() ? [`<link rel="preconnect" href="${mediaOrigin()}" crossorigin />`] : [];
// The start's healer stands first in the head, so it hears a start script or stylesheet failing (startHealer).
const healed = replaceOnce(bundled, "<head>", `<head>${startHealer()}`);
const template = replaceOnce(healed, "</head>", `${[BUILD_TIME_TAG, ...APP_LINKS, ...mediaLinks, ...ANALYTICS].join("")}</head>`);
site.set("index.html", template);
const changed = await writeSite(site);
const built = walkOut(site);
await writePages(template, built);
await writeSharePictures();
await writeServiceWorker(built);
const files = [...new Set([...built.files, ...written])];
const removed = await removeOthers(new Set(files));
const bytes = files.reduce((sum, file) => sum + Bun.file(join(OUT, file)).size, 0);
const megabytes = Math.round(bytes / 1e6);
console.log(
  `out/: ${files.length} files, ${megabytes} MB (${result.outputs.length} bundled, ${changed} of them written anew, ${removed} old files removed) in ${Math.round(performance.now() - started)} ms`,
);
// GitHub Pages publishes a site of at most 1 GB; stop well before it, while there is still time to make room (R-D8).
if (megabytes > MAX_SITE_MB) {
  console.error(
    `build: out/ is ${megabytes} MB, over the limit of ${MAX_SITE_MB} MB (GitHub Pages takes at most 1 GB) – make the recordings or pictures smaller first`,
  );
  process.exit(1);
}
