/** A sound of a prelude part: it plays when the brushing clock passes `at` ms after the part's start. */
export interface Cue {
  at: number;
  /**
   * Plays it; `late` is how many ms after `at` the clock's tick found it (up to a tick, 80 ms), so a sound that must
   * fall exactly on a beat (the lion's count-in and roars) is cued a moment early and waits the rest itself.
   */
  play: (late: number) => void;
}
