import { describe, expect, test } from "bun:test";
import {
  blurriest,
  CUSTOM_MM,
  CUSTOM_POSTER,
  customFormat,
  INCH_FORMATS,
  layoutSize,
  largestSharp,
  MAX_CANVAS_PIXELS,
  POSTER_FORMATS,
  posterFormat,
  posterFormatsFor,
  posterPx,
  posterSize,
  posterUnit,
} from "./poster";

const plan = (view: string, parts: number, cards: number) => ({ kind: "plan" as const, view, parts, cards });
const ids = (formats: { id: string }[]) => formats.map((f) => f.id);
const ALL = [...POSTER_FORMATS, ...INCH_FORMATS];

describe("photo posters (T-32)", () => {
  test("every format fits an old phone's canvas and is above what photo services ask for", () => {
    for (const f of ALL) {
      const w = posterPx(f.short, f.dpi);
      const h = posterPx(f.long, f.dpi);
      expect(w * h).toBeLessThan(MAX_CANVAS_PIXELS);
      // Two megapixels for the smallest poster, more for the bigger ones.
      expect(w * h).toBeGreaterThan(f.long >= 600 ? 4e6 : 2e6);
      expect(f.dpi).toBeGreaterThanOrEqual(110);
    }
  });

  test("each size's name is its sides in its unit, and both sets offer the same uses", () => {
    for (const f of ALL) {
      const per = f.unit === "in" ? 25.4 : 10;
      expect(f.name).toBe(`${Math.round(f.short / per)} × ${Math.round(f.long / per)}`);
      expect(f.long).toBeGreaterThanOrEqual(f.short);
      expect(f.shape === "square").toBe(f.short === f.long);
    }
    expect(POSTER_FORMATS.map((f) => f.use)).toEqual(INCH_FORMATS.map((f) => f.use));
    for (const set of [POSTER_FORMATS, INCH_FORMATS]) {
      expect(set.filter((f) => f.first)).toHaveLength(1);
      expect(set.filter((f) => f.companion)).toHaveLength(1);
    }
  });

  test("the sizes match the idea's pixels (T-32)", () => {
    const px = (id: string) => {
      const f = POSTER_FORMATS.find((g) => g.id === id);
      if (!f) throw new Error(id);
      return [posterPx(f.short, f.dpi), posterPx(f.long, f.dpi)];
    };
    expect(px("20x30")).toEqual([1575, 2362]);
    expect(px("30x40")).toEqual([2126, 2835]);
    expect(px("40x60")).toEqual([2362, 3543]);
    expect(px("30x90")).toEqual([1772, 5315]);
  });

  test("a week board gets the five usual sizes only, in centimetres or inches", () => {
    expect(ids(posterFormatsFor({ kind: "board", view: "week", parts: 1, cards: 0 }))).toEqual(["20x30", "30x40", "30x45", "40x60", "50x70"]);
    expect(ids(posterFormatsFor({ kind: "board", view: "week", parts: 1, cards: 0 }, "in"))).toEqual(["8x10in", "11x14in", "12x18in", "18x24in", "24x36in"]);
  });

  test("a whole day of five to ten cards may be a panorama 30 × 90, morning and evening 40 × 120 (T-35)", () => {
    expect(ids(posterFormatsFor(plan("day", 1, 6)))).toContain("30x90");
    expect(ids(posterFormatsFor(plan("day", 1, 6)))).not.toContain("40x120");
    expect(ids(posterFormatsFor(plan("day", 1, 4)))).not.toContain("30x90");
    expect(ids(posterFormatsFor(plan("day", 1, 11)))).not.toContain("30x90");
    expect(ids(posterFormatsFor(plan("day", 2, 4)))).toEqual(["20x30", "30x40", "30x45", "40x60", "50x70", "40x120"]);
    expect(ids(posterFormatsFor(plan("day", 2, 4), "in"))).toEqual(["8x10in", "11x14in", "12x18in", "18x24in", "24x36in", "20x60in"]);
    expect(ids(posterFormatsFor(plan("day", 3, 4)))).toEqual(["20x30", "30x40", "30x45", "40x60", "50x70"]);
    expect(ids(posterFormatsFor(plan("week", 1, 6)))).toEqual(["20x30", "30x40", "30x45", "40x60", "50x70"]);
  });

  test("a Countdown and a collecting board may be square (T-36)", () => {
    expect(ids(posterFormatsFor(plan("countdown", 1, 1)))).toContain("30x30");
    expect(ids(posterFormatsFor(plan("countdown", 1, 1), "in"))).toContain("12x12in");
    expect(ids(posterFormatsFor({ kind: "board", view: "collect", parts: 1, cards: 0 }))).toContain("30x30");
    expect(ids(posterFormatsFor({ kind: "board", view: "month", parts: 1, cards: 0 }))).not.toContain("30x30");
  });

  test("an unknown or missing format is the set's first: 30 × 40, or 11 × 14 in inches", () => {
    expect(posterFormat(POSTER_FORMATS, {}).id).toBe("30x40");
    expect(posterFormat(POSTER_FORMATS, { poster: "50x75" }).id).toBe("30x40");
    expect(posterFormat(INCH_FORMATS, { poster: "30x40" }).id).toBe("11x14in");
  });

  test("a panorama always lies, a standard poster turns, the layout's short side is A4's", () => {
    const panorama = posterFormat(POSTER_FORMATS, { poster: "30x90" });
    expect(posterSize(panorama, "portrait")).toEqual({ width: 900, height: 300 });
    const standard = posterFormat(POSTER_FORMATS, { poster: "30x40" });
    expect(posterSize(standard, "portrait")).toEqual({ width: 300, height: 400 });
    expect(posterSize(standard, "landscape")).toEqual({ width: 400, height: 300 });
    expect(layoutSize(standard, "portrait").width).toBe(210);
    expect(layoutSize(standard, "portrait").height).toBeCloseTo(280, 6);
  });
});

