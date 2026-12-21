import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { type EnglishFirst, type Texts, useT } from "@/lib/language";
import { screenTap } from "@/lib/tapGuard";
import { BackArrowIcon, DESIGN, PencilIcon, PRINT, PrinterIcon } from "./pageParts";
import { EXTRA_WORDS, GUIDE } from "./PrintGuide";
import { type CardsMedium, MAX_TICK_FIELDS, type PrintExtra, type PrintMedium, type PrintWay } from "./settings";

// Making a chart as a wizard (user request, 3 December 2026: „das Drucken mehr als Wizard aufbauen, mit visuellen
// Hilfen bei jedem Schritt … ggf. mit Vor- und Nachteilen der Wahl“): the chart's content is changed, then its style,
// then it is decided whether it is printed or used on the screen, and for paper whether its cards stay fixed or can be
// swapped, where it is printed, and last it is printed – the pages as they come out shown only there,
// at the end of the questions. Each choice is a card with a small drawing of what it makes and its pros (✓) and cons
// (–). A stepper names every step in one word (user request, 6 December 2026: „einen schönen Wizard-Stepper, der mit
// einem Wort jeden Schritt beschreibt“, replacing the bare „Weiter“ of 5 December).

/** The steps of making a chart, in their order. */
export type MakeStep = "edit" | "style" | "output" | "way" | "medium" | "print" | "guide";

/** A step of the stepper: the wizard (＋ Neu) asks the kind and the view before the chart's own steps. */
export type WizardStep = "kind" | "span" | MakeStep;

/** A step for paper after the question „print or on screen?“: what the print panels show. */
export type PrintStep = Exclude<MakeStep, "edit" | "style" | "output">;

/** Each step's question, said by „Zurück“, „Weiter“ and the stepper under the mouse and read out. */
const STEP_NAMES: Record<MakeStep, Texts> = {
  edit: DESIGN,
  style: { en: "Style", de: "Stil", zh: "样式", hi: "शैली", es: "Estilo", ar: "النمط", ru: "Стиль" },
  output: {
    en: "Print or use on screen?",
    de: "Drucken oder am Bildschirm?",
    zh: "打印还是在屏幕上用？",
    hi: "प्रिंट करें या स्क्रीन पर इस्तेमाल करें?",
    es: "¿Imprimir o usar en pantalla?",
    ar: "طباعة أم استخدام على الشاشة؟",
    ru: "Печатать или на экране?",
  },
  way: {
    en: "Fixed or swappable?",
    de: "Fest oder austauschbar?",
    zh: "固定还是可换？",
    hi: "पक्का या बदलने लायक?",
    es: "¿Fijo o intercambiable?",
    ar: "ثابت أم قابل للتبديل؟",
    ru: "Карточки сменные или нет?",
  },
  medium: {
    en: "Where to print the cards?",
    de: "Wo die Karten drucken?",
    zh: "卡片在哪里打印？",
    hi: "कार्ड कहाँ प्रिंट करें?",
    es: "¿Dónde imprimir las tarjetas?",
    ar: "أين تُطبع البطاقات؟",
    ru: "Где печатать карточки?",
  },
  print: PRINT,
  guide: GUIDE,
};

/** The wizard's two questions before the chart's steps, as „Zurück“ and the stepper say them. */
export const WIZARD_QUESTIONS: Record<"kind" | "span", EnglishFirst> = {
  kind: {
    en: "What would you like to make?",
    de: "Was möchten Sie erstellen?",
    zh: "您想做什么？",
    hi: "आप क्या बनाना चाहेंगे?",
    es: "¿Qué quiere crear?",
    ar: "ماذا تريدون أن تصنعوا؟",
    ru: "Что вы хотите сделать?",
  },
  span: { en: "Which view?", de: "Welche Ansicht?", zh: "哪种视图？", hi: "कौन-सा रूप?", es: "¿Qué vista?", ar: "أي عرض؟", ru: "Какой вид?" },
};

/** The stepper's words: one short word for each step (user request, 6 December 2026), in every app language. */
export const STEP_WORDS: Record<WizardStep, EnglishFirst> = {
  kind: { en: "Type", de: "Art", zh: "类型", hi: "प्रकार", es: "Tipo", ar: "النوع", ru: "Тип" },
  span: { en: "View", de: "Ansicht", zh: "视图", hi: "रूप", es: "Vista", ar: "العرض", ru: "Вид" },
  edit: { en: "Edit", de: "Bearbeiten", zh: "编辑", hi: "बदलें", es: "Editar", ar: "تعديل", ru: "Правка" },
  style: { en: "Style", de: "Stil", zh: "样式", hi: "शैली", es: "Estilo", ar: "النمط", ru: "Стиль" },
  output: { en: "Use", de: "Nutzung", zh: "用途", hi: "उपयोग", es: "Uso", ar: "الاستخدام", ru: "Режим" },
  way: { en: "Cards", de: "Karten", zh: "卡片", hi: "कार्ड", es: "Tarjetas", ar: "البطاقات", ru: "Карточки" },
  medium: { en: "Format", de: "Format", zh: "规格", hi: "आकार", es: "Formato", ar: "المقاس", ru: "Формат" },
  print: { en: "Print", de: "Drucken", zh: "打印", hi: "प्रिंट", es: "Imprimir", ar: "الطباعة", ru: "Печать" },
  guide: GUIDE,
};

/**
 * Each step's name in the address, `?seite=<name>` (user request, 7 December 2026: „jeder Schritt im Wizard sollte eine
 * andere URL haben, damit das Analytics-Tracking einfacher ist“): the stepper's German word, plain letters, never
 * translated, so every language counts the same step under one name (`useStepAddress` in `RewardsGame`).
 */
export const STEP_ADDRESS: Record<WizardStep, string> = {
  kind: "art",
  span: "ansicht",
  edit: "bearbeiten",
  style: "stil",
  output: "nutzung",
  way: "karten",
  medium: "format",
  print: "drucken",
  guide: "anleitung",
};

/**
 * What to do on each step, one sentence in the stepper's bubble under the step shown (user request, 21 December 2026:
 * „einen Satz bei jedem Wizard-Stepper schreiben, was zu tun ist … es muss klar sein, was im jeweiligen Schritt gemacht
 * werden muss, also z. B. eine option auswählen“), in every app language.
 */
export const STEP_TODO: Record<WizardStep, EnglishFirst> = {
  kind: {
    en: "Pick what you'd like to make, then click “Next”.",
    de: "Wählen Sie aus, was Sie erstellen möchten, und klicken Sie dann auf „Weiter“.",
    zh: "请选择您想做的表，然后点击“下一步”。",
    hi: "चुनिए कि आप क्या बनाना चाहते हैं, फिर “आगे” पर क्लिक कीजिए।",
    es: "Elija qué quiere crear y luego haga clic en “Siguiente”.",
    ar: "اختاروا ما تريدون صنعه، ثم انقروا على «التالي».",
    ru: "Выберите, что вы хотите сделать, и нажмите «Далее».",
  },
  span: {
    en: "Pick how much time the chart shows, then click “Next”.",
    de: "Wählen Sie, welchen Zeitraum der Plan zeigt, und klicken Sie dann auf „Weiter“.",
    zh: "请选择表上显示多长时间，然后点击“下一步”。",
    hi: "चुनिए कि चार्ट कितना समय दिखाए, फिर “आगे” पर क्लिक कीजिए।",
    es: "Elija cuánto tiempo muestra la tabla y luego haga clic en “Siguiente”.",
    ar: "اختاروا المدة التي تعرضها اللوحة، ثم انقروا على «التالي».",
    ru: "Выберите, какой срок показывает таблица, и нажмите «Далее».",
  },
  edit: {
    en: "Make the chart your own right here: click a picture or a text to change it, ＋ adds a new one.",
    de: "Hier gestalten Sie den Plan: Klicken Sie auf ein Bild oder einen Text, um es zu ändern – ＋ fügt etwas hinzu.",
    zh: "在这里制作您的表：点击图片或文字即可修改，点 ＋ 可以添加。",
    hi: "यहीं चार्ट बनाइए: बदलने के लिए किसी तस्वीर या शब्दों पर क्लिक कीजिए, ＋ से कुछ नया जोड़िए।",
    es: "Aquí diseña su tabla: haga clic en una imagen o un texto para cambiarlo; ＋ añade algo nuevo.",
    ar: "هنا تصمّمون لوحتكم: انقروا على صورة أو نص لتغييره، و＋ يضيف شيئًا جديدًا.",
    ru: "Здесь вы оформляете таблицу: нажмите на картинку или текст, чтобы изменить их, ＋ добавляет новое.",
  },
  style: {
    en: "Pick how the chart looks. The preview shows each choice right away.",
    de: "Wählen Sie, wie der Plan aussieht. Die Vorschau zeigt jede Wahl sofort.",
    zh: "请选择表的样式，预览会立刻显示每个选择。",
    hi: "चुनिए कि चार्ट कैसा दिखे। झलक में हर बदलाव तुरंत दिखता है।",
    es: "Elija cómo se ve la tabla. La vista previa muestra cada opción al instante.",
    ar: "اختاروا شكل اللوحة، وستعرض المعاينة كل اختيار فورًا.",
    ru: "Выберите, как выглядит таблица. Предпросмотр сразу показывает каждый выбор.",
  },
  output: {
    en: "Pick whether to print the chart or use it on this screen.",
    de: "Wählen Sie, ob Sie den Plan ausdrucken oder hier am Bildschirm nutzen.",
    zh: "请选择把表打印出来，还是在屏幕上使用。",
    hi: "चुनिए कि चार्ट प्रिंट करना है या इसी स्क्रीन पर इस्तेमाल करना है।",
    es: "Elija si quiere imprimir la tabla o usarla en esta pantalla.",
    ar: "اختاروا بين طباعة اللوحة واستخدامها على هذه الشاشة.",
    ru: "Выберите, распечатать таблицу или пользоваться ею на экране.",
  },
  way: {
    en: "Pick whether the pictures stay printed on the chart or become cards to swap.",
    de: "Wählen Sie, ob die Bilder fest auf dem Plan stehen oder als Karten austauschbar sind.",
    zh: "请选择图片直接印在表上，还是做成可以更换的卡片。",
    hi: "चुनिए कि तस्वीरें चार्ट पर पक्की छपें या बदलने लायक कार्ड बनें।",
    es: "Elija si las imágenes van impresas fijas en la tabla o en tarjetas intercambiables.",
    ar: "اختاروا أن تكون الصور مطبوعة ثابتة على اللوحة أو بطاقات قابلة للتبديل.",
    ru: "Выберите, будут картинки напечатаны прямо на таблице или станут сменными карточками.",
  },
  medium: {
    en: "Pick where the cards to cut out are printed.",
    de: "Wählen Sie, wo die Karten zum Ausschneiden gedruckt werden.",
    zh: "请选择要剪下的卡片在哪里打印。",
    hi: "चुनिए कि काटने वाले कार्ड कहाँ प्रिंट हों।",
    es: "Elija dónde se imprimen las tarjetas para recortar.",
    ar: "اختاروا مكان طباعة البطاقات التي ستقصّونها.",
    ru: "Выберите, где печатать карточки для вырезания.",
  },
  print: {
    en: "Set what you need, then save or print the pictures. The guide comes after.",
    de: "Stellen Sie ein, was Sie brauchen, und speichern oder drucken Sie die Bilder. Danach folgt die Anleitung.",
    zh: "设置好您需要的内容，然后保存或打印图片。之后是使用说明。",
    hi: "जो चाहिए वह चुनिए, फिर तस्वीरें सेव या प्रिंट कीजिए। उसके बाद गाइड आती है।",
    es: "Ajuste lo que necesite y guarde o imprima las imágenes. Después viene la guía.",
    ar: "اضبطوا ما تحتاجونه، ثم احفظوا الصور أو اطبعوها. بعد ذلك يأتي الدليل.",
    ru: "Настройте нужное и сохраните или распечатайте картинки. Потом — инструкция.",
  },
  guide: {
    en: "Follow the guide from the printout to the chart on the wall.",
    de: "Folgen Sie der Anleitung vom Ausdruck bis zur Tafel an der Wand.",
    zh: "按照说明，从打印出来一直做到把表挂上墙。",
    hi: "गाइड के साथ चलिए: प्रिंट से लेकर दीवार पर लगे चार्ट तक।",
    es: "Siga la guía desde la impresión hasta la tabla en la pared.",
    ar: "اتبعوا الدليل من الطباعة حتى اللوحة على الحائط.",
    ru: "Следуйте инструкции — от распечатки до таблицы на стене.",
  },
};

