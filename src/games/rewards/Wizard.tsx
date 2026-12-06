import { useState } from "react";
import { type EnglishFirst, useAppLanguage, useT } from "@/lib/language";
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
  KindPic,
  PLAN_PROOF,
  type Span,
  SpanPic,
  spansOf,
} from "./ChartEditor";
import { Editor } from "./Editor";
import { EditDialog } from "./pageParts";
import { printsCards } from "./PlanPrint";
import { PlanSheet } from "./PlanSheet";
import { makeSteps, OptionCard, OptionRow, StepRow, WIZARD_QUESTIONS, type WizardStep } from "./PrintSteps";

export type { Draft } from "./ChartEditor";

/** Where the wizard starts: on one of the kinds (a Countdown where „Wie lange warten?“ has none, a kind the editor's quick choice asked for). */
export type WizardStart = { kind: ChartKind };

/** The wizard's steps before the chart is saved: the kind, the view where the kind has several, the chart's content, its style. */
type Stage = "kind" | "span" | "edit" | "style";

/** Whether a draft can be made as it is: a board needs a task (a collecting board none), a plan a card. */
const ready = (draft: Draft) =>
  draft.type === "board" ? draft.board.tasks.length > 0 || draft.board.kind === "collect" : draft.plan.days.some((day) => day.length > 0);

/**
 * „＋ Neu“, for a Belohnungstafel and a Zeitplan alike, as a wizard (user request, 6 December 2026): first it asks what
 * to make – Zeitplan, Belohnungstafel, Sammeln, Erst – Dann or Wie lange warten? –, one step later, where that kind has
 * views of its own, which view (Tag, Woche, and Monat where the kind has one), then the very chart that will be made,
 * changed right on it with the same `ChartEditor` as „Bearbeiten“ on the page (user decision, November 2026), and then
 * its style in a step of its own, the sheet shown as it prints (user request, 6 December 2026: „Stil“ beside the chart's
 * box made it tall and looked odd). Every choice of the two questions carries a magnifier: a tap shows that chart as it
 * prints (`ChoicePreview`), so a grown-up sees what each one is before picking. Opened on a kind (`WizardStart`, the
 * Countdown's book, the editor's quick choice) it starts at the view. On top the same row as while a chart made is
 * changed or printed (`StepRow`): the stepper with a word for every step, „← Zurück“ to the step before and „Weiter“,
 * which on the style saves the chart and asks whether it is printed or used on the screen.
 */
export function Wizard({ start, onDone }: { start?: WizardStart; onDone: (draft: Draft) => void }) {
  const t = useT();
  const { id: language } = useAppLanguage();
  const [draft, setDraft] = useState<Draft>(() => (start ? draftOfKind(start.kind, defaultDraft(language), language) : defaultDraft(language)));
  const [stage, setStage] = useState<Stage>(() =>
    start ? (spansOf(draftOfKind(start.kind, defaultDraft(language), language), true).length ? "span" : "edit") : "kind",
  );
  const [peek, setPeek] = useState<{ title: string; draft: Draft; pick: () => void } | null>(null);
  // A kind's chart is built from the draft so far, so going back keeps what was already chosen (its colours, a photo).
  const ofKind = (next: ChartKind) => draftOfKind(next, draft, language);
  const spans = spansOf(draft, true);
  // The stepper's steps: the questions, then the chart's own (what follows „print or on screen?“ is decided there).
  const steps: WizardStep[] = [
    "kind",
    ...(spans.length > 0 ? (["span"] as const) : []),
    ...makeSteps(draft.type === "board" || printsCards(draft.plan) !== "never", false, false),
  ];

  const go = (next: Stage) => {
    setStage(next);
    window.scrollTo({ top: 0 });
  };
  const pickKind = (next: ChartKind) => {
    const made = ofKind(next);
    setDraft(made);
    go(spansOf(made, true).length ? "span" : "edit");
  };
  const pickSpan = (span: Span) => {
    setDraft(draftWithSpan(span, draft, language));
    go("edit");
  };
  // „Weiter“ on the style, or a later step of the stepper: the chart is saved, and the page asks the rest.
  const onStep = (next: WizardStep) => (next === "kind" || next === "span" || next === "edit" || next === "style" ? go(next) : onDone(draft));

  return (
    <section
      className="rw-wizard"
      aria-label={t({ de: "Neu anlegen", en: "Create new", zh: "新建", hi: "नया बनाएँ", es: "Crear nuevo", ar: "إنشاء جديد", ru: "Создать" })}
    >
      <StepRow steps={steps} step={stage} onStep={onStep} nextHint={stage === "style" ? t(SAVES_HINT) : undefined} disabled={!ready(draft)} />
      {stage === "kind" && (
        <section className="rw-step-body rw-wiz-question">
          <OptionRow question={t(WIZARD_QUESTIONS.kind)}>
            {CHART_KINDS.map((choice) => (
              <Choice
                key={choice.id}
                selected={false}
                picture={<KindPic id={choice.id} />}
                title={t(choice.label)}
                note={t(KIND_HINTS[choice.id])}
                onPick={() => pickKind(choice.id)}
                onPeek={() => setPeek({ title: t(choice.label), draft: ofKind(choice.id), pick: () => pickKind(choice.id) })}
              />
            ))}
          </OptionRow>
        </section>
      )}
      {stage === "span" && (
        <section className="rw-step-body rw-wiz-question">
          <OptionRow question={t(WIZARD_QUESTIONS.span)}>
            {spans.map((span) => (
              <Choice
                key={span.id}
                selected={false}
                picture={<SpanPic id={span.id} />}
                title={t(span.label)}
                note={span.hint ? t(span.hint) : undefined}
                onPick={() => pickSpan(span)}
                onPeek={() => setPeek({ title: t(span.label), draft: draftWithSpan(span, draft, language), pick: () => pickSpan(span) })}
              />
            ))}
          </OptionRow>
        </section>
      )}
      {(stage === "edit" || stage === "style") && (
        <ChartEditor
          draft={draft}
          onChange={setDraft}
          making
          stage={stage}
          more={
            draft.type === "board" ? (
              <Editor board={draft.board} onChange={(patch) => setDraft({ type: "board", board: { ...draft.board, ...patch } })} />
            ) : undefined
          }
        />
      )}
      {peek && (
        <ChoicePreview
          title={peek.title}
          draft={peek.draft}
          onPick={() => {
            const pick = peek.pick;
            setPeek(null);
            pick();
          }}
          onClose={() => setPeek(null)}
        />
      )}
    </section>
  );
}

