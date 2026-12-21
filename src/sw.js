// Service worker: keeps what a visitor used in the browser, so it starts again without network (plane, no WLAN) and
// right away, and the whole site only for those who installed it as an app. Not bundled – the build copies this file
// to out/sw.js and fills in VERSION, UNHASHED, BUILT, SHELL, TEXTS, OFFLINE and MEDIA (tools/build.ts, writeServiceWorker).
// It names no list of every file: listing the build's 6,600 files made it 246 KB, downloaded after each deploy and read
// at every start of the worker (R-P9). A file of ours is one of UNHASHED or named by its content under static/; the
// lists that need every file (BUILT, OFFLINE) are fetched only when they are needed.
//
// It once downloaded every file of the site (42 MB: every game's pictures and sounds) on the first visit and again
// after every new build, for everyone, while few ever play offline. Now a visit downloads only what it plays.

const VERSION = "__VERSION__";
/** The few files of the build not named by their content (index.html, the manifest, the icons), relative to this script. */
const UNHASHED = __UNHASHED__;
/**
 * Where the content hashes of this build's files under static/ are (static/built.<hash>.txt, one a line), without the
 * songs and other languages' voices: fetched only at install, to take over from an earlier build only what this one has.
 */
const BUILT = __BUILT__;
/** What the app needs to start on the home page (index.html, its scripts, styles and pictures): kept at install. */
const SHELL_FILES = __SHELL__;
/** The texts of each language (static/texts-ru.<hash>.js), by language; left out of BUILT. */
const TEXTS = __TEXTS__;
/**
 * The offline copy by book and language (static/offline.<hash>.json, src/lib/offlineParts.ts), or null: what an
 * installed app keeps is what grown-ups chose there (`OfflineChoice`) – the app language's voices and songs only,
 * every book unless left out (user request, November 2026: the voices of all languages are over 200 MB).
 */
const OFFLINE = __OFFLINE__;
/**
 * Where the recordings, songs and sounds come from (https://media.littlestepstogrow.com, Cloudflare R2, tools/media.ts),
 * or null where they are files of the site itself (a local build). Its files under static/ are named by their content
 * like ours and treated alike: kept once played, in the offline copy, taken over from build to build. They are
 * fetched with CORS (the bucket allows the site), since an opaque answer can't be checked and costs far more room.
 */
const MEDIA = __MEDIA__;
/**
 * Left out of BUILT and kept once fetched: songs (musik-*.mp3), because music can be off and then
 * they are never downloaded, Tapsi's voice in other languages than German (en-<hash>.mp3) and the texts
 * of each language (texts-ru.<hash>.js), of which only the chosen one is needed.
 */
const ON_DEMAND = /\/((musik-[^/]*|[a-z]{2}-[0-9a-f]{8}[^/]*)\.mp3|static\/texts-[a-z]{2}\.[^/]*\.js)$/;
/** Files named by their content (static/<name>.<hash>.<ext>): the same address is the same file in every build. */
const HASHED = /\/static\/[^/]+$/;
/** The content hash in a file's name (`d4` of static/zahn.d4.webp). */
const hashOf = (url) => /\.([a-z0-9]+)\.[a-z0-9]+$/.exec(new URL(url).pathname)?.[1];
/** Whether a file of the site (an address relative to the worker) is named by its content. */
const isHashed = (file) => HASHED.test(new URL(file, self.registration.scope).pathname);

const PREFIX = "tinytaps-";
const CACHE = PREFIX + VERSION;
const SHELL = new URL("index.html", self.registration.scope).href;
/** Kept in the cache while this browser keeps the whole site (an installed app), so the next build does too. */
const ALL = new URL("__all__", self.registration.scope).href;
/** UNHASHED as full addresses. */
const UNHASHED_URLS = new Set(UNHASHED.map((file) => new URL(file, self.registration.scope).href));
/** Where this build's files named by their content are. */
const STATIC = new URL("static/", self.registration.scope).href;
/** Where the media host's files named by their content are, or null. */
const MEDIA_STATIC = MEDIA && `${MEDIA}/static/`;
/** Whether an address is on the media host. */
const onMedia = (url) => !!MEDIA_STATIC && url.startsWith(MEDIA_STATIC);
/** Whether an address (without query) is a file of this site worth keeping: one of UNHASHED, named by its content (here or on the media host), or ON_DEMAND. */
const ours = (url) =>
  UNHASHED_URLS.has(url) ||
  ((url.startsWith(STATIC) || onMedia(url)) && HASHED.test(new URL(url).pathname)) ||
  (new URL(url).origin === self.location.origin && ON_DEMAND.test(url));
