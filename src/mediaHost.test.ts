import { expect, test } from "bun:test";
import { copyFile, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { appPlugin, type MediaFiles, PRODUCTION } from "../tools/appPlugin";
import { backoffMs, MEDIA_ORIGIN, mediaHost, mediaName, retryable } from "../tools/media";
import { namedByOwnBytes } from "../tools/pageStart";
import { isBackgroundSong, languageOf } from "./lib/offlineParts";

// The MP3s (recordings, songs, sounds) are served by Cloudflare R2 at media.littlestepstogrow.com, not by GitHub Pages
// (A-66, December 2026: they were 600 of the build's 738 MB, and Pages takes at most 1 GB). With the media host on, no
// MP3 may land in out/, and the code names each by its address there; without the R2 settings nothing changes.

const ALL_FOUR = { R2_ACCOUNT_ID: "a", R2_BUCKET: "b", R2_ACCESS_KEY_ID: "c", R2_SECRET_ACCESS_KEY: "d" };

test("the media host is on with all four R2 settings or a dry run, off without them, and half of them is a mistake", () => {
  expect(mediaHost({}, [])).toBeUndefined();
  expect(mediaHost(ALL_FOUR, [])).toEqual({
    origin: MEDIA_ORIGIN,
    bucket: { accountId: "a", bucket: "b", accessKeyId: "c", secretAccessKey: "d" },
  });
  expect(mediaHost({}, ["--dry"])).toEqual({ origin: MEDIA_ORIGIN });
  expect(mediaHost(ALL_FOUR, ["--dry"])).toEqual({ origin: MEDIA_ORIGIN });
  expect(mediaHost({ MEDIA_ORIGIN: "http://localhost:3201/" }, ["--dry"])).toEqual({ origin: "http://localhost:3201" });
  expect(() => mediaHost({ R2_BUCKET: "b" }, [])).toThrow(/R2_ACCOUNT_ID/);
});

test("a file's name on the media host keeps what the offline copy and the worker read from it", () => {
  const bytes = new Uint8Array([1, 2, 3]);
  const voice = `static/${mediaName("/x/stimme/en/en-1a2b3c4d.mp3", bytes)}`;
  expect(voice).toMatch(/^static\/en-1a2b3c4d\.[0-9a-f]{12}\.mp3$/);
  expect(namedByOwnBytes(voice)).toBe(true);
  expect(languageOf(voice)).toBe("en");
  expect(languageOf(`static/${mediaName("/x/stimme/1a2b3c4d.mp3", bytes)}`)).toBe("de");
  expect(isBackgroundSong(`static/${mediaName("/x/musik-hintergrund.mp3", bytes)}`)).toBe(true);
  // Its content names it: other bytes, another name.
  expect(mediaName("/x/a.mp3", bytes)).not.toBe(mediaName("/x/a.mp3", new Uint8Array([4])));
});

test("with the media host the build holds no MP3, and the code names each by its address there", async () => {
  const dir = await mkdtemp(join(tmpdir(), "media-"));
  try {
    const sound = join(import.meta.dir, "lib/sounds");
    const [first] = [...new Bun.Glob("*.mp3").scanSync({ cwd: sound })].sort();
    await copyFile(join(sound, first), join(dir, "musik-probe.mp3"));
    await copyFile(join(sound, first), join(dir, "en-1a2b3c4d.mp3"));
    await writeFile(join(dir, "entry.ts"), 'import all from "./*.mp3?glob";\nimport one from "./musik-probe.mp3";\nconsole.log(all, one);\n');
    const media: MediaFiles = { origin: MEDIA_ORIGIN, all: true, files: new Map(), listed: new Map() };
    const result = await Bun.build({
      entrypoints: [join(dir, "entry.ts")],
      ...PRODUCTION,
      naming: { asset: "static/[name].[hash].[ext]" },
      plugins: [appPlugin({ DEV: false, PROD: true, BASE_URL: "/" }, undefined, media)],
    });
    expect(result.success).toBe(true);
    expect(result.outputs.filter((output) => output.path.endsWith(".mp3"))).toEqual([]);
    const code = await result.outputs[0].text();
    expect([...media.files.keys()].sort()).toEqual([
      expect.stringMatching(/^static\/en-1a2b3c4d\.[0-9a-f]{12}\.mp3$/),
      expect.stringMatching(/^static\/musik-probe\.[0-9a-f]{12}\.mp3$/),
    ]);
    for (const [key, path] of media.files) {
      expect(code).toContain(`${MEDIA_ORIGIN}/${key}`);
      expect(path.endsWith(`/${key.slice("static/".length).replace(/\.[0-9a-f]{12}\.mp3$/, ".mp3")}`)).toBe(true);
    }
    // Without the media host the MP3s are files of the build, as before.
    const local = await Bun.build({ entrypoints: [join(dir, "entry.ts")], ...PRODUCTION, plugins: [appPlugin({ DEV: false, PROD: true, BASE_URL: "/" })] });
    expect(local.outputs.filter((output) => output.path.endsWith(".mp3")).length).toBe(2);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("the build fails rather than put an MP3 into out/ while the media host is on", async () => {
  const build = await Bun.file(join(import.meta.dir, "../tools/build.ts")).text();
  expect(build).toContain("MP3s would still go into out/ with the media host on");
});

test("an upload to R2 is tried again only where trying can help, each time a while later and never all at once", () => {
  // A network error or timeout, a server error, „too many“ and „timed out“ pass; a request R2 refuses as wrong doesn't.
  for (const failure of [new Error("socket hang up"), 408, 429, 500, 503]) expect(retryable(failure)).toBe(true);
  for (const failure of [400, 403, 404]) expect(retryable(failure)).toBe(false);
  // Doubling from a second, capped, and spread by chance over the second half of each wait.
  expect([1, 2, 3, 4, 5, 9].map((attempt) => backoffMs(attempt, () => 1))).toEqual([1000, 2000, 4000, 8000, 16000, 16000]);
  expect([1, 2, 3].map((attempt) => backoffMs(attempt, () => 0))).toEqual([500, 1000, 2000]);
});
