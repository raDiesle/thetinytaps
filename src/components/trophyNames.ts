import { useEffect, useState } from "react";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { loadTextsPart } from "@/content/texts";
import { appLanguage, type EnglishFirst, type Localized, pick } from "@/lib/language";

/*
 * The name of the level a trophy was won in, for the plate on its plinth in the trophy room (TrophyMuseum): read from
 * the game's own data, which is loaded only for the games whose trophies stand there – a game's names come with its
 * menu's small catalog where it has one, never with the whole game (Kleine Abenteuer's and Bewegungsabenteuer's
 * catalogs, which name their levels without loading them). The home page's search (SiteSearch.tsx) finds the levels by
 * the same names.
 */

/** A level's name in a language; undefined where the game doesn't know it. */
type Namer = (level: string, language: TargetLanguageId) => string | undefined;

/** Where each game's level names come from, by the game's address. */
const NAMERS: Record<string, () => Promise<Namer>> = {
  "/bilder/": () =>
    import("@/games/scenes/catalog").then(
      ({ sceneTitle }) =>
        (level, language) =>
          sceneTitle(level, language),
    ),
  // Its titles in other languages come with the game's phrasebook, a part of the app language's texts of its own.
  "/kleine-abenteuer/": () =>
    Promise.all([import("@/games/elevator/catalog"), import("@/games/elevator/phrases"), loadTextsPart("elevator", appLanguage())]).then(
      ([{ CARDS }, { titleIn }]) =>
        (level, language) => {
          const card = CARDS.find((c) => c.id === level);
          return card && titleIn(card.title, language, card.first);
        },
    ),
  "/abenteuer/": () =>
    import("@/games/adventure/catalog").then(({ STORIES, entryTitle }) => (level, language) => {
      const story = STORIES.find((s) => s.id === level);
      return story && entryTitle(story, language);
    }),
  "/kettenreaktion/": () =>
    import("@/games/marbles/content").then(({ LEVEL_TEXTS }) => (level, language) => {
      const texts = LEVEL_TEXTS[level as keyof typeof LEVEL_TEXTS];
      return texts && pick(texts.name, language);
    }),
  "/timer/": () =>
    import("@/games/timer/content").then(({ PICTURES }) => (level, language) => {
      const picture = PICTURES.find((p) => p.id === level);
      return picture && pick(picture.name, language);
    }),
  "/gefuehle/": () => import("@/games/feelings/groups").then(({ GROUPS }) => feelingsNamer(GROUPS)),
  // Its two cards, the feeling and what the child needs, by their games' names as its menu shows them.
  "/wie-gehts-dir/": () =>
    Promise.all([import("@/games/feelings/groups"), import("@/games/feelings/names"), import("@/games/feelings/needs")]).then(
      ([{ GROUPS }, { MOOD_TITLE }, { NEEDS_TITLE }]) =>
        (level, language) =>
          level === "gefuehl" ? pick(MOOD_TITLE, language) : level === "brauche" ? pick(NEEDS_TITLE, language) : feelingsNamer(GROUPS)(level, language),
    ),
  // Its three ways, as its menu's cards name them: the song, read aloud, the poster.
  "/mutmach-saetze/": () =>
    import("@/games/encourage/content").then(({ MODE_SONG, MODE_READ, MODE_POSTER }) => {
      const names: Record<string, EnglishFirst> = { lied: MODE_SONG, vorlesen: MODE_READ, poster: MODE_POSTER };
      return (level, language) => names[level] && pick(names[level], language);
    }),
  "/was-ist-passiert/": async () => (level, language) => numbered(level, "runde-", ROUND, language),
  // The book Abstillen's other stories give trophies of their own: the night story level „nachts“, „Three More Sleeps“
  // level „abschied“ (its short version shares the long story's trophy).
  "/abstillen/": () =>
    Promise.all([import("@/games/nightmilk/names"), import("@/games/milkgoodbye/names")]).then(
      ([{ NIGHT_MILK_TITLE }, { GOODBYE_MILK_TITLE }]) =>
        (level, language) =>
          level === "nachts" ? pick(NIGHT_MILK_TITLE, language) : level === "abschied" ? pick(GOODBYE_MILK_TITLE, language) : undefined,
    ),
  // The book Schnullerfee's second story, „Tapsi and the Pacifier Tree“, gives a trophy of its own, level „baum“ (its
  // short version shares it, as the fairy's short version shares the fairy's).
  // The book Haare waschen's second story, „Tapsi and the Warm Rain“ in the shower, gives a trophy of its own, level
  // „dusche“ (its short version shares it).
  "/haare-waschen/": () =>
    import("@/games/hairshower/names").then(
      ({ SHOWER_TITLE }) =>
        (level, language) =>
          level === "dusche" ? pick(SHOWER_TITLE, language) : undefined,
    ),
  // The book Kita-Start's second story, „Tapsi Goes to Lotta's“ at a childminder's, gives a trophy of its own, level
  // „tagesmutter“ (its short version shares it).
  "/kita/": () =>
    import("@/games/childminder/names").then(
      ({ CHILDMINDER_TITLE }) =>
        (level, language) =>
          level === "tagesmutter" ? pick(CHILDMINDER_TITLE, language) : undefined,
    ),
  // The book „Sleep Tight“'s second story, „Tapsi's Own Bed“ out of the parents' bed, gives a trophy of its own, level
  // „eigenes-bett“, and so does each of its good-night flap stories, its level its address („letztes-licht“, …).
  "/grosses-bett/": () =>
    Promise.all([
      import("@/games/ownbed/names"),
      import("@/games/lastlight/names"),
      import("@/games/sleepyhouse/names"),
      import("@/games/nightwatch/names"),
      import("@/games/snowblanket/names"),
    ]).then(([{ OWN_BED_TITLE }, { LAST_LIGHT_TITLE }, { SLEEPY_HOUSE_TITLE }, { NIGHT_WATCH_TITLE }, { SNOW_BLANKET_TITLE }]) => {
      const titles: Record<string, typeof OWN_BED_TITLE> = {
        "eigenes-bett": OWN_BED_TITLE,
        "letztes-licht": LAST_LIGHT_TITLE,
        "das-haus-schlaeft": SLEEPY_HOUSE_TITLE,
        "wer-ist-wach": NIGHT_WATCH_TITLE,
        "schnee-deckt-zu": SNOW_BLANKET_TITLE,
      };
      return (level, language) => (titles[level] ? pick(titles[level], language) : undefined);
    }),
  // Everyday Stories: each story is a level of its own, named by its title.
  "/alltagsgeschichten/": () =>
    import("@/games/everyday/names").then(
      ({ STORY_TITLES }) =>
        (level, language) =>
          STORY_TITLES[level] && pick(STORY_TITLES[level], language),
    ),
  "/schnullerfee/": () =>
    import("@/games/pacifiertree/names").then(
      ({ TREE_TITLE }) =>
        (level, language) =>
          level === "baum" ? pick(TREE_TITLE, language) : undefined,
    ),
};

