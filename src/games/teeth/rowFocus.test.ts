import { expect, test } from "bun:test";
import { buildMouth, type Jaw, lerpView, projectors } from "./jaw";
import { bothRowsWeight, rowFocus } from "./mouth";
import { STEPS } from "./steps";

// While a jaw is tipped open the camera looks at the rows: in the chewing steps every tooth of both rows lies whole in
// the picture (user pick, 1 December 2026: the upper teeth and lip were cut off while the lower chewing surfaces were
// brushed), in the inner steps the tipped row alone, as big as it can be.

/** Every point of every tooth of `jaw` as it is drawn in `step`'s view. */
const toothPoints = (step: (typeof STEPS)[number], jaw: Jaw) => {
  const model = buildMouth(step.view.open);
  const all = projectors(step.view);
  return model.teeth.filter((t) => t.id.jaw === jaw).flatMap((t) => t.faces.flatMap((f) => f.points.map(all[jaw].point)));
};

const focusOf = (step: (typeof STEPS)[number]) => {
  const focus = rowFocus(buildMouth(step.view.open), projectors(step.view), step.view);
  if (!focus) throw new Error(`${step.id} tips no jaw`);
  return focus;
};

test("a chewing step frames every tooth of both rows whole", () => {
  for (const step of STEPS.filter((s) => s.surface === "top")) {
    const { box, tipped } = focusOf(step);
    expect(tipped).toBe(1);
    for (const jaw of ["upper", "lower"] as const)
      for (const p of toothPoints(step, jaw)) {
        expect(p.x).toBeGreaterThanOrEqual(box.x);
        expect(p.x).toBeLessThanOrEqual(box.x + box.width);
        expect(p.y).toBeGreaterThanOrEqual(box.y);
        expect(p.y).toBeLessThanOrEqual(box.y + box.height);
      }
  }
});

test("an inner step frames its tipped row alone, closer than both rows", () => {
  for (const step of STEPS.filter((s) => s.surface === "inner")) {
    expect(bothRowsWeight(step.view)).toBe(0);
    const tippedJaw: Jaw = step.view.tilt.lower ? "lower" : "upper";
    const other = toothPoints(step, tippedJaw === "lower" ? "upper" : "lower");
    const { box } = focusOf(step);
    // Some tooth of the row not brushed lies outside: the camera is not pulled back to take it in.
    expect(other.some((p) => p.y < box.y || p.y > box.y + box.height)).toBe(true);
  }
});

test("tipping on from a chewing step's angle to an inner step's moves the camera without a jump", () => {
  const chewing = STEPS.find((s) => s.id === "lower-top")!.view;
  const inner = STEPS.find((s) => s.id === "inner-lower")!.view;
  let last = bothRowsWeight(chewing);
  for (let k = 0.05; k <= 1.0001; k += 0.05) {
    const now = bothRowsWeight(lerpView(chewing, inner, k));
    expect(Math.abs(now - last)).toBeLessThan(0.5);
    last = now;
  }
  expect(last).toBe(0);
});
