// The route on the strip along the left edge (`.adventure-route`): each step is its number beside two grooves, its
// pause (travelling there, Tapsi showing the movement, the praise before) over the step itself (the child moving along),
// each filled as its time goes by, like Zähne putzen's bar. Here: how the steps stand – one column from top to bottom
// while each stays big enough to tap, else as few columns side by side as keep them so –, which part is playing now and
// how far each part is played.

import type { Story, StoryFrame } from "./stories/story";

/** The lowest a step (its two grooves together) may be (px): below it a finger hardly finds one. */
export const MIN_TILE = 26;
/** Room between two steps and round them inside the strip (px), as in `adventure.css`. */
export const ROUTE_GAP = 3;
export const ROUTE_PAD = 4;

/** Columns and rows for `steps` steps in a strip `height` px high (padding included). */
export function routeGrid(steps: number, height: number) {
  const fit = Math.max(1, Math.floor((height - 2 * ROUTE_PAD + ROUTE_GAP) / (MIN_TILE + ROUTE_GAP)));
  const cols = Math.max(1, Math.ceil(steps / fit));
  return { cols, rows: Math.ceil(steps / cols) };
}

/**
 * The part of the route playing in a frame, counted along it: `2 * step` is the pause before step `step` (the opening,
 * the praise of the step before, travelling there and Tapsi showing the movement alone – nothing for the child to
 * do), `2 * step + 1` the step itself (the child moves along), and `2 * steps` the end, after the last step's praise.
 */
export function routePhase(f: Pick<StoryFrame, "step" | "act" | "praise" | "opening">) {
  if (f.opening !== null || f.act < 0) return 2 * f.step;
  if (f.praise < 0) return 2 * f.step + 1;
  return 2 * (f.step + 1);
}

/** How a part of the route shows at `phase` (`routePhase`): played, playing now, or still to come. */
export const phaseState = (part: number, phase: number) => (part < phase ? "done" : part === phase ? "now" : "next");

/**
 * Where each part of the route begins and ends in the story's time (seconds, opening included): part `p` runs from
 * `bounds[p]` to `bounds[p + 1]` – the same parts as `routePhase`, the end after the last praise left out.
 */
export function routeBounds(story: Pick<Story, "opening" | "sequence" | "lead" | "demo" | "praise">) {
  const bounds = [0];
  let start = story.opening?.seconds ?? 0;
  story.sequence.steps.forEach((step, i) => {
    const length = step.seconds + story.demo[i];
    bounds.push(start + story.lead[i], start + length - story.praise[i]);
    start += length;
  });
  return bounds;
}

/** How much of part `part` is played at `time` seconds, 0 to 1 (`routeBounds`). */
export function partPlayed(bounds: number[], part: number, time: number) {
  const from = bounds[part];
  const to = bounds[part + 1];
  return to > from ? Math.min(1, Math.max(0, (time - from) / (to - from))) : time >= to ? 1 : 0;
}
