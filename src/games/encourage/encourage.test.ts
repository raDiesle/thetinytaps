import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { CATEGORIES } from "@/content/games";
import { PICTURE_QUEUE } from "@/content/pictureQueue";
import { APP_LANGUAGES } from "@/lib/language";
import {
  ENCOURAGE_LEVELS,
  MODE_POSTER,
  MODE_POSTER_NOTE,
  MODE_READ,
  MODE_READ_NOTE,
  MODE_SONG,
  MODE_SONG_NOTE,
  PAPER,
  PICTURE_OF,
  POSTER_TITLE,
  PRINT,
  PRINT_NOTE,
  PROGRESS,
  SENTENCES,
  SING_SONG,
  SONG_OR_READ,
  TIME_LEFT,
} from "./content";
import { pictureFile } from "./pictures";
import { LULLABY } from "@/content/feelingSongs/lullaby";
import { LULLABY_LANGUAGES, LULLABY_VOLUME, lullabyLanguageOf, SING_LULLABY, STOP_LULLABY } from "./lullaby";
import { formatTime } from "./ProgressStrip";
import { PART_SENTENCES, partAt, partDone, partOffset, SONG_LANGUAGES, SONG_VOLUME, SONG_PARTS, songLanguageFor, songLanguageOf, TURN_LEAD_S } from "./song";

// The poster of encouraging words (P-01): ten sentences, each in every app language, each with its picture made or
// waiting in the queue, and none praising a trait or naming a book's or a mark's title.

/** The game's texts beside its sentences. */
const TEXTS = [
  POSTER_TITLE,
  SING_SONG,
  MODE_SONG,
  MODE_SONG_NOTE,
  MODE_READ,
  MODE_READ_NOTE,
  SONG_OR_READ,
  TIME_LEFT,
  PROGRESS,
  PICTURE_OF,
  MODE_POSTER,
  MODE_POSTER_NOTE,
  PAPER,
  PRINT,
  PRINT_NOTE,
];

test("ten sentences, each id once", () => {
  const ids = SENTENCES.map((s) => s.id);
  expect(ids.length).toBe(10);
  expect(new Set(ids).size).toBe(10);
});

test("every sentence, its gist and the title come in every app language", () => {
  for (const texts of [...SENTENCES.flatMap((s) => [s.text, s.gist]), ...TEXTS]) {
    for (const language of APP_LANGUAGES) {
      const text = (texts as Record<string, string | undefined>)[language];
      expect(text?.trim(), `${language}: ${texts.en}`).toBeTruthy();
    }
  }
});

