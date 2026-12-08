import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { PICTURE_QUEUE } from "@/content/pictureQueue";
import { APP_LANGUAGES } from "@/lib/language";
import {
  FOR_NAME,
  MODE_POSTER,
  MODE_POSTER_NOTE,
  MODE_SONG,
  MODE_SONG_NOTE,
  NAME_ON_TOP,
  PAPER,
  POSTER_TITLE,
  PRINT,
  PRINT_NOTE,
  SENTENCES,
  SING_SONG,
  STOP_SONG,
} from "./content";
import { pictureFile } from "./pictures";
import { PART_SENTENCES, partAt, SONG_LANGUAGES, SONG_VOLUME, SONG_PARTS, songLanguageFor, TURN_LEAD_S } from "./song";

// The poster of encouraging words (P-01): ten sentences, each in every app language, each with its picture made or
// waiting in the queue, and none praising a trait or naming a book's or a mark's title.

/** The game's texts beside its sentences. */
const TEXTS = [POSTER_TITLE, FOR_NAME, SING_SONG, STOP_SONG, MODE_SONG, MODE_SONG_NOTE, MODE_POSTER, MODE_POSTER_NOTE, NAME_ON_TOP, PAPER, PRINT, PRINT_NOTE];

test("ten sentences, each id once", () => {
  const ids = SENTENCES.map((s) => s.id);
  expect(ids.length).toBe(10);
  expect(new Set(ids).size).toBe(10);
});

test("every sentence, the title and „For …“ come in every app language", () => {
  for (const texts of [...SENTENCES.map((s) => s.text), ...TEXTS]) {
    for (const language of APP_LANGUAGES) {
      const text = (texts as Record<string, string | undefined>)[language];
      expect(text?.trim(), `${language}: ${texts.en}`).toBeTruthy();
    }
  }
  for (const language of APP_LANGUAGES) expect((FOR_NAME as Record<string, string>)[language]).toContain("{name}");
});

test("Russian, Chinese, Hindi and Arabic have no Latin letters", () => {
  for (const texts of [...SENTENCES.map((s) => s.text), ...TEXTS]) {
    for (const id of ["ru", "zh", "hi", "ar"] as const) {
      const text = (texts as Record<string, string>)[id].replace("{name}", "");
      expect(text.match(/[A-Za-z]+/g), text).toBeNull();
    }
  }
});

test("every picture is made or waits in the queue", () => {
  for (const sentence of SENTENCES) {
    const file = pictureFile(sentence.id);
    expect(existsSync(file) || PICTURE_QUEUE.some((p) => p.file === file), file).toBe(true);
  }
});

test("no title of a book or mark, no praise of a trait", () => {
  const all = [...SENTENCES.map((s) => s.text), POSTER_TITLE].flatMap((texts) => Object.values(texts)).join("\n");
  expect(all).not.toMatch(/you are enough|ich bin genug|du bist gut, so wie du bist|you'?re (so )?(clever|smart|strong)|du bist (so )?(schlau|klug|stark)/i);
});

// The Mutmach-Lied (P-07) behind ♪: every file has its measured parts and loudness, and every part a picture.

test("every song file has its loudness and its eight parts, rising and inside the song", () => {
  expect(SONG_LANGUAGES.length).toBeGreaterThan(0);
  for (const language of SONG_LANGUAGES) {
    expect(SONG_VOLUME[language]).toBeDefined();
    expect(SONG_PARTS[language]).toBeDefined();
  }
  for (const parts of Object.values(SONG_PARTS)) {
    expect(parts.length).toBe(PART_SENTENCES.length);
    parts.forEach((start, index) => {
      if (index > 0) expect(start - parts[index - 1]).toBeGreaterThan(5);
    });
    expect(parts[0]).toBeGreaterThan(0);
    expect(parts[parts.length - 1]).toBeLessThan(200);
  }
});

test("each part shows a sentence of the poster", () => {
  for (const id of PART_SENTENCES) expect(SENTENCES.some((s) => s.id === id)).toBe(true);
});

test("the song is sung in the app language, else English, never German", () => {
  expect(songLanguageFor("de", ["de", "en"])).toBe("de");
  expect(songLanguageFor("zh", ["de", "en"])).toBe("en");
  expect(songLanguageFor("zh", ["de"])).toBe(null);
});

test("a part's picture turns in a moment before its first word", () => {
  const parts = [10, 30, 50];
  expect(partAt(parts, 0)).toBe(-1);
  expect(partAt(parts, 10 - TURN_LEAD_S)).toBe(0);
  expect(partAt(parts, 29.5)).toBe(1);
  expect(partAt(parts, 100)).toBe(2);
});

// User request, 8 December 2026: opened, it offers „Lied“ (the song at once) and „Poster“ (the print view with its
// options over it and the print button) – never again a game playing at once with printing behind ⚙️.
test("two cards, song and poster, and no options behind ⚙️", () => {
  const game = readFileSync(`${import.meta.dir}/EncourageGame.tsx`, "utf8");
  expect([...game.matchAll(/\bid: "([^"]+)"/g)].map((m) => m[1])).toEqual(["lied", "poster"]);
  expect(game).not.toContain("startMode");
  for (const file of ["EncourageGame.tsx", "EncouragePlay.tsx", "PosterView.tsx"]) {
    expect(readFileSync(`${import.meta.dir}/${file}`, "utf8"), file).not.toContain("PlayOptions");
  }
  expect(readFileSync(`${import.meta.dir}/PosterView.tsx`, "utf8")).toContain("window.print()");
});
