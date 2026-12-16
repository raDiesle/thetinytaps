import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { MEDIA_ORIGIN } from "./media";
import { contentHash, LIST_NAME, listed, listOf, mediaKey } from "./mediaList";

// The second copy of the MP3s that are only on Cloudflare R2 (tools/mediaList.ts): `media-store/` in the main checkout,
// left out of git and shared by all its worktrees, each file under its name on the media host. It is the backup of
// recordings that cost money and never come out the same twice, and it is what the dev server plays, so a listed MP3
// is fetched once and then plays without internet. The dev server fills it in the background as it starts
// (`pullMedia`), `bun run media pull` by hand.

const ROOT = join(import.meta.dir, "..");

/** The main checkout's folder, also from one of its worktrees (which share its .git). */
function mainCheckout() {
  const { stdout, status } = spawnSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: ROOT, encoding: "utf8" });
  return status === 0 && basename(stdout.trim()) === ".git" ? dirname(stdout.trim()) : ROOT;
}

let store: string | undefined;
/** Where the second copy lies. */
export function storeFolder() {
  store ??= process.env.MEDIA_STORE || join(mainCheckout(), "media-store");
  return store;
}

/** A file's place in the store. */
export const storedAt = (key: string) => join(storeFolder(), basename(key));

/** Puts a file into the store, whole or not at all (several sessions may write the same one). */
export async function keep(key: string, bytes: Uint8Array) {
  const path = storedAt(key);
  if (existsSync(path)) return path;
  await mkdir(storeFolder(), { recursive: true });
  const aside = `${path}.${process.pid}.${Math.random().toString(36).slice(2)}`;
  await writeFile(aside, bytes);
  await rename(aside, path).catch(async (error) => {
    await rm(aside, { force: true });
    throw error;
  });
  return path;
}

/** The site's own address, sent as `Origin`: asked without one, R2 answers without CORS headers, and Cloudflare could keep that answer for the players. */
const SITE = "https://www.littlestepstogrow.com";

/**
 * The file on this computer that holds the MP3 of `path`: itself, or its copy in the store, fetched from the media host
 * when it isn't there yet and checked by its hash. Undefined where there is no such MP3; throws when it can't be fetched.
 */
export async function localMp3(path: string, origin = MEDIA_ORIGIN): Promise<string | undefined> {
  if (existsSync(path)) return path;
  const line = listed(path);
  if (!line) return undefined;
  const key = mediaKey(path, line.hash);
  if (existsSync(storedAt(key))) return storedAt(key);
  const response = await fetch(`${origin}/${key}`, { headers: { Origin: SITE }, signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`${origin}/${key} answered ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (contentHash(bytes) !== line.hash) throw new Error(`${origin}/${key} is not the file ${LIST_NAME} names`);
  return keep(key, bytes);
}

/** Every MP3 the lists below src/ name, as paths from the repository's root. */
export const everyListed = (root = ROOT) =>
  [...new Bun.Glob(`src/**/${LIST_NAME}`).scanSync({ cwd: root })].flatMap((list) =>
    [...listOf(join(root, dirname(list))).keys()].map((name) => join(dirname(list), name)),
  );

/** Fetches every listed MP3 the store lacks; returns how many came and what failed. */
export async function pullMedia() {
  const missing = everyListed().filter((path) => !existsSync(storedAt(mediaKey(path, listed(join(ROOT, path))?.hash ?? ""))));
  const failed: string[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      while (next < missing.length) {
        const path = missing[next++];
        await localMp3(join(ROOT, path)).catch((error: Error) => failed.push(`${path}: ${error.message}`));
      }
    }),
  );
  return { fetched: missing.length - failed.length, failed };
}
