import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { checkFlapStory } from "@/components/flapStoryChecks";
import { gameOfPath } from "@/lib/trophies";
import { DARKEST_BY_DAY, type FlapBox, LIGHT_INK_FROM, nextStep, partsOf } from "@/lib/flaps";
import { LAST_LIGHT_AR } from "./ar";
import { LAST_LIGHT_DE } from "./de";
import { LAST_LIGHT_ES } from "./es";
import { LAST_LIGHT_HI } from "./hi";
import { LAST_LIGHT_FLAPS, LAST_LIGHT_PAGES, LAST_LIGHT_STORY, REFRAIN } from "./lastLight";
import { LAST_LIGHT_PICTURE_QUEUE, lastLightPicture, PARTS, partFile, pictureFile, promptOf } from "./lastLightPictures";
import { LAST_LIGHT_TITLE } from "./names";
import { LAST_LIGHT_PARENTS } from "./parents";
import { LAST_LIGHT_RU } from "./ru";
import { LAST_LIGHT_ZH } from "./zh";

/** Every translation of the story (root CLAUDE.md: every new text in all seven app languages at once). */
const TRANSLATIONS = { de: LAST_LIGHT_DE, zh: LAST_LIGHT_ZH, hi: LAST_LIGHT_HI, es: LAST_LIGHT_ES, ar: LAST_LIGHT_AR, ru: LAST_LIGHT_RU };

/** Tapsi's name in each language's own script (root CLAUDE.md, Language). */
const TAPSI = { de: "Tapsi", zh: "塔普西", hi: "टैप्सी", es: "Tapsi", ar: "تابسي", ru: "Тапси" };

/** The sentence that returns on every page where somebody falls asleep. */
const REFRAINS = {
  de: "Schlaf gut. Bis morgen.",
  zh: "晚安，明天见。",
  hi: "शुभ रात्रि। कल मिलेंगे।",
  es: "Que duermas bien. Hasta mañana.",
  ar: "تصبحون على خير. إلى الغد.",
  ru: "Спокойной ночи. До завтра.",
};

const THINGS = LAST_LIGHT_PAGES.flatMap((page) => page.things.map((thing) => ({ page, thing })));

