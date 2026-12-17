import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { CATEGORIES } from "@/content/games";
import { dayKey } from "@/lib/days";
import { finishRoutineStep, routineReturn, takeFinishedStep, waitForStep } from "@/lib/routine";
import { addStar, cellKey, type LinkedDays, NO_LINKED, type StarLog } from "./board";
import { HAPPY_FACE, REWARDS_PICTURE_PROMPTS } from "./bilder/prompts";
import { ALL_PARTS, nearestPart, withoutPart, withPart } from "./daySigns";
import { ACTIVITIES, NIGHT_LOOKS, nightLookOf, PLAN_TEMPLATES, PLAN_VIEWS, STEP_BY_ID, TASKS } from "./catalog";
import {
  bigDayCome,
  bigDayStep,
  COUNTDOWN_NIGHTS,
  counterOf,
  counting,
  dayPartsOf,
  currentStep,
  distinctSteps,
  fromOlder,
  gameOf,
  MAX_HOURS,
  MAX_MONTH_NIGHTS,
  MAX_NIGHTS,
  monthLater,
  MAX_PART_STEPS,
  MAX_STEPS,
  momentOn,
  moonsLeft,
  nightsOf,
  nightsUntil,
  nowSteps,
  pairsOf,
  type Plan,
  parseRoutineStep,
  partsOf,
  planFromTemplate,
  restartDay,
  routineStep,
  sameCards,
  withDayParts,
  withoutDayPart,
  withInserted,
  splitDone,
  stepLimit,
  starsGot,
  stepDone,
  stepFromCatalog,
  stepsOn,
  templateLists,
  weekRows,
  withCellStars,
  withCounter,
  withRowMoved,
  withRowPart,
  withRowStars,
  withEveryDay,
  withSame,
  withStepStars,
  withBigDay,
  waitOf,
  startKey,
  WEEK_NIGHTS,
  withWaitStart,
  withBigHour,
  withNightsLeft,
  withSteps,
  withWait,
} from "./plan";
import { planFields, printsArrow, printsCards, ritualsOf } from "./PlanPrint";
import { RITUALS, ritualOf } from "./rituals";
import { PICTURE_QUEUE } from "@/content/pictureQueue";
import { existsSync } from "node:fs";
import { dayLayout, PART_SIGN_SHARE } from "./dayLayout";
import { planLayout, ringLayout, tickRows } from "./PlanSheet";
import { MAX_TICK_FIELDS, TICK_FIELDS } from "./settings";
import { DEFAULT_PLANNER_SETTINGS, plannerDefaults } from "./planSettings";

/** A ready-made plan by its id. */
const template = (id: string) => {
  const tpl = PLAN_TEMPLATES.find((t) => t.id === id);
  if (!tpl) throw new Error(`no template ${id}`);
  return planFromTemplate(tpl);
};

const promptIds = new Set(REWARDS_PICTURE_PROMPTS.groups.flatMap((g) => g.prompts).map((p) => p.id));
/** A Wednesday. */
const WED = new Date("2026-10-28T12:00");
const SAT = new Date("2026-10-31T12:00");

