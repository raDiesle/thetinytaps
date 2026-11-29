import { describe, expect, test } from "bun:test";
import { CLOUD_TRIP } from "../stories/cloudTrip";
import { FIRE_RESCUE } from "../stories/fireRescue";
import { TREASURE_ISLAND } from "../stories/treasureIsland";
import { S } from "../stories/treasureIsland/script";
import { restPose } from "./guide";
import { awayFromRest, routePoses } from "./routePoses";

describe("the route's figures", () => {
  // Die Schatzinsel's shorter lengths are stories of their own, with their own steps on the route.
  const versions = Object.values(TREASURE_ISLAND.versions ?? {}).filter((v) => v !== TREASURE_ISLAND);
  for (const [n, story] of [TREASURE_ISLAND, ...versions, CLOUD_TRIP, FIRE_RESCUE].entries()) {
    test(`${n} ${story.sequence.id} (${story.sequence.steps.length} steps): one moving pose per step, standing in its picture`, () => {
      const poses = routePoses(story);
      expect(poses).toHaveLength(story.sequence.steps.length);
      for (const pose of poses) {
        // Every step shows its movement, never the figure standing still.
        expect(awayFromRest(pose)).toBeGreaterThan(awayFromRest(restPose()) + 0.3);
        expect(Math.abs(pose.shift)).toBeLessThanOrEqual(0.1);
      }
    });
  }

  test("the steps done sitting are drawn sitting", () => {
    const poses = routePoses(TREASURE_ISLAND);
    for (const step of [S.sit, S.paddle]) expect(poses[step].legL.lift).toBeGreaterThan(1.2);
    expect(poses[S.stomp].legL.lift + poses[S.stomp].legR.lift).toBeLessThan(2);
  });
});