describe("The Last Light in the Forest", () => {
  test("every page has its own id, a short English text and a picture", () => {
    expect(new Set(LAST_LIGHT_PAGES.map((p) => p.id)).size).toBe(LAST_LIGHT_PAGES.length);
    for (const page of LAST_LIGHT_PAGES) {
      expect(page.text.length, page.id).toBeLessThanOrEqual(110);
      expect(page.picture.length, page.id).toBeGreaterThan(20);
      expect(page.text, page.id).not.toMatch(/[äöüß„]|\b(und|die|der|das)\b/);
    }
  });

  test("everybody who falls asleep gets the same good night, and only they do", () => {
    const asleep = LAST_LIGHT_PAGES.filter((p) => p.text.endsWith(REFRAIN)).map((p) => p.id);
    expect(asleep).toEqual(["eichhoernchen", "schmetterling", "hummel", "reh", "schnecke", "enten", "meisen", "specht"]);
    for (const [lang, tale] of Object.entries(TRANSLATIONS))
      for (const page of LAST_LIGHT_PAGES)
        expect(tale.pages[page.id].endsWith(REFRAINS[lang as keyof typeof REFRAINS]), `${lang} ${page.id}`).toBe(asleep.includes(page.id));
  });

  // A bedtime story that promises or orders sleep makes it a test to pass (CLAUDE.md).
  test("nobody is told to sleep, scolded or frightened", () => {
    for (const page of LAST_LIGHT_PAGES)
      expect(page.text, page.id).not.toMatch(/\b(go to sleep|must|have to|hurry|quick\w*|be good|scary|afraid|monster|alone|o'clock)\b/i);
  });

  test("the book gets darker page by page and never stops where no ink reads well", () => {
    let before = 0;
    for (const page of LAST_LIGHT_PAGES) {
      expect(page.dusk, page.id).toBeGreaterThanOrEqual(before);
      before = page.duskAfter ?? page.dusk;
      expect(before, page.id).toBeGreaterThanOrEqual(page.dusk);
      for (const dusk of [page.dusk, before]) expect(dusk <= DARKEST_BY_DAY || (dusk >= LIGHT_INK_FROM && dusk <= 1), `${page.id} ${dusk}`).toBe(true);
    }
  });

  test("one or two things to tap a page, pages without any in between, and none on the last ones", () => {
    for (const page of LAST_LIGHT_PAGES) expect(page.things.length, page.id).toBeLessThanOrEqual(2);
    for (const page of LAST_LIGHT_PAGES.slice(-3)) expect(page.things, page.id).toEqual([]);
    expect(LAST_LIGHT_PAGES.findLast((p) => p.things.length > 0)?.id).toBe("licht");
  });

  test("every step a part or light names exists, and tapping on comes round", () => {
    for (const { page, thing } of THINGS) {
      const count = thing.steps.length;
      for (const steps of [...thing.parts.flatMap((p) => [p.moved ?? [], p.seen ?? []]), ...(thing.lights ?? []).map((l) => l.on)])
        for (const step of steps) expect(step < count, `${page.id}: step ${step} of ${count}`).toBe(true);
      expect(thing.again, page.id).toBeLessThan(count);
      expect(nextStep(thing, count - 1), page.id).toBe(thing.again);
      // Every tap shows something: two steps following each other never look the same.
      const look = (s: number) =>
        JSON.stringify([thing.parts.map((p) => [p.moved?.includes(s) ?? false, p.seen?.includes(s) ?? true]), thing.lights?.map((l) => l.on.includes(s))]);
      for (let s = 0; s < count; s++) expect(look(nextStep(thing, s)), `${page.id} after step ${s}`).not.toBe(look(s));
    }
  });

  test("what is tapped and what lies there is inside the picture", () => {
    const inside = ({ x, y, w, h }: FlapBox) => x >= 0 && y >= 0 && x + w <= 100 && y + h <= 100.5;
    for (const { page, thing } of THINGS) {
      expect(inside(thing.spot), page.id).toBe(true);
      // The blanket runs out of the picture at the bed's foot.
      for (const part of thing.parts) if (part.picture !== "bettdecke") expect(inside(part.box), `${page.id} ${part.picture}`).toBe(true);
    }
  });

  // A part's picture never has a page's name: the stand-ins of then looked both up by name, and the page „decke“ once
  // showed the part „decke“ as its ground.
  test("every part has its prompt and its picture, and no page's name", () => {
    const used = new Set(Object.values(LAST_LIGHT_FLAPS).flatMap(partsOf));
    expect([...used].sort()).toEqual(Object.keys(PARTS).sort());
    for (const part of used) {
      expect(LAST_LIGHT_FLAPS[part] === undefined, part).toBe(true);
      expect(existsSync(partFile(part)), part).toBe(true);
    }
    for (const page of LAST_LIGHT_PAGES) expect(existsSync(pictureFile(page.id)), page.id).toBe(true);
  });

  test("the prompts name everybody in the picture, and the light the app puts out is not painted", () => {
    for (const page of LAST_LIGHT_PAGES) {
      const prompt = promptOf(page);
      for (const who of page.cast) expect(prompt.toLowerCase(), `${page.id}: ${who}`).toContain(`${who}, a `);
      if (page.things.some((t) => t.lights) && /paper lantern/.test(page.picture)) expect(prompt, page.id).toContain("is not lit");
      for (const ref of lastLightPicture(page).ref ?? []) expect(ref, page.id).not.toBe(pictureFile(page.id));
    }
  });

  test("what isn't made yet waits in the queue", () => {
    const queued = new Set(LAST_LIGHT_PICTURE_QUEUE.map((q) => q.file));
    for (const file of [...LAST_LIGHT_PAGES.map((p) => pictureFile(p.id)), ...Object.keys(PARTS).map(partFile)])
      expect(queued.has(file) || existsSync(file), file).toBe(true);
  });

  test("every language has every part, page, name and word for parents, with Tapsi in its own script", () => {
    for (const [lang, tale] of Object.entries(TRANSLATIONS)) {
      expect(Object.keys(tale.chapters).sort(), lang).toEqual(LAST_LIGHT_STORY.map((c) => c.id).sort());
      expect(Object.keys(tale.pages).sort(), lang).toEqual(LAST_LIGHT_PAGES.map((p) => p.id).sort());
      expect(tale.parents.length, lang).toBe(LAST_LIGHT_PARENTS.length);
      const name = TAPSI[lang as keyof typeof TAPSI];
      for (const page of LAST_LIGHT_PAGES) if (page.text.includes("Tapsi")) expect(tale.pages[page.id], `${lang} ${page.id}`).toContain(name);
      expect(LAST_LIGHT_TITLE[lang as keyof typeof LAST_LIGHT_TITLE], lang).toBeTruthy();
      if (lang !== "de" && lang !== "es")
        expect([...Object.values(tale.pages), ...Object.values(tale.chapters), ...tale.parents].join(" "), lang).not.toMatch(/[A-Za-z]/);
    }
  });

  // At an address of its own, outside the book's (Q-02): trophies and the way back must still find the book.
  test("its address belongs to the book Sleep Tight", () => {
    expect(gameOfPath("/letztes-licht/")).toBe(gameOfPath("/grosses-bett/"));
    expect(gameOfPath("/letztes-licht/")).toBeTruthy();
  });
});

// The checks every flap story shares (src/components/FLAP-STORIES.md), run on the first one too so they stay true to it.
describe("The Last Light in the Forest, as every flap story", () => {
  checkFlapStory({
    chapters: LAST_LIGHT_STORY,
    translations: TRANSLATIONS,
    refrain: { en: REFRAIN, ...REFRAINS },
    stations: ["eichhoernchen", "schmetterling", "hummel", "reh", "schnecke", "enten", "meisen", "specht"],
    intro: 1, // Papa lights the lantern on its second page, before the guide asked for two quiet ones
    parents: LAST_LIGHT_PARENTS,
  });
});