describe("plan catalogue", () => {
  test("activities and rituals have their own ids, apart from the tasks'", () => {
    const ids = [...ACTIVITIES, ...RITUALS, ...TASKS].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("templates name only what the catalogue has, with one list or seven, and few steps a day", () => {
    for (const tpl of PLAN_TEMPLATES) {
      const lists = templateLists(tpl);
      expect([1, 7], tpl.id).toContain(lists.length);
      for (const list of lists) {
        expect(list.length, tpl.id).toBeGreaterThan(0);
        if (!tpl.parts) expect(list.length, tpl.id).toBeLessThanOrEqual(MAX_STEPS);
        // A plan of parts may have a card in two of them (Zähne putzen morning and evening) or twice in one (hands before and after lunch), never next to itself.
        if (!tpl.parts) expect(new Set(list).size, `${tpl.id}: a step twice in a day`).toBe(list.length);
        for (const id of list) expect(STEP_BY_ID.has(id), `${tpl.id}: ${id}`).toBe(true);
      }
      for (const { slot, steps } of tpl.parts ?? []) {
        expect(steps.length, `${tpl.id}: ${slot}`).toBeLessThanOrEqual(MAX_PART_STEPS);
        expect(
          steps.some((id, i) => id === steps[i - 1]),
          `${tpl.id}: a step next to itself in ${slot}`,
        ).toBe(false);
      }
      for (const id of Object.keys(tpl.slots ?? {})) expect(STEP_BY_ID.get(id)?.linked, `${tpl.id}: ${id} has a time but no game`).toBeDefined();
    }
  });

  // Every view is one tap from the first visit, each with a ready-made plan; an Erst–Dann fills a page with pairs.
  test("every view has a ready-made plan, and the Erst–Dann is whole pairs, at most four", () => {
    for (const view of PLAN_VIEWS)
      expect(
        PLAN_TEMPLATES.some((tpl) => tpl.view === view.id),
        view.id,
      ).toBe(true);
    for (const tpl of PLAN_TEMPLATES.filter((t) => t.view === "first-then"))
      for (const list of templateLists(tpl)) {
        expect(list.length % 2, tpl.id).toBe(0);
        expect(list.length / 2, tpl.id).toBeLessThanOrEqual(4);
      }
  });

  // Morning and evening belong together: nobody wants one without the other, and they print on one page.
  test("„Mein Tag“ is the morning, midday and the evening on one plan, each card with a tick of its own", () => {
    const plan = template("mein-tag");
    const steps = stepsOn(plan, WED);
    expect(partsOf(steps).map((p) => p.part)).toEqual(["morning", "noon", "evening"]);
    expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
    expect(steps.length).toBeLessThanOrEqual(stepLimit(steps));
    expect(steps.filter((s) => s.catalog === "haende").map((s) => s.id)).toEqual(["haende@morning", "haende@noon", "haende@noon@3"]);
    // The teeth card is there twice, each for its own time of day.
    expect(steps.filter((s) => s.linked === "teeth").map((s) => s.slot)).toEqual(["morning", "evening"]);
  });

  // The old two-card „Jetzt – Dann“ view is now a Jetzt – Dann with the „Jetzt“ field, whose cards always come; any other may have cards to swap.
  test("an older plan's view reads as today's, and the „Jetzt“ field always needs its cards", () => {
    const old = { ...template("mein-tag"), view: "now-next" } as unknown as ReturnType<typeof template>;
    expect(fromOlder(old)).toMatchObject({ view: "day", nowField: true });
    expect(fromOlder(template("mein-tag"))).toEqual(expect.objectContaining({ view: "day" }));
    expect(printsCards(template("mein-tag"))).toBe("choice");
    expect(printsCards({ ...template("mein-tag"), nowField: true })).toBe("always");
    expect(printsCards(template("wochenplan"))).toBe("choice");
  });

  // Stickers or a pen mark what is done on paper (user request, 4 December 2026): one count of circles for the whole
  // sheet, only on a Jetzt – Dann without a Zähler (a Belohnungstafel has its own star fields) and without the „Jetzt“
  // field, and never the arrow beside them.
  test("circles for stickers or a pen come only on a plain Jetzt – Dann, one count for the sheet within its range", () => {
    const day = template("mein-tag");
    expect(planFields(day, { orientation: "auto", color: true })).toBe(0);
    expect(planFields(day, { orientation: "auto", color: true, tick: "sticker" })).toBe(TICK_FIELDS);
    expect(planFields(day, { orientation: "auto", color: true, tick: "pen", tickFields: 3 })).toBe(3);
    expect(planFields(day, { orientation: "auto", color: true, tick: "pen", tickFields: 0 })).toBe(1);
    expect(planFields(day, { orientation: "auto", color: true, tick: "pen", tickFields: 99 })).toBe(MAX_TICK_FIELDS);
    expect(planFields({ ...day, nowField: true }, { orientation: "auto", color: true, tick: "sticker" })).toBe(0);
    const counting = withEveryDay(day, (steps) => steps.map((s) => ({ ...s, stars: 1 })));
    expect(planFields(counting, { orientation: "auto", color: true, tick: "sticker" })).toBe(0);
    expect(planFields(template("wochenplan"), { orientation: "auto", color: true, tick: "sticker" })).toBe(0);
    expect(printsArrow(day)).toBe(true);
    // A week's worth of circles goes into two rows, so each stays big enough for a sticker.
    expect(tickRows(MAX_TICK_FIELDS)).toBe(2);
    expect(tickRows(3)).toBe(1);
  });

  test("every activity and ritual has a picture prompt, and a line-art twin to colour in", () => {
    for (const { id } of [...ACTIVITIES, ...RITUALS]) {
      expect(promptIds.has(`schritt-${id}`), id).toBe(true);
      expect(promptIds.has(`schritt-${id}-linie`), id).toBe(true);
    }
  });

  test("every task's and card's prompt asks for a happy face", () => {
    const prompts = REWARDS_PICTURE_PROMPTS.groups.flatMap((g) => g.prompts);
    const ids = [...TASKS.map((t) => `aufgabe-${t.id}`), ...ACTIVITIES.map((a) => `schritt-${a.id}`)];
    for (const id of ids) expect(prompts.find((p) => p.id === id)?.prompt, id).toContain(HAPPY_FACE);
  });
});

describe("plans", () => {
  test("a plan from a template is the same on every load, but for its own id", () => {
    for (const tpl of PLAN_TEMPLATES) {
      const a = planFromTemplate(tpl);
      const b = planFromTemplate(tpl);
      expect({ ...a, id: "" }).toEqual({ ...b, id: "" });
      for (const day of a.days) expect(new Set(day.map((s) => s.id)).size).toBe(day.length);
      // Cards are numbered only when a grown-up asks for it in „Stil“.
      expect(a.numbers).toBeFalsy();
    }
    // No plan before the wizard made one; an old first plan with ticks stays.
    expect(DEFAULT_PLANNER_SETTINGS.plans).toEqual([]);
    expect(plannerDefaults({})).toBe(DEFAULT_PLANNER_SETTINGS);
    const old = plannerDefaults({ "erster-plan": { "2026-10-28|zaehne": 1 } });
    expect(old.plans.map((p) => p.id)).toEqual(["erster-plan"]);
  });

  test("a week plan has each weekday's steps, a routine the same every day", () => {
    const week = template("wochenplan");
    expect(stepsOn(week, WED).some((s) => s.catalog === "kita")).toBe(true);
    expect(stepsOn(week, SAT).some((s) => s.catalog === "kita")).toBe(false);
    const day = template("mein-tag");
    expect(stepsOn(day, WED)).toEqual(stepsOn(day, SAT));
  });

  test("the step to do now is the first not done; a tick moves it on, starting over brings it back", () => {
    const plan = template("mein-tag");
    const steps = stepsOn(plan, WED);
    expect(currentStep(steps, undefined, NO_LINKED, WED)).toBe(0);
    let log = addStar({}, plan.id, cellKey(WED, steps[0].id), WED);
    log = addStar(log, plan.id, cellKey(new Date("2026-10-27T12:00"), steps[1].id), WED);
    expect(currentStep(steps, log[plan.id], NO_LINKED, WED)).toBe(1);
    const all = steps.reduce((l, s) => addStar(l, plan.id, cellKey(WED, s.id), WED), log);
    expect(currentStep(steps, all[plan.id], NO_LINKED, WED)).toBe(-1);
    const again = restartDay(all, plan.id, WED);
    expect(currentStep(steps, again[plan.id], NO_LINKED, WED)).toBe(0);
    expect(Object.keys(again[plan.id])).toEqual([cellKey(new Date("2026-10-27T12:00"), steps[1].id)]);
  });

  // H-42: the row gets shorter from the front until only the last card (the bed) is left; „Von vorn“ empties the box.
  test("done cards leave the row for the Fertig-Kiste, both in the day's order", () => {
    const evening = template("mein-tag");
    const steps = stepsOn(evening, WED);
    expect(splitDone(steps, undefined, NO_LINKED, WED)).toEqual({ open: steps, done: [] });
    const allButLast = steps.slice(0, -1).reduce<StarLog>((l, s) => addStar(l, evening.id, cellKey(WED, s.id), WED), {});
    expect(splitDone(steps, allButLast[evening.id], NO_LINKED, WED)).toEqual({ open: steps.slice(-1), done: steps.slice(0, -1) });
    expect(steps.at(-1)?.catalog).toBe("schlafen");
    const again = restartDay(allButLast, evening.id, WED);
    expect(splitDone(steps, again[evening.id], NO_LINKED, WED).done).toEqual([]);
  });

  test("brushing ticks the teeth card of its own time of day only", () => {
    const teeth = stepsOn(template("mein-tag"), WED).find((s) => s.linked === "teeth");
    if (!teeth) throw new Error("no teeth step");
    expect(teeth.slot).toBe("morning");
    const evening: LinkedDays = { ...NO_LINKED, teeth: { "2026-10-28": { count: 1, slots: ["evening"] } } };
    const both: LinkedDays = { ...NO_LINKED, teeth: { "2026-10-28": { count: 2, slots: ["morning", "evening"] } } };
    expect(stepDone(undefined, evening, WED, teeth)).toBe(false);
    expect(stepDone(undefined, both, WED, teeth)).toBe(true);
    expect(stepDone(undefined, both, WED, { ...teeth, slot: undefined })).toBe(true);
  });

  // No example ticks (user feedback, 5 December 2026): a new plan in use shows what is really done, so the child's first
  // tap is a real tick and no note on the screen has to explain pale ones.
  test("a new plan starts with nothing ticked and no examples", () => {
    for (const tpl of PLAN_TEMPLATES) expect(Object.keys(planFromTemplate(tpl)), tpl.id).not.toContain("examples");
    const screen = readFileSync(new URL("./PlanScreen.tsx", import.meta.url), "utf8");
    expect(screen).not.toContain("rw-example-note");
  });

  test("each weekday its own steps copies the list; every day the same keeps the day looked at", () => {
    const plan = template("mein-tag");
    const own = withSame(plan, false, 2);
    expect(own.days.length).toBe(7);
    const changed = withSteps(own, 5, []);
    expect(stepsOn(changed, SAT)).toEqual([]);
    expect(stepsOn(changed, WED).length).toBe(stepsOn(plan, WED).length);
    expect(withSame(changed, true, 5).days).toEqual([[]]);
    expect(distinctSteps(own).length).toBe(stepsOn(plan, WED).length);
  });

  // Each Erst–Dann pair stands on its own: its first open card is „now“, and starting over clears only finished pairs.
  test("an Erst–Dann has a „now“ in every pair; starting over takes only the steps asked", () => {
    const plan = template("erst-dann");
    const steps = stepsOn(plan, WED);
    expect(pairsOf(steps).map((p) => p.length)).toEqual([2, 2, 2, 2]);
    expect(nowSteps("first-then", steps, undefined, NO_LINKED, WED)).toEqual([0, 2, 4, 6]);
    const log = [0, 1, 2].reduce<StarLog>((l, i) => addStar(l, plan.id, cellKey(WED, steps[i].id), WED), {});
    expect(nowSteps("first-then", steps, log[plan.id], NO_LINKED, WED)).toEqual([3, 4, 6]);
    expect(nowSteps("day", steps, log[plan.id], NO_LINKED, WED)).toEqual([3]);
    const again = restartDay(log, plan.id, WED, [steps[0].id, steps[1].id]);
    expect(Object.keys(again[plan.id])).toEqual([cellKey(WED, steps[2].id)]);
  });

  test("nights until a day", () => {
    expect(nightsUntil(WED, new Date("2026-10-28T23:00"))).toBe(0);
    expect(nightsUntil(WED, SAT)).toBe(3);
    expect(nightsUntil(WED, new Date("2026-10-26T08:00"))).toBe(-2);
    // Across the change to winter time (25 October 2026).
    expect(nightsUntil(new Date("2026-10-24T12:00"), new Date("2026-10-26T12:00"))).toBe(2);
  });
});

describe("cards of a day", () => {
  test("two cards stand side by side, many in a tall box go into rows", () => {
    expect(planLayout(2, 1.6)).toEqual({ cols: 2, rows: 1 });
    // As many in a row as fit: five a row, not three and two, where that makes the square cards only a little bigger.
    expect(planLayout(5, 2.4).rows).toBe(1);
    expect(planLayout(6, 0.8).rows).toBeGreaterThan(1);
    for (let n = 1; n <= MAX_STEPS; n++) {
      const { cols, rows } = planLayout(n, 1.4);
      expect(cols * rows).toBeGreaterThanOrEqual(n);
    }
  });

  // A row taller than its share of the width (an upright poster) once squeezed its cards into strips, and the photo cards
  // measured on them came out 4 × 30 cm (7 December 2026): a card keeps its shape, and the sign keeps to its share.
  test("a part's cards keep their shape in a tall row, and its sign keeps to its share of the width", () => {
    const css = readFileSync(new URL("./planner.css", import.meta.url), "utf8");
    const sheet = readFileSync(new URL("./PlanSheet.tsx", import.meta.url), "utf8");
    const rule = (selector: string) => css.slice(css.indexOf(`${selector} {`)).split("}")[0];
    expect(rule(".pl-steps.pl-line > .pl-slot")).toContain("height: min(100%, 100cqw / var(--n, 1) / var(--ratio, 1))");
    expect(rule(".pl-steps.pl-line")).toContain("container-type: size");
    expect(rule(".pl-steps.pl-fit > .pl-slot")).toContain("height: min(100%, 100cqw / var(--n, 1) / var(--ratio, 1))");
    expect(rule(".pl-steps.pl-fit")).toContain("container-type: size");
    const most = `${PART_SIGN_SHARE * 100}cqw`;
    expect(rule(".pl-row-named > .pl-part > .pl-part-sign")).toContain(`height: min(90% / var(--rows, 1), ${most}, var(--pl-sign, ${most}))`);
    // Every line of cards tells the CSS how many share it – the most any line has, so all pictures are one size – and their shape.
    expect(sheet).toContain("? lineShape(row.length)");
    expect(sheet).toContain('({ "--n": Math.max(1, n, most), "--ratio": ratio })');
    // In the joined bands every card's place has the one size `dayLayout` found for all of them.
    expect(rule(".pl-band > .pl-steps.pl-band-cards > .pl-slot")).toContain("height: var(--pl-place)");
    expect(sheet.match(/"--pl-place": inSheet\(card\)/g)).toHaveLength(1);
  });

  // User requests, 17 December 2026: five cards in a part stood small, with room left around them – and the pictures of
  // one plan are always all the same size, so `dayLayout` knows one `card` for the whole day.
  test("a day's bands fill the sheet, and its pictures are as big as they can be, all of one size", () => {
    for (const sheet of [0.6, 0.72, 1, 1.46, 2.2, 3]) {
      for (const ratio of [0.68, 0.8, 1, 1.36]) {
        for (let a = 1; a <= MAX_PART_STEPS; a++) {
          for (const counts of [[a], [a, 2], [a, 2, 5], [a, a, a]]) {
            for (const photo of [undefined, 0.75, 1, 1.33]) {
              for (const reward of [false, true]) {
                const day = dayLayout({ counts, sheet, ratio, signs: true, photo, reward });
                const name = JSON.stringify({ counts, sheet, ratio, photo, reward });
                expect(
                  day.bands.reduce((sum, band) => sum + band.height, day.head),
                  name,
                ).toBeCloseTo(day.height);
                day.bands.forEach(({ cols, rows, height }, i) => {
                  expect(cols * rows, name).toBeGreaterThanOrEqual(counts[i]);
                  expect(cols * (rows - 1), name).toBeLessThan(counts[i]);
                  expect(rows * day.card, name).toBeLessThanOrEqual(height);
                  for (let row = 0; row < rows; row++) {
                    const n = Math.min(cols, counts[i] - row * cols);
                    const end = day.reward?.band === i && day.reward.row === row ? day.reward.width : 0;
                    expect(day.column + n * (day.card * ratio + day.pitch) + end, name).toBeLessThanOrEqual(day.width + 1e-6);
                  }
                });
                expect(!!day.reward, name).toBe(reward);
                // The photo and the morning's sign share the column over the morning's foot.
                expect(day.sign, name).toBeGreaterThan(0);
                if (day.photo) expect(day.photo.height + day.sign, name).toBeLessThan(day.head + day.bands[0].height);
              }
            }
          }
        }
      }
    }
  });

  test("the bands take the height their rows need: a long part on an upright sheet gets rows, as many cards the same", () => {
    const day = (counts: number[], sheet: number) => dayLayout({ counts, sheet, ratio: 1, signs: true }).bands.map(({ rows }) => rows);
    expect(day([5, 2, 5], 1.46)).toEqual([1, 1, 1]);
    expect(day([5, 2, 5], 0.7)[0]).toBeGreaterThan(1);
    expect(new Set(day([5, 5, 5], 0.7)).size).toBe(1);
  });

  // User decision, 17 December 2026: the reward's own column took a sixth of the width from every picture.
  test("the reward stands in the day's free place, as late as it can without making the pictures clearly smaller", () => {
    const of = (counts: number[], reward: boolean) => dayLayout({ counts, sheet: 1.46, ratio: 1, signs: true, reward });
    for (const counts of [
      [3, 2, 3],
      [5, 2, 5],
      [4, 3, 4],
    ]) {
      expect(of(counts, true).card).toBeGreaterThan(of(counts, false).card * 0.96);
      expect(of(counts, true).reward?.band).toBeGreaterThan(0);
    }
  });

  // The paper arrow's own strip was a sixth of every card's height, kept free under all of them though it points at one.
  test("the arrow keeps only a narrow strip under the cards", () => {
    const css = readFileSync(new URL("./planner.css", import.meta.url), "utf8");
    const margin = css.match(/\.pl-marked \.pl-slot > \.pl-card \{[^}]*margin: [\d.]+cqmin [\d.]+cqmin ([\d.]+)cqmin/)?.[1];
    expect(Number(margin)).toBeLessThanOrEqual(6);
  });

  // Cards always take the room best (user feedback, November 2026): no ＋ card keeps a place free, and a card added
  // may set them out anew, so they fill the sheet again.
  test("cards always stand in the best layout, never with a row left empty, and a card more may set them out anew", () => {
    for (const aspect of [0.5, 0.8, 1.4, 2, 3.5]) {
      for (let n = 1; n <= MAX_NIGHTS; n++) {
        const { cols, rows } = planLayout(n, aspect);
        expect(cols * (rows - 1)).toBeLessThan(n);
        expect(cols).toBeLessThanOrEqual(n);
      }
    }
    expect(planLayout(6, 1.34)).toEqual({ cols: 3, rows: 2 });
    expect(planLayout(7, 1.34)).toEqual({ cols: 4, rows: 2 });
  });

  // User request, 7 December 2026: „die Größe der Kreise soll je nach verfügbarem Platz groß sein“ – a card's circles
  // take the best grid of their room: one fills it, a column right of the picture, a row under it.
  test("a card's circles are laid out as big as their room allows", () => {
    expect(ringLayout(1, 0.36)).toEqual({ cols: 1, rows: 1 });
    expect(ringLayout(0, 2.3)).toEqual({ cols: 1, rows: 1 });
    expect(ringLayout(3, 0.36)).toEqual({ cols: 1, rows: 3 });
    expect(ringLayout(3, 2.3)).toEqual({ cols: 3, rows: 1 });
    expect(ringLayout(5, 2.3).rows).toBe(2);
  });
});

// The times of day are taken off and given back one by one right on the sheet (user request, 6 December 2026,
// replacing one choice of layouts in the band), and a new card goes where the grown-up's ＋ at a card's edge was.
describe("times of day and new cards", () => {
  const day = planFromTemplate(PLAN_TEMPLATES.find((tpl) => tpl.view === "day") ?? PLAN_TEMPLATES[0]);
  const whole = withDayParts(day, []);

  test("none takes every card's part away, a whole day is shared out in order, a part given back starts empty", () => {
    expect(dayPartsOf(whole)).toEqual([]);
    expect(whole.days[0].every((step) => step.part === undefined)).toBe(true);
    const two = withDayParts(whole, ["morning", "evening"]);
    expect(dayPartsOf(two)).toEqual(["morning", "evening"]);
    const n = two.days[0].length;
    expect(two.days[0].map((step) => step.part)).toEqual(two.days[0].map((_, i) => (i < n / 2 ? "morning" : "evening")));
    const three = withDayParts(two, withPart(dayPartsOf(two), "noon"));
    expect(dayPartsOf(three)).toEqual(ALL_PARTS);
    expect(three.days[0].map((step) => step.part)).toEqual(two.days[0].map((step) => step.part));
  });

  test("a part dropped by a change of parts gives its cards to the nearest part left; one removed takes them with it", () => {
    const three = withDayParts(whole, ALL_PARTS);
    const inPart = (plan: Plan, part: string) => plan.days[0].filter((step) => step.part === part).map((step) => step.id);
    const noon = inPart(three, "noon");
    expect(noon.length).toBeGreaterThan(0);
    const noNoon = withDayParts(three, withoutPart(ALL_PARTS, "noon"));
    expect(dayPartsOf(noNoon)).toEqual(["morning", "evening"]);
    expect(inPart(noNoon, "morning")).toEqual([...inPart(three, "morning"), ...noon]);
    const noMorning = withDayParts(three, withoutPart(ALL_PARTS, "morning"));
    expect(inPart(noMorning, "noon")).toEqual([...inPart(three, "morning"), ...noon]);
    // Taken off on the sheet, a part takes its cards with it (user decision, 6 December 2026), on every day.
    const removed = withoutDayPart(three, "noon");
    expect(dayPartsOf(removed)).toEqual(["morning", "evening"]);
    expect(removed.days[0].map((step) => step.id)).toEqual([...inPart(three, "morning"), ...inPart(three, "evening")]);
    expect(removed.days.every((day) => day.every((step) => !noon.includes(step.id)))).toBe(true);
    const nothing = withoutDayPart(withoutDayPart(removed, "morning"), "evening");
    expect(dayPartsOf(nothing)).toEqual([]);
    expect(nothing.days.every((day) => day.length === 0)).toBe(true);
    // One time of day alone is a line of its own (an evening routine), and the last one taken leaves the whole day.
    const evening = withDayParts(noNoon, ["evening"]);
    expect(evening.days[0].every((step) => step.part === "evening")).toBe(true);
    expect(dayPartsOf(withDayParts(evening, []))).toEqual([]);
    expect(nearestPart(["morning", "evening"], "noon")).toBe("morning");
    expect(nearestPart(["noon", "evening"], "morning")).toBe("noon");
    expect(nearestPart([], "noon")).toBeUndefined();
  });

  test("plans saved before December 2026 keep their number of parts", () => {
    expect(dayPartsOf({ ...whole, dayParts: 2 })).toEqual(["morning", "evening"]);
    expect(dayPartsOf({ ...whole, dayParts: 3 })).toEqual(ALL_PARTS);
  });

  test("a card goes beside the card whose ＋ was tapped, in that card's part", () => {
    const steps = withDayParts(whole, ["morning", "evening"]).days[0];
    const card = { id: "neu", emoji: "🧸" };
    const last = steps[steps.length - 1];
    const before = withInserted(steps, card, { id: last.id, side: "before" });
    expect(before[steps.length - 1]).toEqual({ ...card, part: "evening" });
    const after = withInserted(steps, card, { id: steps[0].id, side: "after" });
    expect(after[1]).toEqual({ ...card, part: "morning" });
    expect(withInserted(whole.days[0], card).at(-1)).toEqual(card);
  });
});

describe("a card that opens its game", () => {
  test("the teeth card opens Zähne putzen, a page of the home menu; „Nur abhaken“ and other cards only tick", () => {
    const teeth = stepFromCatalog("zaehne", "evening");
    const game = gameOf(teeth);
    expect(game).toBe("/zaehne/");
    expect(CATEGORIES.flatMap((c) => c.games).some((g) => g.href === game)).toBe(true);
    expect(gameOf({ ...teeth, noGame: true })).toBeUndefined();
    expect(gameOf(stepFromCatalog("toepfchen"))).toBeUndefined();
  });

  test("a tap on the card ticks it; only its ▶ opens the game (user request, 8 December 2026)", () => {
    const screen = readFileSync(new URL("./PlanScreen.tsx", import.meta.url), "utf8");
    const sheet = readFileSync(new URL("./PlanSheet.tsx", import.meta.url), "utf8");
    // The card's own tap handler navigates nowhere: the game is opened by `openGame`, which only the ▶ calls.
    const tap = screen.slice(screen.indexOf("const onPointerDown"), screen.indexOf("const openGame"));
    expect(tap).not.toContain("navigate(");
    expect(tap).toContain("[data-open-game]");
    expect(screen.match(/navigate\(game/g)?.length).toBe(1);
    // The ▶ stands only on the chart in use, never on paper or while the chart is made.
    expect(sheet).toContain('const opens = !look.print && !edit && state === "now" && !!gameOf(step);');
  });

  test("the game goes back only to a page of this app", () => {
    expect(routineReturn({ returnTo: "/tagesplan/" })).toBe("/tagesplan/");
    expect(routineReturn({ returnTo: "//example.com/" })).toBeUndefined();
    expect(routineReturn({ returnTo: "https://example.com/" })).toBeUndefined();
    expect(routineReturn(null)).toBeUndefined();
    expect(routineReturn(undefined)).toBeUndefined();
  });
});

describe("a card the game finished", () => {
  // The visit's storage, as in the browser.
  const store = new Map<string, string>();
  globalThis.sessionStorage ??= {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  } as Storage;

  test("a finished brushing hands back the card it was opened for, once", () => {
    const step = routineStep("erster-plan", cellKey(WED, "zaehne"));
    expect(parseRoutineStep(step)).toEqual({ planId: "erster-plan", key: "2026-10-28|zaehne" });
    waitForStep("/tagesplan/", step);
    finishRoutineStep();
    expect(takeFinishedStep("/belohnungstafel/")).toBeUndefined();
    expect(takeFinishedStep("/tagesplan/")).toBe(step);
    expect(takeFinishedStep("/tagesplan/")).toBeUndefined();
  });

  test("left before the end, nothing is ticked – and a later brushing from the menu ticks nothing either", () => {
    waitForStep("/tagesplan/", routineStep("erster-plan", cellKey(WED, "zaehne")));
    expect(takeFinishedStep("/tagesplan/")).toBeUndefined();
    finishRoutineStep();
    expect(takeFinishedStep("/tagesplan/")).toBeUndefined();
  });
});

describe("Zähler", () => {
  const plain = withCounter(template("mein-tag"), 0);

  test("a plan counts stars only with a Zähler above 0, and the Zähler is its card's most", () => {
    expect(counting(plain)).toBe(false);
    expect(counterOf(plain)).toBe(0);
    const counted = withCounter(plain, 2);
    expect(counting(counted)).toBe(true);
    expect(counterOf(counted)).toBe(2);
    expect(counted.days.flat().every((step) => step.stars === 2)).toBe(true);
  });

  test("one card's stars change on one weekday only, and the other days keep theirs", () => {
    const plan = withCounter(plain, 1);
    const id = stepsOn(plan, new Date(2026, 10, 2))[0].id;
    const monday = withStepStars(plan, 0, id, 2);
    expect(monday.same).toBeFalsy();
    expect(monday.days[0].find((step) => step.id === id)?.stars).toBe(2);
    expect(monday.days[1].find((step) => step.id === id)?.stars).toBe(1);
    const everyDay = withStepStars(plan, null, id, 3);
    expect(everyDay.days.every((day) => day.find((step) => step.id === id)?.stars === 3)).toBe(true);
  });

  test("a card never gets more stars than its Zähler from taps", () => {
    const plan = withCounter(plain, 2);
    const day = new Date(2026, 10, 2);
    const step = stepsOn(plan, day)[0];
    expect(starsGot({ [cellKey(day, step.id)]: 5 }, NO_LINKED, day, step)).toBe(2);
    expect(starsGot(undefined, NO_LINKED, day, step)).toBe(0);
  });
});

describe("a week's grid of stars", () => {
  const week = PLAN_TEMPLATES.find((tpl) => tpl.id === "wochenplan");
  if (!week) throw new Error("no Wochenplan");

  // User feedback, November 2026: the circles are changed right on the sheet – a day's own count in its cell, the
  // row's for every day beside it – and the rows stand morning, day, evening.
  test("a single day's circles change on that day only; its last one taken leaves the day's place empty", () => {
    const plan = withCounter(
      withEveryDay(planFromTemplate(week, "de"), () => planFromTemplate(week, "de").days[0]),
      1,
    );
    const id = weekRows(plan)[0].id;
    const more = withCellStars(plan, 2, id, 1);
    expect(more.days[2].find((s) => s.id === id)?.stars).toBe(2);
    expect(more.days[1].find((s) => s.id === id)?.stars).toBe(1);
    const gone = withCellStars(plan, 2, id, -1);
    expect(gone.days[2].some((s) => s.id === id)).toBe(false);
    expect(weekRows(gone).map((r) => r.id)).toEqual(weekRows(plan).map((r) => r.id));
    const back = withCellStars(gone, 2, id, 1);
    expect(back.days[2].map((s) => s.id)).toEqual(plan.days[2].map((s) => s.id));
    const row = withRowStars(plan, id, -1);
    expect(row.days.every((day) => day.find((s) => s.id === id)?.stars === 1)).toBe(true);
    expect(withRowStars(plan, id, 2).days.every((day) => day.find((s) => s.id === id)?.stars === 3)).toBe(true);
  });

  test("rows stand morning, day, evening, and move only within their time of day", () => {
    const plan = withCounter(
      withEveryDay(planFromTemplate(week, "de"), () => planFromTemplate(week, "de").days[0]),
      1,
    );
    const [first, second] = weekRows(plan);
    const evening = withRowPart(plan, first.id, "evening");
    expect(weekRows(evening).at(-1)?.id).toBe(first.id);
    const morning = withRowPart(evening, second.id, "morning");
    expect(weekRows(morning)[0].id).toBe(second.id);
    expect(withRowMoved(morning, second.id, 1)).toBe(morning);
    expect(withRowMoved(morning, first.id, -1)).toBe(morning);
    const flat = withEveryDay(plan, (steps) => steps.map(({ part: _, ...step }) => step));
    const rows = weekRows(flat).map((r) => r.id);
    expect(
      weekRows(withRowMoved(flat, rows[0], 1))
        .map((r) => r.id)
        .slice(0, 2),
    ).toEqual([rows[1], rows[0]]);
  });

  test("sameCards: the same cards in the same order every day, whatever their stars", () => {
    const plan = planFromTemplate(week, "de");
    expect(sameCards(plan)).toBe(false);
    const alike = withEveryDay(plan, () => plan.days[0]);
    expect(sameCards(alike)).toBe(true);
    expect(sameCards(withStepStars(alike, 2, plan.days[0][0].id, 3))).toBe(true);
  });

  test("withEveryDay changes every day alike, a row taken out of the whole week", () => {
    const plan = withSame(withCounter(planFromTemplate(week, "de"), 1), false, 0);
    const out = withEveryDay(plan, (steps) => steps.filter((step) => step.catalog !== "kita"));
    expect(out.days.flat().some((step) => step.catalog === "kita")).toBe(false);
    expect(out.days.length).toBe(7);
  });

  // H-41: a moon for every night until the big day, its picture big on the day itself – never a date, a clock or a
  // count below none, and never more moons than a sheet holds.
  test("a Countdown has a moon a night until its big day, none on the day, and prints no cards", () => {
    const tpl = PLAN_TEMPLATES.find((t) => t.view === "countdown");
    if (!tpl) throw new Error("no Countdown template");
    const plan = planFromTemplate(tpl, "de", WED);
    expect(plan.bigDay).toBe("2026-11-02");
    expect(moonsLeft(plan, WED)).toBe(COUNTDOWN_NIGHTS);
    expect(moonsLeft(plan, new Date("2026-11-01T07:00"))).toBe(1);
    expect(moonsLeft(plan, new Date("2026-11-02T23:00"))).toBe(0);
    expect(moonsLeft(plan, new Date("2026-11-09T12:00"))).toBe(0);
    expect(moonsLeft({ ...plan, bigDay: "2027-06-01" }, WED)).toBe(MAX_MONTH_NIGHTS);
    expect(bigDayStep(plan)?.catalog).toBe("geburtstag");
    expect(plan.days[0].every((step) => !step.stars)).toBe(true);
    expect(printsCards(plan)).toBe("never");
  });

  // H-05: a bed for every night of the waiting; each morning the child taps the night slept from moon to sun, the
  // oldest first when a morning was missed, and the big day comes with its last morning tapped.
  test("a Countdown's nights turn from moon to sun only by the child's tap, one each morning", () => {
    const tpl = PLAN_TEMPLATES.find((t) => t.view === "countdown");
    if (!tpl) throw new Error("no Countdown template");
    const plan = planFromTemplate(tpl, "de", WED);
    const at = (iso: string) => new Date(`${iso}T08:00`);
    const states = (day: Date, ticks?: Record<string, number>) => nightsOf(plan, day, ticks).map((n) => n.state);
    // Made today: five nights to come, nothing to tap yet.
    expect(states(WED)).toEqual(["later", "later", "later", "later", "later"]);
    // The next morning one bed waits; tapped, it is a sun – and the moons left are the nights still to come.
    const thu = at("2026-10-29");
    expect(states(thu)).toEqual(["now", "later", "later", "later", "later"]);
    const first = nightsOf(plan, thu, {})[0].key;
    const log = addStar({}, plan.id, first, thu);
    expect(states(thu, log[plan.id])).toEqual(["done", "later", "later", "later", "later"]);
    expect(moonsLeft(plan, thu)).toBe(4);
    // A morning missed: two beds wait, and nothing turns into a sun by itself.
    expect(states(at("2026-10-31"), log[plan.id])).toEqual(["done", "now", "now", "later", "later"]);
    // On the big day it has come only once its last morning is tapped; after it, always.
    const all = Object.fromEntries(nightsOf(plan, at("2026-11-02"), {}).map((n) => [n.key, 1]));
    expect(bigDayCome(plan, at("2026-11-02"), {})).toBe(false);
    expect(bigDayCome(plan, at("2026-11-02"), all)).toBe(true);
    expect(bigDayCome(plan, at("2026-11-03"), {})).toBe(true);
    // Another picture keeps the suns: a night's tick doesn't hang on the picture.
    const other = { ...plan, days: [[stepFromCatalog("urlaub")]] };
    expect(nightsOf(other, thu, log[plan.id])[0].state).toBe("done");
    // Half a year at most, the last nights before the big day; a week's beds a month at most.
    expect(nightsOf({ ...plan, bigDay: "2027-06-01" }, WED, {}).length).toBe(MAX_MONTH_NIGHTS);
    expect(nightsOf({ ...plan, wait: "week", bigDay: "2027-06-01" }, WED, {}).length).toBe(MAX_NIGHTS);
  });

  test("a new big day starts a new waiting once the old one is over, and a day moved keeps its suns", () => {
    const tpl = PLAN_TEMPLATES.find((t) => t.view === "countdown");
    if (!tpl) throw new Error("no Countdown template");
    const plan = planFromTemplate(tpl, "de", WED);
    expect(withBigDay(plan, "2026-11-05", new Date("2026-10-30T08:00")).since).toBe(plan.since);
    expect(withBigDay(plan, "2026-11-20", new Date("2026-11-04T08:00")).since).toBe("2026-11-04");
    // Made before H-05 (no start): its waiting begins now.
    const { since: _, ...older } = plan;
    expect(nightsOf(older, new Date("2026-10-30T08:00"), {}).map((n) => n.state)).toEqual(["now", "later", "later", "later"]);
    expect(withBigDay(older, "2026-11-05", WED).since).toBe("2026-10-28");
  });

  // ＋ and 🗑️ on the sheet: one night more or less, never past a month or below none, and the stars slept stay.
  test("a night added or taken keeps the stars and stays within a month", () => {
    const tpl = PLAN_TEMPLATES.find((t) => t.view === "countdown");
    if (!tpl) throw new Error("no Countdown template");
    const plan = planFromTemplate(tpl, "de", WED);
    const thu = new Date("2026-10-29T08:00");
    const log = addStar({}, plan.id, nightsOf(plan, thu, {})[0].key, thu)[plan.id];
    const more = withNightsLeft(plan, 1, thu);
    expect(moonsLeft(more, thu)).toBe(moonsLeft(plan, thu) + 1);
    expect(nightsOf(more, thu, log)[0].state).toBe("done");
    expect(moonsLeft(withNightsLeft(plan, -1, thu), thu)).toBe(moonsLeft(plan, thu) - 1);
    expect(moonsLeft(withNightsLeft(plan, -99, thu), thu)).toBe(0);
    // A week's waiting goes on past seven nights up to a month of beds (user request, 6 December 2026: „beliebig
    // viele“), a month's up to half a year.
    const week = withWait(plan, "week", thu);
    expect(moonsLeft(withNightsLeft(week, WEEK_NIGHTS + 7 - moonsLeft(week, thu), thu), thu)).toBe(WEEK_NIGHTS + 7);
    expect(moonsLeft(withNightsLeft(week, 999, thu), thu)).toBe(MAX_NIGHTS);
    const month = withWait(plan, "month", thu);
    expect(waitOf(month)).toBe("month");
    expect(moonsLeft(withNightsLeft(month, 999, thu), thu)).toBe(MAX_MONTH_NIGHTS);
  });

  // User request, 6 December 2026: a week begins on the weekday chosen („2 Wochen lang von Mittwoch aus“), a month on
  // the day chosen, by default today; a month waits one month to start with.
  test("a Countdown begins on the day chosen, keeps its nights, and a month waits a month by default", () => {
    const tpl = PLAN_TEMPLATES.find((t) => t.view === "countdown");
    if (!tpl) throw new Error("no Countdown template");
    const sun = new Date("2026-12-06T09:00");
    const week = withWait(planFromTemplate(tpl, "de", sun), "week", sun);
    expect(startKey(week, sun)).toBe("2026-12-06");
    // From Wednesday: the same five nights, the first one Wednesday's, all still to come.
    const wed = withWaitStart(week, "2026-12-09", sun);
    expect([wed.since, wed.bigDay]).toEqual(["2026-12-09", "2026-12-14"]);
    expect(startKey(wed, sun)).toBe("2026-12-09");
    expect(nightsOf(wed, sun, {}).map((night) => night.state)).toEqual(Array(5).fill("later"));
    expect(dayKey(nightsOf(wed, sun, {})[0].morning)).toBe("2026-12-10");
    // Two weeks from Wednesday: ＋ counts from the start, not from today.
    const two = withNightsLeft(wed, 14 - 5, sun);
    expect([two.since, two.bigDay]).toEqual(["2026-12-09", "2026-12-23"]);
    expect(nightsOf(two, sun, {}).length).toBe(14);
    // A start gone by begins today; a big day before the start begins the waiting today.
    expect(withWaitStart(two, "2026-12-01", sun).since).toBe("2026-12-06");
    expect(withBigDay(two, "2026-12-08", sun).since).toBe("2026-12-06");
    // A month: one month from today, or from its start; a waiting longer than a week is kept.
    const month = withWait(week, "month", sun);
    expect([month.since, month.bigDay]).toEqual(["2026-12-06", "2027-01-06"]);
    expect(withWait(withWaitStart(week, "2027-01-31", sun), "month", sun).bigDay).toBe("2027-02-28");
    expect(withWait(withWait(month, "week", sun), "month", sun).bigDay).toBe("2027-01-06");
    expect(monthLater(new Date("2026-01-31T12:00")).getDate()).toBe(28);
    // One made before its Zeitraum was chosen stays a week while it grows past seven nights.
    const { wait: _w, ...older } = week;
    expect(waitOf(withNightsLeft(older, 9, sun))).toBe("week");
    // A waiting over begins anew with five nights.
    const over = withWaitStart({ ...week, since: "2026-11-01", bigDay: "2026-11-05" }, "2026-12-09", sun);
    expect([over.since, over.bigDay]).toEqual(["2026-12-09", "2026-12-14"]);
  });

  // User request, 4 December 2026: „Wie lange warten?“ waits hours within a day, nights of a week or days of a month.
  test("a Countdown waits in hours, a week or a month, and switching keeps it a Countdown", () => {
    const tpl = PLAN_TEMPLATES.find((t) => t.view === "countdown");
    if (!tpl) throw new Error("no Countdown template");
    const plan = planFromTemplate(tpl, "de", WED);
    const nine = new Date("2026-10-28T09:20");
    const hours = withWait(plan, "hours", nine);
    expect([hours.view, waitOf(hours), hours.fromHour, hours.toHour]).toEqual(["countdown", "hours", 9, 12]);
    // Three clocks: 10, 11 and 12 o'clock, none reached yet.
    const clocks = nightsOf(hours, nine, {});
    expect(clocks.map((clock) => [clock.hour, clock.state])).toEqual([
      [10, "later"],
      [11, "later"],
      [12, "later"],
    ]);
    expect(moonsLeft(hours, nine)).toBe(3);
    // At 10:05 the first glows; its tap fills it, keyed by its hour, never by a night.
    const ten = new Date("2026-10-28T10:05");
    const first = nightsOf(hours, ten, {})[0];
    expect(first.state).toBe("now");
    expect(first.key).toBe(cellKey(ten, "stunde10"));
    const log = addStar({}, hours.id, first.key, ten)[hours.id];
    expect(nightsOf(hours, ten, log)[0].state).toBe("done");
    expect(bigDayCome(hours, ten, log)).toBe(false);
    // At noon every hour tapped: the big moment has come; the next day it is over.
    const noon = new Date("2026-10-28T12:01");
    const all = Object.fromEntries(nightsOf(hours, noon, {}).map((clock) => [clock.key, 1]));
    expect(bigDayCome(hours, noon, all)).toBe(true);
    expect(bigDayCome(hours, new Date("2026-10-29T08:00"), {})).toBe(true);
    // ＋ and 🗑️ add and take an hour, never more than MAX_HOURS nor past midnight.
    expect(moonsLeft(withNightsLeft(hours, 1, nine), nine)).toBe(4);
    expect(moonsLeft(withNightsLeft(hours, -1, nine), nine)).toBe(2);
    expect(moonsLeft(withNightsLeft(hours, 99, nine), nine)).toBe(MAX_HOURS);
    expect(withBigHour(hours, 40, new Date("2026-10-28T20:00")).toHour).toBeLessThanOrEqual(24);
    // Back to a week or a month: nights again, the hours forgotten, still a Countdown.
    for (const span of ["week", "month"] as const) {
      const back = withWait(hours, span, nine);
      expect([back.view, waitOf(back), back.fromHour, back.toHour], span).toEqual(["countdown", span, undefined, undefined]);
      expect(moonsLeft(back, nine), span).toBeGreaterThan(0);
    }
    // The page keeps its day at noon: today the sheet asks the real time.
    expect(momentOn(new Date("2026-10-28T12:00"), nine)).toBe(nine);
    expect(momentOn(new Date("2026-10-27T12:00"), nine).getHours()).toBe(12);
  });

  test("every look of the nights has its picture and line-art twin, and follows „Junge / Mädchen“ until one is picked", () => {
    for (const { id } of NIGHT_LOOKS) {
      const name = id === "fuchs" ? "schritt-schlafen" : `nacht-${id}`;
      for (const file of [`src/games/rewards/bilder/${name}.webp`, `src/games/rewards/bilder/${name}-linie.webp`]) expect(existsSync(file), file).toBe(true);
      expect(promptIds.has(name), name).toBe(true);
    }
    expect(nightLookOf(undefined, "girl").id).toBe("fuechsin");
    expect(nightLookOf(undefined, "boy").id).toBe("baer");
    expect(nightLookOf("mond", "girl").id).toBe("mond");
  });
});

// H-58, C-33: rituals are cards of the plan whose words help the grown-up; „Wie geht's dir?“ opens its game instead.
describe("rituals", () => {
  test("every ritual says when it belongs, who speaks and how it goes, in a few short lines", () => {
    for (const ritual of RITUALS) {
      expect(ritual.when.de, ritual.id).toBeTruthy();
      expect(ritual.how.de.length, ritual.id).toBeLessThan(320);
      expect(ritual.parts.length, ritual.id).toBeGreaterThan(0);
      const lines = ritual.parts.flatMap((part) => part.lines);
      // A ritual is a moment, not a lesson: few sentences, each short enough to say after a grown-up.
      expect(lines.length, ritual.id).toBeLessThanOrEqual(5);
      for (const line of lines) expect(line.text.de.split(" ").length, `${ritual.id}: ${line.text.de}`).toBeLessThanOrEqual(12);
    }
  });

  test("a ritual's card finds its words; only a ritual with a game opens it, and that game is in the home menu", () => {
    const games = new Set(CATEGORIES.flatMap((c) => c.games).map((g) => g.href));
    for (const ritual of RITUALS) {
      const card = stepFromCatalog(ritual.id);
      expect(ritualOf(card), ritual.id).toBe(ritual);
      expect(gameOf(card), ritual.id).toBe(ritual.game);
      if (ritual.game) expect(games.has(ritual.game), ritual.game).toBe(true);
    }
    expect(gameOf(stepFromCatalog("wiegehts"))).toBe("/wie-gehts-dir/");
    expect(ritualOf(stepFromCatalog("fruehstueck"))).toBeUndefined();
  });

  test("„Mein Tag mit Ritualen“ asks how the child is in the morning and in the evening, and prints every ritual's words once", () => {
    const plan = template("rituale");
    const steps = stepsOn(plan, WED);
    const parts = partsOf(steps);
    for (const part of parts)
      expect(
        part.steps.some((step) => step.catalog === "wiegehts"),
        part.part,
      ).toBe(true);
    expect(
      ritualsOf(plan)
        .map((r) => r.id)
        .sort(),
    ).toEqual(RITUALS.map((r) => r.id).sort());
  });

  test("a ritual's picture is made, or waits in the picture queue with its line-art twin", () => {
    const queued = new Set(PICTURE_QUEUE.map((p) => p.file));
    for (const { id } of RITUALS)
      for (const file of [`src/games/rewards/bilder/schritt-${id}.webp`, `src/games/rewards/bilder/schritt-${id}-linie.webp`])
        expect(existsSync(file) || queued.has(file), file).toBe(true);
  });
});
