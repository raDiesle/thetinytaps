import { afterEach, beforeEach, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { appPlugin, type MediaFiles, PRODUCTION } from "../tools/appPlugin";
import { MEDIA_CACHE_CONTROL, MEDIA_ORIGIN, uploadForGood, uploadMedia } from "../tools/media";
import {
  contentHash,
  formatList,
  LIST_NAME,
  listedBelow,
  listOf,
  mp3Bytes,
  mp3Exists,
  mp3Format,
  mp3FormatOf,
  mp3sIn,
  parseList,
  removeMp3,
} from "../tools/mediaList";
import { localMp3 } from "../tools/mediaStore";
import { newMp3s } from "../tools/pushMedia";

// New MP3s live only on Cloudflare R2 (A-68, December 2026): git keeps every version of a file for good, and they had
// made the repository 760 MB. A `media.txt` in their folder names them, and everything finds them there like files.

const SOUND = join(import.meta.dir, "lib/sounds/baa.mp3");
let dir = "";
let bytes = new Uint8Array();
let line = "";

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "media-list-"));
  bytes = new Uint8Array(await readFile(SOUND));
  line = `${contentHash(bytes)} ${bytes.length} ${mp3Format(bytes)}`;
  await mkdir(join(dir, "stimme/en"), { recursive: true });
  await copyFile(SOUND, join(dir, "stimme/en/en-11111111.mp3"));
  await writeFile(join(dir, "stimme/en", LIST_NAME), `en-22222222.mp3 ${line}\n`);
});
afterEach(() => rm(dir, { recursive: true, force: true }));

/** The MP3s in git before A-68. Never raise it: `bun run media push` takes a new one to R2. */
const MP3S_IN_GIT = 37_666;

test("no new MP3 goes into git: `bun run media push` takes it to R2", () => {
  const tracked = spawnSync("git", ["ls-files", "src/*.mp3"], { encoding: "utf8", maxBuffer: 1 << 28 })
    .stdout.split("\n")
    .filter(Boolean);
  expect(tracked.length, "MP3s were committed – `bun run media push` before the commit").toBeLessThanOrEqual(MP3S_IN_GIT);
  expect(newMp3s(), "new MP3s – `bun run media push` before the commit").toEqual([]);
});

test("every list in src/ reads well, and no file it names lies beside it too", () => {
  for (const list of new Bun.Glob(`src/**/${LIST_NAME}`).scanSync(".")) {
    const folder = list.slice(0, -LIST_NAME.length - 1);
    for (const name of listOf(folder).keys()) expect(existsSync(join(folder, name)), `${folder}/${name}`).toBe(false);
  }
});

test("a list is written sorted and read back, and a merge of two takes of one file or a broken line is refused", () => {
  const text = `a.mp3 ${line}\nb.mp3 ${line}\n`;
  expect(formatList(parseList(`b.mp3 ${line}\na.mp3 ${line}\na.mp3 ${line}\n`))).toBe(text);
  expect(() => parseList(`a.mp3 ${line}\na.mp3 000000000000 5 22050/32/mono\n`)).toThrow("twice");
  expect(() => parseList("<<<<<<< HEAD\n")).toThrow("not a line");
});

test("a listed MP3 counts like a file, and taking it away takes its line", () => {
  const folder = join(dir, "stimme/en");
  const listed = join(folder, "en-22222222.mp3");
  expect(mp3sIn(folder)).toEqual(["en-11111111.mp3", "en-22222222.mp3"]);
  expect([mp3Exists(listed), mp3Exists(join(folder, "en-33333333.mp3"))]).toEqual([true, false]);
  expect([mp3Bytes(listed), mp3FormatOf(listed)]).toEqual([bytes.length, mp3FormatOf(SOUND)]);
  expect(listedBelow(dir, "stimme/**/*.mp3")).toEqual(["stimme/en/en-22222222.mp3"]);
  expect(listedBelow(dir, "stimme/*.mp3")).toEqual([]);
  expect(listedBelow(dir, "**/*.json")).toEqual([]);
  removeMp3(listed);
  expect(mp3sIn(folder)).toEqual(["en-11111111.mp3"]);
  expect(existsSync(join(folder, LIST_NAME))).toBe(false);
});

/** Builds an entry that asks for the folder's MP3s in both ways a game does, as a plain import too. */
async function built(media: MediaFiles | undefined, DEV = false) {
  await writeFile(
    join(dir, "entry.ts"),
    'import all from "./stimme/**/*.mp3?glob";\nimport lazy from "./stimme/**/*.mp3?glob-by-language";\nimport one from "./stimme/en/en-22222222.mp3";\nconsole.log(all, lazy, one);\n',
  );
  const result = await Bun.build({
    entrypoints: [join(dir, "entry.ts")],
    ...PRODUCTION,
    plugins: [appPlugin({ DEV, PROD: !DEV, BASE_URL: "/" }, undefined, media)],
  });
  return {
    code: (await Promise.all(result.outputs.filter((o) => o.path.endsWith(".js")).map((o) => o.text()))).join("\n"),
    mp3s: result.outputs.filter((o) => o.path.endsWith(".mp3")).length,
  };
}

