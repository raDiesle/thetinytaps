import { type KeyboardEvent, type PointerEvent, useEffect } from "react";
import { ControlIcon } from "@/components/ControlIcon";
import { useT } from "@/lib/language";
import { useStore } from "@/lib/store";
import { paused, rewinding } from "./level";

/**
 * The ⏪ button of a machine (R-01, „Rückwärts-Film“): held, the whole machine runs backwards – dominoes stand up again,
 * the cork flies back into its bottle – and the moment it is let go, it runs forwards again from there (user request,
 * 14 December 2026: „man muss auf einen Knopf gedrückt halten, dass der Rückwärtsgang weiter läuft“). A round paper
 * button left of the pause button, shown by `MachineStage` while its machine runs. Holding ← does the same on a keyboard,
 * and Space or Enter on the focused button.
 */
export function RewindButton() {
  const t = useT();
  const held = useStore(rewinding);

  // Let go anywhere – off the button, a finger slipping, the window losing focus – the machine goes forwards again; and
  // a machine shown anew (its end, the next level) never starts out rewinding.
  useEffect(() => {
    if (!held) return;
    const letGo = () => rewinding.set(false);
    window.addEventListener("pointerup", letGo);
    window.addEventListener("pointercancel", letGo);
    window.addEventListener("blur", letGo);
    const stopPaused = paused.subscribe(() => paused.get() && letGo());
    return () => {
      window.removeEventListener("pointerup", letGo);
      window.removeEventListener("pointercancel", letGo);
      window.removeEventListener("blur", letGo);
      stopPaused();
    };
  }, [held]);
  useEffect(() => () => rewinding.set(false), []);

  // ← held rewinds, as the idea had it (a key's repeats change nothing).
  useEffect(() => {
    const down = (e: globalThis.KeyboardEvent) => {
      if (e.key === "ArrowLeft" && !e.repeat && !paused.get()) rewinding.set(true);
    };
    const up = (e: globalThis.KeyboardEvent) => {
      if (e.key === "ArrowLeft") rewinding.set(false);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const press = (e: PointerEvent) => {
    // The level's tap and the game's ripples stay out of it; the button answers by the machine running backwards.
    e.stopPropagation();
    e.preventDefault();
    rewinding.set(true);
  };
  const isKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";

  return (
    <button
      type="button"
      className={`marble-rewind-button${held ? " held" : ""}`}
      data-tap=""
      aria-label={t({
        en: "Rewind (hold)",
        de: "Zurückspulen (halten)",
        zh: "倒放（按住）",
        hi: "पीछे चलाएँ (दबाकर रखें)",
        es: "Rebobinar (mantener pulsado)",
        ar: "ترجيع (اضغطوا مطوّلًا)",
        ru: "Перемотать назад (удерживайте)",
      })}
      aria-pressed={held}
      onPointerDown={press}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!isKey(e) || e.repeat) return;
        e.preventDefault();
        e.stopPropagation();
        rewinding.set(true);
      }}
      onKeyUp={(e) => {
        if (isKey(e)) rewinding.set(false);
      }}
    >
      <ControlIcon kind="rewind" className="marble-rewind-icon" />
    </button>
  );
}