/** „Schritt 3 von 9“ at the start of the bubble: `{n}` the step shown, `{m}` how many there are. */
const STEP_OF: EnglishFirst = {
  en: "Step {n} of {m}",
  de: "Schritt {n} von {m}",
  zh: "第 {n} 步，共 {m} 步",
  hi: "{m} में से चरण {n}",
  es: "Paso {n} de {m}",
  ar: "الخطوة {n} من {m}",
  ru: "Шаг {n} из {m}",
};

/**
 * The stepper's two groups (user request, 21 December 2026: „alle Schritte, die mit Drucken zu tun haben, könnte man
 * kategorisiert visualisiert anzeigen“): the chart made – kind, view, content, style – and then used or printed.
 */
const STEP_GROUPS: { id: "make" | "print"; steps: WizardStep[]; label: EnglishFirst }[] = [
  {
    id: "make",
    steps: ["kind", "span", "edit", "style"],
    label: {
      en: "Design the chart",
      de: "Plan gestalten",
      zh: "设计表格",
      hi: "चार्ट बनाइए",
      es: "Diseñar la tabla",
      ar: "تصميم اللوحة",
      ru: "Оформить таблицу",
    },
  },
  {
    id: "print",
    steps: ["output", "way", "medium", "print", "guide"],
    label: {
      en: "Use & print",
      de: "Nutzen & drucken",
      zh: "使用和打印",
      hi: "इस्तेमाल और प्रिंट",
      es: "Usar e imprimir",
      ar: "الاستخدام والطباعة",
      ru: "Использовать и печатать",
    },
  },
];

/**
 * The steps a chart goes through: its content in the editor, its style, the question „print or on screen?“ (which
 * asks for paper at once where the sheet is printed, user request, 6 December 2026), then the way where it may have
 * cards (a Countdown has none), where the cards to cut out are printed (`cutOut`: only where they are swapped), the
 * print – with how a Jetzt – Dann is marked on its tiles (`PrintTips`; a step „Extras“ before it asked the same a second
 * time and was taken out, user request, 17 December 2026) –, and last the guide from the print to the chart on the wall
 * (`PrintGuide`, user request, 7 December 2026).
 */
export const makeSteps = (cards: boolean, cutOut: boolean): MakeStep[] => [
  "edit",
  "style",
  "output",
  ...(cards ? (["way"] as const) : []),
  ...(cards && cutOut ? (["medium"] as const) : []),
  "print",
  "guide",
];

/** Every step in its order, whatever a chart skips. */
const ALL_STEPS: MakeStep[] = ["edit", "style", "output", "way", "medium", "print", "guide"];

/** The step shown for one the chart lacks (a choice changed it away): the next one it has, else the guide. */
export const nextStepIn = (steps: MakeStep[], step: MakeStep): MakeStep => ALL_STEPS.slice(ALL_STEPS.indexOf(step)).find((s) => steps.includes(s)) ?? "guide";

/** The step after this one in the order of every step: the step shown for it is then the next one the chart has (`nextStepIn`). */
export const stepAfter = (step: MakeStep): MakeStep => ALL_STEPS[ALL_STEPS.indexOf(step) + 1] ?? "guide";

/**
 * The stepper, in one compact row on top of the step, never sticky – the same row in the wizard (＋ Neu) and while a
 * chart made is changed or printed: each step a number in a round and one word (`STEP_WORDS`), the steps done ticked,
 * the one on yellow (user request, 6 December 2026). A step done can be tapped to go back to it; `free` lets every
 * step be tapped, where the chart is made already (under „Bearbeiten“). **„Zurück“ and „Weiter“ stand side by side at
 * the row's start on every step** (user requests, 7 December 2026: „bei jedem Schritt im Wizard einen ‚Zurück‘-Button“,
 * then „verschiebe die ‚Weiter‘-Buttons in den Wizard-Schritten wieder neben das ‚Zurück‘ und Text soll immer gleich
 * ‚Weiter‘ heißen“), and the row grows no taller for them: „Zurück“ one step back, „Weiter“ (`next`) on
 * with the answer picked on the step – always that one word, never „Weiter zu Stil“ –, big and green, and glowing plainly once
 * something was picked or changed on the step (`changed`, `NextButton`). Where a step has no way back (the first) or on
 * (the print) its button's place stays, unseen, so the steps never move. The picked card's own „Weiter“ and a second
 * tap on it go on too (`OptionCard onNext`). **Nothing moves from step to step** (user feedback, 6 December 2026: „dass die Position
 * wandert … dass die Linie nicht zusammenhängend ist … aktueller Schritt nicht deutlich genug“): the steps are columns
 * of one width with the round always on the same line, and one unbroken track runs from round to round behind them,
 * green up to the step shown – which is the biggest round, yellow with a halo, its word bold under it.
 */
export function StepRow({
  steps,
  step,
  onStep,
  free,
  reached,
  been,
  next,
}: {
  steps: WizardStep[];
  step: WizardStep;
  onStep: (step: WizardStep) => void;
  free?: boolean;
  /** The furthest step reached before (the wizard, back on an earlier step): it and those before it can be tapped too. */
  reached?: WizardStep;
  /** The steps after the wizard's own gone through before on this chart (Nutzung, Karten, Drucken …): done too, wherever one went back to. */
  been?: WizardStep[];
  /** „Weiter“ beside „Zurück“: on with the step's answer; none on the last step. */
  next?: StepNext;
}) {
  const t = useT();
  const at = steps.indexOf(step);
  const upTo = reached ? steps.indexOf(reached) : -1;
  const name = (s: WizardStep) => t(s === "kind" || s === "span" ? WIZARD_QUESTIONS[s] : STEP_NAMES[s]);
  const before = at > 0 ? steps[at - 1] : undefined;
  return (
    <nav className="rw-step-row" aria-label={`${at + 1} / ${steps.length}: ${name(step)}`}>
      {/* One step back, on every step; on the first its place stays, unseen, so the steps don't move. */}
      <button
        type="button"
        className="rw-step-back"
        title={before ? `${t(BACK)}: ${name(before)}` : undefined}
        aria-hidden={!before || undefined}
        tabIndex={before ? undefined : -1}
        disabled={!before}
        onClick={() => before && onStep(before)}
      >
        <BackArrowIcon />
        <span className="rw-step-back-word">{t(BACK)}</span>
      </button>
      <NextButton step={step} next={next} />
      {/* The steps in their two groups, and under them a bubble pointing at the step shown, saying what to do there. */}
      <div className="rw-stepper-wrap" style={{ "--rw-at": at, "--rw-steps": steps.length } as CSSProperties}>
        <div className="rw-stepper-groups" aria-hidden>
          {STEP_GROUPS.map((group) => {
            const span = steps.filter((s) => group.steps.includes(s)).length;
            return span ? (
              <span key={group.id} className={`rw-stepper-group rw-stepper-group-${group.id}`} style={{ gridColumn: `span ${span}` }}>
                <span className="rw-stepper-group-name">
                  {group.id === "make" ? <PencilIcon /> : <PrinterIcon />}
                  {t(group.label)}
                </span>
              </span>
            ) : null;
          })}
        </div>
        <ol className="rw-stepper">
          {steps.map((s, i) => {
            // A step reached before and left by going back is done too: its choices are kept, a tap goes back to it.
            const done = i < at || i <= upTo || !!been?.includes(s);
            const state = i === at ? "now" : done ? "done" : "later";
            // On „Drucken“ the guide after it glows red and is a tap away (user request, 7 December 2026: „irgendwo muss
            // groß sichtbar sein, dass man noch einen Schritt weiter die Anleitung sieht … Anleitung rot leuchten lassen“) –
            // until it was seen, then it is green like every step done.
            const beckon = step === "print" && s === "guide" && !done;
            const open = i !== at && (done || !!free || beckon);
            const inner = (
              <>
                <span className="rw-stepper-dot" aria-hidden>
                  {state === "done" ? <StepTick /> : i + 1}
                  {/* „Bearbeiten“ is where the chart itself is changed (user request, 21 December 2026: „den Schritt
                    Bearbeiten hervorheben“): its round carries a pencil, whatever its state. */}
                  {s === "edit" && (
                    <span className="rw-stepper-pencil">
                      <PencilIcon />
                    </span>
                  )}
                </span>
                <span className="rw-stepper-word">{t(STEP_WORDS[s])}</span>
              </>
            );
            return (
              <li
                key={s}
                className={`rw-stepper-step rw-stepper-${state}${open ? " rw-stepper-open" : ""}${beckon ? " rw-stepper-beckon" : ""}`}
                aria-current={state === "now" ? "step" : undefined}
              >
                {open ? (
                  <button type="button" title={`${t(GO_TO_STEP)}: ${name(s)}`} onClick={() => onStep(s)}>
                    {inner}
                  </button>
                ) : (
                  <span title={name(s)}>{inner}</span>
                )}
              </li>
            );
          })}
        </ol>
        <p className={`rw-step-todo${step === "edit" ? " rw-step-todo-edit" : ""}`}>
          <strong className="rw-step-todo-at">
            {t(STEP_OF)
              .replace("{n}", `${at + 1}`)
              .replace("{m}", `${steps.length}`)}
          </strong>
          <span>{t(STEP_TODO[step])}</span>
        </p>
      </div>
    </nav>
  );
}

