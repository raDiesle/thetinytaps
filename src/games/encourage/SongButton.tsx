import { type EnglishFirst, useT } from "@/lib/language";
import { noPointerClick } from "@/lib/press";
import { screenTap } from "@/lib/tapGuard";
import "./songButton.css";

/** The ink of the poster's drawings, which ♪'s notes are drawn in. */
const NOTE_INK = "#2a1e5c";

/**
 * ♪: a small round slip of paper with two notes drawn in ink. A tap sings a song about feelings, a tap while it sings
 * (marked by the highlighter's yellow) stops it. Only for grown-ups to start, so it is small and quiet beside its line.
 * Shared by the Mutmach-Lied (P-07) and the lullaby on the good-night card (P-09); its CSS travels with it.
 */
export function SongButton({ on, onPress, sing, stop }: { on: boolean; onPress: () => void; sing: EnglishFirst; stop: EnglishFirst }) {
  const t = useT();
  const press = () => {
    if (screenTap()) onPress();
  };
  return (
    <button
      type="button"
      className={`mut-song${on ? " mut-song-on" : ""}`}
      data-tap
      aria-label={t(on ? stop : sing)}
      aria-pressed={on}
      onPointerDown={press}
      onClick={noPointerClick(press)}
    >
      <svg viewBox="0 0 40 40" aria-hidden>
        <g fill={NOTE_INK} stroke={NOTE_INK} strokeLinejoin="round">
          <path d="M15 28 V10 L31 6 V24" fill="none" strokeWidth={3} />
          <path d="M15 10 L31 6 V11 L15 15 Z" strokeWidth={1.5} />
          <ellipse cx={11.5} cy={28.5} rx={4.6} ry={3.6} transform="rotate(-20 11.5 28.5)" />
          <ellipse cx={27.5} cy={24.5} rx={4.6} ry={3.6} transform="rotate(-20 27.5 24.5)" />
        </g>
      </svg>
    </button>
  );
}
