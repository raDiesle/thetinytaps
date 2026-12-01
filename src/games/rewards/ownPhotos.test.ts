import { describe, expect, test } from "bun:test";
import type { Board } from "./board";
import { boardPhotos, boardWithPhotos, planPhotos, planWithPhotos } from "./ownPhotos";
import { DEFAULT_PHOTO_STYLE, photoStyleOf } from "./photoEdit";
import type { Plan } from "./plan";

/** A plan of two days, the same photo on both, one sign with a photo. */
const plan = {
  id: "p",
  view: "week",
  days: [
    [
      { id: "a", catalog: "zaehne", photo: "foto-e1" },
      { id: "b", catalog: "bett" },
    ],
    [{ id: "c", catalog: "zaehne", photo: "foto-e1" }],
    [],
    [],
    [],
    [],
    [],
  ],
  partSigns: { morning: { photo: "foto-e2", catalog: "aufstehen" } },
} as unknown as Plan;

describe("own photos on a chart", () => {
  test("each photo is named once, with its card", () => {
    expect(planPhotos(plan)).toEqual([
      { key: "foto-e1", card: "zaehne" },
      { key: "foto-e2", card: "aufstehen" },
    ]);
  });

  test("a photo drawn anew takes the old one's place on every day and sign, the rest kept", () => {
    const swapped = planWithPhotos(plan, new Map([["foto-e1", "foto-e9"]]));
    expect(swapped.days[0][0].photo).toBe("foto-e9");
    expect(swapped.days[1][0].photo).toBe("foto-e9");
    expect(swapped.days[0][1].photo).toBeUndefined();
    expect(swapped.partSigns?.morning?.photo).toBe("foto-e2");
    expect(planWithPhotos(plan, new Map([["foto-e2", "foto-e8"]])).partSigns?.morning?.photo).toBe("foto-e8");
  });

  test("a board's tasks and signs alike", () => {
    const board = {
      tasks: [
        { id: "t1", catalog: "zaehne", photo: "foto-e3" },
        { id: "t2", catalog: "bett" },
      ],
      partSigns: { evening: { photo: "foto-e3" } },
    } as unknown as Board;
    expect(boardPhotos(board)).toEqual([{ key: "foto-e3", card: "zaehne" }]);
    const swapped = boardWithPhotos(board, new Map([["foto-e3", "foto-e4"]]));
    expect(swapped.tasks.map((task) => task.photo)).toEqual(["foto-e4", undefined]);
    expect(swapped.partSigns?.evening?.photo).toBe("foto-e4");
  });
});

describe("the chart's photo frame", () => {
  test("missing or broken, it is the white print", () => {
    expect(photoStyleOf(undefined)).toEqual(DEFAULT_PHOTO_STYLE);
    expect(photoStyleOf({ frame: "gold" as never, color: "nope" as never })).toEqual(DEFAULT_PHOTO_STYLE);
    expect(photoStyleOf({ frame: "dots", color: "sky" })).toEqual({ frame: "dots", color: "sky" });
  });
});