/**
 * The way from „Drucken“ to the guide, big and red at the panel's foot (user request, 7 December 2026: „irgendwo muss
 * groß sichtbar sein, dass man noch einen Schritt weiter die Anleitung sieht. Das ist schwer sichtbar“): it names the
 * guide and what it holds, never „Weiter“, which is the stepper's alone; the stepper's „Anleitung“ glows red with it.
 */
export function GuideNext({ onClick }: { onClick: () => void }) {
  const t = useT();
  return (
    <button type="button" className="rw-guide-next" data-guide-next onClick={() => screenTap() && onClick()}>
      <span className="rw-guide-next-words">
        <strong>
          {t({
            en: "One more step: the guide",
            de: "Noch ein Schritt: die Anleitung",
            zh: "还有一步：使用说明",
            hi: "एक कदम और: गाइड",
            es: "Un paso más: la guía",
            ar: "خطوة أخرى: الدليل",
            ru: "Ещё один шаг: инструкция",
          })}
        </strong>
        <span>
          {t({
            en: "From the saved pictures to the chart on the wall.",
            de: "Von den gespeicherten Bildern bis zur Tafel an der Wand.",
            zh: "从保存的图片到挂在墙上的表。",
            hi: "सेव की गई तस्वीरों से दीवार पर लगे चार्ट तक।",
            es: "De las imágenes guardadas a la tabla en la pared.",
            ar: "من الصور المحفوظة إلى اللوحة على الحائط.",
            ru: "От сохранённых картинок до таблицы на стене.",
          })}
        </span>
      </span>
      <span className="rw-guide-next-arrow" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M5 12 h13 M13 6 l6 6 -6 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}

/** The tick in a step done: drawn, so it sits in the middle of its green round (a typed ✓ sat off it). */
function StepTick() {
  return (
    <svg viewBox="0 0 16 16">
      <path d="M3.5 8.5 6.8 11.5 12.5 4.8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** What „Weiter“ beside „Zurück“ does on a step. */
export interface StepNext {
  /** On with the step's answer (the wizard saves the chart on „Stil“). */
  onClick: () => void;
  /** Held while there is nothing to go on with: no answer picked, a chart without a card. */
  disabled?: boolean;
  /** What going on does besides (the wizard saves the chart), in its tooltip and read out. */
  hint?: string;
  /** What is picked or made on the step: each change of it lights „Weiter“ and swells its glow once. */
  changed?: unknown;
}

/**
 * „Weiter“, right beside „Zurück“ (user request, 7 December 2026): strong green with white words and its arrow in a white
 * round, clearly bigger than „Zurück“ (user request, 17 December 2026: „größer und auffälliger“; yellow and as high as
 * „Zurück“ it was overlooked), always the one word „Weiter“. Once something was picked or changed on the step it glows plainly – a warm
 * ring and halo on a layer of its own, swelling once at each change and settling, never a pulse that goes on (user
 * requests, 7 December 2026: first „nicht zu stark“, then „das visuelle Highlighten soll stärker werden“). It asks
 * `screenTap`, so a double click on it takes one step, though the next step's „Weiter“ lies under the pointer. With
 * no way on (the print) its place stays, unseen, like „Zurück“'s on the first step.
 */
function NextButton({ step, next }: { step: WizardStep; next?: StepNext }) {
  const t = useT();
  const glow = useRef<HTMLSpanElement>(null);
  // How often the step's answer changed since it was shown: from the first change on „Weiter“ glows.
  const [changes, setChanges] = useState(0);
  const seen = useRef({ step, changed: next?.changed });
  useEffect(() => {
    if (seen.current.step !== step) {
      seen.current = { step, changed: next?.changed };
      setChanges(0);
    } else if (seen.current.changed !== next?.changed) {
      seen.current.changed = next?.changed;
      setChanges((n) => n + 1);
    }
  }, [step, next?.changed]);
  // Each change swells the glow once and lets it settle – an opacity on a layer of its own.
  useEffect(() => {
    if (!changes || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    glow.current?.animate?.(
      [
        { opacity: 1, transform: "scale(1.08)" },
        { opacity: 0.95, transform: "scale(1)" },
      ],
      { duration: 900, easing: "ease-out" },
    );
  }, [changes]);
  const word = t(NEXT);
  const said = next?.hint ? `${word} – ${next.hint}` : word;
  return (
    <button
      type="button"
      className={`rw-step-next${changes && next && !next.disabled ? " rw-step-next-lit" : ""}`}
      title={next ? said : undefined}
      aria-label={next ? said : undefined}
      aria-hidden={!next || undefined}
      tabIndex={next ? undefined : -1}
      disabled={!next || next.disabled}
      data-none={next ? undefined : ""}
      onClick={() => next && screenTap() && next.onClick()}
    >
      <span ref={glow} className="rw-step-next-glow" aria-hidden />
      <span className="rw-step-next-word">{word}</span>
      <span className="rw-step-next-arrow" aria-hidden>
        <NextArrow />
      </span>
    </button>
  );
}

/** „Zurück“: the step before the one shown, its question in the tooltip. */
const BACK: EnglishFirst = { en: "Back", de: "Zurück", zh: "返回", hi: "पीछे", es: "Atrás", ar: "رجوع", ru: "Назад" };

/** A step one can jump to says so under the mouse and to a screen reader, before the step's name. */
const GO_TO_STEP: EnglishFirst = { en: "Go to", de: "Springen zu", zh: "跳到", hi: "यहाँ जाएँ", es: "Ir a", ar: "الانتقال إلى", ru: "Перейти к" };

/** Where „print or on screen?“ leads: on to the print's steps, or the chart in use on the screen. */
export type Output = "print" | "screen";

/** A printer with a sheet coming out of it, the chart's cards on it. */
function PrinterPic() {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="36" y="6" width="48" height="26" rx="2" fill={PAPER} stroke={INK} strokeWidth="1.5" />
      <rect x="20" y="28" width="80" height="30" rx="6" fill="#d9d2c6" stroke={INK} strokeWidth="1.5" />
      <circle cx="88" cy="38" r="2.5" fill="#5cb85c" />
      <rect x="34" y="50" width="52" height="26" rx="1.5" fill={PAPER} stroke={INK} strokeWidth="1.2" />
      {[40, 54, 68].map((x) => (
        <rect key={x} x={x} y="56" width="11" height="11" rx="1.5" fill={CARD} stroke={INK} strokeWidth="0.8" />
      ))}
    </svg>
  );
}

/**
 * A photo service ordered from the phone: the chart on a phone's screen with the order button under it, and an arrow
 * to the big poster that comes – what „Beim Fotoservice Ihrer Wahl“ stands for, without any shop's sign.
 */
function PhotoServicePic() {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="8" y="10" width="34" height="62" rx="5" fill="#3d3045" />
      <rect x="11" y="16" width="28" height="44" rx="1.5" fill={PAPER} />
      {[0, 1].map((row) =>
        [0, 1].map((col) => (
          <rect key={`${row}${col}`} x={14 + col * 12} y={20 + row * 12} width="9" height="9" rx="1" fill={CARD} stroke={INK} strokeWidth="0.6" />
        )),
      )}
      <rect x="14" y="46" width="22" height="9" rx="4.5" fill={MAIN} stroke={INK} strokeWidth="0.8" />
      <path d="M19 49 h2 l1.5 4 h6 l1.5 -3 h-8" fill="none" stroke={INK} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23" cy="54.5" r="0.9" fill={INK} />
      <circle cx="28" cy="54.5" r="0.9" fill={INK} />
      <path d="M46 40 q8 -10 16 -4" fill="none" stroke={INK} strokeWidth="1.5" strokeDasharray="3 2.5" strokeLinecap="round" />
      <path d="M60 31 l4 5.5 l-6.5 1.5" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="rotate(3 90 40)">
        <rect x="68" y="8" width="46" height="64" rx="1.5" fill="#fff" stroke={INK} strokeWidth="1.5" />
        <rect x="72" y="12" width="38" height="56" fill={PAPER} stroke={INK} strokeWidth="0.6" />
        {[0, 1, 2].map((row) =>
          [0, 1].map((col) => (
            <rect key={`${row}${col}`} x={78 + col * 14} y={16 + row * 14} width="12" height="12" rx="1.5" fill={CARD} stroke={INK} strokeWidth="0.8" />
          )),
        )}
        <path d="M91 57 l1.5 3 l3.3 .5 l-2.4 2.3 l.6 3.3 l-3 -1.6 l-3 1.6 l.6 -3.3 l-2.4 -2.3 l3.3 -.5 z" fill={MAIN} stroke={INK} strokeWidth="0.5" />
      </g>
    </svg>
  );
}

/** A tablet with the chart's cards on it and a finger tapping one. */
function ScreenPic() {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="16" y="8" width="88" height="62" rx="7" fill="#3d3045" />
      <rect x="22" y="14" width="76" height="50" rx="2" fill={PAPER} />
      {[28, 52, 76].map((x, i) => (
        <rect key={x} x={x} y="26" width="16" height="16" rx="2" fill={i === 0 ? MAIN : CARD} stroke={INK} strokeWidth="0.8" />
      ))}
      <path d="M60 78 v-20 a4 4 0 0 1 8 0 v8 a4 4 0 0 1 8 2 v10" fill="#f2c9a5" stroke={INK} strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Step 2: printed or used on the screen (user request, 5 December 2026: „der zweite Schritt fragt, ob man es drucken
 * will oder digital verwenden“). „Drucken“ is no card of its own to pick but a tile holding its two answers, where the
 * sheet is printed – as a photo poster at a photo service, or at home on paper (`where`, the panels' `WhereRow`) –,
 * shown at once (user request, 7 December 2026: „‚Wo möchten Sie drucken‘ soll innerhalb der Kachel von ‚Drucken‘ sein,
 * weil es ja eine Teilauswahl dessen ist … die Optionen sofort innerhalb von ‚Drucken‘ anzeigen“; before, a tap on
 * „Drucken“ brought the question under both cards). Its three answers – the poster, paper at home, „Am Bildschirm“ –
 * are one choice and behave as the wizard's first questions do (user request, 7 December 2026: „bei ‚Zu Hause auf
 * Papier‘ auch einen ‚Weiter‘-Knopf wie bei den ersten Schritten im Wizard, als auch gleiches visuelles Verhalten“): a
 * tap picks one, „Weiter“ beside „Zurück“ or on the picked card, or a second tap on it, goes on, and picking one of the tile's answers unpicks the
 * screen and back (`picked`, `WherePick`). The tile needs no drawing of its own: its answers have theirs. **Nothing on
 * this step but the answers' names and drawings**: no pros and cons, and no question over the tile's answers (user
 * request, 17 December 2026). Opened by the page's world „Drucken“ (`printing`), the tile is marked as the way taken.
 */
export function OutputStep({
  onOutput,
  picked,
  onPick,
  where,
  printing = false,
}: {
  onOutput: (output: Output) => void;
  /** The answer picked on this step (the page's, so „Weiter“ beside „Zurück“ goes on with it); the tile's own answers keep theirs in the print's options. */
  picked?: Output;
  onPick: (output: Output) => void;
  /** The tile's answers where to print, told whether the screen is picked instead and when one of them is picked. */
  where?: (pick: WherePick) => ReactNode;
  printing?: boolean;
}) {
  const t = useT();
  const setPicked = onPick;
  const printTitle = t({ en: "Print", de: "Drucken", zh: "打印", hi: "प्रिंट करें", es: "Imprimir", ar: "الطباعة", ru: "Напечатать" });
  return (
    <section className="rw-step-body">
      <OptionRow question={t(STEP_NAMES.output)} className={where ? "rw-output-row" : undefined}>
        {where ? (
          <div className={`rw-print-tile${printing ? " on" : ""}`}>
            <span className="rw-option-title rw-print-tile-title">{printTitle}</span>
            {where({ off: picked === "screen", onPick: () => setPicked("print") })}
          </div>
        ) : (
          <OptionCard
            selected={picked === "print"}
            recommended
            onClick={() => setPicked("print")}
            onNext={() => onOutput("print")}
            picture={<PrinterPic />}
            title={printTitle}
          />
        )}
        <OptionCard
          selected={picked === "screen"}
          onClick={() => setPicked("screen")}
          onNext={() => onOutput("screen")}
          picture={<ScreenPic />}
          title={t({
            en: "Use on screen",
            de: "Am Bildschirm verwenden",
            zh: "在屏幕上使用",
            hi: "स्क्रीन पर इस्तेमाल करें",
            es: "Usar en pantalla",
            ar: "الاستخدام على الشاشة",
            ru: "Пользоваться на экране",
          })}
        />
      </OptionRow>
    </section>
  );
}

/**
 * A choice of the wizard: its name big on top, the card's eye catcher (user request, 17 December 2026), a drawing of
 * what it makes, and beside it – under it where the card is narrow – what speaks for it and what against it. A big round
 * radio in its top corner says at a glance which is picked (user request, 6 December 2026: „was aktiv ausgewählt wurde
 * soll deutlicher sein … ein großer Radio-Button im Feld, kindgerecht“). The way on is „Weiter“ beside „Zurück“
 * in the stepper's row (`StepRow next`; user request, 7 December 2026: „verschiebe die ‚Weiter‘-Buttons in den
 * Wizard-Schritten wieder neben das ‚Zurück‘“) **and a second „Weiter“ on the picked card's foot** (`.rw-option-next`;
 * user request, 7 December 2026, later that day: „‚Austauschbare Karten‘ soll auch einen ‚Weiter‘-Button direkt
 * bekommen – also zwei Weiter-Buttons, wenn nur eine Option auswählbar ist“): wherever the step goes on with this
 * answer (`onNext`, every question of the wizard) – so on every question alike, the kinds and views as much as „Fest
 * oder austauschbar?“. A tap on the card already picked goes on too, so a double click on any card picks it and goes
 * on. Both ask `screenTap`, so the second click of a double click that already went on never also takes the next
 * step's answer lying under the pointer.
 */
export function OptionCard({
  selected,
  onClick,
  picture,
  title,
  pros = [],
  cons = [],
  note,
  recommended = false,
  onNext,
  lit,
}: {
  selected: boolean;
  onClick: () => void;
  picture: ReactNode;
  title: string;
  /** What speaks for it, each starting with its ✓. */
  pros?: string[];
  /** What speaks against it, each starting with its –. */
  cons?: string[];
  /** A plain line on what it means, where it has no pros and cons. */
  note?: string;
  /**
   * The question's default answer, „Empfohlen“ on a red prize ribbon over its top edge: every question of the wizards marks
   * one, always its first card (user request, 6 December 2026: „jede default empfohlene Option im Wizard soll markiert
   * werden, damit es leichter für Benutzer ist zu entscheiden“; `rewards.test.ts`).
   */
  recommended?: boolean;
  /** Goes on with this answer: „Weiter“ on the picked card, or a tap on the card while it is picked (the step's „Weiter“ beside „Zurück“ does too). */
  onNext?: () => void;
  /** Each change of it lights „Weiter“ on the picked card: a tap that looked for the way on (the wizard's preview). */
  lit?: number;
}) {
  const t = useT();
  const points = !!note || pros.length + cons.length > 0;
  return (
    <div className={`rw-option-cell${points ? " rw-option-told" : ""}${onNext ? " rw-option-goes" : ""}${selected && onNext ? " rw-option-on" : ""}`}>
      <button
        type="button"
        className="rw-option"
        aria-pressed={selected}
        title={selected && onNext ? `${title} – ${t(TAP_AGAIN)}` : undefined}
        onClick={() => {
          if (!(selected && onNext)) onClick();
          else if (screenTap()) onNext();
        }}
      >
        {recommended && (
          <span className="rw-option-badge">
            <span className="rw-option-badge-face">
              <svg className="rw-option-badge-star" viewBox="0 0 20 20" aria-hidden>
                <path d="M10 1.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.5l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z" />
              </svg>
              {t(RECOMMENDED)}
            </span>
          </span>
        )}
        <span className="rw-option-head">
          <span className="rw-option-radio" aria-hidden />
          <span className="rw-option-title choice-label">{title}</span>
        </span>
        <span className="rw-option-pic" aria-hidden>
          {picture}
        </span>
        {points && (
          <span className="rw-option-points">
            {note && <span className="rw-option-note">{note}</span>}
            {pros.map((p) => (
              <span key={p} className="rw-option-pro">
                {p}
              </span>
            ))}
            {cons.map((c) => (
              <span key={c} className="rw-option-con">
                {c}
              </span>
            ))}
          </span>
        )}
      </button>
      {/* Beside the card's button, never inside it: a button can't hold another. */}
      {selected && onNext && <OptionNext title={title} onNext={onNext} lit={lit} />}
    </div>
  );
}

/**
 * „Weiter“ on the picked card's foot, in a steady halo; where a tap looked for the way on (`lit` changes) it lights up
 * plainly: button and halo swell three times and settle (user request, 17 December 2026: „soll der ‚Weiter‘-Button
 * direkt an der Option deutlicher aufleuchten“) – never a pulse that goes on.
 */
function OptionNext({ title, onNext, lit }: { title: string; onNext: () => void; lit?: number }) {
  const t = useT();
  const button = useRef<HTMLButtonElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const seen = useRef(lit);
  useEffect(() => {
    if (seen.current === lit) return;
    seen.current = lit;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timing = { duration: 550, iterations: 3, easing: "ease-in-out" };
    button.current?.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }], timing);
    glow.current?.animate?.([{ opacity: 0.45 }, { opacity: 1 }, { opacity: 0.45 }], timing);
  }, [lit]);
  return (
    <button
      ref={button}
      type="button"
      className="rw-option-next"
      title={`${t(NEXT)}: ${title}`}
      aria-label={`${t(NEXT)}: ${title}`}
      onClick={() => screenTap() && onNext()}
    >
      <span ref={glow} className="rw-option-next-glow" aria-hidden />
      <span aria-hidden>{t(NEXT)}</span>
      <span className="rw-option-next-arrow" aria-hidden>
        <NextArrow />
      </span>
    </button>
  );
}

