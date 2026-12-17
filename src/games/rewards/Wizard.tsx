import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Board } from "./board";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { type EnglishFirst, useAppLanguage, useT } from "@/lib/language";
import { screenChanged } from "@/lib/tapGuard";
import { useTimers } from "@/lib/timers";
import { NO_LINKED } from "./board";
import { BoardSheet } from "./BoardSheet";
import {
  BOARD_PROOF,
  CHART_KINDS,
  type ChartKind,
  ChartEditor,
  type Draft,
  defaultDraft,
  draftOfKind,
  draftWithSpan,
  editedInSpan,
  editedOfKind,
  KindPic,
  kindOf,
  PLAN_PROOF,
  type Span,
  type SpanId,
  SpanPic,
  spanOf,
  spansOf,
} from "./ChartEditor";
import { Editor } from "./Editor";
import { printsCards } from "./PlanPrint";
import { PlanSheet } from "./PlanSheet";
import { type MakeStep, makeSteps, OptionCard, OptionRow, STEP_WORDS, type StepNext, StepRow, WIZARD_QUESTIONS, type WizardStep } from "./PrintSteps";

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

/** The kinds „Art“ shows at once; the others wait behind „Mehr“ (user request, 17 December 2026: most want one of these two). */
const FIRST_KINDS: ChartKind[] = ["plan", "board"];

/**
 * A draft as `draftOfKind` or `editedOfKind` made it, in its kind's first view where it was made anew: the first answer
 * of „Ansicht“ is the recommended one and the one picked (user request, 17 December 2026: „‚empfohlen‘ soll immer die
 * erste Option sein“ – a Countdown started in its second).
 */
