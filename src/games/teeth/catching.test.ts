import { describe, expect, test } from "bun:test";
import { ARRIVE_EARLY_MS, brushStopAt, catchTimes, LEAVE_AFTER_MS } from "./catching";
import { SUNG_LANGUAGES, sungSteps } from "./music";
import { STEPS } from "./steps";

const BEAT_MS = 60000 / 112;

describe("each monster dissolves right before the brush moves on", () => {
  for (const language of SUNG_LANGUAGES) {
    const starts = sungSteps(language);
    STEPS.forEach((step, k) => {
      const length = starts[k + 1] - starts[k];
      const n = step.teeth.length;
      const times = catchTimes(n, length);

      test(`${language} ${step.id}: the brush lies on each monster from before its catch until after it`, () => {
        times.forEach((t, i) => {
          expect(brushStopAt(t - ARRIVE_EARLY_MS, n, length)).toBe(i);
          expect(brushStopAt(t + LEAVE_AFTER_MS, n, length)).toBe(i);
        });
      });

      test(`${language} ${step.id}: the brush scrubs on a monster first, and moves on right after it dissolves`, () => {
        times.forEach((t, i) => {
          if (i === n - 1) return;
          // The brush arrived on it at least half of the time since it left the one before (the rest is the glide).
          const since = i === 0 ? t : t - times[i - 1] - LEAVE_AFTER_MS;
          expect(brushStopAt(t - since / 2 + 1, n, length)).toBe(i);
          // …and leaves it at once after its catch.
          expect(brushStopAt(t + LEAVE_AFTER_MS + 50, n, length)).toBeGreaterThan(i);
        });
      });

      test(`${language} ${step.id}: catches come in order, after the monsters grew in, and a beat after the last lies in the step`, () => {
        expect(times).toHaveLength(n);
        expect(times[0]).toBeGreaterThanOrEqual(Math.min(2 * BEAT_MS, length / 3));
        for (let i = 1; i < n; i++) expect(times[i]).toBeGreaterThan(times[i - 1] + ARRIVE_EARLY_MS);
        expect(times[n - 1] + BEAT_MS).toBeLessThanOrEqual(length + 1e-6);
      });

      test(`${language} ${step.id}: the brush only moves on, never back`, () => {
        let last = 0;
        for (let ms = 0; ms <= length; ms += 50) {
          const at = brushStopAt(ms, n, length);
          expect(at).toBeGreaterThanOrEqual(last);
          expect(at).toBeLessThanOrEqual(n - 1);
          last = at;
        }
      });
    });
  }
});
