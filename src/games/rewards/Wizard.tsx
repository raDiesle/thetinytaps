import { type CSSProperties, useEffect, useRef, useState } from "react";
import { type EnglishFirst, useAppLanguage, useT } from "@/lib/language";
import { type ChartKind, ChartEditor, type Draft, defaultDraft, draftOfKind } from "./ChartEditor";
import { Editor } from "./Editor";

export type { Draft } from "./ChartEditor";

/** Where the wizard starts: on one of the three kinds (a Countdown where „Wie lange warten?“ has none, a kind the editor's quick choice asked for). */
export type WizardStart = { kind: ChartKind };

/** Whether a draft can be made as it is: a board needs a task (a collecting board none), a plan a card. */
const ready = (draft: Draft) =>
  draft.type === "board" ? draft.board.tasks.length > 0 || draft.board.kind === "collect" : draft.plan.days.some((day) => day.length > 0);

/** Where „Weiter zum Drucken“ or „Digital verwenden“ goes once the chart is made: the print wizard's steps, or the chart in use on the screen. */
export type WizardNext = "print" | "use";

/**
 * „＋ Neu“, for a Belohnungstafel and a Zeitplan alike: the very chart that will be made, changed right on it with the
 * same `ChartEditor` as „Bearbeiten“ on the page (user decision, November 2026), so the wizard and the page look and work
 * the same. It starts on „Mein Tag“ – its cards in one line, a star a card and no reward (`defaultDraft`) –
 * and its Zeitraum makes it a week, a month, an Erst – Dann or a path to collect on, the quick choice on top a Zeitplan,
 * a Belohnungstafel or a Countdown. Opened on a kind it starts on that kind's first chart. Two buttons make it and say
 * where it goes on (user request, 5 December 2026: instead of „Tafel anlegen“ and a stamp on printing): „Weiter zum
 * Drucken“ into the print wizard's steps, where A4, photo prints and poster are chosen and explained, and „Digital
 * verwenden“ to the chart on the screen – each saves the chart first. Without `onCancel` (nothing made yet) it can't be
 * closed: the page has nothing else to show.
 */
export function Wizard({ start, onDone, onCancel }: { start?: WizardStart; onDone: (draft: Draft, next: WizardNext) => void; onCancel?: () => void }) {
  const t = useT();
  const { id: language } = useAppLanguage();
  const [draft, setDraft] = useState<Draft>(() => (start ? draftOfKind(start.kind, defaultDraft(language), language) : defaultDraft(language)));
  // The head's height, so the editor's bar (↶ ↷ and the view switch) sticks right under it while the page scrolls.
  const head = useRef<HTMLElement>(null);
  const [headHeight, setHeadHeight] = useState(0);
  useEffect(() => {
    const el = head.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setHeadHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <section
      className="rw-wizard"
      aria-label={t({ de: "Neu anlegen", en: "Create new", zh: "新建", hi: "नया बनाएँ", es: "Crear nuevo", ar: "إنشاء جديد", ru: "Создать" })}
      style={{ "--rw-head-h": `${headHeight}px` } as CSSProperties}
    >
      {/* On top and in sight while the page scrolls (user feedback, November 2026): the buttons that make it, on the left. */}
      <header ref={head} className="rw-wizard-head">
        <span className="rw-wizard-actions">
          {ready(draft) && (
            <>
              <button type="button" className="rw-wizard-done" title={t(TO_PRINT_HINT)} onClick={() => onDone(draft, "print")}>
                <span aria-hidden>🖨️</span> {t(TO_PRINT)}
              </button>
              <button type="button" className="rw-wizard-done rw-wizard-digital" title={t(DIGITAL_HINT)} onClick={() => onDone(draft, "use")}>
                <span aria-hidden>👆</span> {t(DIGITAL)}
              </button>
            </>
          )}
          {onCancel && (
            <button type="button" className="rw-wizard-back" onClick={onCancel}>
              {t({ de: "Abbrechen", en: "Cancel", zh: "取消", hi: "रद्द करें", es: "Cancelar", ar: "إلغاء", ru: "Отмена" })}
            </button>
          )}
        </span>
      </header>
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

/** „Weiter zum Drucken“: makes the chart and goes on to the print wizard's steps. */
const TO_PRINT: EnglishFirst = {
  en: "Continue to print",
  de: "Weiter zum Drucken",
  zh: "继续去打印",
  hi: "प्रिंट के लिए आगे बढ़ें",
  es: "Seguir para imprimir",
  ar: "متابعة إلى الطباعة",
  ru: "Дальше к печати",
};
const TO_PRINT_HINT: EnglishFirst = {
  en: "Saves the chart, then choose paper, photo prints or a poster",
  de: "Speichert die Tafel, dann Papier, Fotoabzüge oder Poster wählen",
  zh: "先保存，再选择纸张、冲印照片或海报",
  hi: "चार्ट सहेजता है, फिर कागज़, फ़ोटो प्रिंट या पोस्टर चुनें",
  es: "Guarda la tabla; después se elige papel, copias fotográficas o póster",
  ar: "يحفظ اللوحة، ثم اختاروا الورق أو الصور المطبوعة أو الملصق",
  ru: "Сохраняет таблицу, потом выберите бумагу, фотоотпечатки или постер",
};
/** „Digital verwenden“: makes the chart and shows it in use on the screen. */
const DIGITAL: EnglishFirst = {
  en: "Use on screen",
  de: "Digital verwenden",
  zh: "在屏幕上使用",
  hi: "स्क्रीन पर इस्तेमाल करें",
  es: "Usar en pantalla",
  ar: "الاستخدام على الشاشة",
  ru: "Пользоваться на экране",
};
const DIGITAL_HINT: EnglishFirst = {
  en: "Saves the chart; your child taps it on the device",
  de: "Speichert die Tafel; das Kind tippt am Gerät",
  zh: "先保存，孩子在设备上点",
  hi: "चार्ट सहेजता है; बच्चा डिवाइस पर छूता है",
  es: "Guarda la tabla; se toca en el dispositivo",
  ar: "يحفظ اللوحة، ويلمسها الطفل على الجهاز",
  ru: "Сохраняет таблицу; ребёнок нажимает на экране",
};
