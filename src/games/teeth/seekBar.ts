/** A box on the screen in CSS pixels, as `getBoundingClientRect` gives it. */
export interface BarBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** One of the bar's three frames – before the song, the song's brushing, after it – and the first groove it holds. */
export interface BarFrame {
  box: BarBox;
  /** The index of its first groove among all of the bar's grooves. */
  first: number;
}

/**
 * How far beside a groove a press still counts as on it, in CSS pixels: the grooves are thin (13 to 26 px), and the
 * gaps between the brushing's steps are only a few pixels, so a finger landing between two picks the nearer.
 */
export const GROOVE_SLOP_PX = 6;

/** From a point to a box, 0 when the point lies in it. */
function distance(x: number, y: number, box: BarBox): number {
  const dx = Math.max(box.left - x, 0, x - box.right);
  const dy = Math.max(box.top - y, 0, y - box.bottom);
  return Math.hypot(dx, dy);
}

/** The index of the box nearest to the point; the earlier one wins a tie. */
function nearest(x: number, y: number, boxes: BarBox[]): number {
  let best = 0;
  for (let i = 1; i < boxes.length; i++) if (distance(x, y, boxes[i]) < distance(x, y, boxes[best])) best = i;
  return best;
}

/**
 * Which groove a press on the progress bar plays, from its start (user feedback, November 2026: never the very second
 * under the finger). On a groove – or within `GROOVE_SLOP_PX` of one – that groove: a part of the time before the
 * brushing, a step, or a part of the end. On a frame's surface beside the grooves (its paper, its symbols) the frame's
 * first groove: the frame before the song starts at eating, the song's frame at its first step – the quick way to the
 * song's beginning – and the frame after it at spitting (user request, 1 December 2026). `grooves` are the bar's grooves
 * in order, `frames` its frames; the result indexes `grooves`.
 */
export function pressedSection(x: number, y: number, grooves: BarBox[], frames: BarFrame[]): number {
  const groove = nearest(x, y, grooves);
  if (distance(x, y, grooves[groove]) <= GROOVE_SLOP_PX || frames.length === 0) return groove;
  const frame = nearest(
    x,
    y,
    frames.map((f) => f.box),
  );
  return frames[frame].first;
}
