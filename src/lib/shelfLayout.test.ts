import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  BOOK_ASPECT,
  BOOK_GAP,
  DAILY_TALL,
  MOUSE_BOOK_GAP,
  planShelf,
  railUnder,
  SHELF_THINGS,
  type ShelfRect,
  TAKE_OUT,
  TOY_SPAN,
  toySpan,
  WIDE_TOY_SPAN,
} from "./shelfLayout";

/** The home page's places: the everyday helpers' books, then three picture books. */
const BOOKS = [3, 1, 1, 1];

/** The home page's places as Bookshelf.tsx makes them: the everyday helpers' books a little apart, four picture books. */
const BOOKS_ONLY = [5.4, 1, 1, 1, 1];
/** …and the toy's poster after them, in a room of this size (`toySpan`: wider on a wide shelf). */
const homeIn = (width: number, height: number) => [...BOOKS_ONLY, toySpan(width / height < 0.95)];

/** A phone on its side, upright, a tablet, a laptop, a big monitor (the room the shelf gets in each). */
const ROOMS = [
  [820, 310],
  [370, 700],
  [1000, 650],
  [1250, 640],
  [1880, 900],
  [740, 1000],
];

/** The letters' size of the sign with the app's name in a room this high (`SIGN_SIZE` in Bookshelf.tsx). */
const SIGN = (height: number) => Math.min(48, Math.max(17, height * 0.055));

/** What the home page asks for besides the room: the sign in one line hanging in front of a wide shelf, the legs' least height. */
const OPTIONS = (height: number) => ({
  sign: { width: SIGN(height) * 11, height: SIGN(height) * 1.47, rise: SIGN(height) * 0.4 },
  legs: height * 0.1,
});

const overlap = (a: ShelfRect, b: ShelfRect) => a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;

