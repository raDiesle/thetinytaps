import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { tenth } from "./mouth";

const source = readFileSync(join(import.meta.dir, "mouth.tsx"), "utf8");
/** The body of `Mouth`, the mirror drawn in every frame of a glide. */
const mouthBody = source.slice(source.indexOf("export function Mouth("), source.indexOf("\nexport function", source.indexOf("export function Mouth(") + 1));

describe("the mirror's glide from one step to the next", () => {
  test("a number is written to a tenth exactly as rounding and dividing writes it", () => {
    const values = [0, -0, 0.04, -0.04, 0.05, -0.05, 1.25, -1.25, 12.95, -12.95, 99.99, 100, -100, 1234.56, -0.96, 7, 0.1, -0.1];
    for (let i = 0; i < 2000; i++) values.push(Math.sin(i * 12.9898) * 1500);
    for (const v of values) expect(tenth(v)).toBe(String(Math.round(v * 10) / 10));
  });

  // Framed anew for each in-between picture, the half turned, half open mouth asked for a camera of its own, and the
  // picture zoomed in and out again while the head turned (user feedback, December 2026).
  test("the camera moves from where it was to where the next step settles, never framing each in-between picture", () => {
    expect(mouthBody).toContain("cameraFocus(glide.to");
    expect(mouthBody).toContain("blendBox(from.focus, settledFocus, glide.k)");
    expect(mouthBody).not.toMatch(/cameraFocus\(view\b/);
  });

  test("the corners' reach is blended from where they were, never worked out from each in-between picture", () => {
    expect(mouthBody).toContain("glideStretch(plainLips, view.zoom, from.reach, settled.reach, glide.k)");
  });
});
