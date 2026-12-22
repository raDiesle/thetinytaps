import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import {
  addStar,
  addWayStar,
  type Board,
  boardDays,
  boardDayParts,
  boardFromTemplate,
  boardSame,
  boardShift,
  dayFields,
  fourWeeks,
  cellKey,
  collectWays,
  dayFull,
  exampleStars,
  fieldCount,
  isFilled,
  type LinkedDays,
  longerGoal,
  MAX_COLLECT,
  monthOf,
  NO_LINKED,
  oncePerDay,
  parseCellKey,
  possessive,
  progress,
  reviewPeriods,
  samePeriod,
  shiftPeriod,
  type StarLog,
  startOver,
  suggestsCertificate,
  takeBackStar,
  takeBackWayStar,
  rewardFromCatalog,
  taskFromCatalog,
  taskInParts,
  withBoardDayParts,
  withoutBoardPart,
  withKind,
  withStart,
  wayCount,
  withWayGoal,
  withWayReward,
} from "./board";
import { snakeLayout } from "./BoardSheet";
import { toldApart } from "./chartNames";
import { pickPlanExtras, type PlanPrintOptions, planExtras, planIdeas, POSTER_ARROW_MM } from "./PlanPrint";
import { a4Paper, posterTurn } from "./paperShape";
import { DEFAULT_PLANNER_SETTINGS } from "./planSettings";
import { ALL_PARTS, NEW_SIGN_SET } from "./daySigns";
import { dayPartsOf, fieldSideOf, type Plan, planFromTemplate, withCounter, withDayParts } from "./plan";
import {
  CHART_KINDS,
  type Draft,
  defaultDraft,
  draftInSpan,
  draftOfKind,
  draftWithSpan,
  editedInSpan,
  editedOfKind,
  kindOf,
  SPANS,
  spanOf,
  spansOf,
  viewLooks,
  withLook,
} from "./ChartEditor";
import { OPEN_EDITOR, opensEditor } from "./openEditor";
import {
  ACTIVITIES,
  CHART_TYPES,
  KINDS,
  PLAN_VIEWS,
  MARKS,
  PLAN_TEMPLATES,
  REWARDS,
  TASK_BY_ID,
  TASKS,
  TEMPLATES,
  THEMES,
  MARK_BY_ID,
  REWARD_BY_ID,
  SHEET_FRAMES,
  SHEET_GROUNDS,
  frameClass,
  prizeClass,
  REWARD_FRAMES,
  DAY_NAMES,
  DAY_NAMES_LONG,
  DEFAULT_REWARD,
  DEFAULT_SHEET_FRAME,
  DEFAULT_SHEET_GROUND,
  DEFAULT_THEME,
  dayNamesIn,
  isWeekend,
  motifClass,
  themeVars,
} from "./catalog";
import { PAGE_WORLDS, WorldSwitch } from "./pageParts";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Wizard } from "./Wizard";
import {
  GuideNext,
  makeSteps,
  nextStepIn,
  PrintTips,
  STEP_ADDRESS,
  STEP_TODO,
  STEP_WORDS,
  type StepNext,
  StepRow,
  toggleExtra,
  WayStep,
  type WizardStep,
} from "./PrintSteps";
import { EXTRA_WORDS, PrintGuide } from "./PrintGuide";
import { CATEGORIES } from "@/content/games";
import { APP_LANGUAGES } from "@/lib/language";
import { FEST_LINE_QUEUE, REWARDS_PICTURE_PROMPTS, SHEET_GROUND_QUEUE } from "./bilder/prompts";
import { itemPicture, markPicture, picture } from "./pictures";
import { DEFAULT_REWARDS_SETTINGS, defaultExtras, type PrintExtra, pageStart, rewardsDefaults } from "./settings";
import { amazonSearch, amazonStore, QUERIES, STICKER_EXAMPLE, VELCRO_EXAMPLE } from "./shopLinks";

const prompts = REWARDS_PICTURE_PROMPTS.groups.flatMap((g) => g.prompts);
const promptIds = new Set(prompts.map((p) => p.id));

describe("catalogue", () => {
  test("ids are unique within each list", () => {
    for (const list of [TASKS, REWARDS, MARKS, THEMES]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
  });

  test("a plan's reward field is as big as a card, in the middle of the sheet's height (user feedback, 5 December 2026)", () => {
    const css = readFileSync("src/games/rewards/planner.css", "utf8");
    const goal = css.match(/\n\.pl-goal \{([^}]*)\}/)?.[1] ?? "";
    expect(goal).toContain("align-self: center;");
    expect(goal).toMatch(/aspect-ratio: \d+ \/ \d+;/);
  });

  test("＋ „Schritt hinzufügen“ is a round button, never a tab with words down a card's edge (user feedback, 5 December 2026)", () => {
    const css = readFileSync("src/games/rewards/planner.css", "utf8");
    expect(css).not.toContain("writing-mode");
    const round = css.match(/\n\.pl-insert:is\(\.pl-insert-row, \.pl-insert-column\) \{([^}]*)\}/)?.[1] ?? "";
    expect(round).toContain("border-radius: 50%;");
    expect(css).toMatch(/\n\.pl-insert:is\(\.pl-insert-row, \.pl-insert-column\) > \.pl-insert-text \{\s*display: none;/);
  });

  test("a picked wizard card that goes on keeps the hand and lifts under a mouse (user request, 7 December 2026)", () => {
    const css = readFileSync("src/games/rewards/rewards.css", "utf8");
    expect(css).toMatch(/\n\.rw-option-on > \.rw-option\[aria-pressed="true"\] \{\s*cursor: pointer;/);
    expect(css).toMatch(/\.rw-option-on:hover > \.rw-option \{[^}]*transform:/);
    expect(readFileSync("src/games/rewards/PrintSteps.tsx", "utf8")).toContain('selected && onNext ? " rw-option-on"');
  });

  test("a plan's part tints let a painted ground show, never a solid band (user feedback, 5 December 2026)", () => {
    const css = readFileSync("src/games/rewards/planner.css", "utf8");
    const washes = [...css.matchAll(/\.pl-row\.pl-row-part:is\([^)]*\) \{([^}]*)\}/g)].map((m) => m[1] ?? "");
    expect(washes.length).toBeGreaterThan(0);
    for (const wash of washes) {
      const share = wash.match(/background: color-mix\(in srgb, var\(--pl-tint\) (\d+)%, transparent\)/)?.[1];
      expect(Number(share)).toBeLessThanOrEqual(50);
    }
  });

  test("a colour scheme offers matched colours, never one colour for everything (user request, 4 December 2026)", () => {
    const css = readFileSync("src/games/rewards/rewards.css", "utf8");
    const hex = /^#[0-9a-f]{6}$/;
    for (const theme of THEMES) {
      const vars = themeVars(theme);
      for (const [name, value] of Object.entries(vars)) expect(value, `${theme.id} ${name}`).toMatch(hex);
      // The reward stands apart from the cards: its gift has a colour of its own, not the sheet's main colour.
      expect(theme.prize, theme.id).not.toBe(theme.main);
      // The parts of the day are told apart by their tints.
      expect(new Set(Object.values(theme.tints)).size, theme.id).toBe(3);
      expect(css, theme.id).toContain(`.rw-motif-${theme.pattern} .rw-prize-gift::before`);
      expect(motifClass(theme, true), theme.id).toBe("");
    }
  });

  test("templates name only what the catalogue has", () => {
    for (const t of TEMPLATES) {
      for (const id of t.tasks) expect(TASK_BY_ID.has(id), `${t.id}: ${id}`).toBe(true);
      if (t.reward) expect(REWARD_BY_ID.has(t.reward), `${t.id}: ${t.reward}`).toBe(true);
      expect(MARK_BY_ID.has(t.mark), t.mark).toBe(true);
    }
  });

  // Every view is one tap from the first visit, with at least one ready-made board in it.
  test("every view has a ready-made board, and the first one is a week", () => {
    for (const kind of KINDS)
      expect(
        TEMPLATES.some((t) => t.kind === kind.id),
        kind.id,
      ).toBe(true);
    for (const t of TEMPLATES)
      expect(
        KINDS.some((k) => k.id === t.kind),
        t.id,
      ).toBe(true);
    expect(TEMPLATES[0].kind).toBe("week");
  });

  // Generated pictures will replace the emoji, so nothing in the catalogue may lack a prompt.
  test("every task, reward, mark and colour has a picture prompt, and a line-art twin to colour in", () => {
    const names = [...TASKS.map((t) => `aufgabe-${t.id}`), ...REWARDS.map((r) => `belohnung-${r.id}`)];
    for (const name of names) {
      expect(promptIds.has(name), name).toBe(true);
      expect(promptIds.has(`${name}-linie`), `${name}-linie`).toBe(true);
    }
    for (const { id } of MARKS) expect(promptIds.has(`zeichen-${id}`), id).toBe(true);
    for (const { id } of THEMES) expect(promptIds.has(`streifen-${id}`), id).toBe(true);
  });
});

describe("picture prompts", () => {
  test("ids are unique and files go into the game's bilder folder", () => {
    expect(promptIds.size).toBe(prompts.length);
    for (const p of prompts) {
      expect(p.file, p.id).toStartWith("src/games/rewards/bilder/");
      expect(p.file, p.id).toEndWith(".webp");
      expect(p.prompt.length, p.id).toBeGreaterThan(40);
    }
  });

  test("a cut-out picture never asks for a round shape behind it", () => {
    // Asked for a picture „inside a circle“, Gemini drew a disc in the magenta of the backdrop, which stayed after the cut-out.
    for (const p of prompts.filter((p) => p.options.includes("--transparent"))) expect(p.prompt, p.id).not.toMatch(/in(side)? a circle|round sticker/i);
  });

  test("every reference picture exists", () => {
    const own = new Set(prompts.map((p) => p.file));
    for (const p of prompts) for (const ref of p.ref ?? []) expect(existsSync(ref) || own.has(ref), `${p.id}: ${ref}`).toBe(true);
  });
});

describe("snake layout of a collecting board", () => {
  test("every stop gets its own cell, and the path turns at the end of each row", () => {
    for (const stops of [3, 5, 8, 16, 31]) {
      for (const aspect of [0.7, 1.4, 2.2]) {
        const { cols, rows, cells } = snakeLayout(stops, aspect);
        expect(cells).toHaveLength(stops);
        expect(new Set(cells.map((c) => `${c.row}/${c.col}`)).size).toBe(stops);
        expect(rows * cols).toBeGreaterThanOrEqual(stops);
        // Neighbours on the path are neighbours on the sheet.
        for (let i = 1; i < stops; i++) {
          const [a, b] = [cells[i - 1], cells[i]];
          expect(Math.abs(a.row - b.row) + Math.abs(a.col - b.col)).toBe(1);
        }
      }
    }
  });

  test("a wide sheet gets more columns than a tall one", () => {
    expect(snakeLayout(10, 2).cols).toBeGreaterThan(snakeLayout(10, 0.7).cols);
  });

  test("a wide, low way stays one row – never the reward alone in a flat second row", () => {
    expect(snakeLayout(7, 6).rows).toBe(1);
    expect(snakeLayout(7, 1.4).rows).toBe(2);
  });
});

describe("ways of a collecting board (user feedback, November 2026)", () => {
  const tpl = TEMPLATES.find((t) => t.kind === "collect") ?? TEMPLATES[0];
  const one = { ...boardFromTemplate(tpl), id: "c", tasks: [taskFromCatalog(TASKS[0].id)] };
  const two = { ...one, tasks: [...one.tasks, { ...taskFromCatalog(TASKS[1].id), goal: 3, reward: null }] };

  test("each task is a way of its own, the first with the board's goal and reward", () => {
    const ways = collectWays(two);
    expect(ways.map((w) => w.key)).toEqual([`count|${two.tasks[0].id}`, `count|${two.tasks[1].id}`]);
    expect(ways[0].goal).toBe(two.goal);
    expect(ways[0].reward).toEqual(two.reward);
    expect(ways[1]).toMatchObject({ goal: 3, reward: null });
    expect(collectWays({ ...one, tasks: [] })).toEqual([{ index: 0, goal: one.goal, reward: one.reward, key: "count" }]);
  });

  test("an older board's stars stay on its first way", () => {
    const [first, second] = collectWays(two);
    expect(wayCount({ count: 2 }, first)).toBe(2);
    expect(wayCount({ count: 2 }, second)).toBe(0);
    const log = addWayStar({ c: { count: 2 } }, two, first);
    expect(log.c).toEqual({ [first.key]: 3 });
  });

  test("stars on one way leave the others alone, never pass the goal and can be taken back", () => {
    const [first, second] = collectWays(two);
    let log: StarLog = {};
    for (let i = 0; i < 5; i++) log = addWayStar(log, two, second);
    expect(wayCount(log.c, second)).toBe(3);
    expect(wayCount(log.c, first)).toBe(0);
    log = takeBackWayStar(log, two, second);
    expect(wayCount(log.c, second)).toBe(2);
    expect(wayCount(takeBackWayStar({}, two, first).c, first)).toBe(0);
  });

  test("a way's circles and reward are its own, the first way's also the board's", () => {
    expect(withWayGoal(two, 1, 99).tasks[1].goal).toBe(MAX_COLLECT);
    expect(withWayGoal(two, 1, 0).tasks[1].goal).toBe(1);
    expect(withWayGoal(two, 1, 4).goal).toBe(two.goal);
    expect(withWayGoal(two, 0, 4).goal).toBe(4);
    expect(withWayGoal({ ...one, tasks: [] }, 0, 6).goal).toBe(6);
    const reward = rewardFromCatalog(REWARDS[0].id);
    expect(withWayReward(two, 1, reward).tasks[1].reward).toEqual(reward);
    expect(withWayReward(two, 1, reward).reward).toEqual(two.reward);
    expect(withWayReward(two, 0, null).reward).toBe(null);
  });
});

// The default board is made anew on every load until something is saved; random ids lost its stars.
test("a board from a template is the same on every load, but for its own id", () => {
  for (const tpl of TEMPLATES) {
    const { id: _a, ...first } = boardFromTemplate(tpl);
    const { id: _b, ...again } = boardFromTemplate(tpl);
    expect(again).toEqual(first);
  }
});

// A first visit starts with the wizard: no Zähne-Woche nobody chose. An older first board keeps its stars, though.
test("there is no board before the wizard made one, but an old first board with stars stays", () => {
  expect(DEFAULT_REWARDS_SETTINGS.boards).toEqual([]);
  expect(rewardsDefaults({})).toBe(DEFAULT_REWARDS_SETTINGS);
  const old = rewardsDefaults({ erste: { "2026-10-26|zaehne": 1 } });
  expect(old.boards.map((b) => b.id)).toEqual(["erste"]);
  expect(old.current).toBe("erste");
  expect(rewardsDefaults({ erste: {} }).boards[0]).toEqual(old.boards[0]);
});

describe("stars", () => {
  const wednesday = new Date(2026, 9, 28);
  const week = { ...boardFromTemplate(TEMPLATES.find((t) => t.id === "woche") ?? TEMPLATES[0]), id: "w" };
  const collect = { ...boardFromTemplate(TEMPLATES.find((t) => t.kind === "collect") ?? TEMPLATES[0]), id: "c" };

  test("a collecting board counts up to its goal and no further", () => {
    let log: StarLog = {};
    for (let i = 0; i < collect.goal + 3; i++) log = addStar(log, "c", null, wednesday);
    expect(progress(collect, log.c, NO_LINKED, wednesday)).toEqual({ count: collect.goal, goal: collect.goal });
    expect(progress(collect, takeBackStar(log, "c", null).c, NO_LINKED, wednesday).count).toBe(collect.goal);
  });

  test("a week board counts its fields, and starting over clears only this week", () => {
    const task = week.tasks[1].id;
    let log = addStar({}, "w", `2026-10-27|${task}`, wednesday);
    log = addStar(log, "w", `2026-10-28|${task}`, wednesday);
    expect(progress(week, log.w, NO_LINKED, wednesday).count).toBe(2);
    expect(progress(week, takeBackStar(log, "w", `2026-10-28|${task}`).w, NO_LINKED, wednesday).count).toBe(1);
    const older = addStar(log, "w", `2026-10-20|${task}`, wednesday);
    expect(Object.keys(startOver(older, week, wednesday).w)).toEqual([`2026-10-20|${task}`]);
  });

  test("a month board has the chosen weekdays of this month, and starting over clears only this month", () => {
    expect(monthOf(wednesday)).toHaveLength(31);
    expect(monthOf(new Date(2026, 1, 10))).toHaveLength(28);
    const month = { ...withKind(week, "month", "", wednesday), span: "month" as const, days: [0, 1, 2, 3, 4] };
    const days = boardDays(month, wednesday);
    expect(days).toHaveLength(22);
    expect(days.every((d) => d.getMonth() === 9 && d.getDay() !== 0 && d.getDay() !== 6)).toBe(true);
    const task = month.tasks[0].id;
    let log = addStar({}, "w", `2026-10-01|${task}`, wednesday);
    log = addStar(log, "w", `2026-09-30|${task}`, wednesday);
    expect(Object.keys(startOver(log, month, wednesday).w)).toEqual([`2026-09-30|${task}`]);
  });

  test("day, week and month share their stars, and the goal changes to fit the view", () => {
    const task = week.tasks[1].id;
    const log = addStar({}, "w", `2026-10-28|${task}`, wednesday);
    for (const kind of ["day", "week", "month"] as const) expect(progress(withKind(week, kind), log.w, NO_LINKED, wednesday).count, kind).toBe(1);
    expect(withKind(week, "month").goal).toBe(week.goal * 4);
    expect(withKind(withKind(week, "month"), "week").goal).toBe(week.goal);
    expect(withKind({ ...week, goal: 10 }, "collect").goal).toBe(10);
    expect(withKind({ ...week, goal: 12 }, "collect").goal).toBe(5);
    expect(withKind(collect, "month").goal).toBe(20);
    expect(withKind(week, "week")).toBe(week);
  });

  test("a heading that came with a ready-made board goes with a new view, one of the grown-up's stays", () => {
    const morning = boardFromTemplate(TEMPLATES.find((t) => t.title) ?? TEMPLATES[0]);
    expect(withKind(morning, "week", morning.title).title).toBe("");
    expect(withKind({ ...morning, title: "Unsere Tafel" }, "week", morning.title).title).toBe("Unsere Tafel");
  });

  test("stars older than two months are dropped when a new one comes", () => {
    const log = addStar({ w: { "2026-01-01|zaehne": 1 } }, "w", "2026-10-28|zaehne", wednesday);
    expect(Object.keys(log.w)).toEqual(["2026-10-28|zaehne"]);
  });
});

