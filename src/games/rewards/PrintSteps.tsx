import { type CSSProperties, type ReactNode, type Ref, useEffect, useState } from "react";
import { type EnglishFirst, type Texts, useT } from "@/lib/language";
import { NOW_WAYS } from "./catalog";
import { DoorScale, useBesideDoor } from "./DoorScale";
import { DESIGN, PRINT } from "./pageParts";
import { type CardsMedium, MAX_TICK_FIELDS, type NowMark, type PrintMedium, type PrintWay, type TickWay } from "./settings";

// „Bearbeiten & Drucken“ as a wizard (user request, 3 December 2026: „das Drucken mehr als Wizard aufbauen, mit visuellen
// Hilfen bei jedem Schritt … und wie das finale Produkt aussieht, ggf. mit Vor- und Nachteilen der Wahl“): the chart is
// changed, then it is decided whether its cards stay fixed or can be swapped, then what it goes on, then it is printed.
// Each choice is a card with a small drawing of what it makes, its pros (✓) and cons (–), and beside the choices the
// pages as they will come out.

/** The steps of making a chart for paper, in their order. */
export type MakeStep = "edit" | "way" | "medium" | "print";

/** A step after the editor: what the print panels show. */
export type PrintStep = Exclude<MakeStep, "edit">;

/** Each step's sign and name on the step bar. */
const STEP_NAMES: Record<MakeStep, { emoji: string; label: Texts }> = {
  edit: { emoji: "✏️", label: DESIGN },
  way: {
    emoji: "🧩",
    label: {
      en: "Fixed or swappable?",
      de: "Fest oder austauschbar?",
      zh: "固定还是可换？",
      hi: "पक्का या बदलने लायक?",
      es: "¿Fijo o intercambiable?",
      ar: "ثابت أم قابل للتبديل؟",
      ru: "Неизменно или сменно?",
    },
  },
  medium: {
    emoji: "📄",
    label: { en: "On what?", de: "Worauf?", zh: "印在什么上？", hi: "किस पर?", es: "¿En qué?", ar: "على ماذا؟", ru: "На чём?" },
  },
  print: { emoji: "🖨️", label: PRINT },
};

/** The steps a chart goes through: the way only where it may have cards (a Countdown has none). */
export const makeSteps = (cards: boolean): MakeStep[] => (cards ? ["edit", "way", "medium", "print"] : ["edit", "medium", "print"]);

