import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { recordingName } from "@/lib/voiceName";
import { mp3Exists } from "../../../tools/mediaList";
import { LEVEL_IDS } from "@/content/levelPages";
import { isNoIndex } from "@/content/seo";
import { SEO_TEXTS } from "@/content/seo.de";
import { SEO_PAGES } from "../../../tools/seoPages";
import { APP_LANGUAGES } from "@/lib/language";
import { EVERYDAY_AR } from "./ar";
import { EVERYDAY_DE } from "./de";
import { EVERYDAY_ES } from "./es";
import { EVERYDAY_HI } from "./hi";
import { SORT_SPINES, SORTS, STORY_SORTS, STORY_TITLES } from "./names";
import { openSort, sortToOpen } from "./openSort";
import { PARENTS } from "./parents";
import { PARENTS_AR } from "./parents.ar";
import { PARENTS_DE } from "./parents.de";
import { PARENTS_ES } from "./parents.es";
import { PARENTS_HI } from "./parents.hi";
import { PARENTS_RU } from "./parents.ru";
import { PARENTS_ZH } from "./parents.zh";
import { bearFurOf, EVERYDAY_PICTURE_QUEUE, everydayPicture, pictureFile } from "./pictures";
import { EVERYDAY_RU } from "./ru";
import type { EverydayTranslation } from "./story";
import { EVERYDAY_STORIES, MAX_LINE, pagesOf } from "./stories";
import { EVERYDAY_ZH } from "./zh";

const TRANSLATIONS: Record<string, EverydayTranslation> = {
  de: EVERYDAY_DE,
  zh: EVERYDAY_ZH,
  hi: EVERYDAY_HI,
  es: EVERYDAY_ES,
  ar: EVERYDAY_AR,
  ru: EVERYDAY_RU,
};

const PARENTS_TRANSLATIONS: Record<string, Record<string, string[]>> = {
  de: PARENTS_DE,
  zh: PARENTS_ZH,
  hi: PARENTS_HI,
  es: PARENTS_ES,
  ar: PARENTS_AR,
  ru: PARENTS_RU,
};

