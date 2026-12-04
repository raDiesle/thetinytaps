// Finds when each sung line of the Zähneputzen-Lied starts and ends, for the subtitles of
// the „Zähne putzen“ YouTube videos: listens to the song with Whisper (local, free), lines
// the heard letters up with the lyrics part by part, and writes every line's time.
//
//   bun scripts/song-lines.mjs --lang de [--lyrics src/games/teeth/musik/suno-lied.md]
//     [--song src/games/teeth/musik/musik-zaehneputzen-lied-de.mp3] [--out src/video/zaehne/sung/sung-de.json]
//     [--prompt "<Whisper's initial prompt>"]
//
// The lyrics file has a section "## … (`<lang>`, …)" with the text typed into Suno; its sung
// lines are the non-empty ones not starting with "[", grouped by the [Part N] tags. Where each
// part begins comes from the song's .json beside it ({ verses }, written by song-verses.mjs), and
// every line is looked for only inside its own part. A line Whisper didn't hear (it mishears sung
// Chinese, Hindi and Arabic often) is spread evenly between its found neighbours, with a warning.
// Writes [{ from, to, text }] in seconds of the MP3, like src/video/aufraeumlied/sung/sung-de.json.
// Needs ffmpeg and whisper-cpp with a model in ~/.cache/whisper/ggml-base.bin (or WHISPER_MODEL).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";

const args = process.argv.slice(2);
/**
 * The word after `--<name>`, else `fallback`.
 * @template F
 * @param {string} name
 * @param {F} fallback
 * @returns {string | F}
 */
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const lang = option("lang", null);
if (!lang) {
  console.error("usage: bun scripts/song-lines.mjs --lang de [--lyrics …] [--song …] [--out …] [--prompt …]");
  process.exit(1);
}
const lyricsFile = option("lyrics", "src/games/teeth/musik/suno-lied.md");
const song = option("song", `src/games/teeth/musik/musik-zaehneputzen-lied-${lang}.mp3`);
const out = option("out", `src/video/zaehne/sung/sung-${lang}.json`);
/**
 * Whisper writes sung Chinese in traditional characters unless a first sentence in simplified
 * ones shows it the way; this one says nothing of the song. (A Devanagari one made Whisper write
 * broken letters for the Hindi take; its Urdu letters are compared by sound instead, `SKELETON`.)
 * @type {Record<string, string>}
 */
const PROMPTS = { zh: "以下是普通话的句子。" };
const prompt = option("prompt", PROMPTS[lang] ?? null);
const model = process.env.WHISPER_MODEL ?? join(homedir(), ".cache/whisper/ggml-base.bin");
if (!existsSync(model)) {
  console.error(`No Whisper model at ${model} (see scripts/song-verses.mjs).`);
  process.exit(2);
}

/**
 * A first word is sung at most this long before the second: Whisper's pieces follow each other
 * without gaps, so the first word after a break often starts where the break does. A slow line
 * („Hurra, hurra, hurra!“ in long notes) may take as long as its other words are apart.
 */
const FIRST_WORD = 0.8;
/** The subtitle stays at least this long after the line's last heard word begins… */
const TAIL = 0.45;
/** …and at most this long, since Whisper's last word of a line runs on over the break after it. */
const HELD = 1.0;
/** …but ends at least this long before the next line begins. */
const BEFORE_NEXT = 0.05;
/** A line counts as heard when this share of its letters lined up with the heard ones. */
const HEARD_SHARE = 0.35;
/** A part's first line begins this long after its verse start (see song-verses.mjs). */
const LEAD = 0.3;
/** A sung line longer than this is a sign of a wrong match. */
const LONGEST_LINE = 6;

