import type { SaidLine } from "../captions";
import ar from "./sung/sung-ar.json";
import de from "./sung/sung-de.json";
import en from "./sung/sung-en.json";
import es from "./sung/sung-es.json";
import hi from "./sung/sung-hi.json";
import ru from "./sung/sung-ru.json";
import zh from "./sung/sung-zh.json";
import { type PottyVideo, storyToVideo, type VideoLanguage } from "./timeline";

// The potty's waiting song line by line in each language, as Suno sang it in
// `src/games/potty/musik/musik-toepfchen-warten-<language>.mp3`: each line's first word to its last, in seconds of the
// file, found by `scripts/song-lines.mjs` – the lyrics of `musik/suno-lied.md` matched against what Whisper hears
// (December 2026). The video's subtitles (.srt) are made from them, in the video's language.

/** A sung line: from `from` to `to` seconds of the song's file. */
export interface Sung {
  from: number;
  to: number;
  text: string;
}

/** Every sung line of each language's song, in order. */
export const SUNG_LINES: Record<VideoLanguage, readonly Sung[]> = { de, en, zh, hi, es, ar, ru };

/** A subtitle stays on screen at least this long, and a little after its line is sung, so it can be read. */
const HOLD_SECONDS = 1.2;

/**
 * The lines sung while Tapsi sits in `video`, as subtitles at their seconds of the video: the song starts at its loop's
 * start as Tapsi sits down and goes round its repeating part, so each pass sings the lines that lie in it again.
 */
export function sungLines(video: PottyVideo): SaidLine[] {
  const { loopStart, loopEnd } = video.loop;
  const pass = loopEnd - loopStart;
  const start = storyToVideo(video.sit.at);
  const end = storyToVideo(video.sit.end);
  const lines: SaidLine[] = [];
  for (let k = 0; start + k * pass < end; k++)
    for (const line of SUNG_LINES[video.language]) {
      if (line.from < loopStart || line.from >= loopEnd) continue;
      const at = start + k * pass + line.from - loopStart;
      if (at >= end) continue;
      const seconds = Math.min(Math.max(line.to - line.from, 0) + HOLD_SECONDS, end - at);
      lines.push({ at, seconds, text: line.text.trim() });
    }
  return lines;
}
