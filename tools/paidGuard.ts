import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

// `bun run guard`: is everything a paid run made safe beyond this computer? (User request, 21 December 2026: „gehe
// sicher, dass wir sie nicht … jedesmal neu erzeugen … und dann was mit R2 nicht geht und wir die Bilder verlieren …
// am Ende der Session … muss das visuell ganz deutlich gemacht werden.“)
//
// A Claude cloud session runs in a container that is thrown away once the session ends. What it made there – a
// picture from Gemini, a recording from ElevenLabs – is lost with it unless it reached a place that outlives it: a
// picture a commit that is pushed, a recording Cloudflare R2 (`bun run media push`) and its line in a media.txt that is
// committed and pushed. Lost, the queues still list it, so the next session makes – and pays for – it again, and
// nobody notices. So this guard names everything that would be lost, as a box no one can overlook:
//   - at the end of every turn of a cloud session (the Stop hook in .claude/settings.json, `--hook`),
//   - at the end of `bun run paid` and of `bun run ship`, also when ship stops.
// On the Mac nothing is thrown away, so the hook stays quiet there.

const ROOT = join(import.meta.dir, "..");

/** The kinds of files a paid run (or the free tools round it: previews, share pictures) makes. */
const IMAGES = ["*.webp", "*.png", "*.jpg", "*.jpeg"];

/** What git prints for these arguments, NUL-separated, as paths; nothing when git fails. */
function paths(...args: string[]): string[] {
  const { status, stdout } = spawnSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
  return status === 0 ? stdout.split(/\0|\n/).filter(Boolean) : [];
}

/** One kind of file that would be lost, with what to do about it. */
export interface Unsaved {
  /** What is at risk, in a few words. */
  what: string;
  /** The files, repository-relative. */
  files: string[];
  /** The command or step that makes them safe. */
  fix: string;
}

/**
 * The pictures of Gemini batches sent but not yet saved: `scripts/gemini-image.mjs` notes each batch it sends in the
 * shared .git folder (`image-batches/<name>.json`) and moves the note into a subfolder once it saved its pictures. A
 * session that ends while a batch still runs loses that note with its container – the batch is paid for, its pictures
 * are never fetched, and the queue sends them again (21 December 2026: a batch took over an hour instead of minutes).
 */
export function waitingBatchPictures(
  dir = join(paths("rev-parse", "--path-format=absolute", "--git-common-dir")[0] ?? join(ROOT, ".git"), "image-batches"),
): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .flatMap((file) => {
      try {
        const record = JSON.parse(readFileSync(join(dir, file), "utf8")) as { checkout?: string; jobs?: { outs?: string[] }[] };
        return (record.jobs ?? []).flatMap((job) => job.outs ?? []).map((out) => (record.checkout ? relative(record.checkout, out) : out));
      } catch {
        return [file];
      }
    });
}

/** Everything made in this checkout that lives nowhere but here, grouped by what makes it safe. */
export function unsavedPaidFiles(): Unsaved[] {
  const found: Unsaved[] = [];
  const add = (what: string, files: string[], fix: string) => {
    const unique = [...new Set(files)].sort();
    if (unique.length) found.push({ what, files: unique, fix });
  };
  const changed = (...pattern: string[]) =>
    paths("ls-files", "-z", "--others", "--modified", "--exclude-standard", "--", ...pattern).filter((path) => existsSync(join(ROOT, path)));
  add(
    "pictures of a Gemini batch still running (paid, not yet saved)",
    waitingBatchPictures(),
    "bun run image fetch --wait, then commit and push them – never end the session before",
  );
  // A recording leaves the working tree only once it is on R2 (tools/pushMedia.ts deletes it after reading it back).
  add(
    "recordings only in this container, not on Cloudflare R2",
    changed("src/*.mp3"),
    "bun run media push (if R2 refuses: the environment's network must allow *.r2.cloudflarestorage.com)",
  );
  add(
    "pictures not committed",
    changed(...IMAGES.map((pattern) => `src/${pattern}`), ...IMAGES.map((pattern) => `public/${pattern}`)),
    "commit them (with their queue entries taken out), then push",
  );
  add("lists of recordings on R2 (media.txt) not committed", changed("*/media.txt", "media.txt"), "commit them, then push");
  // Committed but not pushed anywhere: a commit in a thrown-away container is lost all the same.
  const unpushed = paths(
    "log",
    "--name-only",
    "--format=",
    "-z",
    "HEAD",
    "--not",
    "--remotes",
    "--",
    ...IMAGES.map((pattern) => `src/${pattern}`),
    ...IMAGES.map((pattern) => `public/${pattern}`),
    "*/media.txt",
  ).filter((path) => existsSync(join(ROOT, path)));
  add("pictures and recording lists committed but not pushed", unpushed, "bun run ship, or at least git push -u origin <branch>");
  return found;
}

