import { describe, expect, test } from "bun:test";
import {
  cardCm,
  fitsOn,
  LEAST_CARD_MM,
  MAX_CARD_STRETCH,
  MIN_CARD_MM,
  MIN_STAR_MM,
  PHOTO_FORMATS,
  photoFormat,
  photoFormatFor,
  photoLayout,
  photoPx,
  placeLayout,
  photoSheets,
} from "./photo";

describe("photo prints", () => {
  test("the cards fill the whole photo edge to edge: nothing to cut round the outside", () => {
    for (const format of PHOTO_FORMATS) {
      for (const [min, least] of [
        [MIN_CARD_MM, LEAST_CARD_MM],
        [MIN_STAR_MM, MIN_STAR_MM],
      ]) {
        for (const count of [undefined, 1, 5, 6, 7, 8, 9, 13, 30]) {
          const l = photoLayout(format, min, count, least);
          expect(l.cols * l.w).toBeCloseTo(format.width, 5);
          expect(l.rows * l.h).toBeCloseTo(format.height, 5);
          expect(Math.min(l.w, l.h)).toBeGreaterThanOrEqual(least);
          expect(Math.max(l.w, l.h) / Math.min(l.w, l.h)).toBeLessThanOrEqual(MAX_CARD_STRETCH);
        }
      }
    }
  });

  test("the formats have the shape shops print, at 300 dpi", () => {
    // 10 × 15 and 20 × 30 are 2 : 3 like 4 × 6″ and 8 × 12″; a wrong shape would be cut off by the shop.
    expect(photoPx(photoFormat("10x15").width)).toBe(1200);
    expect(photoPx(photoFormat("10x15").height)).toBe(1800);
    expect(photoPx(photoFormat("20x30").height) / photoPx(photoFormat("20x30").width)).toBe(1.5);
  });

  test("a plan's cards: six big ones on the smallest photo, as many as fit for stars", () => {
    const small = photoFormat("10x15");
    for (const count of [1, 4, 6]) {
      const l = photoLayout(small, MIN_CARD_MM, count, LEAST_CARD_MM);
      expect(l.cols * l.rows).toBe(6);
      expect(Math.min(l.w, l.h)).toBeGreaterThanOrEqual(MIN_CARD_MM);
    }
    const big = photoLayout(photoFormat("20x30"), MIN_CARD_MM);
    expect(big.cols * big.rows).toBe(24);
    const stars = photoLayout(small, MIN_STAR_MM);
    expect(stars.cols * stars.rows).toBe(15);
  });

  test("a card left alone on a photo of its own goes onto the first, smaller (user decision, 7 December 2026)", () => {
    const small = photoFormat("10x15");
    for (const count of [7, 8]) {
      const l = photoLayout(small, MIN_CARD_MM, count, LEAST_CARD_MM);
      expect(photoSheets(Array.from({ length: count }), l.cols * l.rows)).toHaveLength(1);
    }
    // Twelve need two photos anyway: the cards stay big.
    const twelve = photoLayout(small, MIN_CARD_MM, 12, LEAST_CARD_MM);
    expect(Math.min(twelve.w, twelve.h)).toBeGreaterThanOrEqual(MIN_CARD_MM);
    // Thirteen fit on two photos of smaller cards instead of three.
    const thirteen = photoLayout(small, MIN_CARD_MM, 13, LEAST_CARD_MM);
    expect(photoSheets(Array.from({ length: 13 }), thirteen.cols * thirteen.rows)).toHaveLength(2);
  });

  test("a card's size is one number when square, width × height otherwise", () => {
    expect(cardCm(photoLayout(photoFormat("10x15"), MIN_CARD_MM), "de")).toBe("5,1");
    expect(cardCm(photoLayout(photoFormat("10x15"), MIN_CARD_MM, 7, LEAST_CARD_MM), "de")).toBe("5,1 × 3,8");
  });

  test("an unknown or missing format is the default, 10 × 15", () => {
    expect(photoFormat(undefined).id).toBe("10x15");
    expect(photoFormat("7x10").id).toBe("10x15");
    expect(photoFormat("9x13").id).toBe("9x13");
  });

  test("cards split into photos, never none", () => {
    expect(photoSheets([], 6)).toEqual([[]]);
    expect(photoSheets([1, 2, 3, 4, 5, 6, 7], 6)).toEqual([[1, 2, 3, 4, 5, 6], [7]]);
  });
});

// User request, 7 December 2026: „die Größe der Bildkarten muss genau auf die Größe der Platzhalter passen … nur eine
// Kartengröße“ – a plan's photo cards take exactly the size of their places on the poster or sheet.
describe("picture cards of their places' size", () => {
  // A 30 × 40 cm poster's card place, as measured there.
  const card = { w: 77, h: 65 };
  test("every card keeps the place's size exactly, upright or turned", () => {
    for (const format of PHOTO_FORMATS) {
      const l = placeLayout(format, card);
      expect(l.turned ? { w: l.h, h: l.w } : { w: l.w, h: l.h }).toEqual(card);
      expect(l.cols * l.w).toBeLessThanOrEqual(format.width + 0.05);
      expect(l.rows * l.h).toBeLessThanOrEqual(format.height + 0.05);
      expect(l.cols * l.rows).toBeGreaterThanOrEqual(1);
    }
  });
  test("turned only where more fit that way", () => {
    // 20 × 30: two by four upright, three by three turned.
    const big = placeLayout(photoFormat("20x30"), card);
    expect(big.turned).toBe(true);
    expect(big.cols * big.rows).toBe(9);
    expect(placeLayout(photoFormat("10x15"), card).turned).toBeUndefined();
    expect(cardCm(big, "de")).toBe("7,7 × 6,5");
  });
  test("a photo size the cards don't fit on is never used", () => {
    const huge = { w: 120, h: 110 };
    expect(fitsOn(photoFormat("10x15"), huge)).toBe(false);
    expect(photoFormatFor("10x15", huge).id).toBe("13x18");
    expect(photoFormatFor("10x15", card).id).toBe("10x15");
    // Too big for every photo: one card, shrunk in its shape, on the biggest.
    const giant = { w: 260, h: 220 };
    expect(photoFormatFor("10x15", giant).id).toBe("20x30");
    const one = placeLayout(photoFormat("20x30"), giant);
    expect(one.cols * one.rows).toBe(1);
    expect(one.w / one.h).toBeCloseTo(giant.w / giant.h);
  });
});
