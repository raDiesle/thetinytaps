// Finds when each sung line of the Zähneputzen-Lied starts and ends, for the subtitles of
// the „Zähne putzen“ YouTube videos: listens to the song with Whisper (local, free), lines
// the heard letters up with the lyrics part by part, and writes every line's time.
//
//   bun scripts/song-lines.mjs --lang de [--lyrics src/games/teeth/musik/suno-lied.md]
//     [--song src/games/teeth/musik/musik-zaehneputzen-lied-de.mp3] [--out src/video/zaehne/sung/sung-de.json]
//     [--prompt "<Whisper's initial prompt>"] [--part-tag "Part \\d+"]
//     [--chunk <seconds> [--from <s>] [--until <s>]]
//
// The lyrics file has a section "## … (`<lang>`, …)" with the text typed into Suno; its sung
// lines are the non-empty ones not starting with "[", grouped by the tags matching --part-tag
// (a regular expression for what follows "[", by default the teeth song's [Part N]; the potty's
// waiting song uses "Verse|Chorus|Bridge", so its [Instrumental …] and [Tempo …] start no part).
// Where each part begins comes from the song's .json beside it ({ verses }, written by
// song-verses.mjs), and every line is looked for only inside its own part. A song without that
// file (the potty's waiting song) is heard with --chunk instead: in pieces of that many seconds
// from --from to --until (e.g. four bars each, starting a little before the first bar, ending at
// the loop's end), each piece on its own, since over a whole song Whisper's times drift by
// seconds; then all of the lyrics are lined up with all that was heard at once, their order
// telling the repeated choruses apart, and nothing after --until is looked at. A part sung three
// times or more with the same words (a chorus) keeps its lines' places in it each time. A line
// Whisper didn't hear (it mishears sung Chinese, Hindi and Arabic often) is placed from the other
// times its chorus is sung, else spread evenly between its found neighbours, with a warning.
// The potty's waiting song, one pass of its loop (`LOOPS` in src/games/potty/waitMusic.ts: four
// bars a piece at the song's tempo, from loopStart to loopEnd), e.g. in English:
//   bun scripts/song-lines.mjs --lang en --lyrics src/games/potty/musik/suno-lied.md
//     --song src/games/potty/musik/musik-toepfchen-warten-en.mp3 --out src/video/toepfchen/sung/sung-en.json
//     --part-tag "Verse|Chorus|Bridge" --chunk 9.7255 --from 0.4 --until 107.38
// Writes [{ from, to, text }] in seconds of the MP3, like src/video/aufraeumlied/sung/sung-de.json.
// Needs ffmpeg and whisper-cpp with a model in ~/.cache/whisper/ggml-base.bin (or WHISPER_MODEL).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { localMp3 } from "../tools/mediaStore.ts";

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
  console.error("usage: bun scripts/song-lines.mjs --lang de [--lyrics …] [--song …] [--out …] [--prompt …] [--part-tag …] [--chunk s [--from s] [--until s]]");
  process.exit(1);
}
const lyricsFile = option("lyrics", "src/games/teeth/musik/suno-lied.md");
const songFile = option("song", `src/games/teeth/musik/musik-zaehneputzen-lied-${lang}.mp3`);
/** The song on this computer: a newer one is only on R2 and comes from its second copy here (tools/mediaStore.ts). */
const song = (await localMp3(songFile)) ?? songFile;
const out = option("out", `src/video/zaehne/sung/sung-${lang}.json`);
/**
 * Whisper writes sung Chinese in traditional characters unless a first sentence in simplified
 * ones shows it the way; this one says nothing of the song. (A Devanagari one made Whisper write
 * broken letters for the Hindi take; its Urdu letters are compared by sound instead, `SKELETON`.)
 * @type {Record<string, string>}
 */
