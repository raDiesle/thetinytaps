import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { checkFlapStory } from "@/components/flapStoryChecks";
import { type FlapBox, partsOf } from "@/lib/flaps";
import { NIGHT_WATCH_AR } from "./ar";
import { NIGHT_WATCH_DE } from "./de";
import { NIGHT_WATCH_ES } from "./es";
import { NIGHT_WATCH_HI } from "./hi";
import { NIGHT_WATCH_FLAPS, NIGHT_WATCH_PAGES, NIGHT_WATCH_STORY, REFRAIN } from "./nightWatch";
import { NIGHT_WATCH_PICTURE_QUEUE, nightWatchPicture, PARTS, partFile, pictureFile, promptOf, SAFE_BED, WHO } from "./nightWatchPictures";
import { NIGHT_WATCH_LINE, NIGHT_WATCH_TITLE } from "./names";
import { NIGHT_WATCH_PARENTS, NIGHT_WATCH_SOURCES } from "./parents";
import { NIGHT_WATCH_RU } from "./ru";
import { NIGHT_WATCH_ZH } from "./zh";

/** Every translation of the story (root CLAUDE.md: every new text in all seven app languages at once). */
const TRANSLATIONS = { de: NIGHT_WATCH_DE, zh: NIGHT_WATCH_ZH, hi: NIGHT_WATCH_HI, es: NIGHT_WATCH_ES, ar: NIGHT_WATCH_AR, ru: NIGHT_WATCH_RU };

/** The sentence that returns on every page where somebody is awake and looks after the night. */
const REFRAINS = {
  de: "Jemand ist wach. Alles ist gut.",
  zh: "有人醒着。一切都好。",
  hi: "कोई जाग रहा है। सब ठीक है।",
  es: "Alguien está despierto. Todo está bien.",
  ar: "هناك مَن هو مستيقظ. كلّ شيء بخير.",
  ru: "Кто-то не спит. Всё хорошо.",
};

/** The pages where someone awake is found behind a flap: the last is Papa Bear outside Bruno's door. */
const STATIONS = ["baeckerei", "bus", "krankenhaus", "leuchtturm", "tuer"];

const THINGS = NIGHT_WATCH_PAGES.flatMap((page) => page.things.map((thing) => ({ page, thing })));

describe("Who Is Awake at Night?", () => {
  // The story comforts, it never sends a child to bed (src/games/nightwatch/CLAUDE.md): no siren, fire, illness or pain.
  test("nothing in it is an emergency, an illness or an order", () => {
    for (const page of NIGHT_WATCH_PAGES)
      expect(page.text, page.id).not.toMatch(/\b(siren|fire|sick|ill|hurts?|pain|ambulance|police|dark(ness)? is|should|sleep now)\b/i);
  });

  test("the last flap is Bruno's door, with Papa Bear outside it", () => {
    const last = NIGHT_WATCH_PAGES.findLast((p) => p.things.length > 0);
    expect(last?.id).toBe("tuer");
    expect(last?.cast).toContain("papaBaer");
    expect(last?.text).toContain("Papa Bear");
  });

  test("what is tapped and what lies there is inside the picture", () => {
    const inside = ({ x, y, w, h }: FlapBox) => x >= 0 && y >= 0 && x + w <= 100 && y + h <= 100.5;
    for (const { page, thing } of THINGS) {
      expect(inside(thing.spot), page.id).toBe(true);
      for (const part of thing.parts) expect(inside(part.box), `${page.id} ${part.picture}`).toBe(true);
      for (const light of thing.lights ?? []) expect(inside(light.box), `${page.id} light`).toBe(true);
    }
  });

  test("every part has its prompt, and no page's name", () => {
    const used = new Set(Object.values(NIGHT_WATCH_FLAPS).flatMap(partsOf));
    expect([...used].sort()).toEqual(Object.keys(PARTS).sort());
    for (const part of used) expect(NIGHT_WATCH_FLAPS[part] === undefined, part).toBe(true);
  });

  test("the prompts name everybody in the picture and nobody else, every fox and bear clothed", () => {
    for (const page of NIGHT_WATCH_PAGES) {
      const prompt = promptOf(page);
      for (const who of page.cast) expect(prompt, `${page.id}: ${who}`).toContain(WHO[who]);
      if (!page.cast.length) expect(prompt, page.id).toContain("Nobody is in this picture");
      expect(prompt, page.id).toContain("wears clothes");
      if (page.from === "zimmer" && /\bbed\b/.test(page.picture)) expect(prompt, page.id).toContain(SAFE_BED);
      for (const ref of nightWatchPicture(page).ref ?? []) expect(ref, page.id).not.toBe(pictureFile(page.id));
    }
    for (const who of Object.values(WHO)) if (/\bbear\b/.test(who)) expect(who).toContain("tiny round bear tail");
  });

  test("what isn't made yet waits in the queue", () => {
    const queued = new Set(NIGHT_WATCH_PICTURE_QUEUE.map((q) => q.file));
    expect(queued.size).toBe(NIGHT_WATCH_PICTURE_QUEUE.length);
    for (const file of [...NIGHT_WATCH_PAGES.map((p) => pictureFile(p.id)), ...Object.keys(PARTS).map(partFile)])
      expect(queued.has(file) || existsSync(file), file).toBe(true);
  });

  test("its name and line stand in every language, and its parents' words name their sources", () => {
    for (const lang of ["en", "de", "zh", "hi", "es", "ar", "ru"] as const) {
      expect(NIGHT_WATCH_TITLE[lang], lang).toBeTruthy();
      expect(NIGHT_WATCH_LINE[lang], lang).toBeTruthy();
    }
    expect(NIGHT_WATCH_SOURCES.length).toBeGreaterThanOrEqual(3);
    for (const source of NIGHT_WATCH_SOURCES) expect(source.url).toMatch(/^https:\/\//);
    expect(NIGHT_WATCH_PARENTS.join(" ")).toMatch(/before you brush teeth/);
  });
});

// The checks every flap story shares (src/components/FLAP-STORIES.md).
describe("Who Is Awake at Night?, as every flap story", () => {
  checkFlapStory({
    chapters: NIGHT_WATCH_STORY,
    translations: TRANSLATIONS,
    refrain: { en: REFRAIN, ...REFRAINS },
    stations: STATIONS,
    intro: 3,
    parents: NIGHT_WATCH_PARENTS,
    names: ["Bruno"],
  });
});
