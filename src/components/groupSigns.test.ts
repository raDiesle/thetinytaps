import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

/*
 * The shelf's group signs („Alltagshelfer“, „Vorlesegeschichten“, „Lernspiele“) are told apart by their colours: each
 * names its group (`GroupSign group`), and each group has a paint and a metal of its own (user request, 8 December 2026:
 * three alike brass rails and brown signs looked like one group). Its books wear that colour too (`GROUP_CLOTH`; user
 * request, 17 December 2026: a colour per book made the shelf a jumble where nothing was found).
 */
const shelf = readFileSync(new URL("./Bookshelf.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../styles/bookshelf-books.css", import.meta.url), "utf8");
const GROUPS = ["helpers", "stories", "learning"];

/** The value of a custom property in a group's own rule. */
function colourOf(group: string, property: string): string | undefined {
  const rule = css.match(new RegExp(`\\.shelf-group\\[data-group="${group}"\\]\\s*\\{([^}]*)\\}`))?.[1];
  return rule?.match(new RegExp(`${property}:\\s*([^;]+);`))?.[1].trim();
}

describe("group signs on the shelf", () => {
  test("every sign names its group", () => {
    const signs = [...shelf.matchAll(/<GroupSign\b[^>]*>/g)].map((m) => m[0]);
    expect(signs.length).toBeGreaterThan(0);
    for (const sign of signs) expect(sign).toMatch(new RegExp(`group="(${GROUPS.join("|")})"`));
  });

  for (const property of ["--paint", "--metal"]) {
    test(`each group has a ${property} of its own`, () => {
      const colours = GROUPS.map((group) => colourOf(group, property));
      for (const colour of colours) expect(colour).toBeDefined();
      expect(new Set(colours).size).toBe(GROUPS.length);
    });
  }

  /** A `#rrggbb` colour's hue, in degrees. */
  const hue = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
    return ((Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180) / Math.PI + 360) % 360;
  };

  test("a group's books all wear the colour of its sign", () => {
    const cloths = Object.fromEntries(
      [...(shelf.match(/const GROUP_CLOTH[^{]*\{([^}]*)\}/)?.[1] ?? "").matchAll(/(\w+): "(#[0-9a-f]{6})"/g)].map((m) => [m[1], m[2]]),
    );
    expect(Object.keys(cloths).sort()).toEqual([...GROUPS].sort());
    for (const group of GROUPS) {
      const apart = Math.abs(hue(cloths[group]) - hue(colourOf(group, "--paint") ?? ""));
      expect(Math.min(apart, 360 - apart), group).toBeLessThan(35);
    }
    // No book to take gets a cloth of its own: every `colour`, `--c` and `--w1` comes from the group's.
    for (const [, value] of shelf.matchAll(/(?:\bcolour|"--w1"): ([^,}]+)/g)) expect(value).toMatch(/^(?:GROUP_CLOTH|book\.colour)/);
  });

  test("the picture books' covers have no line under their picture", () => {
    expect(shelf).not.toContain("shelf-book-blurb");
    expect(css).not.toContain("shelf-book-blurb");
  });
});