describe("the bookshelf", () => {
  test.each(ROOMS)("every book stands in a compartment, once, in order, in a %i × %i room", (width, height) => {
    expect(planShelf(width, height, BOOKS).cells.flatMap((c) => c.books ?? [])).toEqual([0, 1, 2, 3]);
  });

  test.each(ROOMS)("each of the grown-ups' things stands in the shelf once in a %i × %i room", (width, height) => {
    const { cells } = planShelf(width, height, BOOKS);
    expect(cells.flatMap((c) => c.things ?? []).sort()).toEqual([...SHELF_THINGS].sort());
    for (const cell of cells) {
      expect(Boolean(cell.books || cell.things?.length)).toBe(true);
      // Never among books: on a wide shelf the stickers left the helpers' wall for the column at the right (user request,
      // 26 November 2026), where they took the books' room.
      if (cell.books) expect(cell.things ?? []).toEqual([]);
    }
  });

  // The stickers of the child's figure are stuck on a compartment's right wall, the globe in a compartment of its own
  // (user feedback, October 2026): on an upright shelf the shelf's right side; on a wide one in a compartment of their
  // own under the hourglass at the right (user request, 26 November 2026).
  test.each(ROOMS)("the stickers are on the right wall of their compartment, the globe apart from them, in a %i × %i room", (width, height) => {
    const { cells, frame, width: w, upright } = planShelf(width, height, BOOKS);
    const figure = cells.find((c) => c.things?.includes("figure"));
    const globe = cells.find((c) => c.things?.includes("language"));
    expect(figure && figure.x + figure.w).toBeCloseTo(w - frame.post);
    expect(figure?.things).toEqual(["figure"]);
    if (!upright) expect(figure?.y).toBeGreaterThan(cells.find((c) => c.things?.includes("playtime"))?.y ?? 0);
    expect(globe).not.toEqual(figure);
  });

  // All the grown-ups' things in one column at the right, the hourglass – the most needed – on top in the tallest
  // compartment (user decision, November 2026), the globe under it and the speaker at the bottom, where the trophy
  // room's sign stands beside it (user request, 25 November 2026).
  test.each(ROOMS.filter(([w, h]) => w > h))(
    "a wide shelf has the things in one column at its right, the hourglass on top, in a %i × %i room",
    (width, height) => {
      const { cells, frame, width: w } = planShelf(width, height, BOOKS);
      const things = cells.filter((c) => c.things && !c.books);
      for (const cell of things) expect(cell.x + cell.w).toBeCloseTo(w - frame.post);
      expect(things.map((c) => c.things)).toEqual([["playtime"], ["figure"], ["language"], ["music"]]);
      // Narrow: at 12 % of the room the three compartments were too wide (user request, 25 November 2026), and on a
      // phone narrower still (user request, 26 November 2026).
      expect(things[0].w).toBeLessThanOrEqual(Math.max(60, Math.min(150, width * 0.1)));
      if (height < 600) expect(things[0].w).toBeLessThanOrEqual(Math.max(50, width * 0.07) + 0.01);
      expect(things[0].y).toBeCloseTo(frame.crown);
      expect(things[0].h).toBe(Math.max(...things.map((c) => c.h)));
    },
  );

  // The sign with the app's name hangs on its chains in front of a wide shelf, in one line at its far left, over the tops
  // of the everyday helpers' books (user request, 29 November 2026: in three lines it stood tall and odd, and the words
  // carved beside it took the books' room); its foxes stay on the screen, and it never reaches the things at the right;
  // the bottom of the screen's middle, where browsers note how to leave fullscreen, holds only the shelf's legs.
  test.each(ROOMS.filter(([w, h]) => w > h))("a wide shelf's sign hangs at its far left over the top board, in a %i × %i room", (width, height) => {
    const options = OPTIONS(height);
    const { cells, legs, sign, frame } = planShelf(width, height, BOOKS, options);
    expect(legs).toBeGreaterThanOrEqual(options.legs - 0.01);
    expect(sign).toBeDefined();
    if (!sign) return;
    const top = cells.find((c) => c.books) as (typeof cells)[number];
    expect(top.books?.[0]).toBe(0);
    // At the far left, within the post, its top near the shelf's top: over the crown and the books' tops.
    expect(sign.x).toBeGreaterThanOrEqual(0);
    expect(sign.x).toBeLessThan(frame.post);
    expect(sign.y + sign.h).toBeLessThan(top.y + top.h * 0.4);
    // The foxes on its o stay inside the shelf: it starts right at the screen's top (`--top`).
    expect(sign.y - options.sign.rise).toBeGreaterThanOrEqual(-0.01);
    // Never over the grown-ups' things at the right.
    const things = cells.filter((c) => c.things).map((c) => c.x);
    expect(sign.x + sign.w).toBeLessThan(Math.min(...things));
  });

  // Every place's books fill their board: no room is kept beside them any more for words or the sign.
  test.each(ROOMS.filter(([w, h]) => w > h))("the top board keeps no room for the sign or words, in a %i × %i room", (width, height) => {
    const options = OPTIONS(height);
    const signed = planShelf(width, height, BOOKS_ONLY, options).bookHeight;
    expect(signed).toBeCloseTo(planShelf(width, height, BOOKS_ONLY, { legs: options.legs }).bookHeight);
  });

  test.each(ROOMS)("compartments and planks lie inside the frame and never on each other in a %i × %i room", (width, height) => {
    const { cells, planks, frame, width: w, height: h, legs } = planShelf(width, height, BOOKS, OPTIONS(height));
    expect(w).toBeLessThanOrEqual(width + 0.01);
    expect(h + legs).toBeCloseTo(height);
    const all = [...cells, ...planks];
    for (const r of all) {
      expect(r.x).toBeGreaterThanOrEqual(frame.post - 0.01);
      expect(r.x + r.w).toBeLessThanOrEqual(w - frame.post + 0.01);
      expect(r.y).toBeGreaterThanOrEqual(frame.crown - 0.01);
      expect(r.y + r.h).toBeLessThanOrEqual(h - frame.plinth + 0.01);
    }
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) expect(overlap(a, b)).toBe(false);
    });
    // Together they fill the frame's inside: no hole the back panel would show through the front.
    const area = all.reduce((sum, r) => sum + r.w * r.h, 0);
    expect(area).toBeCloseTo((w - 2 * frame.post) * (h - frame.crown - frame.plinth), 0);
  });

  // Books pressed together were hard to see and a child's tap could catch the neighbour (user feedback, October 2026).
  test.each(ROOMS)("the books stand with room round each and can be taken out in a %i × %i room", (width, height) => {
    const { cells } = planShelf(width, height, BOOKS, OPTIONS(height));
    for (const cell of cells.filter((c) => c.books)) {
      const bookHeight = cell.bh ?? 0;
      const n = cell.books?.length ?? 0;
      const span = (cell.books ?? []).reduce((sum, b) => sum + BOOKS[b], 0);
      expect(span * bookHeight * BOOK_ASPECT + (n + 1) * BOOK_GAP * bookHeight).toBeLessThanOrEqual(cell.w + 0.01);
      expect(bookHeight).toBeLessThanOrEqual(cell.h * TAKE_OUT + 0.01);
    }
  });

  // Sized all alike by the full board of the everyday helpers, the four picture books below were small on a tablet and
  // an upright phone, with empty room round them (user feedback, November 2026): each board's books are as big as its
  // own width and height allow, and the everyday helpers' compartment leaves them room to stand taller (`DAILY_TALL`).
  test.each(ROOMS)("each board's books are as big as its own room allows in a %i × %i room", (width, height) => {
    const plan = planShelf(width, height, BOOKS, OPTIONS(height));
    const boards = plan.cells.filter((c) => c.books);
    for (const cell of boards) {
      const n = cell.books?.length ?? 0;
      const span = (cell.books ?? []).reduce((sum, b) => sum + BOOKS[b], 0);
      const bh = cell.bh ?? 0;
      expect(bh).toBeGreaterThanOrEqual(plan.bookHeight);
      // Bound by its width, by its compartment's height, or by the biggest a book gets (380 px).
      const byWidth = cell.w / (span * BOOK_ASPECT + (n + 1) * BOOK_GAP);
      const bound = Math.min(byWidth, (cell.h * TAKE_OUT) / (span > 1 && plan.upright ? DAILY_TALL : 1), 380);
      expect(bh).toBeGreaterThan(bound * (plan.upright ? 0.6 : 0.99));
      if (plan.upright && span > 1) expect(cell.h * TAKE_OUT).toBeGreaterThanOrEqual(bh * DAILY_TALL - 0.01);
    }
  });

  // With the home page's places (the everyday helpers filling the top board, four
  // picture books below), the picture books on a laptop are bigger than the full top board makes its books.
  test("the picture books below are bigger than the full top board makes its books, in a 1250 × 640 room", () => {
    const plan = planShelf(1250, 640, BOOKS_ONLY, OPTIONS(640));
    const [top, below] = plan.cells.filter((c) => c.books);
    expect(top.bh).toBeCloseTo(plan.bookHeight);
    expect(below.bh ?? 0).toBeGreaterThan(plan.bookHeight * 1.04);
  });

  // The toy's poster stands on the picture books' board (user request, 24 November 2026), and every picture book is as big
  // as that board allows: so the toy is small (`TOY_SPAN`), and the picture books keep most of their size beside it.
  test.each(ROOMS)("the toy's poster leaves the picture books at least 85 %% (upright) or 80 %% (wide) of their size, in a %i × %i room", (width, height) => {
    const sizes = (spans: number[]) => {
      const plan = planShelf(width, height, spans, OPTIONS(height));
      return plan.cells.filter((c) => c.books?.includes(1)).map((c) => c.bh ?? plan.bookHeight);
    };
    expect(sizes(homeIn(width, height))[0]).toBeGreaterThanOrEqual(sizes(BOOKS_ONLY)[0] * (width / height < 0.95 ? 0.85 : 0.8));
  });

  // A board above the books holding only spines to fill the shelf looked odd: nothing up there could be tapped.
  test.each(ROOMS)("the top board of the books holds books, and two of them where there is room, in a %i × %i room", (width, height) => {
    const books = planShelf(width, height, BOOKS).cells.filter((c) => c.books);
    expect(books.length).toBeGreaterThan(1);
    expect(books[0].books?.length).toBeGreaterThanOrEqual(1);
  });

  // The everyday helpers up top for the grown-ups, the picture books side by side below, where a
  // child's eye finds them together (user decision, November 2026).
  test("on a computer and a tablet the everyday helpers stand up top and the picture books together below", () => {
    for (const [width, height] of [
      [1000, 650],
      [1250, 640],
      [1880, 900],
      [820, 310],
    ])
      expect(planShelf(width, height, BOOKS, OPTIONS(height)).cells.flatMap((c) => (c.books ? [c.books] : []))).toEqual([[0], [1, 2, 3]]);
  });

  // On an upright phone one picture book on each board made a tall column of single books, and „Offline spielen“ hung in
  // the top compartment (user feedback, November 2026): the picture books stand two side by side, the everyday helpers
  // alone on their board, and the shelf stands on legs, with the sign hanging under it at the screen's bottom right.
  test.each([
    [370, 700],
    [740, 1000],
  ])("on an upright screen the picture books stand two on a board and the shelf on legs, in a %i × %i room", (width, height) => {
    for (const [books, boards] of [
      [BOOKS, [[0], [1, 2], [3]]],
      [
        [3, 1, 1, 1, 1],
        [[0], [1, 2], [3, 4]],
      ],
    ] as const) {
      const plan = planShelf(width, height, [...books], OPTIONS(height));
      expect(plan.upright).toBe(true);
      expect(plan.cells.flatMap((c) => (c.books ? [c.books] : []))).toEqual(boards.map((b) => [...b]));
      expect(plan.legs).toBeGreaterThanOrEqual(OPTIONS(height).legs - 0.01);
    }
    const css = readFileSync(new URL("../styles/bookshelf.css", import.meta.url), "utf8");
    expect(css).not.toMatch(/upright"\] \.shelf-offline/);
  });

  // The shelf's box lets taps through (`pointer-events: none`) and only what it lists takes them again: the ring calendar,
  // not on that list, took no tap (November 2026). Every link to take on the shelf is listed there.
  test("every book or thing to take on the shelf takes a tap", () => {
    const css = readFileSync(new URL("../styles/bookshelf.css", import.meta.url), "utf8");
    const tsx = readFileSync(new URL("../components/Bookshelf.tsx", import.meta.url), "utf8");
    const listed = css.match(/\n\.shelf-box :is\(([^)]*)\) \{\s*pointer-events: auto;/)?.[1] ?? "";
    const links = [...tsx.matchAll(/<Link\s[^>]*?className="([\w -]+)"/g)].map((m) => m[1].split(" ").at(-1) ?? "");
    expect(links.length).toBeGreaterThan(2);
    for (const name of links) expect(listed).toContain(`.${name}`);
  });

  // Spread over a wide board, the books stood with big empty room between them and looked lost on a big monitor (user
  // feedback, November 2026): they stand together in the middle, BOOK_GAP apart, and books spine out fill the ends.
  test("the books of a board stand together in the middle, not spread over it", () => {
    const css = ["bookshelf.css", "bookshelf-books.css"].map((file) => readFileSync(new URL(`../styles/${file}`, import.meta.url), "utf8")).join("\n");
    const rule = (selector: string) => css.match(new RegExp(`\\n${selector.replace(/[.>]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
    expect(rule(".shelf-row")).toContain("justify-content: center");
    expect(rule(".shelf-row")).toContain("gap: calc(var(--bh) * var(--gap))");
    expect(rule(".shelf-end")).toContain("flex: 1 1 0");
    for (const place of [".shelf-row > .shelf-book", ".shelf-daily-row"]) {
      expect(rule(place)).toContain("transform");
      expect(rule(place)).not.toContain("auto");
    }
  });

  // The picture on an everyday helper's spine is how a child finds its book, and it was too small to recognise (user
  // feedback, November 2026): the label takes nearly the spine's width and the picture nearly the label's, and the books
  // stand taller than the picture books where their compartment lets them (`DAILY_TALL`).
  test("the everyday helpers' books stand tall with big pictures on their spines", () => {
    const css = readFileSync(new URL("../styles/bookshelf-books.css", import.meta.url), "utf8");
    const rule = (selector: string) => css.match(new RegExp(`\\n${selector.replace(/[.>]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
    const [, side] = rule(".shelf-daily-label").match(/inset: [\d.]+% ([\d.]+)%/) ?? [];
    expect(Number(side)).toBeLessThanOrEqual(5);
    const [, picture] = rule(".shelf-daily-picture").match(/width: ([\d.]+)cqw/) ?? [];
    expect(Number(picture)).toBeGreaterThanOrEqual(90);
    expect(rule(".shelf-daily-books")).toContain("var(--daily-tall");
    expect(rule(".shelf-daily")).toContain("height: calc(var(--sh)");
    expect(DAILY_TALL).toBeGreaterThanOrEqual(1.3);
  });

  // Leaning, the books tied together with a ribbon looked unnatural (user feedback, November 2026).
  test("books tied together stand upright", () => {
    const css = readFileSync(new URL("../styles/bookshelf-books.css", import.meta.url), "utf8");
    const rule = (selector: string) => css.match(new RegExp(`\\n${selector.replace(/[.>]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
    expect(rule(".shelf-daily-books > .shelf-bundle")).toContain("--lean: 0deg");
    expect(rule(".shelf-bundle")).not.toContain("rotate");
  });
});

// Tippzauber's poster stands among the picture books but is no learning game: the rail of „Lernspiele“ runs only
// under the books (user feedback, 25 November 2026).
// On a computer without a touch screen the picture books stand closer and grow by it (user request, 8 December 2026: on a
// big monitor they were bound by the finger's room between them), still apart and never over the width of their board.
test("on a computer the picture books stand closer and come out bigger", () => {
  const [width, height] = [1880, 900];
  const spans = homeIn(width, height);
  const finger = planShelf(width, height, spans, OPTIONS(height));
  const mouse = planShelf(width, height, spans, { ...OPTIONS(height), mouse: true });
  expect(finger.gap).toBe(BOOK_GAP);
  expect(mouse.gap).toBe(MOUSE_BOOK_GAP);
  expect(MOUSE_BOOK_GAP).toBeGreaterThan(0.1);
  const books = (plan: typeof mouse) => plan.cells.filter((cell) => cell.books).at(-1)!;
  expect(books(mouse).bh!).toBeGreaterThan(books(finger).bh! * 1.1);
  const cell = books(mouse);
  const span = cell.books!.reduce((sum, b) => sum + spans[b], 0);
  expect(span * cell.bh! * BOOK_ASPECT + (cell.books!.length + 1) * MOUSE_BOOK_GAP * cell.bh!).toBeLessThanOrEqual(cell.w + 0.01);
});

test("the rail of a group's sign leaves a toy among its books out", () => {
  const spans = [1, TOY_SPAN, 1, 1];
  const cell = { x: 0, y: 0, w: 1000, h: 300, books: [1, 2, 3] };
  const bh = 200;
  const toy = railUnder(cell, bh, spans, (b) => b === 1);
  const all = railUnder(cell, bh, spans, () => false);
  const toyWidth = TOY_SPAN * bh * BOOK_ASPECT + BOOK_GAP * bh;
  expect(toy.left).toBeCloseTo(all.left + toyWidth);
  expect(toy.width).toBeCloseTo(all.width - toyWidth);
});

// The picture books keep their shape on every screen: grown taller into the room above them on a computer, they looked
// odd (user feedback, 29 November 2026). The poster is wider on a wide shelf, and its name is printed like the books'
// titles, never in a red of its own (user request, 29 November 2026).
test("the picture books keep their shape, and the poster's name is set like theirs", () => {
  const css = ["bookshelf.css", "bookshelf-books.css"].map((file) => readFileSync(new URL(`../styles/${file}`, import.meta.url), "utf8")).join("\n");
  const rule = (selector: string) => css.match(new RegExp(`\\n${selector.replace(/[.>]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  expect(rule(".shelf-row > .shelf-book")).not.toContain("height");
  expect(css).toMatch(/\n\.shelf-book \{[^}]*height: var\(--bh\);/);
  expect(rule(".shelf-row > .shelf-toy")).toContain("var(--toy-span");
  expect(WIDE_TOY_SPAN).toBeGreaterThan(TOY_SPAN);
  const poster = rule(".shelf-poster-title");
  expect(poster).toContain("color: var(--ink)");
  expect(poster).toContain("font-family: var(--font-rounded)");
  expect(poster).toContain("font-weight: 700");
});

// The ring calendar begins the everyday helpers' board, at its far left under the app's name, the books right of it
// (user request, 29 November 2026; before, it ended the board at the right wall): it grows by the room it may take
// (`endsFor`'s `grow`, `--grow`), turns its face to the right, into the room, and shows its name big as the books'
// titles, a small star at each picture's foot and the part's name between the stars.
test("the ring calendar stands first at the left wall turned right, its stand touching the wall, its name big on top, a small star at each picture's foot", () => {
  const css = readFileSync(new URL("../styles/bookshelf-books.css", import.meta.url), "utf8");
  const tsx = readFileSync(new URL("../components/Bookshelf.tsx", import.meta.url), "utf8");
  const rule = (selector: string) => css.match(new RegExp(`\\n${selector.replace(/[.>]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  const [, turn] = rule(".shelf-calendar").match(/--turn: (-?[\d.]+)deg/) ?? [];
  expect(Number(turn)).toBeGreaterThanOrEqual(30);
  expect(rule(".shelf-calendar")).toContain("flex: var(--spines) 1 var(--grow, 0px)");
  // Not as wide as the board: capped by its height, at the left wall, with the room before the wall measured in the
  // page so the stand touches the wall and the front page stays clear of the post.
  expect(rule(".shelf-calendar")).toContain("max-width:");
  expect(rule(".shelf-calendar")).not.toContain("margin-left: auto");
  expect(rule(".shelf-daily-books > .shelf-calendar")).toContain("margin-left: var(--wall-room");
  expect(tsx).toContain('calendar.style.setProperty("--wall-room"');
  expect(tsx).toContain('querySelector<HTMLElement>(".shelf-wall.left")');
  // First in its group, and low enough that the name's sign and „mehr …“ under it lie clear of it.
  expect(tsx).toContain("const ordered = inShelfOrder(books);");
  expect(tsx).toContain('calendar.style.setProperty("--calendar-h"');
  // As tall as the name's sign above it allows, no lower (user request, 1 December 2026: „etwas mehr nach oben“).
  expect(tsx).toContain('[".shelf-sign", ".shelf-sign-more"]');
  expect(rule(".shelf-calendar")).toContain("height: var(--calendar-h,");
  expect(tsx).toMatch(/className="shelf-calendar-title"[^>]*>\s*\{t\(CALENDAR_TITLE\)\}\s*<\/span>\s*<CalendarGear \/>/);
  // Its name set as the picture books' titles are (user request, 27 November 2026): same weight, two balanced lines.
  const bookTitle = rule(".shelf-book-title");
  const title = rule(".shelf-calendar-title");
  for (const prop of ["font-weight", "line-height", "text-wrap"]) {
    expect(title).toContain(bookTitle.match(new RegExp(`${prop}: [^;]+;`))?.[0] ?? "missing");
  }
  // Big, so it is read at a glance (user request, 1 December 2026), in cream on a deep blue band that goes with the
  // sunny and sky-blue bands – never black on red, which looked odd (user feedback, 7 December 2026).
  expect(title).toContain("font-size: min(14cqh, 16cqw,");
  expect(title).toContain("color: #fff6dc");
  expect(rule(".shelf-calendar-head")).toContain("background: linear-gradient(#336fa8, #275a8a)");
  expect(title).not.toContain("font-family");
  expect(title).not.toContain("nowrap");
  // The part's name centred between the two stars on their line, never a row of its own under them.
  expect(rule(".shelf-calendar-label")).toContain("left: 50%");
  expect(rule(".shelf-calendar-label")).toContain("bottom: calc(var(--star) / 2");
  expect(rule(".shelf-calendar-part")).toMatch(/padding: [^;]*calc\(var\(--star\) \/ 2 \+ 1\.2cqh\);/);
  for (const box of [".shelf-daily-row", ".shelf-daily-books"]) expect(rule(box)).toContain("var(--grow, 0px)");
  expect(tsx).toContain("CALENDAR_WIDE");
  expect(tsx).toMatch(/<img src=\{pictures\[`kalender-\$\{card\}\.webp`\]\}[^>]*\/>\s*<CalendarStar \/>/);
  expect(rule(".shelf-calendar-star")).toContain("transform: translate(-50%, -50%)");
  expect(rule(".shelf-calendar-star")).toContain("top: 100%");
  expect(rule(".shelf-calendar-star")).toContain("left: 50%");
});
