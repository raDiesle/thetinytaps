import { type ReactNode, useEffect, useRef, useState } from "react";
import { type Localized, type Texts, useT } from "@/lib/language";

// Parts the page and the wizard share, for the Belohnungstafel and the Tagesplan alike.

/** „🖨️ Drucken“: the button on top and the print panel's heading. */
export const PRINT: Localized = { de: "Drucken", en: "Print", zh: "打印", hi: "प्रिंट", es: "Imprimir", ar: "طباعة", ru: "Печать" };

/** The field for the child's name, which goes into the heading. */
export const CHILD_NAME: Localized = {
  de: "Name des Kindes (steht in der Überschrift, bleibt auf diesem Gerät)",
  en: "Child’s name (goes in the heading, stays on this device)",
  zh: "孩子的名字（显示在标题里，只保存在本设备上）",
  hi: "बच्चे का नाम (शीर्षक में आता है, इसी डिवाइस पर रहता है)",
  es: "Nombre (aparece en el título y se queda en este dispositivo)",
  ar: "اسم الطفل (يظهر في العنوان ويبقى على هذا الجهاز)",
  ru: "Имя ребёнка (будет в заголовке, хранится только на этом устройстве)",
};
/** An example name in the field, a common one in each language. */
export const NAME_EXAMPLE: Localized = {
  de: "z. B. Lena",
  en: "e.g. Emma",
  zh: "例如：小雨",
  hi: "जैसे, अनु",
  es: "p. ej., Lucía",
  ar: "مثلًا: ليلى",
  ru: "например, Лена",
};

/** Grown-ups on a computer, with room to scroll: the same limit as the fixed back link (`playing.css`). */
const COMPUTER = "(min-width: 900px) and (any-pointer: fine)";

