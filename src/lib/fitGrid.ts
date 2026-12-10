import { useEffect, useLayoutEffect, useState, type CSSProperties } from "react";

/** A screen whose shorter side is below this is a phone; matches the phone media queries in the styles. */
export const PHONE_SCREEN = 600;
/** Cards smaller than this are too small to tap and read; the menu scrolls instead. A phone takes smaller ones, so more fit. */
const MIN_ROW = 100;
const MIN_ROW_PHONE = 64;
const MIN_WIDTH = 140;
const MIN_WIDTH_PHONE = 100;
/**
 * Cards that are a picture with no words on them (the Timer's) need no room for a title: the picture alone must be big
 * enough to know it, so they may be narrower – with its sixteenth timed picture, the Marble Jar, the Timer's cards fit
 * a tablet's screen only in seven columns, 118 px each (November 2026), and with the Rennstrecke, the fourth way of
 * taking turns beside them two by two, only in eight, about 100 px each (24 November 2026) – as narrow as a phone's card.
 */
const MIN_PICTURE_WIDTH = 100;
/** Cards never grow taller than this, however much room there is. */
const MAX_ROW = 220;
/** Cards look best about this much wider than tall. */
const CARD_ASPECT = 1.4;
/** Rows lower than this show emoji and title side by side (see `.game-list.fit` in the styles), which needs wider cards. */
const FLAT_ROW = 130;
const FLAT_ASPECT = 2.4;
/**
 * Cards with a preview picture (`pictureCard`) are always the picture (3 : 2) with its name lying across its foot,
 * never flat: the grid is chosen so the pictures come out biggest. Smaller than this a picture can't be made out, and
 * the menu scrolls instead (user feedback, 1 December 2026, from Kleine Abenteuer's twenty cards: at 120 px nothing
 * could be recognised – better to scroll down).
 */
const MIN_PICTURE = 200;
const MIN_PICTURE_PHONE = 140;
/**
 * Cards with a picture may grow taller than other cards: the picture is what is looked at. Only a big screen keeps them
 * below this; on a phone or tablet they take all the room there is (user request, November 2026: two or three cards on
 * a tablet left a third of the room under and beside them empty).
 */
const MAX_PICTURE_ROW = 280;
/** A screen whose shorter side is below this is a phone's or a tablet's (an iPad Pro is 1024), where cards with a picture are never capped. */
export const TABLET_SCREEN = 1050;
/** The card's border round its picture, on both sides together; matches `.picture-list .game-card` in `book.css`. */
const PICTURE_EDGE = 4;
/** `bestFit`'s shape for cards with a preview picture, their name lying across its foot. */
export const PICTURE_CARDS = "picture";
/**
 * `bestFit`'s shape for cards that share the menu's room (`GameShell fill`: „Du wählst“'s faces –
 * name on top, picture, a line for grown-ups): a grid with every cell taken (user feedback, 8 December 2026: at a fixed
 * 1.6 and at most 220 px high three cards stood two over one, small, with an empty cell), each card as big as the room
 * allows in its face's own shape (`FACE_ASPECT`) – never stretched to the room's whole height, which made the cards
 * huge and cut their 3 : 2 pictures to a narrow, zoomed-in strip (user feedback, 8 December 2026, „Du wählst“).
 */
export const FILL_CARDS = "fill";
/**
 * How much wider than tall a filling card's face is: a whole 3 : 2 picture with its name above and a line below it.
 * Matches `--face-aspect` on `.fill-list` in `book.css`.
 */
export const FACE_ASPECT = 1.1;
/** Every shape `bestFit` takes: an aspect for cards that are a picture, or one of the named shapes. */
export type CardShape = number | typeof PICTURE_CARDS | typeof FILL_CARDS;
/**
 * The room under a picture card for its start slips (`GameMode.starts`: Bewegungsabenteuer's lengths, each with its
 * stations and minutes, like „Abstillen“'s slips): the cell is that much taller than the picture. Matches
 * `--starts-room` on `.mode-has-starts` in `book.css`.
 */
export const STARTS_ROOM = 62;
export const STARTS_ROOM_PHONE = 46;

/**
 * How wide a picture comes out in a card of this width and height (see `PICTURE_CARDS`): the whole card, its name lies
 * on it (user request, 28 November 2026: no paper frame round the picture, no room of its own under it for the name).
 */