// The lyrics: every part's sung lines, in order.
const lyrics = readFileSync(lyricsFile, "utf8");
const section = lyrics.split(/^## /m).find((s) => s.split("\n")[0].includes(`(\`${lang}\``));
if (!section) {
  console.error(`No section "## … (\`${lang}\`, …)" in ${lyricsFile}.`);
  process.exit(1);
}
/** @type {string[][]} */
const parts = [];
for (const line of section.split("```text")[1].split("```")[0].split("\n")) {
  if (/^\[Part \d+/.test(line)) parts.push([]);
  else if (line.trim() && !line.startsWith("[") && parts.length) parts[parts.length - 1].push(line.trim());
}
const versesFile = song.replace(/\.mp3$/, ".json");
/** @type {number[]} */
const verses = JSON.parse(readFileSync(versesFile, "utf8")).verses;
if (verses.length !== parts.length) {
  console.error(`${versesFile} has ${verses.length} verse starts, the lyrics ${parts.length} parts.`);
  process.exit(1);
}

const dir = mkdtempSync(join(tmpdir(), "song-lines-"));
const wav = join(dir, "song.wav");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", song, "-ac", "1", "-ar", "16000", wav]);
const songEnd = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", song], { encoding: "utf8" }));

/**
 * Whisper writes sung Hindi in Urdu letters (or Latin ones), so Hindi is compared by its
 * consonants alone, each script's letter mapped to one Latin letter: vowels, h, y, v and the
 * letters Urdu uses for vowels (ا و ی ے) are left out, and a letter with a nukta counts as the
 * one without it (z as j, f as p, ड़ and ڑ as d).
 * @type {Record<string, string>}
 */
const SKELETON = Object.fromEntries(
  [
    ["कखکكقخkq", "k"],
    ["गघگغg", "g"],
    ["चछچc", "c"],
    ["जझجزذژضظjz", "j"],
    ["टठतथٹتطثt", "t"],
    ["डढदधڈدڑd", "d"],
    ["णनञङنںn", "n"],
    ["पफپفpf", "p"],
    ["बभبb", "b"],
    ["मمm", "m"],
    ["रرr", "r"],
    ["लلl", "l"],
    ["शषसسشصs", "s"],
  ].flatMap(([from, to]) => [...from].map((c) => [c, to])),
);

/**
 * The letters of a text as compared: lower case, marks and punctuation dropped, the Arabic
 * letters Whisper spells either way made one, Hindi cut down to its consonants.
 * @param {string} text
 */
const letters = (text) => {
  const plain = text
    .normalize("NFD")
    .toLocaleLowerCase(lang)
    .replace(/[^\p{L}]/gu, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
  return lang === "hi" ? [...plain].map((c) => SKELETON[c] ?? "").join("") : plain;
};

/**
 * One piece Whisper heard: its letters, when it begins and ends, and which word it belongs to.
 * @typedef {{ from: number; to: number; text: string; word: number }} Piece
 */

/**
 * The pieces Whisper hears between `start` and `end` (seconds of the song; the whole song without
 * them), with their times in the song, brackets like „[Music]“ left out.
 * @param {number} wordsBefore a number below every word number of this hearing
 * @param {number} [start]
 * @param {number} [end]
 */
function hear(wordsBefore, start = 0, end) {
  const clip = join(dir, "part.wav");
  if (end === undefined) execFileSync("cp", [wav, clip]);
  else execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-ss", String(start), "-to", String(end), clip]);
  const options = ["-m", model, "-l", /** @type {string} checked above */ (lang), "-f", clip, "-ml", "1", "-dtw", "base", "-oj", "-of", join(dir, "part")];
  if (prompt) options.push("--prompt", prompt);
  execFileSync("whisper-cli", options, { stdio: "ignore" });
  /** @type {Piece[]} */
  const pieces = [];
  let word = wordsBefore;
  let bracket = 0;
  const spaced = !["zh", "ja"].includes(/** @type {string} */ (lang));
  for (const { text, offsets } of JSON.parse(readFileSync(join(dir, "part.json"), "utf8")).transcription) {
    if (/[[(（]/.test(text)) bracket++;
    const inside = bracket > 0;
    if (/[\])）]/.test(text)) bracket = Math.max(0, bracket - 1);
    const t = letters(text);
    if (inside || !t) continue;
    if (!spaced || text.startsWith(" ") || word === wordsBefore) word++;
    pieces.push({ from: start + offsets.from / 1000, to: start + offsets.to / 1000, text: t, word });
  }
  return pieces;
}

/**
 * Lines up the lyrics' letters with the heard ones (all of the lyrics, any stretch of the heard):
 * for every letter of the lyrics, the index of the heard letter it matched exactly, else -1.
 * @param {string} sung
 * @param {string} heard
 */
function align(sung, heard) {
  const n = sung.length;
  const m = heard.length;
  const MATCH = 2;
  const MISS = -1;
  const GAP = -1;
  // score[i][j]: best score of the lyrics' first i letters ending at the heard letter j.
  const score = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  const from = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1)); // 1 diagonal, 2 up (lyric letter unheard), 3 left (heard letter extra)
  for (let i = 1; i <= n; i++) {
    score[i][0] = i * GAP;
    from[i][0] = 2;
  }
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const diag = score[i - 1][j - 1] + (sung[i - 1] === heard[j - 1] ? MATCH : MISS);
      const up = score[i - 1][j] + GAP;
      const left = score[i][j - 1] + GAP;
      if (diag >= up && diag >= left) {
        score[i][j] = diag;
        from[i][j] = 1;
      } else if (up >= left) {
        score[i][j] = up;
        from[i][j] = 2;
      } else {
        score[i][j] = left;
        from[i][j] = 3;
      }
    }
  let j = 0;
  for (let k = 1; k <= m; k++) if (score[n][k] > score[n][j]) j = k;
  const matched = new Array(n).fill(-1);
  let i = n;
  while (i > 0 && j > 0) {
    const step = from[i][j];
    if (step === 1) {
      if (sung[i - 1] === heard[j - 1]) matched[i - 1] = j - 1;
      i--;
      j--;
    } else if (step === 2) i--;
    else j--;
  }
  return matched;
}