/** A request for a file of ours, never opaque: a file on the media host comes with CORS. */
const requestFor = (url, init = {}) => new Request(url, { ...init, mode: "cors" });

/**
 * Tells whether a file named by its content is one of this build's (BUILT), so an install takes over from an earlier
 * build only what this one still has, and a file that went with a change doesn't pile up build after build. Without
 * the list (fetched only now, at install, which needs the network anyway) every such file comes along.
 */
async function builtNow() {
  if (!BUILT) return () => true;
  try {
    const response = await fetch(new URL(BUILT, self.registration.scope).href);
    if (!response.ok) return () => true;
    const hashes = new Set((await response.text()).split("\n"));
    return (url) => hashes.has(hashOf(url));
  } catch {
    return () => true;
  }
}

/** Every request kept by the earlier builds' caches, newest first. */
async function olderEntries() {
  const entries = [];
  for (const key of (await caches.keys()).reverse()) {
    if (!key.startsWith(PREFIX) || key === CACHE) continue;
    const cache = await caches.open(key);
    for (const request of await cache.keys()) entries.push({ cache, request });
  }
  return entries;
}

/** How many files keepAll downloads at once; each batch is kept before the next starts. */
const BATCH = 24;

/** Whether a part of the offline copy is in `choice` (the same rule as `wanted` in src/lib/offlineParts.ts). */
function wanted(part, choice) {
  if (part.music && !choice.music) return false;
  if (part.voice && choice.voices === false) return false;
  if (part.books?.length && part.books.every((book) => choice.skip.includes(book))) return false;
  if (!part.language) return true;
  return choice.languages.includes(part.language) || (part.standsIn ?? []).some((language) => choice.languages.includes(language));
}

/** The offline copy's parts, its list kept in `cache` once fetched; [] when there is none or it can't be fetched (offline). */
async function offlineParts(cache) {
  if (!OFFLINE) return [];
  const address = new URL(OFFLINE, self.registration.scope).href;
  try {
    let response = await cache.match(address);
    if (!response) {
      response = await fetch(address);
      if (!response.ok) return [];
      await cache.put(address, response.clone());
    }
    return (await response.json()).parts;
  } catch {
    return [];
  }
}

/**
 * Downloads every file the offline copy lacks yet (an installed app plays offline), then marks it so: with `choice`
 * (`{ languages, skip, music, voices }`) only the files of the chosen books in the app language, and the files of those left out are
 * dropped; without one (`true`, an app from before the choice) every file of OFFLINE but the songs and other languages'
 * voices. In batches, so what came is kept when the network or the worker stops halfway (a phone's signal, a newer
 * build taking over), and the next start goes on from there. `report(done, total)` hears the bytes as they come.
 * Returns false, marking nothing, while the offline copy's list can't be fetched (offline): the next start tries again.
 */
async function keepAll(cache, choice, report = () => {}) {
  const have = new Set((await cache.keys()).map((request) => request.url));
  const full = (file) => new URL(file, self.registration.scope).href;
  const parts = await offlineParts(cache);
  if (!parts.length) return false;
  let files = parts.filter((part) => !ON_DEMAND.test(full(part.path)));
  if (typeof choice === "object" && choice) {
    files = parts.filter((part) => wanted(part, choice));
    for (const language of choice.languages) if (TEXTS[language]) files.push({ path: TEXTS[language], bytes: 0 });
    // What is no longer chosen goes (a language or book left out now), but never what the start needs.
    const keep = new Set([...files, ...SHELL_FILES.map((path) => ({ path }))].map((file) => full(file.path)));
    for (const part of parts) if (have.has(full(part.path)) && !keep.has(full(part.path))) await cache.delete(full(part.path));
  }
  const total = files.reduce((sum, file) => sum + file.bytes, 0);
  let done = files.reduce((sum, file) => sum + (have.has(full(file.path)) ? file.bytes : 0), 0);
  const missing = files.filter((file) => !have.has(full(file.path)));
  report(done, total);
  for (let i = 0; i < missing.length; i += BATCH) {
    const batch = missing.slice(i, i + BATCH);
    // "reload" skips the HTTP cache, so no file from an older build sneaks in.
    await cache.addAll(batch.map((file) => requestFor(new URL(file.path, self.registration.scope).href, { cache: "reload" })));
    done += batch.reduce((sum, file) => sum + file.bytes, 0);
    report(done, total);
  }
  await cache.put(ALL, new Response(JSON.stringify(choice)));
  return true;
}

