import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { checkFlapStory } from "@/components/flapStoryChecks";
import { type FlapBox, partsOf } from "@/lib/flaps";
import { SNOW_BLANKET_AR } from "./ar";
import { SNOW_BLANKET_DE } from "./de";
import { SNOW_BLANKET_ES } from "./es";
import { SNOW_BLANKET_HI } from "./hi";
import { SNOW_BLANKET_TITLE } from "./names";
import { SNOW_BLANKET_PARENTS, SNOW_BLANKET_SOURCES } from "./parents";
import { SNOW_BLANKET_RU } from "./ru";
import { REFRAIN, SNOW_BLANKET_FLAPS, SNOW_BLANKET_PAGES, SNOW_BLANKET_STATIONS, SNOW_BLANKET_STORY } from "./snowBlanket";
import { PARTS, partFile, pictureFile, promptOf, SNOW_BLANKET_PICTURE_QUEUE, snowBlanketPicture } from "./snowBlanketPictures";
import { SNOW_BLANKET_ZH } from "./zh";

/** Every translation of the story (root CLAUDE.md: every new text in all seven app languages at once). */
const TRANSLATIONS = { de: SNOW_BLANKET_DE, zh: SNOW_BLANKET_ZH, hi: SNOW_BLANKET_HI, es: SNOW_BLANKET_ES, ar: SNOW_BLANKET_AR, ru: SNOW_BLANKET_RU };

/** „Shh. Sleep tight until spring.“ in every other language. */
const REFRAINS = {
  de: "Psst. Schlaf gut bis zum Frühling.",
  zh: "嘘，好好睡吧，一直睡到春天。",
  hi: "श्श्श। वसंत तक चैन से सोओ।",
  es: "Shhh. Que duermas bien hasta la primavera.",
  ar: "هُسّ. نومًا هنيئًا حتى الربيع.",
  ru: "Тсс. Спокойного сна до самой весны.",
};

/** Grandma in each language, as the other stories with her call her. */
const GRANDMA = { de: "Oma", zh: "奶奶", hi: "दादी", es: "abuela", ar: "الجدّة", ru: "абушк" };

const THINGS = SNOW_BLANKET_PAGES.flatMap((page) => page.things.map((thing) => ({ page, thing })));

describe("The Snow Tucks Everyone In", () => {
  // Nobody under the snow is woken (FLAP-STORIES.md): uncovered, every sleeper is tucked in again by the next tap, and a
  // thing's last step – where the flaps moving by themselves stop – is always the covered one.
  test("every sleeper is covered first, uncovered by a tap and tucked in again by the next", () => {
    for (const id of SNOW_BLANKET_STATIONS) {
      const [thing] = SNOW_BLANKET_FLAPS[id].things;
      expect(thing, id).toBeDefined();
      const cover = thing.parts.find((p) => p.move);
      expect(cover?.moved, id).toEqual([1]);
      expect(thing.steps.length, id).toBe(3);
      expect(thing.again, id).toBe(1);
    }
  });

  test("the sleepers' pages and only they end in the refrain", () => {
    expect(SNOW_BLANKET_PAGES.filter((p) => p.text.endsWith(REFRAIN)).map((p) => p.id)).toEqual([...SNOW_BLANKET_STATIONS]);
  });

  test("the flashlight goes on at the start and out at the end, and the book is dark after it", () => {
    const light = (id: string) => SNOW_BLANKET_FLAPS[id].things[0]?.lights?.[0];
    expect(light("taschenlampe")?.on).toEqual([1]);
    expect(light("lampe")?.on).toEqual([0]);
    expect(light("lampe")?.dark).toBe("all");
    expect(SNOW_BLANKET_FLAPS.lampe.duskAfter).toBeGreaterThanOrEqual(0.8);
  });

  test("Grandma is in every language where she is in the English", () => {
    for (const [lang, tale] of Object.entries(TRANSLATIONS))
      for (const page of SNOW_BLANKET_PAGES)
        if (page.text.includes("Grandma")) expect(tale.pages[page.id], `${lang} ${page.id}`).toContain(GRANDMA[lang as keyof typeof GRANDMA]);
  });

  test("what lies there is inside the picture", () => {
    const inside = ({ x, y, w, h }: FlapBox) => x >= 0 && y >= 0 && x + w <= 100 && y + h <= 100.5;
    // The blanket runs out of the picture at the bed's foot.
    for (const { page, thing } of THINGS)
      for (const part of thing.parts) if (part.picture !== "bettdecke") expect(inside(part.box), `${page.id} ${part.picture}`).toBe(true);
  });

  test("a sleeper lies under its cover, which hides it whole", () => {
    for (const id of SNOW_BLANKET_STATIONS) {
      const [thing] = SNOW_BLANKET_FLAPS[id].things;
      const sleeper = thing.parts.find((p) => !p.move)?.box;
      const cover = thing.parts.find((p) => p.move)?.box;
      if (!sleeper || !cover) throw new Error(id);
      expect(sleeper.x >= cover.x && sleeper.y >= cover.y, id).toBe(true);
      expect(sleeper.x + sleeper.w <= cover.x + cover.w && sleeper.y + sleeper.h <= cover.y + cover.h, id).toBe(true);
    }
  });

  test("every part has its prompt", () => {
    const used = new Set(Object.values(SNOW_BLANKET_FLAPS).flatMap(partsOf));
    expect([...used].sort()).toEqual(Object.keys(PARTS).sort());
  });

  test("the prompts name everybody in the picture, the time of day, and paint the flashlight off where the app lights it", () => {
    for (const page of SNOW_BLANKET_PAGES) {
      const prompt = promptOf(page);
      for (const who of page.cast) expect(prompt.toLowerCase(), `${page.id}: ${who}`).toContain(`${who === "oma" ? "grandma" : who}, a`);
      expect(prompt, page.id).toMatch(/evening|dusk|night|late/i);
      if (page.things.some((t) => t.lights)) expect(prompt, page.id).toContain("The flashlight is switched off");
      for (const ref of snowBlanketPicture(page).ref ?? []) expect(ref, page.id).not.toBe(pictureFile(page.id));
    }
  });

  test("what isn't made yet waits in the queue", () => {
    const queued = new Set(SNOW_BLANKET_PICTURE_QUEUE.map((q) => q.file));
    for (const file of [...SNOW_BLANKET_PAGES.map((p) => pictureFile(p.id)), ...Object.keys(PARTS).map(partFile)])
      expect(queued.has(file) || existsSync(file), file).toBe(true);
    expect(new Set(SNOW_BLANKET_PICTURE_QUEUE.map((q) => q.id)).size).toBe(SNOW_BLANKET_PICTURE_QUEUE.length);
  });

  test("its name stands in every app language, and its parents' page names real sources", () => {
    for (const lang of ["en", "de", "zh", "hi", "es", "ar", "ru"] as const) expect(SNOW_BLANKET_TITLE[lang], lang).toBeTruthy();
    expect(SNOW_BLANKET_SOURCES.length).toBeGreaterThanOrEqual(5);
    for (const source of SNOW_BLANKET_SOURCES) expect(source.url, source.name).toMatch(/^https:\/\//);
  });
});

describe("The Snow Tucks Everyone In, as every flap story", () => {
  checkFlapStory({
    chapters: SNOW_BLANKET_STORY,
    translations: TRANSLATIONS,
    refrain: { en: REFRAIN, ...REFRAINS },
    stations: SNOW_BLANKET_STATIONS,
    intro: 3,
    parents: SNOW_BLANKET_PARENTS,
  });
});
