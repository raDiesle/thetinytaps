import { expect, test } from "bun:test";
import type { StoryChapter } from "@/components/ChapterBook";
import { DARKEST_BY_DAY, type FlapBox, type FlapPage, LIGHT_INK_FROM, nextStep } from "@/lib/flaps";

// The checks every good-night flap story runs in its own test (src/components/FLAP-STORIES.md): its shape (a beginning
// without flaps, stations, a quiet end), its refrain in every language, its darkening, its flaps and its translations.
// A story adds its own checks beside these (its facts, its pictures' prompts).

/** A page of a flap story as its data file writes it. */
export type FlapStoryPage = FlapPage & { id: string; text: string; picture: string };

/** A story's translation into one language, as its `<lang>.ts` holds it. */
interface Translation {
  chapters: Readonly<Record<string, string>>;
  pages: Readonly<Record<string, string>>;
  parents?: readonly string[];
}

/** The app languages besides English (root CLAUDE.md, Language). */
const LANGUAGES = ["de", "zh", "hi", "es", "ar", "ru"] as const;

/** Names the voice says, in each language's own script (root CLAUDE.md); a story names those it uses in `names`. */
export const NAMES: Record<string, Record<"en" | (typeof LANGUAGES)[number], string>> = {
  Tapsi: { en: "Tapsi", de: "Tapsi", zh: "塔普西", hi: "टैप्सी", es: "Tapsi", ar: "تابسي", ru: "Тапси" },
  Bruno: { en: "Bruno", de: "Bruno", zh: "布鲁诺", hi: "ब्रूनो", es: "Bruno", ar: "برونو", ru: "Бруно" },
};

/**
 * The shared checks of a good-night flap story, as `test`s in the caller's `describe`.
 * - `refrain`: its English refrain and its words in every other language; `stations`: the ids of the pages ending in it.
 * - `intro`: how many pages open the story without anything to tap (at least two: who, where, what we do tonight).
 * - `parents`: the English words for parents, whose number every translation keeps.
 */
