// How the route's pictures stand along the left edge: one column from top to bottom while each picture stays big
// enough to make out the figure's pose, else as few columns side by side as keep them so (`.adventure-route`).

/** The lowest a step's picture may be (px): below it the figure's arms and legs can't be told apart. */
export const MIN_TILE = 40;
/** Room between two pictures and round them inside the strip (px), as in `adventure.css`. */
export const ROUTE_GAP = 3;
export const ROUTE_PAD = 4;

/** Columns and rows for `steps` pictures in a strip `height` px high (padding included). */
export function routeGrid(steps: number, height: number) {
  const fit = Math.max(1, Math.floor((height - 2 * ROUTE_PAD + ROUTE_GAP) / (MIN_TILE + ROUTE_GAP)));
  const cols = Math.max(1, Math.ceil(steps / fit));
  return { cols, rows: Math.ceil(steps / cols) };
}
