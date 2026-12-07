import { useLayoutEffect, useRef, useState } from "react";
import type { Board } from "./board";
import { type EnglishFirst, useAppLanguage, useT } from "@/lib/language";
import { NO_LINKED } from "./board";
import { BoardSheet } from "./BoardSheet";
import {
  BOARD_PROOF,
  CHART_KINDS,
  type ChartKind,
  ChartEditor,
  type Draft,
  DISPLAY,
  defaultDraft,
  draftOfKind,
  draftWithSpan,
  editedInSpan,
  editedOfKind,
  KindPic,
  kindOf,
  LookPic,
  lookOf,
  PLAN_PROOF,
  type Span,
  type SpanId,
  SpanPic,
  spanOf,
  spansOf,
  type ViewLook,
  viewLooks,
  withLook,
} from "./ChartEditor";
import { Editor } from "./Editor";
import { printsCards } from "./PlanPrint";
import { PlanSheet } from "./PlanSheet";
import { type MakeStep, makeSteps, OptionCard, OptionRow, STEP_WORDS, StepRow, WIZARD_QUESTIONS, type WizardStep } from "./PrintSteps";

export type { Draft } from "./ChartEditor";

/** Where the wizard starts: on one of the kinds (a Countdown where „Wie lange warten?“ has none, a kind the editor's quick choice asked for). */
export type WizardStart = { kind: ChartKind };

/** The wizard's steps before the chart is saved: the kind, the view where the kind has several, the chart's content, its style. */
export type Stage = "kind" | "span" | "edit" | "style";

/** The stages in their order, to tell how far the wizard was already. */
const STAGES: Stage[] = ["kind", "span", "edit", "style"];

/** Whether a step of the stepper is one of the wizard's own stages (the steps after the style come once the chart is saved). */
export const isStage = (step: WizardStep): step is Stage => (STAGES as WizardStep[]).includes(step);

/** Whether a draft can be made as it is: a board needs a task (a collecting board none), a plan a card. */
const ready = (draft: Draft) =>
  draft.type === "board" ? draft.board.tasks.length > 0 || draft.board.kind === "collect" : draft.plan.days.some((day) => day.length > 0);

/** The view a question shows first: the draft's own where its kind offers it, else the kind's first. */
const spanShownFirst = (draft: Draft, spans: Span[]): SpanId => {
  const own = spanOf(draft);
  return spans.some((span) => span.id === own) ? own : (spans[0]?.id ?? own);
};

/**
 * „＋ Neu“, for a Belohnungstafel and a Zeitplan alike, as a wizard (user request, 6 December 2026): first it asks what
 * to make – Zeitplan, Belohnungstafel, Sammeln, Erst – Dann or Wie lange warten? –, one step later, where that kind has
 * views of its own, which view (Tag, Woche, and Monat where the kind has one), then the very chart that will be made,
 * changed right on it with the same `ChartEditor` as „Bearbeiten“ on the page (user decision, November 2026), and then
 * its style in a step of its own, the sheet shown as it prints (user request, 6 December 2026: „Stil“ beside the chart's
 * box made it tall and looked odd). Both questions always show the chart of the answer picked below their cards, as it
 * prints (`ChoiceShown`; user request, 6 December 2026: „im ersten Schritt soll immer die Vorschau angezeigt werden“ –
 * „untendrunter“ –, then „auch dort“ for the view): a tap on a card only picks it and its preview follows, and the
 * arrow on the picked card (or a second tap on it) goes on. Opened on a kind (`WizardStart`, the Countdown's book, the
 * editor's quick choice) it starts at the view. On top the same row as while a chart made is changed or printed
 * (`StepRow`): the stepper with a word for every step, a step done a tap back to it; beside the sheet's tabs
 * „Weiter zu Stil“ goes on from the content and „Weiter“ from the style, which saves the chart and asks whether it is printed
 * or used on the screen.
 *
 * „Bearbeiten“ on a chart made is this very wizard too (`chart`; user request, 7 December 2026: „genau den gleichen
 * Wizard-Schritten und UI-Elementen folgen als wenn man einen neuen anlegt“): it starts at the first question with the
 * chart's own answers picked and its preview below, every step a tap away, and a change of kind or view keeps what the
 * chart has where it can (`editedOfKind`, `editedInSpan`). Nothing is saved before „Weiter“ on the style (or a later
 * step tapped), which puts the chart back in its place; „Abbrechen“ leaves it as it was.
 */