describe("a month of four weeks (user feedback, November 2026)", () => {
  const wednesday = new Date(2026, 9, 28);
  const week = { ...boardFromTemplate(TEMPLATES.find((t) => t.id === "woche") ?? TEMPLATES[0]), id: "w" };

  test("a new month board is four weeks from this week's Monday, without dates; a calendar month is the option", () => {
    const month = withKind(week, "month", "", wednesday);
    expect(fourWeeks(month)).toBe(true);
    expect(month.start).toBe("2026-10-26");
    const days = boardDays({ ...month, days: [0, 1, 2, 3, 4, 5, 6] }, wednesday);
    expect(days).toHaveLength(28);
    expect(days[0]).toEqual(new Date(2026, 9, 26, 12));
    expect(fourWeeks({ ...month, span: "month" })).toBe(false);
    expect(withStart(month, new Date(2026, 11, 1))).toBe(month);
  });

  test("the four weeks follow one another from the start, also back before it", () => {
    const month = withKind(week, "month", "", wednesday);
    expect(boardShift(month, new Date(2026, 10, 22), 0)).toEqual(new Date(2026, 9, 26, 12));
    expect(boardShift(month, new Date(2026, 10, 23), 0)).toEqual(new Date(2026, 10, 23, 12));
    expect(boardShift(month, wednesday, -1)).toEqual(new Date(2026, 8, 28, 12));
    expect(boardSame(month, wednesday, new Date(2026, 10, 22))).toBe(true);
    expect(boardSame(month, wednesday, new Date(2026, 9, 25))).toBe(false);
  });

  test("a day's fields stand morning, day, evening, and the board's times of day are chosen once for every task", () => {
    const [a, b] = week.tasks;
    const board = {
      ...week,
      tasks: [
        { ...a, slots: ["evening", "morning"] as const },
        { ...b, slots: undefined },
      ].map((t) => ({ ...t, slots: t.slots && [...t.slots] })),
    };
    expect(dayFields(board).map((f) => [f.task.id, f.part])).toEqual([
      [a.id, "morning"],
      [b.id, "day"],
      [a.id, "evening"],
    ]);
    expect(boardDayParts(week)).toEqual([]);
    expect(boardDayParts(board)).toEqual(["morning", "evening"]);
    const three = withBoardDayParts(board, ALL_PARTS);
    expect(boardDayParts(three)).toEqual(ALL_PARTS);
    expect(three.tasks.map((t) => t.slots)).toEqual([
      ["morning", "noon", "evening"],
      ["morning", "noon", "evening"],
    ]);
    expect(withBoardDayParts(three, []).tasks.every((t) => !("slots" in t))).toBe(true);
    expect(taskInParts({ ...b, slots: undefined }, ["morning", "evening"]).slots).toEqual(["morning", "evening"]);
    // A time of day taken off in its sign's window (user request, 6 December 2026): every task loses that field, and
    // a task only at that time goes with it.
    const noMorning = withoutBoardPart(three, "morning");
    expect(boardDayParts(noMorning)).toEqual(["noon", "evening"]);
    expect(noMorning.tasks).toHaveLength(2);
    expect(withoutBoardPart(withoutBoardPart(noMorning, "noon"), "evening").tasks).toEqual([]);
    const mixed = { ...three, tasks: [{ ...three.tasks[0], slots: ["evening" as const] }, three.tasks[1]] };
    expect(withoutBoardPart(mixed, "evening").tasks.map((t) => t.slots)).toEqual([["morning", "noon"]]);
  });
});

test("possessive follows German spelling", () => {
  expect(possessive("Lena")).toBe("Lenas");
  expect(possessive("Max")).toBe("Max’");
  expect(possessive("Hans")).toBe("Hans’");
  expect(possessive("Fritz")).toBe("Fritz’");
});

describe("times of day", () => {
  const wednesday = new Date(2026, 9, 28);
  const teethWeek = { ...boardFromTemplate(TEMPLATES[0]), id: "z" };
  const teeth = teethWeek.tasks[0];

  test("the Zähne-Woche brushes in the morning and the evening; a task picked anew follows the board's times of day", () => {
    expect(taskFromCatalog("zaehne").slots).toBeUndefined();
    expect(teeth.slots).toEqual(["morning", "evening"]);
    expect(fieldCount(teethWeek, wednesday)).toBe(14);
    // Mein Tag is the morning and the evening on one board: brushing at both, dressing in the morning, the bath at night.
    const day = boardFromTemplate(TEMPLATES.find((t) => t.id === "mein-tag") ?? TEMPLATES[0]);
    expect(day.tasks.map((t) => [t.catalog, t.slots])).toEqual([
      ["anziehen", ["morning"]],
      ["zaehne", ["morning", "evening"]],
      ["baden", ["evening"]],
    ]);
    for (const tpl of TEMPLATES) for (const id of Object.keys(tpl.slots ?? {})) expect(tpl.tasks, `${tpl.id}: ${id}`).toContain(id);
  });

  test("a field's key has its time of day, and reads back", () => {
    const key = cellKey(wednesday, teeth.id, "evening");
    expect(key).toBe(`2026-10-28|${teeth.id}|evening`);
    expect(parseCellKey(key)).toEqual({ day: new Date("2026-10-28T12:00"), taskId: teeth.id, slot: "evening" });
    expect(parseCellKey(`2026-10-28|${teeth.id}`).slot).toBeUndefined();
  });

  test("a day is full only with every time of day", () => {
    const log = addStar({}, "z", cellKey(wednesday, teeth.id, "morning"), wednesday);
    expect(dayFull(teethWeek, log.z, NO_LINKED, wednesday)).toBe(false);
    const both = addStar(log, "z", cellKey(wednesday, teeth.id, "evening"), wednesday);
    expect(dayFull(teethWeek, both.z, NO_LINKED, wednesday)).toBe(true);
    expect(progress(teethWeek, both.z, NO_LINKED, wednesday).count).toBe(2);
  });

  test("Zähne putzen fills the field of its time of day, Aufs Töpfchen fills them in the order of the day", () => {
    const linked: LinkedDays = { teeth: { "2026-10-28": { count: 1, slots: ["evening"] } }, potty: { "2026-10-28": { count: 2, slots: [] } } };
    expect(isFilled(undefined, linked, wednesday, teeth, "morning")).toBe(false);
    expect(isFilled(undefined, linked, wednesday, teeth, "evening")).toBe(true);
    const potty = { id: "p", emoji: "🚽", linked: "potty" as const, slots: ["morning" as const, "noon" as const, "evening" as const] };
    expect([
      isFilled(undefined, linked, wednesday, potty, "morning"),
      isFilled(undefined, linked, wednesday, potty, "noon"),
      isFilled(undefined, linked, wednesday, potty, "evening"),
    ]).toEqual([true, true, false]);
    // A task without times of day is filled by any of it.
    expect(isFilled(undefined, linked, wednesday, { ...teeth, slots: undefined })).toBe(true);
  });
});

describe("example stars", () => {
  const wednesday = new Date(2026, 9, 28);

  // A board being made looks like one in use, but never full: the user asked for Monday and Tuesday with stars.
  test("every template has example stars on its first days, and none fills the board", () => {
    for (const tpl of TEMPLATES) {
      const board = boardFromTemplate(tpl);
      const examples = exampleStars(board, wednesday);
      const { count, goal } = progress(board, examples, NO_LINKED, wednesday);
      expect(count, tpl.id).toBeGreaterThan(0);
      expect(count, tpl.id).toBeLessThan(goal);
    }
    const week = exampleStars(boardFromTemplate(TEMPLATES[0]), wednesday);
    expect(Object.keys(week).map((k) => k.slice(0, 10))).toEqual(["2026-10-26", "2026-10-26", "2026-10-27"]);
  });

  // Only the editor's edit view shows them (user request, 5 December 2026): never the screen in use, its note gone,
  // never the print view.
  test("only the editor's edit view shows them, never the screen in use or the print view", () => {
    const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");
    expect(read("./ChartEditor.tsx")).toContain("examples={proof ? null : exampleStars(draft.board, day)}");
    const screen = read("./BoardScreen.tsx");
    for (const gone of ["exampleStars", 'className="rw-example-note">', "onExamplesOff"]) expect(screen).not.toContain(gone);
    for (const tpl of TEMPLATES) expect(Object.keys(boardFromTemplate(tpl)), tpl.id).not.toContain("examples");
  });
});

describe("looking back", () => {
  const wednesday = new Date(2026, 9, 28);

  test("back by a day, a week (to its Monday) or a month (to its first)", () => {
    expect(shiftPeriod("day", wednesday, -1)).toEqual(new Date(2026, 9, 27));
    expect(shiftPeriod("week", wednesday, -1)).toEqual(new Date(2026, 9, 19));
    expect(shiftPeriod("week", wednesday, 0)).toEqual(new Date(2026, 9, 26));
    expect(shiftPeriod("month", wednesday, -1)).toEqual(new Date(2026, 8, 1));
    expect(shiftPeriod("month", new Date(2026, 0, 31), -1)).toEqual(new Date(2025, 11, 1));
    expect(samePeriod("week", wednesday, new Date(2026, 10, 1))).toBe(true);
    expect(samePeriod("week", wednesday, new Date(2026, 10, 2))).toBe(false);
  });

  test("the Rückblick shows the weeks with stars, newest first, and leaves an empty week out", () => {
    const week = { ...boardFromTemplate(TEMPLATES.find((t) => t.id === "woche") ?? TEMPLATES[0]), id: "w" };
    const task = (week.tasks.find((t) => !t.slots) ?? week.tasks[0]).id;
    let log: StarLog = {};
    for (const day of [new Date(2026, 9, 27), new Date(2026, 9, 28), new Date(2026, 9, 6), new Date(2026, 7, 1)])
      log = addStar(log, "w", cellKey(day, task), wednesday);
    const periods = reviewPeriods(week, log.w, NO_LINKED, wednesday);
    expect(periods.map((p) => [p.back, p.count])).toEqual([
      [0, 2],
      [3, 1],
    ]);
    expect(periods[1].day).toEqual(new Date(2026, 9, 5));
    // A day board looks back by weeks, a month board by months, a collecting board not at all.
    expect(reviewPeriods({ ...week, kind: "day" }, log.w, NO_LINKED, wednesday).map((p) => p.back)).toEqual([0, 3]);
    expect(reviewPeriods({ ...week, kind: "month", span: "month" }, log.w, NO_LINKED, wednesday).map((p) => [p.back, p.count])).toEqual([
      [0, 3],
      [2, 1],
    ]);
    // Four weeks from 12 October (the epoch's blocks): the 6th lies in the four weeks before, 1 August too far back.
    expect(reviewPeriods({ ...week, kind: "month" }, log.w, NO_LINKED, wednesday).map((p) => [p.back, p.count])).toEqual([
      [0, 2],
      [1, 1],
    ]);
    expect(reviewPeriods({ ...week, kind: "collect" }, { count: 4 }, NO_LINKED, wednesday)).toEqual([]);
  });
});

describe("Urkunde und Ausklingen (T-15)", () => {
  const today = new Date(2026, 9, 28);
  const board: Board = {
    id: "u",
    kind: "week",
    childName: "",
    title: "",
    tasks: [{ id: "z", emoji: "🪥", catalog: "zaehne", slots: ["morning", "evening"] }],
    days: [0, 1, 2, 3, 4, 5, 6],
    goal: 5,
    reward: null,
    mark: "stern",
    theme: "sonne",
  };
  const starsOn = (days: Date[], slots: ("morning" | "evening")[]) =>
    Object.fromEntries(days.flatMap((day) => slots.map((slot) => [cellKey(day, "z", slot), 1])));
  const dayBefore = (n: number) => new Date(2026, 9, 28 - n);

  test("the board offers the certificate once its goal is reached, a day board after a full week", () => {
    const four = starsOn([dayBefore(0), dayBefore(1)], ["morning", "evening"]);
    expect(suggestsCertificate(board, four, NO_LINKED, today)).toBe(false);
    const five = { ...four, [cellKey(dayBefore(2), "z", "morning")]: 1 };
    expect(suggestsCertificate(board, five, NO_LINKED, today)).toBe(true);
    const day = { ...board, kind: "day" as const };
    const week = starsOn([1, 2, 3, 4, 5, 6, 7].map(dayBefore), ["morning", "evening"]);
    expect(suggestsCertificate(day, week, NO_LINKED, today)).toBe(true);
    // One evening missing in the week: not yet – and today, not over yet, doesn't count.
    expect(suggestsCertificate(day, { ...week, [cellKey(dayBefore(4), "z", "evening")]: 0 }, NO_LINKED, today)).toBe(false);
  });

  test("winding down makes the way to the reward longer, never shorter, and keeps one field a day", () => {
    expect(longerGoal(board, today)).toBe(8);
    expect(longerGoal({ ...board, goal: 12 }, today)).toBe(14);
    expect(longerGoal({ ...board, goal: 14 }, today)).toBe(null);
    expect(longerGoal({ ...board, kind: "collect", goal: 5 }, today)).toBe(7);
    expect(longerGoal({ ...board, kind: "collect", goal: 30 }, today)).toBe(null);
    expect(longerGoal({ ...board, kind: "day" }, today)).toBe(null);
    expect(oncePerDay(board.tasks[0]).slots).toEqual(["evening"]);
    expect(oncePerDay({ id: "a", emoji: "👕" })).toEqual({ id: "a", emoji: "👕" });
  });
});