const inFirstSpan = (made: Draft, from: Draft, language: TargetLanguageId): Draft => {
  const [first] = spansOf(made);
  return made === from || !first ? made : draftWithSpan(first, made, language);
};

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
 * box made it tall and looked odd). A new chart starts with no kind picked, so nothing stands below the cards and
 * „Weiter“ is held until one is chosen (user request, 17 December 2026: „der User muss sich entscheiden, erst dann
 * taucht unten die Vorschau auf“), and only the two kinds most want are there at first, the others behind „Mehr“ (same
 * day). Both questions show the chart of the answer picked below their cards, as it
 * prints (`ChoiceShown`; user request, 6 December 2026: „im ersten Schritt soll immer die Vorschau angezeigt werden“ –
 * „untendrunter“ –, then „auch dort“ for the view): a tap on a card only picks it and its preview follows, and
 * „Weiter“ beside „Zurück“ (or a second tap on the picked card) goes on. Opened on a kind (`WizardStart`, the Countdown's book, the
 * editor's quick choice) it starts at the view. On top the same row as while a chart made is changed or printed
 * (`StepRow`): „Zurück“ and „Weiter“ side by side, then the stepper with a word for every step, a step done a tap back
 * to it; „Weiter“ on the style saves the chart and asks whether it is printed or used on the screen.
 *
 * „Bearbeiten“ on a chart made is this very wizard too (`chart`; user request, 7 December 2026: „genau den gleichen
 * Wizard-Schritten und UI-Elementen folgen als wenn man einen neuen anlegt“): it starts at the step asked for – the
 * page's „Bearbeiten“ at the step „Bearbeiten“ (same day) – with the chart's own answers picked, every step a tap away,
 * and a change of kind or view keeps what the chart has where it can (`editedOfKind`, `editedInSpan`).
 *
 * **Every change is saved at once** (`onKeep`; user request, 7 December 2026: „jede Änderung speichert sofort, ohne
 * dass man ‚Weiter‘ klicken muss“): once the questions are answered – on „Bearbeiten“ and „Stil“ – each change of the
 * draft goes to the page, which puts it in the chart's place (a new chart is made by the first). An answer only picked
 * on a question is not yet a change; „Weiter“ takes it. So there is nothing to cancel: the page's switch leaves the
 * wizard with everything kept.
 */
export function Wizard({
  start,
  chart,
  at,
  stepsOf,
  been,
  onAnew,
  onDone,
  onKeep,
  onStartOver,
  onStage,
}: {
  start?: WizardStart;
  /** The step shown, told the page at each change so the address names it (`?seite=`, `STEP_ADDRESS`). */
  onStage?: (stage: Stage) => void;
  /** „Bearbeiten“: the chart made, gone through the same steps and saved in its place. */
  chart?: Draft;
  /** Where „Bearbeiten“ starts: the first question, or the step tapped in the stepper of the steps after it. */
  at?: Stage;
  /** The steps of a chart from its content on (`makeSteps` with the page's print options), so the stepper stays the same after saving. */
  stepsOf?: (draft: Draft) => MakeStep[];
  /** The print's steps gone through before on this chart, still ticked in the stepper after a jump back. */
  been?: MakeStep[];
  /** Another kind or view was taken: the chart is a new one, so its print's steps are new again too. */
  onAnew?: () => void;
  /** The chart made or changed, and the step after the wizard's own to go on to. */
  onDone: (draft: Draft, next: MakeStep) => void;
  /** Each change of the chart once its questions are answered, saved at once. */
  onKeep: (draft: Draft) => void;
  /** A board's „Von vorn“ under „Weitere Einstellungen“: its stars of the current period go. */
  onStartOver?: (board: Board) => void;
}) {
  const t = useT();
  const { id: language } = useAppLanguage();
  const [draft, setDraft] = useState<Draft>(() => {
    if (chart) return chart;
    const first = defaultDraft(language);
    return start ? inFirstSpan(draftOfKind(start.kind, first, language), first, language) : first;
  });
  const [stage, setStage] = useState<Stage>(() =>
    chart ? (at === "span" && !spansOf(draft).length ? "edit" : (at ?? "kind")) : start ? (spansOf(draft).length ? "span" : "edit") : "kind",
  );
  // The kind and the view picked on the two questions, shown below their cards until „Weiter“ takes them; a new chart
  // has no kind yet.
  const [chosen, setChosen] = useState<ChartKind | undefined>(() => (chart || start ? kindOf(draft) : undefined));
  // „Mehr“ tapped, or a kind from behind it already picked: all kinds are shown, and stay so.
  const [allKinds, setAllKinds] = useState(() => !FIRST_KINDS.includes(kindOf(draft)));
  // How often the preview was tapped: each time „Weiter“ lights, the way on it points to.
  const [pointed, setPointed] = useState(0);
  const [chosenSpan, setChosenSpan] = useState<SpanId>(() => spanShownFirst(draft, spansOf(draft)));
  // The furthest stage reached (user request, 6 December 2026: „wenn ich zurück springe … kann ich wieder mit meiner
  // vorherigen Auswahl zum gleichen Schritt springen“): back on a question, the steps reached before stay a tap away as
  // long as its answer is still the one taken – the draft keeps everything done there. Another answer makes a new chart,
  // so the steps after it are new again.
  // A chart made has been through every step already.
  const [furthest, setFurthest] = useState<Stage>(chart ? "style" : stage);
  // A kind's chart is built from the draft so far, so going back keeps what was already chosen (its colours, a photo) –
  // and a chart made keeps its cards and stars where the other kind or view can hold them.
  const ofKind = (next: ChartKind) => inFirstSpan((chart ? editedOfKind : draftOfKind)(next, draft, language), draft, language);
  const toSpan = chart ? editedInSpan : draftWithSpan;
  // On a question the stepper and the preview already follow the answer picked there.
  const ofChosenKind = stage === "kind" && chosen ? ofKind(chosen) : draft;
  const spans = spansOf(ofChosenKind);
  const span = spans.find((s) => s.id === chosenSpan) ?? spans[0];
  const shown = stage === "span" && span ? toSpan(span, draft, language) : ofChosenKind;
  // The stepper's steps: the questions, then the chart's own (what follows „print or on screen?“ is decided there).
  const steps: WizardStep[] = [
    "kind",
    ...(spans.length > 0 ? (["span"] as const) : []),
    ...(stepsOf ? stepsOf(shown) : makeSteps(shown.type === "board" || printsCards(shown.plan) !== "never", false, false)),
  ];

  // Every change on „Bearbeiten“ or „Stil“ is saved at once, the draft a question's „Weiter“ made too; the chart as it
  // came in is not saved again, while a new chart is saved as it reaches „Bearbeiten“, even with every answer the
  // recommended one (it then is the default draft unchanged).
  const kept = useRef<Draft | undefined>(chart);
  useEffect(() => {
    if (draft === kept.current || (stage !== "edit" && stage !== "style")) return;
    kept.current = draft;
    onKeep(draft);
  }, [draft, stage]);

  useEffect(() => onStage?.(stage), [stage]);

  const go = (next: Stage, fresh = false) => {
    screenChanged();
    if (fresh) onAnew?.();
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
  // A tap on a question's preview goes nowhere (user request, 17 December 2026): it says to go step by step, its
  // question first, and lights „Weiter“.
  const pointOn = () => {
    setPointed((n) => n + 1);
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" });
  };
  // The question's answer is still the one the draft was made with: the steps reached after it are still that chart's.
  const unchanged = stage === "kind" ? chosen === kindOf(draft) : stage === "span" ? !span || span.id === spanOf(draft) : true;
  const reached: Stage = unchanged ? furthest : stage;
  // A chart made can go to any step while the answer on screen is still its own, the print's steps after the wizard too.
  const free = !!chart && unchanged;
  // „Weiter“ on the style, or a later step of the stepper: the chart is saved, and the page asks the rest. „Weiter“ on
  // a question takes the answer picked there; a step reached before is gone to straight away with it.
  const onStep = (next: WizardStep) => {
    if (isStage(next) && STAGES.indexOf(next) > STAGES.indexOf(stage) && STAGES.indexOf(next) <= STAGES.indexOf(reached)) go(next);
    else if (free && !isStage(next)) onDone(draft, next);
    else if (stage === "kind" && next !== "kind") {
      if (chosen) pickKind(chosen);
    } else if (stage === "span" && next !== "kind" && next !== "span") {
      setDraft(shown);
      go("edit", shown !== draft);
    } else if (isStage(next)) go(next);
    else onDone(draft, "output");
  };

  // „Weiter“ beside „Zurück“: a question goes on with the answer picked, „Bearbeiten“ to the style, and „Stil“ saves the
  // chart and asks whether it is printed. What is picked or made on the step lights it at each change.
  const next: StepNext =
    stage === "kind"
      ? { onClick: () => chosen && pickKind(chosen), disabled: !chosen, changed: `${chosen}${pointed}` }
      : stage === "span"
        ? { onClick: () => onStep("edit"), changed: `${chosenSpan}${pointed}` }
        : {
            onClick: () => onStep(stage === "edit" ? "style" : "output"),
            disabled: !ready(shown),
            hint: stage === "style" ? t(SAVES_HINT) : undefined,
            changed: draft,
          };

  return (
    <section
      className="rw-wizard"
      aria-label={t(
        chart ? STEP_WORDS.edit : { de: "Neu anlegen", en: "Create new", zh: "新建", hi: "नया बनाएँ", es: "Crear nuevo", ar: "إنشاء جديد", ru: "Создать" },
      )}
    >
      <StepRow steps={steps} step={stage} reached={reached} been={unchanged ? been : undefined} onStep={onStep} free={free} next={next} />
      {stage === "kind" && (
        <section className="rw-step-body rw-wiz-question">
          <OptionRow question={t(WIZARD_QUESTIONS.kind)} bare className={allKinds ? undefined : "rw-kinds-first"}>
            {CHART_KINDS.filter((choice) => allKinds || FIRST_KINDS.includes(choice.id)).map((choice, i) => (
              <OptionCard
                key={choice.id}
                selected={choice.id === chosen}
                recommended={i === 0}
                picture={<KindPic id={choice.id} />}
                title={t(choice.label)}
                note={t(KIND_HINTS[choice.id])}
                onClick={() => setChosen(choice.id)}
                onNext={() => pickKind(choice.id)}
              />
            ))}
            {!allKinds && (
              <button type="button" className="rw-kinds-more" aria-expanded={false} title={t(MORE_KINDS)} onClick={() => setAllKinds(true)}>
                <span className="rw-kinds-more-dots" aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
                {t(MORE)}
              </button>
            )}
          </OptionRow>
          {chosen && (
            <ChoiceShown
              key={chosen}
              title={t(CHART_KINDS.find((choice) => choice.id === chosen)?.label ?? CHART_KINDS[0].label)}
              draft={shown}
              step={1}
              onTap={pointOn}
            />
          )}
        </section>
      )}
      {stage === "span" && span && (
        <section className="rw-step-body rw-wiz-question">
          <OptionRow question={t(WIZARD_QUESTIONS.span)} bare>
            {spans.map((s, i) => (
              <OptionCard
                key={s.id}
                selected={s.id === span.id}
                recommended={i === 0}
                picture={<SpanPic id={s.id} />}
                title={t(s.label)}
                note={s.hint ? t(s.hint) : undefined}
                onClick={() => setChosenSpan(s.id)}
                onNext={() => onStep("edit")}
              />
            ))}
          </OptionRow>
          <ChoiceShown key={span.id} title={t(span.label)} draft={shown} step={2} onTap={pointOn} />
        </section>
      )}
      {(stage === "edit" || stage === "style") && (
        <ChartEditor
          draft={draft}
          onChange={setDraft}
          stage={stage}
          onEdit={() => go("edit")}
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
 * It is only a preview: a tap on it never goes on to „Bearbeiten“ but lays a slip over it that says to go step by step –
 * choose at this question's number (`step`) above, then „Weiter“, which lights with it (`onTap`; user request, 17
 * December 2026: „dem User klar gemacht wird, dass man dem Wizard folgen muss“). One button covers the whole sheet, so
 * nothing drawn on it is tapped by itself; another answer takes the slip away (the preview is keyed by it).
 */
function ChoiceShown({ title, draft, step, onTap }: { title: string; draft: Draft; step: number; onTap: () => void }) {
  const t = useT();
  const { later, clearAll } = useTimers();
  const [told, setTold] = useState(false);
  const tell = () => {
    clearAll();
    setTold(true);
    later(() => setTold(false), TOLD_MS);
    onTap();
  };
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
        <button type="button" className="rw-wiz-tap" title={t(PREVIEW)} aria-label={`${t(PREVIEW)}: ${title}`} onClick={tell} />
        <p className="rw-wiz-told" role="status">
          {told && (
            <span>
              <strong>{t(STEP_BY_STEP)}</strong>
              {t(CHOOSE_FIRST).replace("{n}", String(step))}
            </span>
          )}
        </p>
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

/** How long the slip over a tapped preview stays. */
const TOLD_MS = 7000;

/** The slip over a tapped preview: its first words … */
const STEP_BY_STEP: EnglishFirst = {
  en: "One step at a time",
  de: "Schritt für Schritt",
  zh: "一步一步来",
  hi: "एक-एक कदम करके",
  es: "Paso a paso",
  ar: "خطوة بخطوة",
  ru: "Шаг за шагом",
};

/** … and what to do first, {n} the number of the step shown. */
const CHOOSE_FIRST: EnglishFirst = {
  en: "This is only a preview. First choose above for step {n}, then “Next”. You can change the chart after that.",
  de: "Das ist nur die Vorschau. Erst oben bei Schritt {n} auswählen, dann „Weiter“. Bearbeiten können Sie danach.",
  zh: "这只是预览。请先在上方完成第 {n} 步的选择，再点“下一步”，之后就可以编辑。",
  hi: "यह सिर्फ़ झलक है। पहले ऊपर चरण {n} में चुनें, फिर “आगे”। उसके बाद आप इसे बदल सकते हैं।",
  es: "Esto es solo una vista previa. Primero elija arriba en el paso {n} y luego «Siguiente». Después podrá editar la tabla.",
  ar: "هذه معاينة فقط. اختاروا أولًا في الأعلى في الخطوة {n}، ثم «التالي». بعد ذلك يمكنكم التعديل.",
  ru: "Это только предпросмотр. Сначала выберите вариант выше на шаге {n}, затем «Далее». Изменить таблицу можно потом.",
};

/** The slip beside the first two kinds that brings the others … */
const MORE: EnglishFirst = { en: "More", de: "Mehr", zh: "更多", hi: "और", es: "Más", ar: "المزيد", ru: "Ещё" };

/** … and what it brings, in its tooltip. */
const MORE_KINDS: EnglishFirst = {
  en: "Show more kinds of charts",
  de: "Weitere Arten zeigen",
  zh: "显示更多类型",
  hi: "और तरह के चार्ट दिखाएँ",
  es: "Mostrar más tipos de tablas",
  ar: "عرض أنواع أخرى من اللوحات",
  ru: "Показать другие виды таблиц",
};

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
    zh: "离大日子还有几个小时或几个晚上",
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
  zh: "会先保存这张表",
  hi: "चार्ट सहेजता है",
  es: "Guarda la tabla",
  ar: "يحفظ اللوحة",
  ru: "Сохраняет таблицу",
};
