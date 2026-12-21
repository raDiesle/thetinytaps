import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NO_LINKED } from "./board";
import { BOARD_PROOF, defaultDraft, draftOfKind, PLAN_PROOF } from "./ChartEditor";
import { a4Paper, chosenPosterPaper } from "./paperShape";
import type { Plan } from "./plan";
import { planPaper } from "./PlanPrint";
import { PLAN_SCREEN, type PlanLook, PlanSheet } from "./PlanSheet";
import { POSTER_FORMATS } from "./poster";
import { boardPaper } from "./PrintPanel";

const read = (file: string) => readFileSync(`src/games/rewards/${file}`, "utf8");
const day = new Date(2026, 11, 17, 12);

/** The default Zeitplan or Belohnungstafel of a day, as „＋ Neu“ makes it. */
const planOf = (kind: "plan" | "board"): Plan => {
  const draft = draftOfKind(kind, defaultDraft("de"), "de");
  if (draft.type !== "plan") throw new Error("a day is a plan");
  return draft.plan;
};

/** A day's rows as the sheet draws them: the cards in each line, and the columns of each grid. */
const rowsOf = (plan: Plan, look: PlanLook, aspect: number, edit: boolean) => {
  const html = renderToStaticMarkup(
    createElement(PlanSheet, { plan, ticks: undefined, linked: NO_LINKED, today: day, day, look, aspect, ratio: aspect * 0.87, edit }),
  );
  return html
    .split('<div class="pl-row')
    .slice(1)
    .map((row) => {
      const columns = row.match(/grid-template-columns:repeat\((\d+)/)?.[1];
      return columns ? `grid ${columns}` : `line ${row.match(/--n:(\d+)/)?.[1]}`;
    });
};

// User request, 17 December 2026: what is made must look as it is printed.
describe("a chart being made has the paper it is printed on", () => {
  test("the paper follows the print's choices", () => {
    const plan = planOf("plan");
    const print = { orientation: "auto", color: true } as const;
    const lying = planPaper(plan, day, print, "cm");
    expect(lying.width / lying.height).toBeCloseTo(4 / 3, 1);
    const standing = planPaper(plan, day, { ...print, poster: { turn: "portrait" } }, "cm");
    expect(standing.width / standing.height).toBeCloseTo(3 / 4, 1);
    const a4 = planPaper(plan, day, { ...print, medium: "a4", orientation: "landscape" }, "cm");
    expect(a4.width / a4.height).toBeGreaterThan(1.3);
    expect(a4Paper("plan", "landscape", true).height).toBeLessThan(a4Paper("plan", "landscape").height);
  });

  test("a poster shared with another chart is half as high, only where the other chart is still there", () => {
    const big = POSTER_FORMATS.find((f) => f.companion);
    if (!big) throw new Error("a size for two charts");
    const options = { poster: big.id, companion: "b" };
    const shared = chosenPosterPaper(POSTER_FORMATS, options, [{ id: "b" }]);
    expect(shared.width).toBeGreaterThan(shared.height);
    expect(chosenPosterPaper(POSTER_FORMATS, options, []).height).not.toBe(shared.height);
  });

  for (const kind of ["plan", "board"] as const)
    for (const signs of ["none", undefined] as const)
      test(`${kind}: the edit view has the print's rows (signs: ${signs ?? "the default"})`, () => {
        // „Ohne Belohnung“ too: its field is printed like any reward's.
        for (const reward of [planOf(kind).reward, null])
          for (const aspect of [0.6, 0.85, 1.3, 1.6, 2.4]) {
            const plan = { ...planOf(kind), signs, reward };
            expect(rowsOf(plan, PLAN_SCREEN, aspect, true), `${aspect}`).toEqual(rowsOf(plan, PLAN_PROOF, aspect, false));
          }
      });

  test("no place that makes or prints a chart sets it out by a shape of its own", () => {
    expect(BOARD_PROOF.print).toBe(true);
    expect(boardPaper).toBeFunction();
    const editor = read("ChartEditor.tsx");
    expect(editor).not.toContain("ResizeObserver");
    expect(editor.match(/aspect=\{paper\.aspect\}/g)).toHaveLength(2);
    expect(read("Wizard.tsx").match(/aspect=\{paper\.aspect\}/g)).toHaveLength(2);
    for (const file of ["PlanPrint.tsx", "PrintPanel.tsx"]) expect(read(file)).toContain("a4Paper(");
    expect(read("PosterPrint.tsx")).toContain("posterPaper(format, options, !!companion)");
    // The sheet's box has the paper's shape, and on a phone held upright a least size to push sideways.
    expect(read("rewards.css")).toMatch(/\.rw-sheet-dock > \.rw-main > \.rw-screen \{[^}]*aspect-ratio: var\(--rw-ratio\)/);
    expect(read("rewards.css")).toMatch(/\.rw-sheet-dock > \.rw-main \{[^}]*overflow-x: auto/);
  });

  test("a month's calendar has the weeks of the print, also where the waiting ends on a Sunday", () => {
    const draft = draftOfKind("countdown", defaultDraft("de"), "de");
    if (draft.type !== "plan") throw new Error("a Countdown is a plan");
    // 17 January 2027 is a Sunday, 16 January the day before.
    for (const bigDay of ["2027-01-16", "2027-01-17"]) {
      const plan: Plan = { ...draft.plan, wait: "month", since: "2026-12-17", bigDay };
      const [edit, print] = [true, false].map((made) => {
        const html = renderToStaticMarkup(
          createElement(PlanSheet, {
            plan,
            ticks: undefined,
            linked: NO_LINKED,
            today: day,
            day,
            look: made ? PLAN_SCREEN : PLAN_PROOF,
            aspect: 1.4,
            ratio: 1.3,
            edit: made,
          }),
        );
        expect(html.includes('data-edit="add-night"')).toBe(made);
        return html.match(/class="pl-cd-day/g)?.length;
      });
      expect(edit, bigDay).toBe(print as number);
    }
  });
});