/** „Tag“ and „Runde“ with their number, in each app language. */
const DAY = { de: "Tag", en: "Day", zh: "第{n}天", hi: "दिन", es: "Día", ar: "اليوم", ru: "День" };
const ROUND = { de: "Runde", en: "Round", zh: "第{n}轮", hi: "दौर", es: "Ronda", ar: "الجولة", ru: "Раунд" };

/** „Tag 3“ for the level „tag-3“: the word in the language and the level's number. */
function numbered(level: string, prefix: string, word: Record<string, string>, language: TargetLanguageId) {
  if (!level.startsWith(prefix)) return undefined;
  const n = level.slice(prefix.length);
  const text = word[language] ?? word.de;
  return text.includes("{n}") ? text.replace("{n}", n) : `${text} ${n}`;
}

/** Gefühle's and „Wie geht's dir?“'s levels: a feeling's group by its title, a day of the week book by its number. */
function feelingsNamer(groups: { id: string; title: Localized }[]): Namer {
  return (level, language) => {
    const group = groups.find((g) => g.id === level);
    return group ? pick(group.title, language) : numbered(level, "tag-", DAY, language);
  };
}

/** The games whose levels have names here, by address. */
export const NAMED_GAMES = Object.keys(NAMERS);

/** The level names of every game in `NAMED_GAMES`, loaded at once: for the tests, which read them outside React. */
export async function everyLevelName(): Promise<(game: string, level: string, language: TargetLanguageId) => string | undefined> {
  const namers = new Map(await Promise.all(NAMED_GAMES.map(async (game) => [game, await NAMERS[game]()] as const)));
  return (game, level, language) => namers.get(game)?.(level, language);
}

/** The namers loaded so far, by the game's address. */
const loaded = new Map<string, Namer>();

/**
 * The level names of the `games` (addresses), loaded once: a function naming a trophy's level, which knows more as the
 * games' data comes in.
 */
export function useLevelNames(games: string[], language: TargetLanguageId): (game: string, level: string) => string | undefined {
  const [, setCount] = useState(loaded.size);
  const wanted = games.filter((game) => NAMERS[game] && !loaded.has(game)).join(" ");
  useEffect(() => {
    let live = true;
    for (const game of wanted ? wanted.split(" ") : [])
      NAMERS[game]()
        .then((namer) => {
          loaded.set(game, namer);
          if (live) setCount(loaded.size);
        })
        .catch(() => {
          // Offline before the game was ever opened: its plates name only the game.
        });
    return () => {
      live = false;
    };
  }, [wanted]);
  return (game, level) => (level ? loaded.get(game)?.(level, language) : undefined);
}