/** The choice kept with the offline copy (`true` from an app before the choice), or null when there is none. */
async function keptChoice(response) {
  if (!response) return null;
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return true;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // What an earlier build kept and this one still has comes along without downloading it again: a file named by
      // its content is the same file. So the games played before still start offline, and an update costs only
      // what changed. The languages kept (the app language, at least) come along in their new build.
      const older = await olderEntries();
      const inBuild = older.some(({ request }) => HASHED.test(new URL(request.url).pathname)) ? await builtNow() : () => false;
      const languages = new Set();
      let wantsAll = null;
      // Such a file is moved, not copied: kept in both, an offline copy of 120 MB took 240 until the build after next
      // (R-P8). A page of the earlier build still open finds it in the new cache all the same, since a file named by its
      // content is looked for in every cache (openFile), and the earlier cache keeps only what this build dropped.
      for (const { cache: from, request } of older) {
        if (request.url === ALL && wantsAll === null) wantsAll = await keptChoice(await from.match(request));
        const language = /\/static\/texts-([a-z]{2})\./.exec(request.url)?.[1];
        if (language) languages.add(language);
        if (!HASHED.test(new URL(request.url).pathname)) continue;
        if (!(await cache.match(request))) {
          if (!ON_DEMAND.test(request.url) && !(ours(request.url) && inBuild(request.url))) continue;
          // An MP3 of the site itself from before the media host is no build's file any more: never carried on.
          if (MEDIA && new URL(request.url).origin === self.location.origin && request.url.endsWith(".mp3")) continue;
          const response = await from.match(request);
          if (!response) continue;
          await cache.put(request, response);
        }
        await from.delete(request);
      }
      // Then what the start needs and is not there yet: index.html and the files not named by their content always.
      const start = [...SHELL_FILES, ...[...languages].map((id) => TEXTS[id]).filter(Boolean)];
      const missing = [];
      for (const file of start) if (!isHashed(file) || !(await cache.match(file))) missing.push(file);
      // A file named by its content never changes, so the copy the page just loaded (the browser's HTTP cache) is the
      // right one: fetching it again with "reload" downloaded the whole start twice. Only index.html and the other
      // files without a hash must come fresh from the network.
      await cache.addAll(missing.map((file) => new Request(file, isHashed(file) ? {} : { cache: "reload" })));
      if (wantsAll) await keepAll(cache, wantsAll);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // A page that is still open runs the previous build and may load more of
      // its pictures later, so that build's cache is kept (only what this build dropped, see install); older ones go.
      // With no window open (the browser updating the worker in the background) no page can ask for them: all go.
      const old = (await caches.keys()).filter((key) => key.startsWith(PREFIX) && key !== CACHE);
      const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      await Promise.all((open.length ? old.slice(0, -1) : old).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

/** Keeps `urls` (files a page loaded before this worker was there) unless kept already; a fetch the HTTP cache answers. */
async function keepLoaded(urls) {
  const cache = await caches.open(CACHE);
  for (const url of urls) {
    if (!ours(url)) continue;
    if (await cache.match(url, { ignoreVary: true })) continue;
    await cache.add(requestFor(url)).catch(() => {});
  }
}

// Messages from the page (src/lib/pwa.ts):
// - keepTexts: the texts of the language it plays in (on the very first visit it loaded them before this worker was
//   there, and after a switch they are new);
// - keep: the files it loaded before this worker was there, so the first visit starts offline too;
// - keepAll: it runs as an installed app, or grown-ups asked to play without internet: the choice of books and
//   languages (or `true`, every file); answered with offlineProgress as it downloads and offlineReady once all is there;
// - forgetAll: grown-ups no longer want the offline copy: what it kept beyond what was played goes with the next choice;
// - offlineManifest: where the offline copy's list is, so the page can show how big a choice is.
self.addEventListener("message", (event) => {
  const { keepTexts, keep, keepAll: all, forgetAll, offlineManifest } = event.data ?? {};
  const answer = (data) => event.source?.postMessage(data);
  if (offlineManifest) answer({ offlineManifest: OFFLINE });
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const texts = TEXTS[keepTexts];
      if (texts && !(await cache.match(texts))) await cache.add(texts);
      if (Array.isArray(keep)) await keepLoaded(keep);
      if (all) {
        const kept = await keptChoice(await cache.match(ALL));
        // The same choice again (an installed app's every start) is there already: ALL is kept only once all came.
        const ready =
          JSON.stringify(kept) === JSON.stringify(all) || (await keepAll(cache, all, (done, total) => answer({ offlineProgress: { done, total } })));
        if (ready) answer({ offlineReady: true });
      }
      if (forgetAll) await cache.delete(ALL);
    })(),
  );
});

