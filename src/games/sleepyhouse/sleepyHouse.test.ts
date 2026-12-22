import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { checkFlapStory } from "@/components/flapStoryChecks";
import { partsOf } from "@/lib/flaps";
import { SLEEPY_HOUSE_AR } from "./ar";
import { SLEEPY_HOUSE_DE } from "./de";
import { SLEEPY_HOUSE_ES } from "./es";
import { SLEEPY_HOUSE_HI } from "./hi";
import { SLEEPY_HOUSE_LINE, SLEEPY_HOUSE_TITLE } from "./names";
import { SLEEPY_HOUSE_PARENTS, SLEEPY_HOUSE_SOURCES } from "./parents";
import { SLEEPY_HOUSE_RU } from "./ru";
import { REFRAIN, SLEEPY_HOUSE_FLAPS, SLEEPY_HOUSE_PAGES, SLEEPY_HOUSE_STATIONS, SLEEPY_HOUSE_STORY } from "./sleepyHouse";
import { PARTS, partFile, pictureFile, promptOf, SLEEPY_HOUSE_PICTURE_QUEUE, sleepyHousePicture } from "./sleepyHousePictures";
import { SLEEPY_HOUSE_ZH } from "./zh";

/** Every translation of the story (root CLAUDE.md: every new text in all seven app languages at once). */
const TRANSLATIONS = { de: SLEEPY_HOUSE_DE, zh: SLEEPY_HOUSE_ZH, hi: SLEEPY_HOUSE_HI, es: SLEEPY_HOUSE_ES, ar: SLEEPY_HOUSE_AR, ru: SLEEPY_HOUSE_RU };

/** The sentence that returns on every page where a part of the house goes quiet. */
const REFRAINS = {
  de: "Pst, kleines Haus. Gute Nacht.",
  zh: "嘘，小房子，晚安。",
  hi: "श्श्श, नन्हे घर। शुभ रात्रि।",
  es: "Shhh, casita. Buenas noches.",
  ar: "هُسْ يا بيتنا الصغير. تصبح على خير.",
  ru: "Тш-ш, домик. Спокойной ночи.",
};

describe("The House That Couldn't Sleep", () => {
  // The story's own course: the house is put to bed downstairs first, then upstairs, and the child's own window last.
  test("the house goes quiet room by room, the child's own curtain last", () => {
    expect(SLEEPY_HOUSE_PAGES.findLast((p) => p.things.length > 0)?.id).toBe("vorhang");
    expect(SLEEPY_HOUSE_STATIONS.at(-1)).toBe("vorhang");
    expect(SLEEPY_HOUSE_STORY.map((c) => c.id)).toEqual(["abend", "unten", "oben", "still"]);
  });

  // Nothing in a picture frightens, and the last pages end in being close, not in sleep ordered or promised.
  test("it ends with a grown-up close and Papa snoring, never with sleep promised", () => {
    const last = SLEEPY_HOUSE_PAGES.at(-1);
    expect(last?.text).toContain("Mama");
    expect(SLEEPY_HOUSE_PAGES.some((p) => p.id === "schnarchen" && p.cast.includes("papa"))).toBe(true);
    for (const page of SLEEPY_HOUSE_PAGES) expect(page.text, page.id).not.toMatch(/\b(falls asleep|asleep now|ghost|dark scary|bad)\b/i);
  });

  test("every part has its prompt, and no page's name", () => {
    const used = new Set(Object.values(SLEEPY_HOUSE_FLAPS).flatMap(partsOf));
    expect([...used].sort()).toEqual(Object.keys(PARTS).sort());
    for (const part of used) expect(SLEEPY_HOUSE_FLAPS[part] === undefined, part).toBe(true);
  });

  test("the prompts name everybody in the picture, say the time of day, and the light the app puts out is not painted", () => {
    for (const page of SLEEPY_HOUSE_PAGES) {
      const prompt = promptOf(page);
      for (const who of page.cast) expect(prompt.toLowerCase(), `${page.id}: ${who}`).toContain(`${who}, a `);
      expect(page.picture, page.id).toMatch(/\b(evening|night)\b/);
      if (page.things.some((t) => t.lights?.length && !t.parts.length)) expect(prompt, page.id).toContain("is not lit");
      for (const ref of sleepyHousePicture(page).ref ?? []) expect(ref, page.id).not.toBe(pictureFile(page.id));
    }
  });

  test("what isn't made yet waits in the queue", () => {
    const queued = new Set(SLEEPY_HOUSE_PICTURE_QUEUE.map((q) => q.file));
    for (const file of [...SLEEPY_HOUSE_PAGES.map((p) => pictureFile(p.id)), ...Object.keys(PARTS).map(partFile)])
      expect(queued.has(file) || existsSync(file), file).toBe(true);
    expect(new Set(SLEEPY_HOUSE_PICTURE_QUEUE.map((q) => q.id)).size).toBe(SLEEPY_HOUSE_PICTURE_QUEUE.length);
  });

  test("its name and line stand in every app language, and its parents' words have sources", () => {
    for (const lang of ["en", "de", "zh", "hi", "es", "ar", "ru"] as const) {
      expect(SLEEPY_HOUSE_TITLE[lang], lang).toBeTruthy();
      expect(SLEEPY_HOUSE_LINE[lang], lang).toBeTruthy();
    }
    expect(SLEEPY_HOUSE_SOURCES.length).toBeGreaterThanOrEqual(3);
    for (const source of SLEEPY_HOUSE_SOURCES) expect(source.url).toMatch(/^https:\/\//);
  });
});

// The checks every flap story shares (src/components/FLAP-STORIES.md).
describe("The House That Couldn't Sleep, as every flap story", () => {
  checkFlapStory({
    chapters: SLEEPY_HOUSE_STORY,
    translations: TRANSLATIONS,
    refrain: { en: REFRAIN, ...REFRAINS },
    stations: SLEEPY_HOUSE_STATIONS,
    intro: 4,
    parents: SLEEPY_HOUSE_PARENTS,
  });
});
