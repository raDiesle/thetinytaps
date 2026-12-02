/**
 * When the brush catches each monster of a step, and where the brush is meanwhile: one timetable for both. The brush
 * glides to a monster, scrubs on it, and only right before it glides on to the next does the monster dissolve (user
 * feedback, December 2026: dissolving the moment the brush arrived, the monsters went too fast; before that they went
 * when the brush was already a third of the way on to the next tooth, over a second late on the molars).
 */

const BEAT_MS = 60000 / 112;
/** The first catch comes no earlier: the step's monsters have grown in (`teeth-monster-grow`, two beats) and the brush has turned into place. */
export const FIRST_CATCH_MS = 2 * BEAT_MS;
/** After the last catch, so its dissolve (`teeth-monster-dissolve`, two beats) and its grains end before the step's monsters go. */
const LAST_LEFT_MS = 3 * BEAT_MS;
/** A short step leaves less after the last catch, but at least a beat. */
const LAST_LEFT_MIN_MS = BEAT_MS;
/** A short step's catches stand at least this far apart where it can, taking it from the time after the last one. */
const MIN_GAP_MS = 800;
/**
 * The brush's target lies on a monster at least this long before its catch: its layer glides there by a CSS transition
 * (`.brush-layer`, 0.4 s ease-out) and the clock ticks every 200 ms, so the brush seen on the screen lies on the monster
 * as it dissolves.
 */
export const ARRIVE_EARLY_MS = 250;
/** The brush starts gliding on this long after a catch: the monster dissolves right before it goes, while it still lies there. */
export const LEAVE_AFTER_MS = 300;
/** The glide from one monster to the next takes at most this long; the rest of the time between them the brush scrubs. */
const GLIDE_MAX_MS = 800;

/**
 * When the brush catches each of a step's `n` monsters (in the order it visits them), in ms from the step's start:
 * each at the end of its share of the step, so the brush scrubs on it first.
 */
export function catchTimes(n: number, lengthMs: number): number[] {
  if (n <= 0) return [];
  const earliest = Math.min(FIRST_CATCH_MS, lengthMs / 3);
  const after = Math.max(LAST_LEFT_MIN_MS, Math.min(LAST_LEFT_MS, lengthMs - earliest - (n - 1) * MIN_GAP_MS));
  const last = lengthMs - after;
  const first = Math.min(last, Math.max(earliest, last / n));
  if (n === 1) return [last];
  const gap = (last - first) / (n - 1);
  return Array.from({ length: n }, (_, i) => first + i * gap);
}

/**
 * Where the brush is `ms` into a step of `n` monsters: 1 lies on the second monster's tooth, 1.5 half way from it to
 * the third. It lies on the first from the start, holds on each until `LEAVE_AFTER_MS` after its catch, then glides to
 * the next.
 */
export function brushStopAt(ms: number, n: number, lengthMs: number): number {
  const times = catchTimes(n, lengthMs);
  for (let i = 1; i < times.length; i++) {
    const leave = times[i - 1] + LEAVE_AFTER_MS;
    if (ms <= leave) return i - 1;
    const glide = Math.min(GLIDE_MAX_MS, (times[i] - leave) / 2);
    if (ms < leave + glide) return i - 1 + (ms - leave) / glide;
  }
  return Math.max(0, times.length - 1);
}
