import type { SaidLine } from "../captions";

// The German five-minute Tidy-Up Song („Aufräumzeit“, `src/content/songDrafts.ts`) line by line, as Suno sang it in
// `src/games/timer/musik/musik-aufraeumzeit-5-de.mp3`: each line's first word to its last, in seconds of the file, from
// Suno's own lyrics alignment of the clip (`eb9f61dd`, the woman's take chosen for the video, 30 November 2026). The video's subtitles (.srt) are made from them.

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
  { from: 15.18, to: 18.08, text: "Aufräumzeit! Aufräumzeit!" },
  { from: 18.33, to: 20.41, text: "Was liegt denn da herum?" },
  { from: 21.91, to: 24.65, text: "Jedes Ding hat seinen Platz –" },
  { from: 25.28, to: 27.51, text: "Achtung, fertig – los!" },
  ...chorus("Noch fünf Minuten", [33.23, 36.49, 39.76, 43.29], 45.77),
  ...verse(
    [
      "Eins liegt hier und eins liegt dort,",
      "husch, husch, husch, und schon ist's fort!",
      "Jedes Ding will heim, ganz schnell –",
      "bring es hin, zur rechten Stell'!",
    ],
    [50.47, 53.72, 57.19, 60.45],
    63.25,
  ),
  ...chorus("Noch fünf Minuten", [66.81, 70.09, 73.28, 76.8], 79.14),
  ...chorus("Noch vier Minuten", [93.62, 96.89, 100.09, 103.58], 105.91),
  ...verse(
    ["Große Sachen, kleine Sachen,", "aufheben und weiterlachen!", "Trag es hin, eins, zwei und drei,", "flinke Hände sind dabei!"],
    [107.4, 110.79, 114.03, 117.36],
    120.06,
  ),
  ...chorus("Noch vier Minuten", [123.68, 126.96, 130.16, 133.6], 135.93),
  ...chorus("Noch drei Minuten", [150.34, 153.53, 156.72, 160.22], 162.52),
  ...verse(
    ["Guck in Ecken, guck ganz tief,", "unters Bett, ob da was schlief!", "Ist da noch was, groß und klein?", "Bring es heim und räum es ein!"],
    [163.99, 167.32, 170.67, 173.89],
    176.59,
  ),
  ...chorus("Noch drei Minuten", [180.11, 183.3, 186.47, 189.98], 192.27),
  ...chorus("Noch zwei Minuten", [206.5, 209.69, 212.79, 216.23], 218.57),
  ...verse(
    ["Guck, der Boden kommt heraus,", "Platz zum Spielen, Platz im Haus!", "Weiter, weiter, hopp, hopp, hopp,", "flitzen, tragen, ohne Stopp!"],
    [220.0, 223.3, 226.56, 229.76],
    232.52,
  ),
  ...chorus("Noch zwei Minuten", [236.03, 239.23, 242.37, 245.82], 248.1),
  ...chorus("Noch eine Minute", [268.8, 271.93, 274.72, 278.54], 282.49),
  ...verse(
    ["Fast geschafft, nur noch ein Stück,", "die letzten Sachen – zack, zurück!", "Flinke Hände, Zimmer hell,", "alles da, und das ging schnell!"],
    [285.45, 288.62, 291.99, 295.35],
    298.11,
  ),
  ...chorus("Noch eine Minute", [301.44, 304.66, 307.43, 311.2], 315.25),
  { from: 318.17, to: 321.05, text: "Fünf, vier, drei, zwei, eins –" },
  { from: 321.28, to: 322.72, text: "Geschafft! Geschafft!" },
  { from: 322.88, to: 324.06, text: "Wir sind so weit," },
  { from: 324.17, to: 325.13, text: "alles daheim –" },
  { from: 325.52, to: 328.64, text: "vorbei die Aufräumzeit!" },
];

/** A subtitle stays on screen at least this long, and a little after its line is sung, so it can be read. */
const HOLD_SECONDS = 1.2;

/** The sung lines as subtitles of a video in which the song starts `offset` seconds in. */
export function sungLines(offset: number): SaidLine[] {
  return SUNG_LINES.map((line) => ({ at: offset + line.from, seconds: Math.max(line.to - line.from, 0) + HOLD_SECONDS, text: line.text }));
}
