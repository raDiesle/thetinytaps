/** One time of day's band: the rows and columns of its cards and its height. */
export interface BandLayout {
  /** Cards side by side. */
  cols: number;
  /** Rows of cards. */
  rows: number;
  /** Its height. */
  height: number;
}

/**
 * Where everything on a day's sheet stands, measured in hundredths of the sheet's shorter side (its `cqmin`): the times
 * of day are bands joined without gaps under a low heading, all their pictures of one size, the child's photo at the
 * top of the signs' column and the reward in a row of its own cards.
 */
export interface DayLayout {
  /** The sheet itself. */
  width: number;
  height: number;
  /** The heading's strip. */
  head: number;
  /** The height of every card's place on the sheet – one size for all of them, whatever their time of day. */
  card: number;
  /** The room between two cards side by side and before the first: the same in every band, so the cards stand in columns. */
  pitch: number;
  /** The column of the times of day's signs (and the photo over them); a small margin where there is neither. */
  column: number;
  /** A sign's side. */
  sign: number;
  /** The child's photo, in the column over the morning's sign. */
  photo?: { width: number; height: number };
  /** The reward: the band and row it stands in, at the row's right end, and its width. */
  reward?: { band: number; row: number; width: number };
  bands: BandLayout[];
}

/** What a day's sheet has to hold. */
export interface DayContent {
  /** The cards of each time of day. */
  counts: number[];
  /** Width / height of the sheet. */
  sheet: number;
  /** Width / height of a card. */
  ratio: number;
  /** Each band starts with its time of day's sign. */
  signs: boolean;
  /** Width / height of the child's photo, if there is one. */
  photo?: number;
  /** The day counts for a reward. */
  reward?: boolean;
  /** The heading's strip, where it isn't the usual one. */
  head?: number;
}

/** The most of the sheet's width a part's sign takes (`.pl-part-sign`'s `26cqw` in `planner.css`). */
export const PART_SIGN_SHARE = 0.26;

/** The heading's strip: hardly taller than its letters, so the height is the pictures'. */
export const DAY_HEAD = 7.6;

/** The room over and under a band's cards. */
const BAND_PAD = 0.5;

/** The room a sign has beside it, both sides together. */
const SIGN_ROOM = 2.2;

/** The sheet's margin beside the cards. */
const SIDE = 0.8;

/** The room beside the reward, both sides together. */
const REWARD_ROOM = 3;

/** How much better another row must make the pictures: a line read in one row beats pictures hardly bigger. */
const ROWS_GAIN = 1.03;

/** How much smaller the pictures may get for the reward to stand at the day's very end. */
const REWARD_COST = 0.97;

/** The widest photo, and the most of the heading's and the morning's height it takes, so the morning's sign still fits under it. */
const PHOTO_WIDEST = 36;
const PHOTO_SHARE = 0.6;

/** Every way to set `count` cards into rows without leaving a row empty, the fewest rows first. */
function gridsOf(count: number): { cols: number; rows: number }[] {
  const grids: { cols: number; rows: number }[] = [];
  for (let rows = 1; rows <= count; rows++) {
    const cols = Math.ceil(count / rows);
    if (Math.ceil(count / cols) === rows) grids.push({ cols, rows });
  }
  return grids;
}

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

/**
 * A day set out so that its pictures come out as big as they can for any number of cards, and **all of them the same
 * size** (user request, 17 December 2026: „die Größe jedes einzelnen Aktionsbildes sollte immer gleich groß sein auf einem
 * Plan“). Every way to set the times of day into rows is tried; in each the cards are as tall as the rows' share of the
 * height and as the fullest row's width allow. The reward stands as late in the day as it can without making them
 * clearly smaller, at the end of a row – where that row has a free place it costs nothing. What height is left over is
 * shared among the bands by their rows.
 */