/**
 * One sung line: its times, its part, and where its start comes from – heard by Whisper, the
 * part's measured verse start (a part's first line), or spread between its neighbours.
 * @typedef {{ from: number; to: number; text: string; part: number; source: "heard" | "verse" | "spread"; share: number }} Line
 */
/**
 * A part's lines as found among `own`, the pieces heard in it, and how many of its letters lined up.
 * @param {string[]} lines
 * @param {Piece[]} own
 * @param {number} p
 * @returns {{ found: Line[]; letters: number }}
 */
function findLines(lines, own, p) {
  let heard = "";
  /** @type {number[]} */
  const pieceOf = [];
  own.forEach((piece, k) => {
    heard += piece.text;
    for (const _ of piece.text) pieceOf.push(k);
  });
  let sung = "";
  /** @type {number[]} */
  const lineOf = [];
  lines.forEach((line, l) => {
    const t = letters(line);
    sung += t;
    for (const _ of t) lineOf.push(l);
  });
  const matched = align(sung, heard);
  const found = lines.map((text, l) => {
    const mine = matched.filter((_, i) => lineOf[i] === l);
    const hits = /** @type {number[]} */ ([...new Set(mine.filter((j) => j >= 0).map((j) => pieceOf[j]))]).sort((a, b) => a - b);
    const share = mine.length ? mine.filter((j) => j >= 0).length / mine.length : 0;
    /** @type {Line} */
    const line = { from: Number.NaN, to: Number.NaN, text, part: p, source: "spread", share };
    if (share < HEARD_SHARE || hits.length === 0) return line;
    // The time each heard word of the line begins.
    const starts = hits.map((k) => own[k]).flatMap((piece, i, all) => (i === 0 || piece.word !== all[i - 1].word ? [piece.from] : []));
    const gaps = starts.slice(1).map((t, i) => t - starts[i]);
    const others = gaps.slice(1).sort((a, b) => a - b);
    const pace = others.length ? others[Math.floor(others.length / 2)] : 0;
    const from = starts.length > 1 ? Math.max(starts[0], starts[1] - Math.max(FIRST_WORD, pace)) : starts[0];
    const last = own[/** @type {number} */ (hits.at(-1))];
    return { ...line, from, to: Math.max(last.from + TAIL, Math.min(last.to, last.from + HELD)), source: /** @type {const} */ ("heard") };
  });
  return { found, letters: matched.filter((j) => j >= 0).length };
}

// Every part is heard twice – within the whole song and on its own – and the hearing that lines up
// more of its letters wins: over the whole song Whisper heard nothing but music in the Hindi take
// and drifted in a part of the Arabic one, while on its own a part's lines sometimes come out
// squeezed together (German part 2).
const whole = hear(-1);
/** @type {Line[]} */
const result = [];
/** @type {string[]} */
const hearings = [];
parts.forEach((lines, p) => {
  const start = verses[p];
  const end = verses[p + 1] ?? songEnd;
  const inPart = (/** @type {Piece} */ piece) => piece.from >= start - 0.2 && piece.from < end;
  const inSong = findLines(lines, whole.filter(inPart), p);
  const alone = findLines(lines, hear((p + 1) * 100000, Math.max(0, start - 0.5), Math.min(songEnd, end + 0.3)).filter(inPart), p);
  const best = alone.letters > inSong.letters ? alone : inSong;
  hearings.push(best === alone ? "alone" : "song");
  result.push(...best.found);
});

// A heard line out of order (before the one before it) is a wrong match: let it be spread instead.
for (let i = 1; i < result.length; i++) {
  const before = result.slice(0, i).findLast((r) => r.source === "heard");
  if (result[i].source === "heard" && before && result[i].from <= before.from) {
    console.warn(`  out of order, spread instead: "${result[i].text}"`);
    result[i].source = "spread";
  }
}