export function Wizard({
  start,
  chart,
  at,
  stepsOf,
  onDone,
  onStartOver,
}: {
  start?: WizardStart;
  /** „Bearbeiten“: the chart made, gone through the same steps and saved in its place. */
  chart?: Draft;
  /** Where „Bearbeiten“ starts: the first question, or the step tapped in the stepper of the steps after it. */
  at?: Stage;
  /** The steps of a chart from its content on (`makeSteps` with the page's print options), so the stepper stays the same after saving. */
  stepsOf?: (draft: Draft) => MakeStep[];
  /** The chart made or changed, and the step after the wizard's own to go on to. */
  onDone: (draft: Draft, next: MakeStep) => void;
  /** A board's „Von vorn“ under „Weitere Einstellungen“: its stars of the current period go. */
  onStartOver?: (board: Board) => void;
}) {
  const t = useT();
  const { id: language } = useAppLanguage();
  const [draft, setDraft] = useState<Draft>(() => chart ?? (start ? draftOfKind(start.kind, defaultDraft(language), language) : defaultDraft(language)));
  const [stage, setStage] = useState<Stage>(() =>
    chart ? (at === "span" && !spansOf(draft).length ? "edit" : (at ?? "kind")) : start ? (spansOf(draft).length ? "span" : "edit") : "kind",
  );
  // The kind and the view picked on the two questions, shown below their cards until „Weiter“ takes them.
  const [chosen, setChosen] = useState<ChartKind>(() => kindOf(draft));
  const [chosenSpan, setChosenSpan] = useState<SpanId>(() => spanShownFirst(draft, spansOf(draft)));
  // The view's „Darstellung“ picked on the question „Ansicht“, kept while another view is looked at.
  const [chosenLook, setChosenLook] = useState<ViewLook>();
  // The furthest stage reached (user request, 6 December 2026: „wenn ich zurück springe … kann ich wieder mit meiner
  // vorherigen Auswahl zum gleichen Schritt springen“): back on a question, the steps reached before stay a tap away as
  // long as its answer is still the one taken – the draft keeps everything done there. Another answer makes a new chart,
  // so the steps after it are new again.
  // A chart made has been through every step already.
  const [furthest, setFurthest] = useState<Stage>(chart ? "style" : stage);
  // A kind's chart is built from the draft so far, so going back keeps what was already chosen (its colours, a photo) –
  // and a chart made keeps its cards and stars where the other kind or view can hold them.
  const ofKind = (next: ChartKind) => (chart ? editedOfKind : draftOfKind)(next, draft, language);
  const toSpan = chart ? editedInSpan : draftWithSpan;
  // On a question the stepper and the preview already follow the answer picked there.
  const ofChosenKind = stage === "kind" ? ofKind(chosen) : draft;
  const spans = spansOf(ofChosenKind);
  const span = spans.find((s) => s.id === chosenSpan) ?? spans[0];
  const inSpan = stage === "span" && span ? toSpan(span, draft, language) : ofChosenKind;
  // The view's looks, asked with it (a counting week, a month): the one picked where the view has it, else its default.
  const looks = stage === "span" ? viewLooks(inSpan) : [];
  const look = looks.find((own) => own.id === chosenLook)?.id ?? (looks.length ? lookOf(inSpan) : undefined);
  const shown = look ? withLook(inSpan, look) : inSpan;
  // Each question's default answer, marked „Empfohlen“ and the same whatever was picked before: what a new chart starts
  // as (`defaultDraft`), the view a new chart of the kind starts in, the look a view comes in.
  const newChart = defaultDraft(language);
  const defaultKind = kindOf(newChart);
  const defaultSpan = spanOf(draftOfKind(kindOf(ofChosenKind), newChart, language));
  // The stepper's steps: the questions, then the chart's own (what follows „print or on screen?“ is decided there).
  const steps: WizardStep[] = [
    "kind",
    ...(spans.length > 0 ? (["span"] as const) : []),
    ...(stepsOf ? stepsOf(shown) : makeSteps(shown.type === "board" || printsCards(shown.plan) !== "never", false, false)),
  ];

  const go = (next: Stage, fresh = false) => {
    setStage(next);
    setFurthest((was) => (fresh || STAGES.indexOf(next) > STAGES.indexOf(was) ? next : was));
    window.scrollTo({ top: 0 });
  };
  const pickKind = (next: ChartKind) => {
    const made = ofKind(next);
    const madeSpans = spansOf(made);
    setDraft(made);
    setChosenSpan(spanShownFirst(made, madeSpans));
    go(madeSpans.length ? "span" : "edit", made !== draft);
  };
  // The question's answer is still the one the draft was made with: the steps reached after it are still that chart's.
  const unchanged =
    stage === "kind" ? chosen === kindOf(draft) : stage === "span" ? !span || (span.id === spanOf(draft) && (!look || look === lookOf(draft))) : true;
  const reached: Stage = unchanged ? furthest : stage;
  // A chart made can go to any step while the answer on screen is still its own, the print's steps after the wizard too.
  const free = !!chart && unchanged;
  // „Weiter“ on the style, or a later step of the stepper: the chart is saved, and the page asks the rest. „Weiter“ on
  // a question takes the answer picked there; a step reached before is gone to straight away with it.
  const onStep = (next: WizardStep) => {
    if (isStage(next) && STAGES.indexOf(next) > STAGES.indexOf(stage) && STAGES.indexOf(next) <= STAGES.indexOf(reached)) go(next);
    else if (free && !isStage(next)) onDone(draft, next);
    else if (stage === "kind" && next !== "kind") pickKind(chosen);
    else if (stage === "span" && next !== "kind" && next !== "span") {
      setDraft(shown);
      go("edit", shown !== draft);
    } else if (isStage(next)) go(next);
    else onDone(draft, "output");
  };

  return (
    <section
      className="rw-wizard"
      aria-label={t(
        chart ? STEP_WORDS.edit : { de: "Neu anlegen", en: "Create new", zh: "新建", hi: "नया बनाएँ", es: "Crear nuevo", ar: "إنشاء جديد", ru: "Создать" },
      )}
    >
      <StepRow steps={steps} step={stage} reached={reached} onStep={onStep} free={free} />
      {stage === "kind" && (
        <section className="rw-step-body rw-wiz-question">
          <OptionRow question={t(WIZARD_QUESTIONS.kind)} bare>
            {CHART_KINDS.map((choice) => (
              <OptionCard
                key={choice.id}
                selected={choice.id === chosen}
                recommended={choice.id === defaultKind}
                picture={<KindPic id={choice.id} />}
                title={t(choice.label)}
                note={t(KIND_HINTS[choice.id])}
                onClick={() => setChosen(choice.id)}
                onNext={() => pickKind(choice.id)}
              />
            ))}
          </OptionRow>
          <ChoiceShown title={t(CHART_KINDS.find((choice) => choice.id === chosen)?.label ?? CHART_KINDS[0].label)} draft={shown} />
        </section>
      )}
      {stage === "span" && span && (
        <section className="rw-step-body rw-wiz-question">
          <OptionRow question={t(WIZARD_QUESTIONS.span)} bare>
            {spans.map((s) => (
              <OptionCard
                key={s.id}
                selected={s.id === span.id}
                recommended={s.id === defaultSpan}
                picture={<SpanPic id={s.id} />}
                title={t(s.label)}
                note={s.hint ? t(s.hint) : undefined}
                onClick={() => setChosenSpan(s.id)}
                // Where the view asks its look below, the way on is on that question's picked card, where the step ends.
                onNext={looks.length ? undefined : () => onStep("edit")}
              />
            ))}
          </OptionRow>
          {looks.length > 0 && (
            <OptionRow question={t(DISPLAY)}>
              {looks.map((own) => (
                <OptionCard
                  key={own.id}
                  selected={own.id === look}
                  // The view's default, whatever was picked before (the first of its looks).
                  recommended={own.id === looks[0].id}
                  picture={<LookPic id={own.id} />}
                  title={t(own.label)}
                  note={own.hint ? t(own.hint) : undefined}
                  onClick={() => setChosenLook(own.id)}
                  onNext={() => onStep("edit")}
                />
              ))}
            </OptionRow>
          )}
          <ChoiceShown title={t(span.label)} draft={shown} />
        </section>
      )}
      {(stage === "edit" || stage === "style") && (
        <ChartEditor
          draft={draft}
          onChange={setDraft}
          stage={stage}
          onEdit={() => go("edit")}
          // „Weiter zu Stil“ goes on to the style, „Weiter“ there saves the chart and asks whether it is printed.
          onNext={() => onStep(stage === "edit" ? "style" : "output")}
          nextHint={stage === "style" ? t(SAVES_HINT) : undefined}
          nextDisabled={!ready(shown)}
          more={
            draft.type === "board" ? (
              <Editor
                board={draft.board}
                onChange={(patch) => setDraft({ type: "board", board: { ...draft.board, ...patch } })}
                onStartOver={onStartOver && (() => onStartOver(draft.board))}
              />
            ) : undefined
          }
        />
      )}
    </section>
  );
}

