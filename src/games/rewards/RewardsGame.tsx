import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { SeoText } from "@/components/SeoText";
import { Sky } from "@/components/Sky";
import { MenuHead } from "@/components/MenuTop";
import { categoryHref, categoryOf } from "@/content/games";
import { useGameSettings } from "@/lib/common";
import { type Localized, useAppLanguage, useT } from "@/lib/language";
import { takeFinishedStep } from "@/lib/routine";
import { useStepAddress } from "@/lib/stepAddress";
import { useStoredSettings } from "@/lib/storage";
import { type Board, boardSame, boardShift, fourWeeks, parseCellKey, OLDEST_BACK, type StarLog, startOver } from "./board";
import { BoardScreen } from "./BoardScreen";
import { useBoardTitle } from "./BoardSheet";
import { Certificate, CERTIFICATE } from "./Certificate";
import { photoKeysOf } from "./chartPhoto";
import { keepOnlyEdits, readLibrary, seedLibrary } from "./photoEdit";
import { keepOnlyPhotos } from "./photoStore";
import { type ChartType, MARK_BY_ID, PLAN_TEMPLATES, TEMPLATES } from "./catalog";
import { loadLinkedDays } from "./linked";
import { PanelButton, type PageWorld, useComputer, WorldSwitch } from "./pageParts";
import { counting, fromOlder, type Plan, parseRoutineStep, starsOf, stepsOn, waitOf } from "./plan";
import { fixedPlan, PlanPrint, planPosterSheet, planWay, printsCards } from "./PlanPrint";
import {
  type MakeStep,
  makeSteps,
  nextStepIn,
  type Output,
  OutputStep,
  type PrintStep,
  type StepNext,
  StepRow,
  STEP_ADDRESS,
  stepAfter,
  type WherePick,
  type WizardStep,
} from "./PrintSteps";
import { PlanScreen } from "./PlanScreen";
import { TODAY, usePlanTitle } from "./PlanSheet";
import { PLANNER_SETTINGS_KEY, plannerDefaults } from "./planSettings";
import { boardPosterSheet, boardWay, PrintPanel } from "./PrintPanel";
import { EARLIER, LATER, REVIEW, Review, usePeriodLabel, YESTERDAY } from "./Review";
import { NO_STARS, pageStart, REWARDS_SETTINGS_KEY, REWARDS_STARS_KEY, rewardsDefaults } from "./settings";
import { type ChartKind, spansOf } from "./ChartEditor";
import { opensEditor } from "./openEditor";
import { type Draft, isStage, type Stage, Wizard, type WizardStart } from "./Wizard";
import { ActSign } from "./SheetAction";
import "./rewards.css";
import "./planner.css";

/** The page's name, in the menu head and the browser tab: both things it makes, as parents search for them. */
export const REWARDS_TITLE: Localized = {
  de: "Belohnungstafel & Zeitplan",
  en: "Reward Chart & Schedule",
  zh: "奖励表和时间表",
  hi: "इनाम चार्ट और समय-सारणी",
  es: "Tabla de premios y horario",
  ar: "لوحة المكافآت والجدول الزمني",
  ru: "Таблица наград и расписание",
};

/** „Tafel löschen“ / „Plan löschen“ and their questions, on a tab's 🗑️. */
const DELETE_BOARD: Localized = {
  de: "Tafel löschen",
  en: "Delete chart",
  zh: "删除奖励表",
  hi: "चार्ट मिटाएँ",
  es: "Borrar tabla",
  ar: "حذف اللوحة",
  ru: "Удалить таблицу",
};
const DELETE_PLAN: Localized = {
  de: "Plan löschen",
  en: "Delete plan",
  zh: "删除时间表",
  hi: "योजना मिटाएँ",
  es: "Borrar plan",
  ar: "حذف الخطة",
  ru: "Удалить план",
};
const ASK_DELETE_BOARD: Localized = {
  de: "„{name}“ ganz löschen?",
  en: "Delete “{name}” completely?",
  zh: "彻底删除“{name}”吗？",
  hi: "“{name}” पूरी तरह मिटाएँ?",
  es: "¿Borrar «{name}» por completo?",
  ar: "حذف «{name}» نهائيًا؟",
  ru: "Удалить «{name}» полностью?",
};

type Panel = "review" | "certificate";

/** How far a plan's day view goes back and ahead: a week either way. */
const DAYS_BACK = 7;
const DAYS_AHEAD = 6;

