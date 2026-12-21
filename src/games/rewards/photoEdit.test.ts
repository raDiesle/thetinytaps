import { describe, expect, test } from "bun:test";
import { APP_LANGUAGES } from "@/lib/language";
import { ACTIVITIES, SLOTS, TASKS } from "./catalog";
import { PHOTO_KEY } from "./chartPhoto";
import {
  CENTRED,
  clampCrop,
  cropRect,
  EDITED_LONG_SIDE,
  editedSize,
  sharpened,
  FRAME_SHARE,
  MAX_ZOOM,
  movedCrop,
  newEditedKey,
  PHOTO_FRAMES,
  photoText,
  SHAPE_RATIO,
  TEXT_MAX,
  withLibraryPhoto,
  withoutLibraryPhoto,
  zoomedCrop,
} from "./photoEdit";
import { CHILD_HINT, OWN_CARD_HINT, PART_HINTS, PHOTO_HINTS, PHOTO_TIPS, photoHintFor } from "./photoHints";
import { RITUALS } from "./rituals";

describe("cutting a photo", () => {
  test("at zoom 1 the cut is the biggest of its shape that fits, in the middle", () => {
    expect(cropRect(4000, 3000, 1, CENTRED)).toEqual({ sx: 500, sy: 0, sw: 3000, sh: 3000 });
    expect(cropRect(3000, 4000, 1, CENTRED)).toEqual({ sx: 0, sy: 500, sw: 3000, sh: 3000 });
    const portrait = cropRect(4000, 3000, SHAPE_RATIO.portrait, CENTRED);
    expect(portrait.sh).toBe(3000);
    expect(portrait.sw).toBeCloseTo(2400);
  });

  test("the cut never leaves the photo, however far it is moved or zoomed", () => {
    for (const crop of [
      { x: -2, y: 5, zoom: 1 },
      { x: 0, y: 0, zoom: 3 },
      { x: 1, y: 1, zoom: 99 },
      { x: Number.NaN, y: 0.5, zoom: Number.NaN },
    ]) {
      const r = cropRect(1600, 900, 1, crop);
      expect(r.sx).toBeGreaterThanOrEqual(0);
      expect(r.sy).toBeGreaterThanOrEqual(0);
      expect(r.sx + r.sw).toBeLessThanOrEqual(1600 + 1e-9);
      expect(r.sy + r.sh).toBeLessThanOrEqual(900 + 1e-9);
    }
    expect(clampCrop(1600, 900, 1, { x: 0.5, y: 0.5, zoom: 10 }).zoom).toBe(MAX_ZOOM);
  });

  test("dragging the photo to the right shows more of its left side", () => {
    const zoomed = zoomedCrop(2000, 2000, 1, CENTRED, 2);
    const moved = movedCrop(2000, 2000, 1, zoomed, 100, 0, 500);
    expect(moved.x).toBeLessThan(zoomed.x);
    expect(moved.y).toBeCloseTo(zoomed.y);
    // 100 window pixels of 500 show 1000 photo pixels: the cut moves 200 photo pixels, a tenth of the photo.
    expect(zoomed.x - moved.x).toBeCloseTo(0.1);
  });

  test("a finished photo has its shape and its full size, however small its cut", () => {
    expect(editedSize("square")).toEqual({ width: EDITED_LONG_SIDE, height: EDITED_LONG_SIDE });
    const portrait = editedSize("portrait");
    expect(portrait.height).toBe(EDITED_LONG_SIDE);
    expect(portrait.width / portrait.height).toBeCloseTo(SHAPE_RATIO.portrait, 2);
  });

  test("a photo made bigger gets its edges back, its even parts stay as they were", () => {
    // A soft edge from dark to light across a strip of 40 × 8 pixels, as an enlargement leaves it.
    const [width, height] = [40, 8];
    const soft = (x: number) => 60 + 120 * Math.min(1, Math.max(0, (x - 16) / 8));
    const data = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i++) data.set([soft(i % width), soft(i % width), soft(i % width), 255], i * 4);
    sharpened(data, width, height, 8);
    const at = (x: number) => data[(3 * width + x) * 4];
    expect(at(18)).toBeLessThan(soft(18));
    expect(at(22)).toBeGreaterThan(soft(22));
    expect([at(2), at(37)]).toEqual([60, 180]);
    expect(data[3]).toBe(255);
  });

  test("a frame never reaches under the rounded corners of a sheet's photo (14 % of its width)", () => {
    const corner = 0.14;
    for (const frame of PHOTO_FRAMES) {
      const inset = FRAME_SHARE[frame];
      // The picture's corner lies inside the round corner's circle unless the circle cuts it.
      const fromCentre = Math.SQRT2 * (corner - inset);
      expect(inset === 0 || fromCentre <= corner).toBe(true);
    }
  });

  test("the words on a photo are one short line", () => {
    expect(photoText("  Unser   Tisch \n")).toBe("Unser Tisch");
    expect([...photoText("x".repeat(80))].length).toBe(TEXT_MAX);
    expect(photoText(undefined)).toBe("");
  });

  test("an edited photo's key looks like every photo key and tells nothing", () => {
    expect(newEditedKey()).toMatch(PHOTO_KEY);
    expect(newEditedKey()).not.toBe(newEditedKey());
  });
});

describe("Meine Fotos", () => {
  test("a new photo comes first, once", () => {
    const list = withLibraryPhoto([{ key: "a", added: 1 }], "b", 2);
    expect(list.map((p) => p.key)).toEqual(["b", "a"]);
    expect(withLibraryPhoto(list, "a", 3).map((p) => p.key)).toEqual(["a", "b"]);
    expect(withoutLibraryPhoto(list, "a").map((p) => p.key)).toEqual(["b"]);
  });
});

describe("what to take a photo of", () => {
  const every = [...Object.values(PHOTO_HINTS), ...Object.values(PART_HINTS), CHILD_HINT, OWN_CARD_HINT, PHOTO_TIPS];

  test("every card of the catalogue has its hint, and every part of the day", () => {
    for (const card of [...TASKS, ...ACTIVITIES, ...RITUALS]) expect(PHOTO_HINTS[card.id], card.id).toBeDefined();
    for (const slot of SLOTS) expect(PART_HINTS[slot.id]).toBeDefined();
    expect(Object.keys(PHOTO_HINTS).length).toBe(new Set([...TASKS, ...ACTIVITIES, ...RITUALS].map((c) => c.id)).size);
  });

  test("every hint is in every app language", () => {
    for (const hint of every) for (const language of APP_LANGUAGES) expect(hint[language], `${hint.en} – ${language}`).toBeTruthy();
  });

  test("Russian, Chinese, Hindi and Arabic hints have no Latin letters", () => {
    for (const hint of every) for (const id of ["ru", "zh", "hi", "ar"] as const) expect(hint[id], hint.en).not.toMatch(/[A-Za-z]/);
  });

  test("a card, a part, the child and an own card each get theirs", () => {
    expect(photoHintFor({ card: "essen" }).en).toContain("dining table");
    expect(photoHintFor({ part: "evening" })).toBe(PART_HINTS.evening);
    expect(photoHintFor({ child: true })).toBe(CHILD_HINT);
    expect(photoHintFor({ card: "mein-eigenes" })).toBe(OWN_CARD_HINT);
  });
});