export function pictureWidth(cardWidth: number, row: number) {
  return Math.min(cardWidth - PICTURE_EDGE, (row - PICTURE_EDGE) * 1.5);
}

/** Space between the cards; matches `.game-list.fit` in the styles (smaller on a phone). */
const GAP = 24;
const GAP_PHONE = 14;
/**
 * Cards that are a picture or show one (`PICTURE_CARDS`, an `aspect`) stand closer: the pictures get that room (user
 * request, 28 November 2026). Matches `.picture-list` and `.art-list` in `start-screen.css`.
 */
const PICTURE_GAP = 14;
const PICTURE_GAP_PHONE = 10;
/**
 * Picture cards in named groups stand a little further apart: each group's coloured area lies round its cards in that
 * gap, and two groups' areas keep a strip of the page between them (user request, 1 December 2026). Matches
 * `.grouped-list` in `start-screen.css`.
 */
const GROUPED_PICTURE_GAP = 22;
const GROUPED_PICTURE_GAP_PHONE = 16;
/** The gap between the cards of a list of this shape, `grouped` when it has named groups. */
const gapFor = (phone: boolean, shape?: CardShape, grouped = false) =>
  shape === undefined
    ? phone
      ? GAP_PHONE
      : GAP
    : shape === PICTURE_CARDS && grouped
      ? phone
        ? GROUPED_PICTURE_GAP_PHONE
        : GROUPED_PICTURE_GAP
      : phone
        ? PICTURE_GAP_PHONE
        : PICTURE_GAP;
/** Whether some of these groups have a name, and so a coloured area. */
const anyNamed = (groups?: CardGroup[]) => !!groups?.some((g) => g.named);
/** Extra room above each line of grouped cards for the group's name; matches `--group-label` in the styles. */
const LABEL = 12;
const LABEL_PHONE = 0;
/**
 * Picture cards scroll on a phone rather than shrink (`bestPictureFit`), so their groups' names get a small track
 * there: with none, lying across the frame's top edge, a name hid the name on the card above it (Kleine Abenteuer's
 * „Filme“ over „Das Floß“, December 2026). Matches `--group-label` of `.picture-list.mode-list` on a phone.
 */
const LABEL_PICTURE_PHONE = 8;
/** Room under the last row; matches the page's bottom padding while the cards fit. */
const BOTTOM = 32;
const BOTTOM_PHONE = 12;

/** How a menu's cards are laid out: columns and the height of a row. */
export interface Fit {
  columns: number;
  row: number;
}

/** A run of cards that belong together (one `GameMode.kind`), in the menu's order; only a named one has a frame and a name. */
export interface CardGroup {
  size: number;
  named: boolean;
  /**
   * Stands apart as one column at the grid's right edge, its cards one under the other from the top, while the other
   * groups run on in the columns left of it (the Timer's ways of taking turns, `GameMode.aside`; user request, 3 December
   * 2026). Only the last group may be one; with a single column it runs on after the others.
   */
  aside?: boolean;
}

/** One row's piece of a group of cards: its row and first column (from 0), how many cards wide, and whether the group starts there. */
export interface GroupSegment {
  group: number;
  row: number;
  column: number;
  width: number;
  first: boolean;
}

/**
 * Lays groups of cards out as text runs on: the cards one after the other, left to right and row by row, a group
 * starting right where the one before it ends – in the same row, never a new row of its own (user feedback, 1 December
 * 2026, from Kleine Abenteuer: each group as a rectangle of whole rows left half of „Aufzug“'s row empty, „Laufen“
 * should go on beside it). Each group comes as one piece per row it touches, and a row in which a named group starts
 * has a track above it for that name (`labelRows`). A last group that is `aside` takes the last column from the top
 * instead, one card a row, and the others run on in the columns left of it.
 */
export function flowGroups(groups: CardGroup[], columns: number): { segments: GroupSegment[]; rows: number; labelRows: boolean[] } {
  const last = groups.length - 1;
  const aside = columns > 1 && last > 0 && groups[last].aside ? groups[last] : undefined;
  const runs = aside ? groups.slice(0, last) : groups;
  const across = aside ? columns - 1 : columns;
  const segments: GroupSegment[] = [];
  const named = new Set<number>();
  let at = 0;
  runs.forEach((g, group) => {
    for (let i = 0; i < g.size; ) {
      const row = Math.floor((at + i) / across);
      const column = (at + i) % across;
      const width = Math.min(g.size - i, across - column);
      segments.push({ group, row, column, width, first: i === 0 });
      if (i === 0 && g.named) named.add(row);
      i += width;
    }
    at += g.size;
  });
  let rows = Math.ceil(at / across);
  if (aside) {
    for (let row = 0; row < aside.size; row++) segments.push({ group: last, row, column: across, width: 1, first: row === 0 });
    if (aside.named) named.add(0);
    rows = Math.max(rows, aside.size);
  }
  return { segments, rows, labelRows: Array.from({ length: rows }, (_, r) => named.has(r)) };
}

