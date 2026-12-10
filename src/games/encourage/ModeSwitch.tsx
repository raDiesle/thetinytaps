import { useT } from "@/lib/language";
import { noPointerClick } from "@/lib/press";
import { screenTap } from "@/lib/tapGuard";
import { MODE_READ, SING_SONG, SONG_OR_READ } from "./content";
import { INK } from "./poster";

/** Two notes drawn in ink: the song. */
export function SongIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden>
      <g fill={INK} stroke={INK} strokeLinejoin="round">
        <path d="M15 28 V10 L31 6 V24" fill="none" strokeWidth={3} />
        <path d="M15 10 L31 6 V11 L15 15 Z" strokeWidth={1.5} />
        <ellipse cx={11.5} cy={28.5} rx={4.6} ry={3.6} transform="rotate(-20 11.5 28.5)" />
        <ellipse cx={27.5} cy={24.5} rx={4.6} ry={3.6} transform="rotate(-20 27.5 24.5)" />
      </g>
    </svg>
  );
}

/** An open book with its lines, the sound of its words rising from it: reading aloud. */
export function ReadIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden>
      <g fill="none" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
        <path d="M4 17 Q12 13.5 20 17 Q28 13.5 36 17 V34 Q28 30.5 20 34 Q12 30.5 4 34 Z" fill="#fffdf6" strokeWidth={2.6} />
        <path d="M20 17 V34" strokeWidth={2.2} />
        <path d="M8 21.5 Q12 20 16 21.5 M8 25.5 Q12 24 16 25.5 M24 21.5 Q28 20 32 21.5 M24 25.5 Q28 24 32 25.5" strokeWidth={1.6} />
        <path d="M15.5 10 Q20 6 24.5 10" strokeWidth={2.4} />
        <path d="M12 6.5 Q20 0.5 28 6.5" strokeWidth={2.4} />
      </g>
    </svg>
  );
}

/**
 * The switch in the bottom right corner (user request, 10 December 2026: ♪ beside the sentence under the picture looked
 * odd): a small paper note with two halves, the song's notes and the open book read aloud, the one that is on marked
 * by the highlighter's yellow – either or, never both. A tap on the song sings it from its start, a tap on the book
 * stops it and reads the picture shown. It acts as the finger lands, for grown-ups and children alike.
 */
export function ModeSwitch({ singing, onSong, onRead }: { singing: boolean; onSong: () => void; onRead: () => void }) {
  const t = useT();
  const side = (on: boolean, act: () => void) => {
    const press = () => {
      if (!on && screenTap()) act();
    };
    return { onPointerDown: press, onClick: noPointerClick(press), "aria-checked": on, role: "radio" as const };
  };
  return (
    <div className="mut-switch" role="radiogroup" aria-label={t(SONG_OR_READ)} data-tap-keep>
      <button
        type="button"
        className={`mut-switch-side${singing ? " on" : ""}`}
        data-tap
        aria-label={t(SING_SONG)}
        title={t(SING_SONG)}
        {...side(singing, onSong)}
      >
        <SongIcon />
      </button>
      <button
        type="button"
        className={`mut-switch-side${singing ? "" : " on"}`}
        data-tap
        aria-label={t(MODE_READ)}
        title={t(MODE_READ)}
        {...side(!singing, onRead)}
      >
        <ReadIcon />
      </button>
    </div>
  );
}
