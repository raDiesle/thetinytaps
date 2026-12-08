import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { bestFit, FACE_ASPECT, FILL_CARDS, flowGroups, joins, PICTURE_CARDS, pictureWidth } from "./fitGrid";

const named = (...sizes: number[]) => sizes.map((size) => ({ size, named: true }));

// User feedback, 1 December 2026, from Kleine Abenteuer: each group as a rectangle of whole rows left room empty
// beside „Aufzug“'s three cards – „Laufen“ goes on in the same row, left to right.
describe("flowGroups", () => {
  // User request, 1 December 2026: a sort running on into the next row is one coloured area.
  test("join a sort's pieces in rows one under the other where they share columns", () => {
    // Kleine Abenteuer in four columns: „Laufen“ starts in the first row's last column and fills the next two rows.
    const { segments } = flowGroups(named(3, 9, 8), 4);
    const walks = segments.filter((s) => s.group === 1);
    expect(joins(walks[0], segments)).toEqual({ above: undefined, below: walks[1] });
    expect(joins(walks[1], segments)).toEqual({ above: walks[0], below: walks[2] });
    // „Aufzug“ beside it in the first row joins nothing: it is a sort of its own.
    expect(joins(segments[0], segments)).toEqual({ above: undefined, below: undefined });
    // Pieces in two rows that share no column stay apart: two cards at a row's end, two at the next one's start.
    const apart = flowGroups(named(2, 4), 4).segments.filter((s) => s.group === 1);
    expect(joins(apart[0], apart)).toEqual({ above: undefined, below: undefined });
  });

  test("a group starts right where the one before it ends, in the same row", () => {
    // Kleine Abenteuer: three lift stories, nine walks, eight to do, in five columns.
    const { segments, rows, labelRows } = flowGroups(named(3, 9, 8), 5);
    expect(rows).toBe(4);
    expect(segments).toEqual([
      { group: 0, row: 0, column: 0, width: 3, first: true },
      { group: 1, row: 0, column: 3, width: 2, first: true },
      { group: 1, row: 1, column: 0, width: 5, first: false },
      { group: 1, row: 2, column: 0, width: 2, first: false },
      { group: 2, row: 2, column: 2, width: 3, first: true },
      { group: 2, row: 3, column: 0, width: 5, first: false },
    ]);
    // Only a row in which a group starts keeps a track for its name.
    expect(labelRows).toEqual([true, false, true, false]);
  });

  test("a group without a name takes no track for one", () => {
    // The Timer: its timed pictures without a name, then its ways of taking turns.
    const { labelRows } = flowGroups([{ size: 16, named: false }, ...named(3)], 7);
    expect(labelRows).toEqual([false, false, true]);
  });

  // User request, 3 December 2026, from the Timer: its ways of taking turns always stand at the very right, one under the other.
  test("a last group that is aside takes the last column from the top, the others run on left of it", () => {
    const groups = [...named(3, 5, 4, 4), { size: 3, named: true, aside: true }];
    const { segments, rows, labelRows } = flowGroups(groups, 6);
    const aside = segments.filter((s) => s.group === 4);
    expect(aside).toEqual([
      { group: 4, row: 0, column: 5, width: 1, first: true },
      { group: 4, row: 1, column: 5, width: 1, first: false },
      { group: 4, row: 2, column: 5, width: 1, first: false },
    ]);
    // Sixteen cards in the five columns left of it: four rows, and no other card reaches the last column.
    expect(rows).toBe(4);
    for (const s of segments.filter((s) => s.group < 4)) expect(s.column + s.width).toBeLessThanOrEqual(5);
    expect(labelRows[0]).toBe(true);
    // Its pieces join into one column.
    expect(joins(aside[1], segments)).toEqual({ above: aside[0], below: aside[2] });
    // Taller than the others, it sets the rows; with one column it runs on after them.
    expect(flowGroups([...named(2), { size: 5, named: true, aside: true }], 3).rows).toBe(5);
    expect(flowGroups([...named(2), { size: 3, named: true, aside: true }], 1).segments.at(-1)).toEqual({
      group: 1,
      row: 4,
      column: 0,
      width: 1,
      first: false,
    });
  });

  test("every card has exactly one cell, in order", () => {
    for (const sizes of [[3, 8, 1], [1, 1, 1, 1, 1], [7], [2, 5, 2, 1], [10, 1], [10, 2, 1], [3, 9, 8]])
      for (let columns = 1; columns <= 8; columns++) {
        const { segments, rows } = flowGroups(named(...sizes), columns);
        const cells = segments.flatMap((s) => Array.from({ length: s.width }, (_, i) => s.row * columns + s.column + i));
        const count = sizes.reduce((a, b) => a + b, 0);
        expect(cells).toEqual(Array.from({ length: count }, (_, i) => i));
        expect(rows).toBe(Math.ceil(count / columns));
        for (const s of segments) expect(s.column + s.width).toBeLessThanOrEqual(columns);
      }
  });
});