/** How many file names a box lists per kind before it says „and N more“. */
const LISTED = 8;

/** The box that says it: red, framed, impossible to miss in a terminal or in the session's last message. */
export function banner(unsaved: Unsaved[], color = true): string {
  const red = (text: string) => (color ? `\x1b[1;37;41m${text}\x1b[0m` : text);
  const width = 78;
  const line = (text = "") => red(`█ ${text.padEnd(width - 4).slice(0, width - 4)} █`);
  const full = red("█".repeat(width));
  const rows = [
    full,
    line(),
    line("⛔  ACHTUNG – BEZAHLTE DATEIEN SIND NICHT GESICHERT  ⛔"),
    line("Endet die Session jetzt, sind sie weg, und die Warteschlange"),
    line("erzeugt (und bezahlt) sie in der nächsten Session noch einmal."),
    line(),
  ];
  for (const { what, files, fix } of unsaved) {
    rows.push(line(`${files.length} × ${what}`));
    for (const file of files.slice(0, LISTED)) rows.push(line(`    ${file}`));
    if (files.length > LISTED) rows.push(line(`    … and ${files.length - LISTED} more`));
    rows.push(line(`  → ${fix}`));
    rows.push(line());
  }
  rows.push(full);
  return rows.join("\n");
}

/** The guard's verdict as plain text for a hook's reason or a status line, without colours. */
export const summary = (unsaved: Unsaved[]) => unsaved.map(({ what, files, fix }) => `${files.length} × ${what} → ${fix}`).join("; ");

/** Prints the box when something is unsaved and returns whether everything is safe. */
export function reportUnsaved(log = console.log): boolean {
  const unsaved = unsavedPaidFiles();
  if (unsaved.length) log(`\n${banner(unsaved)}\n`);
  return unsaved.length === 0;
}

/**
 * The Stop hook of a cloud session: the first time a turn would end with something unsaved, it stops the end and tells
 * Claude to save it or, where it can't, to open its last message with the warning; the second time (`stop_hook_active`)
 * it lets the turn end and shows the warning to the user itself.
 */
async function hook() {
  if (!process.env.CLAUDE_CODE_REMOTE) return;
  const input = await Bun.stdin.text().catch(() => "");
  let active = false;
  try {
    active = Boolean(JSON.parse(input || "{}").stop_hook_active);
  } catch {}
  const unsaved = unsavedPaidFiles();
  if (!unsaved.length) return;
  const text = summary(unsaved);
  console.log(
    JSON.stringify(
      active
        ? { systemMessage: `⛔ ACHTUNG – bezahlte Dateien sind nicht gesichert und gehen mit dieser Session verloren: ${text}` }
        : {
            decision: "block",
            reason:
              `Paid-file guard (tools/paidGuard.ts): files made in this container would be lost when the session ends, and the queues would make and pay for them again: ${text}. ` +
              "Save them now (bun run media push, commit, push or bun run ship). If that is impossible (R2 or the push refused), " +
              "start your final message with a big, unmistakable warning block – „⛔ ACHTUNG: BEZAHLTE DATEIEN NICHT GESICHERT“ – listing what would be lost and why, and what the user must do.",
          },
    ),
  );
}

if (import.meta.main) {
  if (process.argv.includes("--hook")) await hook();
  else if (reportUnsaved()) console.log("guard: everything made here is committed and pushed, every recording on R2");
  else process.exitCode = 1;
}
