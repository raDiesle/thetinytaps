import type { SaidLine } from "../captions";

// The German five-minute Tidy-Up Song („Aufräumzeit“, `src/content/songDrafts.ts`) line by line, as Suno sang it in
// `src/games/timer/musik/musik-aufraeumzeit-5-de.mp3`: each line's first word to its last, in seconds of the file, from
// Suno's own lyrics alignment of the clip (30 November 2026). The video's subtitles (.srt) are made from them.

/** A sung line: from `from` to `to` seconds of the song. */
interface Sung {
  from: number;
  to: number;
  text: string;
}

/** The chorus of a block: its four lines, the third naming the minutes left. */
const chorus = (left: string, starts: readonly number[], end: number): Sung[] =>
  ["Heb es auf und räum es ein,", "flinke Hände, groß und klein!", `${left} auf der Uhr –`, "wir sind schneller, schau doch nur!"].map((text, i) => ({
    from: starts[i]!,
    to: starts[i + 1] ?? end,
    text,
  }));

/** A verse: four lines from `starts`, the last ending at `end`. */
const verse = (lines: readonly string[], starts: readonly number[], end: number): Sung[] =>
  lines.map((text, i) => ({ from: starts[i]!, to: starts[i + 1] ?? end, text }));

/** Every sung line of the German five-minute song, in order. */
export const SUNG_LINES: readonly Sung[] = [
  { from: 12.49, to: 17.34, text: "Aufräumzeit! Aufräumzeit!" },
  { from: 18.93, to: 21.28, text: "Was liegt denn da herum?" },
  { from: 22.37, to: 24.93, text: "Jedes Ding hat seinen Platz –" },
  { from: 26.28, to: 28.59, text: "Achtung, fertig – los!" },
  ...chorus("Noch fünf Minuten", [30.95, 34.28, 37.64, 41.1], 43.64),
  ...verse(
    [
      "Eins liegt hier und eins liegt dort,",
      "husch, husch, husch, und schon ist's fort!",
      "Jedes Ding will heim, ganz schnell –",
      "bring es hin, zur rechten Stell'!",
    ],
    [48.53, 51.86, 55.4, 58.75],
    61.63,
  ),
  ...chorus("Noch fünf Minuten", [63.5, 66.83, 70.19, 73.6], 76.12),
  ...chorus("Noch vier Minuten", [90.93, 94.22, 97.55, 101.02], 103.45),
  ...verse(
    ["Große Sachen, kleine Sachen,", "aufheben und weiterlachen!", "Trag es hin, eins, zwei und drei,", "flinke Hände sind dabei!"],
    [104.96, 108.43, 111.79, 115.15],
    117.94,
  ),
  ...chorus("Noch vier Minuten", [119.89, 123.17, 126.48, 129.93], 132.41),
  ...chorus("Noch drei Minuten", [147.02, 150.29, 153.53, 156.96], 159.39),
  ...verse(
    ["Guck in Ecken, guck ganz tief,", "unters Bett, ob da was schlief!", "Ist da noch was, groß und klein?", "Bring es heim und räum es ein!"],
    [160.91, 164.33, 167.68, 170.98],
    173.71,
  ),
  ...chorus("Noch drei Minuten", [175.57, 178.86, 182.09, 185.48], 187.91),
  ...chorus("Noch zwei Minuten", [189.01, 192.22, 195.48, 198.84], 201.29),
  ...verse(
    ["Guck, der Boden kommt heraus,", "Platz zum Spielen, Platz im Haus!", "Weiter, weiter, hopp, hopp, hopp,", "flitzen, tragen, ohne Stopp!"],
    [202.77, 206.12, 209.46, 212.68],
    215.47,
  ),
  ...chorus("Noch zwei Minuten", [217.32, 220.61, 223.79, 227.15], 229.74),
  ...chorus("Noch eine Minute", [243.92, 247.1, 250.11, 253.64], 256.08),
  ...verse(
    ["Fast geschafft, nur noch ein Stück,", "die letzten Sachen – zack, zurück!", "Flinke Hände, Zimmer hell,", "alles da, und das ging schnell!"],
    [257.5, 260.66, 264.05, 267.47],
    270.23,
  ),
  ...chorus("Noch eine Minute", [271.97, 275.17, 278.12, 281.65], 284.07),
  { from: 288.82, to: 291.9, text: "Fünf, vier, drei, zwei, eins –" },
  { from: 294.4, to: 298.4, text: "Geschafft! Geschafft!" },
  { from: 300.62, to: 301.69, text: "Wir sind so weit," },
  { from: 303.89, to: 304.93, text: "alles daheim –" },
  { from: 306.07, to: 309.08, text: "vorbei die Aufräumzeit!" },
];

/** A subtitle stays on screen at least this long, and a little after its line is sung, so it can be read. */
const HOLD_SECONDS = 1.2;

/** The sung lines as subtitles of a video in which the song starts `offset` seconds in. */
export function sungLines(offset: number): SaidLine[] {
  return SUNG_LINES.map((line) => ({ at: offset + line.from, seconds: Math.max(line.to - line.from, 0) + HOLD_SECONDS, text: line.text }));
}