test("Russian, Chinese, Hindi and Arabic have no Latin letters", () => {
  for (const texts of [...SENTENCES.flatMap((s) => [s.text, s.gist]), ...TEXTS]) {
    for (const id of ["ru", "zh", "hi", "ar"] as const) {
      const text = (texts as Record<string, string>)[id];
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

test("a tap on the bar's part starts the song as that part's picture turns in, and its groove fills with the part", () => {
  const parts = [10, 30, 50];
  expect(partOffset(parts, 0)).toBe(0);
  expect(partOffset(parts, 1)).toBe(30 - TURN_LEAD_S);
  expect(partAt(parts, partOffset(parts, 2))).toBe(2);
  expect(partDone(parts, 70, 0, 0)).toBe(0);
  expect(partDone(parts, 70, 1, 30 - TURN_LEAD_S)).toBe(0);
  expect(partDone(parts, 70, 1, 39)).toBeCloseTo(0.5);
  expect(partDone(parts, 70, 1, 60)).toBe(1);
  expect(partDone(parts, 70, 2, 70)).toBe(1);
  expect(formatTime(65.2)).toBe("1:06");
  expect(formatTime(-3)).toBe("0:00");
});

// User request, 10 December 2026: ♪ beside the sentence under the picture looked odd. Song or reading aloud is one
// switch in the bottom right corner, either or, and a bar like Zähne putzen's shows how much is still to come.
test("song or reading aloud is a switch in the corner, never ♪ beside the sentence, and the bar shows what is to come", () => {
  const play = readFileSync(`${import.meta.dir}/EncouragePlay.tsx`, "utf8");
  expect(play).not.toContain("SongButton");
  expect(play).not.toContain("mut-line");
  expect(play).toContain("<ModeSwitch");
  expect(play).toContain("<ProgressStrip");
  const css = readFileSync(`${import.meta.dir}/encourage.css`, "utf8");
  const rule = /\.mut-switch \{([^}]*)\}/.exec(css)?.[1] ?? "";
  expect(rule).toContain("position: absolute");
  expect(rule).toMatch(/right: /);
  expect(rule).toMatch(/bottom: /);
});

// User requests, 8 December 2026: it offers „Als Lied“ (the song at once) and „Als Poster“ (the print view with its
// options over it and the print button) – never again a game playing at once with printing behind ⚙️. The two cards
// stand at the top of „Sprüche & Karten“, the game has no start screen and no line of its own in the book, and the
// poster has no field for the child's name (it did not work and was not wanted).
test("three cards at the top of „Sprüche & Karten“, song, reading and poster, no name, no options behind ⚙️", () => {
  expect([...ENCOURAGE_LEVELS]).toEqual(["lied", "vorlesen", "poster"]);
  const cards = readFileSync(`${import.meta.dir}/modeCards.tsx`, "utf8");
  expect([...cards.matchAll(/<Choice level="([^"]+)"/g)].map((m) => m[1])).toEqual(["lied", "vorlesen", "poster"]);
  // The small poster shows real words, and no printer is drawn on a card.
  expect(cards).toContain("s.gist");
  expect(cards).not.toContain("PrinterIcon");
  expect(readFileSync(`${import.meta.dir}/../printables/PrintablesPlay.tsx`, "utf8")).toContain("<EncourageChoices />");
  const game = CATEGORIES.flatMap((c) => c.games).find((g) => g.href === "/mutmach-saetze/");
  expect(game?.under).toBe("/zum-ausdrucken/");
  for (const file of ["EncourageGame.tsx", "EncouragePlay.tsx", "PosterView.tsx", "poster.tsx", "settings.ts"]) {
    const code = readFileSync(`${import.meta.dir}/${file}`, "utf8");
    expect(code, file).not.toContain("PlayOptions");
    expect(code, file).not.toMatch(/\bname: string|settings\.name|<input/);
  }
  expect(readFileSync(`${import.meta.dir}/PosterView.tsx`, "utf8")).toContain("window.print()");
});

// The lullaby (P-09) behind ♪ on the Tagesplan's good-night card: its files beside the Mutmach-Lied's, each with its
// loudness, and each one downloaded from the take chosen for its language (`src/content/feelingSongs/lullaby.ts`).

test("the lullaby's files are told from the Mutmach-Lied's and each has its loudness and its downloaded take", () => {
  expect(lullabyLanguageOf("./musik/musik-schlaflied-de.mp3")).toBe("de");
  expect(lullabyLanguageOf("./musik/musik-mutmach-de.mp3")).toBe(null);
  expect(songLanguageOf("./musik/musik-schlaflied-de.mp3")).toBe(null);
  for (const language of LULLABY_LANGUAGES) {
    expect(LULLABY_VOLUME[language], language).toBeDefined();
    expect(LULLABY.takes?.[language as keyof typeof LULLABY.names]?.downloaded, language).toBe(true);
  }
  for (const [language, take] of Object.entries(LULLABY.takes ?? {})) {
    if (take.downloaded) expect(LULLABY_LANGUAGES, language).toContain(language);
  }
});

test("♪'s names for the lullaby come in every app language", () => {
  for (const texts of [SING_LULLABY, STOP_LULLABY]) {
    for (const language of APP_LANGUAGES) expect((texts as Record<string, string | undefined>)[language]?.trim(), `${language}: ${texts.en}`).toBeTruthy();
  }
});
