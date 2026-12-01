import { type ReactNode, useEffect, useRef, useState } from "react";
import { type Localized, useT } from "@/lib/language";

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

/** A button on top that opens (or, on a computer, scrolls to) a panel for grown-ups. */
export function PanelButton({ open, onClick, emoji, label }: { open: boolean; onClick: () => void; emoji: string; label: string }) {
  return (
    <button type="button" className="panel-button" aria-expanded={open} onClick={onClick}>
      <span aria-hidden>{emoji}</span> {label}
    </button>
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
