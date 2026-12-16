import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { missingSettings, mediaHost, uploadForGood } from "./media";
import { contentHash, LIST_NAME, listOf, mediaKey, mp3Format, writeList } from "./mediaList";
import { keep, pullMedia, storeFolder } from "./mediaStore";

// `bun run media push`: takes every new or changed MP3 below src/ to Cloudflare R2 and out of the repository (A-68,
// tools/mediaList.ts). One after the other, each file is uploaded, read back and compared, copied into the second copy
// on this computer (tools/mediaStore.ts), written into its folder's media.txt – and only then deleted. A run cut off
// anywhere loses nothing: started again it goes on with the files still lying there.
//
// `bun run media pull`: fetches every listed MP3 the second copy lacks (the dev server does so by itself as it starts).

const ROOT = join(import.meta.dir, "..");

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

/** What git prints for these arguments, as lines. */
function git(...args: string[]) {
  const { status, stdout, stderr } = spawnSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
  if (status !== 0) fail(`git ${args[0]}: ${stderr}`);
  return stdout.split("\0").filter(Boolean);
}

/** The MP3s below src/ that are new or changed since the last commit, staged or not. */
export const newMp3s = () =>
  [
    ...new Set([
      ...git("ls-files", "-z", "--others", "--modified", "--exclude-standard", "--", "src/*.mp3"),
      ...git("diff", "-z", "--cached", "--name-only", "--diff-filter=AM", "--", "src/*.mp3"),
    ]),
  ]
    .filter((path) => existsSync(join(ROOT, path)))
    .sort();

async function push() {
  const files = newMp3s();
  if (!files.length) return console.log("media: no new MP3s");
  const missing = missingSettings(process.env);
  if (missing.length) fail(`media: ${files.length} new MP3s, but not set here: ${missing.join(", ")} (README, „R2“)`);
  const bucket = mediaHost(process.env, [])?.bucket;
  if (!bucket) return fail("media: the R2 settings are incomplete");
  const done: string[] = [];
  let next = 0;
  const one = async (path: string) => {
    const file = join(ROOT, path);
    const bytes = new Uint8Array(readFileSync(file));
    const line = { hash: contentHash(bytes), bytes: bytes.length, format: mp3Format(bytes) };
    const key = mediaKey(path, line.hash);
    await uploadForGood(bucket, key, bytes);
    await keep(key, bytes);
    // Read, changed and written without a pause between, so uploads side by side never overwrite each other's lines.
    const list = listOf(dirname(file));
    list.set(basename(file), line);
    writeList(dirname(file), list);
    rmSync(file);
    done.push(path);
  };
  try {
    await Promise.all(
      Array.from({ length: 8 }, async () => {
        while (next < files.length) await one(files[next++]);
      }),
    );
  } finally {
    if (done.length) {
      // What git knew of them leaves its index too; the lists go in.
      git("rm", "-q", "--cached", "--ignore-unmatch", "--", ...done);
      git("add", "--", ...new Set(done.map((path) => join(dirname(path), LIST_NAME))));
    }
    console.log(`media: ${done.length} of ${files.length} MP3s are on R2 and in media.txt; second copy in ${storeFolder()}`);
  }
}

async function pull() {
  const { fetched, failed } = await pullMedia();
  console.log(`media: ${fetched} fetched into ${storeFolder()}`);
  if (failed.length) fail(`media: ${failed.length} failed:\n${failed.join("\n")}`);
}

if (import.meta.main) {
  const command = process.argv[2];
  if (command === "push") await push();
  else if (command === "pull") await pull();
  else fail("bun run media push | pull – see tools/pushMedia.ts");
}