/** The arrow of every „Weiter“: drawn, so it is thick and sits in the middle of its round. */
function NextArrow() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M4 12 h15 M12.5 5.5 l6.5 6.5 -6.5 6.5" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** „Vorschau“: the word of `PreviewMark`, and the name of the wizard's previews. */
export const PREVIEW: EnglishFirst = { en: "Preview", de: "Vorschau", zh: "预览", hi: "झलक", es: "Vista previa", ar: "معاينة", ru: "Предпросмотр" };

/**
 * An eye and „Vorschau“ on a small sign over a sheet's top edge, on every step of the wizard where the sheet only shows
 * what the options above make and nothing on it is changed – „Art“, „Ansicht“, „Stil“ and the print (user request, 17
 * December 2026: „dass klar ist, dass das Bild unter den Optionen im Wizard ein Vorschaubild ist“). Never tapped itself,
 * and never on paper, which is drawn on its own (`PrintRoot`).
 */
export function PreviewMark() {
  const t = useT();
  return (
    <span className="rw-preview-mark" aria-hidden>
      <svg viewBox="0 0 24 24">
        <path
          d="M2 12 C5.5 6.2 9 4.8 12 4.8 S18.5 6.2 22 12 C18.5 17.8 15 19.2 12 19.2 S5.5 17.8 2 12 z"
          fill="#fff"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="4" fill="currentColor" />
        <circle cx="13.5" cy="10.5" r="1.3" fill="#fff" />
      </svg>
      {t(PREVIEW)}
    </span>
  );
}

/** „Empfohlen“: the default answer of a wizard's question, always its first card, labelled on it. */
const RECOMMENDED: EnglishFirst = {
  en: "Recommended",
  de: "Empfohlen",
  zh: "推荐",
  hi: "सुझाया गया",
  es: "Recomendado",
  ar: "مُوصى به",
  ru: "Рекомендуем",
};

/** „Weiter“: beside „Zurück“ and on the picked card's foot, always this one word. */
export const NEXT: EnglishFirst = { en: "Next", de: "Weiter", zh: "下一步", hi: "आगे", es: "Siguiente", ar: "التالي", ru: "Далее" };

/** The picked answer's tooltip: a second tap on it goes on. */
const TAP_AGAIN: EnglishFirst = {
  en: "click again to go on",
  de: "noch einmal klicken: weiter",
  zh: "再点一次继续",
  hi: "आगे बढ़ने के लिए फिर से क्लिक करें",
  es: "vuelva a hacer clic para seguir",
  ar: "انقروا مرة أخرى للمتابعة",
  ru: "нажмите ещё раз, чтобы продолжить",
};

/**
 * A question over a row of option cards. `bare` leaves the question unseen (only read out), where the cards say it
 * themselves (the wizard's „Was möchten Sie erstellen?“ and „Welche Ansicht?“, user request, 6 December 2026: „ist
 * selbsterklärend“).
 */