/**
 * The wizard: closed, open on its first chart, on one of the kinds (`CHART_KINDS`), or on the chart shown at one of
 * its steps (`edit`, „Bearbeiten“: the same wizard for a chart made, user request, 7 December 2026). `opened` counts the
 * times it was opened, so each opening starts it anew while the chart it saves on the way changes underneath.
 */
type WizardState = null | { start?: WizardStart; edit?: Stage; opened: number };

/** What an address opens: a board, a plan of the day, or a Countdown to a big day („Wie lange warten?“, H-05) – three of the editor's kinds. */
export type PageKind = ChartKind;

/**
 * The Belohnungstafel and the Tagesplan on one page: the grown-up's boards (stars to collect) and plans (the day in
 * pictures) side by side in one row on top, the one chosen as big as the screen allows. „＋ Neu“ opens the wizard,
 * the chart itself changed right on it (`ChartEditor`, the same as „Bearbeiten“); with nothing made yet (a first visit)
 * the page is the wizard. Above the chart arrows to earlier days. Two worlds on top (`WorldSwitch`): „Am Bildschirm“,
 * the chart in use, and „Bearbeiten“, one step after the other under the stepper (`StepRow`): the editor, the
 * question „print or on screen?“, then the print's questions and the print. Not a game: no GameShell, no play time counted, so the
 * evening routine and its star still work when play time is over. `/tagesplan/` opens the same page on a plan,
 * `/wie-lange-warten/` on a Countdown, and the router state `OPEN_EDITOR` (the shelf's ring calendar) straight in the editor.
 */