/**
 * A question's preview, always there below its cards: the chart of the answer picked, drawn as the print view draws it
 * (the A4 colour print on its side, no tabs, no examples), with no caption and no paper round it (its name is only
 * read out). It is only as tall as the screen leaves below the cards (`--wiz-room`), so cards and preview are seen
 * together without scrolling (user request, 6 December 2026: „die Vorschau etwas kleiner, damit man mehr sieht ohne zu
 * scrollen“) – and a tap on a card never scrolls the page to it (same day: „den Scroll zum Planer … nicht machen“).
 */
function ChoiceShown({ title, draft }: { title: string; draft: Draft }) {
  const t = useT();
  const box = useRef<HTMLElement>(null);
  // Measured from the page's top, not the window's, so a scrolled page keeps the same size.
  useLayoutEffect(() => {
    const fit = () => {
      const el = box.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      el.style.setProperty("--wiz-room", `${Math.max(MIN_PREVIEW, window.innerHeight - top - PREVIEW_FOOT)}px`);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  });
  const day = new Date();
  return (
    <section ref={box} className="rw-wiz-preview" aria-label={`${t(PREVIEW)}: ${title}`}>
      <div className="rw-wiz-preview-sheet">
        {draft.type === "plan" ? (
          <PlanSheet plan={draft.plan} ticks={undefined} linked={NO_LINKED} today={day} day={day} look={PLAN_PROOF} aspect={PREVIEW_ASPECT} />
        ) : (
          <BoardSheet board={draft.board} stars={undefined} linked={NO_LINKED} today={day} day={day} look={BOARD_PROOF} aspect={PREVIEW_ASPECT} />
        )}
      </div>
    </section>
  );
}

/** The least height of the preview, where the screen leaves less below the cards: then the page scrolls. */
const MIN_PREVIEW = 200;

/** Room kept under the preview to the screen's foot. */
const PREVIEW_FOOT = 12;

/** The preview's sheet: an A4 page on its side, as most charts print. */
const PREVIEW_ASPECT = 297 / 210;

/** The preview's name, before the answer it shows. */
const PREVIEW: EnglishFirst = { en: "Preview", de: "Vorschau", zh: "预览", hi: "झलक", es: "Vista previa", ar: "معاينة", ru: "Предпросмотр" };

/** What each kind is, in a line for grown-ups under its name. */
const KIND_HINTS: Record<ChartKind, EnglishFirst> = {
  plan: {
    en: "Picture cards for the day in order, without stars",
    de: "Bildkarten für den Tag der Reihe nach, ohne Sterne",
    zh: "按顺序排列的一天图片卡，没有星星",
    hi: "दिन के चित्र-कार्ड क्रम से, बिना सितारों के",
    es: "Tarjetas con dibujos del día en orden, sin estrellas",
    ar: "بطاقات مصوّرة لليوم بالترتيب، بلا نجوم",
    ru: "Карточки с картинками на день по порядку, без звёздочек",
  },
  board: {
    en: "A star for every task done, up to a reward",
    de: "Ein Stern für jede erledigte Aufgabe, bis zur Belohnung",
    zh: "每完成一项任务得一颗星，直到获得奖励",
    hi: "हर पूरे काम पर एक सितारा, इनाम तक",
    es: "Una estrella por cada tarea hecha, hasta el premio",
    ar: "نجمة لكل مهمة منجزة حتى المكافأة",
    ru: "Звёздочка за каждое дело – до награды",
  },
  collect: {
    en: "Stars along a path to a reward, with no days",
    de: "Sterne auf einem Weg zur Belohnung, ohne Tage",
    zh: "沿着小路收集星星换奖励，不按天",
    hi: "इनाम तक के रास्ते पर सितारे, बिना दिनों के",
    es: "Estrellas por un camino hasta el premio, sin días",
    ar: "نجوم على طريق نحو المكافأة، بلا أيام",
    ru: "Звёздочки по дорожке к награде, без дней",
  },
  "first-then": {
    en: "First this, then that: pairs of two cards",
    de: "Erst das, dann das: Paare aus zwei Karten",
    zh: "先做这个，再做那个：两张卡片一组",
    hi: "पहले यह, फिर वह: दो कार्डों की जोड़ियाँ",
    es: "Primero esto, luego aquello: parejas de dos tarjetas",
    ar: "أولًا هذا ثم ذاك: أزواج من بطاقتين",
    ru: "Сначала это, потом то: пары из двух карточек",
  },
  countdown: {
    en: "Hours or nights to wait until a big day",
    de: "Stunden oder Nächte warten bis zum großen Tag",
    zh: "等到重要日子前的小时或夜晚",
    hi: "बड़े दिन तक इंतज़ार के घंटे या रातें",
    es: "Horas o noches de espera hasta el gran día",
    ar: "ساعات أو ليالٍ من الانتظار حتى اليوم الكبير",
    ru: "Часы или ночи до важного дня",
  },
};

/** What „Weiter“ does in the wizard beyond going on: it saves the chart first. */
const SAVES_HINT: EnglishFirst = {
  en: "Saves the chart",
  de: "Speichert die Tafel",
  zh: "先保存",
  hi: "चार्ट सहेजता है",
  es: "Guarda la tabla",
  ar: "يحفظ اللوحة",
  ru: "Сохраняет таблицу",
};