export function OptionRow({ question, bare, className, children }: { question: string; bare?: boolean; className?: string; children: ReactNode }) {
  return (
    <fieldset className={`rw-options-row${className ? ` ${className}` : ""}`} aria-label={bare ? question : undefined}>
      {!bare && <legend>{question}</legend>}
      <div className="rw-options-cards">{children}</div>
    </fieldset>
  );
}

/** Colours of the small drawings: paper, ink, a card's picture and the frame's colour. */
const PAPER = "#fffdf6";
const INK = "#5b4a3a";
const CARD = "#ffe7a3";
const MAIN = "#f5b301";

/** A sheet with four cards on it, fixed, and the paper arrow under the second: the fixed way. */
function FixedPic() {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="6" y="6" width="108" height="68" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.5" />
      {[14, 40, 66, 92].map((x) => (
        <rect key={x} x={x} y="20" width="20" height="20" rx="2" fill={CARD} stroke={INK} strokeWidth="1" />
      ))}
      <path d="M50 58 l-6 8 h4 v6 h4 v-6 h4 z" fill="#e0453a" />
    </svg>
  );
}

/** A sheet with cards and one lifted off it with its dashed edge and scissors: the cards to swap. */
function CardsPic() {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="6" y="6" width="108" height="68" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.5" />
      {[14, 40, 92].map((x) => (
        <rect key={x} x={x} y="20" width="20" height="20" rx="2" fill={CARD} stroke={INK} strokeWidth="1" />
      ))}
      <rect x="66" y="20" width="20" height="20" rx="2" fill="none" stroke={INK} strokeWidth="1" strokeDasharray="2 2" />
      <circle cx="76" cy="30" r="3" fill="#cfc4b4" />
      <g transform="rotate(-14 84 54)">
        <rect x="72" y="42" width="24" height="24" rx="2" fill={CARD} stroke={INK} strokeWidth="1.2" />
        <circle cx="84" cy="54" r="4" fill={MAIN} />
      </g>
      <text x="100" y="70" fontSize="12" fill={INK}>
        ✂
      </text>
    </svg>
  );
}

/** The paper arrow under the card that is up: the arrow moves along. */
function ArrowPic() {
  return (
    <svg viewBox="0 0 120 80">
      {[10, 44, 78].map((x, i) => (
        <rect key={x} x={x} y="12" width="30" height="30" rx="3" fill={i === 1 ? CARD : PAPER} stroke={INK} strokeWidth="1.2" />
      ))}
      <path d="M59 48 l-9 12 h6 v12 h6 v-12 h6 z" fill="#e0453a" />
    </svg>
  );
}

/** The card that is up in a big „Jetzt“ field, the others smaller beside it: the card moves along. */
/** Rings under every card: a sticker star in the first of each, or a pen's cross. */
/** A star sticker's outline, centred on (cx, cy), about 8.4 wide. */
const starAt = (cx: number, cy: number) => `M${cx} ${cy - 4.4} l1.3 2.7 3 .4 -2.2 2.1 .5 3 -2.6-1.4 -2.6 1.4 .5-3 -2.2-2.1 3-.4z`;

/**
 * A whiteboard marker as one knows it (user request, 7 December 2026: „der blaue Stift soll realistischer aussehen“):
 * its blue nib on the next circle, a grey cone, a white barrel with a blue label and a highlight along it, and the blue
 * cap posted on its back with a clip – lying slanted, as a hand holds it.
 */
function MarkerPen() {
  return (
    <g transform="translate(86 54) rotate(36)">
      <path d="M0 0 L5.5 -1.7 L5.5 1.7 z" fill="#2f6fc0" stroke="#1f4f8f" strokeWidth="0.5" strokeLinejoin="round" />
      <path d="M5.5 -1.7 L11 -3.6 L11 3.6 L5.5 1.7 z" fill="#d6dbe2" stroke={INK} strokeWidth="0.7" strokeLinejoin="round" />
      <rect x="11" y="-3.6" width="21" height="7.2" rx="1" fill="#f6f8fb" stroke={INK} strokeWidth="0.8" />
      <rect x="16" y="-3.6" width="9" height="7.2" fill="#2f6fc0" />
      <path d="M17.5 -0.6 h6 M17.5 1.2 h4" stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.85" />
      <path d="M12 -2.3 h3 M26 -2.3 h5" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" />
      <rect x="31" y="-4" width="9.5" height="8" rx="2.2" fill="#2f6fc0" stroke={INK} strokeWidth="0.8" />
      <rect x="32.5" y="-6" width="7" height="2.2" rx="1" fill="#1f4f8f" stroke={INK} strokeWidth="0.5" />
      <path d="M32.5 -2.6 h6.5" stroke="#8fb8ec" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  );
}

/**
 * A small shopping cart on a white round (user request, 7 December 2026: „ein kleines Einkaufssymbol beim Aufkleber-
 * Spaltenblatt … auch bei Klettpunkte“): what is bought rather than printed. A drawing only, never a link – the shop's
 * link is in the guide (`PrintGuide`).
 */
function CartMark({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} data-cart>
      <circle r="8" fill="#ffffff" stroke={INK} strokeWidth="0.9" />
      <path d="M-5 -3.6 h1.8 l1.6 5.4 h5 l1.4 -4 h-7.3" fill="none" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="-0.8" cy="4.1" r="1" fill={INK} />
      <circle cx="3.2" cy="4.1" r="1" fill={INK} />
    </g>
  );
}

/**
 * Three cards with a row of fields each, filled more and more. With a pen the fields are crossed; with stickers they
 * hold stars, and beside them stands the backing sheet the stars are peeled from, one column of them with the first
 * one gone (user request, 7 December 2026: „ein Papier, wo die ganzen Sterne zum Abziehen sichtbar sind“).
 */
function TickPic({ pen, cart }: { pen: boolean; cart?: boolean }) {
  const xs = pen ? [10, 44, 78] : [4, 34, 64];
  const width = pen ? 30 : 27;
  return (
    <svg viewBox="0 0 120 80">
      {xs.map((x, i) => (
        <g key={x}>
          <rect x={x} y="8" width={width} height={width} rx="3" fill={PAPER} stroke={INK} strokeWidth="1.2" />
          {[0, 1, 2].map((r) => {
            const cx = x + width / 2 + (r - 1) * (pen ? 10 : 9);
            const done = r < 2 - i;
            return (
              <g key={r}>
                <circle cx={cx} cy="50" r="4.2" fill={PAPER} stroke={INK} strokeWidth="0.9" strokeDasharray="1.6 1.2" />
                {done &&
                  (pen ? (
                    <path d={`M${cx - 3} 47 l6 6 M${cx + 3} 47 l-6 6`} stroke="#2f6fc0" strokeWidth="1.4" strokeLinecap="round" />
                  ) : (
                    <path d={starAt(cx, 50)} fill={MAIN} stroke="#c98a00" strokeWidth="0.5" />
                  ))}
              </g>
            );
          })}
        </g>
      ))}
      {pen ? (
        <MarkerPen />
      ) : (
        <g>
          <rect x="98" y="3" width="19" height="74" rx="2" fill="#eef3f8" stroke={INK} strokeWidth="1" />
          <path d="M98 9 h19" stroke={INK} strokeWidth="0.5" strokeDasharray="1.4 1.2" />
          {[17, 29, 41, 53, 65].map((cy, n) => (
            <path
              key={cy}
              d={starAt(0, 0)}
              transform={`translate(107.5 ${cy}) scale(1.6)`}
              fill={n === 0 ? "none" : MAIN}
              stroke="#c98a00"
              strokeWidth="0.4"
              strokeDasharray={n === 0 ? "0.8 0.7" : undefined}
            />
          ))}
          {cart && <CartMark x={109} y={72} />}
        </g>
      )}
    </svg>
  );
}

function FieldPic() {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="8" y="10" width="54" height="60" rx="4" fill="#fff6d0" stroke={MAIN} strokeWidth="2.5" />
      <rect x="17" y="22" width="36" height="36" rx="3" fill={CARD} stroke={INK} strokeWidth="1.2" />
      {[14, 44].map((y) => (
        <rect key={y} x="74" y={y} width="22" height="22" rx="2" fill={PAPER} stroke={INK} strokeWidth="1" />
      ))}
      <path d="M98 26 h12 M104 20 l6 6 -6 6" fill="none" stroke={INK} strokeWidth="1.5" />
    </svg>
  );
}

/** Cards on a sheet of plain paper, touching each other, with dashed lines and scissors: one cut parts two cards. */
function PaperCardsPic() {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="30" y="4" width="60" height="72" rx="2" fill={PAPER} stroke={INK} strokeWidth="1.5" />
      {[12, 38].map((y) =>
        [38, 60].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="22" height="26" fill={CARD} stroke={INK} strokeWidth="0.8" strokeDasharray="2 2" />),
      )}
      <text x="88" y="78" fontSize="12" fill={INK}>
        ✂
      </text>
    </svg>
  );
}

/**
 * Cards as photo prints (user request, 7 December 2026): one photo of the usual 10 × 15 cm (4 × 6″, 2 : 3) with the
 * cards filling it edge to edge, as `photoLayout` lays them – no white round or between them, cut apart along the dashed lines –, and
 * beside it a sheet of passport photos with a face on each, the print everyone knows cut apart the same way.
 */