describe("Geschichten aus dem Alltag", () => {
  // The shelf's pile of „All Stories“ has one book per sort, its short name across the spine in one line (user choice,
  // 8 December 2026): every sort has that name in every app language, short enough for a lying book.
  test("every sort has a short name for its book on the shelf's pile, in every app language", () => {
    expect(Object.keys(SORT_SPINES).sort()).toEqual(Object.keys(SORTS).sort());
    for (const [sort, name] of Object.entries(SORT_SPINES)) {
      for (const language of APP_LANGUAGES) {
        const text = (name as Record<string, string | undefined>)[language];
        expect(text, `${sort} ${language}`).toBeTruthy();
        expect([...(text ?? "")].length, `${sort} ${language}`).toBeLessThanOrEqual(10);
      }
    }
  });

  test("a book taken from the pile tells the menu its sort, and nothing else does", () => {
    expect(sortToOpen(openSort("wut"))).toBe("wut");
    for (const state of [undefined, null, "wut", { sort: 3 }, { editor: true }]) expect(sortToOpen(state)).toBeUndefined();
  });

  test("every story has its own id, a known sort, a cover among its pages and a title in every app language", () => {
    const ids = EVERYDAY_STORIES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const story of EVERYDAY_STORIES) {
      expect(Object.keys(SORTS), story.id).toContain(story.sort);
      expect(
        pagesOf(story).map((p) => p.id),
        story.id,
      ).toContain(story.cover);
      for (const language of APP_LANGUAGES) expect(STORY_TITLES[story.id]?.[language], `${story.id} ${language}`).toBeTruthy();
    }
    expect(Object.keys(STORY_TITLES).sort()).toEqual([...ids].sort());
  });

  // Each story has its own address (`/alltagsgeschichten/<id>/`), which the build serves only when listed.
  test("every story's address is a level page", () => {
    expect([...LEVEL_IDS["/alltagsgeschichten/"]].sort()).toEqual(EVERYDAY_STORIES.map((s) => s.id).sort());
  });

  // U-26: every story has a search page of its own, found only once players can read it – while a picture is missing the
  // built game leaves the story out (`withPictures`), so its page waits in `WAITING_PATHS`, noindex and out of the sitemap.
  // A short story made long (`KEPT_PAGES`) is read as the short one until its new pictures are made, so its page stays found.
  test("a story's own search page is found exactly once all its pictures are there", () => {
    for (const story of EVERYDAY_STORIES) {
      const path = `/alltagsgeschichten/${story.id}/`;
      expect(
        SEO_TEXTS.some((page) => page.path === path),
        path,
      ).toBe(true);
      // A story made long keeps showing its pages from before while the new ones wait (`KEPT_PAGES` below), and its
      // search page keeps telling the short story until then.
      const kept = KEPT_PAGES[story.id];
      const shown = pagesOf(story)
        .filter((page) => !kept || kept.includes(page.id))
        .every((page) => existsSync(pictureFile(story, page)));
      expect(
        SEO_PAGES.some((page) => page.path === path),
        path,
      ).toBe(shown);
      expect(isNoIndex(path), path).toBe(!shown);
    }
  });

  // U ideas: 8 to 12 pages in three to five sections parents would search for (a video's chapter marks), one short
  // sentence a page, read aloud under its picture. A long story (`long`, user request, 16 December 2026: the short ones
  // are over too soon) has about thirty pages in six to eight sections.
  test("a story has 8 to 12 pages in 3 to 5 sections, a long one 28 to 32 in 6 to 8, each page with its own id and a short sentence", () => {
    for (const story of EVERYDAY_STORIES) {
      const pages = pagesOf(story);
      const [minPages, maxPages, minSections, maxSections] = story.long ? [28, 32, 6, 8] : [8, 12, 3, 5];
      expect(pages.length, story.id).toBeGreaterThanOrEqual(minPages);
      expect(pages.length, story.id).toBeLessThanOrEqual(maxPages);
      expect(story.chapters.length, story.id).toBeGreaterThanOrEqual(minSections);
      expect(story.chapters.length, story.id).toBeLessThanOrEqual(maxSections);
      expect(new Set(story.chapters.map((c) => c.id)).size, story.id).toBe(story.chapters.length);
      expect(new Set(pages.map((p) => p.id)).size, story.id).toBe(pages.length);
      for (const page of pages) {
        expect(page.text.length, page.id).toBeLessThanOrEqual(MAX_LINE);
        expect(page.picture.length, page.id).toBeGreaterThan(40);
        expect(new Set(page.cast).size, page.id).toBe(page.cast.length);
      }
    }
  });

  // A prompt asks for the fox family's look only where a fox is drawn: in a page of bears alone at a place of the chapter
  // books („Two Homes“ at the Kita's garden) the second reference is the bears' picture.
  test("a prompt speaks of the fox family only where a fox is in the picture", () => {
    const foxes = new Set(["tapsi", "mama", "papa_fuchs"]);
    for (const story of EVERYDAY_STORIES)
      for (const page of pagesOf(story))
        if (!page.cast.some((c) => foxes.has(c))) expect(everydayPicture(story, page).prompt, `${story.id}-${page.id}`).not.toContain("fox family");
  });

  // The short stories made long on 21 December 2026 (user request) keep every page they had, in the same order, with
  // its picture and its sentence as recorded in every language: the built site shows only those until the new pages'
  // pictures are made (`withPictures`), so they still tell the whole short story, and nothing recorded is lost.
  const KEPT_PAGES: Record<string, string[]> = {
    krank: ["heiss", "stirn", "messen", "piep", "waehlen", "schlucken", "becher", "tropfen", "hase", "buch", "morgen"],
    krankenhaus: ["erzaehlen", "packen", "armband", "bett", "maske", "pusten", "einschlafen", "warten", "aufwachen", "eis", "heim", "verband"],
    umzug: ["kisten", "eigene", "teddy", "traurig", "tschuess", "wagen", "fremd", "auspacken", "bett", "lied", "spielplatz", "fenster"],
    verreisen: ["packen", "kiesel", "monde", "tschuess", "traurig", "streichen", "anruf", "letzter", "zurueck", "kiesel_zurueck"],
    lotta: ["bald", "traurig", "ansehen", "malen", "foto", "tschuess", "haken", "bruno", "vermissen", "besuch"],
    fliegen: ["packen", "gross", "tunnel", "wieder", "gurt", "start", "trinken", "wolken", "bett", "meer"],
    zweizuhause: ["rot", "blau", "lieb", "woche", "packen", "abholen", "vermissen", "anrufen", "lied", "schlafen"],
    // The rest made long on 21 December 2026 (user request, the same day: „idealerweise für alle“).
    pieks: ["ehrlich", "teddy", "schoss", "pusten", "aerztin", "festhalten", "aua", "vorbei", "aussuchen", "geschafft", "teddyimpfen", "teddypflaster"],
    knie: ["rennen", "stolpern", "weinen", "halten", "ruhig", "waschen", "aussuchen", "kleben", "schauen", "abziehen", "wieder"],
    wiederkommen: ["kommt", "spielen", "mantel", "traurig", "kuss", "versprechen", "winken", "halstuch", "essen", "lesen", "wecken"],
    schatten: ["gutenacht", "schatten", "kommt", "nachsehen", "taschenlampe", "bademantel", "hase", "baer", "wache", "einschlafen"],
    traum: ["nacht", "licht", "halten", "erzaehlen", "atmen", "kissen", "teddy", "summen", "malen", "hut"],
    gewitter: ["dunkel", "blitz", "mama", "ohren", "erklaeren", "zaehlen", "weiter", "hoehle", "drinnen", "regenbogen"],
    silvester: ["erzaehlen", "knall", "ernst", "ohren", "zimmer", "fenster", "farben", "muede", "schlafen", "morgen"],
    schwimmbad: ["ankommen", "rand", "pfote", "fragen", "rein", "blubber", "spritzer", "nochmal", "dusche", "handtuch"],
    hund: ["park", "verstecken", "arm", "zuschauen", "fragen", "okay", "klein", "darf", "schnuppern", "streicheln"],
    besuch: ["kommt", "verstecken", "schauen", "turm", "naeher", "klotz", "hoch", "waehlen", "winken"],
    zuschauen: ["ankommen", "festhalten", "schauen", "zuschauen", "sand", "buddeln", "bagger", "kuchen", "heim"],
    fest: ["ankommen", "voll", "zuviel", "leise", "kammer", "buch", "zurueck", "schoss", "kerzen", "muede", "schlafen"],
    wut: ["bauen", "kaputt", "stampfen", "daneben", "werfen", "kissen", "pusten", "ruhig", "kuscheln", "neu"],
    hauen: ["sandkasten", "wegnehmen", "haut", "halten", "traurig", "pusten", "kuehl", "zeigen", "meins", "graben", "stolz"],
    abwechseln: ["ankommen", "nur_eine", "jetzt", "schwer", "vorschlag", "zaehlen", "zehn", "schaukeln", "fuer_tapsi", "zurueck", "lachen"],
    wiedergut: ["bauen", "schaufel", "schubsen", "kaputt", "abstand", "atmen", "sagen", "eimer", "neu", "muschel"],
    allein: ["jacke", "klemmt", "wirft", "wartet", "fragen", "nochmal", "zipp", "geschafft", "puzzle", "hilfst"],
    anschnallen: ["packen", "bescheid", "steif", "sehen", "wahl", "klettern", "klick", "teddy", "fahren", "ankommen", "stolz"],
    anziehen: ["aufwachen", "spielen", "windel", "frisch", "hose", "zwei", "kopf", "da", "socken", "stiefel", "spiegel", "schnee"],
    probieren: ["tisch", "brokkoli", "baeh", "schauen", "riechen", "tippen", "lecken", "papa", "wieder", "beissen", "genug"],
    krallen: ["lang", "nein", "hase", "dran", "zaehlen", "feile", "morgen", "andere"],
    sonnencreme: ["sonne", "kalt", "selbst", "punkte", "verreiben", "raus", "schatten", "nochmal"],
    troesten: ["rutschen", "aua", "schauen", "fragen", "teddy", "streicheln", "pflaster", "lachen", "erzaehlen", "freuen"],
    geschenk: ["ball", "einpacken", "tuer", "schwer", "geben", "auspacken", "freut", "kuchen", "tuete", "seifenblasen"],
    verschieden: ["gruppe", "gross", "brille", "sprachen", "schwanz", "raeder", "ball", "hoch", "tunnel", "zug", "kreis"],
    stopp: ["kitzeln", "zuviel", "haende", "atmen", "bestimmen", "fuesse", "spielen", "brunostopp", "turm"],
    nachhause: ["rutschen", "bald", "nein", "benennen", "eins", "zwei", "tschuess", "eimer", "schleichen", "buch"],
    aufwachen: ["wach", "nein", "still", "schoss", "vorhang", "apfel", "laecheln", "spielen"],
    hase: ["fehlt", "weint", "ernst", "bett", "sofa", "halstuch", "schlafen", "baeckerei", "regal", "druecken"],
    hoppel: ["alt", "still", "gestorben", "weh", "weinen", "kiste", "begraben", "zurueck", "erinnern", "blume"],
  };
  test.each(Object.entries(KEPT_PAGES))("%s, made long, keeps its pages from before with their pictures and recordings", (id, kept) => {
    const story = EVERYDAY_STORIES.find((s) => s.id === id);
    if (!story) throw new Error(`no story ${id}`);
    const pages = pagesOf(story);
    const ids = pages.map((p) => p.id);
    expect(
      ids.filter((p) => kept.includes(p)),
      id,
    ).toEqual(kept);
    for (const page of pages.filter((p) => kept.includes(p.id))) {
      expect(existsSync(pictureFile(story, page)), `${id}-${page.id}`).toBe(true);
      const lines: [string, string][] = [
        ["en", page.text],
        ...Object.entries(TRANSLATIONS).map(([language, t]): [string, string] => [language, t[id].pages[page.id]]),
      ];
      for (const [language, line] of lines) {
        const folder = language === "de" ? "stimme" : `stimme/${language}`;
        expect(mp3Exists(`src/games/everyday/${folder}/${recordingName(line, language)}.mp3`), `${language} ${id}-${page.id}: ${line}`).toBe(true);
      }
    }
  });

  // Every new text comes in every app language at once (root CLAUDE.md), and a translation never keeps a page or
  // section the story no longer has.
  test.each(Object.entries(TRANSLATIONS))("%s has every section and page of every story, and nothing else", (language, translation) => {
    expect(Object.keys(translation).sort(), language).toEqual(EVERYDAY_STORIES.map((s) => s.id).sort());
    for (const story of EVERYDAY_STORIES) {
      const own = translation[story.id];
      expect(Object.keys(own.chapters).sort(), `${language} ${story.id}`).toEqual(story.chapters.map((c) => c.id).sort());
      expect(Object.keys(own.pages).sort(), `${language} ${story.id}`).toEqual(
        pagesOf(story)
          .map((p) => p.id)
          .sort(),
      );
      for (const text of [...Object.values(own.chapters), ...Object.values(own.pages)]) {
        expect(text.trim().length, `${language} ${story.id}`).toBeGreaterThan(0);
        // Names are written in the language's own script (root CLAUDE.md).
        if (["ru", "zh", "hi", "ar"].includes(language)) expect(text, `${language} ${story.id}`).not.toMatch(/[A-Za-z]/);
      }
    }
  });

  // No source lets a toddler be alone with a baby: in „A Baby Is Coming“ a grown-up is in every picture Juna is in.
  test("the baby is never alone with Bruno in a picture", () => {
    const grownUps = ["mama_baer", "papa", "oma"];
    for (const story of EVERYDAY_STORIES)
      for (const page of pagesOf(story))
        if (page.cast.includes("baby"))
          expect(
            page.cast.some((c) => grownUps.includes(c)),
            page.id,
          ).toBe(true);
  });

  // A character no family picture shows looked different at each place when only described: from their second page on
  // they are drawn from a picture that shows them.
  test("the baby and the dentist are drawn from a picture that shows them", () => {
    for (const story of EVERYDAY_STORIES)
      for (const who of ["baby", "zahnaerztin"] as const) {
        const pages = pagesOf(story).filter((page) => page.cast.includes(who));
        for (const page of pages.slice(1)) {
          const job = EVERYDAY_PICTURE_QUEUE.find((j) => j.id === `${story.id}-${page.id}`);
          const refs = [job?.ref ?? []].flat();
          if (job)
            expect(
              refs.some((ref) => pages.some((p) => p !== page && ref.endsWith(`/${story.id}-${p.id}.webp`))),
              page.id,
            ).toBe(true);
        }
      }
  });

  // Drawn from the family picture, a chapter book's room or a page without them, the bears came out light brown on nine
  // pages made on 21 December 2026: every page drawing one of the bear family that its reference doesn't show is given
  // the dark family's picture too, and told it gives only their fur.
  // A story made long on the evening of 21 December 2026 takes that fur from its own first made page instead, so Bruno
  // keeps one colour within the story (U-43).
  test("the bear family is drawn dark brown wherever no page of theirs shows them", () => {
    const family = ["bruno", "mama_baer", "papa"] as const;
    for (const job of EVERYDAY_PICTURE_QUEUE) {
      const story = EVERYDAY_STORIES.find((s) => job.id.startsWith(`${s.id}-`));
      const page = story && pagesOf(story).find((p) => job.id === `${story.id}-${p.id}`);
      if (!story || !page || !family.some((c) => page.cast.includes(c))) continue;
      const refs = [job.ref ?? []].flat();
      const base = pagesOf(story).find((p) => refs[0] === `src/games/everyday/bilder/${story.id}-${p.id}.webp`);
      if (base && family.every((c) => !page.cast.includes(c) || base.cast.includes(c))) continue;
      const dark = bearFurOf(story);
      if (dark === job.file) continue;
      expect(refs, job.id).toContain(dark);
      if (!dark.endsWith("geschwister-neuigkeit.webp")) expect(refs, job.id).not.toContain("src/games/everyday/bilder/geschwister-neuigkeit.webp");
      if (refs[0] !== dark) expect(job.prompt, job.id).toContain("shows only the colour of their fur");
    }
  });

  // Gentle and true (U ideas): nothing scolds, threatens or calls the child good or naughty.
  test("nothing scolds, threatens or praises the child for being good", () => {
    const words = /\b(naughty|bad boy|bad girl|good boy|good girl|or else|shame|stop crying|big boys|big girls)\b/i;
    for (const story of EVERYDAY_STORIES) for (const page of pagesOf(story)) expect(page.text, page.id).not.toMatch(words);
  });

  test("every page's picture is made or waits in the queue, and the queue holds only pages", () => {
    const pages = EVERYDAY_STORIES.flatMap((story) => pagesOf(story).map((page) => `${story.id}-${page.id}`));
    for (const page of pages)
      expect(EVERYDAY_PICTURE_QUEUE.some((p) => p.id === page) || existsSync(new URL(`./bilder/${page}.webp`, import.meta.url)), page).toBe(true);
    for (const picture of EVERYDAY_PICTURE_QUEUE) expect(pages, picture.id).toContain(picture.id);
    for (const picture of EVERYDAY_PICTURE_QUEUE) {
      expect(picture.file).toStartWith("src/games/everyday/bilder/");
      expect(picture.prompt, picture.id).toContain("No text");
    }
  });
  // User feedback, 21 December 2026 („Splash! At the Pool“): Papa stood „in the water“ on the tiles with his legs sunk
  // into the floor, the splash page copied the first page's pose, and the showers stood beside the pool. Showering and
  // changing happen in the changing room; the pool hall's prompts say where the water is; a later page at a place is told
  // that its reference is another moment.
  test("the pool hall has no showers or towels, and its pages say where the water is", () => {
    for (const story of EVERYDAY_STORIES)
      for (const page of pagesOf(story)) {
        const prompt = everydayPicture(story, page).prompt;
        if (page.place === "schwimmbad") {
          expect(page.picture, page.id).not.toMatch(/shower|towel|changing|dress/i);
          expect(prompt, page.id).toContain("legs are never missing and never sink into the tiled floor");
          expect(prompt, page.id).toContain("No showers");
        }
        if (page.place === "umkleide") expect(prompt, page.id).toContain("no pool and no pool water");
        const first = pagesOf(story).find((p) => p.place === page.place);
        if (first !== page) expect(prompt, `${story.id}-${page.id}`).toMatch(/another moment|the moment just before this one/);
      }
  });
  // User feedback, 21 December 2026 („Friends Again“): the push page showed the two building, the calm pages a second
  // sandpit and everyone on other seats. Every prompt carries the sentence it must show; a page that goes on with the
  // moment before is drawn from that page and told to keep everyone where they are.
  test("every picture is told the sentence it shows, and a page going on from another is drawn from it", () => {
    for (const story of EVERYDAY_STORIES)
      for (const page of pagesOf(story)) {
        const picture = everydayPicture(story, page);
        expect(picture.prompt, picture.id).toContain(`“${page.text}”`);
        if (/the moment just before this one/.test(picture.prompt)) expect(picture.ref?.[0], picture.id).toMatch(new RegExp(`/${story.id}-[a-z_]+\\.webp$`));
      }
  });
  // User feedback, 21 December 2026: a second swing tied up over the bar came out as one swing with two seats.
  test("the turn-taking story's playground has one swing, described alike on every page", () => {
    const story = EVERYDAY_STORIES.find((s) => s.id === "abwechseln");
    if (!story) throw new Error("abwechseln");
    const swings = pagesOf(story).map((page) => {
      const prompt = everydayPicture(story, page).prompt;
      expect(page.picture, page.id).toContain("single swing");
      expect(prompt, page.id).not.toMatch(/two swings|second swing is|tied up over/);
      return prompt.match(/The swing frame is a wooden A-frame[\s\S]*?only how high the seat swings changes\./)?.[0];
    });
    expect(swings[0]).toBeDefined();
    for (const swing of swings) expect(swing).toBe(swings[0]);
  });
  // A thing's match word in `thingsOf` must catch only its own pages: „flash of light“ for the New Year's fireworks
  // would have caught the thunder story's „flash of lightning“ and told Gemini about fireworks in a thunderstorm.
  test("only the New Year's story speaks of fireworks", () => {
    for (const story of EVERYDAY_STORIES)
      for (const page of pagesOf(story))
        if (story.id !== "silvester") expect(everydayPicture(story, page).prompt, `${story.id}-${page.id}`).not.toContain("Fireworks");
  });
  // U-20, U-21: a story only for parents who look for it has no card, no trophy and no „Weiter“ (`EverydayGame.tsx`), so
  // nothing in the book may lead a child there by chance: it is reached by its address and search page alone.
  test("a story without a card keeps its address and search page, and the book's texts never name it", () => {
    const unlisted = EVERYDAY_STORIES.filter((story) => story.unlisted);
    expect(unlisted.map((story) => story.id).sort()).toEqual(["hoppel", "zweizuhause"]);
    const bookTexts = SEO_TEXTS.filter((page) => page.path === "/" || page.path === "/alltagsgeschichten/").map((page) => page.text);
    for (const story of unlisted) {
      expect(LEVEL_IDS["/alltagsgeschichten/"], story.id).toContain(story.id);
      expect(SEO_TEXTS.some((page) => page.path === `/alltagsgeschichten/${story.id}/`)).toBe(true);
      for (const text of bookTexts) expect(text, story.id).not.toContain(STORY_TITLES[story.id].de ?? "");
      expect(everydayPicture(story, pagesOf(story)[0]).after, story.id).not.toContain("previews alltagsgeschichten");
    }
  });
  test("every story has a parents' page of two to four points with its sources, in every app language", () => {
    const ids = EVERYDAY_STORIES.map((s) => s.id).sort();
    expect(Object.keys(PARENTS).sort()).toEqual(ids);
    for (const story of EVERYDAY_STORIES) {
      const { points, sources } = PARENTS[story.id];
      expect(points.length, story.id).toBeGreaterThanOrEqual(2);
      expect(points.length, story.id).toBeLessThanOrEqual(4);
      expect(sources.length, story.id).toBeGreaterThan(0);
      for (const source of sources) expect(source.url, `${story.id} ${source.name}`).toMatch(/^https:\/\/[^\s]+$/);
      // The same words become the video's description: plain text, never the trademarked term.
      for (const point of points) expect(point, story.id).not.toMatch(/social stor|[<>*_]/i);
    }
    for (const [language, translation] of Object.entries(PARENTS_TRANSLATIONS)) {
      expect(Object.keys(translation).sort(), language).toEqual(ids);
      for (const story of EVERYDAY_STORIES) {
        expect(translation[story.id].length, `${story.id} ${language}`).toBe(PARENTS[story.id].points.length);
        if (["ru", "zh", "hi", "ar"].includes(language))
          for (const point of translation[story.id]) expect(point, `${story.id} ${language}`).not.toMatch(/[A-Za-z]/);
      }
    }
  });
});

