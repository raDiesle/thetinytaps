import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

// New recordings, songs and sounds live only on Cloudflare R2, never in the repository (A-68, December 2026): each MP3
// stays in git's history for good, and they had made the repository 760 MB, with 1 GB as GitHub's advice. What the
// repository keeps is a list beside where the files would lie, `media.txt` in the very folder (stimme/media.txt,
// stimme/en/media.txt, musik/media.txt, …), one line per file:
//
//   en-1234abcd.mp3 0123456789ab 18432 22050/32/mono
//   (name, the start of its content's SHA-256, bytes, sample rate / kbit/s / channels)
//
// Everything that looks for an MP3 asks here, so a listed file counts exactly like one on the disk: the bundler's
// `?glob` (tools/appPlugin.ts), the voice script and the tests. A file on the disk wins over its line – a take made anew
// and not yet uploaded. `bun run media push` (tools/pushMedia.ts) uploads what is new and writes the lines. The MP3s
// from before stay in git, as its history is never rewritten.

/** The list's name in each folder of MP3s; git merges it line by line (`.gitattributes`, merge=union). */
export const LIST_NAME = "media.txt";

/** What a list says about one MP3. */
export interface ListedFile {
  /** The start of its content's SHA-256, as in its name on the media host. */
  hash: string;
  bytes: number;
  /** Sample rate, kbit/s and channels, as `mp3Format` reads them: `22050/32/mono`. */
  format: string;
}

/** The hash that names a file by its content, here and on the media host. */
export const contentHash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex").slice(0, 12);

/** A file's key in the bucket and its path on the media host: its name with its content's hash (`static/en-1234abcd.<hash>.mp3`). */
export const mediaKey = (path: string, hash: string) => `static/${basename(path, ".mp3")}.${hash}.mp3`;

const LINE = /^(\S+\.mp3) ([0-9a-f]{12}) (\d+) (\d+\/\d+\/(?:mono|stereo))$/;

/** Reads a list's text. A name standing there twice is a merge of two takes of one file: someone must choose, so it throws. */
export function parseList(text: string, where = LIST_NAME): Map<string, ListedFile> {
  const files = new Map<string, ListedFile>();
  for (const line of text.split("\n").filter(Boolean)) {
    const [, name, hash, bytes, format] = LINE.exec(line) ?? [];
    if (!name) throw new Error(`${where}: not a line of a media list: ${line}`);
    const before = files.get(name);
    if (before && before.hash !== hash) throw new Error(`${where}: ${name} stands there twice with different content – keep the line of the right take`);
    files.set(name, { hash, bytes: Number(bytes), format });
  }
  return files;
}

/** A list as its file holds it, sorted by name. */
export const formatList = (files: ReadonlyMap<string, ListedFile>) =>
  [...files]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([name, { hash, bytes, format }]) => `${name} ${hash} ${bytes} ${format}\n`)
    .join("");

/** Each list read so far by its path, with the size and time of change it had then. */
const parsedLists = new Map<string, { size: number; mtimeMs: number; files: ReadonlyMap<string, ListedFile> }>();

/**
 * A folder's list, parsed once and read again only when its file changed: the bundler asks `listed` twice for each of
 * the ~3,900 listed MP3s, and parsing the whole list of a folder of 270 every time took most of a second of each build.
 */
function cachedList(folder: string): ReadonlyMap<string, ListedFile> {
  const path = join(folder, LIST_NAME);
  const stat = statSync(path, { throwIfNoEntry: false });
  if (!stat) {
    parsedLists.delete(path);
    return new Map();
  }
  const known = parsedLists.get(path);
  if (known && known.size === stat.size && known.mtimeMs === stat.mtimeMs) return known.files;
  const files = parseList(readFileSync(path, "utf8"), path);
  parsedLists.set(path, { size: stat.size, mtimeMs: stat.mtimeMs, files });
  return files;
}

/** The MP3s a folder's list names, as a map of its own to change; none without a list. */
export const listOf = (folder: string): Map<string, ListedFile> => new Map(cachedList(folder));