const PROMPTS = { zh: "以下是普通话的句子。" };
const prompt = option("prompt", PROMPTS[lang] ?? null);
/** What follows "[" in a tag that starts a sung part. */
const partTag = new RegExp(`^\\[(?:${option("part-tag", "Part \\d+")})`);
/** Seconds per piece heard on its own, null to hear part by part from the verse starts. */
const chunkOption = option("chunk", null);
const chunk = chunkOption === null ? null : Number(chunkOption);
/** The stretch of the song looked at (with --chunk). */
const spanStart = Number(option("from", "0"));
const untilOption = option("until", null);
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
/** With --chunk, each piece is heard with this much of the song before and after it. */
const CHUNK_PAD = 1;
/** With --chunk, the song is heard this many times, its pieces' borders shifted each time. */
const PASSES = 4;
/** With --chunk, two hearings of a line agree when they place it closer than this (seconds). */
const AGREE = 1;
/** With --chunk, a part's first line over this many times as long as its other lines was smeared. */
const SMEARED = 2;
/** A part sung this many times or more with the same words (a chorus) keeps its lines' places in it. */
const REPEATS = 3;
/** With --chunk, this many pieces heard at one moment are words Whisper squeezed together, left out. */
const SQUEEZED = 3;
/** With --chunk, a subtitle shown shorter than this is too short to read. */
const SHORTEST = 1;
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
  if (partTag.test(line)) parts.push([]);
  else if (line.trim() && !line.startsWith("[") && parts.length) parts[parts.length - 1].push(line.trim());
}
if (parts.length === 0) {
  console.error(`No part tag matching ${partTag} in the \`${lang}\` section of ${lyricsFile}.`);
  process.exit(1);
}
const versesFile = songFile.replace(/\.mp3$/, ".json");
/** Where each part begins: measured beforehand, or (with --chunk) found below from its first line. */
/** @type {number[]} */
const verses = chunk === null ? JSON.parse(readFileSync(versesFile, "utf8")).verses : [];
if (chunk === null && verses.length !== parts.length) {
  console.error(`${versesFile} has ${verses.length} verse starts, the lyrics ${parts.length} parts.`);
  process.exit(1);
}
if (chunk !== null && !(chunk > 2)) {
  console.error("--chunk takes the seconds of one piece heard, more than 2.");
  process.exit(1);
}

const dir = mkdtempSync(join(tmpdir(), "song-lines-"));
const wav = join(dir, "song.wav");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", song, "-ac", "1", "-ar", "16000", wav]);
const fileEnd = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", song], { encoding: "utf8" }));
/** The end of what is looked at: the file's, or --until's. */
const songEnd = untilOption === null ? fileEnd : Math.min(fileEnd, Number(untilOption));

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
 * part's measured verse start (a part's first line), the other times its part is sung (a chorus
 * line not heard this time), or spread between its neighbours.
 * @typedef {{ from: number; to: number; text: string; part: number; source: "heard" | "verse" | "repeat" | "spread"; share: number }} Line
 */
/**
 * Lines as found among `own`, the pieces heard where they are sung, and how many of their letters lined up.
 * @param {string[]} lines
 * @param {Piece[]} own
 * @param {(line: number) => number} partOf the part of each of `lines`
 * @returns {{ found: Line[]; letters: number }}
 */
function findLines(lines, own, partOf) {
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
    const line = { from: Number.NaN, to: Number.NaN, text, part: partOf(l), source: "spread", share };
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

/**
 * The middle of `values` (the mean of the two middle ones for an even number).
 * @param {number[]} values
 */
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2;
};

