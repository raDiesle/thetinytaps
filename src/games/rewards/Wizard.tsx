import { useState } from "react";
import { type EnglishFirst, useAppLanguage, useT } from "@/lib/language";
import { type ChartKind, ChartEditor, type Draft, defaultDraft, draftOfKind } from "./ChartEditor";
import { Editor } from "./Editor";
import { printsCards } from "./PlanPrint";
import { makeSteps, StepRow } from "./PrintSteps";

export type { Draft } from "./ChartEditor";

/** Where the wizard starts: on one of the three kinds (a Countdown where „Wie lange warten?“ has none, a kind the editor's quick choice asked for). */
export type WizardStart = { kind: ChartKind };

/** Whether a draft can be made as it is: a board needs a task (a collecting board none), a plan a card. */
const ready = (draft: Draft) =>
  draft.type === "board" ? draft.board.tasks.length > 0 || draft.board.kind === "collect" : draft.plan.days.some((day) => day.length > 0);

/**
 * „＋ Neu“, for a Belohnungstafel and a Zeitplan alike: the very chart that will be made, changed right on it with the
 * same `ChartEditor` as „Bearbeiten“ on the page (user decision, November 2026), so the wizard and the page look and work
 * the same. It starts on „Mein Tag“ – its cards in one line, a star a card and no reward (`defaultDraft`) –
 * and its Zeitraum makes it a week, a month, an Erst – Dann or a path to collect on, the quick choice on top a Zeitplan,
 * a Belohnungstafel or a Countdown. Opened on a kind it starts on that kind's first chart. On top the same small row as
 * while a chart made is changed or printed (`StepRow`), on its step 1 „Erstellen“: its one „Weiter“ saves the chart and
 * asks whether it is printed or used on the screen (user request, 5 December 2026: one „Weiter“, no „Abbrechen“ and no
 * „Digital verwenden“ beside it – a tab on top leads to another chart).
 */
export function Wizard({ start, onDone }: { start?: WizardStart; onDone: (draft: Draft) => void }) {
  const t = useT();
  const { id: language } = useAppLanguage();
  const [draft, setDraft] = useState<Draft>(() => (start ? draftOfKind(start.kind, defaultDraft(language), language) : defaultDraft(language)));
  // Only to count the steps in the row's name: what comes after „print or on screen?“ is decided there.
  const steps = makeSteps(draft.type === "board" || printsCards(draft.plan) !== "never", false);
  return (
    <section
      className="rw-wizard"
      aria-label={t({ de: "Neu anlegen", en: "Create new", zh: "新建", hi: "नया बनाएँ", es: "Crear nuevo", ar: "إنشاء جديد", ru: "Создать" })}
    >
      <StepRow steps={steps} step="edit" creating onStep={() => onDone(draft)} nextHint={t(SAVES_HINT)} disabled={!ready(draft)} />
      <ChartEditor
        draft={draft}
        onChange={setDraft}
        making
        more={
          draft.type === "board" ? (
            <Editor board={draft.board} onChange={(patch) => setDraft({ type: "board", board: { ...draft.board, ...patch } })} />
          ) : undefined
        }
      />
    </section>
  );
}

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
