import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { MEDIA_ORIGIN } from "./media";
import { LIST_NAME, mediaKey, parseList } from "./mediaList";

// `bun tools/mediaCheck.ts`, a step of `bun run verify` and of `bun run ship`: every MP3 that a media.txt names and
// that is not on GitHub yet must already be on the media host, before it can reach main and the deploy (user request,
// 21 December 2026: „sichergehen, dass die Ressourcen auf R2 liegen, schon beim Merge zu main“). The deploy checks the
// whole bucket too, but only after the push: a line without its file stopped it there, and the site stayed old.
//
// It asks the media host as a player would (a HEAD with the site's Origin), so it needs no R2 settings and runs in every
// worktree. It checks only the lines new since origin/main – what the next push would bring – so a verify stays fast;
// `--all` checks every listed MP3. `--strict` (ship, `bun run media check`) also fails when the host can't be reached;
// without it (verify) an offline computer only gets a warning, since nothing can be uploaded from there either.

const ROOT = join(import.meta.dir, "..");

/** The site's own address, sent as `Origin`: R2 answers without CORS headers otherwise, and Cloudflare could keep that. */
const SITE = "https://www.littlestepstogrow.com";

/** One MP3 a media.txt names: where it would lie, its key on the media host and its size. */
export interface ListedMp3 {
  path: string;
  key: string;
  bytes: number;
}

/** What git prints, or null when it fails. */
function git(...args: string[]) {
  const { status, stdout } = spawnSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
  return status === 0 ? stdout : null;
}

/** The MP3s of one list's lines, the list lying at `list` (a path from the repository's root). */
const mp3sOf = (list: string, text: string): ListedMp3[] =>
  [...parseList(text, list)].map(([name, line]) => ({ path: join(dirname(list), name), key: mediaKey(name, line.hash), bytes: line.bytes }));

/**
 * The lines a `git diff -U0` of media.txt files adds, as MP3s: a new line, or a line whose take changed. Removed lines
 * need nothing on the host (the host keeps every file for good anyway).
 */
export function addedInDiff(diff: string): ListedMp3[] {
  const found: ListedMp3[] = [];
  let list = "";
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ ")) list = line.slice(4).replace(/^b\//, "");
    else if (line.startsWith("+") && list.endsWith(LIST_NAME)) found.push(...mp3sOf(list, line.slice(1)));
  }
  return found;
}

/** Where the next push starts from: the last commit origin/main and HEAD share, or null where there is no origin/main. */
export function pushBase() {
  return git("merge-base", "HEAD", "origin/main")?.trim() || null;
}

/** The MP3s named by lines of media.txt that `base` lacks: committed since, staged, changed in the tree or in a new list. */
export function listedSince(base: string): ListedMp3[] {
  const diff = git("diff", "-U0", "--no-color", "--no-ext-diff", base, "--", `*${LIST_NAME}`) ?? "";
  const untracked = (git("ls-files", "--others", "--exclude-standard", "--", `*${LIST_NAME}`) ?? "").split("\n").filter(Boolean);
  return [...addedInDiff(diff), ...untracked.flatMap((list) => mp3sOf(list, readFileSync(join(ROOT, list), "utf8")))];
}

/** Every MP3 the lists below src/ name. */
export function everyListedMp3(): ListedMp3[] {
  const lists = (git("ls-files", "--cached", "--others", "--exclude-standard", "--", `*${LIST_NAME}`) ?? "").split("\n").filter(Boolean);
  return lists.flatMap((list) => {
    try {
      return mp3sOf(list, readFileSync(join(ROOT, list), "utf8"));
    } catch {
      // A list deleted in the tree but still in git's index: it names nothing any more.
      return [];
    }
  });
}

/** What the media host says about one file: there, missing (or not that file), or no answer to be had. */
export type HostAnswer = "there" | "missing" | "unreachable";

/** How often one file is asked for before it counts as unreachable: a hiccup must not stop a merge, nor loop. */
const TRIES = 3;