/**
 * The pieces of the same group in the rows right above and below `s` that share at least one column with it: their
 * frames join `s`'s into one area (a bridge over the gap where they share columns), with no gap between the rows (user request, 1 December 2026: a group running on into
 * the next row is one coloured area, as it is one group).
 */
export function joins(s: GroupSegment, segments: GroupSegment[]) {
  const touches = (o: GroupSegment) => o.column < s.column + s.width && s.column < o.column + o.width;
  const near = (row: number) => segments.find((o) => o.group === s.group && o.row === row && touches(o));
  return { above: near(s.row - 1), below: near(s.row + 1) };
}

/** The rows of `count` cards in `columns`, and how many of them carry a group's name above them. */
function rowsOf(count: number, columns: number, groups?: CardGroup[]) {
  if (!groups) return { rows: Math.ceil(count / columns), labels: 0 };
  const { rows, labelRows } = flowGroups(groups, columns);
  return { rows, labels: labelRows.filter(Boolean).length };
}

/**
 * Columns and row height that give `count` cards the most room; with `groups` (their sizes) every group keeps together.
 * `shape` is how much wider than tall the cards look best, when it isn't the usual (cards that are a picture), or
 * `PICTURE_CARDS` for cards with a preview picture, which get the biggest pictures – on a big screen
 * (`bigScreen`) no taller than `MAX_PICTURE_ROW`.
 */
export function bestFit(
  count: number,
  width: number,
  height: number,
  phone: boolean,
  groups?: CardGroup[],
  shape?: CardShape,
  bigScreen = true,
  starts = false,
): Fit | null {
  if (shape === FILL_CARDS) return bestFillFit(count, width, height, phone);
  if (shape === PICTURE_CARDS) {
    const below = starts ? (phone ? STARTS_ROOM_PHONE : STARTS_ROOM) : 0;
    return bestPictureFit(count, width, height, phone, groups, bigScreen ? MAX_PICTURE_ROW : Infinity, below);
  }
  const aspect = shape;
  const minRow = phone ? MIN_ROW_PHONE : MIN_ROW;
  const minWidth = phone ? MIN_WIDTH_PHONE : aspect ? MIN_PICTURE_WIDTH : MIN_WIDTH;
  const gap = gapFor(phone, aspect);
  let best: Fit | null = null;
  let bestSize = 0;
  for (let columns = 1; columns <= Math.max(1, count); columns++) {
    const { rows, labels } = rowsOf(count, columns, groups);
    // A row in which a group starts has its name above it: one more track and gap.
    const row = (height - labels * ((phone ? LABEL_PHONE : LABEL) + gap) - (rows - 1) * gap) / rows;
    const cardWidth = (width - (columns - 1) * gap) / columns;
    if (row < minRow || cardWidth < minWidth) continue;
    const size = Math.min(cardWidth / (aspect ?? (row < FLAT_ROW ? FLAT_ASPECT : CARD_ASPECT)), row);
    if (size > bestSize) {
      bestSize = size;
      best = { columns, row: Math.floor(Math.min(row, MAX_ROW)) };
    }
  }
  return best;
}

/**
 * The grid of `bestFit` for `FILL_CARDS`: of the grids that take every cell (three cards in a row or one under the
 * other, never two over one), the one whose cells hold the biggest face (`FACE_ASPECT`). A row is only as tall as its
 * face needs – the menu's free room goes round the cards (`data-spread`), never into them – and never capped by `MAX_ROW`.
 */
function bestFillFit(count: number, width: number, height: number, phone: boolean): Fit {
  const gap = gapFor(phone, FILL_CARDS);
  let best: Fit = { columns: Math.max(1, count), row: Math.floor(height) };
  let bestSize = 0;
  for (let columns = 1; columns <= Math.max(1, count); columns++) {
    if (count % columns) continue;
    const rows = count / columns;
    const row = (height - (rows - 1) * gap) / rows;
    const cardWidth = (width - (columns - 1) * gap) / columns;
    const size = Math.min(cardWidth / FACE_ASPECT, row);
    if (size > bestSize) {
      bestSize = size;
      best = { columns, row: Math.floor(Math.max(size, phone ? MIN_ROW_PHONE : MIN_ROW)) };
    }
  }
  return best;
}

