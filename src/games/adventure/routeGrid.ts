// The route along the left edge (`.adventure-route`): each step is its pause (travelling there, Tapsi showing the
// movement, the praise before) over its number (the child moving along). Here: how the steps stand – one column from
// top to bottom while each stays big enough to read, else as few columns side by side as keep them so – and which of
// those parts is playing now.

import type { StoryFrame } from "./stories/story";

/** The lowest a step (its pause and its number together) may be (px): below it the number and the pause sign are too small. */
export const MIN_TILE = 40;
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
