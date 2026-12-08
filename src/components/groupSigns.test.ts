import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

/*
 * The shelf's group signs („Alltagshelfer“, „Vorlesegeschichten“, „Lernspiele“) are told apart by their colours: each
 * names its group (`GroupSign group`), and each group has a paint and a metal of its own (user request, 8 December 2026:
 * three alike brass rails and brown signs looked like one group).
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
});