/**
 * How much bigger pictures must come out to take a grid that leaves cells empty over one that fills every cell: three
 * cards as two over one, for 4 % more picture, looked unfinished.
 */
const EMPTY_CELLS_GAIN = 1.1;

/**
 * The grid of `bestFit` for cards with a preview picture: the one with the widest pictures. `below` is the room each
 * card keeps under its picture for its start slips, taken from the row before the picture is sized. Where no grid fits
 * every card on the screen with pictures that can be made out, the menu scrolls: one column fewer than would keep each
 * picture at least `MIN_PICTURE` wide (where that leaves two or more), each row as tall as its pictures need – never a
 * null that leaves the cards unsized.
 */
function bestPictureFit(count: number, width: number, height: number, phone: boolean, groups: CardGroup[] | undefined, maxRow: number, below: number): Fit {
  const gap = gapFor(phone, PICTURE_CARDS, anyNamed(groups));
  const min = phone ? MIN_PICTURE_PHONE : MIN_PICTURE;
  let best: Fit | null = null;
  let bestScore = 0;
  for (let columns = 1; columns <= Math.max(1, count); columns++) {
    const { rows, labels } = rowsOf(count, columns, groups);
    const cardWidth = (width - (columns - 1) * gap) / columns;
    const row = Math.min((height - labels * ((phone ? LABEL_PICTURE_PHONE : LABEL) + gap) - (rows - 1) * gap) / rows, maxRow + below);
    const size = pictureWidth(cardWidth, row - below);
    if (size < min) continue;
    // A bigger picture wins, a grid leaving cells empty only when clearly bigger, and of two alike (within a pixel)
    // the one with fewer empty cells.
    const score = rows * columns > count ? size / EMPTY_CELLS_GAIN : size;
    if (score > bestScore + 1) {
      bestScore = score;
      best = { columns, row: Math.floor(row) };
    }
  }
  if (best) return best;
  // One column fewer than would still keep each picture `min` wide: a menu that scrolls anyway shows its pictures big
  // (user request, 1 December 2026, from Lebendige Bilder's 23 pictures: five small ones in a row on a phone).
  const fits = Math.floor((width + gap) / (min + PICTURE_EDGE + gap));
  const columns = Math.max(1, Math.min(count, fits > 2 ? fits - 1 : fits));
  const cardWidth = (width - (columns - 1) * gap) / columns;
  return { columns, row: Math.floor(Math.min((cardWidth - PICTURE_EDGE) / 1.5 + PICTURE_EDGE, maxRow) + below) };
}

/** The smallest a menu's names are shrunk to fit their cards (`fitNames`); a longer one is cut with „…“. */
const MIN_NAME_FIT = 0.6;

/** The most `fitNames` shrinks the names in one step before it measures them again. */
const NAME_STEP = 0.95;

/**
 * Shrinks the names of a menu's picture cards alike (`--name-fit` on the list), so the longest stands whole in one line
 * on its picture's foot and all names of the menu keep one size (user feedback, 25 November 2026: names broke into two or
 * three lines beside small pictures). A table of contents passes its names (`.toc-title`, up to three lines): there a
 * long word must fit across, and the lines must fit in their room.
 */
export function fitNames(list: HTMLElement, selector = ".picture-card > .game-title") {
  const names = list.querySelectorAll<HTMLElement>(selector);
  if (!names.length) return;
  const ratio = (name: HTMLElement) => (name.scrollWidth ? Math.min(name.clientWidth / name.scrollWidth, name.clientHeight / name.scrollHeight) : 1);
  const overflow = () => [...names].reduce((fit, name) => Math.min(fit, ratio(name)), 1);
  let fit = 1;
  list.style.setProperty("--name-fit", "1");
  // The padding and rounding keep a name from shrinking quite in step with its font: measured again, a little smaller each
  // time. A step is never more than `NAME_STEP`: a name wrapping onto a second line doubles its height, and the
  // height's ratio (½) shrank every name of Gefühle's contents to the least size where nine tenths fitted (8 December 2026).
  for (let ratio = overflow(); ratio < 1 && fit > MIN_NAME_FIT; ratio = overflow()) {
    fit = Math.max(MIN_NAME_FIT, Math.floor(fit * Math.max(ratio, NAME_STEP) * 100) / 100 - 0.01);
    list.style.setProperty("--name-fit", String(fit));
  }
}

