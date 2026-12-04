import type { SaidLine } from "../captions";
import ar from "./sung/sung-ar.json";
import de from "./sung/sung-de.json";
import en from "./sung/sung-en.json";
import es from "./sung/sung-es.json";
import hi from "./sung/sung-hi.json";
import ru from "./sung/sung-ru.json";
import zh from "./sung/sung-zh.json";
import type { VideoLanguage } from "./timeline";

// The Brush Your Teeth Song line by line in each language, as Suno sang it in
// `src/games/teeth/musik/musik-zaehneputzen-lied-<language>.mp3`: each line's first word to its last, in seconds of the
// file, found by `scripts/song-lines.mjs` – the lyrics of `suno-lied.md` matched against what Whisper hears in each
// verse (December 2026; where it heard too little, a line is spread between its neighbours). The video's subtitles
// (.srt) are made from them, in the video's language.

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

/** The lines sung in `language` as subtitles of a video in which the song's file starts `offset` seconds in. */
export function sungLines(language: VideoLanguage, offset: number): SaidLine[] {
  return SUNG_LINES[language].map((line) => ({ at: offset + line.from, seconds: Math.max(line.to - line.from, 0) + HOLD_SECONDS, text: line.text.trim() }));
}