// How long a line takes from its start to the next one's, where both were heard in one part.
const periods = result
  .flatMap((r, i) => {
    const next = result[i + 1];
    return r.source === "heard" && next?.source === "heard" && next.part === r.part ? [next.from - r.from] : [];
  })
  .sort((a, b) => a - b);
const period = periods.length ? periods[Math.floor(periods.length / 2)] : 4.3;

// A part's first line begins where its verse was measured to (with the spectrogram where Whisper
// smeared it over an intro or a break), LEAD after the verse start – a heard start only where the
// verse start was clamped to the song's beginning.
parts.forEach((_, p) => {
  const first = /** @type {Line} */ (result.find((r) => r.part === p));
  const heard = first.source === "heard";
  first.from = verses[p] === 0 && heard ? Math.min(first.from, LEAD) : verses[p] + LEAD;
  if (!heard) first.to = first.from + period - 0.3;
  else first.to = Math.max(first.to, first.from + TAIL);
  if (!heard) console.warn(`  not heard (${Math.round(first.share * 100)} % of its letters), from its verse start: part ${p + 1} "${first.text}"`);
  first.source = heard ? "heard" : "verse";
});

// Lines not heard: evenly between the known starts round them in their part, else a period apart.
parts.forEach((_, p) => {
  const lines = result.filter((r) => r.part === p);
  const partEnd = (verses[p + 1] ?? songEnd) - 0.1;
  const known = (/** @type {Line} */ x) => x.source !== "spread";
  lines.forEach((r, l) => {
    if (known(r)) return;
    const before = lines.slice(0, l).findLastIndex(known);
    const afterRel = lines.slice(l + 1).findIndex(known);
    const after = afterRel < 0 ? -1 : l + 1 + afterRel;
    if (after >= 0) r.from = lines[before].from + ((lines[after].from - lines[before].from) * (l - before)) / (after - before);
    else r.from = lines[before].from + (l - before) * period;
    r.from = Math.min(r.from, partEnd - 0.5);
    r.to = r.from + period - 0.3;
    console.warn(`  not heard (${Math.round(r.share * 100)} % of its letters), spread: part ${p + 1} "${r.text}"`);
  });
});

// Each line ends before the next begins, and before its part ends.
result.forEach((r, i) => {
  const next = result[i + 1];
  const partEnd = verses[r.part + 1] ?? songEnd;
  r.to = Math.min(r.to, next ? next.from - BEFORE_NEXT : songEnd, partEnd + 0.3);
});

const round = (/** @type {number} */ t) => Math.round(t * 100) / 100;
const lines = result.map((r) => ({ from: round(r.from), to: round(r.to), text: r.text }));
mkdirSync(dirname(out), { recursive: true });
// One line per sung line, as the other songs' sung-<lang>.json are written.
const json = lines.map((l) => `  { "from": ${l.from}, "to": ${l.to}, "text": ${JSON.stringify(l.text)} }`);
writeFileSync(out, `[\n${json.join(",\n")}\n]\n`);
rmSync(dir, { recursive: true, force: true });

// The table, and what looks wrong.
let odd = 0;
result.forEach((r, i) => {
  /** @type {string[]} */
  const warn = [];
  const l = lines[i];
  if (i > 0 && l.from <= lines[i - 1].from) warn.push("not after the line before");
  if (l.to <= l.from) warn.push("ends before it starts");
  if (l.to - l.from > LONGEST_LINE) warn.push("over 6 s");
  if (l.from < verses[r.part] - 0.2 || (verses[r.part + 1] !== undefined && l.from >= verses[r.part + 1])) warn.push("outside its part");
  if (warn.length) odd++;
  const firstOfPart = i === 0 || result[i - 1].part !== r.part;
  const heardIn = firstOfPart ? ` heard in ${hearings[r.part] === "alone" ? "the part alone" : "the whole song"}` : "";
  console.log(
    `${firstOfPart ? `part ${r.part + 1}` : "      "}  ${l.from.toFixed(2).padStart(6)}–${l.to.toFixed(2).padStart(6)}  ${r.source.padEnd(6)} ${String(Math.round(r.share * 100)).padStart(3)} %${firstOfPart ? `  (+${(l.from - verses[r.part]).toFixed(2)} after verse start,${heardIn})` : ""}  ${r.text}${warn.length ? `  <- ${warn.join(", ")}` : ""}`,
  );
});
const count = (/** @type {Line["source"]} */ source) => result.filter((r) => r.source === source).length;
console.log(
  `written ${out}: ${count("heard")} of ${result.length} lines heard, ${count("verse")} from their verse start only, ${count("spread")} spread${odd ? `, ${odd} odd` : ""}`,
);
