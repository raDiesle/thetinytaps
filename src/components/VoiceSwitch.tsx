import { type KeyboardEvent, type PointerEvent, type ReactNode, useState } from "react";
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
 * itself (`.voice-corner` in voiceSwitch.css): a game only mounts it, never moves or restyles it. On it a mouth seen
 * from the side, an open wedge in a soft fox's orange with sound waves, over a small slider that is plainly on or off
 * (`MouthSlider`; user choice of several drafts, 12 December 2026: „mehr verständlich, dass es um Stimme geht, einfach
 * simpel“ and „eine Art Button, der aussieht wie etwas, das man an- oder ausschaltet“ – a wooden loudspeaker read as
 * music, a painted Tapsi was too busy at a fingertip's size, and heads and lips drawn in profile looked unnatural).
 * Only in Gefühle's „Alltagssituationen“ and the stories read aloud (`ChapterBook`, every one of them; user decisions,
 * November and December 2026) – no other game gets one. One tap switches the voice off or on; the sounds stay. The
 * padding round it keeps a tap that just missed it from turning the page or going on. Each tap says for a moment
 * what it did, on a small slip under the note („Voice off“ / „Voice on“, `VOICE_TOLD_MS`; user request, 12 December
 * 2026), so a grown-up is sure without studying the sign.
 */
export function VoiceSwitch({
  on,
  onToggle,
  beside,
}: {
  on: boolean;
  onToggle: () => void;
  /** Another note of the story's own, hanging just left of it (a flap book's `FlapSwitch`). */
  beside?: ReactNode;
}) {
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
      {beside}
      <button type="button" className="story-voice" aria-pressed={on} aria-label={label} title={label} data-tap-keep {...tapProps(toggle)}>
        <MouthSlider on={on} />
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
 * The sign of a voice: a mouth from the side as an open wedge in a soft fox's orange, two sound waves coming out of it,
 * and under it a slider – soft green with its knob on the right while the voice is on, grey with its knob on the left
 * while off, when the mouth is shut and paler. Drawn flat and in muted colours, a quiet sign for grown-ups (user
 * feedback, 14 December 2026: the tall note in bright orange and green caught the eye too much); its top right stays
 * free for the clip. Still: it doesn't move by itself.
 */
function MouthSlider({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 60 44" aria-hidden>
      {on ? (
        <>
          <path className="story-voice-mouth" d="M17 13 L25.8 8.3 A10 10 0 1 0 25.8 17.7 Z" />
          <path className="story-voice-waves" d="M30 9 Q33 13 30 17 M35 5 Q40 13 35 21" />
        </>
      ) : (
        <g className="story-voice-shut">
          <circle className="story-voice-mouth" cx="17" cy="13" r="10" />
          <path className="story-voice-lips" d="M17 13 L27 13" />
        </g>
      )}
      <rect className="story-voice-track" x="9" y="28" width="42" height="14" rx="7" />
      <circle className="story-voice-knob" cx={on ? 42 : 18} cy="35" r="5" />
    </svg>
  );
}