describe("bestFit", () => {
  test("the Timer's sixteen timed pictures and its three of taking turns fit a tablet's screen", () => {
    // Measured at 1024 × 768: the list 969 px wide, 424 px of room under the head above the families.
    const fit = bestFit(19, 969, 424, false, [{ size: 16, named: false }, ...named(3)], 1.6);
    // The cards stand closer since 28 November 2026 (PICTURE_GAP), so their rows grew from 113 px; the ways of taking
    // turns run on right after the pictures (flowGroups).
    expect(fit).toEqual({ columns: 7, row: 123 });
  });

  test("cards with titles keep their wider minimum", () => {
    // The same room for nineteen cards with words: seven columns would leave each too narrow for its title.
    expect(bestFit(19, 969, 424, false, [{ size: 16, named: false }, ...named(3)])).toBeNull();
  });
});

// User feedback, 8 December 2026, from „Du wählst“ and Mutmach-Sätze: their cards stood in a card format of their own,
// at most 220 px high, three of them two over one with an empty cell. Then, stretched to the room's whole height, the
// cards were huge and their 3 : 2 pictures cut to a zoomed-in strip: each card keeps its face's shape (`FACE_ASPECT`).
describe("cards sharing the room", () => {
  test("take every cell, each as big as its face's shape allows", () => {
    // „Du wählst“ at 1280 × 720: three side by side, only as tall as a face that wide – never the room's 600 px.
    const wide = bestFit(3, 1220, 600, false, undefined, FILL_CARDS);
    expect(wide?.columns).toBe(3);
    expect(wide?.row).toBeLessThan(400);
    expect(wide?.row).toBe(Math.floor((1220 - 2 * 14) / 3 / FACE_ASPECT));
    // On a phone on its side the height sets the size.
    expect(bestFit(3, 800, 330, true, undefined, FILL_CARDS)).toEqual({ columns: 3, row: Math.floor(Math.min(330, (800 - 2 * 10) / 3 / FACE_ASPECT)) });
    // Upright, one under the other: never two over one.
    expect(bestFit(3, 360, 800, true, undefined, FILL_CARDS)?.columns).toBe(1);
    // The card drawn in the page has the same shape the grid planned for.
    const css = readFileSync(new URL("../styles/book.css", import.meta.url), "utf8");
    expect(Number(css.match(/--face-aspect:\s*([\d.]+)/)?.[1])).toBe(FACE_ASPECT);
    // Mutmach-Sätze’s two cards side by side, each in its face’s shape.
    expect(bestFit(2, 1220, 600, false, undefined, FILL_CARDS)).toEqual({ columns: 2, row: Math.floor((1220 - 14) / 2 / FACE_ASPECT) });
  });
});

