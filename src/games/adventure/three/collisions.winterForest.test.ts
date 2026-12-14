import { expect } from "bun:test";
import { heavyTest } from "@/heavyTest";
import { WINTER_FOREST } from "../stories/winterForest";
import { storyOverlaps } from "./collisions";

// One story per file, so the stories play side by side under `bun test --parallel` (see `collisions.ts`).

heavyTest("in Snowy Forest nothing reaches into Tapsi's body", () => {
  expect(storyOverlaps(WINTER_FOREST)).toEqual([]);
});