/**
 * Height of the page's content from its top edge, without the bottom padding and the footer for grown-ups.
 * The free room a `data-spread` part takes with its auto margins (to centre itself between the top row and
 * the bottom edge) is left out: it is there for the cards to grow into.
 */
function contentHeight(page: HTMLElement) {
  let top = Infinity;
  let bottom = -Infinity;
  let free = 0;
  for (const child of page.children) {
    const style = getComputedStyle(child);
    if (style.position === "fixed" || style.position === "absolute" || style.display === "none") continue;
    if (child instanceof HTMLElement && child.dataset.belowFold !== undefined) continue;
    const rect = child.getBoundingClientRect();
    top = Math.min(top, rect.top - parseFloat(style.marginTop));
    bottom = Math.max(bottom, rect.bottom + parseFloat(style.marginBottom));
    if (child instanceof HTMLElement && child.dataset.spread !== undefined) free += parseFloat(style.marginTop) + parseFloat(style.marginBottom);
  }
  return bottom - top - free + parseFloat(getComputedStyle(page).paddingTop);
}

/** Whether the screen is a phone's (its shorter side below `PHONE_SCREEN`). */
const isPhone = () => Math.min(window.innerWidth, window.innerHeight) < PHONE_SCREEN;

/**
 * How tall `part` of the menu `page` may grow so that the page's first screen holds everything above and below it
 * (not what waits `data-below-fold`), with the room under the last row the cards keep. No room is kept for the
 * families at the bottom of the page: the cards may lie over them (user decision, 25 November 2026).
 */
function roomFor(part: HTMLElement, page: HTMLElement) {
  return window.innerHeight - (contentHeight(page) - part.offsetHeight) - (isPhone() ? BOTTOM_PHONE : BOTTOM);
}

/**
 * Sizes a menu's card grid so that every card and what is around it fit on
 * one screen without scrolling, on phones too (with smaller, flatter cards).
 * Only when the cards would get too small does the menu scroll (cards with a preview picture keep their grid then, see
 * `bestPictureFit`). What is marked `data-below-fold` (the install hint for grown-ups) is left out:
 * it waits below the cards until a grown-up scrolls down.
 * With `groups` (the runs of cards that belong together, in order) the cards run on from group to group as `flowGroups`
 * lays them out: `cells` places each card (in the groups' order), `frames` each row's piece of a named group's frame and
 * `labels` each named group's name above its first card. Cards that are a picture (`GameMode.art`) pass
 * its `aspect`, so they come as wide as the picture; cards with a preview picture pass
 * `PICTURE_CARDS`, and their names are shrunk alike to stand in one line (`fitNames`); `starts` keeps room under each
 * picture card for its start slips (`STARTS_ROOM`).
 */
