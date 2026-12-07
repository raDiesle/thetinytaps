import { type ReactNode, useEffect, useRef, useState } from "react";
import { type EnglishFirst, type Texts, useT } from "@/lib/language";
import { screenTap } from "@/lib/tapGuard";
import { NOW_WAYS } from "./catalog";
import { BackArrowIcon, DESIGN, PRINT } from "./pageParts";
import { type CardsMedium, MAX_TICK_FIELDS, type NowMark, type PrintMedium, type PrintWay, type TickWay } from "./settings";
import { AcrylicLink, MarkerLink, StickerLink, VelcroLink } from "./shopLinks";

// Making a chart as a wizard (user request, 3 December 2026: „das Drucken mehr als Wizard aufbauen, mit visuellen
// Hilfen bei jedem Schritt … ggf. mit Vor- und Nachteilen der Wahl“): the chart's content is changed, then its style,
// then it is decided whether it is printed or used on the screen, and for paper whether its cards stay fixed or can be
// swapped, where it is printed, how it is marked, and last it is printed – the pages as they come out shown only there,
// at the end of the questions. Each choice is a card with a small drawing of what it makes and its pros (✓) and cons
// (–). A stepper names every step in one word (user request, 6 December 2026: „einen schönen Wizard-Stepper, der mit
// einem Wort jeden Schritt beschreibt“, replacing the bare „Weiter“ of 5 December).

/** The steps of making a chart, in their order. */
export type MakeStep = "edit" | "style" | "output" | "way" | "medium" | "finish" | "print";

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
    ru: "Неизменно или сменно?",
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
  finish: {
    en: "Frame & marking",
    de: "Rahmen & Markieren",
    zh: "相框和标记",
    hi: "फ़्रेम और निशान",
    es: "Marco y marcas",
    ar: "الإطار والعلامات",
    ru: "Рамка и отметки",
  },
  print: PRINT,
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
  finish: { en: "Extras", de: "Extras", zh: "细节", hi: "अतिरिक्त", es: "Extras", ar: "الإضافات", ru: "Детали" },
  print: { en: "Print", de: "Drucken", zh: "打印", hi: "प्रिंट", es: "Imprimir", ar: "الطباعة", ru: "Печать" },
};

/**
 * The steps a chart goes through: its content in the editor, its style, the question „print or on screen?“ (which
 * asks for paper at once where the sheet is printed, user request, 6 December 2026), then the way where it may have
 * cards (a Countdown has none), where the cards to cut out are printed (`cutOut`: only where they are swapped), the
 * frame and marking where there is something to choose (`finish`: a Jetzt – Dann's arrow, field,
 * stickers or pen), and the print.
 */
export const makeSteps = (cards: boolean, cutOut: boolean, finish: boolean): MakeStep[] => [
  "edit",
  "style",
  "output",
  ...(cards ? (["way"] as const) : []),
  ...(cards && cutOut ? (["medium"] as const) : []),
  ...(finish ? (["finish"] as const) : []),
  "print",
];

/** Every step in its order, whatever a chart skips. */
const ALL_STEPS: MakeStep[] = ["edit", "style", "output", "way", "medium", "finish", "print"];

/** The step shown for one the chart lacks (a choice changed it away): the next one it has, else the print. */
export const nextStepIn = (steps: MakeStep[], step: MakeStep): MakeStep => ALL_STEPS.slice(ALL_STEPS.indexOf(step)).find((s) => steps.includes(s)) ?? "print";

/** The step after this one in the order of every step: the step shown for it is then the next one the chart has (`nextStepIn`). */
export const stepAfter = (step: MakeStep): MakeStep => ALL_STEPS[ALL_STEPS.indexOf(step) + 1] ?? "print";

