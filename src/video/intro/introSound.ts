import { schedulePinboardSound } from "../outro/outroSound";
import { knock, rush } from "../sound";
import { BOOK_BEATS } from "./bookIntro";

// The intro's sound on its own time line, from the notes and noise of `../sound.ts`.

/**
 * Lays the intro's sound onto `ac`, starting at `at` seconds of its clock, into `out`: while the cover stands, the same
 * as the outro's sheet (`schedulePinboardSound`: three bell notes, the paws patting, a warm chord, the stamp's thud), so
 * both videos sound alike; then the cover turning over as the app's page-turn – the video's own sound follows at once.
 */
export function scheduleIntroSound(ac: BaseAudioContext, out: AudioNode, at: number) {
  schedulePinboardSound(ac, out, at);
  const s = (seconds: number) => at + seconds;
  const [from, to] = BOOK_BEATS.open;
  const open = to - from;
  rush(ac, out, s(from), open * 0.55, 900, 3200, 0.1, 0.6);
  rush(ac, out, s(from + open * 0.45), open * 0.4, 2600, 1200, 0.07, 0.8);
  knock(ac, out, s(from + open * 0.88), 160, 90, 0.22);
}

/** The last moment the intro's page-turn still sounds, in seconds from its start: before the video's own sound. */
export const INTRO_SOUND_END = BOOK_BEATS.open[0] + (BOOK_BEATS.open[1] - BOOK_BEATS.open[0]) * 0.88 + 0.3;