/** @type {Line[]} */
const result = [];
/** How each part was heard best: "song", "alone" or (with --chunk) "chunks". */
/** @type {string[]} */
const hearings = [];
if (chunk === null) {
  // Every part is heard twice – within the whole song and on its own – and the hearing that lines up
  // more of its letters wins: over the whole song Whisper heard nothing but music in the Hindi take
  // and drifted in a part of the Arabic one, while on its own a part's lines sometimes come out
  // squeezed together (German part 2).
  const whole = hear(-1);
  parts.forEach((lines, p) => {
    const start = verses[p];
    const end = verses[p + 1] ?? songEnd;
    const inPart = (/** @type {Piece} */ piece) => piece.from >= start - 0.2 && piece.from < end;
    const inSong = findLines(lines, whole.filter(inPart), () => p);
    const alone = findLines(lines, hear((p + 1) * 100000, Math.max(0, start - 0.5), Math.min(songEnd, end + 0.3)).filter(inPart), () => p);
    const best = alone.letters > inSong.letters ? alone : inSong;
    hearings.push(best === alone ? "alone" : "song");
    result.push(...best.found);
  });
} else {
  // Piece by piece, each heard with a little of its neighbours round it (CHUNK_PAD) and keeping
  // what begins inside it; then the whole lyrics at once against all of it. That PASSES times, the
  // pieces' borders moved on by a part of a piece each time: Whisper sometimes hears a piece as
  // nothing but music (the English take's second chorus), squeezes its words onto one moment (the
  // Spanish take's last chorus, all at 114.37 s: such words are left out, SQUEEZED), smears a
  // line's first words over a break before it (the Russian second verse) or places a word up to a
  // beat off – each depending on where a piece begins. So a line gets the median of its times in
  // the hearings that heard it; heard twice only, the mean where they agree, else the time whose
  // length for the line is closer to a usual line's.
  const partOf = parts.flatMap((lines, p) => lines.map(() => p));
  const hearingsOf = Array.from({ length: PASSES }, (_, pass) => {
    /** @type {Piece[]} */
    const heard = [];
    const borders = [spanStart];
    for (let t = spanStart + (pass ? (pass * chunk) / PASSES : chunk); t < songEnd - 0.5; t += chunk) borders.push(t);
    borders.push(songEnd);
    borders.slice(0, -1).forEach((t, k) => {
      const end = borders[k + 1];
      const pieces = hear((pass * 1000 + k + 1) * 100000, Math.max(0, t - CHUNK_PAD), Math.min(fileEnd, end + CHUNK_PAD));
      const squeezed = (/** @type {Piece} */ piece) => pieces.filter((other) => Math.abs(other.from - piece.from) < 0.03).length >= SQUEEZED;
      // The first piece keeps what Whisper put into the pad before it too (it puts a song's first
      // word at the clip's start: the Spanish „Me“), as sung no earlier than --from.
      const from = k === 0 ? t - CHUNK_PAD : t;
      const kept = pieces.filter((piece) => piece.from >= from && piece.from < end && !squeezed(piece));
      heard.push(...kept.map((piece) => ({ ...piece, from: Math.max(piece.from, spanStart) })));
    });
    return findLines(parts.flat(), heard, (l) => partOf[l]).found;
  });
  const candidates = hearingsOf[0].map((_, l) => hearingsOf.map((found) => found[l]).filter((line) => line.source === "heard"));
  const lengths = candidates.flatMap((found) => (found.length > 2 ? [median(found.map((line) => line.to - line.from))] : []));
  const usual = lengths.length ? median(lengths) : 2;
  candidates.forEach((found, l) => {
    const [one, other] = found;
    const best = Math.max(...found.map((line) => line.share));
    if (found.length === 0) result.push(hearingsOf[0][l]);
    else if (found.length === 1) result.push(one);
    else if (found.length > 2 || Math.abs(one.from - other.from) < AGREE)
      result.push({ ...one, from: median(found.map((line) => line.from)), to: median(found.map((line) => line.to)), share: best });
    else result.push(Math.abs(other.to - other.from - usual) < Math.abs(one.to - one.from - usual) ? other : one);
  });
  hearings.push(...parts.map(() => "chunks"));
}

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

// With --chunk, a part's first line much longer than the part's other lines had its first words
// smeared over the break or intro before it (the German take's first verse from 1.4 s, sung from
// 4.5 s): it begins as long before its end as they last. (A part whose lines are all long, the
// Spanish bridge, keeps them.)
if (chunk !== null)
  parts.forEach((_, p) => {
    const [first, ...others] = result.filter((r) => r.part === p);
    const lengths = others.filter((r) => r.source === "heard").map((r) => r.to - r.from);
    if (first.source !== "heard" || lengths.length < 2 || first.to - first.from <= SMEARED * median(lengths)) return;
    console.warn(`  smeared from ${first.from.toFixed(2)} s, cut to its part's line length: part ${p + 1} "${first.text}"`);
    first.from = first.to - median(lengths);
  });

// A part sung again with the same words (a chorus) is sung alike each time, so its lines keep
// their places in it: each time gets a start and each line an offset from it, both medians over
// the lines heard (fitted in turn), and every line of it is put there – which evens out where
// Whisper placed a word a beat off or smeared a first line, and places a line not heard this
// time where it was heard the other times. (The teeth song repeats no part.)
/** @type {Map<string, number[]>} */
const sungAgain = new Map();
parts.forEach((lines, p) => sungAgain.set(lines.join("\n"), [...(sungAgain.get(lines.join("\n")) ?? []), p]));
for (const times of sungAgain.values()) {
  if (times.length < REPEATS) continue;
  const rows = times.map((p) => result.filter((r) => r.part === p));
  const heard = (/** @type {Line} */ r) => r.source === "heard";
  let offsets = rows[0].map((_, l) => l * period);
  /** @type {number[]} */
  let starts = [];
  for (let round = 0; round < 5; round++) {
    starts = rows.map((row) => {
      const found = row.flatMap((r, l) => (heard(r) ? [r.from - offsets[l]] : []));
      return found.length ? median(found) : Number.NaN;
    });
    offsets = offsets.map((offset, l) => {
      const found = rows.flatMap((row, t) => (heard(row[l]) && !Number.isNaN(starts[t]) ? [row[l].from - starts[t]] : []));
      return found.length ? median(found) : offset;
    });
  }
  const ends = offsets.map((offset, l) => {
    const found = rows.flatMap((row, t) => (heard(row[l]) && !Number.isNaN(starts[t]) ? [row[l].to - starts[t]] : []));
    return found.length ? median(found) : offset + period - 0.3;
  });
  rows.forEach((row, t) => {
    if (Number.isNaN(starts[t])) return;
    row.forEach((r, l) => {
      r.from = starts[t] + offsets[l];
      r.to = starts[t] + ends[l];
      if (!heard(r)) r.source = "repeat";
    });
  });
}