function PhotoCardsPic() {
  // The cards' small pictures: a sun, a star, a heart, a ball, a moon and a flower's middle.
  const marks = [
    <circle key="sun" cx="0" cy="0" r="5" fill={MAIN} />,
    <path key="star" d="M0 -6 1.8 -1.9 6 -1.9 2.6 0.8 3.8 5 0 2.5 -3.8 5 -2.6 0.8 -6 -1.9 -1.8 -1.9 z" fill={MAIN} />,
    <path key="heart" d="M0 5 C-7 0 -5 -6 0 -2.5 C5 -6 7 0 0 5 z" fill="#e5645a" />,
    <circle key="ball" cx="0" cy="0" r="5" fill="#5aa9e6" />,
    <path key="moon" d="M2 -5.5 A5.8 5.8 0 1 0 2 5.5 A4.5 4.5 0 1 1 2 -5.5 z" fill="#8a7ad6" />,
    <circle key="dot" cx="0" cy="0" r="5" fill="#6cc070" />,
  ];
  // The cards fill the photo to its edges, as `photoLayout` lays them: nothing to cut round the outside.
  const cell = 23;
  const photo = { x: 6, y: 6, w: 2 * cell, h: 3 * cell };
  const grid = { x: photo.x, y: photo.y };
  const pass = { x: 66, y: 13, w: 21, h: 27, gap: 0 };
  const sheet = { x: pass.x - 2.5, y: pass.y - 2.5, w: 2 * pass.w + 5, h: 2 * pass.h + 5 };
  return (
    <svg viewBox="0 0 120 80">
      {/* The 10 × 15 photo: six cards touching each other and its edges. */}
      <rect x={photo.x + 1.5} y={photo.y + 1.5} width={photo.w} height={photo.h} rx="1.5" fill="#00000022" />
      <rect x={photo.x} y={photo.y} width={photo.w} height={photo.h} rx="1.5" fill="#fff" stroke="#c9b9a0" strokeWidth="1" />
      {marks.map((mark, i) => {
        const x = grid.x + (i % 2) * cell;
        const y = grid.y + Math.floor(i / 2) * cell;
        return (
          <g key={i}>
            <rect x={x} y={y} width={cell} height={cell} fill={CARD} />
            <g transform={`translate(${x + cell / 2} ${y + cell / 2})`}>{mark}</g>
          </g>
        );
      })}
      {/* The cuts: one down the middle and two across, running out over the photo's edges. */}
      <g stroke={INK} strokeWidth="0.9" strokeDasharray="2.2 1.6">
        <path d={`M${grid.x + cell} ${photo.y - 3} V${photo.y + photo.h + 3}`} />
        <path d={`M${photo.x - 3} ${grid.y + cell} H${photo.x + photo.w + 3} M${photo.x - 3} ${grid.y + 2 * cell} H${photo.x + photo.w + 3}`} />
      </g>
      <path d={`M${photo.x + 4} ${photo.y + 2} l14 0 -14 14 z`} fill="#ffffff70" />
      <text x={photo.x + photo.w - 2} y={photo.y + photo.h + 4} fontSize="10" fill={INK}>
        ✂
      </text>
      {/* Beside it passport photos, four on one print, a face on each, cut apart alike. */}
      <rect x={sheet.x + 1.5} y={sheet.y + 1.5} width={sheet.w} height={sheet.h} rx="1.5" fill="#00000022" />
      <rect x={sheet.x} y={sheet.y} width={sheet.w} height={sheet.h} rx="1.5" fill="#fff" stroke="#c9b9a0" strokeWidth="1" />
      {[0, 1, 2, 3].map((i) => {
        const x = pass.x + (i % 2) * pass.w;
        const y = pass.y + Math.floor(i / 2) * pass.h;
        const cx = x + pass.w / 2;
        return (
          <g key={i}>
            <rect x={x} y={y} width={pass.w} height={pass.h} fill="#dfe9f2" />
            <path d={`M${x + 2.5} ${y + pass.h} C${x + 3} ${y + 19} ${x + pass.w - 3} ${y + 19} ${x + pass.w - 2.5} ${y + pass.h} z`} fill="#5aa9e6" />
            <ellipse cx={cx} cy={y + 12} rx="5.6" ry="6.6" fill="#f3c9a4" />
            <path
              d={`M${cx - 6} ${y + 11.5} C${cx - 6.5} ${y + 3.5} ${cx + 6.5} ${y + 3.5} ${cx + 6} ${y + 11.5} C${cx + 3} ${y + 7.5} ${cx - 3} ${y + 7.5} ${cx - 6} ${y + 11.5} z`}
              fill="#7a4a2a"
            />
            <circle cx={cx - 2.1} cy={y + 12.6} r="0.8" fill={INK} />
            <circle cx={cx + 2.1} cy={y + 12.6} r="0.8" fill={INK} />
            <path d={`M${cx - 1.8} ${y + 15.3} Q${cx} ${y + 16.8} ${cx + 1.8} ${y + 15.3}`} fill="none" stroke={INK} strokeWidth="0.7" strokeLinecap="round" />
          </g>
        );
      })}
      <g stroke={INK} strokeWidth="0.9" strokeDasharray="2.2 1.6">
        <path d={`M${pass.x + pass.w} ${sheet.y - 3} V${sheet.y + sheet.h + 3}`} />
        <path d={`M${sheet.x - 3} ${pass.y + pass.h} H${sheet.x + sheet.w + 3}`} />
      </g>
    </svg>
  );
}

/** A line of the option cards in every language. */
type Point = EnglishFirst;

const FIXED_PROS: Point[] = [
  {
    en: "✓ Nothing to cut out – it hangs at once",
    de: "✓ Nichts zu schneiden – hängt sofort",
    zh: "✓ 不用剪——马上就能挂",
    hi: "✓ कुछ काटना नहीं – तुरंत टँग जाता है",
    es: "✓ Nada que recortar: se cuelga al momento",
    ar: "✓ لا شيء للقص – يُعلّق فورًا",
    ru: "✓ Ничего не вырезать – вешается сразу",
  },
  {
    en: "✓ Also as a big photo poster",
    de: "✓ Auch als großes Fotoposter",
    zh: "✓ 也可以做成大幅照片海报",
    hi: "✓ बड़े फ़ोटो पोस्टर के रूप में भी",
    es: "✓ También como gran póster fotográfico",
    ar: "✓ ويمكن أيضًا كملصق صور كبير",
    ru: "✓ Можно и большим фотопостером",
  },
];
const FIXED_CONS: Point[] = [
  {
    en: "– To change a step, print it again",
    de: "– Für einen anderen Schritt neu drucken",
    zh: "– 想换一步就得重新打印",
    hi: "– कोई कदम बदलना हो तो दोबारा छापें",
    es: "– Para cambiar un paso, hay que volver a imprimir",
    ar: "– لتغيير خطوة يجب الطباعة من جديد",
    ru: "– Чтобы поменять шаг, придётся печатать заново",
  },
];
const CARDS_PROS: Point[] = [
  {
    en: "✓ Swap, add or move cards with Velcro – whenever a day is different",
    de: "✓ Karten mit Klett tauschen, ergänzen, umstecken – wann immer ein Tag anders ist",
    zh: "✓ 用魔术贴随时换卡、加卡、挪位置——哪天不一样都行",
    hi: "✓ वेल्क्रो से कार्ड बदलें, जोड़ें या खिसकाएँ – जब भी कोई दिन अलग हो",
    es: "✓ Cambiar, añadir o mover tarjetas con velcro, siempre que un día sea distinto",
    ar: "✓ تبديل البطاقات أو إضافتها أو نقلها بالفيلكرو – كلما اختلف يوم",
    ru: "✓ Карточки на липучках меняются, добавляются и переставляются – когда день другой",
  },
  {
    en: "✓ Your child sticks them on too",
    de: "✓ Ihr Kind klebt mit",
    zh: "✓ 孩子也能自己贴",
    hi: "✓ बच्चा भी खुद चिपकाता है",
    es: "✓ Su peque también las pega",
    ar: "✓ يُلصقها طفلكم بنفسه أيضًا",
    ru: "✓ Ребёнок тоже прикрепляет сам",
  },
];
const CARDS_CONS: Point[] = [
  {
    en: "– Cutting out and Velcro dots first",
    de: "– Erst ausschneiden und Klettpunkte kleben",
    zh: "– 先要剪下来、贴魔术贴",
    hi: "– पहले काटना और वेल्क्रो डॉट लगाना",
    es: "– Primero recortar y pegar puntos de velcro",
    ar: "– يجب القص ولصق نقاط الفيلكرو أولًا",
    ru: "– Сначала вырезать и наклеить липучки",
  },
];

const PAPER_CARDS_PROS: Point[] = [
  {
    en: "✓ Printed at once, at home",
    de: "✓ Sofort gedruckt, zu Hause",
    zh: "✓ 在家马上就能打印",
    hi: "✓ घर पर तुरंत छप जाता है",
    es: "✓ Se imprime al momento, en casa",
    ar: "✓ يُطبع فورًا في البيت",
    ru: "✓ Печатается сразу, дома",
  },
];
const PAPER_CARDS_CONS: Point[] = [
  {
    en: "– Laminate them before the Velcro, or they bend",
    de: "– Vor dem Klett laminieren, sonst knicken sie",
    zh: "– 贴魔术贴前要过塑，不然会折",
    hi: "– वेल्क्रो से पहले लैमिनेट करें, वरना मुड़ जाते हैं",
    es: "– Hay que plastificarlas antes del velcro o se doblan",
    ar: "– تُغلّف قبل الفيلكرو وإلا انثنت",
    ru: "– Сначала заламинировать, потом липучки – иначе мнутся",
  },
];
const PHOTO_CARDS_PROS: Point[] = [
  {
    en: "✓ Firm and wipeable, no laminating",
    de: "✓ Fest und abwischbar, ohne Laminieren",
    zh: "✓ 结实、可擦，不用过塑",
    hi: "✓ मज़बूत और पोंछने लायक, लैमिनेशन नहीं",
    es: "✓ Firme y lavable, sin plastificar",
    ar: "✓ متين وقابل للمسح بلا تغليف",
    ru: "✓ Плотный и моющийся, без ламинирования",
  },
  {
    en: "✓ Like vacation photos: at a photo service of your choice, or on your own photo printer",
    de: "✓ Wie Urlaubsfotos: beim Fotoservice Ihrer Wahl oder am eigenen Fotodrucker",
    zh: "✓ 像洗旅行照片一样：在您选的冲印服务，或用自己的照片打印机",
    hi: "✓ छुट्टियों की फ़ोटो की तरह: अपनी पसंद की फ़ोटो सेवा पर या अपने फ़ोटो प्रिंटर पर",
    es: "✓ Como fotos de vacaciones: en el servicio de fotos que elija o en su propia impresora de fotos",
    ar: "✓ كصور العطلة: لدى خدمة الصور التي تختارونها أو على طابعة الصور الخاصة بكم",
    ru: "✓ Как фото из отпуска: в фотосервисе на ваш выбор или на своём фотопринтере",
  },
  {
    en: "✓ Several cards on one photo, cut apart along the lines like passport photos",
    de: "✓ Mehrere Karten auf einem Foto, an den Linien auseinandergeschnitten wie Passbilder",
    zh: "✓ 一张照片上有好几张卡片，像证件照一样沿线剪开",
    hi: "✓ एक फ़ोटो पर कई कार्ड, पासपोर्ट फ़ोटो की तरह लाइनों पर काटे जाते हैं",
    es: "✓ Varias tarjetas en una foto, se cortan por las líneas como fotos de carné",
    ar: "✓ عدة بطاقات على صورة واحدة، تُقصّ على الخطوط مثل صور جواز السفر",
    ru: "✓ Несколько карточек на одном фото – разрезать по линиям, как фото на паспорт",
  },
];
const PHOTO_CARDS_CONS: Point[] = [
  {
    en: "– From a photo service, a few days until they come",
    de: "– Vom Fotoservice ein paar Tage, bis sie da sind",
    zh: "– 冲印服务要等几天才能拿到",
    hi: "– फ़ोटो सेवा से आने में कुछ दिन लगते हैं",
    es: "– Del servicio de fotos, unos días hasta que llegan",
    ar: "– من خدمة الصور: بضعة أيام حتى تصل",
    ru: "– Из фотосервиса – несколько дней ожидания",
  },
];

