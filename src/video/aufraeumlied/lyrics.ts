import type { SaidLine } from "../captions";
import ar from "./sung/sung-ar.json";
import de from "./sung/sung-de.json";
import en from "./sung/sung-en.json";
import es from "./sung/sung-es.json";
import hi from "./sung/sung-hi.json";
import ru from "./sung/sung-ru.json";
import zh from "./sung/sung-zh.json";
import ar10 from "./sung/sung-10-ar.json";
import de10 from "./sung/sung-10-de.json";
import en10 from "./sung/sung-10-en.json";
import es10 from "./sung/sung-10-es.json";
import hi10 from "./sung/sung-10-hi.json";
import ru10 from "./sung/sung-10-ru.json";
import zh10 from "./sung/sung-10-zh.json";
import type { SongVersion } from "@/games/timer/tidySong";
import type { VideoLanguage } from "./timeline";

// The Tidy-Up Song line by line in each language, as Suno sang it in
// `src/games/timer/musik/musik-aufraeumzeit-<5|10>-<language>.mp3`: each line's first word to its last, in seconds of
// the file, from Suno's own lyrics alignment of the clip named in that folder's README (where a song was built in
// pieces: of each piece, added to where it was continued) – the five minutes in `sung-<language>.json`, the ten in
// `sung-10-<language>.json`. The video's subtitles (.srt) are made from them, in the video's language.

/** A sung line: from `from` to `to` seconds of the song. */
export interface Sung {
  from: number;
  to: number;
  text: string;
}

/** Every sung line of each language's five-minute song, in order. */
export const SUNG_LINES: Record<VideoLanguage, readonly Sung[]> = { de, en, zh, hi, es, ar, ru };

/** Every sung line of each language's ten-minute song, in order. */
export const SUNG_LINES_10: Record<VideoLanguage, readonly Sung[]> = { de: de10, en: en10, zh: zh10, hi: hi10, es: es10, ar: ar10, ru: ru10 };

/** The sung lines of a version's song in `language`. */
export const sungOf = (language: VideoLanguage, minutes: SongVersion = 5) => (minutes === 10 ? SUNG_LINES_10 : SUNG_LINES)[language];

/** A subtitle stays on screen at least this long, and a little after its line is sung, so it can be read. */
const HOLD_SECONDS = 1.2;

/** The lines sung in `language` (of its `minutes`' song) as subtitles of a video in which the song starts `offset` seconds in. */
export function sungLines(language: VideoLanguage, offset: number, minutes: SongVersion = 5): SaidLine[] {
  return sungOf(language, minutes).map((line) => ({ at: offset + line.from, seconds: Math.max(line.to - line.from, 0) + HOLD_SECONDS, text: line.text }));
}
