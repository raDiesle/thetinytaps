import { describe, expect } from "bun:test";
import { heavyTest } from "@/heavyTest";
import { routeBounds, routePhase } from "./routeGrid";
import { TREASURE_ISLAND } from "./stories/treasureIsland";
import { storyFrame, storyTimes } from "./three/player";

// The route's parts played through Die Schatzinsel with the player's own clock (`routeGrid.ts`).
describe("the route through a whole story", () => {
  heavyTest("it shows a pause while the child has nothing to do, and the step's number while it moves along", () => {
    const story = TREASURE_ISLAND;
    const { starts, total } = storyTimes(story);
    const at = (t: number) => routePhase(storyFrame(story, starts, t, t - 0.01, 0.01));
    // The opening and travelling to the first station, Tapsi showing the wave: the pause before step 1.
    expect(at(1)).toBe(0);
    expect(at(starts[0] + story.lead[0] - 0.1)).toBe(0);
    // Waving along with Tapsi: step 1 itself.
    expect(at(starts[0] + story.lead[0] + 0.1)).toBe(1);
    // The praise after it already belongs to the pause before the next step.
    expect(at(starts[1] - 0.1)).toBe(2);
    expect(at(starts[1] + 0.1)).toBe(2);
    // After the last step's praise: the end, every part played.
    expect(at(total)).toBe(2 * starts.length);
    // Every part comes once, in order.
    const seen: number[] = [];
    for (let t = 0; t <= total; t += 0.1) if (seen.at(-1) !== at(t)) seen.push(at(t));
    expect(seen).toEqual(Array.from({ length: 2 * starts.length + 1 }, (_, i) => i));
  });

  heavyTest("each part's groove fills exactly while that part plays", () => {
    for (const story of [TREASURE_ISLAND, ...Object.values(TREASURE_ISLAND.versions ?? {})]) {
      const { starts, total } = storyTimes(story);
      const bounds = routeBounds(story);
      expect(bounds.length).toBe(2 * starts.length + 1);
      for (let t = 0; t < total; t += 0.25) {
        const part = routePhase(storyFrame(story, starts, t, t - 0.01, 0.01));
        if (part === 2 * starts.length) expect(t).toBeGreaterThanOrEqual(bounds.at(-1)! - 1e-9);
        else {
          expect(t).toBeGreaterThanOrEqual(bounds[part] - 1e-9);
          expect(t).toBeLessThan(bounds[part + 1] + 1e-9);
        }
      }
    }
  });
});
