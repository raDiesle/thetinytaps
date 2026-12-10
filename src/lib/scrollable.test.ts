import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { type ScrollNode, scrollsUnder } from "./scrollable";

/** A fake element: its overflow and how much it holds against its room. */
type Fake = ScrollNode & { overflowX: string; overflowY: string };

const box = (parent: Fake | null, over: Partial<Fake> = {}): Fake => ({
  scrollHeight: 100,
  clientHeight: 100,
  scrollWidth: 100,
  clientWidth: 100,
  overflowX: "visible",
  overflowY: "visible",
  parentElement: parent,
  ...over,
});
const overflowOf = (node: ScrollNode) => node as Fake;

describe("scrollsUnder", () => {
  test("a touch inside a long page that scrolls may scroll it", () => {
    const page = box(box(null, { overflowY: "hidden" }), { overflowY: "auto", scrollHeight: 4000, clientHeight: 390 });
    const card = box(box(page));
    expect(scrollsUnder(card, overflowOf)).toBe(true);
  });

  test("a box that could scroll but has nothing more to show keeps the swipe blocked", () => {
    const panel = box(null, { overflowY: "auto", scrollHeight: 390, clientHeight: 390 });
    expect(scrollsUnder(box(panel), overflowOf)).toBe(false);
  });

  test("a hidden overflow never counts, however much it holds", () => {
    const area = box(null, { overflowY: "hidden", scrollHeight: 4000, clientHeight: 390 });
    expect(scrollsUnder(box(area), overflowOf)).toBe(false);
  });

  test("a row scrolling sideways counts too", () => {
    const row = box(null, { overflowX: "scroll", scrollWidth: 900, clientWidth: 400 });
    expect(scrollsUnder(row, overflowOf)).toBe(true);
  });
});

test("the play guards let a finger scroll what really scrolls (Sprüche & Karten could not be scrolled on a phone)", () => {
  const guards = readFileSync(new URL("../components/gameExit.tsx", import.meta.url), "utf8");
  expect(guards).toContain("scrollsUnder(");
});
