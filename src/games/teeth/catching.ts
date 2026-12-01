/**
 * When the brush catches each monster of a step, and where the brush is meanwhile: one timetable for both, so a monster
 * is squeezed the moment the brush lies on it (user feedback, December 2026: the squeeze came when the brush was already
 * a third of the way on to the next tooth, over a second late on the molars). The brush glides to a monster, holds on it
 * while it is squeezed and scrubs on there, then glides on to the next.
 */

const BEAT_MS = 60000 / 112;
/** Before the first catch: the step's monsters have grown in (`teeth-monster-grow`, two beats) and the brush has turned into place. */
export const FIRST_CATCH_MS = 2 * BEAT_MS;
/** After the last catch, so its dissolve (`teeth-monster-dissolve`, three beats) ends before the step's monsters go. */
const LAST_LEFT_MS = 3 * BEAT_MS;
/** A short step leaves less after the last catch, but at least the squeeze's beat. */
const LAST_LEFT_MIN_MS = BEAT_MS;
/** A short step's catches stand at least this far apart where it can, taking it from the time after the last one. */
const MIN_GAP_MS = 800;
/**
 * The brush's target arrives this long before the catch: its layer glides there by a CSS transition (`.brush-layer`,
 * 0.4 s ease-out) and the clock ticks every 200 ms, so the brush seen on the screen lies on the monster as it is squeezed.
 */
export const ARRIVE_EARLY_MS = 250;
/** The glide from one monster to the next takes at most this long; the rest of the time between them the brush holds. */
const GLIDE_MAX_MS = 1200;

/** When the brush catches each of a step's `n` monsters (in the order it visits them), in ms from the step's start. */
export function catchTimes(n: number, lengthMs: number): number[] {
  if (n <= 0) return [];
  const first = Math.min(FIRST_CATCH_MS, lengthMs / 3);
  if (n === 1) return [first];
  const after = Math.max(LAST_LEFT_MIN_MS, Math.min(LAST_LEFT_MS, lengthMs - first - (n - 1) * MIN_GAP_MS));
  const gap = Math.max(0, lengthMs - first - after) / (n - 1);
  return Array.from({ length: n }, (_, i) => first + i * gap);
}

/**
 * Where the brush is `ms` into a step of `n` monsters: 1 lies on the second monster's tooth, 1.5 half way from it to
 * the third. It lies on the first from the start, glides to each next one so it arrives `ARRIVE_EARLY_MS` before its
 * catch, and holds there until it glides on.
 */
export function brushStopAt(ms: number, n: number, lengthMs: number): number {
  const times = catchTimes(n, lengthMs);
  for (let i = 1; i < times.length; i++) {
    const arrive = times[i] - ARRIVE_EARLY_MS;
    if (ms >= arrive) continue;
    const glide = Math.min(GLIDE_MAX_MS, (times[i] - times[i - 1] - ARRIVE_EARLY_MS) / 2);
    const leave = arrive - glide;
    return ms <= leave ? i - 1 : i - 1 + (ms - leave) / glide;
  }
  return Math.max(0, times.length - 1);
}
