import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import { APP_LANGUAGES } from "@/lib/language";
import { DAY_SIGN_QUEUE } from "./bilder/prompts";
import {
  ALL_PARTS,
  CLOCK_MOST,
  clockOf,
  clockRange,
  DAY_SIGN_SETS,
  DEFAULT_CLOCK,
  DEFAULT_SIGN_SET,
  NEW_SIGN_SET,
  type PaintedSet,
  setMade,
  signFile,
  signSetOf,
  type WithSigns,
  withClock,
  withPartSign,
  withSignSet,
  withSignsShown,
} from "./daySigns";

describe("the signs of the times of day on a chart", () => {
  // User request, 17 December 2026: a new chart shows the windows; one saved before, without a set, keeps its sun and moon.
  test("a new chart shows the windows, an older one the sun and moon, unless another set was picked or 🗑️ hid them", () => {
    expect(NEW_SIGN_SET).toBe("sky");
    expect(DEFAULT_SIGN_SET).toBe("sun");
    expect(signSetOf(undefined)).toBe("sun");
    // The fox child's pictures of before 7 December 2026 were cards of the plan too: such a chart shows the default.
    expect(signSetOf("pictures")).toBe("sun");
    expect(signSetOf("sky")).toBe("sky");
    expect(signSetOf("none")).toBeUndefined();
  });

  test("🗑️ hides them, „＋ Zeichen“ brings back a new chart's windows", () => {
    const sun: WithSigns = { signs: "sun" };
    const hidden = withSignsShown(sun, false);
    expect(hidden.signs).toBe("none");
    expect(withSignsShown(hidden, true).signs).toBe(NEW_SIGN_SET);
    expect(withSignsShown(sun, true).signs).toBe("sun");
  });

  test("a set is for every part, a picture for one part alone, and picking either shows them again", () => {
    const hiddenSigns: WithSigns = { signs: "none" };
    const own = withPartSign(hiddenSigns, "morning", { emoji: "🏫", catalog: "kita" });
    expect(own.signs).toBe(NEW_SIGN_SET);
    expect(own.partSigns).toEqual({ morning: { emoji: "🏫", catalog: "kita" } });
    const set = withSignSet(own, "sky");
    expect(set.signs).toBe("sky");
    expect(set.partSigns).toBeUndefined();
    expect(withPartSign(own, "morning", undefined).partSigns).toBeUndefined();
  });
});

describe("a sign on the sheet's painted ground", () => {
  // User feedback, 17 December 2026: cut-out signs ran into the meadow's flowers behind them.
  test("every painted sign stands on an opaque plate with an edge in its time of day's colour", () => {
    const css = readFileSync("src/games/rewards/planner.css", "utf8");
    const plate = ".pl-part-sign-in:not(:has(> .rw-clock-sign))";
    const rule = (selector: string) => css.slice(css.indexOf(`\n${selector} {`)).split("}")[0];
    expect(rule(plate)).toMatch(/\n {2}background: color-mix\(in srgb, var\(--pl-sign-tint\) \d+%, #fff\);/);
    expect(rule(plate)).toMatch(/\n {2}border: .*solid var\(--pl-sign-edge\);/);
    const edges = [plate, `.rw-tint-morning ${plate}`, `.rw-tint-evening ${plate}`].map((selector) => rule(selector).match(/--pl-sign-edge: (#\w+)/)?.[1]);
    expect(new Set(edges).size).toBe(3);
    expect(edges).not.toContain(undefined);
  });
});

describe("the clock as a sign (user request, 7 December 2026)", () => {
  test("a part's hours keep to half hours, run forwards and span at most half a day", () => {
    expect(clockRange(7.2, 9.4)).toEqual({ from: 7, to: 9.5 });
    expect(clockRange(9, 7)).toEqual({ from: 9, to: 9.5 });
    expect(clockRange(6, 22)).toEqual({ from: 6, to: 6 + CLOCK_MOST });
    expect(clockRange(23.5, 30)).toEqual({ from: 23.5, to: 24 });
    expect(clockRange(-3, 1)).toEqual({ from: 0, to: 1 });
  });

  test("every part has its hours by default, and changed ones stay through another set", () => {
    const chart: WithSigns = { signs: "clock" };
    for (const part of ALL_PARTS) expect(clockOf(chart, part)).toEqual(DEFAULT_CLOCK[part]);
    const later = withClock(chart, "morning", { from: 8, to: 10 });
    expect(clockOf(later, "morning")).toEqual({ from: 8, to: 10 });
    expect(clockOf(later, "evening")).toEqual(DEFAULT_CLOCK.evening);
    const back = withSignSet(withSignSet(later, "sun"), "clock");
    expect(clockOf(back, "morning")).toEqual({ from: 8, to: 10 });
  });
});

describe("the sets a part's sign is picked from", () => {
  const painted = DAY_SIGN_SETS.map((set) => set.id).filter((id): id is PaintedSet => id !== "clock");

  test("no set is made of the catalogue's pictures, which are cards of the plan too (T-62)", () => {
    expect(DAY_SIGN_SETS.map((set) => set.id)).not.toContain("pictures");
    expect(readFileSync("src/games/rewards/daySigns.tsx", "utf8")).not.toMatch(/catalog: "(aufstehen|mittagessen|schlafen)"/);
  });

  test("every set is named in every app language", () => {
    for (const set of DAY_SIGN_SETS) for (const language of APP_LANGUAGES) expect(set.label[language], `${set.id} ${language}`).toBeTruthy();
  });

  test("a painted set is made or waits in the picture queue, its three signs drawn in one request", () => {
    for (const set of painted) {
      if (setMade(set)) continue;
      const job = DAY_SIGN_QUEUE.find((p) => p.id === signFile(set, "morning"));
      expect(job, set).toBeDefined();
      expect(job?.panels?.map((panel) => panel.file.match(/zeit-[\w-]+(?=\.webp)/)?.[0])).toEqual(ALL_PARTS.map((part) => signFile(set, part)));
    }
  });

  test("the sign's window offers sets only, never the catalogue's cards (user request, 7 December 2026)", () => {
    const source = readFileSync("src/games/rewards/ChartEditor.tsx", "utf8");
    const dialog = source.slice(source.indexOf("function SignDialog("), source.indexOf("function ClockHours("));
    expect(dialog.length).toBeGreaterThan(100);
    expect(dialog).not.toMatch(/OFFERED|ACTIVITIES|TASKS|RITUALS/);
    expect(dialog).toContain("signSetsOffered()");
  });
});
