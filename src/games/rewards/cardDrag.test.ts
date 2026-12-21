import { describe, expect, test } from "bun:test";
import { markAt, spotAt, type Target } from "./cardDrag";
import { PLAN_TEMPLATES } from "./catalog";
import {
  dayPartsOf,
  inPart,
  MAX_STEPS,
  type Plan,
  planFromTemplate,
  weekRows,
  withCardMoved,
  withCounter,
  withDayParts,
  withEveryDay,
  withRowPlaced,
} from "./plan";

// Moving a plan's cards by dragging them on the sheet (user request, 17 December 2026).

const template = (id: string): Plan => {
  const found = PLAN_TEMPLATES.find((own) => own.id === id);
  if (!found) throw new Error(id);
  return planFromTemplate(found, "de");
};
const ids = (plan: Plan, day = 0) => plan.days[day].map((step) => step.id);

describe("a card dragged within a day", () => {
  const day = withDayParts(template("mein-tag"), ["morning", "evening"]);
  const morning = day.days[0].filter((step) => step.part === "morning");
  const evening = day.days[0].filter((step) => step.part === "evening");

  test("goes before or after the card it is let go on, and the others keep their order", () => {
    const [first, second] = morning;
    const moved = withCardMoved(day, { day: 0, id: first.id }, { day: 0, at: { id: second.id, side: "after" } });
    expect(ids(moved)).toEqual([second.id, first.id, ...ids(day).slice(2)]);
    expect(ids(withCardMoved(moved, { day: 0, id: first.id }, { day: 0, at: { id: second.id, side: "before" } }))).toEqual(ids(day));
  });

  test("takes the part of the day it is let go in", () => {
    const moved = withCardMoved(day, { day: 0, id: morning[0].id }, { day: 0, at: { id: evening[0].id, side: "before" } });
    expect(moved.days[0].find((step) => step.id === morning[0].id)?.part).toBe("evening");
    expect(moved.days[0].length).toBe(day.days[0].length);
  });

  test("goes into an empty part, also one taken away before, which the day then has again", () => {
    const moved = withCardMoved(day, { day: 0, id: morning[0].id }, { day: 0, part: "noon" });
    expect(dayPartsOf(moved)).toEqual(["morning", "noon", "evening"]);
    expect(moved.days[0].filter((step) => step.part === "noon").map((step) => step.id)).toEqual([morning[0].id]);
    expect(moved.days[0].filter((step) => step.part === "evening").map((step) => step.id)).toEqual(evening.map((step) => step.id));
  });

  test("let go where it stood leaves the very same plan", () => {
    const [first, second] = morning;
    expect(withCardMoved(day, { day: 0, id: first.id }, { day: 0, at: { id: second.id, side: "before" } })).toBe(day);
    expect(withCardMoved(day, { day: 0, id: first.id }, { day: 0, at: { id: first.id, side: "after" } })).toBe(day);
    expect(withCardMoved(day, { day: 0, id: "nope" }, { day: 0, at: { id: first.id, side: "after" } })).toBe(day);
  });
});

describe("a card dragged in a week", () => {
  const base = withCounter(template("wochenplan"), 0);
  const alike: Plan = { ...withEveryDay(base, () => base.days[0]), same: true };

  test("a week whose days are alike is parted, and only the days touched change", () => {
    const [card, target] = alike.days[0];
    const moved = withCardMoved(alike, { day: 1, id: card.id }, { day: 1, at: { id: target.id, side: "after" } });
    expect(moved.same).toBe(false);
    expect(ids(moved, 1).slice(0, 2)).toEqual([target.id, card.id]);
    expect(ids(moved, 0)).toEqual(ids(alike));
    expect(ids(moved, 6)).toEqual(ids(alike));
  });

  test("onto a day that has this card already it goes as a card of its own, so no day has an id twice", () => {
    const [card, target] = alike.days[0];
    const moved = withCardMoved(alike, { day: 0, id: card.id }, { day: 3, at: { id: target.id, side: "before" } });
    expect(ids(moved, 0)).not.toContain(card.id);
    expect(moved.days[3].length).toBe(alike.days[0].length + 1);
    expect(new Set(ids(moved, 3)).size).toBe(moved.days[3].length);
    expect(moved.days[3].length).toBeLessThanOrEqual(MAX_STEPS);
  });

  test("a counting week's row goes beside another on every day, taking its time of day", () => {
    const plan = withCounter(alike, 1);
    const rows = weekRows(plan);
    const last = rows[rows.length - 1];
    const placed = withRowPlaced(plan, rows[0].id, { id: last.id, side: "after" });
    expect(weekRows(placed).map((row) => row.id)).toEqual([...rows.slice(1).map((row) => row.id), rows[0].id]);
    expect(weekRows(placed).at(-1)?.part).toBe(last.part);
    expect(withRowPlaced(plan, rows[0].id, { id: rows[0].id, side: "after" })).toBe(plan);
    const flat = withEveryDay(plan, (steps) => steps.map((step) => inPart(step, undefined)));
    expect(withRowPlaced(flat, rows[0].id, { id: rows[1].id, side: "before" })).toBe(flat);
  });
});

describe("where a card let go goes", () => {
  // Two lines of two cards, 100 px each with 20 px between, and an empty part below.
  const at = (id: string, left: number, top: number): Target => ({ id, day: 0, box: { left, top, width: 100, height: 100 } });
  const cards = [at("a", 0, 0), at("b", 120, 0), at("c", 0, 120), at("d", 120, 120)];
  const targets: Target[] = [...cards, { day: 0, part: "evening", box: { left: 0, top: 240, width: 220, height: 60 } }];
  const spot = (id: string, x: number, y: number) => spotAt(targets, { day: 0, id }, "row", x, y)?.spot;

  test("a card dropped on the middle of another takes its place, forwards and backwards", () => {
    expect(spot("a", 170, 50)).toEqual({ day: 0, at: { id: "b", side: "after" } });
    expect(spot("d", 50, 50)).toEqual({ day: 0, at: { id: "a", side: "before" } });
  });

  test("beside the cards the line the pointer is in counts, and over its own place nothing", () => {
    expect(spot("a", 400, 170)).toEqual({ day: 0, at: { id: "d", side: "after" } });
    expect(spot("a", 40, 60)).toBeUndefined();
  });

  test("an empty part takes it, and the mark frames that place instead of a bar", () => {
    const found = spotAt(targets, { day: 0, id: "a" }, "row", 100, 270);
    expect(found?.spot).toEqual({ day: 0, part: "evening" });
    expect(found && markAt(targets, found, "row")).toEqual({ left: 0, top: 240, width: 220, height: 60, place: true });
  });

  test("the bar stands in the middle of the room between two cards", () => {
    expect(markAt(targets, { target: cards[0], spot: { day: 0, at: { id: "a", side: "after" } } }, "row")).toEqual({
      left: 107,
      top: 0,
      width: 6,
      height: 100,
      place: false,
    });
  });
});
