import { type KeyboardEvent, type PointerEvent, useState } from "react";
import { useT } from "@/lib/language";
import { noPointerClick } from "@/lib/press";
import { useTimers } from "@/lib/timers";
import "./voiceSwitch.css";

/**
 * One tap on a grown-ups' note in the corner acts at once, as the finger lands (or Enter / Space, or a screen reader): the loudspeaker and
 * the book of the text to read out are tapped, never held (user feedback, November 2026: held, they were too slow).
 */
export const tapProps = (onTap: () => void) => ({
  onPointerDown: (e: PointerEvent) => {
    e.stopPropagation();
    onTap();
  },
  onKeyDown: (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    onTap();
  },
  // A screen reader's activation sends only a click (Enter and Space are taken above, so they never come twice).
  onClick: noPointerClick(onTap),
});

/** How long the slip saying what a tap did stays (its fading in and out included, `voice-told` in voiceSwitch.css). */
export const VOICE_TOLD_MS = 1800;

/**
 * The switch for the voice that reads a story, for grown-ups who would rather tell it to the child in their own words:
 * a paper note in the top right corner, hanging from the picture's top edge right beside the fullscreen note (or in the
 * very corner while that is away), clipped on like it – one look and one place in every game that has it (user
 * request, 10 December 2026: before, each game put a drawn loudspeaker at the bottom where it found room). It places
 * itself (`.voice-corner` in voiceSwitch.css): a game only mounts it, never moves or restyles it. On it one plain sign
 * that says „voice“ at a glance: a speaking head with sound waves from its mouth, struck through in red when off
 * (`SpeakingHead`; user request, 12 December 2026: „mehr verständlich, dass es um Stimme geht, einfach simpel“ – a
 * wooden loudspeaker read as music, and a painted Tapsi reading a book was planned but too busy at a fingertip's size).
 * Only in Gefühle's „Alltagssituationen“ and the stories read aloud (`ChapterBook`, every one of them; user decisions,
 * November and December 2026) – no other game gets one. One tap switches the voice off or on; the sounds stay. The
 * padding round it keeps a tap that just missed it from turning the page or going on. Each tap says for a moment
 * what it did, on a small slip under the note („Voice off“ / „Voice on“, `VOICE_TOLD_MS`; user request, 12 December
 * 2026), so a grown-up is sure without studying the sign.
 */
export function VoiceSwitch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const t = useT();
  const { later, clearAll } = useTimers();
  // What the last tap did, shown for a moment; `n` counts the taps, so a second tap starts the slip anew.
  const [told, setTold] = useState<{ on: boolean; n: number } | null>(null);
  const toggle = () => {
    onToggle();
    clearAll();
    setTold((last) => ({ on: !on, n: (last?.n ?? 0) + 1 }));
    later(() => setTold(null), VOICE_TOLD_MS);
  };
  const label = on
    ? t({
        de: "Stimme ausschalten",
        en: "Turn the voice off",
        zh: "关闭语音",
        hi: "आवाज़ बंद करें",
        es: "Apagar la voz",
        ar: "إيقاف صوت الراوي",
        ru: "Выключить голос",
      })
    : t({
        de: "Stimme einschalten",
        en: "Turn the voice on",
        zh: "打开语音",
        hi: "आवाज़ चालू करें",
        es: "Encender la voz",
        ar: "تشغيل صوت الراوي",
        ru: "Включить голос",
      });

  return (
    <div className="voice-corner" onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className="story-voice" aria-pressed={on} aria-label={label} title={label} data-tap-keep {...tapProps(toggle)}>
        <SpeakingHead on={on} />
      </button>
      <span className="voice-told" role="status">
        {told && (
          <span key={told.n} className="voice-told-slip">
            {told.on
              ? t({ en: "Voice on", de: "Stimme an", zh: "语音已打开", hi: "आवाज़ चालू", es: "Voz encendida", ar: "صوت الراوي يعمل", ru: "Голос включён" })
              : t({ en: "Voice off", de: "Stimme aus", zh: "语音已关闭", hi: "आवाज़ बंद", es: "Voz apagada", ar: "صوت الراوي متوقف", ru: "Голос выключен" })}
          </span>
        )}
      </span>
    </div>
  );
}

/**
 * The sign of a voice: a head in profile with its mouth open and two sound waves coming from it; off, the waves are gone
 * and a red stroke runs across it, as on every „mute“ sign. Drawn in the notes' ink, still: it doesn't move by itself.
 */
function SpeakingHead({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 76 64" aria-hidden>
      <path
        className="story-voice-head"
        d="M12 60 C12 50 7 44 7 33 C7 17 19 6 33 6 C44 6 51 13 52 22 L58 31 L52 33 L54 37 L51 39 L52 42 C52 47 48 49 43 48 L38 47 L38 60 Z"
      />
      {on ? (
        <g className="story-voice-waves">
          <path d="M61 31 Q66 38 61 45" />
          <path d="M66 25 Q74 38 66 51" />
        </g>
      ) : (
        <g className="story-voice-off">
          <path className="story-voice-off-gap" d="M8 6 L68 60" />
          <path d="M8 6 L68 60" />
        </g>
      )}
    </svg>
  );
}
