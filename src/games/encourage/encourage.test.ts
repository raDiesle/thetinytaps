import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { PICTURE_QUEUE } from "@/content/pictureQueue";
import { APP_LANGUAGES } from "@/lib/language";
import { FOR_NAME, POSTER_TITLE, SENTENCES } from "./content";
import { pictureFile } from "./pictures";

// The poster of encouraging words (P-01): ten sentences, each in every app language, each with its picture made or
// waiting in the queue, and none praising a trait or naming a book's or a mark's title.

test("ten sentences, each id once", () => {
  const ids = SENTENCES.map((s) => s.id);
  expect(ids.length).toBe(10);
  expect(new Set(ids).size).toBe(10);
});

test("every sentence, the title and „For …“ come in every app language", () => {
  for (const texts of [...SENTENCES.map((s) => s.text), POSTER_TITLE, FOR_NAME]) {
    for (const language of APP_LANGUAGES) {
      const text = (texts as Record<string, string | undefined>)[language];
      expect(text?.trim(), `${language}: ${texts.en}`).toBeTruthy();
    }
  }
  for (const language of APP_LANGUAGES) expect((FOR_NAME as Record<string, string>)[language]).toContain("{name}");
});

test("Russian, Chinese, Hindi and Arabic have no Latin letters", () => {
  for (const texts of [...SENTENCES.map((s) => s.text), POSTER_TITLE, FOR_NAME]) {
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