/**
 * Asks the media host for one file, as a player would. 404 and 403 mean it isn't there; a size other than its line's
 * means another file than the list names, which a player would never get either. A network error, a timeout or an
 * answer like 429 or 5xx is asked again a few times, then it counts as unreachable – never an endless retry.
 */
export async function askHost(origin: string, mp3: ListedMp3, request: typeof fetch = fetch, waitMs = 500): Promise<HostAnswer> {
  for (let attempt = 1; attempt <= TRIES; attempt++) {
    const response = await request(`${origin}/${mp3.key}`, { method: "HEAD", headers: { Origin: SITE }, signal: AbortSignal.timeout(20_000) }).catch(
      () => null,
    );
    if (response?.ok) {
      const size = Number(response.headers.get("content-length") ?? Number.NaN);
      return Number.isNaN(size) || size === mp3.bytes ? "there" : "missing";
    }
    if (response && (response.status === 404 || response.status === 403 || response.status === 410)) return "missing";
    if (attempt < TRIES) await Bun.sleep(waitMs * attempt);
  }
  return "unreachable";
}

/** Asks the host for each of `mp3s`, a few at a time; returns those missing and those it couldn't ask about. */
export async function checkOnHost(mp3s: ListedMp3[], origin = MEDIA_ORIGIN, request: typeof fetch = fetch, waitMs = 500) {
  const missing: ListedMp3[] = [];
  const unreachable: ListedMp3[] = [];
  const unique = [...new Map(mp3s.map((mp3) => [mp3.key, mp3])).values()];
  let next = 0;
  await Promise.all(
    Array.from({ length: 16 }, async () => {
      while (next < unique.length) {
        const mp3 = unique[next++];
        const answer = await askHost(origin, mp3, request, waitMs);
        if (answer === "missing") missing.push(mp3);
        if (answer === "unreachable") unreachable.push(mp3);
      }
    }),
  );
  return { checked: unique.length, missing, unreachable };
}

/** The first few of a list of MP3s, one a line, for a message. */
const named = (mp3s: ListedMp3[]) =>
  mp3s
    .slice(0, 10)
    .map((mp3) => `  ${mp3.path} → ${mp3.key}`)
    .join("\n") + (mp3s.length > 10 ? `\n  … and ${mp3s.length - 10} more` : "");

/**
 * Checks what the arguments ask for and prints the outcome; returns the exit code. `--all` checks every listed MP3,
 * otherwise those new since origin/main; `--strict` fails also when the host can't be asked.
 */
export async function mediaCheck(args: readonly string[], env = process.env, log = console.log): Promise<number> {
  const strict = args.includes("--strict");
  // GitHub's runner builds main itself: nothing is new there, and the build checks the whole bucket with its settings.
  if (env.CI && !args.includes("--all")) {
    log("media check: skipped on CI (the build checks the bucket itself)");
    return 0;
  }
  let mp3s: ListedMp3[];
  if (args.includes("--all")) mp3s = everyListedMp3();
  else {
    const base = pushBase();
    if (!base) {
      log("media check: no origin/main to compare with, nothing checked (`--all` checks every listed MP3)");
      return strict ? 1 : 0;
    }
    mp3s = listedSince(base);
  }
  const origin = (env.MEDIA_ORIGIN?.trim() || MEDIA_ORIGIN).replace(/\/$/, "");
  const { checked, missing, unreachable } = await checkOnHost(mp3s, origin);
  if (missing.length) {
    log(
      `media check: FAILED – ${missing.length} of ${checked} MP3s a media.txt names are not on ${origin}:\n${named(missing)}\n` +
        "Upload them before merging into main: `bun run media push` where their files lie, or `bun run media repair` from the second copy (media-store/).",
    );
    return 1;
  }
  if (unreachable.length) {
    log(`media check: ${unreachable.length} of ${checked} MP3s could not be asked for on ${origin} (offline?):\n${named(unreachable)}`);
    return strict ? 1 : 0;
  }
  log(`media check: OK – ${checked} MP3s ${args.includes("--all") ? "listed" : "new since origin/main"}, all on ${origin}`);
  return 0;
}

if (import.meta.main) process.exitCode = await mediaCheck(process.argv.slice(2));