/** Writes a folder's list, or deletes it once it names nothing. */
export function writeList(folder: string, files: ReadonlyMap<string, ListedFile>) {
  const path = join(folder, LIST_NAME);
  parsedLists.delete(path);
  if (!files.size) return rmSync(path, { force: true });
  mkdirSync(folder, { recursive: true });
  // Written aside and renamed, so a run cut off never leaves half a list.
  writeFileSync(`${path}.new`, formatList(files));
  renameSync(`${path}.new`, path);
}

/** What the list says about the MP3 that would lie at `path`, or undefined. */
export const listed = (path: string) => cachedList(dirname(path)).get(basename(path));

/** Whether there is an MP3 at `path`: on the disk or on the media host. */
export const mp3Exists = (path: string) => existsSync(path) || listed(path) !== undefined;

/** The MP3s of a folder by name, on the disk or on the media host; none where the folder isn't there. */
export function mp3sIn(folder: string): string[] {
  if (!existsSync(folder)) return [];
  return [...new Set([...readdirSync(folder).filter((file) => file.endsWith(".mp3")), ...cachedList(folder).keys()])].sort();
}

/** How many bytes the MP3 at `path` has, 0 where there is none. */
export const mp3Bytes = (path: string) => (existsSync(path) ? statSync(path).size : (listed(path)?.bytes ?? 0));

/** The format of the MP3 at `path`, read from the file or its line. */
export const mp3FormatOf = (path: string) => (existsSync(path) ? mp3Format(readFileSync(path)) : listed(path)?.format);

/** The MP3s on the media host below `root` whose path relative to it matches `glob`. */
export function listedBelow(root: string, glob: string): string[] {
  if (!glob.endsWith(".mp3") || !existsSync(root)) return [];
  const matches = new Bun.Glob(glob);
  return [...new Bun.Glob(`**/${LIST_NAME}`).scanSync({ cwd: root })].flatMap((list) =>
    [...cachedList(join(root, dirname(list))).keys()].map((name) => join(dirname(list), name)).filter((file) => matches.match(file)),
  );
}

/** Takes an MP3 away: the file and its line. What the media host holds stays there, an older build may still play it. */
export function removeMp3(path: string) {
  rmSync(path, { force: true });
  const list = listOf(dirname(path));
  if (list.delete(basename(path))) writeList(dirname(path), list);
}

/** Sample rate, bit rate and channels of an MP3's first frame with sound (after an ID3v2 tag and LAME's Info frame), as `22050/32/mono`. */
export function mp3Format(bytes: Uint8Array): string {
  let at = 0;
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) at = 10 + ((bytes[6] << 21) | (bytes[7] << 14) | (bytes[8] << 7) | bytes[9]);
  const read = () => {
    while (at < bytes.length - 3 && !(bytes[at] === 0xff && (bytes[at + 1] & 0xe0) === 0xe0)) at++;
    if (at >= bytes.length - 3) throw new Error("no MP3: it holds no frame of sound");
    const mpeg1 = ((bytes[at + 1] >> 3) & 3) === 3;
    const rates = mpeg1 ? [44100, 48000, 32000] : [22050, 24000, 16000];
    const kbitRates = mpeg1
      ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
      : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
    const sampleRate = rates[(bytes[at + 2] >> 2) & 3];
    const kbits = kbitRates[bytes[at + 2] >> 4];
    const length = Math.floor(((mpeg1 ? 144_000 : 72_000) * kbits) / sampleRate) + ((bytes[at + 2] >> 1) & 1);
    return { format: `${sampleRate}/${kbits}/${bytes[at + 3] >> 6 === 3 ? "mono" : "stereo"}`, length };
  };
  let frame = read();
  const text = new TextDecoder("latin1").decode(bytes.subarray(at, at + frame.length));
  if (text.includes("Info") || text.includes("Xing")) {
    at += frame.length;
    frame = read();
  }
  return frame.format;
}