/**
 * One answer of the wizard's questions: the card of „Drucken oder am Bildschirm?“ (`OptionCard`: picture, name, a line
 * on what it is), a tap on it picks it, and in its top corner a magnifier of its own that shows its preview.
 */
function Choice({
  selected,
  picture,
  title,
  note,
  onPick,
  onPeek,
}: {
  selected: boolean;
  picture: React.ReactNode;
  title: string;
  note?: string;
  onPick: () => void;
  onPeek: () => void;
}) {
  const t = useT();
  const label = `${t(PREVIEW)}: ${title}`;
  return (
    <div className="rw-wiz-choice">
      <OptionCard selected={selected} onClick={onPick} picture={picture} title={title} note={note} />
      <button type="button" className="rw-wiz-peek" aria-label={label} title={label} onClick={onPeek}>
        <MagnifierPic />
      </button>
    </div>
  );
}

/** A magnifier in the ink of the small drawings: the sign that a tap shows what the choice looks like. */
function MagnifierPic() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <circle cx="10" cy="10" r="6" fill="#fff" />
      <path d="M14.5 14.5 20 20" />
    </svg>
  );
}

/**
 * A choice's preview: the chart it makes, drawn as the print view draws it (the A4 colour print, no tabs, no examples),
 * with „Diese nehmen“ under it, which picks it as a tap on its card does.
 */
function ChoicePreview({ title, draft, onPick, onClose }: { title: string; draft: Draft; onPick: () => void; onClose: () => void }) {
  const t = useT();
  const day = new Date();
  return (
    <EditDialog title={title} wide onClose={onClose}>
      <div className="rw-wiz-preview">
        <div className="rw-wiz-preview-sheet">
          {draft.type === "plan" ? (
            <PlanSheet plan={draft.plan} ticks={undefined} linked={NO_LINKED} today={day} day={day} look={PLAN_PROOF} aspect={PREVIEW_ASPECT} />
          ) : (
            <BoardSheet board={draft.board} stars={undefined} linked={NO_LINKED} today={day} day={day} look={BOARD_PROOF} aspect={PREVIEW_ASPECT} />
          )}
        </div>
        <div className="rw-step-row rw-wiz-preview-row">
          <button type="button" className="rw-step-next" onClick={onPick}>
            {t(TAKE_THIS)} →
          </button>
        </div>
      </div>
    </EditDialog>
  );
}

/** The preview's sheet: an A4 page on its side, as most charts print. */
const PREVIEW_ASPECT = 297 / 210;

/** The magnifier's name, before the choice it shows. */
const PREVIEW: EnglishFirst = { en: "Preview", de: "Vorschau", zh: "预览", hi: "झलक", es: "Vista previa", ar: "معاينة", ru: "Предпросмотр" };

/** The preview's button: picks the choice shown. */
const TAKE_THIS: EnglishFirst = { en: "Take this one", de: "Diese nehmen", zh: "就选这个", hi: "यही चुनें", es: "Elegir esta", ar: "اختيار هذه", ru: "Выбрать" };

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
