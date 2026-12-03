import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "bun:test";
import { STEPS } from "./steps";
import { type SungTimes, sungLanguageOf } from "./sung";

// A sung song is found just by its file name, so check what that relies on.

const DIR = "src/games/teeth/musik";
const languages = readdirSync(DIR)
  .map(sungLanguageOf)
  .filter((lang) => lang !== null);

test("only sung songs count as languages", () => {
  expect(sungLanguageOf("./musik-zaehneputzen-lied-de.mp3")).toBe("de");
  expect(sungLanguageOf("./musik-zaehneputzen.mp3")).toBeNull();
  expect(languages).toContain("de");
});

test("every sung song has its lyrics in suno-lied.md", () => {
  const lyrics = readFileSync(`${DIR}/suno-lied.md`, "utf8");
  for (const lang of languages) {
    expect(lyrics, lang).toContain(`(\`${lang}\``);
  }
});

test("every sung song says where its verses begin: one per step, then the finale, each long enough to brush", () => {
  for (const lang of languages) {
    const { verses } = JSON.parse(readFileSync(`${DIR}/musik-zaehneputzen-lied-${lang}.json`, "utf8")) as SungTimes;
    expect(verses, lang).toHaveLength(STEPS.length + 1);
    for (let k = 1; k < verses.length; k++) {
      const step = verses[k] - verses[k - 1];
      expect(step, `${lang} step ${k}`).toBeGreaterThan(8);
      expect(step, `${lang} step ${k}`).toBeLessThan(30);
    }
    const brushing = verses[STEPS.length] - verses[0];
    expect(brushing, lang).toBeGreaterThan(90);
    expect(brushing, lang).toBeLessThan(160);
  }
});

// The song streamed in pieces, and each piece drew the whole game again: tens of times while the book flew out of the
// shelf, which stuttered on an old phone (`bun run perf zaehne-vom-regal`, December 2026). The game follows only whether
// the song is there; how far it is reaches the small loading card alone.
test("the game draws itself again only when the song is there, not with each piece downloaded", async () => {
  const play = await Bun.file("src/games/teeth/TeethPlay.tsx").text();
  const music = await Bun.file("src/games/teeth/music.ts").text();
  expect(play).not.toMatch(/song\.progress/);
  const load = music.slice(music.indexOf("export function useSongLoad"), music.indexOf("export function useSongProgress"));
  expect(load).not.toContain("progress");
  const progressReaders = play.split("useSongProgress(").length - 1;
  expect(progressReaders).toBe(1);
  expect(play.slice(play.indexOf("function SongLoading"), play.indexOf("export function TeethPlay"))).toContain("useSongProgress(");
});