describe("cards with a preview picture", () => {
  // User feedback, 25 November 2026, from Lebendige Welten's menus: the name stands in one line under a picture as big
  // as the room allows – never beside a small picture, broken into lines, or on the picture.
  test("are fitted for the biggest picture, never flat", () => {
    // Bewegungsabenteuer on a tablet: three cards in a row, each picture nearly the card's width.
    const fit = bestFit(3, 969, 450, false, undefined, PICTURE_CARDS);
    expect(fit?.columns).toBe(3);
    expect(pictureWidth((969 - 2 * 14) / 3, fit?.row ?? 0)).toBeGreaterThan(300);
  });

  test("take all the room on a phone or tablet, and stop growing only on a big screen", () => {
    // „Wie geht's dir?“ on a tablet: two cards, 969 × 390 px of room. Capped, their pictures were 333 px wide with a
    // third of the room left empty under and beside them (user request, November 2026).
    const tablet = bestFit(2, 969, 390, false, undefined, PICTURE_CARDS, false);
    const big = bestFit(2, 969, 390, false, undefined, PICTURE_CARDS, true);
    expect(tablet?.row).toBe(390);
    expect(big?.row).toBe(280);
    expect(pictureWidth((969 - 14) / 2, tablet?.row ?? 0)).toBeGreaterThan(460);
  });

  // User feedback, 1 December 2026, from Kleine Abenteuer: twenty pictures about 130 px wide on a computer could not be
  // made out – better to scroll down.
  test("scroll rather than shrink their pictures past recognising", () => {
    // Kleine Abenteuer at 1280 × 800: five columns, four rows and two names' tracks fit, each picture over 200 px wide.
    const computer = bestFit(20, 1204, 700, false, named(3, 9, 8), PICTURE_CARDS) ?? { columns: 0, row: 0 };
    expect(computer.columns).toBe(5);
    expect(pictureWidth((1204 - 4 * 22) / 5, computer.row)).toBeGreaterThanOrEqual(200);
    // On a tablet they would not: the menu scrolls, its pictures still at least 200 px wide and whole.
    const tablet = bestFit(20, 969, 600, false, named(3, 9, 8), PICTURE_CARDS, false) ?? { columns: 0, row: 0 };
    // Picture cards in named groups stand 22 px apart (GROUPED_PICTURE_GAP), so their areas keep a strip between them.
    const width = (969 - (tablet.columns - 1) * 22) / tablet.columns;
    expect(pictureWidth(width, tablet.row)).toBeGreaterThanOrEqual(200);
    expect(pictureWidth(width, tablet.row)).toBeGreaterThan(width - 6);
    // Kettenreaktion's 21 machines on a phone on its side: pictures 140 px wide or more, scrolling.
    const phone = bestFit(21, 805, 313, true, undefined, PICTURE_CARDS) ?? { columns: 0, row: 0 };
    expect(pictureWidth((805 - (phone.columns - 1) * 10) / phone.columns, phone.row)).toBeGreaterThanOrEqual(140);
  });

  // User request, 1 December 2026, from Lebendige Bilder: a menu that scrolls anyway shows one picture fewer in a row,
  // so they come out bigger.
  test("that scroll take one column fewer than the smallest picture would allow", () => {
    // Lebendige Bilder's 23 pictures on a phone on its side: 140 px would fit five in a row, they stand four.
    const phone = bestFit(23, 790, 290, true, undefined, PICTURE_CARDS) ?? { columns: 0, row: 0 };
    expect(phone.columns).toBe(4);
    expect(pictureWidth((790 - 3 * 10) / 4, phone.row)).toBeGreaterThan(180);
    // Never fewer than two where two fit.
    expect(bestFit(23, 320, 200, true, undefined, PICTURE_CARDS)?.columns).toBe(2);
  });

  // User request, 28 November 2026, from Kettenreaktion's and the Timer's menus: the card is the picture, with no paper
  // frame round it, and the name lies across its foot on a band of paper, still in one line.
  test("are the picture itself, with their name in one line across its foot", () => {
    const css = readFileSync("src/styles/book.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const name = css.match(/:root \.game-card\.picture-card > \.game-title \{([^}]*)\}/)?.[1] ?? "";
    expect(name).toContain("white-space: nowrap");
    expect(name).toMatch(/background:/);
    const card = css.match(/:root \.game-card\.picture-card \{([^}]*)\}/)?.[1] ?? "";
    expect(card).toMatch(/padding:\s*0;/);
    expect(card).toMatch(/justify-content:\s*flex-end/);
    const picture = css.match(/:root \.game-card\.picture-card > \.game-emoji\.with-picture \{([^}]*)\}/)?.[1] ?? "";
    expect(picture).toMatch(/inset:\s*0/);
    // The grid reckons the whole card as picture: only its border is not.
    expect(pictureWidth(304, 204)).toBe(300);
    // The Timer's cards, which are the picture, fill their card too.
    expect(css.match(/:root \.mode-art-card > \.mode-art \{([^}]*)\}/)?.[1]).toMatch(/inset:\s*0/);
  });

  test("leave no cell empty for a picture only a little bigger", () => {
    // Three cards on a tablet: two over one would make each picture 4 % bigger.
    expect(bestFit(3, 969, 450, false, undefined, PICTURE_CARDS)?.columns).toBe(3);
  });

  test("a table of contents shrinks its names alike rather than letting a long one push its line off the page", () => {
    // Bewegungsabenteuer on a phone on its side reached past the screen's edge once the lines grew (November 2026).
    const css = readFileSync("src/styles/book.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css.match(/\n\.toc-title \{([^}]*)\}/)?.[1]).toContain("max-width: 100%");
    expect(css.match(/\n\.toc-line \{([^}]*)\}/)?.[1]).toContain("min-width: 0");
    for (const size of css.matchAll(/\.toc-title \{[^}]*font-size:([^;]*);/g)) expect(size[1]).toContain("var(--name-fit, 1)");
    expect(readFileSync("src/components/BookContents.tsx", "utf8")).toContain('fitNames(list, ".toc-title")');
  });
});