/** Whether this is a computer with a mouse and a wide window; follows the window as it changes. */
export function useComputer() {
  const [computer, setComputer] = useState(() => matchMedia(COMPUTER).matches);
  useEffect(() => {
    const query = matchMedia(COMPUTER);
    const change = () => setComputer(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  return computer;
}

/** A button on top that opens a panel for grown-ups in place of the chart (the Rückblick, the Urkunde). */
export function PanelButton({ open, onClick, emoji, label }: { open: boolean; onClick: () => void; emoji: string; label: string }) {
  return (
    <button type="button" className="rw-panel-button" aria-pressed={open} onClick={onClick}>
      <span aria-hidden>{emoji}</span> {label}
    </button>
  );
}

/**
 * The page's worlds (user request, 3 December 2026: „das Bearbeiten und Drucken separat vom Verwenden digital des
 * Plans“): the list of every chart with „＋ Neu“ and the way to other days (user request, 7 December 2026), the chart
 * used on the device, or made – changed on the sheet, then printed or used on the screen, one question at a time
 * (`StepRow`). „Bearbeiten“ starts that wizard at its step „Bearbeiten“, the chart's content (same day); „Drucken“
 * starts the same wizard later, at its first question about paper (user request, 6 December 2026: „das Drucken startet
 * den Wizard einfach später im Prozess“).
 */
export type PageWorld = "list" | "use" | "make" | "print";

/** „Bearbeiten“: the first step of making, the chart itself turned into the editor (`ChartEditor`). */
export const DESIGN: Localized = { de: "Bearbeiten", en: "Edit", zh: "编辑", hi: "बदलें", es: "Editar", ar: "تعديل", ru: "Редактировать" };

/** „Am Bildschirm“: the chart in use on the device, where the child taps its stars and cards. */
export const ON_SCREEN: Texts = {
  en: "On screen",
  de: "Am Bildschirm",
  zh: "在屏幕上用",
  hi: "स्क्रीन पर",
  es: "En pantalla",
  ar: "على الشاشة",
  ru: "На экране",
};

/**
 * Each world with its drawn sign, its name and a few words on what it is for. The switch shows only the signs (user
 * request, 6 December 2026: „zeige nur Icons an“, so it fits the row of the tabs); name and words are its tooltip and
 * what is read out.
 */
export const PAGE_WORLDS: { id: PageWorld; label: Texts; hint: Texts }[] = [
  {
    id: "list",
    label: {
      en: "All charts",
      de: "Alle Pläne",
      zh: "所有奖励表和时间表",
      hi: "सभी योजनाएँ",
      es: "Todos los planes",
      ar: "كل الخطط",
      ru: "Все планы",
    },
    hint: {
      en: "Every chart made, ＋ New and other days",
      de: "Alle Tafeln und Pläne, ＋ Neu und andere Tage",
      zh: "所有奖励表和时间表、＋新建和其他日子",
      hi: "सभी चार्ट और योजनाएँ, ＋ नया और दूसरे दिन",
      es: "Todas las tablas y planes, ＋ Nuevo y otros días",
      ar: "كل اللوحات والخطط، ＋ جديد وأيام أخرى",
      ru: "Все таблицы и планы, ＋ Создать и другие дни",
    },
  },
  {
    id: "use",
    label: ON_SCREEN,
    hint: {
      en: "Your child taps on the device",
      de: "Das Kind tippt am Gerät",
      zh: "孩子在设备上点",
      hi: "बच्चा डिवाइस पर छूता है",
      es: "Se toca en el dispositivo",
      ar: "يلمس الطفل الشاشة",
      ru: "Ребёнок нажимает на экране",
    },
  },
  {
    id: "make",
    label: DESIGN,
    hint: {
      en: "Change content and looks – every change is saved at once",
      de: "Inhalt und Aussehen ändern – jede Änderung wird sofort gespeichert",
      zh: "修改内容和外观——每次修改都会立即保存",
      hi: "सामग्री और रूप बदलें – हर बदलाव तुरंत सहेजा जाता है",
      es: "Cambiar contenido y aspecto: cada cambio se guarda al momento",
      ar: "تعديل المحتوى والمظهر – يُحفظ كل تغيير فورًا",
      ru: "Изменить содержание и вид – каждое изменение сохраняется сразу",
    },
  },
  {
    id: "print",
    label: PRINT,
    hint: {
      en: "Straight to the questions about printing",
      de: "Direkt zu den Fragen fürs Drucken",
      zh: "直接进入打印选项",
      hi: "सीधे प्रिंट करने के सवालों पर",
      es: "Directo a las preguntas para imprimir",
      ar: "مباشرةً إلى أسئلة الطباعة",
      ru: "Сразу к вопросам о печати",
    },
  },
];

/** A pencil drawn in the ink line of the page's notes: where the charts are changed. */
export const PencilIcon = () => (
  <svg className="rw-world-icon" viewBox="0 0 24 24" aria-hidden>
    <path d="M4 20 L5.2 15.2 L16.4 4 A2.3 2.3 0 0 1 20 7.6 L8.8 18.8 Z" />
    <path d="M14.4 6 L18 9.6" />
    <path d="M5.2 15.2 L8.8 18.8" />
  </svg>
);

/** An arrow back, in the same ink line: the wizard's „Zurück“. */
export const BackArrowIcon = () => (
  <svg className="rw-back-arrow" viewBox="0 0 24 24" aria-hidden>
    <path d="M20 12 H5" />
    <path d="M11 5.5 L4.5 12 L11 18.5" />
  </svg>
);

/** A list of three lines with a dot before each, in the same line: every chart made. */
export const ListIcon = () => (
  <svg className="rw-world-icon" viewBox="0 0 24 24" aria-hidden>
    <path d="M9 6 H20 M9 12 H20 M9 18 H20" />
    <circle cx="4.5" cy="6" r="1.4" fill="currentColor" />
    <circle cx="4.5" cy="12" r="1.4" fill="currentColor" />
    <circle cx="4.5" cy="18" r="1.4" fill="currentColor" />
  </svg>
);

/** A screen on its stand, in the same line: the chart used on the device. */
const ScreenIcon = () => (
  <svg className="rw-world-icon" viewBox="0 0 24 24" aria-hidden>
    <rect x="3" y="4" width="18" height="12.5" rx="1.8" />
    <path d="M12 16.5 V20 M8 20.5 H16" />
  </svg>
);

/** A printer with a sheet coming out, in the same line. */
export const PrinterIcon = () => (
  <svg className="rw-world-icon" viewBox="0 0 24 24" aria-hidden>
    <path d="M7 9 V3.5 H17 V9" />
    <rect x="3" y="9" width="18" height="8" rx="1.8" />
    <path d="M7 14 H17 V21 H7 Z" />
    <path d="M9.5 17 H14.5" />
  </svg>
);

const WORLD_ICONS: Record<PageWorld, () => ReactNode> = {
  list: ListIcon,
  use: ScreenIcon,
  make: () => <PencilIcon />,
  print: PrinterIcon,
};

/**
 * The worlds as one capsule of four drawn signs, the one on filled yellow and pressed in, clipped at the page's top left
 * beside the ✕ corner (user request, 7 December 2026: in the place of „Tafeln & Optionen“ and „Abbrechen“), so they
 * take no row of their own. `listLit` counts how often the guide's button asked for „Alle Pläne“ (`PrintGuide`): from the
 * first time that sign glows, yellow in a red-golden ring on a layer of its own, swelling a few times at each tap and
 * then still.
 */
export function WorldSwitch({ world, onWorld, listLit = 0 }: { world: PageWorld; onWorld: (world: PageWorld) => void; listLit?: number }) {
  const t = useT();
  const glow = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!listLit || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const low = { opacity: 0.35, transform: "scale(0.94)" };
    const high = { opacity: 1, transform: "scale(1.16)" };
    glow.current?.animate?.([low, high, low, high, low, high, { opacity: 1, transform: "scale(1)" }], { duration: 3600, easing: "ease-in-out" });
  }, [listLit]);
  return (
    <>
      {listLit > 0 && <span ref={glow} className="rw-world-glow" aria-hidden />}
      <div className="rw-worlds" role="group" aria-label={t({ en: "Mode", de: "Modus", zh: "模式", hi: "मोड", es: "Modo", ar: "الوضع", ru: "Режим" })}>
        {PAGE_WORLDS.map((w) => {
          const Icon = WORLD_ICONS[w.id];
          return (
            <button
              key={w.id}
              type="button"
              className={`rw-world${listLit && w.id === "list" ? " rw-world-lit" : ""}`}
              aria-pressed={world === w.id}
              aria-label={t(w.label)}
              title={`${t(w.label)}: ${t(w.hint)}`}
              onClick={() => onWorld(w.id)}
            >
              <Icon />
            </button>
          );
        })}
      </div>
    </>
  );
}

/**
 * A choice in the wizard shown as what it makes: a picture of the result (or a big emoji) and its name – the picture
 * says the rest, so a grown-up sees what they decide on.
 */
export function Pick({
  selected,
  onClick,
  emoji,
  label,
  disabled,
}: {
  selected: boolean;
  onClick: () => void;
  /** A big emoji, or the catalogue's picture in its place (`ItemPic`). */
  emoji: ReactNode;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button type="button" className={`rw-pick${selected ? " selected" : ""}`} aria-pressed={selected} disabled={disabled} onClick={onClick}>
      <span className="rw-pick-emoji" aria-hidden>
        {emoji}
      </span>
      <span className="rw-pick-label">{label}</span>
    </button>
  );
}

/** A window over the chart for one thing on it, closed by ✕, Esc or a tap beside it. */
export function EditDialog({
  title,
  wide = false,
  onClose,
  children,
}: {
  title: ReactNode;
  /** A window of pictures to pick: the screen's whole width on a computer, so the pictures are big (user request, 27 November 2026). */
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  // A window whose first thing is a search over pictures (`PickGrid`): on a phone its heading steps aside for them.
  const [picks, setPicks] = useState(false);
  useEffect(() => {
    const dialog = ref.current;
    setPicks(!!dialog?.querySelector(":scope > .rw-pick-search"));
    if (dialog && !dialog.open) dialog.showModal();
    // With a mouse the search takes the keys at once; on a touch screen the keyboard would cover the pictures.
    if (dialog && matchMedia("(pointer: fine)").matches) dialog.querySelector<HTMLInputElement>(".rw-pick-search")?.focus();
  }, []);
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a tap beside the window closes it; Esc does the same
    <dialog
      ref={ref}
      className={`rw-edit-dialog${wide ? " rw-edit-dialog-wide" : ""}${picks ? " rw-pick-dialog" : ""}`}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && ref.current?.close()}
    >
      <div className="rw-edit-dialog-head">
        <h3>{title}</h3>
        <button
          type="button"
          className="rw-edit-close"
          aria-label={t({ de: "Schließen", ru: "Закрыть", en: "Close", zh: "关闭", hi: "बंद करें", es: "Cerrar", ar: "إغلاق" })}
          title={t({ de: "Schließen", ru: "Закрыть", en: "Close", zh: "关闭", hi: "बंद करें", es: "Cerrar", ar: "إغلاق" })}
          onClick={() => ref.current?.close()}
        >
          ✕
        </button>
      </div>
      {children}
    </dialog>
  );
}
