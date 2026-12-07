import { describe, expect, test } from "bun:test";
import { pictureFile } from "./pictures";
import { AR } from "./printables.ar";
import { DE } from "./printables.de";
import { ES } from "./printables.es";
import { HI } from "./printables.hi";
import { RU } from "./printables.ru";
import { ZH } from "./printables.zh";
import { OWN_PICTURES, SHEETS } from "./sheets";
import { EN, type PrintablesWords } from "./words";

// The sheets of „Zum Ausdrucken“ and their texts: easy to get wrong by hand, so checked here.

const LANGUAGES: Record<string, PrintablesWords> = { de: DE, zh: ZH, hi: HI, es: ES, ar: AR, ru: RU };

describe("Zum Ausdrucken", () => {
  test("sheets and their items have unique ids", () => {
    expect(new Set(SHEETS.map((s) => s.id)).size).toBe(SHEETS.length);
    for (const sheet of SHEETS) expect(new Set(sheet.items.map((i) => i.id)).size).toBe(sheet.items.length);
  });

  test("every new picture is used by a sheet and lies in the game's folder", () => {
    const used = new Set(SHEETS.flatMap((s) => s.items.flatMap((i) => ("from" in i.pic && i.pic.from === "own" ? [i.pic.file] : []))));
    expect(OWN_PICTURES.filter((id) => !used.has(id))).toEqual([]);
    for (const id of OWN_PICTURES) expect(pictureFile(id)).toBe(`src/games/printables/bilder/${id}.webp`);
  });

  test.each(Object.entries(LANGUAGES))("%s has every text, none empty", (_, words) => {
    expect(Object.keys(words).sort()).toEqual(Object.keys(EN).sort());
    expect(Object.entries(words).filter(([, text]) => !text.trim())).toEqual([]);
  });

  test.each(["ru", "zh", "hi", "ar"])("%s writes no Latin letters", (id) => {
    expect(Object.entries(LANGUAGES[id]).filter(([, text]) => /[A-Za-z]/.test(text))).toEqual([]);
  });

  test("the cards say nothing that praises a fixed trait", () => {
    // The parents' page (`why…`) quotes such praise once, as what we never say.
    const all = Object.entries(EN)
      .filter(([key]) => !key.startsWith("why"))
      .map(([, text]) => text)
      .join(" ");
    expect(all).not.toMatch(/you(?:'re| are) (?:so )?(?:clever|smart|the best|strong|good girl|good boy)|you are enough/i);
  });
});
