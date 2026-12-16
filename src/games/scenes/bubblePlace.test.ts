import { describe, expect, test } from "bun:test";
import { SCENES } from ".";
import { BUBBLE_SIDE, bubblePlace, type Size } from "./bubblePlace";
import { questsFor } from "./quests";
import type { SceneItem } from "./types";

// The bubble showing what to look for once lay over that very thing (user feedback, December 2026).

/** Phones on their side and upright, a tablet and computers. */
const SCREENS: Size[] = [
  { width: 640, height: 360 },
  { width: 844, height: 390 },
  { width: 390, height: 844 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
];

/** The bubble's distance from the top edge, as in scenes.css. */
const TOP = 12;
/** The bubble's padding on both sides together. */
const PADDING = 12;

/** The bubble's size in each mode, as scenes.css makes it (`.find-thumb`, `.find-emoji`). */
const BUBBLES = {
  find: ({ height }: Size) => ({ width: Math.min(0.24 * height, 180) + PADDING, height: Math.min(0.18 * height, 135) + PADDING, glows: true }),
  sound: ({ height }: Size) => ({ width: Math.min(0.12 * height, 90) + PADDING, height: Math.min(0.12 * height, 90) + PADDING, glows: true }),
};

const PICTURE = { width: 1600, height: 1000 };
const SCREEN = { width: 1600, height: 1000 };
const BUBBLE = { width: 200, height: 150, glows: true };
const itemAt = (x: number, y: number, w: number, h: number) => ({ id: "x", box: [x, y, w, h] }) as unknown as SceneItem;

describe("the question's bubble", () => {
  test("stands at the top in the middle where nothing asked for lies", () => {
    expect(bubblePlace([itemAt(700, 600, 200, 200)], PICTURE, SCREEN, BUBBLE, TOP)).toEqual({ left: 700, top: TOP, covers: 0 });
  });

  test("slides along the top edge away from an answer, and to the bottom where the whole top is taken", () => {
    const aside = bubblePlace([itemAt(780, 0, 300, 200)], PICTURE, SCREEN, BUBBLE, TOP);
    expect(aside.covers).toBe(0);
    expect(aside.top).toBe(TOP);
    expect(aside.left + BUBBLE.width).toBeLessThan(780);
    expect(bubblePlace([itemAt(0, 0, 1600, 300)], PICTURE, SCREEN, BUBBLE, TOP)).toEqual({ left: 700, top: 1000 - 150 - TOP, covers: 0 });
  });

  for (const mode of ["find", "sound"] as const) {
    test(`covers no answer in any picture on any screen (${mode}), and leaves the corners to the ✕ and the notes`, () => {
      const covered: string[] = [];
      for (const screen of SCREENS) {
        const bubble = BUBBLES[mode](screen);
        for (const scene of SCENES) {
          for (const quest of questsFor(mode, scene)) {
            const { left, covers } = bubblePlace(quest.answers, scene, screen, bubble, TOP);
            if (covers > 0 || left < BUBBLE_SIDE || left + bubble.width > screen.width - BUBBLE_SIDE) {
              covered.push(`${scene.id}/${quest.id} at ${screen.width}×${screen.height}`);
            }
          }
        }
      }
      expect(covered).toEqual([]);
    });
  }
});