/**
 * How many circles every card gets, by ▲ ▼ – one number for the whole sheet: the circles count the days a sheet is
 * used, and each card stands once in its part of the day (user request, 4 December 2026).
 */
function FieldCount({ fields, onFields }: { fields: number; onFields: (fields: number) => void }) {
  const t = useT();
  const step = (by: number) => onFields(Math.min(MAX_TICK_FIELDS, Math.max(1, fields + by)));
  return (
    <div className="rw-field-count">
      <span className="rw-field-count-name" id="rw-field-count-name">
        {t({
          en: "Circles under every card",
          de: "Kreise unter jeder Karte",
          zh: "每张卡片下的圆圈",
          hi: "हर कार्ड के नीचे गोले",
          es: "Círculos bajo cada tarjeta",
          ar: "الدوائر تحت كل بطاقة",
          ru: "Кружков под каждой карточкой",
        })}
      </span>
      <span className="rw-field-count-stepper" role="group" aria-labelledby="rw-field-count-name">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={fields <= 1}
          aria-label={t({ en: "Fewer", de: "Weniger", zh: "少一个", hi: "कम", es: "Menos", ar: "أقل", ru: "Меньше" })}
        >
          ▼
        </button>
        <output aria-live="polite">{fields}</output>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={fields >= MAX_TICK_FIELDS}
          aria-label={t({ en: "More", de: "Mehr", zh: "多一个", hi: "ज़्यादा", es: "Más", ar: "أكثر", ru: "Больше" })}
        >
          ▲
        </button>
      </span>
      <span className="rw-field-count-hint">
        {t({
          en: "One per day the sheet hangs: 5 for a daycare week, 7 for a whole week. Morning and evening have their own cards.",
          de: "Einer für jeden Tag, den das Blatt hängt: 5 für eine Kita-Woche, 7 für eine ganze Woche. Morgen und Abend haben ihre eigenen Karten.",
          zh: "纸挂几天就要几个：幼儿园一周 5 个，整周 7 个。早上和晚上各有自己的卡片。",
          hi: "पन्ना जितने दिन टँगा रहे, हर दिन का एक: प्ले स्कूल के हफ़्ते के लिए 5, पूरे हफ़्ते के लिए 7। सुबह और शाम के अपने कार्ड हैं।",
          es: "Uno por cada día que cuelga la hoja: 5 para una semana de guardería, 7 para la semana entera. La mañana y la noche tienen sus propias tarjetas.",
          ar: "دائرة لكل يوم تُعلَّق فيه الورقة: 5 لأسبوع الحضانة، و7 لأسبوع كامل. للصباح والمساء بطاقاتهما الخاصة.",
          ru: "По одному на каждый день, что висит лист: 5 – на неделю садика, 7 – на всю неделю. У утра и вечера свои карточки.",
        })}
      </span>
    </div>
  );
}

/**
 * The way step: whether the chart's cards stay printed on it or can be swapped (user request, 3 December 2026: „man
 * will eben einfach die Karten flexibel austauschen können – nicht nur für ‚Karte wandert‘“). „Alles fest auf einem
 * Bild“ is labelled „Empfohlen“ (user request, 5 December 2026): nothing to cut, it hangs at once. What shows the card
 * that is up is picked later, on the print step's tiles (`PrintTips`), as it depends on where and how it is printed. A tap picks,
 * „Weiter“ beside „Zurück“ or on the picked card (or a second tap on it) goes on, as on every question of the wizard (user
 * request, 7 December 2026: „‚austauschbare Karten‘ soll auch einen ‚Weiter‘-Button direkt bekommen“).
 */
export function WayStep({ way, onWay, onNext }: { way: PrintWay; onWay: (way: PrintWay) => void; onNext?: () => void }) {
  const t = useT();
  const all = (points: Point[]) => points.map((p) => t(p));
  return (
    <section className="rw-step-body">
      <OptionRow
        question={t({
          en: "Are the cards printed on the chart, or can they be swapped?",
          de: "Sind die Karten fest auf der Tafel, oder lassen sie sich austauschen?",
          zh: "卡片是固定印在表上，还是可以更换？",
          hi: "कार्ड चार्ट पर पक्के छपे हों या बदले जा सकें?",
          es: "¿Las tarjetas van impresas en la tabla o se pueden cambiar?",
          ar: "هل البطاقات مطبوعة على اللوحة أم يمكن تبديلها؟",
          ru: "Карточки напечатаны на таблице или их можно менять?",
        })}
      >
        <OptionCard
          selected={way === "fixed"}
          onClick={() => onWay("fixed")}
          picture={<FixedPic />}
          recommended
          title={t({
            en: "All fixed in one picture",
            de: "Alles fest auf einem Bild",
            zh: "全部固定在一张图上",
            hi: "सब कुछ एक ही तस्वीर पर",
            es: "Todo fijo en una imagen",
            ar: "كل شيء ثابت في صورة واحدة",
            ru: "Всё на одной картинке",
          })}
          pros={all(FIXED_PROS)}
          cons={all(FIXED_CONS)}
          onNext={onNext}
        />
        <OptionCard
          selected={way === "cards"}
          onClick={() => onWay("cards")}
          picture={<CardsPic />}
          title={t({
            en: "Cards to swap",
            de: "Austauschbare Karten",
            zh: "可更换的卡片",
            hi: "बदलने लायक कार्ड",
            es: "Tarjetas intercambiables",
            ar: "بطاقات قابلة للتبديل",
            ru: "Сменные карточки",
          })}
          pros={all(CARDS_PROS)}
          cons={all(CARDS_CONS)}
          onNext={onNext}
        />
      </OptionRow>
    </section>
  );
}

/** A card lifted off the sheet, a fuzzy Velcro dot on its back, and the dot's partner on the empty place it goes. */
function VelcroPic({ cart }: { cart?: boolean }) {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="6" y="8" width="72" height="64" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.5" />
      <rect x="14" y="20" width="24" height="24" rx="2" fill={CARD} stroke={INK} strokeWidth="1" />
      <rect x="46" y="20" width="24" height="24" rx="2" fill="none" stroke={INK} strokeWidth="1" strokeDasharray="2 2" />
      <circle cx="58" cy="32" r="5.5" fill="#9aa3ad" stroke={INK} strokeWidth="0.8" />
      <path d="M55 30 h6 M55 32 h6 M55 34 h6" stroke="#6b737c" strokeWidth="0.7" />
      <g transform="rotate(12 98 42)">
        <rect x="84" y="28" width="28" height="28" rx="2" fill="#f3ead8" stroke={INK} strokeWidth="1.2" />
        <circle cx="98" cy="42" r="6" fill="#f7f7f7" stroke={INK} strokeWidth="0.8" strokeDasharray="1 1" />
      </g>
      <path d="M84 60 Q72 66 62 42" fill="none" stroke={INK} strokeWidth="1" strokeDasharray="2 2" />
      <path d="M59 46 l3 -5 3 5" fill="none" stroke={INK} strokeWidth="1" />
      {cart && <CartMark x={108} y={14} />}
    </svg>
  );
}

/** What the print step's ideas depend on, and which of them are picked. */
export interface TipsFor {
  /** The sheet goes to a photo service as a poster: the tiles stand under „Fotoservice prüfen“. */
  poster: boolean;
  /** Cards are cut out and swapped: Velcro holds them. */
  cards: boolean;
  /** A paper arrow may show the card that is up: a Jetzt – Dann. */
  arrow: boolean;
  /** Or the card itself goes into a „Jetzt“ field: a Jetzt – Dann with cards to swap. */
  field?: boolean;
  /** A Jetzt – Dann without arrow or field gets circles under its cards for the stickers or the pen: how many. */
  rings?: { fields: number; onFields: (fields: number) => void };
  /** The ideas picked (`PrintExtra`), saved with the print options; the guide step follows them (`PrintGuide`). */
  picked: PrintExtra[];
  onPick: (extras: PrintExtra[]) => void;
}

/** The ideas a chart can have: stickers and crosses always, the arrow (or the „Jetzt“ field) where a plan shows what is up, Velcro where cards are swapped. */
export const extrasFor = ({ cards, arrow, field }: { cards: boolean; arrow: boolean; field?: boolean }): PrintExtra[] => [
  "stickers",
  "crosses",
  ...(arrow ? (["arrow"] as const) : []),
  ...(field ? (["field"] as const) : []),
  ...(cards ? (["velcro"] as const) : []),
];

/** Each idea's drawing on its tile. */
const EXTRA_PICTURES: Record<PrintExtra, () => ReactNode> = {
  stickers: () => <TickPic pen={false} cart />,
  crosses: () => <TickPic pen />,
  arrow: () => <ArrowPic />,
  field: () => <FieldPic />,
  velcro: () => <VelcroPic cart />,
};

/** The two ways to mark what is done, of which a chart takes one (user request, 7 December 2026: „entweder oder“). */
const MARKS: PrintExtra[] = ["stickers", "crosses"];

/** The ideas picked after a tap on one: stickers or the pen like a radio, the others on and off – but the arrow and the „Jetzt“ field never both. */
export const toggleExtra = (picked: PrintExtra[], extra: PrintExtra): PrintExtra[] => {
  if (MARKS.includes(extra)) return [extra, ...picked.filter((e) => !MARKS.includes(e))];
  const rest = picked.filter((e) => e !== extra);
  // Without the „Jetzt“ field the arrow shows the card that is up again; the arrow off leaves the circles.
  if (picked.includes(extra)) return extra === "field" ? [...rest, "arrow"] : rest;
  return [...rest.filter((e) => !(extra === "arrow" && e === "field") && !(extra === "field" && e === "arrow")), extra];
};

/**
 * Magnets, struck through, beside the Velcro dots (user request, 7 December 2026: „zeige auch mit wenig Platz Magnete,
 * das aber durchgestrichen ist, weil es gefährlich ist für Kinder“): small magnets are a choking hazard, and swallowed
 * two can pinch the bowel. A drawing that can't be picked.
 */
