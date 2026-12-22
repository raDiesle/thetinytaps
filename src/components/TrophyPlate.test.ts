import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../styles/bookshelf.css", import.meta.url), "utf8");
const drawer = readFileSync(new URL("./RoomOptions.tsx", import.meta.url), "utf8");
const plate = readFileSync(new URL("./TrophyPlate.tsx", import.meta.url), "utf8");
const shelf = readFileSync(new URL("./Bookshelf.tsx", import.meta.url), "utf8");

// The way into the trophy room is a small brass plate like the music's, the last on the grown-ups' drawer at its far
// right (user request, 22 December 2026: the wooden sign with a big golden cup nailed into the picture books'
// compartment, glinting now and then, caught the eye too much).
test("the trophy room's way is the last brass plate on the drawer, at its far right", () => {
  const body = drawer.match(/export function RoomDrawer\(\) \{([\s\S]*?)\n\}/)?.[1] ?? "";
  expect(body.trim().endsWith("<TrophyPlate />\n    </div>\n  );")).toBe(true);
  expect(plate).toContain('className="room-plate room-plate-trophies"');
  expect(shelf).not.toContain("TrophyPlate");
});

// Like the other plates: no rule of its own making it bigger, brighter or moving, and the old sign's glints stay gone.
test("the trophy plate looks like the other plates and never moves by itself", () => {
  expect(css).not.toContain(".room-plate-trophies");
  expect(css).not.toContain("shelf-trophy");
  expect(css).not.toContain("trophy-glint");
});
