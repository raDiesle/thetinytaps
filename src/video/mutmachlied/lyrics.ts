import type { SaidLine } from "../captions";
import ar from "./sung/sung-ar.json";
import de from "./sung/sung-de.json";
import en from "./sung/sung-en.json";
import es from "./sung/sung-es.json";
import hi from "./sung/sung-hi.json";
import ru from "./sung/sung-ru.json";
import zh from "./sung/sung-zh.json";
import type { SongLanguage } from "./timeline";

// The Mutmach-Lied „Komm in den Arm“ line by line in each language, as Suno sang it in the take named in
// `src/content/feelingSongDrafts.ts` (`takes`, the file `src/games/encourage/musik/musik-mutmach-<language>.mp3`): each
// line's first word to its last, in seconds of the file, from Suno's own lyrics alignment of that clip
// (`audio-lyrics-alignment`, 8 December 2026) – Chinese, Hindi and Arabic too, whose files wait for their download. A
// syllable the aligner placed far past its line (Hindi's last „ो“ of the second and third chorus) is left to the line it
// belongs to. The video's subtitles (.srt) are made from them, and its pictures turn by them.

/** A sung line: from `from` to `to` seconds of the song. */
export interface Sung {
  from: number;
  to: number;
  text: string;
}

/** Every sung line of each language's song, in order: chorus, verse 1, chorus, verse 2, chorus, verse 3, chorus, outro. */
export const SUNG_LINES: Record<SongLanguage, readonly Sung[]> = { de, en, zh, hi, es, ar, ru };

/** A subtitle stays on screen at least this long, and a little after its line is sung, so it can be read. */
const HOLD_SECONDS = 1.2;

/** The lines sung in `language` as subtitles of a video in which the song starts `offset` seconds in; none runs into the next. */
export function sungLines(language: SongLanguage, offset: number): SaidLine[] {
  const lines = SUNG_LINES[language];
  return lines.map((line, i) => {
    const next = lines[i + 1]?.from ?? Number.POSITIVE_INFINITY;
    return { at: offset + line.from, seconds: Math.min(Math.max(line.to - line.from, 0) + HOLD_SECONDS, next - line.from), text: line.text };
  });
}