export function RewardsGame({ type: routeType = "board" }: { type?: PageKind }) {
  const t = useT();
  const location = useLocation();
  const category = categoryOf(location.pathname);
  const computer = useComputer();
  const [stored, setStored] = useStoredSettings(REWARDS_STARS_KEY, { log: NO_STARS });
  const [boards, updateBoards] = useGameSettings(REWARDS_SETTINGS_KEY, rewardsDefaults(stored.log));
  const [plans, updatePlans] = useGameSettings(PLANNER_SETTINGS_KEY, plannerDefaults(stored.log));
  const [linked] = useState(loadLinkedDays);
  const [panel, setPanel] = useState<Panel | null>(null);
  // The shelf's ring calendar opens straight into „Bearbeiten“ – the wizard on the chart shown, or a new one where none is made.
  const [wizardState, setWizard] = useState<WizardState>(() => (opensEditor(location.state) ? { edit: "kind", opened: 0 } : null));
  const openings = useRef(0);
  /** The step the wizard open shows, told by it (`onStage`), with the opening it belongs to. */
  const [wizardAt, setWizardAt] = useState<{ opened: number; stage: Stage }>();
  /** The chart the wizard open now has saved last (`keep`), so its next change takes that one's place. */
  const keptId = useRef<string>(undefined);
  /** The step of the print's questions shown (after the wizard's own), none while the chart is used on screen or made. */
  const [step, setStep] = useState<MakeStep | null>(null);
  /** The print's steps gone through this visit on one chart, so they stay ticked after a jump back (user request, 17 December 2026). */
  const [been, setBeen] = useState<{ id: string; steps: MakeStep[] }>();
  /** Opened by the world „Drucken“: the question „print or on screen?“ starts with „Drucken“ picked, its question where to print shown. */
  const [printFirst, setPrintFirst] = useState(false);
  // The answer picked on „Drucken oder am Bildschirm?“, kept here so „Weiter“ beside „Zurück“ goes on with it.
  const [outputPick, setOutputPick] = useState<Output>();
  /** Weeks (days, months) back from the current one on a board, days from today on a plan; 0 is now. */
  const [back, setBack] = useState(0);
  // The world „Alle Pläne“ (user request, 7 December 2026): the charts' tabs, „＋ Neu“ and the way to other days over
  // the chart in use. Not stored, so every visit opens on the chart alone.
  const [listOpen, setListOpen] = useState(false);
  const boardTitle = useBoardTitle();
  const planTitle = usePlanTitle();

  // Each address opens its own kind, as each has its own book on the shelf: `/tagesplan/` a plan, `/belohnungstafel/` a
  // board, `/wie-lange-warten/` a Countdown – until a tab or the wizard shows another chart.
  const [wanted, setType] = useState<PageKind>(routeType);
  const [chosen, setChosen] = useState(false);
  const board: Board | undefined = boards.boards.find((b) => b.id === boards.current) ?? boards.boards[0];
  // Plans as an older version saved them read as today's (its two-card „Jetzt – Dann“ view).
  const allPlans = plans.plans.map(fromOlder);
  const lastPlan: Plan | undefined = allPlans.find((p) => p.id === plans.current) ?? allPlans[0];
  // The Countdown has a book of its own: the Zeitplan's book opens a plan of the day, „Wie lange warten?“ a Countdown –
  // each the wizard on its kind where none is made, with the other charts behind it.
  const countdownPlan = lastPlan?.view === "countdown" ? lastPlan : allPlans.find((p) => p.view === "countdown");
  const dayPlan = lastPlan && lastPlan.view !== "countdown" ? lastPlan : allPlans.find((p) => p.view !== "countdown");
  const waiting = wanted === "countdown";
  const currentPlan = chosen ? lastPlan : waiting ? countdownPlan : dayPlan;
  // A plan whose cards count stars is a Belohnungstafel too: the Belohnungstafel's book opens on it where no board is made.
  const rewardPlan = currentPlan && counting(currentPlan) ? currentPlan : allPlans.find(counting);
  // Nothing made yet (a first visit): the page is the wizard, which can't be closed, as there is nothing behind it.
  const empty = !board && !lastPlan;
  // Only the other kind made (a plan, the Belohnungstafel's book opened): the wizard on the asked kind, the other behind it.
  // A Countdown asked for and none made: the wizard on a new one, with the other charts behind it.
  const start = waiting
    ? { type: "plan" as const, wizard: !countdownPlan }
    : pageStart(wanted === "board" ? "board" : "plan", { board: !!board || !!rewardPlan, plan: !!currentPlan });
  const type: ChartType = start.type === "board" && !board ? "plan" : start.type;
  const plan = start.type === "board" && !board ? rewardPlan : currentPlan;
  /** The chart shown, as the wizard and the editor take it. */
  const shownDraft: Draft | undefined = type === "board" ? board && { type: "board", board } : plan && { type: "plan", plan };
  // „Bearbeiten“ needs a chart to work on: where the address asks for a kind none is made of, the wizard makes one.
  const asked = wizardState && (!wizardState.edit || shownDraft) ? wizardState : null;
  const wizard: WizardState = asked ?? (start.wizard ? (waiting ? { start: { kind: "countdown" as const }, opened: 0 } : { opened: 0 }) : null);
  const editing = wizard?.edit && shownDraft;
  const log = stored.log;
  const setLog = (next: StarLog) => setStored({ log: next });
  const today = new Date();
  // Making a chart (its steps, where ‹ › don't show) is about the current period: a day or week looked back at while
  // using it stays for the way back, but is never what the editor shows or the print takes.
  const shift = step ? 0 : back;
  const boardDay = shift === 0 || !board ? today : boardShift(board, today, -shift);
  const planDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + (plan && plan.view !== "week" ? -shift : 0), 12);

  // Back from a game a plan's card opened (the brushing): that card gets its tick, whatever time of day the game counted.
  useEffect(() => {
    const finished = takeFinishedStep(location.pathname);
    if (!finished) return;
    const { planId, key } = parseRoutineStep(finished);
    // A card with a Zähler gets all its stars at once: the game was the whole task.
    const { day, taskId } = parseCellKey(key);
    const routinePlan = allPlans.find((p) => p.id === planId);
    const step = routinePlan && stepsOn(routinePlan, day).find((s) => s.id === taskId);
    const most = step ? Math.max(1, starsOf(step)) : 1;
    if ((log[planId]?.[key] ?? 0) < most) setLog({ ...log, [planId]: { ...log[planId], [key]: most } });
  }, []);

  // The photos kept on this device belong to the charts and to „Meine Fotos“: an edited photo taken off a chart, of a
  // chart deleted, or made in a wizard left without making the chart goes once nothing is being made – not before, so a
  // photo taken off and put on again while the chart is changed is still there – and with it its recipe; an original stays while „Meine
  // Fotos“ lists it. The first visit with „Meine Fotos“ puts the photos already on the charts into it.
  const photoKeys = [...photoKeysOf([...boards.boards, ...allPlans])].sort().join(" ");
  const making = !!wizard || !!step;
  useEffect(() => {
    if (making) return;
    const onCharts = new Set(photoKeys.split(" ").filter(Boolean));
    const library = readLibrary() ?? seedLibrary(onCharts, Date.now());
    keepOnlyEdits(onCharts);
    keepOnlyPhotos(new Set([...onCharts, ...library.map((p) => p.key)]));
  }, [photoKeys, making]);

  // Another board, plan or view starts at today again.
  const shownId = type === "board" ? `${board?.id}|${board?.kind}` : `${plan?.id}|${plan?.view}`;
  useEffect(() => setBack(0), [shownId]);

  // A tab says which board or plan it is: its own heading or the child's name, else the template's name.
  const boardTab = (b: Board) => {
    const template = TEMPLATES.find((tpl) => tpl.id === b.template);
    return b.title.trim() || b.childName.trim() || !template ? boardTitle(b) : t(template.label);
  };
  const planTab = (p: Plan) => {
    const template = PLAN_TEMPLATES.find((tpl) => tpl.id === p.template);
    // A Countdown in hours counts hours: its own heading, never the template's „Wie oft noch schlafen?“.
    return p.childName.trim() || !template || (p.view === "countdown" && waitOf(p) === "hours") ? planTitle(p) : t(template.label);
  };

  const changeBoard = (patch: Partial<Board>) => updateBoards({ boards: boards.boards.map((b) => (b.id === board?.id ? { ...b, ...patch } : b)) });
  const changePlan = (next: Plan) => updatePlans({ plans: allPlans.map((p) => (p.id === next.id ? next : p)) });
  const show = (shown: ChartType) => {
    setWizard(null);
    setStep(null);
    setType(shown);
    setChosen(true);
  };
  /** A chart's id, the same for a board and a plan. */
  const idOf = (draft: Draft) => (draft.type === "board" ? draft.board.id : draft.plan.id);
  /**
   * A change the wizard saves at once (user request, 7 December 2026: „jede Änderung speichert sofort“): it takes the
   * place of the chart the wizard works on – the one shown under „Bearbeiten“, or the one it saved before – in the
   * other row where its kind made a board a plan or back, its stars gone where it was made anew; a new chart is added.
   * The wizard stays open on it, also where it was the page's first (a first visit).
   */
  const keep = (draft: Draft) => {
    const id = idOf(draft);
    const was = keptId.current ?? (editing ? idOf(shownDraft) : undefined);
    const put = <T extends { id: string }>(list: T[], own: T | undefined) =>
      own ? (was && list.some((c) => c.id === was) ? list.map((c) => (c.id === was ? own : c)) : [...list, own]) : list.filter((c) => c.id !== was);
    updateBoards({ boards: put(boards.boards, draft.type === "board" ? draft.board : undefined), ...(draft.type === "board" ? { current: id } : {}) });
    updatePlans({ plans: put(allPlans, draft.type === "plan" ? draft.plan : undefined), ...(draft.type === "plan" ? { current: id } : {}) });
    if (was && was !== id) setLog(Object.fromEntries(Object.entries(log).filter(([own]) => own !== was)));
    keptId.current = id;
    setType(draft.type);
    setChosen(true);
    if (!wizardState && wizard) setWizard(wizard);
  };
  const showBoard = (id: string) => {
    updateBoards({ current: id });
    show("board");
  };
  const showPlan = (id: string) => {
    updatePlans({ current: id });
    show("plan");
  };
  const toggle = (which: Panel) => {
    setWizard(null);
    setStep(null);
    setPanel(panel === which ? null : which);
  };
  // A Countdown has no cards and skips the step that asks for them; „medium“ only where cards are cut out, since where
  // the sheet goes is asked under „Drucken“. How a Jetzt – Dann is marked is picked on the print step's tiles. A step the
  // chart lacks shows the next one it has.
  const hasWay = type === "board" || (!!plan && printsCards(plan) !== "never");
  const way = type === "board" ? boardWay(boards.print) : plan ? planWay(plan, plans.print) : "fixed";
  const steps = makeSteps(hasWay, way === "cards");
  /** A chart's steps from its content on, with the page's print options – the wizard's stepper too, so it never changes on saving. */
  const stepsOf = (draft: Draft) => {
    const own = draft.type === "board" ? boardWay(boards.print) : planWay(draft.plan, plans.print);
    const cards = draft.type === "board" || printsCards(draft.plan) !== "never";
    return makeSteps(cards, own === "cards");
  };
  const shownStep = step && !steps.includes(step) ? nextStepIn(steps, step) : step;
  // The guide's button lights „Alle Pläne“ at the top left, until the guide is left (user request, 17 December 2026).
  const [listLit, setListLit] = useState(0);
  useEffect(() => setListLit(0), [shownStep]);
  const list = { lit: listLit > 0, onFind: () => setListLit((n) => n + 1) };
  // A step shown is done from then on, and so are those before it; one that only comes later (Format, once the cards are
  // to be swapped) is new until it was shown itself.
  const beenSteps = been && been.id === shownId ? been.steps : undefined;
  useEffect(() => {
    if (wizard || !shownStep || !shownId) return;
    const through = steps.slice(0, steps.indexOf(shownStep) + 1);
    setBeen((was) => ({ id: shownId, steps: [...new Set([...(was?.id === shownId ? was.steps : []), ...through])] }));
  }, [shownStep, shownId, !wizard]);
  // Every step of the wizard and of the print's questions has its own address, `?seite=art` … `?seite=drucken` (user
  // request, 7 December 2026: „jeder Schritt im Wizard sollte eine andere URL haben, damit das Analytics-Tracking
  // einfacher ist“); the chart in use and „Alle Pläne“ name none.
  const addressStep = wizard ? (wizardAt?.opened === wizard.opened ? wizardAt.stage : undefined) : (shownStep ?? undefined);
  useStepAddress(addressStep && STEP_ADDRESS[addressStep]);
  /** The stepper over the print's questions: the wizard's own steps first, as while the chart is made. */
  const pageSteps: WizardStep[] = ["kind", ...(shownDraft && spansOf(shownDraft).length ? (["span"] as const) : []), ...steps];
  /** „Bearbeiten“: the wizard on the chart shown, at its step „Bearbeiten“ (user request, 7 December 2026) or the step asked for. */
  const openEdit = (at: Stage = "edit") => {
    setPanel(null);
    setStep(null);
    setPrintFirst(false);
    setListOpen(false);
    keptId.current = undefined;
    setWizard({ edit: at, opened: ++openings.current });
    window.scrollTo({ top: 0 });
  };
  /** A step of the stepper or „Weiter“: one of the wizard's own on the chart, else a question of the print, shown from its top. */
  const goStep = (next: WizardStep) => {
    if (isStage(next)) return openEdit(next);
    setWizard(null);
    setPanel(null);
    setStep(next);
    setOutputPick(undefined);
    setPrintFirst(false);
    window.scrollTo({ top: 0 });
  };
  /**
   * The world switch (user request, 7 December 2026: four signs where „Tafeln & Optionen“ and „Abbrechen“ stood):
   * „Alle Pläne“, the charts' tabs with „＋ Neu“ and the way to other days over the chart in use; the chart in use
   * alone; „Bearbeiten“, the wizard at its step „Bearbeiten“; or „Drucken“, the same wizard from its first question
   * about paper, „Drucken“ already picked (user request, 6 December 2026). Leaving the wizard by it keeps every change,
   * as each was saved at once.
   */
  const switchWorld = (to: PageWorld) => {
    if (to === "make") openEdit();
    else if (to === "print") {
      goStep("output");
      setPrintFirst(true);
    } else {
      show(type);
      // Back to the chart alone, it shows today again, as the child knows it.
      if (to === "use") {
        setBack(0);
        setPanel(null);
      }
      setListOpen(to === "list");
    }
  };
  const openWizard = (start?: WizardStart) => {
    setPanel(null);
    setStep(null);
    // The wizard has the page: the list folds away, its questions and preview right under the stepper.
    setListOpen(false);
    keptId.current = undefined;
    setWizard({ start, opened: ++openings.current });
  };
  /** What the wizard made, after „Weiter“ on „Stil“ or a later step tapped: saved, and shown at the step asked for. */
  const made = (draft: Draft, next: MakeStep) => {
    keep(draft);
    show(draft.type);
    setStep(next);
    setOutputPick(undefined);
    // The wizard may have been scrolled far down: the new chart starts at the top of the page.
    window.scrollTo({ top: 0 });
  };
  /** „Print or on screen?“ answered: on to the print's first question, or the chart in use, its options folded away. */
  const output = (to: Output) => {
    if (to === "print") return goStep(steps[steps.indexOf("output") + 1]);
    show(type);
    setListOpen(false);
    window.scrollTo({ top: 0 });
  };
  /**
   * Deleting a chart from its tab's 🗑️ (user request, 1 December 2026: never the one open in the editor): its stars go
   * with it, and where it was shown the first of the rest takes its place – or, with nothing left, the wizard.
   */
  const removeBoard = (gone: Board) => {
    const rest = boards.boards.filter((b) => b.id !== gone.id);
    setLog(Object.fromEntries(Object.entries(log).filter(([id]) => id !== gone.id)));
    updateBoards({ boards: rest, current: boards.current === gone.id ? (rest[0]?.id ?? "") : boards.current });
    if (type === "board" && board?.id === gone.id) setPanel(null);
  };
  const removePlan = (gone: Plan) => {
    const rest = allPlans.filter((p) => p.id !== gone.id);
    setLog(Object.fromEntries(Object.entries(log).filter(([id]) => id !== gone.id)));
    updatePlans({ plans: rest, current: plans.current === gone.id ? (rest[0]?.id ?? "") : plans.current });
    if (type === "plan" && plan?.id === gone.id) setPanel(null);
  };
  /** The tab's 🗑️: asks first, naming the chart. */
  const askRemove = (name: string, remove: () => void) => {
    if (window.confirm(t(ASK_DELETE_BOARD).replace("{name}", name))) remove();
  };

  // The other charts that may share the big poster (T-39): a routine goes on top of a chart of stars.
  const posterCharts = [
    ...boards.boards.map((b) => ({ id: b.id, label: boardTab(b), kind: "board" as const, sheet: boardPosterSheet(b, today, boards.print) })),
    ...allPlans.map((p) => ({
      id: p.id,
      label: planTab(p),
      kind: counting(p) ? ("board" as const) : ("plan" as const),
      sheet: planPosterSheet(fixedPlan(p), today),
    })),
  ];
  const shownChart = type === "board" ? board?.id : plan?.id;
  const companions = posterCharts.filter((c) => c.id !== shownChart);
  // „Drucken“ counts as picked where it was the way in or one of its answers already stands marked.
  const printMedium = type === "board" ? boards.print.medium : plans.print.medium;
  const outputPicked: Output | undefined = outputPick ?? (printFirst || printMedium ? "print" : undefined);
  /** „Weiter“ beside „Zurück“ on the print's questions: on with the answer picked; the guide after the print is the last step. */
  const pageNext: StepNext | undefined =
    shownStep === "output"
      ? { onClick: () => outputPicked && output(outputPicked), disabled: !outputPicked, changed: `${outputPicked}${printMedium}` }
      : shownStep && shownStep !== "guide" && !isStage(shownStep)
        ? { onClick: () => goStep(stepAfter(shownStep)), changed: JSON.stringify(type === "board" ? boards.print : plans.print) }
        : undefined;
  const print = (step: PrintStep | "where", onAnswered?: () => void, where?: WherePick) =>
    type === "board"
      ? board && (
          <PrintPanel
            board={board}
            options={boards.print}
            companions={companions}
            step={step}
            where={where}
            onAnswered={onAnswered}
            onChange={(patch) => updateBoards({ print: { ...boards.print, ...patch } })}
            list={list}
          />
        )
      : plan && (
          <PlanPrint
            plan={plan}
            day={planDay}
            options={plans.print}
            companions={companions}
            step={step}
            where={where}
            onAnswered={onAnswered}
            onChange={(patch) => updatePlans({ print: { ...plans.print, ...patch } })}
            onPlan={changePlan}
            list={list}
          />
        );
  const screen =
    type === "board"
      ? board && <BoardScreen board={board} log={log} setLog={setLog} linked={linked} day={boardDay} onCertificate={() => setPanel("certificate")} />
      : plan && <PlanScreen plan={plan} log={log} setLog={setLog} linked={linked} day={planDay} />;
  // The chart in use on the screen, neither made nor printed: what the child taps every day.
  const daily = !empty && !wizard && !step;
  /** The world the switch shows on: the list, the chart in use, the wizard's steps on the chart, or the questions about paper after them. */
  const world: PageWorld = wizard ? "make" : shownStep ? "print" : listOpen ? "list" : "use";
  const review = type === "board" && !!board && board.kind !== "collect";
  const certificate = type === "board" && !!board && board.tasks.length > 0;
  const main = wizard ? (
    <Wizard
      key={wizard.opened}
      start={wizard.start}
      chart={editing ? shownDraft : undefined}
      at={wizard.edit}
      stepsOf={stepsOf}
      been={editing ? beenSteps : undefined}
      onAnew={() => setBeen(undefined)}
      onDone={made}
      onKeep={keep}
      onStage={(stage) => setWizardAt({ opened: wizard.opened, stage })}
      // „Von vorn“ under a board's „Weitere Einstellungen“: the stars of the period shown go.
      onStartOver={(own) => setLog(startOver(log, own, boardDay))}
    />
  ) : shownStep === "output" ? (
    <OutputStep
      printing={printFirst}
      picked={outputPicked}
      onPick={setOutputPick}
      onOutput={output}
      where={(pick) => print("where", () => output("print"), pick)}
    />
  ) : shownStep && !isStage(shownStep) ? (
    // Every question goes on to the step after it (the one the chart has, `nextStepIn`); the guide is the last.
    print(shownStep, shownStep === "guide" ? undefined : () => goStep(stepAfter(shownStep)))
  ) : panel === "certificate" && certificate && board ? (
    <Certificate
      key={board.id}
      board={board}
      color={boards.print.color}
      onChange={changeBoard}
      onEdit={() => openEdit("edit")}
      onClose={() => setPanel(null)}
    />
  ) : panel === "review" && review && board ? (
    <Review board={board} log={log} linked={linked} onClose={() => setPanel(null)} />
  ) : (
    <div className="rw-main">{screen}</div>
  );

  return (
    <main className={`start-screen rw-page-screen${computer ? " rw-computer" : ""}${daily ? "" : " rw-making"}${empty ? "" : " rw-docked"}`}>
      {/* The page of the book and the families reading at its foot, as on every menu. */}
      <Sky />
      {/* The first screen: everything down to the chart, which fills what is left of it. */}
      <div className="rw-first">
        <MenuHead
          to={category ? categoryHref(category) : "/"}
          back={
            category
              ? t(category.title)
              : t({ de: "Alle Spiele", en: "All games", zh: "全部游戏", hi: "सभी खेल", es: "Todos los juegos", ar: "كل الألعاب", ru: "Все игры" })
          }
          title={t(REWARDS_TITLE)}
        />

        {/*
          The four worlds at the top left beside the ✕ corner (user request, 7 December 2026: in the place of „Tafeln &
          Optionen“ and „Abbrechen“). Nothing made yet: the wizard has the page, with nothing to switch to.
        */}
        {!empty && (
          <div className="rw-world-dock">
            <WorldSwitch world={world} onWorld={switchWorld} listLit={shownStep === "guide" ? listLit : 0} />
          </div>
        )}
        {/* Only in „Alle Pläne“: the tabs, „＋ Neu“ and the way to other days (the other worlds leave the page to the chart, the wizard or the print). */}
        {world === "list" && (
          <div className="rw-pickers">
            {/* Under the heading on the left the charts made and „＋ Neu“, the modes on the right (user request, 2 December 2026). */}
            <div className="rw-topbar">
              <nav
                className="rw-boards"
                aria-label={t({
                  de: "Tafeln und Pläne",
                  en: "Charts and plans",
                  zh: "奖励表和时间表",
                  hi: "चार्ट और योजनाएँ",
                  es: "Tablas y planes",
                  ar: "اللوحات والخطط",
                  ru: "Таблицы и планы",
                })}
              >
                {/* „＋ Neu“ first, far left (user request, 5 December 2026). */}
                <button type="button" className="rw-add" onClick={() => openWizard()}>
                  ＋ {t({ de: "Neu", en: "New", zh: "新建", hi: "नया", es: "Nuevo", ar: "جديد", ru: "Создать" })}
                </button>
                {boards.boards.map((b) => {
                  const shown = type === "board" && b.id === board?.id;
                  return (
                    <span key={b.id} className="rw-tab">
                      <button type="button" className={shown ? "selected" : undefined} aria-pressed={shown} onClick={() => showBoard(b.id)}>
                        <span aria-hidden>{TEMPLATES.find((tpl) => tpl.id === b.template)?.emoji ?? MARK_BY_ID.get(b.mark)?.emoji}</span> {boardTab(b)}
                      </button>
                      <TabDelete label={`${t(DELETE_BOARD)}: ${boardTab(b)}`} onClick={() => askRemove(boardTab(b), () => removeBoard(b))} />
                    </span>
                  );
                })}
                {allPlans.map((p) => {
                  const shown = type === "plan" && p.id === plan?.id;
                  return (
                    <span key={p.id} className="rw-tab">
                      <button type="button" className={shown ? "selected" : undefined} aria-pressed={shown} onClick={() => showPlan(p.id)}>
                        <span aria-hidden>{PLAN_TEMPLATES.find((tpl) => tpl.id === p.template)?.emoji ?? "🗓️"}</span> {planTab(p)}
                      </button>
                      <TabDelete label={`${t(DELETE_PLAN)}: ${planTab(p)}`} onClick={() => askRemove(planTab(p), () => removePlan(p))} />
                    </span>
                  );
                })}
              </nav>
              {/*
                In the same row as „＋ Neu“ and the tabs, right after them (user request, 6 December 2026: „verschiebe die
                Optionen in die gleiche Zeile … damit wir Platz sparen“): the way to earlier days and a board's looks back.
              */}
              <div className="rw-topbar-tools">
                {/* The view is chosen under „Bearbeiten“ (its Zeitraum); here only the way to earlier days. */}
                {type === "board" && board && board.kind !== "collect" && panel !== "review" && (
                  <div className="rw-switch">
                    <PeriodNav board={board} day={boardDay} back={back} setBack={setBack} />
                  </div>
                )}
                {type === "plan" && plan && plan.view !== "week" && (
                  <div className="rw-switch">
                    <DayNav day={planDay} shift={-back} setShift={(shift) => setBack(-shift)} />
                  </div>
                )}
                {/* A board's looks back belong to its use on screen. */}
                {(review || certificate) && (
                  <div className="rw-mode-row">
                    {review && <PanelButton open={panel === "review"} onClick={() => toggle("review")} emoji="📜" label={t(REVIEW)} />}
                    {certificate && <PanelButton open={panel === "certificate"} onClick={() => toggle("certificate")} emoji="🏅" label={t(CERTIFICATE)} />}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* The stepper above the step, as in the wizard, „Zurück“ and „Weiter“ at its start; not sticky (user request, 5 December 2026). */}
        {shownStep && !wizard && <StepRow steps={pageSteps} step={shownStep} been={beenSteps} onStep={goStep} free next={pageNext} />}
        {main}
      </div>
      <SeoText />
    </main>
  );
}

/**
 * A tab's 🗑️: a small round button on its right end, drawn bin in red under the mouse. Never on the chart open in the
 * editor, which can't delete itself while it is changed (user request, 1 December 2026).
 */
function TabDelete({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="rw-tab-delete" title={label} aria-label={label} onClick={onClick}>
      <ActSign act="delete" />
    </button>
  );
}

/** ‹ and › around the day, week or month of a board: back to earlier ones to add a forgotten star, never into the future. */
function PeriodNav({ board, day, back, setBack }: { board: Board; day: Date; back: number; setBack: (back: number) => void }) {
  const t = useT();
  const label = usePeriodLabel();
  const kind = board.kind;
  return (
    <span className="rw-period">
      <button type="button" aria-label={t(EARLIER)} disabled={back >= OLDEST_BACK[kind]} onClick={() => setBack(back + 1)}>
        ‹
      </button>
      <span className={`rw-period-label${boardSame(board, day, new Date()) ? "" : " past"}`}>{label(kind, back, day, fourWeeks(board))}</span>
      <button type="button" aria-label={t(LATER)} disabled={back === 0} onClick={() => setBack(back - 1)}>
        ›
      </button>
    </span>
  );
}

/** ‹ and › around a plan's day: a week back and ahead, to see what tomorrow brings or tick yesterday's. */
function DayNav({ day, shift, setShift }: { day: Date; shift: number; setShift: (shift: number) => void }) {
  const t = useT();
  const { speechLang } = useAppLanguage();
  const label =
    shift === 0
      ? t(TODAY)
      : shift === 1
        ? t({ de: "Morgen", en: "Tomorrow", zh: "明天", hi: "आने वाला कल", es: "Mañana", ar: "غدًا", ru: "Завтра" })
        : shift === -1
          ? t(YESTERDAY)
          : new Intl.DateTimeFormat(speechLang, { weekday: "short", day: "numeric", month: "numeric" }).format(day);
  return (
    <span className="rw-period">
      <button type="button" aria-label={t(EARLIER)} disabled={shift <= -DAYS_BACK} onClick={() => setShift(shift - 1)}>
        ‹
      </button>
      <span className={`rw-period-label${shift === 0 ? "" : " past"}`}>{label}</span>
      <button type="button" aria-label={t(LATER)} disabled={shift >= DAYS_AHEAD} onClick={() => setShift(shift + 1)}>
        ›
      </button>
    </span>
  );
}