export function dayLayout({ counts, sheet, ratio, signs, photo, reward = false, head = DAY_HEAD }: DayContent): DayLayout {
  const width = 100 * Math.max(1, sheet);
  const height = 100 / Math.min(1, sheet);
  const cards = counts.map((count) => Math.max(1, count));
  const signOf = (card: number) => Math.min(card * 0.9, PART_SIGN_SHARE * width);
  const columnOf = (card: number) => (signs || photo ? signOf(card) + SIGN_ROOM : SIDE);
  const rewardOf = (card: number) => Math.min((card - 1) * 0.76, 27, PART_SIGN_SHARE * width);
  const room = height - head - 2 * BAND_PAD * cards.length;

  type Grid = { cols: number; rows: number };
  type Place = { band: number; row: number };
  /** How many cards stand in a row of a band. */
  const inRow = (band: number, { cols }: Grid, row: number) => Math.min(cols, cards[band] - row * cols);
  /** The rows of a day from its last one back, never its very first unless it is the only one. */
  const placesOf = (grids: Grid[]): Place[] => {
    const all = grids.flatMap(({ rows }, band) => Array.from({ length: rows }, (_, row) => ({ band, row })));
    return all.length > 1 ? all.slice(1).reverse() : all;
  };
  /** The room a row leaves beside its cards: at least 0 where they fit. */
  const spareIn = (grids: Grid[], place: Place | undefined, card: number) =>
    grids.flatMap((grid, band) =>
      Array.from({ length: grid.rows }, (_, row) => {
        const n = inRow(band, grid, row);
        const end = place?.band === band && place.row === row ? Math.max(SIDE, rewardOf(card) + REWARD_ROOM) : SIDE;
        return { n, free: width - columnOf(card) - end - n * card * ratio };
      }),
    );
  /** The biggest card every row has the width for. */
  const widest = (grids: Grid[], place: Place | undefined) => {
    let fits = 0;
    let over = height;
    for (let i = 0; i < 24; i++) {
      const card = (fits + over) / 2;
      if (spareIn(grids, place, card).every(({ free }) => free >= 0)) fits = card;
      else over = card;
    }
    return fits;
  };

  const ways: Grid[][] = [];
  const collect = (grids: Grid[]) => {
    const band = grids.length;
    if (band === cards.length) ways.push(grids);
    else for (const grid of gridsOf(cards[band])) collect([...grids, grid]);
  };
  collect([]);
  /** Bands of as many cards look alike – only the reward's may set its own into other rows to make room for it. */
  const alike = (grids: Grid[], own: number | undefined) =>
    grids.every((grid, band) => band === own || grids.every((other, i) => i === own || cards[i] !== cards[band] || other.rows === grid.rows));

  /** The best way with the reward so many rows from the day's end. */
  const bestWith = (up: number) => {
    let best = { score: -1, grids: ways[0], card: 0, place: undefined as Place | undefined };
    for (const grids of ways) {
      const places = placesOf(grids);
      const place = reward ? places[Math.min(up, places.length - 1)] : undefined;
      if (!alike(grids, place?.band)) continue;
      const rows = sum(grids.map((grid) => grid.rows));
      const most = room / rows / ROWS_GAIN ** (rows - grids.length);
      if (most <= best.score) continue;
      const card = Math.min(room / rows, widest(grids, place));
      const score = card / ROWS_GAIN ** (rows - grids.length);
      if (score > best.score) best = { score, grids, card, place };
    }
    return best;
  };
  const tries = (reward ? [0, 1, 2, 3, 4] : [0]).map(bestWith);
  const top = Math.max(...tries.map((found) => found.score));
  const { grids, card, place } = tries.find((found) => found.score >= top * REWARD_COST) ?? tries[0];

  const rows = sum(grids.map((grid) => grid.rows));
  const row = (height - head - 2 * BAND_PAD * grids.length) / rows;
  const bands = grids.map((grid) => ({ ...grid, height: grid.rows * row + 2 * BAND_PAD }));
  const layout: DayLayout = {
    width,
    height,
    head,
    card,
    pitch: Math.max(0, Math.min(...spareIn(grids, place, card).map(({ n, free }) => free / (n + 1)))),
    column: columnOf(card),
    sign: signOf(card),
    bands,
  };
  if (place) layout.reward = { ...place, width: rewardOf(card) };
  if (photo) {
    const morning = head + bands[0].height;
    const wide = Math.min(signOf(card) + 1.4, PHOTO_WIDEST, morning * PHOTO_SHARE * photo);
    layout.photo = { width: wide, height: wide / photo };
    // The morning's sign stands under the photo; every sign of the day is as small as that one.
    if (signs) layout.sign = Math.min(layout.sign, morning - wide / photo - 3.6);
  }
  return layout;
}