describe("sizes by country and an own size (user request, 7 December 2026)", () => {
  test("inches in the United States and Canada, centimetres elsewhere; English without a country is read as American", () => {
    expect(posterUnit(["en-US"], "en")).toBe("in");
    expect(posterUnit(["fr-CA", "en"], "en")).toBe("in");
    expect(posterUnit(["en-GB"], "en")).toBe("cm");
    expect(posterUnit(["de-DE", "en-US"], "de")).toBe("cm");
    expect(posterUnit(["en"], "en")).toBe("in");
    expect(posterUnit([], "de")).toBe("cm");
    expect(posterUnit([], "en")).toBe("in");
  });

  test("an own size is kept within its limits, its short side first, named in its unit", () => {
    const f = customFormat({ short: 700, long: 500 }, "cm");
    expect([f.id, f.short, f.long, f.name, f.shape, f.use]).toEqual([CUSTOM_POSTER, 500, 700, "50 × 70", "standard", "custom"]);
    const tiny = customFormat({ short: 10, long: 99_999 }, "cm");
    expect([tiny.short, tiny.long]).toEqual([CUSTOM_MM.min, CUSTOM_MM.max]);
    expect(customFormat({ short: 304.8, long: 304.8 }, "in")).toMatchObject({ name: "12 × 12", shape: "square" });
    expect(customFormat({ short: Number.NaN, long: 400 }, "cm").short).toBe(300);
  });

  test("an own size is as sharp as the canvas allows, never above it", () => {
    for (const [short, long] of [
      [100, 150],
      [300, 400],
      [500, 700],
      [1000, 1500],
      [1500, 1500],
    ]) {
      const f = customFormat({ short, long }, "cm");
      expect(posterPx(f.short, f.dpi) * posterPx(f.long, f.dpi)).toBeLessThan(MAX_CANVAS_PIXELS);
      expect(f.dpi).toBeLessThanOrEqual(200);
    }
  });

  test("the own size is chosen by its id, in the set's unit, 30 × 40 until typed", () => {
    expect(posterFormat(POSTER_FORMATS, { poster: CUSTOM_POSTER })).toMatchObject({ id: CUSTOM_POSTER, short: 300, long: 400, unit: "cm" });
    expect(posterFormat(INCH_FORMATS, { poster: CUSTOM_POSTER, custom: { short: 254, long: 508 } })).toMatchObject({ name: "10 × 20", unit: "in" });
  });
});

describe("sharpness before ordering (T-37)", () => {
  // The child's photo, 1200 px across, taking a fifth of the poster's width.
  const photo = { px: 1200, share: 0.2, photo: true };
  const standard = POSTER_FORMATS.filter((f) => f.shape === "standard");

  test("a photo a fifth of the width is sharp on 40 × 60 and soft on a much bigger share", () => {
    // 1200 px over 80 mm is 381 dpi.
    expect(blurriest([photo], posterFormat(POSTER_FORMATS, { poster: "40x60" }), "portrait")).toBeUndefined();
    const big = { ...photo, px: 500, share: 0.5 };
    // 500 px over 200 mm is 63 dpi.
    expect(blurriest([photo, big], posterFormat(POSTER_FORMATS, { poster: "40x60" }), "portrait")).toBe(big);
  });

  test("the largest sharp format of the same shape is suggested, none where all are soft", () => {
    const soft = { px: 400, share: 0.5, photo: true };
    // 400 px: 100 mm on 20 × 30 is 102 dpi, 150 mm on 30 × 40 is 68.
    expect(largestSharp([soft], POSTER_FORMATS, posterFormat(POSTER_FORMATS, { poster: "40x60" }), "portrait")?.id).toBe("20x30");
    expect(largestSharp([{ ...soft, px: 100 }], standard, standard[2], "portrait")).toBeUndefined();
    expect(largestSharp([photo], standard, standard[0], "portrait")?.id).toBe("50x70");
  });
});
