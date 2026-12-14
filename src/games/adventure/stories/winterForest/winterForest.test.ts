import { expect, test } from "bun:test";
import * as THREE from "three";
import { Guide, restPose } from "../../three/guide";
import { WINTER_FOREST } from ".";
import { BALL_END, BALL_START, BIRD_COLORS, HOUSE_COLORS, HOUSES_BOTTOM, PATH_HALF, SLED_TOP } from "./layout";
import { boughZ, CURVES_TO, CYCLES, clipLength, goes, PUSH_END, S, SIT_Z, STAND_Z, THROW_Z } from "./script";

test("every movement of Snowy Forest ends after whole goes, so each go has its target", () => {
  CYCLES.forEach((cycle, step) => {
    if (!cycle) return;
    const n = (clipLength(step) - cycle.from) / cycle.seconds;
    expect(Math.abs(n - Math.round(n)), `step ${step}: ${n} goes`).toBeLessThan(0.01);
    expect(Math.round(n), `step ${step}`).toBeGreaterThanOrEqual(2);
  });
});

test("Snowy Forest has a cycle and lines for every step, each with its own turn", () => {
  const steps = WINTER_FOREST.sequence.steps.length;
  expect(CYCLES.length).toBe(steps);
  expect(WINTER_FOREST.lines.length).toBe(steps);
  expect(WINTER_FOREST.lead.length).toBe(steps);
  expect(WINTER_FOREST.demo.length).toBe(steps);
  expect(WINTER_FOREST.praise.length).toBe(steps);
  for (const line of WINTER_FOREST.lines) expect(line.turn, line.instruction).toBeTruthy();
});

test("a snowball for every bird house, each house with a colour and a bird of its own", () => {
  expect(goes(S.throw)).toBeLessThanOrEqual(HOUSE_COLORS.length);
  expect(goes(S.throw)).toBeLessThanOrEqual(BIRD_COLORS.length);
});

test("the way runs on from the boughs past the bird houses through the slalom to the snowman", () => {
  for (let n = 1; n < goes(S.duck); n++) expect(boughZ(n)).toBeLessThan(boughZ(n - 1) - 3);
  expect(THROW_Z).toBeLessThan(boughZ(goes(S.duck) - 1) - 3);
  expect(SIT_Z).toBeLessThan(THROW_Z);
  expect(CURVES_TO).toBeLessThan(SIT_Z);
  expect(STAND_Z).toBeLessThanOrEqual(CURVES_TO);
  expect(PUSH_END).toBeLessThan(STAND_Z);
});

test("Zippy glides under the bird houses with Tapsi's ears well clear of them", () => {
  const guide = new Guide();
  guide.apply(restPose(), 0);
  guide.root.updateMatrixWorld(true);
  const top = new THREE.Box3().setFromObject(guide.root).max.y;
  expect(top).toBeGreaterThan(1.4);
  expect(HOUSES_BOTTOM, `ears at ${(SLED_TOP + top).toFixed(2)} m`).toBeGreaterThan(SLED_TOP + top + 0.3);
});

test("the snowball fits on the path and grows as it rolls", () => {
  expect(BALL_END).toBeGreaterThan(BALL_START);
  expect(BALL_END).toBeLessThan(PATH_HALF);
});
