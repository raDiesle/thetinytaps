import { describe, expect, test } from "bun:test";
import {
  CARD_SIZES,
  cardCm,
  LEAST_CARD_MM,
  MAX_CARD_STRETCH,
  MIN_CARD_MM,
  MIN_STAR_MM,
  PHOTO_FORMATS,
  photoFormat,
  photoLayout,
  photoPx,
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

// User request, 7 December 2026: „biete mehrere Größen an“ – the picture cards small, medium, large or very large on a
// photo print („biete mehr Größen an“, asked again the same day, brought the fourth).
test("picture cards on photos come in four sizes", () => {
  expect(Object.keys(CARD_SIZES)).toEqual(["small", "medium", "large", "xlarge"]);
  expect(CARD_SIZES.medium).toEqual({ min: MIN_CARD_MM, least: LEAST_CARD_MM });
  expect(CARD_SIZES.small.min).toBeLessThan(CARD_SIZES.medium.min);
  expect(CARD_SIZES.large.min).toBeGreaterThan(CARD_SIZES.medium.min);
  // Bigger cards: fewer on a photo, on every format.
  for (const format of PHOTO_FORMATS) {
    const per = (size: keyof typeof CARD_SIZES) => {
      const l = photoLayout(format, CARD_SIZES[size].min);
      return l.cols * l.rows;
    };
    expect(per("small")).toBeGreaterThan(per("large"));
    expect(per("large")).toBeGreaterThanOrEqual(per("xlarge"));
    expect(per("xlarge")).toBeGreaterThanOrEqual(1);
  }
});
