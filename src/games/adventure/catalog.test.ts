import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { STORIES } from "./catalog";
import { CLOUD_TRIP } from "./stories/cloudTrip";
import { FIRE_RESCUE } from "./stories/fireRescue";
import { firstLanguage, STORY_LENGTHS, type Story, storyOfLength } from "./stories/story";
import { storyTimes } from "./three/player";
import { TREASURE_ISLAND } from "./stories/treasureIsland";
import { WINTER_FOREST } from "./stories/winterForest";

// The start screen loads neither three.js nor a story (code review R-P11, November 2026: its chunk was 1.17 MB, fetched
// ahead from the book's table of contents): catalog.ts keeps what the cards need, each story and the player come by
// `import()` when played.

const source = (file: string) => readFileSync(join(import.meta.dir, file), "utf8");

/** The modules a file imports at load time (`import … from "x"`, not `import type`, not `import("x")`). */
const staticImports = (code: string) => [...code.matchAll(/^import\s+(?!type\b)[^;]*?from\s+"([^"]+)"/gms)].map((match) => match[1]);

describe("Bewegungsabenteuer's start screen stays small", () => {
  test.each(["AdventureGame.tsx", "catalog.ts"])("%s imports neither three.js, the player nor a story", (file) => {
    for (const path of staticImports(source(file))) {
      expect(path, file).not.toMatch(/^three(\/|$)/);
      expect(path, file).not.toMatch(/AdventurePlay$/);
      // story.ts holds only types and small helpers; each story's folder is the heavy part.
      expect(path, file).not.toMatch(/^\.\/stories\/(?!story$)[^/]+(\/index)?$/);
      expect(path, file).not.toMatch(/^\.\/three\//);
    }
  });

  const stories: Record<string, Story> = { schatzinsel: TREASURE_ISLAND, wolkenreise: CLOUD_TRIP, feuerwehr: FIRE_RESCUE, winterwald: WINTER_FOREST };

  test("the catalog lists every story once, with its title and language", () => {
    expect(STORIES.map((s): string => s.id).sort()).toEqual(Object.keys(stories).sort());
    for (const entry of STORIES) {
      const story = stories[entry.id];
      expect(entry.title, entry.id).toBe(story.sequence.title);
      expect(entry.language, entry.id).toBe(firstLanguage(story));
      expect(entry.translations, entry.id).toBe(story.translations);
    }
  });

  test("each start slip tells its version's stations and seconds", () => {
    for (const entry of STORIES) {
      const story = stories[entry.id];
      // A story with versions has a slip for each length, in the order offered; one without has one slip.
      expect(
        entry.sizes.map((size) => size.length),
        entry.id,
      ).toEqual(story.versions ? STORY_LENGTHS : [undefined]);
      for (const size of entry.sizes) {
        const played = size.length ? storyOfLength(story, size.length) : story;
        expect(size.stations, `${entry.id} ${size.length}`).toBe(played.sequence.steps.length);
        expect(size.seconds, `${entry.id} ${size.length}`).toBe(Math.round(storyTimes(played).total));
      }
    }
  });

  test("each entry loads its own story", async () => {
    for (const entry of STORIES) expect(await entry.load()).toBe(stories[entry.id]);
  });
});