export function checkFlapStory({
  chapters,
  translations,
  refrain,
  stations,
  intro = 2,
  parents,
  names = ["Tapsi"],
}: {
  chapters: readonly (StoryChapter & { pages: readonly FlapStoryPage[] })[];
  translations: Record<(typeof LANGUAGES)[number], Translation>;
  refrain: { en: string } & Record<(typeof LANGUAGES)[number], string>;
  stations: readonly string[];
  intro?: number;
  parents: readonly string[];
  names?: readonly (keyof typeof NAMES)[];
}) {
  const pages = chapters.flatMap((c) => c.pages);
  const things = pages.flatMap((page) => page.things.map((thing) => ({ page, thing })));

  test("every page has its own id, a short English sentence and a picture's prompt", () => {
    expect(new Set(pages.map((p) => p.id)).size).toBe(pages.length);
    expect(pages.length).toBeGreaterThanOrEqual(12);
    expect(pages.length).toBeLessThanOrEqual(28);
    for (const page of pages) {
      expect(page.text.length, page.id).toBeLessThanOrEqual(110);
      expect(page.picture.length, page.id).toBeGreaterThan(20);
      expect(page.text, page.id).not.toMatch(/[äöüß„]|\b(und|die|der|das)\b/);
    }
  });

  test("it begins without flaps, so who, where and tonight's goal come first", () => {
    for (const page of pages.slice(0, intro)) expect(page.things, page.id).toEqual([]);
  });

  test("the stations end in the same refrain in every language, and only they do", () => {
    expect(stations.length).toBeGreaterThanOrEqual(3);
    expect(pages.filter((p) => p.text.endsWith(refrain.en)).map((p) => p.id)).toEqual([...stations]);
    for (const lang of LANGUAGES)
      for (const page of pages) expect(translations[lang].pages[page.id].endsWith(refrain[lang]), `${lang} ${page.id}`).toBe(stations.includes(page.id));
  });

  test("nobody is told to sleep, scolded, hurried or frightened", () => {
    for (const page of pages)
      expect(page.text, page.id).not.toMatch(/\b(go to sleep|must|have to|hurry|quick\w*|be good|scary|afraid|monster|alone|o'clock|naughty)\b/i);
  });

  test("the book gets darker page by page and never stops where no ink reads well", () => {
    let before = 0;
    for (const page of pages) {
      expect(page.dusk, page.id).toBeGreaterThanOrEqual(before);
      before = page.duskAfter ?? page.dusk;
      expect(before, page.id).toBeGreaterThanOrEqual(page.dusk);
      for (const dusk of [page.dusk, before]) expect(dusk <= DARKEST_BY_DAY || (dusk >= LIGHT_INK_FROM && dusk <= 1), `${page.id} ${dusk}`).toBe(true);
    }
    expect(pages.at(-1)?.dusk ?? 0).toBeGreaterThanOrEqual(LIGHT_INK_FROM);
  });

  test("one or two things a page, never two flap pages in a row without a rest somewhere, none on the last pages", () => {
    for (const page of pages) expect(page.things.length, page.id).toBeLessThanOrEqual(2);
    for (const page of pages.slice(-2)) expect(page.things, page.id).toEqual([]);
    expect(pages.filter((p) => p.things.length === 0).length).toBeGreaterThanOrEqual(intro + 3);
  });

  test("every step a part or light names exists, tapping on comes round, and each tap shows something", () => {
    for (const { page, thing } of things) {
      const count = thing.steps.length;
      expect(count, page.id).toBeGreaterThanOrEqual(2);
      for (const steps of [...thing.parts.flatMap((p) => [p.moved ?? [], p.seen ?? []]), ...(thing.lights ?? []).map((l) => l.on)])
        for (const step of steps) expect(step < count, `${page.id}: step ${step} of ${count}`).toBe(true);
      expect(thing.again, page.id).toBeLessThan(count);
      expect(nextStep(thing, count - 1), page.id).toBe(thing.again);
      const look = (s: number) =>
        JSON.stringify([thing.parts.map((p) => [p.moved?.includes(s) ?? false, p.seen?.includes(s) ?? true]), thing.lights?.map((l) => l.on.includes(s))]);
      for (let s = 0; s < count; s++) expect(look(nextStep(thing, s)), `${page.id} after step ${s}`).not.toBe(look(s));
    }
  });

  test("what is tapped lies inside the picture, clear of its bottom corners", () => {
    const inside = ({ x, y, w, h }: FlapBox) => x >= 0 && y >= 0 && x + w <= 100 && y + h <= 100.5;
    for (const { page, thing } of things) {
      expect(inside(thing.spot), page.id).toBe(true);
      const { x, y, w, h } = thing.spot;
      const inCorner = y + h > 85 && (x < 12 || x + w > 88);
      expect(inCorner, `${page.id} ${thing.id}`).toBe(false);
    }
  });

  test("a part's picture never has a page's name", () => {
    const ids = new Set(pages.map((p) => p.id));
    for (const { thing } of things) for (const part of thing.parts) expect(ids.has(part.picture), part.picture).toBe(false);
  });

  test("every language has every chapter, page and word for parents, names in its own script", () => {
    for (const lang of LANGUAGES) {
      const tale = translations[lang];
      expect(Object.keys(tale.chapters).sort(), lang).toEqual(chapters.map((c) => c.id).sort());
      expect(Object.keys(tale.pages).sort(), lang).toEqual(pages.map((p) => p.id).sort());
      expect(tale.parents?.length, lang).toBe(parents.length);
      for (const name of names)
        for (const page of pages) if (page.text.includes(name)) expect(tale.pages[page.id], `${lang} ${page.id}`).toContain(NAMES[name][lang]);
      if (lang !== "de" && lang !== "es")
        expect([...Object.values(tale.pages), ...Object.values(tale.chapters), ...(tale.parents ?? [])].join(" "), lang).not.toMatch(/[A-Za-z]/);
    }
  });
}
