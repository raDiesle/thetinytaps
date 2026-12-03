import type { SaidLine } from "../captions";
import ar from "./sung/sung-ar.json";
import de from "./sung/sung-de.json";
import en from "./sung/sung-en.json";
import es from "./sung/sung-es.json";
import hi from "./sung/sung-hi.json";
import ru from "./sung/sung-ru.json";
import zh from "./sung/sung-zh.json";
import type { VideoLanguage } from "./timeline";

// The five-minute Tidy-Up Song line by line in each language, as Suno sang it in
// `src/games/timer/musik/musik-aufraeumzeit-5-<language>.mp3`: each line's first word to its last, in seconds of the
// file, from Suno's own lyrics alignment of the clip named in that folder's README (Russian: of each piece it was built
// from, added to where it was continued). The video's subtitles (.srt) are made from them, in the video's language.

/** A sung line: from `from` to `to` seconds of the song. */
export interface Sung {
  from: number;
  to: number;
  text: string;
}

/** Every sung line of each language's song, in order. */
export const SUNG_LINES: Record<VideoLanguage, readonly Sung[]> = { de, en, zh, hi, es, ar, ru };

/** A subtitle stays on screen at least this long, and a little after its line is sung, so it can be read. */
const HOLD_SECONDS = 1.2;

/** The lines sung in `language` as subtitles of a video in which the song starts `offset` seconds in. */
export function sungLines(language: VideoLanguage, offset: number): SaidLine[] {
  return SUNG_LINES[language].map((line) => ({ at: offset + line.from, seconds: Math.max(line.to - line.from, 0) + HOLD_SECONDS, text: line.text }));
}
