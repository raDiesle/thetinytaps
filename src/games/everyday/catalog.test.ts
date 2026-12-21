import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadStory, pageIdsOf, STORY_ENTRIES } from "./catalog";
import { PARENTS } from "./parents";
import { EVERYDAY_PARENTS, EVERYDAY_TRANSLATIONS } from "./story";
import { EVERYDAY_STORIES, pagesOf } from "./stories";

// The menu loads no story's text (code review, December 2026: every story's body and the parents' pages were some 84 KB
// gzip in the menu's chunks): catalog.ts keeps what the cards need, each story comes by `import()` when it is read.

const source = (file: string) => readFileSync(join(import.meta.dir, file), "utf8");

/** The modules a file imports at load time (`import … from "x"` and `import "x"`, not `import type`, not `import("x")`). */
const staticImports = (code: string) =>
  [...code.matchAll(/^import\s+(?!type\b)(?:[^;]*?from\s+)?"([^"]+)"/gms)].map((match) => match[1]).filter((path) => path.startsWith("."));

/** The story files, as `stories.ts` imports them (`./feelingIll` …). */
const STORY_FILES = [...source("stories.ts").matchAll(/^import \{ \w+ \} from "(\.\/\w+)";$/gm)].map((match) => match[1]).filter((path) => path !== "./names");

describe("Everyday Stories' menu stays small", () => {
  test.each(["EverydayGame.tsx", "catalog.ts", "story.ts", "names.ts", "openSort.ts", "settings.ts"])(
    "%s imports no story, no list of them and no parents' page",
    (file) => {
      for (const path of staticImports(source(file))) expect([...STORY_FILES, "./stories", "./parents", "./pictures"], file).not.toContain(path);
    },
  );

  test("the import check sees a story", () => {
    expect(STORY_FILES).toContain("./feelingIll");
    expect(staticImports('import { FEELING_ILL } from "./feelingIll";\nimport type { EverydayStory } from "./stories";')).toEqual(["./feelingIll"]);
  });

  test("the catalog names every story as it is, in the same order", () => {
    expect(STORY_ENTRIES.map((entry) => entry.id)).toEqual(EVERYDAY_STORIES.map((story) => story.id));
    for (const [i, story] of EVERYDAY_STORIES.entries()) {
      const entry = STORY_ENTRIES[i];
      expect({ emoji: entry.emoji, sort: entry.sort, unlisted: entry.unlisted }, story.id).toEqual({
        emoji: story.emoji,
        sort: story.sort,
        unlisted: story.unlisted,
      });
      // A page added to or taken from a story is listed here too, so the menu counts the pages its book shows.
      const ids = pagesOf(story).map((page) => page.id);
      expect(entry.pages, `${story.id}: pages: "${ids.join(" ")}"`).toBe(ids.join(" "));
      expect(pageIdsOf(entry)).toEqual(ids);
    }
  });

  test("a story loads its translation and its translated parents' page in the language it is read in, the menu none", async () => {
    const entry = STORY_ENTRIES[0];
    for (const language of ["de", "hi"] as const) {
      await loadStory(entry, language);
      expect(EVERYDAY_TRANSLATIONS[language]?.[entry.id], language).toBeDefined();
      expect(EVERYDAY_PARENTS[language]?.[entry.id], language).toBeDefined();
    }
    // The menu's page brings no part of the texts with it (`withTexts`), and nothing of the menu imports one.
    expect(readFileSync(join(import.meta.dir, "..", "..", "App.tsx"), "utf8")).not.toMatch(/withTexts\("everyday"/);
    for (const file of ["EverydayGame.tsx", "story.ts", "catalog.ts", "names.ts"])
      expect(source(file), file).not.toMatch(/texts-\w+-everyday|from "\.\/(de|zh|hi|es|ar|ru)"|parents\.\w\w"/);
  });

  test("each story loads its own text, with its parents' page", async () => {
    for (const entry of STORY_ENTRIES) {
      const loaded = await loadStory(entry);
      expect(loaded.story, entry.id).toBe(EVERYDAY_STORIES.find((story) => story.id === entry.id) as (typeof EVERYDAY_STORIES)[number]);
      expect(loaded.parents, entry.id).toBe(PARENTS[entry.id]);
    }
  });
});