// The shelf's menu groups the stories by sort from this small list, never from the stories themselves.
test("STORY_SORTS names every story with a card, in the cards' order, with its sort", () => {
  expect(Object.entries(STORY_SORTS)).toEqual(EVERYDAY_STORIES.filter((story) => !story.unlisted).map((story) => [story.id, story.sort]));
});

test("its menu holds every read-aloud book of the shelf's series first, each opening that book and coming back here", async () => {
  // User request, 21 December 2026: „All Stories“ is the menu of every read-aloud story, the chapter books included.
  const { readFileSync } = await import("node:fs");
  const { CATEGORIES, bookIdOf } = await import("@/content/games");
  const source = readFileSync("src/games/everyday/EverydayGame.tsx", "utf8");
  expect(source).toContain("CATEGORIES.flatMap((c) => c.games).filter((g) => g.series && !g.stack && !g.unfinished)");
  expect(source).toContain("const modes = [...books, ...stories];");
  const books = CATEGORIES.flatMap((c) => c.games).filter((g) => g.series && !g.stack && !g.unfinished);
  expect(books.length).toBeGreaterThanOrEqual(6);
  // Each card shows its book's spine, the picture the shelf knows it by.
  for (const book of books) expect(existsSync(`src/components/bilder/spine-${bookIdOf(book.href)}.webp`), book.href).toBe(true);
  // A card opening another game passes the way back to these cards, and is never a level of this game's address.
  const shell = readFileSync("src/components/GameShell.tsx", "utf8");
  expect(shell).toContain('turnTo(href, "forward", { backTo: location.pathname } satisfies BackVisit)');
  expect(readFileSync("src/components/gameLevelAddress.ts", "utf8")).toContain("m.id === id && !m.href");
});