function MagnetPic() {
  return (
    <svg viewBox="0 0 80 80">
      <path d="M22 18 v24 a18 18 0 0 0 36 0 v-24 h-11 v24 a7 7 0 0 1 -14 0 v-24 z" fill="#e0453a" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <rect x="22" y="12" width="11" height="9" fill="#d6dbe2" stroke={INK} strokeWidth="1.2" />
      <rect x="47" y="12" width="11" height="9" fill="#d6dbe2" stroke={INK} strokeWidth="1.2" />
      <path d="M10 10 L70 70 M70 10 L10 70" stroke="#c62828" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Ideas for using and finishing the printed chart, at the top of the step „Drucken“ (user requests, 7 December 2026:
 * „‚im Acrylrahmen‘ soll keine Option sein … alles soll auch visuelle Hilfe bekommen“, „ganz oben … weil der User
 * überprüfen muss, was die Druckerei unterstützt“, „so kurz wie möglich“; then „man kann aktiv auswählen, was gespeichert
 * wird, für welche Variante bei ‚Fotoservice prüfen‘ man sich entscheidet“): each tile a small drawing and a title –
 * what to do with it stands in the guide alone (user request, 17 December 2026) –, tapped on and off like a choice
 * and saved, and the guide step after it follows what is picked (`PrintGuide`).
 * For a poster they stand under „Fotoservice prüfen“, since what the service prints decides them. Never a shop's link,
 * a „second purchase“ tag or a print on acrylic of its own (that is the crosses' poster, same day), never „laminate
 * first“ on the Velcro tile. Velcro only where cards are swapped, the arrow only where a plan shows what is up.
 * **The tiles of a Jetzt – Dann decide its print too** (user request, 17 December 2026: a step „Extras“ before asked it
 * once more): with the arrow on it is printed to cut out, with the „Jetzt“ field on (only with cards to swap) the sheet
 * has empty frames, and with neither every card gets circles for the stickers or the pen, their number under the tiles
 * (`rings`).
 */
export function PrintTips({ poster, cards, arrow, field, rings, picked, onPick }: TipsFor) {
  const t = useT();
  const shown = extrasFor({ cards, arrow, field });
  return (
    <section className="rw-print-tips">
      <h3>
        {poster
          ? t({
              en: "Check your photo service",
              de: "Fotoservice prüfen",
              zh: "查看冲印服务",
              hi: "फ़ोटो सेवा देखें",
              es: "Consulte su servicio de fotos",
              ar: "تحقّقوا من خدمة الصور",
              ru: "Проверьте фотосервис",
            })
          : t({
              en: "Ideas: finishing and using the chart",
              de: "Ideen: die Tafel veredeln und verwenden",
              zh: "建议：如何装饰和使用这张表",
              hi: "सुझाव: चार्ट को सजाने और इस्तेमाल करने के तरीके",
              es: "Ideas: cómo realzar y usar la tabla",
              ar: "أفكار: كيف تُجمَّل اللوحة وتُستعمل",
              ru: "Идеи: как оформить и использовать таблицу",
            })}
      </h3>
      <p className="rw-print-tips-ask">
        {poster &&
          `${t({
            en: "Which sizes and materials does it offer?",
            de: "Welche Größen und Materialien gibt es?",
            zh: "它提供哪些尺寸和材质？",
            hi: "कौन-से साइज़ और मटीरियल मिलते हैं?",
            es: "¿Qué tamaños y materiales ofrece?",
            ar: "ما المقاسات والمواد المتاحة؟",
            ru: "Какие размеры и материалы есть?",
          })} `}
        {t({
          en: "Tap what you’ll use – the guide follows it.",
          de: "Tippen Sie an, was Sie nutzen – die Anleitung richtet sich danach.",
          zh: "点选您要用的——说明会随之调整。",
          hi: "जो इस्तेमाल करेंगे, उस पर टैप करें – गाइड उसी के हिसाब से बनेगी।",
          es: "Toque lo que va a usar: la guía se adapta.",
          ar: "اضغطوا على ما ستستخدمونه – ويتبعه الدليل.",
          ru: "Отметьте, что будете использовать, – инструкция подстроится.",
        })}
      </p>
      <ul className="rw-print-tips-list">
        {shown.map((extra) => {
          const on = picked.includes(extra);
          const radio = MARKS.includes(extra);
          return (
            <li key={extra}>
              <button
                type="button"
                className={`rw-print-tip ${radio ? "rw-print-tip-radio" : "rw-print-tip-box"}`}
                data-tip={extra}
                data-picked={on || undefined}
                aria-pressed={on}
                onClick={() => onPick(toggleExtra(picked, extra))}
              >
                <span className="rw-print-tip-picture" aria-hidden>
                  {EXTRA_PICTURES[extra]()}
                </span>
                <span className="rw-print-tip-head">
                  <span className="rw-print-tip-check" aria-hidden />
                  <strong>{t(EXTRA_WORDS[extra].title)}</strong>
                </span>
              </button>
            </li>
          );
        })}
        {cards && (
          <li className="rw-print-tip-no" data-tip="magnets">
            <span className="rw-print-tip-picture" aria-hidden>
              <MagnetPic />
            </span>
            <s>{t({ en: "Magnets", de: "Magnete", zh: "磁铁", hi: "चुंबक", es: "Imanes", ar: "مغناطيسات", ru: "Магниты" })}</s>
            <span>
              {t({
                en: "Dangerous for children.",
                de: "Gefährlich für Kinder.",
                zh: "对孩子很危险。",
                hi: "बच्चों के लिए खतरनाक।",
                es: "Peligrosos para los niños.",
                ar: "خطرة على الأطفال.",
                ru: "Опасны для детей.",
              })}
            </span>
          </li>
        )}
      </ul>
      {rings && !picked.includes("arrow") && !picked.includes("field") && <FieldCount {...rings} />}
    </section>
  );
}

/** How „Am Bildschirm“ beside the tile „Drucken“ and the tile's answers where to print take turns being picked. */
export interface WherePick {
  /** „Am Bildschirm“ is picked: none of the tile's answers shows as picked. */
  off: boolean;
  /** One of the tile's answers was picked: „Am Bildschirm“ is no longer. */
  onPick: () => void;
}

/**
 * Where the sheet is printed, the two answers inside the tile „Drucken“ of the step „Drucken oder am Bildschirm?“ (user
 * requests, 5 December 2026: „fragt nur ab, wo man drucken will“, 6 December 2026: „direkt bei Drucken“, and 7 December
 * 2026: „innerhalb der Kachel von ‚Drucken‘“): as a photo poster at a photo service of the grown-up's own choice, first
 * and recommended, since it offers more than a printer at home (a print on acrylic, a big format, photo quality – same request),
 * or at home on A4. Each shows what it is – a photo service ordered from the phone, a printer at home – and says
 * nothing more, nor does a question stand over them (`bare`; user request, 17 December 2026: „ist unnötig“); the size
 * beside a door waits for the poster's own panel. A tap on either picks it, „Weiter“ beside „Zurück“
 * or on the picked card goes on (user request, 7 December 2026: „bei ‚Zu Hause auf Papier‘ auch einen ‚Weiter‘-Knopf wie bei den ersten
 * Schritten im Wizard“). No shop is named: they differ from country to country.
 */
export function WhereRow({
  medium,
  onMedium,
  onNext,
}: {
  /** The answer marked, if any. */
  medium?: PrintMedium;
  onMedium: (medium: PrintMedium) => void;
  /** On to the print's next step: a second tap on the picked card. */
  onNext?: () => void;
}) {
  const t = useT();
  return (
    <OptionRow
      className="rw-where-row"
      bare
      question={t({
        en: "Where would you like to print the chart?",
        de: "Wo möchten Sie die Tafel drucken?",
        zh: "您想在哪里打印这张表？",
        hi: "आप चार्ट कहाँ प्रिंट करना चाहते हैं?",
        es: "¿Dónde quiere imprimir la tabla?",
        ar: "أين تريدون طباعة اللوحة؟",
        ru: "Где вы хотите напечатать таблицу?",
      })}
    >
      <OptionCard
        selected={medium === "poster"}
        recommended
        onClick={() => onMedium("poster")}
        picture={<PhotoServicePic />}
        title={t({
          en: "At a photo service of your choice",
          de: "Beim Fotoservice Ihrer Wahl",
          zh: "在您选的冲印服务",
          hi: "अपनी पसंद की फ़ोटो सेवा पर",
          es: "En el servicio de fotos que elija",
          ar: "لدى خدمة الصور التي تختارونها",
          ru: "В фотосервисе на ваш выбор",
        })}
        onNext={onNext}
      />
      <OptionCard
        selected={medium === "a4"}
        onClick={() => onMedium("a4")}
        picture={<PrinterPic />}
        title={t({
          en: "At home, on paper",
          de: "Zu Hause auf Papier",
          zh: "在家用纸打印",
          hi: "घर पर, कागज़ पर",
          es: "En casa, en papel",
          ar: "في البيت على الورق",
          ru: "Дома на бумаге",
        })}
        onNext={onNext}
      />
    </OptionRow>
  );
}

/**
 * The step „Wo die Karten drucken?“: only where cards are cut out and swapped – at home on paper or as photo prints at
 * a photo service. Where the sheet itself goes was asked under „Drucken“ already (`WhereRow`).
 */
export function MediumStep({
  cardsTitle,
  cardsOn,
  onCardsOn,
  onNext,
}: {
  /** The question over the cards' choice: a plan's cards, a board's stars and cards. */
  cardsTitle: string;
  cardsOn: CardsMedium;
  onCardsOn: (on: CardsMedium) => void;
  /** On to the next step: a second tap on the picked card. */
  onNext?: () => void;
}) {
  const t = useT();
  const all = (points: Point[]) => points.map((p) => t(p));
  return (
    <section className="rw-step-body">
      <OptionRow question={cardsTitle}>
        <OptionCard
          selected={cardsOn === "a4"}
          recommended
          onClick={() => onCardsOn("a4")}
          picture={<PaperCardsPic />}
          title={t({
            en: "At home, on paper to cut out",
            de: "Zu Hause auf Papier, zum Ausschneiden",
            zh: "在家用纸打印，自己剪",
            hi: "घर पर, काटने वाले कागज़ पर",
            es: "En casa, en papel para recortar",
            ar: "في البيت على ورق للقص",
            ru: "Дома на бумаге, вырезать",
          })}
          pros={all(PAPER_CARDS_PROS)}
          cons={all(PAPER_CARDS_CONS)}
          onNext={onNext}
        />
        <OptionCard
          selected={cardsOn === "photo"}
          onClick={() => onCardsOn("photo")}
          picture={<PhotoCardsPic />}
          // Never „at a photo service“ alone: a photo printer at home prints them too (user request, 7 December 2026).
          title={t({
            en: "As photo prints",
            de: "Als Fotoabzüge",
            zh: "冲印成照片",
            hi: "फ़ोटो प्रिंट के रूप में",
            es: "Como copias fotográficas",
            ar: "كصور مطبوعة",
            ru: "Фотоотпечатками",
          })}
          pros={all(PHOTO_CARDS_PROS)}
          cons={all(PHOTO_CARDS_CONS)}
          onNext={onNext}
        />
      </OptionRow>
    </section>
  );
}
