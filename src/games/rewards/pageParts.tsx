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
 * The page's two worlds (user request, 3 December 2026: „das Bearbeiten und Drucken separat vom Verwenden digital des
 * Plans“): the chart used on the device, or made – changed on the sheet and then printed step by step (`StepBar`).
 */
export type PageWorld = "use" | "make";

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

/** „Bearbeiten & Drucken“: the world where the chart is made. */
export const MAKE: Texts = {
  en: "Edit & print",
  de: "Bearbeiten & Drucken",
  zh: "编辑和打印",
  hi: "बदलें और प्रिंट करें",
  es: "Editar e imprimir",
  ar: "التعديل والطباعة",
  ru: "Изменить и напечатать",
};

/** Each world with its signs, its name and a few words on what it is for, so it is plain which one is on. */
export const PAGE_WORLDS: { id: PageWorld; emoji: string; label: Texts; hint: Texts }[] = [
  {
    id: "use",
    emoji: "👆",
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
    emoji: "✏️🖨️",
    label: MAKE,
    hint: {
      en: "Change it, then print it step by step",
      de: "Erst ändern, dann Schritt für Schritt drucken",
      zh: "先修改，再一步步打印",
      hi: "पहले बदलें, फिर कदम-दर-कदम प्रिंट करें",
      es: "Primero cambiar, luego imprimir paso a paso",
      ar: "عدّلوا أولًا ثم اطبعوا خطوة بخطوة",
      ru: "Сначала изменить, потом печатать шаг за шагом",
    },
  },
];

/**
 * The two worlds as two big halves of one switch, in a row of their own under the tabs, the one on filled and joined
 * to what follows (user request, 3 December 2026: the modes and the way to print were not seen enough).
 */
export function WorldSwitch({ world, onWorld }: { world: PageWorld; onWorld: (world: PageWorld) => void }) {
  const t = useT();
  return (
    <div className="rw-worlds" role="group" aria-label={t({ en: "Mode", de: "Modus", zh: "模式", hi: "मोड", es: "Modo", ar: "الوضع", ru: "Режим" })}>
      {PAGE_WORLDS.map((w) => (
        <button key={w.id} type="button" className="rw-world" aria-pressed={world === w.id} title={t(w.hint)} onClick={() => onWorld(w.id)}>
          <span className="rw-world-emoji" aria-hidden>
            {w.emoji}
          </span>
          <span className="rw-world-text">
            <span className="rw-world-label">{t(w.label)}</span>
            <span className="rw-world-hint">{t(w.hint)}</span>
          </span>
        </button>
      ))}
    </div>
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