/** The numbered steps as one bar of joined tabs, each a tap to go there; the ones done ticked. */
export function StepBar({ steps, step, onStep, disabled }: { steps: MakeStep[]; step: MakeStep; onStep: (step: MakeStep) => void; disabled?: boolean }) {
  const t = useT();
  const at = steps.indexOf(step);
  return (
    <ol className="rw-steps" aria-label={t({ en: "Steps", de: "Schritte", zh: "步骤", hi: "चरण", es: "Pasos", ar: "الخطوات", ru: "Шаги" })}>
      {steps.map((s, i) => (
        <li key={s}>
          <button
            type="button"
            className="rw-step"
            aria-current={s === step ? "step" : undefined}
            data-done={i < at || undefined}
            disabled={disabled && s !== step}
            onClick={() => s !== step && onStep(s)}
          >
            <span className="rw-step-number" aria-hidden>
              {i < at ? "✓" : i + 1}
            </span>
            <span className="rw-step-emoji" aria-hidden>
              {STEP_NAMES[s].emoji}
            </span>
            <span className="rw-step-label">{t(STEP_NAMES[s].label)}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/**
 * The steps of making a chart with „Zurück“ and the big „Weiter: …“ right beside them, sticking on top while the page
 * scrolls (user feedback, 5 December 2026: „Weiter“ at the page's bottom right was hardly seen). The same row heads the
 * wizard (＋ Neu, step 1 of the same steps, `children` adding „Digital verwenden“ and „Abbrechen“) and „Bearbeiten &
 * Drucken“ of a chart made, so both look and work alike. `nextHint` says what „Weiter“ does beyond going on (the
 * wizard saves the chart first); `disabled` holds every way on while the chart can't be made yet.
 */
export function StepRow({
  steps,
  step,
  onStep,
  nextHint,
  disabled,
  children,
  ref,
}: {
  steps: MakeStep[];
  step: MakeStep;
  onStep: (step: MakeStep) => void;
  nextHint?: string;
  disabled?: boolean;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}) {
  const t = useT();
  const at = steps.indexOf(step);
  const before = steps[at - 1];
  const after = steps[at + 1];
  return (
    <header ref={ref} className="rw-step-row">
      <StepBar steps={steps} step={step} onStep={onStep} disabled={disabled} />
      <nav className="rw-step-nav">
        {before && (
          <button type="button" className="rw-step-back" title={t(STEP_NAMES[before].label)} onClick={() => onStep(before)}>
            ← {t({ en: "Back", de: "Zurück", zh: "返回", hi: "वापस", es: "Atrás", ar: "رجوع", ru: "Назад" })}
          </button>
        )}
        {after && (
          <button type="button" className="rw-step-next" title={nextHint} disabled={disabled} onClick={() => onStep(after)}>
            {t({ en: "Next", de: "Weiter", zh: "下一步", hi: "आगे", es: "Siguiente", ar: "التالي", ru: "Далее" })}:{" "}
            <span aria-hidden>{STEP_NAMES[after].emoji}</span> <span className="rw-step-label">{t(STEP_NAMES[after].label)}</span> →
          </button>
        )}
        {children}
      </nav>
    </header>
  );
}

/** How tall a sticky head is, as `--rw-head-h` for what sticks right under it (the editor's ↶ ↷ bar). */
export function useHeadHeight() {
  // A callback ref: the head comes and goes with the steps, and the observer follows the element there is.
  const [head, ref] = useState<HTMLElement | null>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (!head) return setHeight(0);
    const observer = new ResizeObserver(() => setHeight(head.offsetHeight));
    observer.observe(head);
    return () => observer.disconnect();
  }, [head]);
  return { ref, style: { "--rw-head-h": `${height}px` } as CSSProperties };
}

/** A choice of the wizard: a drawing of what it makes, its name, what speaks for it and what against it. */
function OptionCard({
  selected,
  onClick,
  picture,
  title,
  pros = [],
  cons = [],
  note,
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
}) {
  return (
    <button type="button" className="rw-option" aria-pressed={selected} onClick={onClick}>
      <span className="rw-option-pic" aria-hidden>
        {picture}
      </span>
      <span className="rw-option-title choice-label">{title}</span>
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
  );
}

/** A question over a row of option cards. */
function OptionRow({ question, children }: { question: string; children: ReactNode }) {
  return (
    <fieldset className="rw-options-row">
      <legend>{question}</legend>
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

/** A small stack of shiny photo prints. */
function PhotoCardsPic() {
  return (
    <svg viewBox="0 0 120 80">
      <g transform="rotate(-8 60 40)">
        <rect x="30" y="14" width="44" height="56" rx="3" fill="#fff" stroke="#c9b9a0" strokeWidth="1" />
      </g>
      <g transform="rotate(6 60 40)">
        <rect x="44" y="10" width="44" height="56" rx="3" fill="#fff" stroke="#c9b9a0" strokeWidth="1" />
        <rect x="48" y="14" width="36" height="48" fill={CARD} />
        <circle cx="66" cy="38" r="8" fill={MAIN} />
        <path d="M50 16 l14 0 -14 14 z" fill="#ffffff90" />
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
const POSTER_PROS: Point[] = [
  {
    en: "✓ Big, seen from across the room",
    de: "✓ Groß, von weitem zu sehen",
    zh: "✓ 很大，远远就能看见",
    hi: "✓ बड़ा, दूर से दिखता है",
    es: "✓ Grande, se ve desde lejos",
    ar: "✓ كبير يُرى من بعيد",
    ru: "✓ Большой, видно издалека",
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
    en: "– Ordered from a photo service: a few days and a few euros",
    de: "– Beim Fotodienst bestellt: ein paar Tage und ein paar Euro",
    zh: "– 要在冲印服务下单：要等几天，花一点钱",
    hi: "– फ़ोटो सेवा से मँगाना: कुछ दिन और थोड़े पैसे",
    es: "– Se pide a un servicio de fotos: unos días y algo de dinero",
    ar: "– يُطلب من خدمة صور: بضعة أيام وبعض المال",
    ru: "– Заказывается в фотосервисе: несколько дней и немного денег",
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
    en: "✓ Ordered like holiday photos, from any drugstore",
    de: "✓ Bestellt wie Urlaubsfotos, in jeder Drogerie",
    zh: "✓ 像洗旅行照片一样，任何冲印店都行",
    hi: "✓ छुट्टियों की फ़ोटो की तरह, किसी भी दुकान से",
    es: "✓ Se piden como fotos de vacaciones, en cualquier tienda",
    ar: "✓ تُطلب كصور العطلة من أي متجر",
    ru: "✓ Заказываются как фото из отпуска, в любом фотосалоне",
  },
];
const PHOTO_CARDS_CONS: Point[] = [
  {
    en: "– A few days until they come",
    de: "– Ein paar Tage, bis sie da sind",
    zh: "– 要等几天才能拿到",
    hi: "– आने में कुछ दिन लगते हैं",
    es: "– Unos días hasta que llegan",
    ar: "– بضعة أيام حتى تصل",
    ru: "– Несколько дней до готовности",
  },
];

/** An A4 page's name and size, in every language (no Latin letters in Chinese, Hindi and Arabic). */
const A4_SIZE: EnglishFirst = {
  en: "A4 (21 × 29.7 cm)",
  de: "A4 (21 × 29,7 cm)",
  zh: "21 × 29.7 厘米",
  hi: "21 × 29.7 सेमी",
  es: "A4 (21 × 29,7 cm)",
  ar: "21 × 29.7 سم",
  ru: "А4 (21 × 29,7 см)",
};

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
 * Step 2: whether the chart's cards stay printed on it or can be swapped (user request, 3 December 2026: „man will eben
 * einfach die Karten flexibel austauschen können – nicht nur für ‚Karte wandert‘“). A plan of the day without a Zähler
 * then picks what shows the card that is up or done: the paper arrow, the card moving into the „Jetzt“ field (only with
 * cards to swap), or circles under every card for stickers or a pen, their number chosen by ▲ ▼ (user request, 4
 * December 2026).
 */
export function WayStep({ way, onWay, nowWay }: { way: PrintWay; onWay: (way: PrintWay) => void; nowWay?: NowWayPick }) {
  const t = useT();
  const all = (points: Point[]) => points.map((p) => t(p));
  return (
    <>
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
        />
      </OptionRow>
      {nowWay && (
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
          {NOW_WAYS.filter((w) => !w.field || way === "cards").map((w) => (
            <OptionCard
              key={w.emoji}
              selected={nowWay.mark === (w.field ? "field" : "arrow")}
              onClick={() => nowWay.onMark(w.field ? "field" : "arrow")}
              picture={w.field ? <FieldPic /> : <ArrowPic />}
              title={t(w.label)}
              note={t(w.note)}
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
            />
          ))}
        </OptionRow>
      )}
      {nowWay && (nowWay.mark === "sticker" || nowWay.mark === "pen") && <FieldCount fields={nowWay.fields} onFields={nowWay.onFields} />}
    </>
  );
}

/**
 * Step 3: what the chart goes on – A4 at home or a photo poster – and, with cards, what they go on. Each choice shows
 * the print true to size beside a door (`DoorScale`; user request, 3 December 2026: one everyday thing as the measure).
 */
export function MediumStep({
  medium,
  onMedium,
  cards,
  cardsTitle,
  cardsOn,
  onCardsOn,
  page,
  poster,
}: {
  medium: PrintMedium;
  onMedium: (medium: PrintMedium) => void;
  /** Whether the chart comes with cards (or stars) to cut out. */
  cards: boolean;
  /** The question over the cards' choice: a plan's cards, a board's stars and cards. */
  cardsTitle: string;
  cardsOn: CardsMedium;
  onCardsOn: (on: CardsMedium) => void;
  /** The A4 page as it lies or stands, in cm. */
  page: { width: number; height: number };
  /** The poster size chosen, in cm, with its name. */
  poster: { width: number; height: number; name: string };
}) {
  const t = useT();
  const besideDoor = useBesideDoor();
  const all = (points: Point[]) => points.map((p) => t(p));
  return (
    <>
      <OptionRow
        question={t({
          en: "What does the chart go on?",
          de: "Worauf kommt die Tafel?",
          zh: "表印在什么上？",
          hi: "चार्ट किस पर छपे?",
          es: "¿Dónde va la tabla?",
          ar: "على ماذا تُطبع اللوحة؟",
          ru: "На чём будет таблица?",
        })}
      >
        <OptionCard
          selected={medium === "a4"}
          onClick={() => onMedium("a4")}
          picture={<DoorScale width={page.width} height={page.height} label={besideDoor(t(A4_SIZE))} />}
          title={t({
            en: "Paper, printed at home",
            de: "Papier, zu Hause gedruckt",
            zh: "在家用纸打印",
            hi: "कागज़, घर पर छपा",
            es: "Papel, impreso en casa",
            ar: "ورق يُطبع في البيت",
            ru: "Бумага, печать дома",
          })}
          pros={all(A4_PROS)}
          cons={all(A4_CONS)}
        />
        <OptionCard
          selected={medium === "poster"}
          onClick={() => onMedium("poster")}
          picture={<DoorScale width={poster.width} height={poster.height} label={besideDoor(poster.name)} />}
          title={t({
            en: "Photo poster",
            de: "Fotoposter",
            zh: "照片海报",
            hi: "फ़ोटो पोस्टर",
            es: "Póster fotográfico",
            ar: "ملصق صور",
            ru: "Фотопостер",
          })}
          pros={all(POSTER_PROS)}
          cons={all(POSTER_CONS)}
        />
      </OptionRow>
      {cards && (
        <OptionRow question={cardsTitle}>
          <OptionCard
            selected={cardsOn === "a4"}
            onClick={() => onCardsOn("a4")}
            picture={<PaperCardsPic />}
            title={t({
              en: "Paper, to cut out",
              de: "Papier, zum Ausschneiden",
              zh: "纸，自己剪",
              hi: "कागज़, काटने के लिए",
              es: "Papel, para recortar",
              ar: "ورق للقص",
              ru: "Бумага, вырезать",
            })}
            pros={all(PAPER_CARDS_PROS)}
            cons={all(PAPER_CARDS_CONS)}
          />
          <OptionCard
            selected={cardsOn === "photo"}
            onClick={() => onCardsOn("photo")}
            picture={<PhotoCardsPic />}
            title={t({
              en: "Photo prints",
              de: "Fotoabzüge",
              zh: "冲印照片",
              hi: "फ़ोटो प्रिंट",
              es: "Copias fotográficas",
              ar: "صور مطبوعة",
              ru: "Фотоотпечатки",
            })}
            pros={all(PHOTO_CARDS_PROS)}
            cons={all(PHOTO_CARDS_CONS)}
          />
        </OptionRow>
      )}
    </>
  );
}

/** A step's choices on the left and, beside them, the pages as they will come out. */
export function StepWithPreview({ children, preview }: { children: ReactNode; preview: ReactNode }) {
  const t = useT();
  return (
    <section className="rw-step-split">
      <div className="rw-step-choices">{children}</div>
      <aside className="rw-step-preview">
        <h3>
          {t({
            en: "This is how it comes out",
            de: "So sieht es aus",
            zh: "成品效果",
            hi: "ऐसा दिखेगा",
            es: "Así queda",
            ar: "هكذا سيبدو",
            ru: "Так это будет выглядеть",
          })}
        </h3>
        {preview}
      </aside>
    </section>
  );
}
