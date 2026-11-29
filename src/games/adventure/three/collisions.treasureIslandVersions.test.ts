import { expect } from "bun:test";
import { heavyTest } from "@/heavyTest";
import { TREASURE_ISLAND } from "../stories/treasureIsland";
import { storyOverlaps } from "./collisions";

// The normal and the short version of Die Schatzinsel (versions.ts): other ways between the stations and another end
// at the chest standing in the way, so they are played through too. A file of their own, to run beside the long one.

heavyTest("in the shorter versions of Die Schatzinsel nothing reaches into Tapsi's body", () => {
  for (const length of ["normal", "kurz"] as const) {
    expect(storyOverlaps(TREASURE_ISLAND.versions![length]!), length).toEqual([]);
  }
});
