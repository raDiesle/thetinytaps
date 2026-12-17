/** One time of day's line in the day's room: the rows and columns of its cards and how much of the height it gets. */
export interface LineLayout {
  /** Cards side by side. */
  cols: number;
  /** Rows of cards. */
  rows: number;
  /** Its share of the height (all lines together 1). */
  height: number;
  /** The height of one card's place, as a share of the height. */
  card: number;
}

/** The most of the sheet's width a part's sign takes (`.pl-part-sign`'s `30cqw` in `planner.css`). */
export const PART_SIGN_SHARE = 0.3;

/** The height a line's own edge and the gap to the next one take, as a share of the rows' height. */
const LINE_EDGE = 0.035;

/** The room beside a part's sign, in the same unit as the rows' height. */
const SIGN_MARGIN = 0.04;

/** Every way to set `count` cards into rows without leaving a row empty, the fewest rows first. */
function gridsOf(count: number): { cols: number; rows: number }[] {
  const grids: { cols: number; rows: number }[] = [];
  for (let rows = 1; rows <= count; rows++) {
    const cols = Math.ceil(count / rows);
    if (Math.ceil(count / cols) === rows) grids.push({ cols, rows });
  }
  return grids;
}

/** The biggest card with which `cols` of them fit a line `width` wide beside its sign, which is as tall as a card. */
function widest(cols: number, width: number, ratio: number, sign: boolean): number {
  if (!sign) return width / (cols * ratio);
  const beside = (width - SIGN_MARGIN) / (cols * ratio + 1);
  // Where the sign has reached its share, only the cards grow on.
  return beside <= PART_SIGN_SHARE * width ? beside : (width * (1 - PART_SIGN_SHARE) - SIGN_MARGIN) / (cols * ratio);
}

/** How much better another row must make the pictures: a line read in one row beats pictures hardly bigger. */
const ROWS_GAIN = 1.03;

/**
 * The lines of a day, one per time of day with `counts` cards each, in a room `width` wide and 1 high, so that the
 * pictures come out as big as they can for any number of cards (user request, 17 December 2026: five cards in a part
 * stood small, with room left between and below them). Every way to set the lines into rows is tried. In each the lines
 * share the height by what they need, never all alike: a line whose cards already fill the width leaves its spare
 * height to the others. The best is the one whose pictures are biggest all together, small ones counting most – never
 * the smallest alone: a fifth of the others' size once went for one more pixel on five cards (a phone held upright).
 * `ratio` is a card's width / height; with `sign` each line starts with its part's sign, as tall as one card.
 */
export function dayLayout(counts: number[], width: number, ratio: number, sign: boolean): LineLayout[] {
  const cards = counts.map((count) => Math.max(1, count));
  const all = cards.reduce((a, b) => a + b, 0);
  const room = 1 - LINE_EDGE * cards.length;
  let best: LineLayout[] = [];
  let bestSize = 0;
  const judge = (grids: { cols: number; rows: number }[]) => {
    const most = grids.map(({ cols }) => widest(cols, width, ratio, sign));
    // Cards of one size in all lines, as big as the height allows; those the width stops leave theirs to the rest.
    const size = most.map(() => 0);
    let left = room;
    let rowsLeft = grids.reduce((sum, { rows }) => sum + rows, 0);
    for (const i of [...most.keys()].sort((a, b) => most[a] - most[b])) {
      size[i] = Math.min(most[i], left / rowsLeft);
      left -= size[i] * grids[i].rows;
      rowsLeft -= grids[i].rows;
    }
    const mean = (size.reduce((sum, card, i) => sum + cards[i] * card ** -4, 0) / all) ** (-1 / 4);
    const extraRows = grids.reduce((sum, { rows }) => sum + rows - 1, 0);
    const score = mean / ROWS_GAIN ** extraRows;
    if (score <= bestSize) return;
    bestSize = score;
    const needs = grids.map(({ rows }, i) => rows * size[i] + LINE_EDGE);
    const sum = needs.reduce((a, b) => a + b, 0);
    best = grids.map((grid, i) => ({ ...grid, height: needs[i] / sum, card: size[i] }));
  };
  const tryFrom = (line: number, grids: { cols: number; rows: number }[]) => {
    if (line === cards.length) return judge(grids);
    // Lines of as many cards look alike.
    const twin = cards.indexOf(cards[line]);
    for (const grid of twin < line ? [grids[twin]] : gridsOf(cards[line])) tryFrom(line + 1, [...grids, grid]);
  };
  tryFrom(0, []);
  return best;
}

/**
 * The share of its line's width a part's sign takes at most beside `cols` cards: as wide as a card is tall, so it never
 * presses them smaller than it is itself.
 */
export function signShare(cols: number, ratio: number): number {
  return Math.min(PART_SIGN_SHARE, 0.95 / (cols * ratio + 1));
}
