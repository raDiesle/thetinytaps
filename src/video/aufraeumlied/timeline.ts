// The first whole YouTube video (Y-36, user request, 30 November 2026: „das erste YouTube-Video für Aufräumen,
// 5 Minuten, auf Deutsch, vollständig“): the intro, then the Timer's Tidy-Up Song room tidied along the German
// five-minute song, then the pin board. Every part is placed here in seconds of the video, so the frame at any second
// and the sound under it come from the same numbers.

import { measuredTimeline, type SongTimeline } from "@/games/timer/tidySong";
import { tidySong } from "@/games/timer/tidySongFiles";
import type { Chapter } from "../captions";
import { BOOK_INTRO_SECONDS } from "../intro/bookIntro";
import { PINBOARD_SECONDS } from "../outro/pinboard";

/** The song the room follows: the German five minutes. */
export const SONG = (() => {
  const song = tidySong(5, "de");
  if (!song || song.file !== "musik-aufraeumzeit-5-de.mp3") throw new Error("The German five-minute Tidy-Up Song is missing.");
  return song;
})();

/** Where its parts lie, in ms of the song. */
export const ROOM_TIMELINE: SongTimeline = measuredTimeline(SONG.measured);

/** Length of the song's file in seconds (ffprobe, 30 November 2026): it rings out this long after its start. */
export const SONG_SECONDS = 331.56;

/** The room begins as the intro's book lies open, its first page filling the picture, and the song with it. */
export const ROOM_START = BOOK_INTRO_SECONDS;

/** The pin board begins as the song has rung out. */
export const OUTRO_START = ROOM_START + SONG_SECONDS;

/** The whole video, in seconds. */
export const VIDEO_SECONDS = OUTRO_START + PINBOARD_SECONDS;

/** How long the paper takes to fade into the pin board and out of it. */
export const SEAM_SECONDS = 0.5;

/** The book's paper, which the pin board starts from. */
export const PAPER = "#fffaf0";

/** Where the video is at second `t`: its part and the second within it. */
export type VideoPart = { part: "intro"; t: number } | { part: "room"; t: number } | { part: "outro"; t: number };

/** The part shown at second `t` of the video. */
export function partAt(t: number): VideoPart {
  if (t < ROOM_START) return { part: "intro", t };
  if (t < OUTRO_START) return { part: "room", t: t - ROOM_START };
  return { part: "outro", t: Math.min(t - OUTRO_START, PINBOARD_SECONDS) };
}

/**
 * How much of the paper lies over the picture at second `t` (0–1): rising into the pin board's seam and falling out of
 * it, so the room fades through the book's paper into it instead of cutting. Between the intro and the room there is
 * none: the book's first page already is the room's first frame, and the song starts as it opens (user request,
 * 1 December 2026: no screen between the book and the video).
 */
export function paperAt(t: number): number {
  const d = Math.abs(t - OUTRO_START);
  return d < SEAM_SECONDS ? 1 - d / SEAM_SECONDS : 0;
}

/** A second of the song as a second of the video. */
export const songToVideo = (songSecond: number) => ROOM_START + songSecond;

/**
 * The video's chapters (YouTube's description): the start, each place the song tidies with the minutes it sings, the
 * count and „Geschafft!“, and the pin board – names a parent looks for, each at least ten seconds long.
 */
export function chapters(): Chapter[] {
  const blocks = SONG.measured.blocks;
  const places = ["Spielzeugkiste", "Ballkorb", "Puppenbett", "Spielzeuggarage", "Bücherregal"];
  const left = ["noch 5 Minuten", "noch 4 Minuten", "noch 3 Minuten", "noch 2 Minuten", "noch 1 Minute"];
  return [
    { at: 0, title: "Aufräumzeit! – los geht's" },
    ...blocks.map((block, i) => ({ at: songToVideo(block.chorus), title: `${places[i]} – ${left[i]}` })),
    { at: songToVideo(SONG.measured.countdown), title: "5, 4, 3, 2, 1 – geschafft!" },
    { at: OUTRO_START, title: "Little Steps to Grow" },
  ];
}
