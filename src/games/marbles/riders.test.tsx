// The riders of the wooden run (K-05): each is its own animal, its clear ball is big enough to make it out yet still a
// marble's size, and every pose draws something different – a pose that drew like sitting would never be seen.
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BALL_R } from "./path";
import { RIDER_R, RIDERS, type RiderPose, RiderBall } from "./riders";
import { ROLLER } from "./track";

const POSES: RiderPose[] = ["sit", "cheer", "hide", "wave"];

describe("riders", () => {
  test("three different animals", () => {
    expect(new Set(RIDERS).size).toBe(RIDERS.length);
    expect(RIDERS.length).toBe(3);
  });

  test("the clear ball is bigger than a marble but no bigger than the run's big things", () => {
    expect(RIDER_R).toBeGreaterThan(BALL_R);
    const biggest = Math.max(...Object.values(ROLLER).map((k) => k.r));
    expect(RIDER_R).toBeLessThanOrEqual(biggest + 4);
  });

  test("each pose of each animal draws differently, with no words in the picture", () => {
    for (const rider of RIDERS) {
      const drawn = POSES.map((pose) => renderToStaticMarkup(<svg>{RiderBall({ rider, pose, color: "#e0463c", spin: 0 })}</svg>));
      expect(new Set(drawn).size).toBe(POSES.length);
      for (const svg of drawn) expect(svg.replace(/<[^>]*>/g, "").trim()).toBe("");
    }
  });
});
