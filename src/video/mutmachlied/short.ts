// The Mutmach-Lied's Short (P-10, the channel's first, 8 December 2026): the chorus alone, upright for YouTube Shorts,
// in each language whose song is there – „I love you as you are … so glad that you are here“ with the poster's hug and
// glad pictures, as the long video shows them while the chorus is sung. No intro's book and no pin board: a Short is
// watched in a loop, so it starts a breath before the first word and ends after the chorus's last one, the song fading
// out while the first picture fades back in over the last – the end runs into the start. The site's name stays small
// above the picture and its address below it the whole time (Y-05). Every second of it comes from the numbers here,
// like the long video's.

import { SONG_PARTS } from "@/games/encourage/song";
import type { SentenceId } from "@/games/encourage/content";
import { SUNG_LINES, sungLines } from "./lyrics";
import { FADE_SECONDS, pictureShows, type Shown, SONG_SECONDS, type SongLanguage, VIDEO_LANGUAGES } from "./timeline";
import type { SaidLine } from "../captions";

/** The chorus is the song's first four lines (chorus, verse, chorus … – `SONG_PARTS`). */
export const CHORUS_LINES = 4;

/** How long before the chorus's first word the Short starts: a breath of the music, never a long intro. */
export const LEAD_IN = 1;

/** How long the song rings on after the chorus's last word, at most: it stops before the verse's first word. */
export const RING_OUT = 1.6;

/** The Short ends at least this long before the verse's first word, so not a sound of it is heard. */
export const BEFORE_VERSE = 0.15;

/** How long the song takes to come in at the start (a breath, so the cut into the music is never heard). */
export const FADE_IN = 0.3;

/** How long the song takes to fade out at the end, while the first picture fades back in. */
export const FADE_OUT = FADE_SECONDS;

/** A Short is at most this long on YouTube (three minutes since October 2024); ours stays far below it. */
export const SHORT_LIMIT = 180;

/** One language's Short: the stretch of the song it plays and its pictures, in seconds of the Short. */
export interface EncourageShort {
  language: SongLanguage;
  /** Where in the song's file it starts and ends. */
  songFrom: number;
  songUntil: number;
  /** The whole Short, in seconds. */
  seconds: number;
  /** The pictures in order, in seconds of the Short: the first again at the end, fading in as the song fades out. */
  shows: readonly Shown[];
}

const made = new Map<SongLanguage, EncourageShort>();

/** The Short in `language`; it throws where that language's song is missing (as `encourageVideo` does). */
export function encourageShort(language: SongLanguage): EncourageShort {
  const known = made.get(language);
  if (known) return known;
  if (!VIDEO_LANGUAGES.includes(language) || SONG_SECONDS[language] === undefined) throw new Error(`The Mutmach-Lied in „${language}“ is missing.`);
  const lines = SUNG_LINES[language];
  const verse = SONG_PARTS[language]![1]!;
  const songFrom = Math.max(0, lines[0]!.from - LEAD_IN);
  const songUntil = Math.min(lines[CHORUS_LINES - 1]!.to + RING_OUT, verse - BEFORE_VERSE);
  const seconds = songUntil - songFrom;
  // The long video's pictures for the chorus's lines (its turns and holds), moved to the Short's start – never the
  // verse's, which turns in a moment before its first word, inside the Short's last second.
  const along = pictureShows(language).filter((show) => show.from <= lines[CHORUS_LINES - 1]!.from);
  const shows: Shown[] = along.map((show) => ({ id: show.id, from: Math.max(0, show.from - songFrom) }));
  // Two pictures both starting at 0: only the later one is seen.
  while (shows.length > 1 && shows[1]!.from === 0) shows.shift();
  const first: SentenceId = shows[0]!.id;
  if (shows.at(-1)!.id !== first) shows.push({ id: first, from: seconds - FADE_OUT });
  const short = { language, songFrom, songUntil, seconds, shows };
  made.set(language, short);
  return short;
}

/** The chorus's lines as the Short's subtitles, timed in the Short; none runs past its end. */
export function shortLines(short: EncourageShort): SaidLine[] {
  return sungLines(short.language, -short.songFrom)
    .slice(0, CHORUS_LINES)
    .map((line) => ({ ...line, seconds: Math.min(line.seconds, short.seconds - line.at) }));
}

/** The Short's name, for the tool and in its files' names. */
export const SHORT_NAME = "mutmachlied-short";
