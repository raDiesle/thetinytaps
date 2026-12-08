import { describe, expect, test } from "bun:test";
import { pictureFile } from "./pictures";
import { AR } from "./printables.ar";
import { DE } from "./printables.de";
import { ES } from "./printables.es";
import { HI } from "./printables.hi";
import { RU } from "./printables.ru";
import { ZH } from "./printables.zh";
import { cardPages } from "./pages";
import { MAX_CARDS_PER_PAGE, OWN_PICTURES, SHEETS, sheetItems } from "./sheets";
import { EN, type PrintablesWords } from "./words";

// The sheets of „Sprüche & Karten“ and their texts: easy to get wrong by hand, so checked here.

const LANGUAGES: Record<string, PrintablesWords> = { de: DE, zh: ZH, hi: HI, es: ES, ar: AR, ru: RU };

describe("Sprüche & Karten", () => {
  test("sheets and their items have unique ids", () => {
    expect(new Set(SHEETS.map((s) => s.id)).size).toBe(SHEETS.length);
    for (const sheet of SHEETS) {
      const items = sheetItems(sheet);
      expect(new Set(items.map((i) => i.id)).size, sheet.id).toBe(items.length);
    }
  });

  test("every new picture is used by a sheet and lies in the game's folder", () => {
    const used = new Set(SHEETS.flatMap((s) => sheetItems(s).flatMap((i) => ("from" in i.pic && i.pic.from === "own" ? [i.pic.file] : []))));
    expect(OWN_PICTURES.filter((id) => !used.has(id))).toEqual([]);
    for (const id of OWN_PICTURES) expect(pictureFile(id)).toBe(`src/games/printables/bilder/${id}.webp`);
  });

  // User request, 8 December 2026: what is printed fills at least one A4 page – a short set is merged with another
  // sheet, or gets more, never printed on a half-empty page. Cards stand in two columns, so a page holds an even number
  // of them, at least three rows; only the jar's label may take the room under half a page of cards.
  test("every page of cards is full", () => {
    for (const sheet of SHEETS)
      for (const part of sheet.parts) {
        if (part.kind !== "cards") continue;
        const perPage = part.perPage ?? 8;
        expect(perPage, sheet.id).toBeLessThanOrEqual(MAX_CARDS_PER_PAGE);
        const { runs, tailPage } = cardPages(part.items.length, perPage, !!part.tail);
        runs.forEach((count, i) => {
          const sharesWithLabel = i === runs.length - 1 && tailPage === "shared";
          expect({ sheet: sheet.id, page: i, even: count % 2 === 0 }).toEqual({ sheet: sheet.id, page: i, even: true });
          if (!sharesWithLabel) expect(count, `${sheet.id} page ${i + 1}`).toBeGreaterThanOrEqual(6);
        });
      }
  });

  test("the faces to colour fill their 2 × 3 grid", () => {
    for (const sheet of SHEETS) for (const part of sheet.parts) if (part.kind === "faces") expect(part.items.length).toBe(6);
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