export function useFitGrid(count: number, groups?: CardGroup[], shape?: CardShape, starts = false) {
  // Kept as state, so a menu shown again (e.g. after playing) is measured anew.
  const [list, setList] = useState<HTMLUListElement | null>(null);
  const [fit, setFit] = useState<Fit | null>(null);

  useEffect(() => {
    const page = list?.closest("main");
    if (!list || !page) return;
    const measure = () => {
      // An open settings panel grows the page below the cards; they keep their size.
      if (page.querySelector(":is(.panel-button, .panel-icon)[aria-expanded='true']")) return;
      const phone = isPhone();
      const big = Math.min(window.innerWidth, window.innerHeight) >= TABLET_SCREEN;
      const next = bestFit(count, list.clientWidth, roomFor(list, page), phone, groups, shape, big, starts);
      setFit((prev) => (prev?.columns === next?.columns && prev?.row === next?.row ? prev : next));
    };
    measure();
    // Also catches late changes above or below the cards, like fonts or the install hint.
    const observer = new ResizeObserver(measure);
    observer.observe(page);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [list, count, groups?.map((g) => `${g.size}${g.named ? "n" : ""}${g.aside ? "a" : ""}`).join(), shape, starts]);

  // The names follow the cards' size: measured again after every new grid, when the list's width changes, and once
  // the font has come.
  useLayoutEffect(() => {
    if (!list) return;
    const refit = () => fitNames(list);
    refit();
    // Only a new width, and in the next frame: the names' new size changes the list's height, which must not measure
    // them again inside the observer (the browser reports a loop).
    let width = list.clientWidth;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (list.clientWidth === width) return;
      width = list.clientWidth;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refit);
    });
    observer.observe(list);
    void document.fonts?.ready.then(refit);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [list, fit, count]);

  const flow = fit && groups ? flowGroups(groups, fit.columns) : undefined;
  // The grid line (from 1) each row of cards starts at: a row in which a named group starts has its name's track above it.
  const lineOf = (row: number) => row + 1 + (flow?.labelRows.slice(0, row + 1).filter(Boolean).length ?? 0);
  const rows = flow?.labelRows.map((label) => (label ? "var(--group-label) var(--fit-row)" : "var(--fit-row)")).join(" ");
  const columnsOf = (column: number, width: number) => `${column + 1} / span ${width}`;
  return {
    ref: setList,
    // `picture-list`: every card of the list is sized like a picture card, also one still waiting for its picture.
    // `art-list`: cards that are a picture themselves (`aspect`), standing as close as picture cards.
    // `fill-list`: such cards filling their cells (`FILL_CARDS`), with no shape of their own.
    // `grouped-list`: picture cards in named groups, standing a little further apart (GROUPED_PICTURE_GAP).
    className: [
      fit && "fit",
      shape === PICTURE_CARDS && "picture-list",
      shape === PICTURE_CARDS && anyNamed(groups) && "grouped-list",
      (typeof shape === "number" || shape === FILL_CARDS) && "art-list",
      shape === FILL_CARDS && "fill-list",
    ]
      .filter(Boolean)
      .join(" "),
    style: fit ? ({ "--fit-columns": fit.columns, "--fit-row": `${fit.row}px`, gridTemplateRows: rows } as CSSProperties) : undefined,
    // Each card's cell, in the groups' order: the pieces come group by group, each left to right.
    cells: flow?.segments.flatMap((s) => Array.from({ length: s.width }, (_, i): CSSProperties => ({ gridColumn: s.column + i + 1, gridRow: lineOf(s.row) }))),
    frames: flow?.segments
      .filter((s) => groups?.[s.group].named)
      .flatMap((s) => {
        const { above, below } = joins(s, flow.segments);
        const corner = (square: boolean) => (square ? "0" : "var(--group-r)");
        const piece = {
          key: `${s.group}-${s.row}`,
          group: s.group,
          bridge: false,
          style: {
            gridColumn: columnsOf(s.column, s.width),
            // The piece where the group starts takes in its name's track, so the name sits on the frame's top edge.
            gridRow: s.first ? `${lineOf(s.row) - 1} / span 2` : lineOf(s.row),
            // Square where the piece above or below goes on past this corner.
            borderRadius: [
              corner(!!above && above.column <= s.column),
              corner(!!above && above.column + above.width >= s.column + s.width),
              corner(!!below && below.column + below.width >= s.column + s.width),
              corner(!!below && below.column <= s.column),
            ].join(" "),
          } as CSSProperties,
        };
        if (!below) return [piece];
        // A bridge over the gap to the row below, only over the columns both rows share, from the middle of one row of
        // cards to the middle of the next: the two pieces become one area, while the gap to another group's area beside
        // them stays as wide as anywhere. It reaches only from the piece above's bottom edge to the one below's top edge,
        // into their frame lines (`--group-line`), so it covers those lines where the pieces join and draws its own down
        // their sides – never a line across the area or a stray one inside the wider piece.
        const from = Math.max(s.column, below.column);
        const to = Math.min(s.column + s.width, below.column + below.width);
        const bridge = {
          key: `${s.group}-${s.row}-bridge`,
          group: s.group,
          bridge: true,
          style: {
            gridColumn: columnsOf(from, to - from),
            gridRow: `${lineOf(s.row)} / ${lineOf(below.row) + 1}`,
            margin: "calc(var(--fit-row) + var(--group-pad) - var(--group-line)) calc(-1 * var(--group-pad))",
            borderRadius: 0,
          } as CSSProperties,
        };
        return [piece, bridge];
      }),
    labels: groups?.map((g, i) => {
      const s = flow?.segments.find((s) => s.group === i && s.first);
      return g.named && s ? ({ gridColumn: columnsOf(s.column, s.width), gridRow: lineOf(s.row) - 1 } as CSSProperties) : undefined;
    }),
  };
}
