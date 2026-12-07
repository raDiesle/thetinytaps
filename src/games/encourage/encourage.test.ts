import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { PICTURE_QUEUE } from "@/content/pictureQueue";
import { APP_LANGUAGES } from "@/lib/language";
import { FOR_NAME, POSTER_TITLE, SENTENCES, SING_SONG, STOP_SONG } from "./content";
import { pictureFile } from "./pictures";
import { PART_SENTENCES, partAt, SONG_LANGUAGES, SONG_VOLUME, SONG_PARTS, songLanguageFor, TURN_LEAD_S } from "./song";

// The poster of encouraging words (P-01): ten sentences, each in every app language, each with its picture made or
// waiting in the queue, and none praising a trait or naming a book's or a mark's title.

test("ten sentences, each id once", () => {
  const ids = SENTENCES.map((s) => s.id);
  expect(ids.length).toBe(10);
  expect(new Set(ids).size).toBe(10);
});

test("every sentence, the title and „For …“ come in every app language", () => {
  for (const texts of [...SENTENCES.map((s) => s.text), POSTER_TITLE, FOR_NAME, SING_SONG, STOP_SONG]) {
    for (const language of APP_LANGUAGES) {
      const text = (texts as Record<string, string | undefined>)[language];
      expect(text?.trim(), `${language}: ${texts.en}`).toBeTruthy();
    }
  }
  for (const language of APP_LANGUAGES) expect((FOR_NAME as Record<string, string>)[language]).toContain("{name}");
});

test("Russian, Chinese, Hindi and Arabic have no Latin letters", () => {
  for (const texts of [...SENTENCES.map((s) => s.text), POSTER_TITLE, FOR_NAME, SING_SONG, STOP_SONG]) {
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