/** How long a page waits for the network before it starts from the cache (a weak mobile signal). */
const NETWORK_WAIT_MS = 3000;

/** The page from the network, or the cached app when offline, on an error status or after NETWORK_WAIT_MS. */
async function openPage(event, request) {
  const fromCache = async () => (await (await caches.open(CACHE)).match(SHELL)) ?? (await caches.match(SHELL));
  // An ordinary visit ("default") asks past the browser's own cache: GitHub Pages lets it keep a page for 10 minutes,
  // and a page answered from there – a broken one GitHub served for a few minutes, or one naming the files a newer
  // deploy removed – stayed on returning visitors' screens until they reloaded by hand (21 December 2026). "no-cache"
  // asks the server whether the copy is still the newest (a 304 costs no download). The copy keeps the request's
  // "manual" redirects (/zaehne → /zaehne/ comes back as an opaque redirect the browser follows itself); a reload or a
  // step back and forth keeps the browser's own request as it is.
  const network = fetch(request.cache === "default" ? new Request(request, { cache: "no-cache" }) : request);
  // Keeps the worker alive until the network answers, even when the cache answered first.
  event.waitUntil(network.catch(() => {}));
  const page = network.then((response) => (response.ok || response.type === "opaqueredirect" ? response : Promise.reject()));
  page.catch(() => {});
  const late = new Promise((resolve) => setTimeout(resolve, NETWORK_WAIT_MS));
  try {
    const first = await Promise.race([page, late]);
    if (first) return first;
  } catch {
    // Offline, or an error status (an unknown address answered with 404.html): the cached app.
  }
  return (await fromCache()) ?? network;
}

/**
 * A file from the cache, else from the network, kept from then on when it is one of the site's: so what was played
 * once plays offline. A file named by its content may come from an earlier build's cache too (a page still open
 * runs that build); any other only from this build's, since it may have changed.
 */
async function openFile(event, request) {
  const url = new URL(request.url);
  const address = url.origin + url.pathname;
  const cache = await caches.open(CACHE);
  // ignoreVary: font requests carry an Origin header, which would not match a file cached with "Vary: Origin".
  const kept =
    (await cache.match(request, { ignoreVary: true })) ?? (HASHED.test(url.pathname) ? await caches.match(request, { ignoreVary: true }) : undefined);
  if (kept) return kept;
  const response = await fetch(request);
  // Only whole answers: a part of a file (206, audio asked for in ranges) can't be kept.
  if (response.status === 200 && ours(address)) {
    event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin } = new URL(request.url);
  if (request.method !== "GET" || (origin !== self.location.origin && origin !== MEDIA)) return;

  // A page opened online comes from the network, so it always runs the newest build: answered from the
  // cache, a phone kept showing the old one through several reloads, until this worker's successor had
  // downloaded every file of the site in the background. Offline, or when the network takes too long,
  // every page is the same app (deep links like /bilder/baustelle/ included) and comes from the cache.
  if (request.mode === "navigate") {
    event.respondWith(openPage(event, request));
    return;
  }
  event.respondWith(openFile(event, request));
});