// A part's first line begins where its verse was measured to (with the spectrogram where Whisper
// smeared it over an intro or a break), LEAD after the verse start – a heard start only where the
// verse start was clamped to the song's beginning. (With --chunk there are no measured verse starts.)
if (chunk === null)
  parts.forEach((_, p) => {
    const first = /** @type {Line} */ (result.find((r) => r.part === p));
    const heard = first.source === "heard";
    first.from = verses[p] === 0 && heard ? Math.min(first.from, LEAD) : verses[p] + LEAD;
    if (!heard) first.to = first.from + period - 0.3;
    else first.to = Math.max(first.to, first.from + TAIL);
    if (!heard) console.warn(`  not heard (${Math.round(first.share * 100)} % of its letters), from its verse start: part ${p + 1} "${first.text}"`);
    first.source = heard ? "heard" : "verse";
  });

// Lines not heard: evenly between the known starts round them in their part (with --chunk: in the
// whole song), else a period apart.
(chunk === null ? parts.map((_, p) => p) : [null]).forEach((p) => {
  const lines = p === null ? result : result.filter((r) => r.part === p);
  const partEnd = (p === null ? songEnd : (verses[p + 1] ?? songEnd)) - 0.1;
  const known = (/** @type {Line} */ x) => x.source !== "spread";
  lines.forEach((r, l) => {
    if (known(r)) return;
    const before = lines.slice(0, l).findLastIndex(known);
    const afterRel = lines.slice(l + 1).findIndex(known);
    const after = afterRel < 0 ? -1 : l + 1 + afterRel;
    if (before < 0 && after < 0) r.from = spanStart + LEAD + l * period;
    else if (before < 0) r.from = Math.max(spanStart, lines[after].from - (after - l) * period);
    else if (after >= 0) r.from = lines[before].from + ((lines[after].from - lines[before].from) * (l - before)) / (after - before);
    else r.from = lines[before].from + (l - before) * period;
    r.from = Math.min(r.from, partEnd - 0.5);
    r.to = r.from + period - 0.3;
    console.warn(`  not heard (${Math.round(r.share * 100)} % of its letters), spread: part ${r.part + 1} "${r.text}"`);
  });
});

// With --chunk, a part begins LEAD before its first line, as a measured verse start would.
if (chunk !== null)
  parts.forEach((_, p) => {
    verses.push(Math.max(spanStart, /** @type {Line} */ (result.find((r) => r.part === p)).from - LEAD));
  });

// Each line ends before the next begins, and before its part ends. With --chunk, a line shorter
// than SHORTEST (Whisper heard only its first word: the Hindi chorus's last line, each time) lasts
// a period, as far as the next line lets it.
result.forEach((r, i) => {
  const next = result[i + 1];
  const partEnd = verses[r.part + 1] ?? songEnd;
  if (chunk !== null && r.to - r.from < SHORTEST) r.to = r.from + period - 0.3;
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
  const heardIn = firstOfPart ? ` heard in ${{ alone: "the part alone", song: "the whole song", chunks: "pieces" }[hearings[r.part]]}` : "";
  console.log(
    `${firstOfPart ? `part ${r.part + 1}` : "      "}  ${l.from.toFixed(2).padStart(6)}–${l.to.toFixed(2).padStart(6)}  ${r.source.padEnd(6)} ${String(Math.round(r.share * 100)).padStart(3)} %${firstOfPart ? `  (+${(l.from - verses[r.part]).toFixed(2)} after verse start,${heardIn})` : ""}  ${r.text}${warn.length ? `  <- ${warn.join(", ")}` : ""}`,
  );
});
const count = (/** @type {Line["source"]} */ source) => result.filter((r) => r.source === source).length;
console.log(
  `written ${out}: ${count("heard")} of ${result.length} lines heard, ${count("verse")} from their verse start only, ${count("repeat")} from the other times their part is sung, ${count("spread")} spread${odd ? `, ${odd} odd` : ""}`,
);
