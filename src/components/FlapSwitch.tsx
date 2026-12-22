import { useState } from "react";
import { tapProps, VOICE_TOLD_MS } from "@/components/VoiceSwitch";
import { useT } from "@/lib/language";
import { useTimers } from "@/lib/timers";

/**
 * The switch of a flap book's flaps (user request, 22 December 2026): „eine Option oben, die man aus und an machen kann
 * – wenn aus, muss man die Klappfunktionen nicht selbst aktivieren, sondern sie aktivieren sich automatisch; default
 * manuell“. On (the default) the child moves every flap by tapping; off, each page's flaps move by themselves once its
 * sentence was read (`useAutoFlaps`), for a tired child who only wants to look, or a grown-up holding the screen. A tap
 * still moves a flap then. It is the same paper note as the voice's (`VoiceSwitch`), hanging just left of it, its sign a
 * paper flap with a finger at it over the same slider, and each tap tells for a moment what it did. Only in flap books
 * (`ChapterBook`'s `flaps`); its place and look come from voiceSwitch.css, never from a game.
 */
export function FlapSwitch({ byHand, onToggle }: { byHand: boolean; onToggle: () => void }) {
  const t = useT();
  const { later, clearAll } = useTimers();
  const [told, setTold] = useState<{ byHand: boolean; n: number } | null>(null);
  const toggle = () => {
    onToggle();
    clearAll();
    setTold((last) => ({ byHand: !byHand, n: (last?.n ?? 0) + 1 }));
    later(() => setTold(null), VOICE_TOLD_MS);
  };
  const label = byHand
    ? t({
        en: "Let the flaps open by themselves",
        de: "Klappen von allein öffnen lassen",
        zh: "让翻页自己打开",
        hi: "फ़्लैप अपने-आप खुलने दें",
        es: "Que las solapas se abran solas",
        ar: "دعوا الطيّات تنفتح وحدها",
        ru: "Пусть окошки открываются сами",
      })
    : t({
        en: "Open the flaps by tapping",
        de: "Klappen selbst antippen",
        zh: "自己点开翻页",
        hi: "फ़्लैप ख़ुद छूकर खोलें",
        es: "Abrir las solapas tocándolas",
        ar: "افتحوا الطيّات باللمس",
        ru: "Открывать окошки нажатием",
      });
  return (
    <span className="flap-note">
      <button type="button" className="story-voice story-flaps" aria-pressed={byHand} aria-label={label} title={label} data-tap-keep {...tapProps(toggle)}>
        <FlapSlider byHand={byHand} />
      </button>
      <span className="voice-told" role="status">
        {told && (
          <span key={told.n} className="voice-told-slip">
            {told.byHand
              ? t({
                  en: "Flaps: tap them",
                  de: "Klappen: selbst tippen",
                  zh: "翻页：自己点",
                  hi: "फ़्लैप: ख़ुद छुएँ",
                  es: "Solapas: tocarlas",
                  ar: "الطيّات: باللمس",
                  ru: "Окошки: нажимать самим",
                })
              : t({
                  en: "Flaps open by themselves",
                  de: "Klappen gehen von allein",
                  zh: "翻页自己打开",
                  hi: "फ़्लैप अपने-आप खुलते हैं",
                  es: "Las solapas se abren solas",
                  ar: "الطيّات تنفتح وحدها",
                  ru: "Окошки открываются сами",
                })}
          </span>
        )}
      </span>
    </span>
  );
}

/**
 * The sign of the flaps: a paper flap standing open from its hole, and while the child taps (on) a finger pointing at
 * it, while they move by themselves (off) a curved arrow round it – over the voice note's slider, green and right while
 * on, grey and left while off. Drawn like the voice's mouth, flat and muted; its top right stays free for the clip.
 */
function FlapSlider({ byHand }: { byHand: boolean }) {
  return (
    <svg viewBox="0 0 60 44" aria-hidden>
      <g className={byHand ? undefined : "story-voice-shut"}>
        <rect className="story-flaps-page" x="12" y="4" width="20" height="19" rx="1.5" />
        <rect className="story-flaps-hole" x="16" y="8" width="11" height="11" />
        <path className="story-voice-mouth" d="M16 8 L9 5 L9 22 L16 19 Z" />
        {byHand ? (
          <>
            <path className="story-flaps-finger" d="M45 13.5 L31 13.5" />
            <path className="story-voice-waves" d="M28 8.5 L30.5 6.5 M28 18.5 L30.5 20.5" />
          </>
        ) : (
          <path className="story-voice-waves" d="M36 19 Q44 12 37 5 M37 5 L37.5 9.5 M37 5 L41 6.5" />
        )}
      </g>
      <rect className="story-voice-track" x="9" y="28" width="42" height="14" rx="7" />
      <circle className="story-voice-knob" cx={byHand ? 42 : 18} cy="35" r="5" />
    </svg>
  );
}
