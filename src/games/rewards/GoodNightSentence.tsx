import { useEffect, useMemo } from "react";
import { SENTENCES } from "@/games/encourage/content";
import { SING_LULLABY, STOP_LULLABY, useLullaby } from "@/games/encourage/lullaby";
import { SongButton } from "@/games/encourage/SongButton";
import { encourageVoice } from "@/games/encourage/voice";
import { spokenIn, useAppLanguage, useT } from "@/lib/language";
import pictureFiles from "../encourage/bilder/*.webp?glob";

// P-03: tonight's encouraging sentence on the ritual card „Gute-Nacht-Sätze“ – one of the poster's ten („Mutmach-Sätze“),
// a different one each evening in a fixed order, never counted and never starred. Its picture shows once it is made,
// and Tapsi's voice says it softly once recorded (`encourageVoice`, made only when the user asks); until then the
// grown-up reads it out, as every line on the card. Under it ♪ sings the encouraging lullaby „Wiegen, wiegen, sacht“
// (P-09, `useLullaby`) once a grown-up taps it, from the moment its file is there in the app language or English.

/** The poster's pictures that are made, by sentence id. */
const PICTURES = new Map(Object.entries(pictureFiles).map(([file, url]) => [file.slice(file.lastIndexOf("/") + 1, -5), url]));

/** Which of the ten is tonight's: the day's number since 1970 in local time, round the ten. */
export function tonightsSentence(today = new Date()) {
  const day = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86_400_000);
  return SENTENCES[day % SENTENCES.length];
}

/** Tonight's sentence with its picture, under the good-night ritual's words. */
export function GoodNightSentence() {
  const t = useT();
  const language = useAppLanguage();
  const sentence = useMemo(() => tonightsSentence(), []);
  const picture = PICTURES.get(sentence.id);
  const lullaby = useLullaby(language.id);

  // Said once as the card opens (it opens on a tap), quietly in the voice of the poster.
  useEffect(() => {
    const { text, english } = spokenIn(sentence.text, language);
    encourageVoice.say(text, language.id, { english });
  }, [sentence, language]);

  return (
    <section className="pl-goodnight" style={{ background: sentence.wash }}>
      <p className="pl-goodnight-label">
        {t({
          en: "Tonight's encouraging words",
          de: "Der Mutmach-Satz für heute Nacht",
          zh: "今晚鼓励孩子的话",
          hi: "आज रात की हिम्मत भरी बात",
          es: "Las palabras de ánimo de esta noche",
          ar: "كلمات التشجيع لهذه الليلة",
          ru: "Слова поддержки на эту ночь",
        })}
      </p>
      {picture && <img className="pl-goodnight-pic" src={picture} alt="" draggable={false} decoding="async" />}
      <p className="pl-goodnight-words">{t(sentence.text)}</p>
      {lullaby.available && <SongButton on={lullaby.on} onPress={lullaby.toggle} sing={SING_LULLABY} stop={STOP_LULLABY} />}
    </section>
  );
}
