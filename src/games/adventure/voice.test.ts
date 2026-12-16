import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "bun:test";
import { LANGUAGE_STATUS } from "@/content/ideas/languageStatus";
import { TARGET_LANGUAGES } from "@/content/targetLanguages";
import { CLOUD_TRIP } from "./stories/cloudTrip";
import { FIRE_RESCUE } from "./stories/fireRescue";
import { LANGUAGE as FIRE_RESCUE_LANGUAGE } from "./stories/fireRescue/lines";
import { DEFAULT_TURN, firstLanguage, type Story, storyIn, toldIn } from "./stories/story";
import { TREASURE_ISLAND } from "./stories/treasureIsland";
import { WINTER_FOREST } from "./stories/winterForest";
import { LANGUAGE as WINTER_FOREST_LANGUAGE } from "./stories/winterForest/lines";
import { recordingName } from "@/lib/voiceName";
import { spokenLines } from "./voiceId";
import { mp3sIn } from "../../../tools/mediaList";

// Recordings are named by the hash of their line (voice.ts, `bun run voice make`).
// `part` is the story's row on /management/ (languageStatus.ts).
const STORIES = [
  { dir: "src/games/adventure/stories/treasureIsland", story: TREASURE_ISLAND, part: "🏝️ Die Schatzinsel" },
  { dir: "src/games/adventure/stories/cloudTrip", story: CLOUD_TRIP, part: "☁️ Die Wolkenreise" },
  { dir: "src/games/adventure/stories/fireRescue", story: FIRE_RESCUE, part: "🚒 Fire Rescue" },
  { dir: "src/games/adventure/stories/winterForest", story: WINTER_FOREST, part: "❄️ Snowy Forest" },
];

/** The story in every language it has, with the folder of its recordings. */
const voices = () =>
  STORIES.flatMap(({ dir, story, part }) =>
    TARGET_LANGUAGES.filter((l) => toldIn(story, l.id)).map((l) => ({
      language: l.id,
      part,
      folder: l.id === "de" ? `${dir}/stimme` : `${dir}/stimme/${l.id}`,
      story: storyIn(story, l.id),
    })),
  );

const linesOf = (story: Story) => spokenLines(story.opening?.lines ?? [], story.lines, DEFAULT_TURN);

test("every lines.<language>.ts is a language of the app and listed in the story's translations", () => {
  for (const { dir, story } of STORIES) {
    const files = readdirSync(dir).flatMap((f) => /^lines\.([a-z]+)\.ts$/.exec(f)?.[1] ?? []);
    expect(files.filter((id) => !TARGET_LANGUAGES.some((l) => l.id === id))).toEqual([]);
    expect(Object.keys(story.translations ?? {}).sort()).toEqual(files.sort());
  }
});

// The voice script reads a story's first language from its lines.ts, the app from the story.
test("the voice script and the app agree on the language a story is written in", () => {
  expect(firstLanguage(FIRE_RESCUE)).toBe(FIRE_RESCUE_LANGUAGE);
  expect(firstLanguage(WINTER_FOREST)).toBe(WINTER_FOREST_LANGUAGE);
  expect(firstLanguage(CLOUD_TRIP)).toBe("de");
});

test("a translation has the same steps and lines as the story's own", () => {
  for (const { story } of STORIES) {
    for (const [language, t] of Object.entries(story.translations ?? {})) {
      expect(t.opening.length, `${language}: opening`).toBe(story.opening?.lines.length ?? 0);
      expect(t.steps.length, `${language}: steps`).toBe(story.lines.length);
      story.lines.forEach((step, i) => {
        const own = t.steps[i];
        const has = (s: { situation?: string; turn?: string; again?: string }) => [!!s.situation, !!s.turn, !!s.again];
        expect(has(own), `${language}: step ${i + 1} (${step.icon}) has situation, turn, again like the story's own`).toEqual(has(step));
        expect(own.more?.length ?? 0, `${language}: step ${i + 1} (${step.icon}) more`).toBe(step.more?.length ?? 0);
      });
    }
  }
});

test("no two lines of a story share a recording", () => {
  for (const { story, language } of voices()) {
    const lines = linesOf(story);
    expect(new Set(lines.map((l) => recordingName(l.text, language))).size, language).toBe(lines.length);
  }
});

// Recordings are made only when the user asks (root CLAUDE.md): a line changed after its story was recorded waits for
// its own, and the story is "text" in that language on /management/ until it comes (`bun run voice make`), "done" once
// every line has one. The recording of the line as it was goes with the change: no line plays it any more.
test("a story with recordings has one for every line, or is marked „text“ while some wait, and none left over", () => {
  for (const { folder, story, language, part } of voices()) {
    if (!existsSync(folder)) continue;
    const wanted = linesOf(story).map((l) => `${recordingName(l.text, language)}.mp3`);
    const files = mp3sIn(folder);
    const missing = wanted.filter((f) => !files.includes(f));
    const state = LANGUAGE_STATUS.find((r) => r.href === "/abenteuer/")?.parts?.find((p) => p.label === part)?.languages[language];
    expect(state, `${part}, ${language}: ${missing.length} lines without a recording (${missing.join(", ")})`).toBe(missing.length > 0 ? "text" : "done");
    expect(
      files.filter((f) => !wanted.includes(f)),
      `${language}: recordings no line uses`,
    ).toEqual([]);
  }
});

// Translations come only on request, so a story may lack a title or step names in a language (they show in German).
test("Russian, Chinese, Hindi and Arabic titles and step names, where a story has them, are written in their own letters", () => {
  for (const { dir, story } of STORIES) {
    for (const language of ["ru", "zh", "hi", "ar"] as const) {
      const own = story.translations?.[language];
      const names = [own?.title, ...(own?.steps.map((s) => s.name) ?? [])].flatMap((n) => (n ? [n] : []));
      for (const name of names) expect(name, `${dir} ${language}: ${name}`).toMatch(/^[^A-Za-z]*$/);
    }
  }
});

// A story with Russian titles and step names has them in the other translated languages too (October 2026), German
// among them where the story is written English first; its own language has them in the story itself.
test("a story with a Russian title and step names has them in de, en, zh, hi, es and ar too", () => {
  for (const { dir, story } of STORIES) {
    const ru = story.translations?.ru;
    if (!ru?.title) continue;
    for (const language of (["de", "en", "zh", "hi", "es", "ar"] as const).filter((l) => l !== firstLanguage(story))) {
      const own = story.translations?.[language];
      expect(own?.title?.trim(), `${dir} ${language}`).toBeTruthy();
      ru.steps.forEach((step, i) => {
        if (step.name) expect(own?.steps[i]?.name?.trim(), `${dir} ${language} step ${i}`).toBeTruthy();
      });
    }
  }
});