test("a list read once is read again when its file changes (a merge, another session), and a map handed out stays the caller's", async () => {
  const folder = join(dir, "stimme/en");
  const listed = join(folder, "en-22222222.mp3");
  expect(mp3Exists(listed)).toBe(true);
  listOf(folder).delete("en-22222222.mp3");
  expect(mp3Exists(listed), "changing the map listOf gave changed the list").toBe(true);
  await writeFile(join(folder, LIST_NAME), `en-33333333.mp3 ${line}\n`);
  expect([mp3Exists(listed), mp3Exists(join(folder, "en-33333333.mp3"))]).toEqual([false, true]);
  await rm(join(folder, LIST_NAME));
  expect(mp3sIn(folder)).toEqual(["en-11111111.mp3"]);
});

test("every build gives a listed MP3 its address on the media host, a local one too, while files of the repository stay in it", async () => {
  const key = `static/en-22222222.${contentHash(bytes)}.mp3`;
  for (const all of [false, true]) {
    const media: MediaFiles = { origin: MEDIA_ORIGIN, all, files: new Map(), listed: new Map() };
    const { code, mp3s } = await built(media);
    expect(code).toContain(`${MEDIA_ORIGIN}/${key}`);
    expect([...media.listed]).toEqual([[key, { bytes: bytes.length, path: expect.stringMatching(/stimme\/en\/en-22222222\.mp3$/) }]]);
    expect([media.files.size, mp3s]).toEqual(all ? [1, 0] : [0, 1]);
  }
});

test("the dev server plays a listed MP3 from this computer, never from the media host, which answers no localhost", async () => {
  expect((await built(undefined, true)).code).not.toContain(MEDIA_ORIGIN);
});

test("a listed MP3 is fetched once into the second copy, and other content than the list names is refused", async () => {
  // mediaStore.ts reads MEDIA_STORE once, so this runs in a process of its own.
  let asked = 0;
  let answer = bytes;
  const server = Bun.serve({
    port: 0,
    fetch: () => {
      asked++;
      return new Response(answer);
    },
  });
  const path = join(dir, "stimme/en/en-22222222.mp3");
  const fetchIt = async () => {
    const code = `import { localMp3 } from ${JSON.stringify(join(import.meta.dir, "../tools/mediaStore"))}; console.log(await localMp3(${JSON.stringify(path)}, "http://localhost:${server.port}"));`;
    const run = Bun.spawn(["bun", "-e", code], { env: { ...process.env, MEDIA_STORE: join(dir, "store") }, stdout: "pipe", stderr: "pipe" });
    return { ok: (await run.exited) === 0, file: (await new Response(run.stdout).text()).trim() };
  };
  try {
    answer = new Uint8Array([1, 2, 3]);
    expect((await fetchIt()).ok).toBe(false);
    expect(existsSync(join(dir, "store"))).toBe(false);
    answer = bytes;
    const first = await fetchIt();
    expect(contentHash(new Uint8Array(await readFile(first.file)))).toBe(contentHash(bytes));
    expect((await fetchIt()).file).toBe(first.file);
    expect(asked).toBe(2);
    expect(await localMp3(SOUND)).toBe(SOUND);
    expect(await localMp3(join(dir, "stimme/en/none.mp3"))).toBeUndefined();
  } finally {
    server.stop(true);
  }
});

test("the deploy stops when a listed MP3 is not in the bucket", async () => {
  const before = Bun.S3Client;
  const bucket = { accountId: "a", bucket: "b", accessKeyId: "c", secretAccessKey: "d" };
  class Fake {
    list = async () => ({ contents: [{ key: "static/there.mp3" }], isTruncated: false });
  }
  Object.assign(Bun, { S3Client: Fake });
  try {
    await uploadMedia(bucket, new Map(), ["static/there.mp3"], () => undefined);
    await expect(uploadMedia(bucket, new Map(), ["static/there.mp3", "static/lost.mp3"], () => undefined)).rejects.toThrow("static/lost.mp3");
  } finally {
    Object.assign(Bun, { S3Client: before });
  }
});

test("an upload counts only once the bucket gives the same bytes back, since the file is deleted after it", async () => {
  const before = Bun.S3Client;
  const bucket = { accountId: "a", bucket: "b", accessKeyId: "c", secretAccessKey: "d" };
  let held: ArrayBuffer | undefined;
  let damaged = false;
  let headers: (string | null)[] = [];
  const server = Bun.serve({
    port: 0,
    fetch: async (request) => {
      if (request.method === "GET") return new Response(damaged ? "other" : held);
      held = await request.arrayBuffer();
      headers = [request.headers.get("Content-Type"), request.headers.get("Cache-Control")];
      return new Response();
    },
  });
  class Fake {
    presign = (key: string) => `http://localhost:${server.port}/${key}`;
  }
  Object.assign(Bun, { S3Client: Fake });
  try {
    await uploadForGood(bucket, "static/a.mp3", bytes);
    expect(contentHash(new Uint8Array(held ?? new ArrayBuffer(0)))).toBe(contentHash(bytes));
    expect(headers).toEqual(["audio/mpeg", MEDIA_CACHE_CONTROL]);
    damaged = true;
    await expect(uploadForGood(bucket, "static/a.mp3", bytes)).rejects.toThrow("other content");
  } finally {
    Object.assign(Bun, { S3Client: before });
    server.stop(true);
  }
});