/**
 * The stepper, in one compact row on top of the step, never sticky – the same row in the wizard (＋ Neu) and while a
 * chart made is changed or printed: each step a number in a round and one word (`STEP_WORDS`), the steps done ticked,
 * the one on yellow (user request, 6 December 2026). A step done can be tapped to go back to it; `free` lets every
 * step be tapped, where the chart is made already (under „Bearbeiten“). **„Zurück“ and „Weiter“ stand side by side at
 * the row's start on every step** (user requests, 7 December 2026: „bei jedem Schritt im Wizard einen ‚Zurück‘-Button“,
 * then „verschiebe die ‚Weiter‘-Buttons in den Wizard-Schritten wieder neben das ‚Zurück‘ und Text soll immer gleich
 * ‚Weiter‘ heißen“), both in the row's own height so it grows no taller: „Zurück“ one step back, „Weiter“ (`next`) on
 * with the answer picked on the step – always that one word, never „Weiter zu Stil“ –, yellow, and glowing plainly once
 * something was picked or changed on the step (`changed`, `NextButton`). Where a step has no way back (the first) or on
 * (the print) its button's place stays, unseen, so the steps never move. A second tap on a picked card still goes on
 * too (`OptionCard onNext`). **Nothing moves from step to step** (user feedback, 6 December 2026: „dass die Position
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
  next,
}: {
  steps: WizardStep[];
  step: WizardStep;
  onStep: (step: WizardStep) => void;
  free?: boolean;
  /** The furthest step reached before (the wizard, back on an earlier step): it and those before it can be tapped too. */
  reached?: WizardStep;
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
      <ol className="rw-stepper">
        {steps.map((s, i) => {
          // A step reached before and left by going back is done too: its choices are kept, a tap goes back to it.
          const state = i === at ? "now" : i < at || i <= upTo ? "done" : "later";
          const open = i !== at && (i < at || i <= upTo || !!free);
          const inner = (
            <>
              <span className="rw-stepper-dot" aria-hidden>
                {state === "done" ? <StepTick /> : i + 1}
              </span>
              <span className="rw-stepper-word">{t(STEP_WORDS[s])}</span>
            </>
          );
          return (
            <li key={s} className={`rw-stepper-step rw-stepper-${state}${open ? " rw-stepper-open" : ""}`} aria-current={state === "now" ? "step" : undefined}>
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
    </nav>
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
 * „Weiter“, right beside „Zurück“ (user request, 7 December 2026): yellow with its arrow in a white round, as high as
 * „Zurück“, always the one word „Weiter“. Once something was picked or changed on the step it glows plainly – a warm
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
        →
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
 * tap picks one, „Weiter“ beside „Zurück“ or a second tap on it goes on, and picking one of the tile's answers unpicks the
 * screen and back (`picked`, `WherePick`). The tile needs no drawing of its own: its answers have theirs. It says from
 * the start that the grown-up picks where it is printed: no service is set by the page. Opened by the page's world
 * „Drucken“ (`printing`), the tile is marked as the way taken.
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
  const printPros = [
    t({
      en: "✓ It hangs where your child sees it all day",
      de: "✓ Hängt da, wo Ihr Kind es den ganzen Tag sieht",
      zh: "✓ 挂在孩子整天都能看到的地方",
      hi: "✓ वहाँ टँगता है जहाँ बच्चा उसे दिन भर देखता है",
      es: "✓ Cuelga donde su peque lo ve todo el día",
      ar: "✓ يُعلّق حيث يراه طفلكم طوال اليوم",
      ru: "✓ Висит там, где ребёнок видит его весь день",
    }),
    t(YOUR_CHOICE),
  ];
  return (
    <section className="rw-step-body">
      <OptionRow question={t(STEP_NAMES.output)} className={where ? "rw-output-row" : undefined}>
        {where ? (
          <div className={`rw-print-tile${printing ? " on" : ""}`}>
            <span className="rw-option-title rw-print-tile-title">{printTitle}</span>
            <span className="rw-option-points">
              {printPros.map((p) => (
                <span key={p} className="rw-option-pro">
                  {p}
                </span>
              ))}
            </span>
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
            pros={printPros}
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
          pros={[
            t({
              en: "✓ Ready at once, nothing to print",
              de: "✓ Sofort fertig, nichts zu drucken",
              zh: "✓ 马上就能用，不用打印",
              hi: "✓ तुरंत तैयार, कुछ छापना नहीं",
              es: "✓ Listo al momento, nada que imprimir",
              ar: "✓ جاهز فورًا، لا شيء للطباعة",
              ru: "✓ Готово сразу, ничего не печатать",
            }),
            t({
              en: "✓ Your child taps the stars and cards with a sound",
              de: "✓ Ihr Kind tippt Sterne und Karten an, mit Klang",
              zh: "✓ 孩子点星星和卡片，还有声音",
              hi: "✓ बच्चा सितारों और कार्डों को छूता है, आवाज़ के साथ",
              es: "✓ Su peque toca estrellas y tarjetas, con sonido",
              ar: "✓ يلمس طفلكم النجوم والبطاقات مع صوت",
              ru: "✓ Ребёнок нажимает на звёзды и карточки – со звуком",
            }),
          ]}
          cons={[
            t({
              en: "– The device has to be at hand",
              de: "– Das Gerät muss griffbereit sein",
              zh: "– 设备要放在手边",
              hi: "– डिवाइस पास में होना चाहिए",
              es: "– El dispositivo tiene que estar a mano",
              ar: "– يجب أن يكون الجهاز في متناول اليد",
              ru: "– Устройство должно быть под рукой",
            }),
          ]}
        />
      </OptionRow>
    </section>
  );
}

/** Said where printing starts: the grown-up picks where to print, the page sets no service (user request, 5 December 2026). */
const YOUR_CHOICE: EnglishFirst = {
  en: "✓ You choose where to print: at home or at any photo service you like – this site ties you to none",
  de: "✓ Sie wählen selbst, wo Sie drucken: zu Hause oder bei einem Fotoservice Ihrer Wahl – diese Seite gibt keinen vor",
  zh: "✓ 在哪里打印由您决定：在家或任何您喜欢的冲印服务——本网站不指定任何一家",
  hi: "✓ कहाँ प्रिंट करें, यह आप तय करते हैं: घर पर या अपनी पसंद की किसी भी फ़ोटो सेवा में – यह साइट कोई सेवा तय नहीं करती",
  es: "✓ Usted elige dónde imprimir: en casa o en el servicio de fotos que prefiera; esta web no le ata a ninguno",
  ar: "✓ أنتم تختارون مكان الطباعة: في البيت أو لدى أي خدمة صور تفضّلونها – هذا الموقع لا يفرض أيّ خدمة",
  ru: "✓ Где печатать, решаете вы: дома или в любом фотосервисе на ваш выбор – сайт ни к какому не привязывает",
};

/**
 * A choice of the wizard: a drawing of what it makes, its name, what speaks for it and what against it. A big round
 * radio in its top corner says at a glance which is picked (user request, 6 December 2026: „was aktiv ausgewählt wurde
 * soll deutlicher sein … ein großer Radio-Button im Feld, kindgerecht“). The way on is „Weiter“ beside „Zurück“
 * in the stepper's row (`StepRow next`; user request, 7 December 2026: „verschiebe die ‚Weiter‘-Buttons in den
 * Wizard-Schritten wieder neben das ‚Zurück‘“ – never a „Weiter“ on the card's foot again); where the step goes on with
 * this answer (`onNext`, every question of the wizard) a tap on the card already picked goes on too, so a double click
 * on any card picks it and goes on. It asks `screenTap`, so the second click of a double click that already went on
 * never also takes the next step's answer lying under the pointer.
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
  /** Goes on with this answer: a tap on the card while it is picked (the step's „Weiter“ beside „Zurück“ does too). */
  onNext?: () => void;
}) {
  const t = useT();
  return (
    <div className={`rw-option-cell${selected && onNext ? " rw-option-on" : ""}`}>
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
      </button>
    </div>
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

/** „Weiter“, written on the picked card's button beside its arrow. */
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
function TickPic({ pen }: { pen: boolean }) {
  return (
    <svg viewBox="0 0 120 80">
      {[10, 44, 78].map((x, i) => (
        <g key={x}>
          <rect x={x} y="8" width="30" height="30" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.2" />
          {[0, 1, 2].map((r) => {
            const cx = x + 5 + r * 10;
            const done = r < 2 - i;
            return (
              <g key={r}>
                <circle cx={cx} cy="50" r="4.2" fill={PAPER} stroke={INK} strokeWidth="0.9" strokeDasharray="1.6 1.2" />
                {done &&
                  (pen ? (
                    <path d={`M${cx - 3} 47 l6 6 M${cx + 3} 47 l-6 6`} stroke="#2f6fc0" strokeWidth="1.4" strokeLinecap="round" />
                  ) : (
                    <path d={`M${cx} 45.6 l1.3 2.7 3 .4 -2.2 2.1 .5 3 -2.6-1.4 -2.6 1.4 .5-3 -2.2-2.1 3-.4z`} fill={MAIN} stroke="#c98a00" strokeWidth="0.5" />
                  ))}
              </g>
            );
          })}
        </g>
      ))}
      {pen ? (
        <path d="M84 72 l22 -14 4 5 -22 14 -6 1z" fill="#6fa8e8" stroke={INK} strokeWidth="1" />
      ) : (
        <rect x="86" y="62" width="26" height="12" rx="2" fill="#fff" stroke={INK} strokeWidth="0.8" transform="rotate(-8 99 68)" />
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

/** Cards on a sheet of plain paper with dashed lines and scissors. */
function PaperCardsPic() {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="30" y="4" width="60" height="72" rx="2" fill={PAPER} stroke={INK} strokeWidth="1.5" />
      {[10, 40].map((y) =>
        [36, 62].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="22" height="26" fill={CARD} stroke={INK} strokeWidth="0.8" strokeDasharray="2 2" />),
      )}
      <text x="88" y="78" fontSize="12" fill={INK}>
        ✂
      </text>
    </svg>
  );
}

/**
 * Cards as photo prints (user request, 7 December 2026): one photo of the usual 10 × 15 cm (4 × 6″, 2 : 3) with the
 * cards on it edge to edge, as `photoLayout` lays them – no white between them, cut apart along the dashed lines –, and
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
  const cell = 20;
  const photo = { x: 6, y: 6, w: 46, h: 69 };
  const grid = { x: photo.x + 3, y: photo.y + 4.5 };
  const pass = { x: 66, y: 13, w: 21, h: 27, gap: 0 };
  const sheet = { x: pass.x - 2.5, y: pass.y - 2.5, w: 2 * pass.w + 5, h: 2 * pass.h + 5 };
  return (
    <svg viewBox="0 0 120 80">
      {/* The 10 × 15 photo: glossy paper, six cards touching each other. */}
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

const A4_PROS: Point[] = [
  {
    en: "✓ Printed at once, at home",
    de: "✓ Sofort gedruckt, zu Hause",
    zh: "✓ 在家马上就能打印",
    hi: "✓ घर पर तुरंत छप जाता है",
    es: "✓ Se imprime al momento, en casa",
    ar: "✓ يُطبع فورًا في البيت",
    ru: "✓ Печатается сразу, дома",
  },
  {
    en: "✓ Costs next to nothing – in black and white to colour in too",
    de: "✓ Kostet fast nichts – auch schwarz-weiß zum Ausmalen",
    zh: "✓ 几乎不花钱——也可以打黑白版来涂色",
    hi: "✓ लगभग मुफ़्त – रंग भरने के लिए काला-सफ़ेद भी",
    es: "✓ Casi no cuesta nada, también en blanco y negro para colorear",
    ar: "✓ لا يكلّف تقريبًا شيئًا – وبالأبيض والأسود للتلوين أيضًا",
    ru: "✓ Почти ничего не стоит – можно и чёрно-белую раскраску",
  },
];
const A4_CONS: Point[] = [
  {
    en: "– Thin paper: laminate it or put it in a clear sleeve",
    de: "– Dünnes Papier: laminieren oder in eine Klarsichthülle",
    zh: "– 纸薄：最好过塑或放进透明文件套",
    hi: "– पतला कागज़: लैमिनेट करें या प्लास्टिक कवर में रखें",
    es: "– Papel fino: plastificarlo o meterlo en una funda",
    ar: "– ورق رقيق: يُغلّف أو يوضع في غلاف شفاف",
    ru: "– Тонкая бумага: заламинировать или вложить в файл",
  },
  {
    en: "– Small on the wall",
    de: "– Klein an der Wand",
    zh: "– 挂在墙上比较小",
    hi: "– दीवार पर छोटा दिखता है",
    es: "– Pequeño en la pared",
    ar: "– صغير على الجدار",
    ru: "– На стене смотрится маленьким",
  },
];
/** The poster's pros: first what it offers beyond a printer at home (user request, 7 December 2026). */
const POSTER_PROS: Point[] = [
  {
    en: "✓ More ways to use the chart than at home: printed on acrylic, in a big format, in photo quality",
    de: "✓ Mehr Möglichkeiten als zu Hause: als Acrylglasbild, im großen Format, in Fotoqualität",
    zh: "✓ 比在家打印选择更多：印在亚克力上、做成大尺寸、照片画质",
    hi: "✓ घर से ज़्यादा विकल्प: ऐक्रिलिक पर छपाई, बड़े आकार में, फ़ोटो जैसी क्वालिटी में",
    es: "✓ Más posibilidades que en casa: impresa en metacrilato, en gran formato, con calidad fotográfica",
    ar: "✓ إمكانات أكثر من البيت: مطبوعة على الأكريليك، بحجم كبير، بجودة الصور",
    ru: "✓ Больше возможностей, чем дома: печать на акриле, большой формат, фотокачество",
  },
  {
    en: "✓ Firm and wipeable, no laminating",
    de: "✓ Fest und abwischbar, ohne Laminieren",
    zh: "✓ 结实、可擦，不用过塑",
    hi: "✓ मज़बूत और पोंछने लायक, लैमिनेशन नहीं",
    es: "✓ Firme y lavable, sin plastificar",
    ar: "✓ متين وقابل للمسح بلا تغليف",
    ru: "✓ Плотный и моющийся, без ламинирования",
  },
];
const POSTER_CONS: Point[] = [
  {
    en: "– A few days until it comes, and it costs a little",
    de: "– Ein paar Tage, bis es da ist, und es kostet etwas",
    zh: "– 要等几天，也要花一点钱",
    hi: "– आने में कुछ दिन लगते हैं, और थोड़ा खर्च होता है",
    es: "– Unos días hasta que llega, y cuesta algo",
    ar: "– بضعة أيام حتى يصل، ويكلّف قليلًا",
    ru: "– Несколько дней ожидания и небольшие расходы",
  },
];
const PAPER_CARDS_PROS: Point[] = [A4_PROS[0]];
const PAPER_CARDS_CONS: Point[] = [
  {
    en: "– Laminate them before the Velcro, or they bend",
    de: "– Vor dem Klett laminieren, sonst knicken sie",
    zh: "– 贴魔术贴前要过塑，不然会折",
    hi: "– वेल्क्रो से पहले लैमिनेट करें, वरना मुड़ जाते हैं",
    es: "– Hay que plastificarlas antes del velcro o se doblan",
    ar: "– تُغلّف قبل الفيلكرو وإلا انثنت",
    ru: "– До липучек заламинировать, иначе мнутся",
  },
];
const PHOTO_CARDS_PROS: Point[] = [
  POSTER_PROS[1],
  {
    en: "✓ Like holiday photos: at a photo service of your choice, or on your own photo printer",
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

/** The way step's own choice of what shows the card that is up or done, on a plan of the day without a Zähler. */
export interface NowWayPick {
  /** The arrow, the „Jetzt“ field (only with cards to swap) or rings for stickers or a pen. */
  mark: NowMark;
  onMark: (mark: NowMark) => void;
  /** How many rings every card gets, alike for the whole sheet. */
  fields: number;
  onFields: (fields: number) => void;
}

/** The two ways of marking a step done on paper, as option cards. */
const TICK_WAYS: { id: TickWay; title: EnglishFirst; pros: Point[]; cons: Point[] }[] = [
  {
    id: "sticker",
    title: {
      en: "Stickers mark what’s done",
      de: "Aufkleber zeigen, was geschafft ist",
      zh: "用贴纸标出做完的事",
      hi: "स्टिकर दिखाते हैं कि क्या हो गया",
      es: "Las pegatinas marcan lo hecho",
      ar: "الملصقات تُظهر ما أُنجز",
      ru: "Наклейки отмечают, что сделано",
    },
    pros: [
      {
        en: "✓ Children love sticking – like a reward chart, without a reward",
        de: "✓ Kinder kleben gern – wie eine Belohnungstafel, nur ohne Belohnung",
        zh: "✓ 孩子爱贴贴纸——像奖励表，只是没有奖励",
        hi: "✓ बच्चों को चिपकाना पसंद है – इनाम चार्ट जैसा, बस बिना इनाम के",
        es: "✓ A los peques les encanta pegar: como una tabla de premios, pero sin premio",
        ar: "✓ يحب الأطفال اللصق – كلوحة مكافآت لكن بلا مكافأة",
        ru: "✓ Дети любят клеить – как таблица наград, только без награды",
      },
      {
        en: "✓ Nothing to cut out",
        de: "✓ Nichts zum Ausschneiden",
        zh: "✓ 不用剪任何东西",
        hi: "✓ कुछ भी काटना नहीं",
        es: "✓ Nada que recortar",
        ar: "✓ لا شيء للقص",
        ru: "✓ Ничего не нужно вырезать",
      },
    ],
    cons: [
      {
        en: "– A sheet lasts as many days as it has circles",
        de: "– Ein Blatt reicht für so viele Tage, wie es Kreise hat",
        zh: "– 一张纸有几个圆圈就只能用几天",
        hi: "– एक पन्ना उतने ही दिन चलता है जितने उसमें गोले हैं",
        es: "– Una hoja dura tantos días como círculos tiene",
        ar: "– تكفي الورقة أيامًا بعدد دوائرها",
        ru: "– Лист служит столько дней, сколько на нём кружков",
      },
    ],
  },
  {
    id: "pen",
    title: {
      en: "Crossed off with a pen",
      de: "Mit dem Stift ankreuzen",
      zh: "用笔打叉",
      hi: "पेन से क्रॉस लगाना",
      es: "Tachar con un rotulador",
      ar: "الشطب بالقلم",
      ru: "Отмечать ручкой",
    },
    pros: [
      {
        en: "✓ Laminated, it wipes clean and starts again",
        de: "✓ Laminiert wieder abwischbar, und es geht von vorn los",
        zh: "✓ 过塑后能擦掉，重新开始",
        hi: "✓ लैमिनेट हो तो पोंछकर फिर से शुरू",
        es: "✓ Plastificada se borra y se empieza de nuevo",
        ar: "✓ إذا غُلّفت تُمسح ويبدأ من جديد",
        ru: "✓ Заламинированный лист стирается – и всё сначала",
      },
      {
        en: "✓ No stickers to buy",
        de: "✓ Keine Aufkleber nötig",
        zh: "✓ 不用买贴纸",
        hi: "✓ स्टिकर खरीदने की ज़रूरत नहीं",
        es: "✓ No hace falta comprar pegatinas",
        ar: "✓ لا حاجة لشراء ملصقات",
        ru: "✓ Наклейки покупать не нужно",
      },
    ],
    cons: [
      {
        en: "– Little hands need help with the pen",
        de: "– Kleine Hände brauchen beim Stift etwas Hilfe",
        zh: "– 小手用笔需要一点帮助",
        hi: "– छोटे हाथों को पेन में थोड़ी मदद चाहिए",
        es: "– Las manos pequeñas necesitan algo de ayuda con el rotulador",
        ar: "– تحتاج الأيدي الصغيرة بعض المساعدة مع القلم",
        ru: "– Маленьким рукам с ручкой нужна помощь",
      },
    ],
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
          en: "One per day the sheet hangs: 5 for a week of Kita, 7 for a whole week. Morning and evening have their own cards.",
          de: "Einer für jeden Tag, den das Blatt hängt: 5 für eine Kita-Woche, 7 für eine ganze Woche. Morgen und Abend haben ihre eigenen Karten.",
          zh: "纸挂几天就要几个：幼儿园一周 5 个，整周 7 个。早上和晚上各有自己的卡片。",
          hi: "पन्ना जितने दिन टँगा रहे, हर दिन का एक: किंडरगार्टन के हफ़्ते के लिए 5, पूरे हफ़्ते के लिए 7। सुबह और शाम के अपने कार्ड हैं।",
          es: "Uno por cada día que cuelga la hoja: 5 para una semana de guardería, 7 para la semana entera. Mañana y tarde tienen sus propias tarjetas.",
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
 * that is up is asked later, with the frame (`FinishStep`), as it depends on where and how it is printed. A tap picks,
 * „Weiter“ beside „Zurück“ (or a second tap on the picked card) goes on, as on every question of the wizard (user request, 7 December 2026).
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

/** An acrylic frame over the sheet, its glare and a pen's cross on it. */
function AcrylicPic() {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="14" y="6" width="92" height="68" rx="4" fill="#dff1fb" stroke={INK} strokeWidth="1.5" />
      <rect x="20" y="12" width="80" height="56" rx="1.5" fill={PAPER} stroke={INK} strokeWidth="0.8" />
      {[28, 52, 76].map((x) => (
        <rect key={x} x={x} y="22" width="16" height="16" rx="2" fill={CARD} stroke={INK} strokeWidth="0.8" />
      ))}
      <path d="M31 47 l10 10 M41 47 l-10 10" stroke="#2f6fc0" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 66 L56 12 h12 L34 66 z" fill="#ffffff" opacity="0.55" />
    </svg>
  );
}

/** The picture printed onto a thick plate of acrylic glass: its edge seen, a spacer screw in each corner, a glare. */
function AcrylicPrintPic() {
  return (
    <svg viewBox="0 0 120 80">
      <rect x="19" y="11" width="88" height="62" rx="3" fill="#a9d6ee" stroke={INK} strokeWidth="1" />
      <rect x="14" y="6" width="88" height="62" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.5" />
      {[24, 50, 76].map((x) => (
        <rect key={x} x={x} y="20" width="18" height="18" rx="2" fill={CARD} stroke={INK} strokeWidth="0.8" />
      ))}
      <path d="M30 50 l2.2 4.5 5 .7 -3.6 3.5 .9 5 -4.5-2.4 -4.5 2.4 .9-5 -3.6-3.5 5-.7z" fill={MAIN} stroke="#c98a00" strokeWidth="0.6" />
      {[
        [20, 12],
        [96, 12],
        [20, 62],
        [96, 62],
      ].map(([cx, cy]) => (
        <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="2.8" fill="#e4e4e4" stroke={INK} strokeWidth="0.8" />
      ))}
      <path d="M44 68 L78 6 h12 L56 68 z" fill="#ffffff" opacity="0.5" />
    </svg>
  );
}

/** A card lifted off the sheet, a fuzzy Velcro dot on its back, and the dot's partner on the empty place it goes. */
function VelcroPic() {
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
    </svg>
  );
}

/** What the print step's ideas depend on: where the sheet is printed and how it is used. */
export interface TipsFor {
  /** The sheet goes to a photo service as a poster: only then acrylic is suggested, a frame or a print on it. */
  poster: boolean;
  /** Cards are cut out and swapped: Velcro holds them. */
  cards: boolean;
  /** A plan's arrow shows the card that is up. */
  arrow: boolean;
}

/**
 * Ideas for using and finishing the printed chart, under the last step (user request, 7 December 2026: „‚im
 * Acrylrahmen‘ soll keine Option sein zum Auswählen … Das sind im letzten Schritt Erklärungen, wie man die Tafel
 * verwenden und veredeln kann bzw. bestellen … alles soll auch visuelle Hilfe bekommen“): each a small drawing, a title
 * and a few words, with a search for what it needs (`shopLinks.tsx`) – never a choice. Acrylic, a frame bought for the
 * print or the picture printed onto it at the photo service, shows only for the photo poster, never for a print at
 * home (same request); Velcro only where cards are swapped, the arrow only where a plan shows what is up.
 */
export function PrintTips({ poster, cards, arrow }: TipsFor) {
  const t = useT();
  const tips: { id: string; picture: ReactNode; title: string; text: string; link?: ReactNode }[] = [];
  if (poster) {
    tips.push(
      {
        id: "frame",
        picture: <AcrylicPic />,
        title: t({
          en: "Buy an acrylic frame for the print",
          de: "Einen Acrylrahmen zum Ausdruck dazukaufen",
          zh: "给打印品配一个亚克力相框",
          hi: "प्रिंट के लिए एक ऐक्रिलिक फ़्रेम खरीदें",
          es: "Compre un marco de metacrilato para la impresión",
          ar: "اشتروا إطار أكريليك للمطبوع",
          ru: "Купите к распечатке акриловую рамку",
        }),
        text: t({
          en: "A frame the size of the print, with acrylic glass (it doesn’t break), keeps the chart clean. Stickers and a whiteboard marker on the glass come off again – one print lasts for months.",
          de: "Ein Rahmen in der Größe des Drucks mit Acrylglas (bruchsicher) hält die Tafel sauber. Aufkleber und Whiteboard-Stift auf dem Glas gehen wieder ab – ein Druck hält monatelang.",
          zh: "和打印品一样大、带亚克力板（不易碎）的相框能让表格保持干净。贴在板上的贴纸和白板笔迹都能去掉——一张能用好几个月。",
          hi: "प्रिंट के नाप का ऐक्रिलिक ग्लास (न टूटने वाला) वाला फ़्रेम चार्ट को साफ़ रखता है। शीशे पर लगे स्टिकर और व्हाइटबोर्ड मार्कर फिर से हट जाते हैं – एक प्रिंट महीनों चलता है।",
          es: "Un marco del tamaño de la impresión con metacrilato (irrompible) mantiene limpia la tabla. Las pegatinas y el rotulador de pizarra se quitan del cristal: una impresión dura meses.",
          ar: "إطار بمقاس المطبوع بزجاج أكريليك (لا ينكسر) يحفظ اللوحة نظيفة. تُزال الملصقات وقلم السبورة عن الزجاج من جديد – ويدوم المطبوع شهورًا.",
          ru: "Рамка размером с распечатку, с акриловым стеклом (небьющимся), бережёт таблицу. Наклейки и маркер для доски со стекла снимаются – одной распечатки хватает на месяцы.",
        }),
        link: <AcrylicLink />,
      },
      {
        id: "acrylic",
        picture: <AcrylicPrintPic />,
        title: t({
          en: "Or order it printed on acrylic",
          de: "Oder gleich als Acrylglasbild bestellen",
          zh: "或者直接订购亚克力版",
          hi: "या सीधे ऐक्रिलिक प्रिंट मँगाएँ",
          es: "O pídala directamente impresa en metacrilato",
          ar: "أو اطلبوها مطبوعة على الأكريليك مباشرة",
          ru: "Или сразу закажите печать на акриле",
        }),
        text: t({
          en: "Most photo services print the same picture straight onto acrylic glass instead of paper: no frame needed, it wipes clean, and stickers and pen come off again. Choose the same size and “fit the whole picture”.",
          de: "Die meisten Fotoservices drucken dasselbe Bild statt auf Papier direkt auf Acrylglas: Kein Rahmen nötig, es lässt sich abwischen, und Aufkleber und Stift gehen wieder ab. Dieselbe Größe und „ganzes Bild“ wählen.",
          zh: "大多数冲印服务都能把同一张图直接印在亚克力板上，而不是纸上：不用相框，能擦干净，贴纸和笔迹也能去掉。选同样的尺寸和“完整图片”。",
          hi: "ज़्यादातर फ़ोटो सेवाएँ वही तस्वीर कागज़ की जगह सीधे ऐक्रिलिक ग्लास पर छाप देती हैं: फ़्रेम की ज़रूरत नहीं, पोंछकर साफ़ होता है, और स्टिकर व पेन फिर से हट जाते हैं। वही साइज़ और „पूरी तस्वीर“ चुनें।",
          es: "La mayoría de los servicios de fotos imprimen la misma imagen directamente sobre metacrilato en vez de papel: sin marco, se limpia con un paño y las pegatinas y el rotulador se quitan. Elija el mismo tamaño e «imagen completa».",
          ar: "تطبع معظم خدمات الصور الصورة نفسها مباشرة على زجاج الأكريليك بدل الورق: لا حاجة لإطار، تُمسح بسهولة، وتُزال الملصقات والقلم من جديد. اختاروا المقاس نفسه و«الصورة كاملة».",
          ru: "Большинство фотосервисов печатают ту же картинку прямо на акриле вместо бумаги: рамка не нужна, поверхность протирается, наклейки и маркер снимаются. Выберите тот же размер и «изображение целиком».",
        }),
      },
    );
  }
  if (arrow) {
    tips.push({
      id: "arrow",
      picture: <ArrowPic />,
      title: t({
        en: "An arrow for what’s up",
        de: "Ein Pfeil für das, was dran ist",
        zh: "用箭头指出现在做什么",
        hi: "अभी क्या है, उसके लिए एक तीर",
        es: "Una flecha para lo que toca",
        ar: "سهم لما حان دوره",
        ru: "Стрелка для того, что сейчас",
      }),
      text: poster
        ? t({
            en: "The arrows come on an A4 page to print at home: cut out the one that fits the cards and move it on with a strip of tape – or clip a clothes peg to the frame next to the card that is up.",
            de: "Die Pfeile kommen auf ein A4-Blatt zum Drucken zu Hause: den ausschneiden, der zu den Karten passt, und mit einem Streifen Klebeband weiterschieben – oder eine Wäscheklammer an den Rahmen neben die Karte klemmen, die dran ist.",
            zh: "箭头印在一张 A4 纸上，在家就能打印：剪下和卡片大小相配的那个，用一小条胶带往前移——或者在相框上、现在要做的卡片旁边夹一个晾衣夹。",
            hi: "तीर एक A4 पन्ने पर छपते हैं, जिसे घर पर प्रिंट करें: कार्ड के नाप वाला तीर काटें और टेप की पट्टी से आगे खिसकाएँ – या जिस कार्ड की बारी है उसके पास फ़्रेम पर कपड़े की चिमटी लगाएँ।",
            es: "Las flechas vienen en una hoja A4 para imprimir en casa: recorte la que vaya con las tarjetas y muévala con una tira de cinta adhesiva, o ponga una pinza en el marco junto a la tarjeta que toca.",
            ar: "تأتي الأسهم على ورقة A4 تُطبع في البيت: قصّوا السهم الذي يناسب البطاقات وحرّكوه بشريط لاصق صغير – أو ثبّتوا ملقط غسيل على الإطار بجانب البطاقة التي حان دورها.",
            ru: "Стрелки печатаются дома на листе А4: вырежьте ту, что подходит к карточкам, и передвигайте её полоской скотча – или прицепите прищепку к рамке рядом с карточкой, которая сейчас.",
          })
        : t({
            en: "The arrow comes on the sheet: cut it out and move it on with a strip of tape, so your child sees what is up now and what comes next.",
            de: "Der Pfeil kommt mit aufs Blatt: ausschneiden und mit einem Streifen Klebeband weiterschieben – so sieht Ihr Kind, was jetzt dran ist und was als Nächstes kommt.",
            zh: "箭头也印在纸上：剪下来，用一小条胶带往前移，孩子就能看到现在做什么、接下来做什么。",
            hi: "तीर भी शीट पर छपता है: उसे काटें और टेप की एक पट्टी से आगे खिसकाएँ – ताकि आपका बच्चा देखे कि अभी क्या है और आगे क्या आता है।",
            es: "La flecha viene en la hoja: recórtela y muévala con una tira de cinta adhesiva, así su peque ve lo que toca ahora y lo que viene después.",
            ar: "السهم مطبوع على الورقة: قصّوه وحرّكوه بشريط لاصق صغير، ليرى الطفل ما حان دوره الآن وما يأتي بعده.",
            ru: "Стрелка напечатана на листе: вырежьте её и передвигайте полоской скотча – так ребёнок видит, что сейчас и что дальше.",
          }),
    });
  }
  tips.push({
    id: "stickers",
    picture: <TickPic pen={false} />,
    title: t({
      en: "Stickers or crosses",
      de: "Aufkleber oder Kreuze",
      zh: "贴纸或打叉",
      hi: "स्टिकर या क्रॉस",
      es: "Pegatinas o cruces",
      ar: "ملصقات أو علامات",
      ru: "Наклейки или крестики",
    }),
    text: poster
      ? t({
          en: "Stickers peel off photo paper and acrylic again, so the same chart starts afresh. On acrylic your child can also cross things off with a whiteboard marker that wipes away. No small magnets: children under three can swallow them.",
          de: "Von Fotopapier und Acryl lassen sich Aufkleber wieder ablösen, und dieselbe Tafel fängt von vorn an. Auf Acryl kann Ihr Kind auch mit einem Whiteboard-Stift ankreuzen, der sich wieder abwischen lässt. Keine kleinen Magnete: Unter drei Jahren können sie verschluckt werden.",
          zh: "贴纸可以从相纸和亚克力上揭下来，同一张表就能重新开始。在亚克力上，孩子也可以用能擦掉的白板笔打叉。不要用小磁铁：三岁以下的孩子可能会吞下去。",
          hi: "फ़ोटो पेपर और ऐक्रिलिक से स्टिकर फिर उतर जाते हैं, और वही चार्ट फिर से शुरू होता है। ऐक्रिलिक पर आपका बच्चा व्हाइटबोर्ड मार्कर से क्रॉस भी लगा सकता है, जो पोंछकर मिट जाता है। छोटे चुंबक नहीं: तीन साल से छोटे बच्चे उन्हें निगल सकते हैं।",
          es: "Las pegatinas se despegan del papel fotográfico y del metacrilato, y la misma tabla vuelve a empezar. Sobre metacrilato su peque también puede tachar con un rotulador de pizarra que se borra. Nada de imanes pequeños: los menores de tres años pueden tragárselos.",
          ar: "تُنزع الملصقات عن ورق الصور والأكريليك من جديد، فتبدأ اللوحة نفسها من الأول. وعلى الأكريليك يمكن للطفل أيضًا أن يضع علامات بقلم سبورة يُمسح. لا مغناطيسات صغيرة: قد يبتلعها الأطفال دون الثالثة.",
          ru: "С фотобумаги и акрила наклейки снова снимаются, и та же таблица начинается заново. На акриле ребёнок может и ставить крестики маркером для доски, который стирается. Никаких маленьких магнитов: дети до трёх лет могут их проглотить.",
        })
      : t({
          en: "Stickers on the sheet – once it is full, simply print a new one. Laminated, it can be crossed off with a whiteboard marker and wiped clean. No small magnets: children under three can swallow them.",
          de: "Aufkleber aufs Blatt – ist es voll, drucken Sie einfach ein neues. Laminiert lässt es sich mit einem Whiteboard-Stift ankreuzen und wieder abwischen. Keine kleinen Magnete: Unter drei Jahren können sie verschluckt werden.",
          zh: "把贴纸贴在纸上——贴满了就再打印一张。过塑后可以用白板笔打叉，再擦干净。不要用小磁铁：三岁以下的孩子可能会吞下去。",
          hi: "स्टिकर शीट पर लगाएँ – भर जाए तो बस नई छाप लें। लैमिनेट हो तो व्हाइटबोर्ड मार्कर से क्रॉस लगाकर फिर पोंछा जा सकता है। छोटे चुंबक नहीं: तीन साल से छोटे बच्चे उन्हें निगल सकते हैं।",
          es: "Pegatinas en la hoja: cuando esté llena, imprima otra. Plastificada, se puede tachar con un rotulador de pizarra y volver a borrar. Nada de imanes pequeños: los menores de tres años pueden tragárselos.",
          ar: "الملصقات على الورقة – وإذا امتلأت اطبعوا ورقة جديدة ببساطة. وإذا غُلّفت يمكن وضع علامات عليها بقلم سبورة ومسحها من جديد. لا مغناطيسات صغيرة: قد يبتلعها الأطفال دون الثالثة.",
          ru: "Наклейки – прямо на лист, а когда он заполнится, просто напечатайте новый. Заламинированный лист можно отмечать маркером для доски и стирать. Никаких маленьких магнитов: дети до трёх лет могут их проглотить.",
        }),
    link: (
      <>
        <StickerLink />
        <MarkerLink />
      </>
    ),
  });
  if (cards) {
    tips.push({
      id: "velcro",
      picture: <VelcroPic />,
      title: t({
        en: "Velcro for the cards",
        de: "Klett für die Karten",
        zh: "给卡片贴魔术贴",
        hi: "कार्ड के लिए वेल्क्रो",
        es: "Velcro para las tarjetas",
        ar: "فيلكرو للبطاقات",
        ru: "Липучки для карточек",
      }),
      text: t({
        en: "One Velcro dot on the back of each card and its partner on the chart: the cards swap in a moment and stay put. Laminate paper cards first, or they bend.",
        de: "Ein Klettpunkt hinten auf jede Karte und sein Gegenstück auf die Tafel: So tauschen sich die Karten im Nu und halten. Papierkarten vorher laminieren, sonst knicken sie.",
        zh: "每张卡片背面贴一个魔术贴圆点，表上贴对应的另一半：卡片一下就能换，还贴得牢。纸卡片要先过塑，不然会折。",
        hi: "हर कार्ड के पीछे एक वेल्क्रो डॉट और चार्ट पर उसका जोड़ीदार: कार्ड पल भर में बदल जाते हैं और टिके रहते हैं। कागज़ के कार्ड पहले लैमिनेट करें, वरना मुड़ जाते हैं।",
        es: "Un punto de velcro detrás de cada tarjeta y su pareja en la tabla: las tarjetas se cambian en un momento y no se caen. Plastifique antes las tarjetas de papel o se doblan.",
        ar: "نقطة فيلكرو خلف كل بطاقة ونظيرتها على اللوحة: تُبدّل البطاقات في لحظة وتبقى ثابتة. غلّفوا بطاقات الورق أولًا وإلا انثنت.",
        ru: "Липучка на обороте каждой карточки и ответная часть на таблице: карточки меняются в одно мгновение и держатся. Бумажные карточки сначала заламинируйте, иначе они мнутся.",
      }),
      link: <VelcroLink />,
    });
  }
  return (
    <section className="rw-print-tips">
      <h3>
        {t({
          en: "Ideas: finishing and using the chart",
          de: "Ideen: die Tafel veredeln und verwenden",
          zh: "建议：如何装饰和使用这张表",
          hi: "सुझाव: चार्ट को सजाने और इस्तेमाल करने के तरीके",
          es: "Ideas: cómo realzar y usar la tabla",
          ar: "أفكار: كيف تُجمَّل اللوحة وتُستعمل",
          ru: "Идеи: как оформить и использовать таблицу",
        })}
      </h3>
      <ul>
        {tips.map((tip) => (
          <li key={tip.id} className="rw-print-tip" data-tip={tip.id}>
            <span className="rw-print-tip-picture" aria-hidden>
              {tip.picture}
            </span>
            <strong>{tip.title}</strong>
            <span>
              {tip.text}
              {tip.link}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The marking step (user request, 5 December 2026: „bei dieser Variante kann man dann entweder einen Pfeil wandern
 * lassen (z. B. Tesafilm), oder … mit Stift oder mit Sticker“): a Jetzt – Dann picks what shows the card that is up or
 * done – the paper arrow held by tape, the „Jetzt“ field (only with cards to swap), or circles for a pen or stickers,
 * their number chosen by ▲ ▼ (user request, 4 December 2026). Under it a search for what it needs at the Amazon store of
 * the visitor's country (`shopLinks.tsx`). Acrylic is no choice here: it is one of the print step's ideas (`PrintTips`).
 */
export function FinishStep({ way, nowWay, onNext }: { way: PrintWay; nowWay: NowWayPick; onNext?: () => void }) {
  const t = useT();
  const all = (points: Point[]) => points.map((p) => t(p));
  return (
    <section className="rw-step-body">
      <OptionRow
        question={t({
          en: "What shows which card is up – or what’s done?",
          de: "Was zeigt, welche Karte dran ist – oder was geschafft ist?",
          zh: "用什么表示现在轮到哪张卡——或者哪些做完了？",
          hi: "क्या दिखाता है कि किस कार्ड की बारी है – या क्या हो गया?",
          es: "¿Qué muestra qué tarjeta toca, o qué está hecho?",
          ar: "ما الذي يُظهر البطاقة التي حان دورها – أو ما أُنجز؟",
          ru: "Что показывает, какая карточка сейчас – или что уже сделано?",
        })}
      >
        {/* The „Jetzt“ field moves the cards themselves, so it is offered only with cards to swap. */}
        {NOW_WAYS.filter((w) => !w.field || way === "cards").map((w, i) => (
          <OptionCard
            key={w.emoji}
            recommended={i === 0}
            selected={nowWay.mark === (w.field ? "field" : "arrow")}
            onClick={() => nowWay.onMark(w.field ? "field" : "arrow")}
            picture={w.field ? <FieldPic /> : <ArrowPic />}
            title={t(w.label)}
            note={t(w.note)}
            onNext={onNext}
          />
        ))}
        {TICK_WAYS.map((w) => (
          <OptionCard
            key={w.id}
            selected={nowWay.mark === w.id}
            onClick={() => nowWay.onMark(w.id)}
            picture={<TickPic pen={w.id === "pen"} />}
            title={t(w.title)}
            pros={all(w.pros)}
            cons={all(w.cons)}
            onNext={onNext}
          />
        ))}
      </OptionRow>
      {(nowWay.mark === "sticker" || nowWay.mark === "pen") && (
        <>
          <FieldCount fields={nowWay.fields} onFields={nowWay.onFields} />
          <p className="rw-shop-line">{nowWay.mark === "pen" ? <MarkerLink /> : <StickerLink />}</p>
        </>
      )}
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
 * or at home on A4. Each shows what it is – a photo service ordered from the phone, a printer at home – with its pros
 * and cons; the size beside a door waits for the poster's own panel. A tap on either picks it, „Weiter“ beside „Zurück“
 * goes on (user request, 7 December 2026: „bei ‚Zu Hause auf Papier‘ auch einen ‚Weiter‘-Knopf wie bei den ersten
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
  const all = (points: Point[]) => points.map((p) => t(p));
  return (
    <OptionRow
      className="rw-where-row"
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
        pros={all(POSTER_PROS)}
        cons={all(POSTER_CONS)}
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
        pros={all(A4_PROS)}
        cons={all(A4_CONS)}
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
