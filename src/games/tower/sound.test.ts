import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// The tower's sounds were too loud next to its counting voice (user request, 9 December 2026): they play at half their
// loudness while it is played, and the voice keeps its own.
test("the tower plays its sounds quieter while it is played", () => {
  const play = readFileSync(new URL("./TowerPlay.tsx", import.meta.url), "utf8");
  const share = Number(play.match(/export const TOWER_SOUND_SHARE = ([\d.]+);/)?.[1]);
  expect(share).toBeGreaterThan(0);
  expect(share).toBeLessThanOrEqual(0.5);
  expect(play).toContain("useSoundShare(TOWER_SOUND_SHARE);");
});