describe("one page for boards and plans", () => {
  test("the wizard's first step offers both kinds, each with Vorlagen to start from", () => {
    expect(CHART_TYPES.map((kind) => kind.id).sort()).toEqual(["board", "plan"]);
    expect(TEMPLATES.length).toBeGreaterThan(0);
    expect(PLAN_TEMPLATES.length).toBeGreaterThan(0);
  });

  // „Zeitraum“ is sorted by time (user feedback, November 2026): a day, a week and a month first, and Sammeln, which
  // counts stars whatever the day, last. Tag, Woche and Erst – Dann are plans, Monat and Sammeln boards, each with a Vorlage.
  test("the Zeitraum goes from the day to Sammeln, each span a view with a Vorlage", () => {
    expect(SPANS.map((span) => span.id)).toEqual(["day", "week", "month", "countdown", "first-then", "collect"]);
    for (const span of SPANS) {
      if (span.type === "plan") expect(PLAN_TEMPLATES.some((tpl) => tpl.view === span.id)).toBe(true);
      else expect(TEMPLATES.some((tpl) => tpl.kind === span.id)).toBe(true);
    }
  });

  // The wizard starts on „Mein Tag“ with a star a card (user decision, November 2026), in three times of day (user
  // request, 6 December 2026, replacing „Früh & Abend“) and with the ice cream as its reward (user request, 2 December
  // 2026) – and a new Zeitraum keeps the child's name, the colours and the reward.
  test("the wizard starts on Mein Tag, morning, midday and evening with a Zähler and the ice cream, and a span keeps name and reward", () => {
    const draft = defaultDraft("de");
    if (draft.type !== "plan") throw new Error("Mein Tag is a plan");
    expect(draft.plan.view).toBe("day");
    // The day a family really has (user request, 17 December 2026), in its order.
    expect(ALL_PARTS.map((part) => draft.plan.days[0].filter((step) => step.part === part).map((step) => step.catalog))).toEqual([
      ["toepfchen", "anziehen", "fruehstueck", "haende", "zaehne", "jacke", "schuhe"],
      ["haende", "mittagessen", "haende", "spielen"],
      ["abendessen", "zaehne", "vorlesen", "schlafen"],
    ]);
    expect(dayPartsOf(draft.plan)).toEqual(ALL_PARTS);
    // Every time of day has its cards: midday is never an empty line on a new chart.
    for (const part of ALL_PARTS) expect(draft.plan.days[0].some((step) => step.part === part)).toBe(true);
    expect(draft.plan.days[0].every((step) => step.stars === 1)).toBe(true);
    expect(draft.plan.numbers).toBeFalsy();
    expect(draft.plan.reward?.catalog).toBe(DEFAULT_REWARD);
    expect(DEFAULT_REWARD).toBe("eis");
    // In one line („Ganzer Tag“), to see that no span splits a day the grown-up kept whole.
    const named: typeof draft = {
      type: "plan",
      plan: { ...withDayParts(draft.plan, []), childName: "Lena", theme: "meer", reward: rewardFromCatalog("spielplatz") },
    };
    for (const span of SPANS) {
      const moved = draftInSpan(span, named, "de");
      const chart = moved.type === "board" ? moved.board : moved.plan;
      expect(moved.type).toBe(span.type);
      expect([chart.childName, chart.theme, chart.reward?.catalog]).toEqual(["Lena", "meer", "spielplatz"]);
      // „Ganzer Tag“ goes along: no span comes in parts the grown-up didn't choose.
      if (moved.type === "board")
        expect(
          moved.board.tasks.every((task) => !task.slots),
          span.id,
        ).toBe(true);
      else
        expect(
          moved.plan.days.flat().every((step) => !step.part),
          span.id,
        ).toBe(true);
      // A Countdown counts nights, never stars.
      if (moved.type === "plan")
        expect(
          moved.plan.days.flat().every((step) => (step.stars ?? 0) === (span.id === "countdown" ? 0 : 1)),
          span.id,
        ).toBe(true);
    }
  });

  // One calendar on the shelf opens the editor, whose quick choice on top leads to the five kinds the page makes
  // (user requests, 26 November and 4 December 2026): named in every app language, and in the wizard each turns the draft into its kind
  // – a day's plan without a Zähler, the same with one, a Countdown – keeping name, colours and reward.
  test("the editor's quick choice names the five kinds in their order and turns the draft into each", () => {
    // User request, 4 December 2026: Sammeln third after the Belohnungstafel, then Erst – Dann, then the Countdown.
    expect(CHART_KINDS.map((kind) => kind.id)).toEqual(["plan", "board", "collect", "first-then", "countdown"]);
    for (const kind of CHART_KINDS) for (const language of APP_LANGUAGES) expect(kind.label[language], `${kind.id} ${language}`).toBeTruthy();
    const start = defaultDraft("de");
    if (start.type !== "plan") throw new Error("Mein Tag is a plan");
    const named: typeof start = { type: "plan", plan: { ...start.plan, childName: "Lena", theme: "meer", reward: rewardFromCatalog("spielplatz") } };
    for (const kind of CHART_KINDS) {
      const made = draftOfKind(kind.id, named, "de");
      expect(kindOf(made), kind.id).toBe(kind.id);
      const chart = made.type === "board" ? made.board : made.plan;
      expect([chart.childName, chart.theme, chart.reward?.catalog], kind.id).toEqual(["Lena", "meer", "spielplatz"]);
      // From each kind back to every other.
      for (const back of CHART_KINDS) expect(kindOf(draftOfKind(back.id, made, "de")), `${kind.id} → ${back.id}`).toBe(back.id);
    }
  });

  // User request, 4 December 2026: a Zeitraum picked never turns the chart into another kind – each kind offers only
  // the spans that fit it, a Countdown its own three (hours, a week, a month) and no other.
  test("each kind offers only its own Zeiträume, and picking one never changes the kind", () => {
    const start = defaultDraft("de");
    for (const kind of CHART_KINDS) {
      const draft = draftOfKind(kind.id, start, "de");
      const spans = spansOf(draft);
      if (kind.id === "countdown") expect(spans.map((span) => span.id)).toEqual(["wait-hours", "wait-week", "wait-month"]);
      else
        expect(
          spans.some((span) => span.id === "countdown" || span.id.startsWith("wait-")),
          kind.id,
        ).toBe(false);
      if (kind.id === "collect" || kind.id === "first-then") expect(spans, kind.id).toEqual([]);
      for (const span of spans) {
        if (span.id.startsWith("wait-")) continue;
        expect(kindOf(draftInSpan(span, draft, "de")), `${kind.id} in ${span.id}`).toBe(kind.id);
      }
      for (const language of APP_LANGUAGES) for (const span of spans) expect(span.label[language], `${span.id} ${language}`).toBeTruthy();
    }
  });

  // „Ohne Belohnung“ is a choice like any reward: a Belohnungstafel without one, turned into a Zeitplan or a Countdown
  // and back, came back with the ice cream (code review, December 2026).
  test("a Zeitplan taken after looking at a kind without times of day has all three, with their windows", () => {
    for (const between of ["countdown", "first-then", "collect"] as const) {
      const back = draftOfKind("plan", draftOfKind(between, defaultDraft("de"), "de"), "de");
      if (back.type !== "plan") throw new Error(between);
      expect(back.plan.dayParts, between).toEqual(["morning", "noon", "evening"]);
      expect(back.plan.signs, between).toBe(NEW_SIGN_SET);
    }
  });

  test("switching the kind keeps „Ohne Belohnung“ and brings the ice cream only where none was ever chosen", () => {
    const start = defaultDraft("de");
    if (start.type !== "plan") throw new Error("Mein Tag is a plan");
    const none: typeof start = { type: "plan", plan: { ...start.plan, reward: null } };
    for (const between of ["plan", "countdown"] as const) {
      const back = draftOfKind("board", draftOfKind(between, none, "de"), "de");
      expect(back.type === "plan" ? back.plan.reward : back.board.reward, between).toBeNull();
    }
    // A Zeitplan that never had a reward (none stored).
    const never = withCounter({ ...start.plan, reward: undefined }, 0);
    const made = draftOfKind("board", { type: "plan", plan: never }, "de");
    expect(made.type === "plan" ? made.plan.reward?.catalog : undefined).toBe(DEFAULT_REWARD);
  });

  // Making a chart is about the current period, and its steps show no ‹ ›: a day looked back at while using the chart
  // was printed and edited unseen, while the print said the day on screen is printed (code review, December 2026).
  test("the make world shows and prints the current period, whatever day was looked at before", () => {
    const page = readFileSync("src/games/rewards/RewardsGame.tsx", "utf8");
    expect(page).toContain("const shift = step ? 0 : back;");
    expect(page).not.toMatch(/boardShift\(board, today, -back\)|getDate\(\) \+ \(plan && plan\.view !== "week" \? -back/);
  });

  // While a chart is made nothing is today, and nothing lies ahead either: the later days' rings were faded on the
  // sheet being made (code review, December 2026).
  test("a board being made fades no later days", () => {
    const sheet = readFileSync("src/games/rewards/BoardSheet.tsx", "utf8");
    expect(sheet).toContain('!editing && dayKey(day) > dayKey(today) ? "future"');
    expect(sheet).toMatch(/<DayCards [^>]*editing=\{editing\}/);
  });

  test("the Vorlagen gallery is gone, and the shelf's router state opens the editor", () => {
    for (const file of ["Gallery.tsx", "PlanGallery.tsx"]) expect(existsSync(`src/games/rewards/${file}`), file).toBe(false);
    const page = readFileSync("src/games/rewards/RewardsGame.tsx", "utf8");
    expect(page).not.toMatch(/Vorlagen|rw-side|rw-templates/);
    expect(opensEditor(OPEN_EDITOR)).toBe(true);
    for (const state of [null, undefined, {}, { editor: "yes" }, "editor"]) expect(opensEditor(state)).toBe(false);
    // The shelf imports it: it must not pull the page's code into the home page's chunk.
    expect(readFileSync("src/games/rewards/openEditor.ts", "utf8")).not.toMatch(/^import /m);
  });

  // A week that counts stars looked like a Belohnungstafel before the charts were made one (user feedback, November
  // 2026): the same tasks every day, a row each – never the Kita's Wochenplan with other cards each day.
  test("the week with a Zähler is a reward chart's week: the same tasks every day", () => {
    const week = SPANS.find((span) => span.id === "week");
    if (!week) throw new Error("no week");
    const moved = draftInSpan(week, defaultDraft("de"), "de");
    if (moved.type !== "plan") throw new Error("a week is a plan");
    expect(moved.plan.same).toBe(true);
    expect(moved.plan.days[0].map((step) => step.catalog)).toEqual(TEMPLATES.find((tpl) => tpl.id === "woche")?.tasks ?? []);
  });

  // The wizard asks for the view before the Vorlage and shows only that view's: each needs one besides „Leer anfangen“
  // (a board's views are checked with the ready-made boards).
  test("every view of a plan has a Vorlage", () => {
    for (const view of PLAN_VIEWS)
      expect(
        PLAN_TEMPLATES.some((tpl) => tpl.view === view.id),
        view.id,
      ).toBe(true);
  });

  test("the home menu has one card for both, and /tagesplan/ and /wie-lange-warten/ are other addresses of it", () => {
    const games = CATEGORIES.flatMap((category) => category.games);
    expect(games.find((game) => game.href === "/belohnungstafel/")?.also).toEqual(["/tagesplan/", "/wie-lange-warten/"]);
    expect(games.some((game) => game.href === "/tagesplan/")).toBe(false);
  });
});

describe("pictures in place of the emoji", () => {
  test("every catalogue task, plan card, reward and mark has its picture, and a line-art twin for grey prints", () => {
    for (const entry of [...TASKS, ...ACTIVITIES]) {
      const item = { emoji: entry.emoji, catalog: entry.id };
      expect(itemPicture(item, "task"), entry.id).toBeDefined();
      expect(itemPicture(item, "task", true), entry.id).toBeDefined();
    }
    for (const reward of REWARDS) {
      const item = { emoji: reward.emoji, catalog: reward.id };
      expect(itemPicture(item, "reward"), reward.id).toBeDefined();
      expect(itemPicture(item, "reward", true), reward.id).toBeDefined();
    }
    for (const mark of MARKS) expect(markPicture(mark), mark.id).toBeDefined();
    for (const name of ["fest", "stern-halten", ...THEMES.map((theme) => `streifen-${theme.id}`)]) expect(picture(name), name).toBeDefined();
  });

  test("a task, card or reward keeps the emoji a grown-up picked or typed instead of the catalogue's", () => {
    expect(itemPicture({ emoji: "🦷", catalog: "zaehne" }, "task")).toBeUndefined();
    expect(itemPicture({ emoji: "⭐" }, "task")).toBeUndefined();
    expect(itemPicture({ emoji: "🎈", catalog: "zoo" }, "reward")).toBeUndefined();
    // Spielplatz is a reward and a plan card: each finds its own picture.
    expect(itemPicture({ emoji: "🛝", catalog: "spielplatz" }, "task")).not.toBe(itemPicture({ emoji: "🛝", catalog: "spielplatz" }, "reward"));
  });
});

// Belohnungstafel and Zeitplan are two books on the shelf (user feedback, November 2026): each address opens its own
// kind, and where none of it is made yet, the wizard on that kind – never just the other kind's chart.
test("each address opens its own kind, or the wizard on it", () => {
  expect(pageStart("board", { board: true, plan: true })).toEqual({ type: "board", wizard: false });
  expect(pageStart("plan", { board: true, plan: true })).toEqual({ type: "plan", wizard: false });
  expect(pageStart("board", { board: false, plan: true })).toEqual({ type: "plan", wizard: true });
  expect(pageStart("plan", { board: true, plan: false })).toEqual({ type: "board", wizard: true });
  expect(pageStart("board", { board: false, plan: false })).toEqual({ type: "board", wizard: true });
});

test("the print instructions link the user's stickers and Velcro dots", () => {
  expect(STICKER_EXAMPLE).toContain("amazon.de/dp/B0FN3HCT7Y");
  expect(VELCRO_EXAMPLE).toContain("amazon.de/s?k=klettpunkte+selbstklebend");
  const source = (file: string) => readFileSync(`${import.meta.dir}/${file}`, "utf8");
  // The board's A4 note names stickers and, with the picture cards, Velcro dots; the guide's Velcro step and the plan's note Velcro.
  expect(source("PrintPanel.tsx")).toContain("<StickerLink />");
  for (const file of ["PrintPanel.tsx", "PrintGuide.tsx", "PlanPrint.tsx"]) expect(source(file)).toContain("<VelcroLink />");
});

// A shop is the visitor's country's (user request, 5 December 2026: „Link zu Amazon dieses Landes für die Suche“), and no
// print text names a photo service of one country: grown-ups pick where they print.
test("shop links go to the visitor's country's store, and no text names a photo service", () => {
  expect(amazonStore(["de-AT", "en"], "en")).toBe("amazon.de");
  expect(amazonStore(["en-GB"], "en")).toBe("amazon.co.uk");
  expect(amazonStore(["en"], "en")).toBe("amazon.com");
  expect(amazonStore(["hi-IN"], "hi")).toBe("amazon.in");
  expect(amazonStore(["ru-RU"], "ru")).toBeUndefined();
  expect(amazonStore(["zh-CN"], "zh")).toBeUndefined();
  expect(amazonSearch("amazon.co.uk", QUERIES.marker)).toBe("https://www.amazon.co.uk/s?k=whiteboard+markers");
  for (const file of ["PrintPanel.tsx", "PhotoPrint.tsx", "PlanPrint.tsx", "PosterPrint.tsx", "PrintSteps.tsx"]) {
    const text = readFileSync(`${import.meta.dir}/${file}`, "utf8");
    for (const shop of ["Rossmann", "CEWE", "Pixum", "Müller", "dm-"]) expect(text).not.toContain(shop);
    expect(text).not.toMatch(/\bdm\b/);
  }
});

describe("the black-and-white print to colour in is advertised", () => {
  // Every picture has a `-linie` twin drawn for colouring in: a strength few charts have, so it is named where
  // grown-ups decide – the search texts, the print step's A4 choice and the print panel (CLAUDE.md, Rules).
  test("both search entries name it, in German and English", async () => {
    const { SEO_TEXTS } = await import("@/content/seo.de");
    const { SEO_EN } = await import("@/content/seo.en");
    for (const path of ["/belohnungstafel/", "/tagesplan/"]) {
      const de = SEO_TEXTS.find((page) => page.path === path);
      expect(`${de?.description} ${de?.text}`, path).toMatch(/Ausmal/);
      expect(de?.text, path).toMatch(/schwarz-weiß/i);
      const en = SEO_EN.pages[path];
      expect(`${en?.description} ${en?.text}`, path).toMatch(/colou?r(ing)? (in|page)|to color/);
      expect(en?.text, path).toMatch(/black and white/);
    }
  });

  test("the print panels name it", () => {
    const panel = readFileSync(new URL("./PrintPanel.tsx", import.meta.url), "utf8");
    expect(panel).toContain("Schwarz-weiß zum Ausmalen");
    expect(readFileSync(new URL("./PlanPrint.tsx", import.meta.url), "utf8")).toContain("<InkChoice");
  });
});

describe("the editor's windows and sheet (user request, 27 November 2026)", () => {
  const editor = readFileSync(new URL("./ChartEditor.tsx", import.meta.url), "utf8");
  const sheet = readFileSync(new URL("./PlanSheet.tsx", import.meta.url), "utf8");

  test("a window of pictures is one list with a search, wide, with no headings or notes splitting it", () => {
    for (const gone of ["Tauschen gegen", "Rituale – mit Worten", "Bilder für den Tag", "rw-own-photo-note", "OWN_PHOTO"]) expect(editor).not.toContain(gone);
    // Every window listing pictures to pick goes through the one list, and is a wide one.
    for (const dialog of ["CardDialog", "AddDialog", "RewardDialog", "TaskDialog", "BigDayDialog"]) {
      const body = editor.slice(editor.indexOf(`function ${dialog}(`));
      const own = body.slice(0, body.indexOf("\nfunction ", 1));
      expect(own).toMatch(/<EditDialog[\s\S]*?\swide[\s>]/);
      expect(own).toMatch(/<(PickGrid|CardPicks)\b/);
    }
    expect(editor).toContain('className="rw-pick-search"');
  });

  test("the first card carries ＋ on both sides, the others only after them", () => {
    expect(sheet).toContain('first ? ["before", "after"] : ["after"]');
  });

  test("swap and delete on the sheet are rounds without words (user feedback, 6 December 2026)", () => {
    for (const file of ["PlanSheet.tsx", "BoardSheet.tsx", "ChildPhoto.tsx", "SheetAction.tsx"]) {
      const text = readFileSync(new URL(`./${file}`, import.meta.url), "utf8");
      const actions = [...text.matchAll(/<SheetAction\b[^>]*?act="(delete|swap)"[\s\S]*?\/>/g)].map((m) => m[0]);
      for (const action of actions) expect(action, `${file}: ${action.slice(0, 80)}`).toMatch(/\sbare\s/);
    }
  });

  test("the edit view keeps the print view's layout: the controls take no room of their own (user request, 6 December 2026)", () => {
    const css = readFileSync(new URL("./planner.css", import.meta.url), "utf8");
    // The ＋ between a line's cards is an item of no width, and no rule spreads the cards apart while a plan is made.
    expect(css).toMatch(/\n\.pl-gap \{[^}]*width: 0;/);
    expect(css).not.toContain("--pl-insert-room: ");
    expect(css).not.toMatch(/\.pl-editing \.pl-steps \{/);
    expect(sheet).toContain("pl-gap-grid");
    // The board's task strip and a collecting board's „＋ Noch ein Weg“ stand in the sheet's head, not above the sheet.
    const board = readFileSync(new URL("./BoardSheet.tsx", import.meta.url), "utf8");
    const header = board.slice(board.indexOf("<header"), board.indexOf("</header>"));
    expect(header).toContain("<EditTasks");
    expect(header).toContain("<WayAdd");
  });

  test("the editor never shows stars in the circles", () => {
    expect(editor).toContain("ticks={undefined}");
    expect(editor).toContain("stars={undefined}");
  });
});

describe("the editor's boxes and the page's two actions (user request, 1 December 2026)", () => {
  const editor = readFileSync(new URL("./ChartEditor.tsx", import.meta.url), "utf8");
  const page = readFileSync(new URL("./RewardsGame.tsx", import.meta.url), "utf8");
  const top = editor.slice(editor.indexOf('{stage === "edit" ? ('), editor.indexOf("className={`rw-sheet-dock"));

  // „Stil“ is a step of its own after „Bearbeiten“ (user request, 6 December 2026), never a box beside the chart's.
  // The kind and the Zeitraum are the wizard's questions for a chart made too (user request, 7
  // December 2026): the step „Bearbeiten“ never offers them again, as tabs on its box or in it.
  test("the chart's box holds only its options, and the colours and frame are in the step „Stil“", () => {
    const at = (text: string) => {
      const i = top.indexOf(text);
      expect(i).toBeGreaterThan(-1);
      return i;
    };
    expect(at('className="rw-box-body"')).toBeLessThan(at('className="rw-options"'));
    expect(at('className="rw-options"')).toBeLessThan(at("rw-box rw-box-style"));
    for (const gone of ["rw-chart-kinds", "rw-spans", "onKind", "making"]) expect(editor).not.toContain(gone);
    // The „Darstellung“ is a row of „Stil“ (user request, 7 December 2026), never in the chart's box.
    expect(top.slice(0, top.indexOf("rw-box rw-box-style"))).not.toContain("{t(DISPLAY)}");
    // The Tageszeiten are changed on the sheet (🗑️ on a part, „＋ Mittag“ in its place), never chosen in the band (user
    // request, 6 December 2026).
    for (const gone of ["DAY_PARTS_CHOICES", "PartsPic", "{parts && ("]) expect(editor).not.toContain(gone);
    expect(top).not.toContain("rw-setup");
    // Arrow or card is chosen in „Drucken“, never while editing (user request, 2 December 2026).
    expect(top).not.toContain("NOW_WAYS");
    expect(at("rw-box rw-box-style")).toBeLessThan(at("THEMES.map"));
    expect(at("THEMES.map")).toBeLessThan(at("SHEET_FRAMES.map"));
  });

  test("printing and deleting are not the editor's: no old view switch, no note on how to change, no delete in the edit bar", () => {
    expect(editor.indexOf('className="rw-edit-bar"')).toBeGreaterThan(-1);
    for (const gone of ["ViewSwitch", "printView", "rw-wysiwyg", "rw-remove-chart", "onRemove?: () => void"]) expect(editor).not.toContain(gone);
  });

  // User request, 4 December 2026: while looks are tried one wants to judge the paper, not the editor round it.
  test("a tap on a style shows the print view until „Bearbeiten“, a tap on the sheet or another choice", () => {
    const style = top.slice(top.indexOf("rw-box rw-box-style"));
    for (const choice of ["theme: theme.id", "frame: frame.id", "ground: ground.id"])
      expect(style).toContain(`onClick={() => styled(withChart(draft, { ${choice}`);
    expect(editor).toContain("const setPhotoStyle = (style: PhotoStyle) => {\n    showProof();");
    expect(top).toContain("onClickCapture={() => setProof(false)}");
    // In „Stil“, always the print view, a tap on the sheet goes back to the step „Bearbeiten“ (user request, 7 December 2026).
    expect(editor).toContain('if (proof) return stage === "style" ? onEdit?.() : setProof(false);');
    expect(editor).toContain("look={lookOn(proof ? PLAN_PROOF : PLAN_SCREEN, paper)}");
    expect(editor).toContain("look={proof ? BOARD_PROOF : SCREEN_LOOK}");
    expect(editor).toMatch(/const PLAN_PROOF: PlanLook = \{ print: true, color: true \}/);
  });

  // User feedback, 4 December 2026: a colour's swatch shows its one representative colour, not paper, ink and fields.
  test("a colour's swatch is its main colour alone", () => {
    expect(top).toContain("style={{ background: theme.main }}");
  });

  // User request, 6 December 2026: „default Rahmen … Aufgeklebt“, „default Hintergrund …“ (the jungle, with the
  // windows as the times of day's signs, since 17 December 2026), and „nicht
  // jeder Typ hat andere Defaults von Stil“.
  test("every new chart, of every kind and view, starts in the one default style and keeps the whole style through every Zeitraum", () => {
    expect([DEFAULT_THEME, DEFAULT_SHEET_FRAME, DEFAULT_SHEET_GROUND]).toEqual(["sonne", "taped", "jungle"]);
    expect(SHEET_FRAMES.slice(0, 3).map((frame) => frame.id)).toEqual(["taped", "none", "line"]);
    const first = defaultDraft("de");
    const fresh: Draft[] = [first, ...CHART_KINDS.map((kind) => draftOfKind(kind.id, first, "de"))];
    fresh.push(
      ...[
        ...TEMPLATES.map((tpl) => ({ type: "board", board: boardFromTemplate(tpl) }) as const),
        ...PLAN_TEMPLATES.map((tpl) => ({ type: "plan", plan: planFromTemplate(tpl) }) as const),
      ],
    );
    for (const draft of fresh) {
      const chart = draft.type === "plan" ? draft.plan : draft.board;
      expect([chart.theme, chart.frame, chart.ground, chart.signs], chart.template).toEqual([
        DEFAULT_THEME,
        DEFAULT_SHEET_FRAME,
        DEFAULT_SHEET_GROUND,
        NEW_SIGN_SET,
      ]);
    }
    const styled: Draft = first.type === "plan" ? { type: "plan", plan: { ...first.plan, theme: "meer", frame: "taped", ground: "clouds" } } : first;
    for (const span of SPANS) {
      const made = draftInSpan(span, styled, "de");
      const chart = made.type === "plan" ? made.plan : made.board;
      expect([chart.theme, chart.frame, chart.ground], span.id).toEqual(["meer", "taped", "clouds"]);
    }
  });

  // While a chart is changed it is the wizard's, and the tabs with their 🗑️ fold away behind „Abbrechen“ (7 December 2026).
  test("a chart is deleted on its tab, never while it is changed", () => {
    expect(page).toContain('{world === "list" && (');
    expect(page.match(/<ChartTab\s/g)?.length).toBe(2);
    expect(page).not.toContain("onRemove=");
  });

  // User feedback, 17 December 2026: every plan was called „Mein Tag“ with the same emoji, whatever its heading, since
  // the list took both from the ready-made chart it was made from.
  test("a chart in the list is called what stands on its sheet and shows that sheet, small", () => {
    expect(page).toContain("toldApart([...boards.boards.map(boardTitle), ...allPlans.map(planTitle)])");
    expect(page).not.toMatch(/TEMPLATES|\.emoji/);
    const tab = readFileSync(new URL("./ChartTab.tsx", import.meta.url), "utf8");
    expect(tab).toContain("<PlanSheet plan={plan}");
    expect(tab).toContain("<BoardSheet board={board}");
    expect(toldApart(["Mein Tag", "Oma", "Mein Tag", "Mein Tag"])).toEqual(["Mein Tag", "Oma", "Mein Tag (2)", "Mein Tag (3)"]);
    expect(toldApart(["Mein Tag", "Mein Tag", "Mein Tag (2)"])).toEqual(["Mein Tag", "Mein Tag (3)", "Mein Tag (2)"]);
  });

  // The worlds on one switch (user request, 3 December 2026, replacing the three modes): „Am Bildschirm“ to use the
  // chart, „Bearbeiten“ to make it (named so since 5 December 2026) – the editor, then one question at a time – and
  // „Drucken“, the same steps from the first question about paper (6 December 2026), shown as drawn signs only; since
  // 7 December 2026 (user request) „Alle Pläne“ first, the list of every chart with „＋ Neu“ and ‹ Heute ›, the switch
  // clipped at the top left beside ✕ where „Tafeln & Optionen“ and „Abbrechen“ were.
  test("the page has four worlds, „Alle Pläne“, „Am Bildschirm“, „Bearbeiten“ and „Drucken“, and making goes one question at a time", () => {
    const parts = readFileSync(new URL("./pageParts.tsx", import.meta.url), "utf8");
    expect(PAGE_WORLDS.map((w) => w.id)).toEqual(["list", "use", "make", "print"]);
    expect(PAGE_WORLDS[0].label.de).toBe("Alle Pläne");
    expect(PAGE_WORLDS[2].label.de).toBe("Bearbeiten");
    expect(PAGE_WORLDS[3].label.de).toBe("Drucken");
    expect(parts).toContain('export const DESIGN: Localized = { de: "Bearbeiten"');
    expect(page).toContain('<div className="rw-world-dock">\n            <WorldSwitch');
    expect(page.match(/<WorldSwitch/g)?.length).toBe(1);
    // Signs only: the switch writes no name or line beside them, both are its tooltip and label.
    const worldSwitch = parts.slice(parts.indexOf("export function WorldSwitch"), parts.indexOf("export function Pick"));
    expect(worldSwitch).toContain("aria-label={t(w.label)}");
    expect(worldSwitch).not.toMatch(/>\s*\{t\(w\.(label|hint)\)\}/);
    // „Bearbeiten“ starts the wizard on the chart at its step „Bearbeiten“ (user request, 7 December 2026), „Drucken“
    // at „print or on screen?“ with „Drucken“ picked.
    expect(page).toContain('if (to === "make") openEdit();');
    expect(page).toContain('const openEdit = (at: Stage = "edit") => {');
    expect(page).toContain('goStep("output");\n      setPrintFirst(true);');
    expect(page).toContain("printing={printFirst}");
    // The way to earlier days stands in the tabs' row, not in a row of its own.
    const topbar = page.slice(page.indexOf('<div className="rw-topbar">'), page.indexOf("{/* The stepper with"));
    for (const part of ["<DayNav", "<PeriodNav", 'className="rw-boards"']) expect(topbar).toContain(part);
    expect(page).toContain("<StepRow");
    expect(page).not.toMatch(/de: "Gestalten"/);
    for (const w of PAGE_WORLDS) for (const text of [w.label, w.hint]) expect(Object.keys(text).sort()).toEqual(["ar", "de", "en", "es", "hi", "ru", "zh"]);
    // The content, then its style, then print or on screen (asking at once where the sheet is printed), fixed or
    // swappable, where the cards to cut out are printed – the preview last. No step „Extras“ before it: its tiles
    // stand in „Drucken“ (user request, 17 December 2026).
    expect(makeSteps(true, true)).toEqual(["edit", "style", "output", "way", "medium", "print", "guide"]);
    expect(makeSteps(true, false)).toEqual(["edit", "style", "output", "way", "print", "guide"]);
    expect(makeSteps(false, false)).toEqual(["edit", "style", "output", "print", "guide"]);
    // A step a choice took away shows the next one there is.
    expect(nextStepIn(makeSteps(true, false), "medium")).toBe("print");
    expect(nextStepIn(makeSteps(false, false), "way")).toBe("print");
    // Rückblick, Urkunde and ‹ › belong to the list of charts, never to their making or printing.
    expect(page).toContain('const world: PageWorld = wizard ? "make" : shownStep ? "print" : listOpen ? "list" : "use";');
    const list = page.slice(page.indexOf('{world === "list" && ('), page.indexOf("{/* The stepper with"));
    for (const part of ['className="rw-topbar-tools"', "<DayNav", "<PeriodNav", "(review || certificate) && ("]) expect(list).toContain(part);
  });

  test("arrow, card, stickers or pen are picked on the print step's tiles, drawn as what they make, and the arrow still printed to cut out", () => {
    const steps = readFileSync(new URL("./PrintSteps.tsx", import.meta.url), "utf8");
    // The circles' count is set by ▼ ▲ for the whole sheet (user request, 4 December 2026), never per card.
    expect(steps).toContain("<FieldCount");
    const print = readFileSync(new URL("./PlanPrint.tsx", import.meta.url), "utf8");
    expect(print).toContain("<CutArrow");
    expect(print).toContain("const arrow = printsArrow(plan) && !fields;");
  });

  // A Zeitplan counts nothing: „Belohnungsfeld hinzufügen“ is a Belohnungstafel's alone (user request, 4 December 2026).
  test("only a counting plan's card offers its first star field", () => {
    const sheet = readFileSync(new URL("./PlanSheet.tsx", import.meta.url), "utf8");
    // A card without stars draws its circles' room (and so the placeholder) only on a counting plan.
    expect(sheet).toContain("const rings = !fields && (stars > 0 || counts);");
    expect(sheet).toContain("const add = !!edit && stars === 0;");
  });
});

describe("examples while a chart is made (user request, 1 December 2026)", () => {
  const source = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");

  test("never on paper: the sheets show them only while editing, which a print never is", () => {
    for (const file of ["./BoardSheet.tsx", "./PlanSheet.tsx"]) expect(source(file)).toContain("const editing = edit && !look.print");
    expect(source("./ChildPhoto.tsx")).toContain("return editing ? <ExamplePortrait");
    expect(source("./SheetTitle.tsx")).toContain("editing && !mark && <GhostNote />");
    // Only the struck printer in its corner, no words (user request, 2 December 2026: the slip hid the placeholder).
    expect(source("./SheetAction.tsx")).not.toContain("NOT_PRINTED:");
  });

  test("no „Heute“, no past and no moons while a week is made: what is made is printed", () => {
    expect(source("./PlanSheet.tsx")).toContain("const live = !look.print && !edit;");
    expect(source("./BoardSheet.tsx")).toContain("const isToday = (d: Date) => !look.print && !editing && dayKey(d) === todayKey;");
  });

  test("Saturday and Sunday are set apart, and the day names are short or whole", () => {
    expect(isWeekend(5) && isWeekend(6) && !isWeekend(4)).toBe(true);
    for (const language of ["de", "en", "zh", "hi", "es", "ar", "ru"] as const) {
      expect(DAY_NAMES_LONG[language]).toHaveLength(7);
      expect(dayNamesIn(undefined)[language]).toEqual(DAY_NAMES[language]);
    }
    expect(source("./rewards.css")).toContain(".rw-weekend");
  });

  test("„Ohne Belohnung“ is printed too: Tapsi in confetti stands in the reward's field, no example reward any more (user request, 4 December 2026)", () => {
    expect(source("./catalog.ts")).not.toContain("EXAMPLE_REWARD");
    expect(source("./BoardSheet.tsx")).toContain(": <PartyPic lines={grey} />}");
    expect(source("./PlanSheet.tsx")).toContain(": <PartyPic lines={lines} />}");
    // The plan's goal stands whenever the plan counts, with or without a reward.
    expect(source("./PlanSheet.tsx")).toContain(`{props.counts && plan.view !== "countdown" && !bands && <PlanGoal`);
    expect(source("./PlanSheet.tsx")).toContain("{counts && reward?.band === at && (");
    // Its line-art twin is made or waits in the queue; until then the colour picture is greyed.
    expect(existsSync(new URL("./bilder/fest-linie.webp", import.meta.url)) || FEST_LINE_QUEUE.some((p) => p.id === "fest-linie")).toBe(true);
  });

  test("the reward's field has looks of its own, set apart from the cards, chosen on the field (user requests, 4 and 5 December 2026)", () => {
    const css = source("./rewards.css");
    expect(REWARD_FRAMES[0].id).toBe("gift");
    for (const frame of REWARD_FRAMES) {
      const { label } = frame;
      expect(label.en && label.de && label.zh && label.hi && label.es && label.ar && label.ru, frame.id).toBeTruthy();
      expect(prizeClass(frame.id)).toBe(` rw-prize rw-prize-${frame.id}`);
      if (frame.id !== "card") expect(css).toContain(`.rw-reward.rw-prize-${frame.id}`);
    }
    expect(prizeClass(undefined)).toBe(prizeClass("gift"));
    // One look for both sheets, chosen by the brush on the reward itself, in a window drawing each look as it will
    // stand on the sheet – never a row in „Stil“ (one place for each change).
    expect(source("./BoardSheet.tsx")).toContain("prizeClass(board.rewardFrame)");
    expect(source("./PlanSheet.tsx")).toContain("prizeClass(plan.rewardFrame)");
    expect(source("./SheetAction.tsx")).toContain(`act="look" bare side="left" ask={t(CHANGE_REWARD_LOOK)} data={{ "data-edit": "reward-look" }}`);
    const editor = source("./ChartEditor.tsx");
    expect(editor).toContain(`edit === "reward-look"`);
    const dialog = editor.slice(editor.indexOf("function RewardLookDialog"));
    expect(dialog.indexOf("REWARD_FRAMES.map")).toBeGreaterThan(0);
    expect(dialog.slice(0, dialog.indexOf("\n}\n"))).toContain("<PrizeBack frame={frame.id} />");
    expect(editor.match(/REWARD_FRAMES\.map/g)?.length).toBe(1);
    // The drawn parts' classes are prefixed apart from the data classes, which they once restyled.
    expect(source("./RewardField.tsx")).not.toMatch(/className="rw-prize/);
  });

  test("the rosette keeps every petal inside its viewBox (user feedback, 5 December 2026: cut off at its edges)", () => {
    const field = source("./RewardField.tsx");
    const [x, y, w, h] = (field.match(/className="rw-pz-badge" viewBox="([^"]+)"/)?.[1] ?? "").split(" ").map(Number);
    // The petals: r=7 round a round of 24 about (30, 30), each with a line of 1 (half of it outside).
    const reach = 24 + 7 + 0.5;
    expect(x).toBeLessThanOrEqual(30 - reach);
    expect(y).toBeLessThanOrEqual(30 - reach);
    expect(x + w).toBeGreaterThanOrEqual(30 + reach);
    // The ribbon tails reach down to y = 77.
    expect(y + h).toBeGreaterThanOrEqual(77.5);
    expect(field).toContain("cx: 30 + Math.cos(a) * 24, cy: 30 + Math.sin(a) * 24");
    expect(field).toContain("r={7}");
  });

  test("each frame of the „Stil“ box has its class and its look", () => {
    const css = source("./rewards.css");
    for (const frame of SHEET_FRAMES) {
      expect(frameClass(frame.id)).toBe(frame.id === "line" ? "" : ` rw-frame-${frame.id}`);
      if (frame.id !== "line") expect(css).toContain(`.rw-sheet.rw-frame-${frame.id} {`);
      expect(frame.label.en && frame.label.de && frame.label.zh && frame.label.hi && frame.label.es && frame.label.ar && frame.label.ru).toBeTruthy();
    }
  });

  test("each painted ground of „Stil“ has seven names and its two pictures, made or queued", () => {
    const queued = new Set(SHEET_GROUND_QUEUE.map((entry) => entry.id));
    expect(SHEET_GROUNDS[0].id).toBe("none");
    for (const ground of SHEET_GROUNDS) {
      const { label } = ground;
      expect(label.en && label.de && label.zh && label.hi && label.es && label.ar && label.ru, ground.id).toBeTruthy();
      for (const text of [label.zh, label.hi, label.ar, label.ru]) expect(text, ground.id).not.toMatch(/[A-Za-z]/);
      if (ground.id === "none" || ground.drawn) continue;
      // Each made one has its close cut for the button (user feedback, 5 December 2026: the shrunken sheets were unrecognisable).
      if (ground.id === "sunny" || picture(`grund-${ground.id}`)) expect(picture(`grund-${ground.id}-klein`), ground.id).toBeDefined();
      for (const name of [`grund-${ground.id}`, `grund-${ground.id}-hoch`]) expect(!!picture(name) || queued.has(name), name).toBe(true);
    }
    // Both sheets draw the ground behind everything on them, and the editor offers it in „Stil“ after the frames.
    for (const sheet of ["./PlanSheet.tsx", "./BoardSheet.tsx"]) expect(source(sheet)).toMatch(/groundClass\(\w+\.ground\)[\s\S]*<SheetGround ground=/);
    const editor = source("./ChartEditor.tsx");
    expect(editor.indexOf("SHEET_FRAMES.map")).toBeLessThan(editor.indexOf("groundsOffered().map"));
  });
});

// „＋ Neu“ is a wizard (user request, 6 December 2026): first the kind, then – only where the kind has views of its own –
// the view, and then the editor. The first question always shows the kind picked below its cards and goes on by
// „Weiter“, and so does the view's (user request, 6 December 2026).
describe("the wizard asks the kind, then the view, each with a preview", () => {
  const wizard = readFileSync("src/games/rewards/Wizard.tsx", "utf8");

  test("the view picked is the chart's span and keeps its kind, a Countdown's too", () => {
    for (const kind of CHART_KINDS) {
      const draft = draftOfKind(kind.id, defaultDraft("de"), "de");
      for (const span of spansOf(draft)) {
        const made = draftWithSpan(span, draft, "de");
        expect(spanOf(made), `${kind.id} in ${span.id}`).toBe(span.id);
        expect(kindOf(made), `${kind.id} in ${span.id}`).toBe(kind.id);
      }
    }
  });

  test("the questions come in order, the view only where the kind has some, and each answer has its preview", () => {
    expect(wizard).toContain('type Stage = "kind" | "span" | "edit" | "style";');
    expect(wizard).toContain('go(madeSpans.length ? "span" : "edit"');
    expect(wizard).toContain("CHART_KINDS.filter((choice) => allKinds || FIRST_KINDS.includes(choice.id)).map(");
    expect(wizard).toContain("spans.map(");
    // The stepper names the view's step only where the kind has views.
    expect(wizard).toContain('...(spans.length > 0 ? (["span"] as const) : [])');
    // The preview is the print view's sheet, of the very chart the answer makes.
    expect(wizard).toContain('const ofChosenKind = stage === "kind" && chosen ? ofKind(chosen) : draft;');
    expect(wizard).toContain('const shown = stage === "span" && span ? toSpan(span, draft, language) : ofChosenKind;');
    expect(wizard).toContain("look={lookOn(PLAN_PROOF, paper)}");
    expect(wizard).toContain("look={BOARD_PROOF}");
    // No magnifier: both questions' previews always stand below their cards, a tap only picks, „Weiter“ goes on.
    expect(wizard).not.toContain("onPeek");
    expect(wizard).not.toContain("EditDialog");
    expect(wizard).toMatch(/onClick=\{\(\) => \{\s*setChosen\(choice\.id\);\s*setAnswered\(\{ kind: true \}\);\s*\}\}/);
    expect(wizard).toMatch(/onClick=\{\(\) => \{\s*setChosenSpan\(s\.id\);\s*setAnswered\(/);
    expect(wizard.match(/<ChoiceShown\s/g)).toHaveLength(2);
    expect(wizard).toMatch(/if \(stage === "kind" && next !== "kind"\) \{\s*if \(chosen\) pickKind\(chosen\);/);
  });

  // User request, 17 December 2026: „beim ersten Schritt, wenn man neu anlegt, soll nichts ausgewählt sein … erst dann
  // taucht unten die Vorschau auf“, and „Sammeln“, „Erst – Dann“ and „Wie lange warten?“ „hinter einen ‚mehr‘ versteckt“.
  test("a new chart starts with nothing picked and no preview, two kinds shown and the others behind „Mehr“", () => {
    const row = (props: Partial<Parameters<typeof Wizard>[0]> = {}) =>
      renderToStaticMarkup(createElement(Wizard, { paperOf: () => a4Paper("plan", "landscape"), onDone: () => {}, onKeep: () => {}, ...props }));
    const fresh = row();
    expect(fresh.match(/class="rw-option"/g)).toHaveLength(2);
    expect(fresh).not.toContain('aria-pressed="true"');
    expect(fresh).not.toContain("rw-wiz-preview");
    expect(fresh).toContain("rw-kinds-more");
    expect(fresh.match(/<button[^>]*class="rw-step-next"[^>]*>/)?.[0]).toContain("disabled");
    // A chart made from behind „Mehr“, back on „Art“: all five, its own picked, with its preview.
    const collect = row({ chart: draftOfKind("collect", defaultDraft("de"), "de"), at: "kind" });
    expect(collect.match(/class="rw-option"/g)).toHaveLength(CHART_KINDS.length);
    expect(collect.match(/class="rw-option" aria-pressed="true"/g)).toHaveLength(1);
    expect(collect).toContain("rw-wiz-preview");
    expect(collect).not.toContain("rw-kinds-more");
  });

  // User request, 6 December 2026: „wenn ich zurück springe im wizard kann ich wieder mit meiner vorherigen Auswahl der
  // Option zum gleichen Schritt davor im wizard springen (er merkt sich was ich gewählt hatte)“.
  test("back on a question, the steps reached before stay a tap away while its answer is unchanged", () => {
    const steps: WizardStep[] = ["kind", "span", "edit", "style", "output"];
    const html = renderToStaticMarkup(createElement(StepRow, { steps, step: "kind", reached: "style", onStep: () => {} }));
    const open = [...html.matchAll(/rw-stepper-step rw-stepper-(\w+)( rw-stepper-open)?/g)].map((m) => `${m[1]}${m[2] ? "+" : ""}`);
    expect(open).toEqual(["now", "done+", "done+", "done+", "later"]);
    const fresh = renderToStaticMarkup(createElement(StepRow, { steps, step: "kind", onStep: () => {} }));
    expect(fresh.match(/rw-stepper-open/g)).toBeNull();
    // The wizard keeps how far it was, offers it only while the question's answer is the draft's own, and a step
    // reached is gone to straight away, with the draft as it was; another kind or view starts the steps after it anew.
    expect(wizard).toContain("const reached: Stage = unchanged ? furthest : stage;");
    expect(wizard).toContain(
      "<StepRow steps={steps} step={stage} reached={reached} been={unchanged ? been : undefined} onStep={onStep} free={free} next={next} />",
    );
    expect(wizard).toMatch(/STAGES\.indexOf\(next\) <= STAGES\.indexOf\(reached\)\) go\(next\);/);
    expect(wizard).toContain('go(madeSpans.length ? "span" : "edit", made !== draft);');
  });

  // User request, 17 December 2026: „wenn ich ‚Nutzung‘, ‚Karten‘ und ‚Drucken‘ … schon war und schon ausgewählt hatte,
  // soll … der Wizard-Schritt markiert sein z. B. in einer grünen Checkbox, aber nicht grau“.
  test("the print's steps gone through stay green after a jump back, one that came since is new", () => {
    const states = (step: WizardStep, been: WizardStep[]) => {
      const steps: WizardStep[] = ["kind", "edit", "style", "output", "way", "medium", "print", "guide"];
      const html = renderToStaticMarkup(createElement(StepRow, { steps, step, reached: "style", been, free: true, onStep: () => {} }));
      return [...html.matchAll(/rw-stepper-step rw-stepper-(\w+)[^"]*?( rw-stepper-beckon)?"/g)].map((m) => `${m[1]}${m[2] ? "!" : ""}`);
    };
    const been: WizardStep[] = ["edit", "style", "output", "way", "print"];
    expect(states("edit", been)).toEqual(["done", "now", "done", "done", "done", "later", "done", "later"]);
    expect(states("output", been)).toEqual(["done", "done", "done", "now", "done", "later", "done", "later"]);
    // The guide beckons red on the print step only until it was seen.
    expect(states("print", been).at(-1)).toBe("later!");
    expect(states("print", [...been, "guide"]).at(-1)).toBe("done");
    const page = readFileSync("src/games/rewards/RewardsGame.tsx", "utf8");
    expect(page).toContain("been={editing ? beenSteps : undefined}");
    expect(page).toContain("onAnew={() => setBeen(undefined)}");
    expect(wizard).toContain("if (fresh) onAnew?.();");
    // The track between the step shown and a done one after it is green too.
    expect(readFileSync("src/games/rewards/rewards.css", "utf8")).toContain(".rw-stepper-now:has(+ .rw-stepper-done)::after");
  });

  // User request, 7 December 2026: „bei jedem Schritt im Wizard einen ‚Zurück‘-Button“, then „verschiebe die
  // ‚Weiter‘-Buttons in den Wizard-Schritten wieder neben das ‚Zurück‘ und Text soll immer gleich ‚Weiter‘ heißen. Das
  // visuelle Highlighten soll stärker werden“ – both at the row's start, in its own height.
  test("the stepper has „Zurück“ and „Weiter“ side by side at its start, „Weiter“ always the one word", () => {
    const steps = readFileSync("src/games/rewards/PrintSteps.tsx", "utf8");
    const row = steps.slice(steps.indexOf("export function StepRow"), steps.indexOf("function StepTick"));
    expect(row).not.toContain("rw-step-nav");
    expect(row).not.toContain("onStep(after)");
    expect(row).toMatch(
      /<nav className="rw-step-row"[^>]*>[\s\S]*<button[^>]*className="rw-step-back"[\s\S]*<\/button>\s*<NextButton step=\{step\} next=\{next\} \/>[\s\S]*<div className="rw-stepper-wrap"[\s\S]*<ol className="rw-stepper">/,
    );
    // One back on every step but the first, whose place stays unseen so the steps never move.
    const render = (step: WizardStep, next?: StepNext) =>
      renderToStaticMarkup(createElement(StepRow, { steps: ["kind", "span", "edit", "style", "output"], step, onStep: () => {}, next }));
    const back = (step: WizardStep) => render(step).match(/<button[^>]*class="rw-step-back"[^>]*>/)?.[0] ?? "";
    expect(back("kind")).toContain("disabled");
    for (const step of ["span", "edit", "style", "output"] as WizardStep[]) expect(back(step)).not.toContain("disabled");
    expect(back("style")).toContain('title="Back: Edit');
    // „Weiter“ right after „Zurück“, always the word „Weiter“ („Next“), on every step that goes on; its place kept unseen where none does.
    const next = (step: WizardStep, own?: StepNext) => render(step, own).match(/<button[^>]*class="rw-step-next[^"]*"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? "";
    for (const step of ["kind", "span", "edit", "style", "output"] as WizardStep[]) {
      const html = next(step, { onClick: () => {} });
      expect(html).toContain(">Next</span>");
      expect(html).not.toContain("disabled");
    }
    expect(next("style", { onClick: () => {}, hint: "saves" })).toContain('title="Next – saves"');
    expect(next("output", { onClick: () => {}, disabled: true })).toContain("disabled");
    expect(next("output")).toContain("data-none");
    expect(steps).toMatch(/onClick=\{\(\) => next && screenTap\(\) && next\.onClick\(\)\}/);
    const css = readFileSync("src/games/rewards/rewards.css", "utf8");
    expect(css).not.toContain(".rw-step-nav");
    expect(css).not.toMatch(/\.rw-step-row \{[^}]*flex-wrap: wrap/);
    // Green with white words and bigger than „Zurück“ (user request, 17 December 2026: „größer und auffälliger“), the row no
    // taller for it; its halo lights at each change on a layer of its own, never a pulse that goes on.
    const rule = css.match(/\n\.rw-step-row \.rw-step-next \{([^}]*)\}/)?.[1] ?? "";
    expect(Number(rule.match(/--rw-next-h: (\d+)px;/)?.[1])).toBeGreaterThanOrEqual(50);
    expect(rule).toContain("height: var(--rw-next-h);");
    // Centred on the line through the rounds, as „Zurück“ is (`--rw-line`).
    expect(rule).toContain("margin: calc(var(--rw-line) - var(--rw-next-h) / 2)");
    expect(css).toContain("margin: calc(var(--rw-line) - var(--rw-step-back-h, 40px) / 2) 0 0;");
    expect(rule).toContain("background: var(--rw-next);");
    expect(css.match(/\n\.rw-option-next \{([^}]*)\}/)?.[1]).toContain("background: var(--rw-next);");
    expect(css).toMatch(/\.rw-step-next-lit \.rw-step-next-glow \{\s*opacity:/);
    expect(css).not.toMatch(/\.rw-step-next[^{]*\{[^}]*animation:[^}]*infinite/);
    expect(css).toMatch(/\.rw-step-row \.rw-step-next\[data-none\] \{\s*visibility: hidden;/);
    // No way on anywhere else but the picked card's own „Weiter“: not beside the sheet's tabs, never a label of its own.
    const editor = readFileSync("src/games/rewards/ChartEditor.tsx", "utf8");
    expect(editor).not.toContain("NextButton");
    expect(editor).not.toContain("TO_STYLE");
    expect(editor).not.toContain("onNext");
    expect(css).not.toContain(".rw-edit-next");
    expect(wizard).toContain('onClick: () => onStep(stage === "edit" ? "style" : "output")');
    expect(wizard).toContain("onClick: () => chosen && pickKind(chosen)");
    expect(wizard).not.toMatch(/<ChartEditor[^>]*onNext/);
    // „Bearbeiten“ of a chart in use is this very wizard, so the page has no editor of its own; its print's questions go on by the same „Weiter“.
    const page = readFileSync("src/games/rewards/RewardsGame.tsx", "utf8");
    expect(page).not.toContain("<ChartEditor");
    expect(page).toContain("<StepRow steps={pageSteps} step={shownStep} been={beenSteps} onStep={goStep} free next={pageNext} />");
    // The print's questions still go on by a second tap on their picked card.
    expect(steps.slice(steps.indexOf("export function MediumStep")).match(/onNext=\{onNext\}/g)).toHaveLength(2);
    // The questions of a board and of a plan alike: way, where and the cards' medium.
    for (const panel of ["PrintPanel.tsx", "PlanPrint.tsx"])
      expect(readFileSync(`src/games/rewards/${panel}`, "utf8").match(/onNext=\{onAnswered\}/g)).toHaveLength(3);
  });

  // User request, 7 December 2026: „bei ‚Zu Hause auf Papier‘ auch einen ‚Weiter‘-Knopf wie bei den ersten Schritten im
  // Wizard, als auch gleiches visuelles Verhalten“ – no answer of the wizard goes on with its first tap.
  test("every answer of the wizard is picked first and goes on by „Weiter“ or a second tap", () => {
    const files = ["PrintSteps.tsx", "Wizard.tsx", "PrintPanel.tsx", "PlanPrint.tsx", "RewardsGame.tsx"].map((f) =>
      readFileSync(`src/games/rewards/${f}`, "utf8"),
    );
    for (const file of files)
      for (const card of file.split("<OptionCard").slice(1)) {
        // The element up to its closing „/>“ at the outer level (its picture is a JSX element of its own).
        let depth = 0;
        let end = 0;
        while (end < card.length && !(depth === 0 && card.startsWith("/>", end))) {
          if (card[end] === "{") depth++;
          if (card[end] === "}") depth--;
          end++;
        }
        expect(card.slice(0, end)).toContain("onNext=");
      }
    // Picking only picks: the step's way on is never called from an answer's tap.
    const steps = files[0];
    const output = steps.slice(steps.indexOf("export function OutputStep"), steps.indexOf("export function OptionCard"));
    expect(output).not.toMatch(/onClick=\{\(\) => onOutput/);
    expect(output).toContain('onNext={() => onOutput("screen")}');
    for (const panel of [files[2], files[3]]) {
      const questions = panel.slice(panel.indexOf('if (step === "way")'), panel.indexOf('if (step === "medium")'));
      expect(questions).not.toContain("onAnswered?.()");
      // Under „Drucken“, „Am Bildschirm“ and the tile's answers are one choice: picking one unpicks the other.
      expect(questions).toContain("medium={where?.off ? undefined :");
      expect(questions).toContain("where?.onPick();");
    }
  });

  // User request, 7 December 2026: „jeder Schritt im Wizard sollte eine andere URL haben, damit das Analytics-Tracking
  // einfacher ist“ – every step of the wizard and of „Bearbeiten“ names itself as `?seite=`, one name per step.
  test("every step of the wizard has its own address", () => {
    const steps = readFileSync("src/games/rewards/PrintSteps.tsx", "utf8");
    const table = steps.slice(steps.indexOf("export const STEP_ADDRESS"), steps.indexOf("};", steps.indexOf("export const STEP_ADDRESS")));
    const names = [...table.matchAll(/(\w+): "([^"]+)"/g)].map((m) => m[2]);
    for (const step of ["kind", "span", "edit", "style", "output", "way", "medium", "print", "guide"]) expect(table).toMatch(new RegExp(`\\b${step}: "`));
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) expect(name).toMatch(/^[a-z]+$/);
    // One place alone sets it: the page, told each step by the wizard (two would undo each other on unmount).
    const page = readFileSync("src/games/rewards/RewardsGame.tsx", "utf8");
    expect(page.match(/useStepAddress\(/g)).toHaveLength(1);
    expect(page).toContain("useStepAddress(addressStep && STEP_ADDRESS[addressStep]);");
    expect(page).toContain("onStage={(stage) => setWizardAt({ opened: wizard.opened, stage })}");
    const wizard = readFileSync("src/games/rewards/Wizard.tsx", "utf8");
    expect(wizard).not.toContain("useStepAddress");
    expect(wizard).toContain("useEffect(() => onStage?.(stage), [stage]);");
  });

  // User request, 6 December 2026: „jede Entscheidung direkt ein Weiter-Button, der erscheint, wenn ausgewählt wurde“,
  // „ein großer Radio-Button im Feld – kindgerecht“, „Was möchten Sie erstellen?“ entfernen, the cards low and the
  // preview small enough to be seen without scrolling, and no scroll to it when a card is picked.
  test("each picked answer goes on by a second tap and has a big radio, no question over the cards, the preview fits the screen", () => {
    const steps = readFileSync("src/games/rewards/PrintSteps.tsx", "utf8");
    const card = steps.slice(steps.indexOf("export function OptionCard"), steps.indexOf("export function OptionRow"));
    expect(card).toContain('<span className="rw-option-radio" aria-hidden />');
    const css = readFileSync("src/games/rewards/rewards.css", "utf8");
    // A tap on the picked card goes on, guarded so a double click takes one step (user request, 6 December 2026:
    // „ein doppelter Klick, wenn schon eine Option aktiv ist, auch weiter“); and the picked card carries a „Weiter“ of
    // its own on its foot, beside the stepper's next to „Zurück“ – two „Weiter“ on every question taking one answer
    // (user request, 7 December 2026: „also zwei Weiter-Buttons, wenn nur eine Option auswählbar ist“).
    expect(card).toContain("if (!(selected && onNext)) onClick();");
    expect(card).toContain("else if (screenTap()) onNext();");
    expect(card).toContain("{selected && onNext && <OptionNext title={title} onNext={onNext} lit={lit} />}");
    const own = steps.slice(steps.indexOf("function OptionNext("), steps.indexOf("function NextArrow("));
    expect(own).toContain('className="rw-option-next"');
    expect(own).toContain("onClick={() => screenTap() && onNext()}");
    // Lit, it swells three times and settles, never a pulse that goes on.
    expect(own).toContain("iterations: 3");
    expect(css).toMatch(/\n\.rw-option-next \{[^}]*position: absolute;[^}]*background: var\(--rw-next\);/);
    // Its room is kept under every card of such a question, so picking one moves nothing.
    expect(css).toMatch(/\n\.rw-option-goes \{\s*margin-bottom: var\(--rw-next-below\);/);
    expect(css).toMatch(/\.rw-option-on:hover > \.rw-option-next \{/);
    expect(steps).toContain("{!bare && <legend>{question}</legend>}");
    expect(wizard).toContain("<OptionRow question={t(WIZARD_QUESTIONS.kind)} bare");
    expect(wizard).toContain("<OptionRow question={t(WIZARD_QUESTIONS.span)} bare>");
    expect(wizard).toContain("onNext={() => pickKind(choice.id)}");
    expect(wizard).toContain('onNext={() => onStep("edit")}');
    expect(wizard).not.toContain("scrollIntoView");
    expect(wizard).toContain('el.style.setProperty("--wiz-room"');
    expect(css).toMatch(/\.rw-wiz-preview-sheet \{[^}]*var\(--wiz-room/);
    expect(css).toMatch(/\.rw-option\[aria-pressed="true"\] \.rw-option-radio \{[^}]*background: var\(--sunshine\);/);
  });

  // User feedback, 6 December 2026: „entferne den Text „Vorschau: …““, „so viel weißer Rand … es soll die Druckvorschau
  // sein und Platz möglichst genutzt werden“.
  test("a preview is the sheet alone: no caption over it, no white paper round it, no fixed cap on its width", () => {
    expect(wizard).not.toContain("rw-wiz-preview-title");
    const css = readFileSync("src/games/rewards/rewards.css", "utf8");
    const rules = [...css.matchAll(/\.rw-wiz-[a-z-]*preview[^{]*\{([^}]*)\}/g)].map((rule) => rule[1]);
    expect(rules.length).toBeGreaterThan(0);
    for (const body of rules) {
      expect(body).not.toMatch(/padding|background|min\(100%, \d+px/);
    }
  });
});

// User request, 7 December 2026: „bearbeiten eines bestehenden plans soll genau den gleichen wizard schritten und ui
// elementen folgen als wenn man einen neuen anlegt“ and „oben die buttonleiste … soll alles links angeordnet sein“.
describe("„Bearbeiten“ is the wizard of „＋ Neu“, on the chart in use", () => {
  const read = (file: string) => readFileSync(`src/games/rewards/${file}`, "utf8");

  test("the page edits by the one wizard, from its first question, every step a tap away while nothing changed", () => {
    const page = read("RewardsGame.tsx");
    expect(page).toContain("chart={editing ? shownDraft : undefined}");
    expect(page).toContain("at={wizard.edit}");
    expect(page).toContain("onDone={made}");
    expect(page).not.toContain("<ChartEditor");
    // The print's stepper names the wizard's own steps too, so the stepper is the same in every world.
    expect(page).toContain('const pageSteps: WizardStep[] = ["kind", ...(shownDraft && spansOf(shownDraft).length');
    expect(page).toContain("<StepRow steps={pageSteps}");
    const wizard = read("Wizard.tsx");
    expect(wizard).toContain('const [furthest, setFurthest] = useState<Stage>(chart ? "style" : stage);');
    expect(wizard).toContain("const free = !!chart && unchanged;");
    expect(wizard).toContain("const ofKind = (next: ChartKind) => inFirstSpan((chart ? editedOfKind : draftOfKind)(next, draft, language), draft, language);");
  });

  test("another kind or view keeps what was written on the chart where both can hold it", () => {
    const own = defaultDraft("de");
    if (own.type !== "plan") throw new Error("a plan");
    // The steps without their stars: a Zeitplan counts none, a Belohnungstafel one a step.
    const steps = (draft: Draft) => (draft.type === "plan" ? draft.plan.days.map((day) => day.map(({ stars: _, ...step }) => step)) : []);
    const written: Draft = { type: "plan", plan: { ...own.plan, title: "Unser Morgen", days: [own.plan.days[0].slice(0, 2)] } };
    expect(kindOf(written)).toBe("board");
    // A Belohnungstafel for the day becomes a Zeitplan with the very steps and heading, and back.
    const plain = editedOfKind("plan", written, "de");
    expect(kindOf(plain)).toBe("plan");
    if (plain.type !== "plan") throw new Error("a plan");
    expect(plain.plan.title).toBe("Unser Morgen");
    expect(steps(plain)).toEqual(steps(written));
    const back = editedOfKind("board", plain, "de");
    if (back.type !== "plan") throw new Error("a plan");
    expect(steps(back)).toEqual(steps(written));
    expect(kindOf(back)).toBe("board");
    // Day to week keeps the steps too, and the same kind or view is the chart itself.
    const week = editedInSpan(SPANS.find((s) => s.id === "week") ?? SPANS[0], written, "de");
    if (week.type !== "plan") throw new Error("a plan");
    expect(spanOf(week)).toBe("week");
    expect(steps(week)).toEqual(steps(written));
    expect(editedOfKind("board", written, "de")).toBe(written);
    // A kind with nothing alike (a Countdown) is made anew, as „＋ Neu“ makes it.
    expect(kindOf(editedOfKind("countdown", written, "de"))).toBe("countdown");
  });

  test("the row on top stands wholly on the left: tabs, „Heute“ and the worlds, nothing pushed to the right", () => {
    const css = read("rewards.css");
    const rule = (selector: string) => css.slice(css.indexOf(`\n${selector} {`)).split("}")[0];
    for (const selector of [".rw-topbar", ".rw-topbar-tools"]) {
      expect(rule(selector)).toContain("justify-content: flex-start;");
      expect(rule(selector)).not.toMatch(/margin-(inline-start|left): auto|space-between|flex-end/);
    }
  });
});

describe("the wizard's end, the views and the sky (user feedback, 5 December 2026)", () => {
  const read = (file: string) => readFileSync(`src/games/rewards/${file}`, "utf8");

  // User request, 6 December 2026: once the kind and the view are answered, the step „Bearbeiten“ no longer offers them, and the
  // stepper shows plainly which steps are done (green, a tick), which is shown and which can be tapped.
  test("the wizard's step „Bearbeiten“ leaves out kind and Zeitraum, and the stepper marks done steps green and tappable", () => {
    const editor = read("ChartEditor.tsx");
    // Kind and view are the wizard's own questions, for a new chart and for one in use alike (user request, 7 December 2026).
    for (const gone of ["showKinds", "showSpans", "onKind", "making"]) expect(editor).not.toContain(gone);
    const steps = read("PrintSteps.tsx");
    expect(steps).toContain("<StepTick />");
    expect(steps).toContain("rw-stepper-open");
    const css = read("rewards.css");
    expect(css).toMatch(/\.rw-stepper-done \.rw-stepper-dot \{[^}]*background: var\(--rw-step-done\);/);
    expect(css).toMatch(/\.rw-stepper-open > button \{[^}]*cursor: pointer;/);
  });

  test("the wizard and the editor share one compact row with „Zurück“, „Weiter“ and the stepper, no „Abbrechen“", () => {
    const wizard = read("Wizard.tsx");
    const page = read("RewardsGame.tsx");
    // The same row on top, in the wizard and under „Bearbeiten“ (user feedback, 5 December 2026): „← Zurück“ and
    // „Weiter →“ compact at the left, never sticky, and no „Abbrechen“ (user request, 5 December 2026); beside them the
    // stepper, one word for each step (user request, 6 December 2026).
    expect(wizard).toContain("<StepRow");
    expect(page).toContain("<StepRow");
    expect(read("PrintSteps.tsx")).not.toContain("function StepNav");
    expect(read("PrintSteps.tsx")).toContain('<ol className="rw-stepper">');
    expect(read("PrintSteps.tsx")).toContain("t(STEP_WORDS[s])");
    expect(wizard).toContain('onDone(draft, "output")');
    for (const gone of ["rw-print-badge", "PrintBadge", "✓ Tafel anlegen", "rw-wizard-head", "onCancel", 'de: "Abbrechen"']) expect(wizard).not.toContain(gone);
    expect(read("rewards.css")).not.toContain("rw-print-badge");
    expect(read("rewards.css")).not.toMatch(/\.rw-step-row \{[^}]*position: sticky;/);
    // The wizard's „Weiter“ saves the chart and asks next: print, or use it on screen?
    expect(page).toContain("const made = (draft: Draft, next: MakeStep) => {");
    expect(page).toContain("setStep(next);");
    expect(page).toMatch(
      /printing=\{printFirst\}\s+picked=\{outputPicked\}\s+onPick=\{setOutputPick\}\s+onOutput=\{output\}\s+where=\{\(pick\) => print\("where", \(\) => output\("print"\), pick\)\}/,
    );
    // „＋ Neu“ stands first, left of the charts' tabs.
    expect(page.indexOf('＋ {t({ de: "Neu"')).toBeLessThan(page.indexOf("<ChartTab"));
  });

  // User requests, 6 December 2026: „beim Schritt „Drucken oder am Bildschirm“ wird direkt bei Drucken gefragt, ob man zu
  // Hause drucken will oder mit einem Fotoservice“, and 7 December 2026: „‚Wo möchten Sie drucken‘ soll innerhalb der
  // Kachel von ‚Drucken‘ sein … die Optionen sofort innerhalb von ‚Drucken‘ anzeigen“, the poster recommended first.
  test("„Drucken“ is a tile holding its answers, at a photo service (recommended) or at home", () => {
    const steps = read("PrintSteps.tsx");
    const output = steps.slice(steps.indexOf("export function OutputStep"), steps.indexOf("export function", steps.indexOf("export function OutputStep") + 10));
    // Shown at once, inside the tile: never behind a tap on „Drucken“, never under both cards.
    expect(output).toMatch(
      /<div className=\{`rw-print-tile[^\n]*\n(.*\n){1,10}\s+\{where\(\{ off: picked === "screen", onPick: \(\) => setPicked\("print"\) \}\)\}\n\s+<\/div>/,
    );
    expect(output).not.toContain("setPrinting");
    const where = steps.slice(steps.indexOf("export function WhereRow"), steps.indexOf("export function MediumStep"));
    // Named „Beim Fotoservice Ihrer Wahl“ (user request, 7 December 2026: „Als Fotoposter“ said too much at the start).
    expect(where).not.toContain("Als Fotoposter");
    const poster = where.indexOf('de: "Beim Fotoservice Ihrer Wahl"');
    const home = where.indexOf("Zu Hause auf Papier");
    expect(poster).toBeGreaterThan(0);
    expect(poster).toBeLessThan(home);
    expect(where.slice(0, poster)).toContain("recommended");
    // A printer at home, a photo service ordered from the phone: what each is, not its size beside a door.
    expect(where).toContain("<PrinterPic />");
    expect(where).toContain("<PhotoServicePic />");
    expect(where).not.toContain("<DoorScale");
    // Names and drawings alone (user request, 17 December 2026: the pros and cons „auf der gesamten Seite von ‚Nutzung‘“
    // and the question over the tile's answers are gone).
    for (const part of [output, where]) expect(part).not.toMatch(/\b(pros|cons|note)=/);
    expect(where).toMatch(/\n\s+bare\n/);
    expect(steps).not.toMatch(/Hängt da, wo Ihr Kind|Sie wählen selbst, wo Sie drucken|Mehr Möglichkeiten als zu Hause/);
    // The poster is the default where nothing was answered.
    for (const panel of ["PrintPanel.tsx", "PlanPrint.tsx"]) expect(read(panel)).toMatch(/medium \?\? "poster"/);
    // The later step asks only for the cards, and only where they are cut out.
    const medium = steps.slice(steps.indexOf("export function MediumStep"));
    expect(medium.slice(0, medium.indexOf("\n}\n"))).not.toContain("<DoorScale");
    for (const panel of ["PrintPanel.tsx", "PlanPrint.tsx"]) expect(read(panel)).toContain('if (step === "where")');
  });

  test("print or on screen, then fixed (recommended) or swappable: a tap goes on by itself, the preview comes last", () => {
    const steps = read("PrintSteps.tsx");
    expect(steps.slice(steps.indexOf("export function WayStep"), steps.indexOf("/** How „Am Bildschirm“"))).toContain("recommended");
    expect(steps).toMatch(/de: "Empfohlen"/);
    for (const file of ["PrintPanel.tsx", "PlanPrint.tsx"]) expect(read(file)).not.toContain("StepWithPreview");
    for (const file of ["PrintSteps.tsx", "PlanPrint.tsx", "PrintPanel.tsx"]) expect(read(file)).not.toContain("FinishStep");
  });

  // User request, 17 December 2026: „mach die Sichtbarkeit größer der Header der Optionen … da soll der Eye-Catcher drauf
  // sein … die Optionskacheln kompakter, wenn der Platz auf dem Device da ist – … rechts … neben das Bild“.
  test("a choice's name is the biggest thing on its card, and its ✓ and – stand beside the drawing where there is room", () => {
    const css = read("rewards.css");
    const size = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      expect(at, selector).toBeGreaterThan(-1);
      return Number(css.slice(at, css.indexOf("}", at)).match(/font-size: ([\d.]+)rem/)?.[1]);
    };
    expect(size(".rw-option-title")).toBeGreaterThanOrEqual(1.5);
    expect(size(".rw-print-tile > .rw-print-tile-title")).toBeGreaterThan(size(".rw-option-title"));
    expect(css).toMatch(/\.rw-option-cell \{\s*container: rw-option \/ inline-size;/);
    expect(css).toMatch(/@container rw-option \(min-width: 380px\) \{\s*\.rw-option-told > \.rw-option \{\s*display: grid;/);
    // Only a card with lines is split: „Nutzung“'s have none.
    const html = renderToStaticMarkup(createElement(WayStep, { way: "fixed", onWay: () => {} }));
    expect(html).toContain("rw-option-told");
  });

  // User request, 6 December 2026: „jede default empfohlene Option im Wizard soll markiert werden … default ist immer die
  // erste Option bzw. am Anfang“: the answer a question starts with is marked, and where nothing decides it the first.
  test("every question of the wizards marks its default answer as recommended", () => {
    for (const file of ["PrintSteps.tsx", "Wizard.tsx"]) {
      const rows = read(file).split("<OptionRow").slice(1);
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        const body = row.slice(0, row.indexOf("</OptionRow>"));
        expect(body, `${file}: ${body.slice(0, 160)}`).toMatch(/\srecommended(=\{[^}]+\})?\s/);
      }
    }
    // User request, 17 December 2026: „‚empfohlen‘ soll immer die erste Option sein“ – by its place alone, and a
    // question with an answer picked for a new chart starts on it.
    expect(read("Wizard.tsx").match(/recommended=\{[^}]+\}/g)).toEqual(["recommended={i === 0}", "recommended={i === 0}"]);
    for (const { id } of CHART_KINDS.filter((kind) => spansOf(draftOfKind(kind.id, defaultDraft("de"), "de")).length)) {
      const html = renderToStaticMarkup(
        createElement(Wizard, { paperOf: () => a4Paper("plan", "landscape"), start: { kind: id }, onDone: () => {}, onKeep: () => {} }),
      );
      const cards = html.split('class="rw-option"').slice(1);
      expect(cards[0], id).toContain("rw-option-badge");
      expect(cards[0].startsWith(' aria-pressed="true"'), id).toBe(true);
    }
    const steps = read("PrintSteps.tsx");
    expect(steps).not.toContain("badge=");
  });

  // User request, 7 December 2026: „wo die Kreise gerendert werden: darunter oder rechts neben dem Bild … empfohlen
  // (rechts)“ – a counting day asks it in „Stil“'s „Darstellung“, right first and so recommended, and stores only the other side.
  test("a counting day's circles stand right of the picture by default, below it when chosen", () => {
    const start = defaultDraft("de");
    if (start.type !== "plan") throw new Error("Mein Tag is a plan");
    const day: typeof start = { type: "plan", plan: { ...start.plan, view: "day", days: start.plan.days.map((d) => d.map((s) => ({ ...s, stars: 1 }))) } };
    expect(viewLooks(day).map((look) => look.id)).toEqual(["right", "below"]);
    expect(viewLooks(day)[0].hint?.en).toBeTruthy();
    expect(fieldSideOf(day.plan)).toBe("right");
    const below = withLook(day, "below");
    if (below.type !== "plan") throw new Error("still a plan");
    expect(below.plan.fieldsAt).toBe("below");
    const back = withLook(below, "right");
    if (back.type !== "plan") throw new Error("still a plan");
    expect("fieldsAt" in back.plan).toBe(false);
    // A day without circles has nothing to place.
    const plain: typeof start = { type: "plan", plan: { ...day.plan, days: day.plan.days.map((d) => d.map((s) => ({ ...s, stars: 0 }))) } };
    expect(viewLooks(plain)).toEqual([]);
  });

  // User request, 7 December 2026: „Darstellung in Schritt 2 soll verschoben werden zur ‚Stil‘-Seite“ (from 6 December
  // it stood under the views of the wizard's step „Ansicht“).
  test("a chart's „Darstellung“ is a row of „Stil“, never asked in the step „Ansicht“ nor in „Bearbeiten“", () => {
    const wizard = read("Wizard.tsx");
    for (const gone of ["DISPLAY", "viewLooks", "LookPic", "chosenLook"]) expect(wizard).not.toContain(gone);
    const editor = read("ChartEditor.tsx");
    const style = editor.slice(editor.indexOf('<section className="rw-box rw-box-style"'), editor.indexOf("className={`rw-sheet-dock"));
    expect(style).toContain('<span className="rw-opt-name">{t(DISPLAY)}</span>');
    expect(style).toContain("styled(withLook(draft, own.id))");
    // Its first row, before the colours.
    expect(style.indexOf("{t(DISPLAY)}")).toBeLessThan(style.indexOf("{t(COLOURS)}"));
    const edit = editor.slice(editor.indexOf('{stage === "edit" ? ('), editor.indexOf('<section className="rw-box rw-box-style"'));
    expect(edit).not.toContain("DISPLAY");
    expect(editor.match(/de: "Eine Karte je Zeile"/g)).toHaveLength(1);
  });

  // User request, 7 December 2026: „jede Änderung speichert sofort, ohne dass man ‚Weiter‘ klicken muss“ – so there is
  // no „Abbrechen“ and no fold „Tafeln & Optionen“: the four worlds' switch takes their place, and the list world,
  // closed on every visit, holds the tabs.
  test("every change in the wizard is saved at once, so nothing cancels it, and the list waits behind its own world", () => {
    const page = read("RewardsGame.tsx");
    const wizard = read("Wizard.tsx");
    expect(page).toContain("const [listOpen, setListOpen] = useState(false);");
    expect(page).toContain("onKeep={keep}");
    // The wizard stays mounted while a saved chart changes its id or kind: its key is the opening, never the chart.
    expect(page).toContain("key={wizard.opened}");
    expect(wizard).toContain("const kept = useRef<Draft | undefined>(chart);");
    expect(wizard).toMatch(/if \(draft === kept\.current \|\| \(stage !== "edit" && stage !== "style"\)\) return;\s*kept\.current = draft;\s*onKeep\(draft\);/);
    for (const gone of ["rw-options-fold", "rw-wizard-cancel", 'de: "Abbrechen"', "optionsOpen"]) expect(page).not.toContain(gone);
    expect(read("rewards.css")).not.toContain("rw-options-fold");
    // At the top left nearly touching the ✕ corner, where the fold was.
    const dock = read("rewards.css").split(".rw-world-dock {")[1].split("}")[0];
    expect(dock).toContain("left: calc(var(--corner) + 4px)");
    expect(dock).toContain("position: fixed");
  });

  // User requests, 6 December 2026: docked onto the sheet; then both views named again after „Modus:“, the one on joined
  // to the folder – one tab to the other view alone did not say which view was on.
  test("„Modus:“ and two tabs docked on the sheet, the view on joined to it", () => {
    const editor = read("ChartEditor.tsx");
    // Only on „Bearbeiten“: „Stil“ is always the print view and has no „Modus“ to choose (user request, 7 December 2026).
    expect(editor).toMatch(/\{stage === "edit" && \(\s*<div ref=\{bar\} className="rw-edit-bar">\s*<ViewTabs proof=\{proof\}/);
    expect(editor).not.toMatch(/\{proof && \(?\s*<ViewTabs/);
    for (const gone of ["ProofSwitch", "rw-proof-switch"]) {
      expect(editor).not.toContain(gone);
      expect(read("rewards.css")).not.toContain(gone);
    }
    const tabs = editor.slice(editor.indexOf("function ViewTabs"));
    expect(tabs).toContain("{t(MODE)}:");
    expect(tabs).toContain("[false, true].map((print)");
    expect(tabs).toContain('{print ? "🖨️" : "✏️"}');
    expect(tabs).toContain("aria-pressed={print === proof}");
    // The tabs stand on the sheet's top edge, in one dock with it – on the left (user request, 6 December
    // 2026: „Druckansicht soll nach links“).
    const dock = editor.slice(editor.indexOf("className={`rw-sheet-dock"));
    expect(dock.indexOf('className="rw-edit-bar"')).toBeLessThan(dock.indexOf('className="rw-main"'));
    // No ↶ ↷ (user request, 6 December 2026: „rückgängig … brauchen wir doch nicht“).
    for (const gone of ["rw-history", "useDraftHistory", "UndoButton", "./history"]) expect(editor).not.toContain(gone);
    // Tab and folder are one shape (same request: „nicht mit der Karte darunter verbunden … man sieht die Kante“): the
    // tab takes the folder's fill and line and lies over its top edge, and the sheet carries no edge of its own round it.
    const css = read("rewards.css");
    const rule = (selector: string) => css.slice(css.indexOf(`${selector} {\n  padding`)).split("}")[0];
    const tab = css.slice(css.indexOf(".rw-view-tab.on {")).split("}")[0];
    for (const part of ["background: var(--rw-folder-fill)", "border: var(--rw-folder-line)"]) {
      expect(tab).toContain(part);
      expect(rule(".rw-sheet-dock > .rw-main")).toContain(part);
    }
    expect(tab).toContain("margin-bottom: -3px");
    expect(tab).toContain("z-index: 1");
    expect(css).not.toMatch(/\.rw-edit-box \{[^}]*outline:/);
    // Nothing on top sticks while the page scrolls (user request, 5 December 2026).
    expect(read("rewards.css")).not.toMatch(/\.rw-edit-bar \{[^}]*position: sticky;/);
  });

  // User feedback, 5 and 6 December 2026: the sky stood over every ground's top, then as a ground of its own it still
  // covered only the sheet's top while every other ground lies round the whole sheet.
  test("the sky with the sun is a ground of its own, painted round the whole sheet like the others", () => {
    for (const sheet of ["PlanSheet.tsx", "BoardSheet.tsx"]) expect(read(sheet)).not.toContain("SheetStrip");
    expect(read("pictures.tsx")).not.toContain("streifen-");
    expect(SHEET_GROUNDS.some((ground) => ground.id === "sunny")).toBe(true);
    expect(read("SheetGround.tsx")).not.toContain("streifen-sonne");
    expect(read("rewards.css")).not.toMatch(/rw-sky-top|rw-strip|rw-ground-sky/);
    for (const name of ["grund-sunny", "grund-sunny-hoch"]) expect(!!picture(name) || SHEET_GROUND_QUEUE.some((entry) => entry.id === name), name).toBe(true);
  });

  test("a frame's button shows its line as a cross", () => {
    expect(read("ChartEditor.tsx")).toContain('const cross = "M32 3V45 M3 24H61";');
  });
});

describe("the editor on phones and tablets (user feedback, 5 December 2026)", () => {
  const read = (file: string) => readFileSync(`src/games/rewards/${file}`, "utf8");

  test("a plan has no „Weitere Einstellungen“: its numbers are in „Stil“, the rest on the sheet", () => {
    expect(existsSync("src/games/rewards/PlanEditor.tsx")).toBe(false);
    const editor = read("ChartEditor.tsx");
    expect(editor).toMatch(/plan: \{ \.\.\.plan, numbers: on \|\| undefined \}/);
    for (const file of ["RewardsGame.tsx", "Wizard.tsx"]) expect(read(file)).not.toContain("PlanEditor");
  });

  test("„Stil“ is a step of its own, shown with the print view, never folded or beside the chart's box", () => {
    const editor = read("ChartEditor.tsx");
    for (const gone of ["STYLE_FOLDS", "useStyleFolds", "rw-box-fold", "rw-setup"]) expect(editor).not.toContain(gone);
    expect(read("rewards.css")).not.toMatch(/rw-box-fold|rw-setup/);
    // User request, 6 December 2026: „Stil zeigt immer Druckansicht an“ – its tab „Bearbeiten“ leads to the step „Bearbeiten“.
    expect(editor).toContain('const proof = stage === "style" || proofShown;');
    expect(editor).toContain('stage === "style" ? onEdit?.() : setProof(false)');
    expect(read("Wizard.tsx")).toContain('onEdit={() => go("edit")}');
    expect(read("RewardsGame.tsx")).toContain('onEdit={() => openEdit("edit")}');
  });

  // User request, 17 December 2026: „wenn man schon eine erste Klick-Wahl einer Option getroffen hat, soll es zum nächsten
  // Schritt springen“, before that only a few words, and „Weiter“ on the option lights up.
  test("a tap on a question's preview goes on once an answer was tapped, else it lights „Weiter“ and says a few words", () => {
    const wizard = read("Wizard.tsx");
    expect(wizard).toContain("onNext={answered.kind ? () => pickKind(chosen) : undefined}");
    expect(wizard).toContain('onNext={answered.span ? () => onStep("edit") : undefined}');
    expect(wizard.match(/onPoint=\{pointOn\}/g)).toHaveLength(2);
    expect(wizard.match(/lit=\{pointed\}/g)).toHaveLength(2);
    const pointOn = wizard.slice(wizard.indexOf("const pointOn ="), wizard.indexOf("};", wizard.indexOf("const pointOn =")));
    expect(pointOn).not.toMatch(/\bgo\(|setDraft|setStage/);
    // Never a long explanation over the sheet again.
    const told = wizard.match(/const CHOOSE_ABOVE: EnglishFirst = \{([^}]*)\}/)?.[1] ?? "";
    const texts = [...told.matchAll(/"([^"]+)"/g)].map((text) => text[1]);
    expect(texts).toHaveLength(7);
    for (const text of texts) expect(text.split(" ").length).toBeLessThanOrEqual(5);
    // The second click of a double click on „Weiter“ touches nothing on the sheet it brings.
    expect(wizard).toMatch(/const go = [^}]*screenChanged\(\);/);
    expect(read("ChartEditor.tsx")).toMatch(/const onClick = \(event: React\.MouseEvent\) => \{[^}]*if \(!screenSettled\(\)\) return;/);
  });

  // User request, 17 December 2026: „in den Schritten, die keine Bearbeitung haben, … dass klar ist, dass das Bild unter
  // den Optionen im Wizard ein Vorschaubild ist“.
  test("where nothing on the sheet is changed, an eye and „Vorschau“ say it is a preview – never on „Bearbeiten“", () => {
    expect(read("Wizard.tsx")).toContain("<PreviewMark />");
    expect(read("ChartEditor.tsx")).toContain('{stage === "style" && <PreviewMark />}');
    expect(read("PrintPanel.tsx")).toContain("<PreviewMark />");
    for (const paper of ["PlanSheet.tsx", "BoardSheet.tsx"]) expect(read(paper)).not.toContain("PreviewMark");
  });

  // User feedback, 6 December 2026: „Inhalt“ is called „Bearbeiten“; the steps wandered with the step shown, the line
  // broke at every step and the step shown was not plain enough.
  test("the stepper stays in place: equal columns, one track behind the rounds", () => {
    expect(STEP_WORDS.edit.de).toBe("Bearbeiten");
    const css = read("rewards.css");
    expect(css).toMatch(/\.rw-stepper \{[^}]*display: grid;[^}]*grid-auto-columns: minmax\(0, 1fr\);/);
    expect(css).toMatch(/\.rw-stepper-step:not\(:last-child\)::after \{[^}]*inset-inline-start: 50%;[^}]*width: 100%;/);
    expect(css).not.toMatch(/\.rw-stepper-step \+ \.rw-stepper-step::before/);
    expect(css).not.toMatch(/\.rw-stepper-now > span \{/);
    expect(css).toMatch(/\.rw-stepper-now \.rw-stepper-dot \{[^}]*--dot: var\(--rw-step-ring\);[^}]*background: var\(--sunshine\);/);
  });

  // User request, 21 December 2026: „vor allem auf PC … damit der User weiß, dass es ein Wizard ist und er Schritt für
  // Schritt auswählen muss … den Schritt Bearbeiten hervorheben … alle Schritte, die mit Drucken zu tun haben,
  // kategorisiert … einen Satz bei jedem Wizard-Stepper, was zu tun ist“.
  test("the stepper says what to do on the step shown, groups the steps for paper and marks „Bearbeiten“", () => {
    const steps: WizardStep[] = ["kind", "span", ...makeSteps(true, true)];
    for (const step of steps) {
      expect(Object.keys(STEP_TODO[step]).sort(), step).toEqual(["ar", "de", "en", "es", "hi", "ru", "zh"]);
      // A sentence saying what to do, not a word: the stepper's word already names the step.
      for (const text of Object.values(STEP_TODO[step])) expect(text.length, `${step}: ${text}`).toBeGreaterThan(12);
    }
    const html = (step: WizardStep) => renderToStaticMarkup(createElement(StepRow, { steps, step, onStep: () => {} }));
    // The bubble: „Step 3 of 9“ and the step's sentence, its point under the step shown.
    expect(html("edit")).toContain(`Step 3 of ${steps.length}`);
    expect(html("edit")).toContain(STEP_TODO.edit.en);
    expect(html("edit")).toContain("rw-step-todo rw-step-todo-edit");
    expect(html("print")).toContain(STEP_TODO.print.en);
    expect(html("kind")).toContain("--rw-at:0");
    // Two groups, as wide as their steps: the chart made (Art to Stil), then used and printed (Nutzung to Anleitung).
    const spans = [...html("kind").matchAll(/rw-stepper-group-(make|print)" style="grid-column:span (\d+)"/g)].map((m) => `${m[1]}${m[2]}`);
    expect(spans).toEqual(["make4", `print${steps.length - 4}`]);
    // A pencil on the round of „Bearbeiten“ alone, on every step shown.
    for (const step of steps) expect(html(step).match(/rw-stepper-pencil/g), step).toHaveLength(1);
    const css = read("rewards.css");
    expect(css).toMatch(/\.rw-step-todo::before \{[^}]*inset-inline-start: calc\(\(var\(--rw-at\) \+ 0\.5\) \/ var\(--rw-steps\) \* 100%/);
  });

  test("every step of the stepper has one word in every app language", () => {
    for (const step of ["kind", "span", ...makeSteps(true, true)] as const) {
      const word = STEP_WORDS[step];
      expect(Object.keys(word).sort(), step).toEqual(["ar", "de", "en", "es", "hi", "ru", "zh"]);
      for (const text of Object.values(word)) expect(text.trim().split(/\s+/), `${step}: ${text}`).toHaveLength(1);
    }
  });

  // User request, 7 December 2026: „bearbeiten eines bestehenden plans soll genau den gleichen wizard schritten und ui
  // elementen folgen als wenn man einen neuen anlegt“ – the kinds' tabs and the view's buttons in the editor's box are gone.
  test("the editor has no kinds' tabs nor view buttons of its own: kind and view are asked by the wizard only", () => {
    const css = read("rewards.css");
    for (const gone of [".rw-chart-kinds", ".rw-chart-kind {", ".rw-spans", ".rw-span {", ".rw-band-label"]) expect(css).not.toContain(gone);
  });

  test("a narrow card's rounds and the reward's keep clear of each other and of the ＋ (user feedback, 6 December 2026)", () => {
    const css = read("planner.css");
    // Too narrow for both side by side: ⇄ on top in the middle, 🗑️ at the foot's middle, stepping in past a column's ＋.
    expect(css).toMatch(/@container \(max-width: 68px\) \{[\s\S]*?\.rw-act-delete \{\s*top: auto;\s*bottom: calc\(-1 \* var\(--pl-frame\)\);/);
    expect(css).toMatch(/\.pl-col \.pl-card > \.rw-act-swap \{\s*top: calc\(var\(--pl-plus-col\) \/ 2 \+ 1px\);/);
    // The column's ＋ stays on the edge's middle, between the corner rounds, however narrow the card.
    expect(css).not.toMatch(/\.pl-card > \.pl-insert-column \{\s*left: 100%;/);
    // The plan's reward holds its two rounds on its top corners.
    expect(css).toMatch(/\.pl-goal > \.rw-act-left \{\s*left: -2px;/);
    expect(css).toMatch(/\.pl-goal > \.rw-act-right \{\s*right: -2px;/);
  });

  // User feedback, 6 December 2026: „die Buttons für austauschen und löschen … sind sehr klein. mach größer“.
  test("the rounds to swap and delete on the sheet are never tiny", () => {
    const sizes = [...`${read("planner.css")}${read("rewards.css")}`.matchAll(/--rw-act: clamp\((\d+)px, [^,]+, (\d+)px\)/g)];
    expect(sizes.length).toBeGreaterThan(8);
    for (const [rule, least, most] of sizes) {
      expect(Number(least), rule).toBeGreaterThanOrEqual(24);
      expect(Number(most), rule).toBeGreaterThanOrEqual(28);
    }
    // A card's own rounds, the ones seen most: at least 30 px.
    expect(read("planner.css")).toMatch(/\.pl-editing :is\(\.pl-card, \.pl-whead\) \{\s*--rw-act: clamp\(30px,/);
  });

  // User request, 6 December 2026: the photo stands before the heading's sign while it is made, as on paper.
  test("the child's photo comes before the heading's sign, the example photo bigger than the example star", () => {
    const title = read("SheetTitle.tsx");
    const line = title.slice(title.indexOf('className="rw-title-line"'));
    expect(line.indexOf("{photo}")).toBeGreaterThan(-1);
    expect(line.indexOf("{photo}")).toBeLessThan(line.indexOf("rw-title-mark"));
    const css = read("rewards.css");
    expect(css).toMatch(/\.rw-portrait\.rw-portrait-example \{\s*(\/\*[^*]*\*\/\s*)?--rw-portrait-h: max\(58px, 14cqmin\);/);
    expect(css).toMatch(/\.rw-title-mark\.rw-ghost \{\s*font-size: max\(28px, 5cqmin\);/);
  });
});

// User request, 7 December 2026: „‚im Acrylrahmen‘ soll keine Option sein zum Auswählen … ein Vorschlag, welches Produkt
// gedruckt werden kann im Fotoservice – nicht angezeigt, wenn man ‚Zu Hause drucken‘ ausgewählt hat. Das sind im letzten
// Schritt Erklärungen … alles soll auch visuelle Hilfe bekommen“; later that day: „entferne text und link von ‚zweiter
// Einkauf‘ … entferne ‚Als Acrylglasbild‘ … man kann aktiv auswählen, was gespeichert wird“.
describe("the print step's ideas", () => {
  const render = (props: { poster: boolean; cards: boolean; arrow: boolean; picked?: PrintExtra[] }) =>
    renderToStaticMarkup(createElement(PrintTips, { picked: [], onPick: () => {}, ...props }));
  const tips = (props: { poster: boolean; cards: boolean; arrow: boolean }) => [...render(props).matchAll(/data-tip="([a-z]+)"/g)].map((m) => m[1]);

  test("stickers first and apart from crosses; no print on acrylic of its own, no frame to buy", () => {
    expect(tips({ poster: true, cards: false, arrow: false })).toEqual(["stickers", "crosses"]);
    expect(tips({ poster: false, cards: false, arrow: false })).toEqual(["stickers", "crosses"]);
    for (const file of ["PrintSteps.tsx", "PrintGuide.tsx", "PrintPanel.tsx", "PlanPrint.tsx", "settings.ts", "shopLinks.tsx"]) {
      const code = readFileSync(`src/games/rewards/${file}`, "utf8");
      expect(code).not.toContain("acrylic?: boolean");
      expect(code).not.toContain("onAcrylic");
      expect(code).not.toContain('de: "Im Acrylrahmen"');
      expect(code).not.toContain('de: "Als Acrylglasbild"');
      expect(code).not.toContain("AcrylicLink");
    }
  });

  test("no shop's link, no „second purchase“ and no „laminate first“ on the tiles", () => {
    const html = render({ poster: false, cards: true, arrow: true });
    expect(html).not.toContain("<a ");
    expect(html).not.toContain("rw-print-tip-buy");
    expect(html).not.toMatch(/Zweiter Einkauf|Second purchase/);
    expect(html).not.toMatch(/laminieren\.|Laminate paper cards/);
    const steps = readFileSync("src/games/rewards/PrintSteps.tsx", "utf8");
    expect(steps).not.toContain("SECOND_PURCHASE");
    const tips = steps.slice(steps.indexOf("export function PrintTips"), steps.indexOf("/** How „Am Bildschirm“"));
    for (const link of ["<MarkerLink", "<StickerLink", "<VelcroLink"]) expect(tips).not.toContain(link);
  });

  test("Velcro where cards are swapped, the arrow where a plan shows what is up, each with a drawing", () => {
    expect(tips({ poster: false, cards: true, arrow: true })).toEqual(["stickers", "crosses", "arrow", "velcro", "magnets"]);
    const html = render({ poster: true, cards: true, arrow: true });
    expect(html.match(/<li>/g)).toHaveLength(4);
    // Four tiles to pick and the struck magnets beside them, each with its drawing.
    expect(html.match(/class="rw-print-tip-picture" aria-hidden="true"><svg/g)).toHaveLength(5);
  });

  // User request, 17 December 2026: „entferne … die Texte von den Optionen“ – what to do with an idea stands in the guide.
  test("a tile is its drawing and its title, with no line of explanation", () => {
    const rings = { fields: 5, onFields: () => {} };
    for (const poster of [true, false]) {
      const html = renderToStaticMarkup(
        createElement(PrintTips, { poster, cards: true, arrow: true, field: true, rings, picked: ["stickers", "arrow"], onPick: () => {} }),
      );
      for (const { title, poster: onPoster, paper } of Object.values(EXTRA_WORDS)) {
        expect(html).toContain(`<strong>${title.en}</strong></span></button>`);
        expect(html).not.toContain(onPoster.en);
        expect(html).not.toContain(paper.en);
      }
      expect(html).not.toContain("Without the arrow");
    }
  });

  // User request, 7 December 2026: „die Optionen unter ‚Fotoservice prüfen‘ sind entweder oder“ – stickers or the pen,
  // like radios; the arrow and Velcro stay boxes of their own.
  test("stickers and the pen are one choice, the arrow and Velcro boxes of their own", () => {
    const html = render({ poster: true, cards: true, arrow: true, picked: ["stickers", "velcro"] });
    expect(html).toContain('class="rw-print-tip rw-print-tip-radio" data-tip="stickers"');
    expect(html).toContain('class="rw-print-tip rw-print-tip-radio" data-tip="crosses"');
    expect(html).toContain('class="rw-print-tip rw-print-tip-box" data-tip="arrow"');
    expect(html).toContain('class="rw-print-tip rw-print-tip-box" data-tip="velcro"');
    const code = readFileSync("src/games/rewards/PrintSteps.tsx", "utf8");
    expect(code).toContain('const MARKS: PrintExtra[] = ["stickers", "crosses"]');
    expect(code).toContain("[extra, ...picked.filter((e) => !MARKS.includes(e))]");
  });

  // Same request: „zeige auch mit wenig Platz Magnete, das aber durchgestrichen ist, weil es gefährlich ist für Kinder“.
  test("magnets stand small and struck through beside Velcro, never to pick", () => {
    const html = render({ poster: true, cards: true, arrow: false });
    const magnets = html.slice(html.indexOf('data-tip="magnets"'));
    expect(html).toContain('<li class="rw-print-tip-no" data-tip="magnets">');
    expect(magnets).toContain("<s>Magnets</s>");
    expect(magnets.slice(0, magnets.indexOf("</li>"))).not.toContain("<button");
    expect(render({ poster: true, cards: false, arrow: false })).not.toContain("magnets");
  });

  // Same request: „füge dem Aufkleber-Bild ein kleines Einkaufssymbol beim Aufkleber-Spaltenblatt hinzu … auch bei
  // Klettpunkte“ – a drawn cart, never a link.
  test("the stickers' sheet and the Velcro dots carry a small drawn cart", () => {
    const html = render({ poster: true, cards: true, arrow: false });
    const tile = (id: string) => html.slice(html.indexOf(`data-tip="${id}"`), html.indexOf("</button>", html.indexOf(`data-tip="${id}"`)));
    expect(tile("stickers")).toContain('data-cart="true"');
    expect(tile("velcro")).toContain('data-cart="true"');
    expect(tile("crosses")).not.toContain('data-cart="true"');
    expect(html).toContain("<strong>Pen</strong>");
  });

  test("each tile is picked and unpicked by a tap, saved with the print options", () => {
    const html = render({ poster: true, cards: true, arrow: false, picked: ["velcro"] });
    expect(html).toMatch(/<button type="button" class="rw-print-tip rw-print-tip-box" data-tip="velcro" data-picked="true" aria-pressed="true"/);
    expect(html).toMatch(/<button type="button" class="rw-print-tip rw-print-tip-radio" data-tip="stickers" aria-pressed="false"/);
    expect(readFileSync("src/games/rewards/PrintPanel.tsx", "utf8")).toContain("onPick={(next) => onChange({ extras: next })}");
    expect(readFileSync("src/games/rewards/PlanPrint.tsx", "utf8")).toContain("onPick={onExtras}");
    expect(readFileSync("src/games/rewards/settings.ts", "utf8")).toContain("extras?: PrintExtra[];");
    expect(defaultExtras({ cards: true, arrow: true })).toEqual(["stickers", "arrow", "velcro"]);
    expect(defaultExtras({ cards: false, arrow: false, pen: true })).toEqual(["crosses"]);
  });

  // User request, 17 December 2026: „der Schritt ‚Extras‘ … ist doch schon umgebaut worden direkt in Schritt 8“ – the
  // tiles decide what a Jetzt – Dann's sheet is printed with, so nothing the step chose is lost.
  test("a Jetzt – Dann's tiles decide arrow, „Jetzt“ field or circles", () => {
    const start = defaultDraft("de");
    if (start.type !== "plan") throw new Error("Mein Tag is a plan");
    // Without a Zähler: its stars would show what is done, and there is nothing to choose.
    const day: Plan = { ...start.plan, view: "day", days: start.plan.days.map((d) => d.map((step) => ({ ...step, stars: 0 }))) };
    const swap: PlanPrintOptions = { ...DEFAULT_PLANNER_SETTINGS.print, way: "cards" };
    expect(planIdeas(day, swap)).toEqual({ cards: true, arrow: true, field: true });
    expect(planIdeas(day, { ...swap, way: "fixed" })).toEqual({ cards: false, arrow: true, field: false });
    // Untouched: the arrow and stickers, as before.
    expect(planExtras(day, swap)).toEqual(expect.arrayContaining(["stickers", "arrow", "velcro"]));
    let plan = day;
    let options = swap;
    const tap = (extra: PrintExtra) => {
      const { patch, nowField } = pickPlanExtras(plan, toggleExtra(planExtras(plan, options), extra));
      plan = { ...plan, nowField };
      options = { ...options, ...patch };
      return planExtras(plan, options).sort();
    };
    expect(tap("field")).toEqual(["field", "stickers", "velcro"]);
    expect(plan.nowField).toBe(true);
    expect(tap("field")).toEqual(["arrow", "stickers", "velcro"]);
    expect(tap("arrow")).toEqual(["stickers", "velcro"]);
    expect(options.tick).toBe("sticker");
    expect(tap("crosses")).toEqual(["crosses", "velcro"]);
    expect(options.tick).toBe("pen");
    expect(tap("arrow")).toEqual(["arrow", "crosses", "velcro"]);
    expect(options.tick).toBeUndefined();
    // Their number is asked only while there are circles.
    const rings = { fields: 5, onFields: () => {} };
    const html = (picked: PrintExtra[]) =>
      renderToStaticMarkup(createElement(PrintTips, { poster: true, cards: true, arrow: true, field: true, rings, picked, onPick: () => {} }));
    expect(html(["stickers"])).toContain("rw-field-count");
    expect(html(["stickers", "arrow"])).not.toContain("rw-field-count");
    expect(html(["stickers", "field"])).not.toContain("rw-field-count");
  });

  // User request, 7 December 2026: „ganz oben“, then „zeige ‚Bildkarten‘ vor dem eigentlichen Planer“, then „‚Bildkarten‘
  // und ‚Fotoposter‘ … nebeneinander, und man wechselt zwischen ihnen“ – the ideas first, then the tabs, the picture
  // cards first among them, then the poster and the A4 page, in both panels; the big way on to the guide last.
  test("the ideas stand at the top of the print step, then the tabs with the picture cards first", () => {
    for (const panel of ["PrintPanel.tsx", "PlanPrint.tsx"]) {
      const code = readFileSync(`src/games/rewards/${panel}`, "utf8");
      const tabs = code.slice(code.indexOf("const tabs: PrintTab[]"));
      const cards = tabs.indexOf('id: "cards"');
      expect(cards).toBeGreaterThan(0);
      for (const later of ['id: "poster"', 'id: "a4"']) expect(tabs.indexOf(later)).toBeGreaterThan(cards);
      const body = code.slice(code.indexOf('className="settings rw-print-panel"'));
      const tips = body.search(/<PrintTips\s/);
      expect(tips).toBeGreaterThan(0);
      expect(body.indexOf("<PrintTabs ")).toBeGreaterThan(tips);
      expect(body.indexOf("<GuideNext ")).toBeGreaterThan(body.indexOf("<PrintTabs "));
    }
    const names = readFileSync("src/games/rewards/PrintTabs.tsx", "utf8");
    expect(names).toContain('de: "Bildkarten"');
    expect(names).toContain('de: "Fotoposter"');
    expect(names).not.toMatch(/de: "Als /);
    expect(names).toContain('role="tab"');
  });

  // User request, 7 December 2026: „der blaue Stift soll realistischer aussehen“.
  test("the crosses' pen is drawn as a marker, with nib, cap and clip", () => {
    const steps = readFileSync("src/games/rewards/PrintSteps.tsx", "utf8");
    const pen = steps.slice(steps.indexOf("function MarkerPen"), steps.indexOf("function TickPic"));
    expect(pen.match(/<(path|rect) /g)?.length).toBeGreaterThanOrEqual(6);
    expect(steps.slice(steps.indexOf("function TickPic"), steps.indexOf("function FieldPic"))).toContain("<MarkerPen />");
  });
});

// User request, 7 December 2026: „‚Anleitung: vom Foto zur Klett-Tafel‘ soll im Wizard ein separater Schritt sein (und
// sich anpassen je nach Selektion)“; earlier that day: never folded, no emoji, headed only „Anleitung“.
describe("the guide step", () => {
  // User request, 7 December 2026: „irgendwo muss groß sichtbar sein, dass man noch einen Schritt weiter die Anleitung
  // sieht … vielleicht Anleitung rot leuchten lassen, wenn man auf dem Schritt ‚Drucken‘ ist“.
  test("on the print step the guide glows red in the stepper and a big way on leads to it", () => {
    const steps: WizardStep[] = ["edit", "style", "output", "print", "guide"];
    const row = (step: WizardStep) => renderToStaticMarkup(createElement(StepRow, { steps, step, onStep: () => {} }));
    expect(row("print").match(/rw-stepper-beckon/g)).toHaveLength(1);
    expect(row("print")).toMatch(/rw-stepper-beckon[^>]*><button[^>]*title="[^"]*"/);
    expect(row("output")).not.toContain("rw-stepper-beckon");
    expect(row("guide")).not.toContain("rw-stepper-beckon");
    const next = renderToStaticMarkup(createElement(GuideNext, { onClick: () => {} }));
    expect(next).toContain("data-guide-next");
    expect(next).toContain("One more step: the guide");
    // Nothing of it moves: a still glow, never an animation.
    const css = readFileSync("src/games/rewards/rewards.css", "utf8");
    const beckon = css.slice(css.indexOf(".rw-stepper-beckon .rw-stepper-dot"), css.indexOf(".rw-guide-next {"));
    expect(beckon).not.toContain("animation");
  });

  const guide = (props: Parameters<typeof PrintGuide>[0]) => renderToStaticMarkup(createElement(PrintGuide, props));
  const steps = (html: string) => [...html.matchAll(/data-step="([a-z]+)"/g)].map((m) => m[1]);
  const photo = { size: "10 × 15 cm", inches: "4 × 6″", cm: "5" };

  // User request, 17 December 2026: „einen Button …, der, wenn man ihn drückt, den Button oben links auf der Seite der
  // ‚Liste‘ von Plänen aufleuchten lässt“.
  test("a button under it lights the list of charts at the page's top left", () => {
    const base = { medium: "a4", cards: undefined, a4: true, extras: [], photo } as const;
    expect(guide({ ...base, extras: [] })).not.toContain("rw-guide-list");
    const off = guide({ ...base, extras: [], list: { lit: false, onFind: () => {} } });
    expect(off).toContain("Where do I find my charts again?");
    expect(off).not.toContain("At the top left");
    expect(guide({ ...base, extras: [], list: { lit: true, onFind: () => {} } })).toContain("At the top left");
    const dock = (listLit: number) => renderToStaticMarkup(createElement(WorldSwitch, { world: "print", onWorld: () => {}, listLit }));
    expect(dock(0)).not.toMatch(/rw-world-lit|rw-world-glow/);
    expect(dock(1).match(/rw-world-lit/g)).toHaveLength(1);
    expect(dock(1)).toContain("rw-world-glow");
    // The signs keep their places in Arabic too, so the glow is placed from the left.
    const css = readFileSync("src/games/rewards/rewards.css", "utf8");
    const glow = css.slice(css.indexOf(".rw-world-glow {"), css.indexOf("}", css.indexOf(".rw-world-glow {")));
    expect(glow).toContain("left: 0;");
    expect(glow).not.toContain("animation");
  });

  test("comes last, after the print, with its own address", () => {
    expect(makeSteps(true, true).at(-1)).toBe("guide");
    expect(makeSteps(false, false).slice(-2)).toEqual(["print", "guide"]);
    expect(STEP_ADDRESS.guide).toBe("anleitung");
  });

  test("is never folded, has no emoji and is headed only „Anleitung“", () => {
    const html = guide({ medium: "poster", cards: "photo", a4: true, extras: ["stickers", "crosses", "arrow", "velcro"], photo });
    expect(html).not.toContain("<details");
    expect(html).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(html).toMatch(/<h3>[^<]*<\/h3>/);
    expect(readFileSync("src/games/rewards/PrintGuide.tsx", "utf8")).toContain('de: "Anleitung",');
    for (const n of [...html.matchAll(/<\/strong><span>([^<]*)</g)].map(
      (m) =>
        m[1]
          .trim()
          .split(/\s+/)
          .filter((w) => /\p{L}/u.test(w)).length,
    ))
      expect(n).toBeLessThanOrEqual(18);
  });

  test("follows the choices: what is printed where, and each idea picked", () => {
    expect(steps(guide({ medium: "poster", cards: "photo", a4: false, extras: ["velcro", "crosses"], photo }))).toEqual([
      "save",
      "poster",
      "photos",
      "cut",
      "velcro",
      "crosses",
      "safe",
    ]);
    expect(steps(guide({ medium: "a4", a4: true, extras: ["stickers"] }))).toEqual(["home", "stickers", "safe"]);
    expect(steps(guide({ medium: "a4", cards: "a4", a4: true, extras: [] }))).toEqual(["home", "cut", "safe"]);
    // Crosses on a poster: order it on acrylic.
    expect(guide({ medium: "poster", a4: false, extras: ["crosses"] })).toMatch(/acrylic/i);
    expect(guide({ medium: "poster", a4: false, extras: ["stickers"] })).not.toContain("Für Kreuze");
    // The photo cards' size and each card's.
    const cards = guide({ medium: "a4", cards: "photo", a4: true, extras: [], photo });
    expect(cards).toContain("10 × 15 cm");
    expect(cards).toContain("5 cm");
  });

  test("the photo prints no longer carry a guide of their own", () => {
    const code = readFileSync("src/games/rewards/PhotoPrint.tsx", "utf8");
    expect(code).not.toContain("PhotoGuide");
    expect(code).not.toContain("vom Foto zur Klett-Tafel");
    expect(readFileSync("src/games/rewards/PosterPrint.tsx", "utf8")).not.toContain("PosterGuide");
    for (const panel of ["PrintPanel.tsx", "PlanPrint.tsx"]) expect(readFileSync(`src/games/rewards/${panel}`, "utf8")).toContain('if (step === "guide")');
  });
});

// User request, 7 December 2026: „Kartengröße – ich will nicht, dass der User das auswählen kann“: no size to pick, and
// a plan's photo cards take the size of their places measured on the poster or the A4 sheet.
test("the picture cards' size is never picked, and a plan's cards are measured on its sheet", () => {
  for (const file of ["PrintPanel.tsx", "PlanPrint.tsx", "PhotoPrint.tsx", "settings.ts", "photo.ts"]) {
    const code = readFileSync(`src/games/rewards/${file}`, "utf8");
    for (const gone of ["onSize", "cardSize", "CardSize", "CARD_SIZES", "Kartengröße"]) expect(code).not.toContain(gone);
  }
  const plan = readFileSync("src/games/rewards/PlanPrint.tsx", "utf8");
  expect(plan).toContain("onCardPlace={onCardPlace}");
  expect(plan).toContain("place={{ card: cardPlace");
  expect(plan).toContain('useCardPlace(a4Sheet, 1, medium === "a4" ? onCardPlace : undefined');
});

// User request, 7 December 2026: own sizes, „Quer“ first and default, no „Rand“ and no trim line, the preview big with
// „Speichern“ and „Teilen“ on it, and the door beside the size choices showing the poster big.
describe("the photo poster's panel", () => {
  const code = readFileSync("src/games/rewards/PosterPrint.tsx", "utf8");
  test("the sheet fills the poster: no margin to choose and no trim line", () => {
    for (const gone of ["rw-poster-safe", "POSTER_SAFE_MM", "posterBackdrop", "rw-poster-fancy", 'de: "Rand"']) expect(code).not.toContain(gone);
    expect(code).toContain("padding: 0");
  });
  // User request, 17 December 2026: the sizes and the door say enough; a small photo is made sharp, not warned about.
  test("no line under the sizes says what they are for, and none warns of a blurry photo", () => {
    for (const gone of ["setting-note", "FORMAT_USE", "unscharf", "rw-poster-warning"]) expect(code).not.toContain(gone);
  });
  test("lying is the default and the first answer, and an own size can be typed", () => {
    expect(posterTurn({}, false)).toBe("landscape");
    expect(code.indexOf('value: "landscape"')).toBeLessThan(code.indexOf('value: "portrait"'));
    expect(code).toContain("value: CUSTOM_POSTER");
  });
  test("the door sits with the size choices and opens the poster big; save and share sit on the preview's top edge", () => {
    const size = code.slice(code.indexOf('className="rw-poster-size"'), code.indexOf('className="rw-poster-figure"'));
    expect(size).toContain("<DoorScale");
    expect(size).toContain("onOpen=");
    // User request, 17 December 2026: a magnifier says that the drawing can be tapped.
    expect(readFileSync("src/games/rewards/DoorScale.tsx", "utf8")).toContain("<ZoomSign />");
    const figure = code.slice(code.indexOf('className="rw-poster-figure"'), code.indexOf("</figure>"));
    expect(figure).toContain("<SaveShare ");
    expect(figure.indexOf("<SaveShare ")).toBeLessThan(figure.indexOf("rw-poster-frame"));
    // The photo prints alike: the tab first, the photo under it.
    const photos = readFileSync("src/games/rewards/PhotoPrint.tsx", "utf8");
    const photo = photos.slice(photos.indexOf('className="rw-photo"'), photos.indexOf("</figure>"));
    expect(photo.indexOf("<SaveShare ")).toBeLessThan(photo.indexOf("<img "));
    // User request, 7 December 2026: „kleiner … als nur Symbol“ – drawn signs, their words only tooltip and read out.
    const save = readFileSync("src/games/rewards/SaveShare.tsx", "utf8");
    expect(save).toContain("<SaveSign />");
    expect(save).toContain("<ShareSign />");
    expect(save.match(/aria-label=\{t\((SAVE|SHARE)\)\}/g)).toHaveLength(2);
    expect(save).not.toMatch(/>\s*\{t\((SAVE|SHARE)\)\}/);
    expect(save).not.toMatch(/💾|📤/);
  });

  // User request, 7 December 2026: „optional einen Pfeil ausdrucken“ – also beside a photo poster.
  test("a poster whose arrow wanders gets its arrows on an A4 page, in three sizes", () => {
    const plan = readFileSync("src/games/rewards/PlanPrint.tsx", "utf8");
    expect(plan).toContain('const posterArrow = medium === "poster" && printsArrow(plan) && !fields;');
    expect(plan).toContain('const a4 = medium === "a4" || onPaper || rituals || posterArrow;');
    expect(plan).toContain("{posterArrow && <PosterArrowPage ");
    expect(POSTER_ARROW_MM).toHaveLength(3);
    // The guide says where the poster's arrows come from.
    expect(EXTRA_WORDS.arrow.poster.en).toContain("A4 page");
  });
});

describe("empty star fields", () => {
  // An empty ring is plainly seen, on screen and on paper (user feedback, 22 December 2026: a thin ring in the sheet's
  // light main colour on white was hardly seen, while it is the chart's point): a thick dashed line darker than the
  // main colour, and a tinted inside.
  test("the empty ring has a thick dark line and a tinted inside", () => {
    const css = readFileSync("src/games/rewards/rewards.css", "utf8");
    const ring = css.slice(css.indexOf("\n.rw-ring {")).split("}")[0];
    expect(ring).toContain("dashed color-mix(in srgb, var(--rw-main)");
    expect(ring).toContain("var(--rw-ink))");
    expect(ring).not.toMatch(/background: #fff;/);
    const width = Number(ring.match(/border: max\(([\d.]+)px/)?.[1]);
    expect(width).toBeGreaterThanOrEqual(2.5);
  });
});
