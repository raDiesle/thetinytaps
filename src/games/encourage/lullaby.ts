import songFiles from "./musik/*.mp3?glob";
import { useEffect, useRef, useState } from "react";
import { useNoBackgroundMusic } from "@/lib/backgroundMusic";
import type { EnglishFirst } from "@/lib/language";
import { songGain } from "@/lib/loudness";
import { audioContext, type Loop, loadSound, playLoop } from "@/lib/sfx";
import { atMost, waitingFor } from "@/lib/soundWait";
import { useTimers } from "@/lib/timers";
import { songLanguageFor } from "./song";

// The encouraging lullaby „Wiegen, wiegen, sacht“ (P-09): musik/musik-schlaflied-<lang>.mp3, sung once from start to
// end when a grown-up taps ♪ under tonight's sentence on the Tagesplan's good-night card (P-03). Its words and the takes
// chosen on Suno stand in src/content/feelingSongs/lullaby.ts. Until a language's file is downloaded, ♪ is not there.

/** The language code in a lullaby's file name, or null for any other file (the Mutmach-Lied lies beside it). */
export const lullabyLanguageOf = (file: string) => /musik-schlaflied-([a-z]{2})\.mp3$/.exec(file)?.[1] ?? null;

/** The bundled lullabies by language. */
const LULLABIES: Record<string, string> = Object.fromEntries(
  Object.entries(songFiles).flatMap(([file, url]) => {
    const language = lullabyLanguageOf(file);
    return language ? [[language, url]] : [];
  }),
);

/** The languages the lullaby is there in. */
export const LULLABY_LANGUAGES = Object.keys(LULLABIES);

/**
 * Each file's volume, from its loudness in LUFS measured when it was converted (musik/README.md): as loud as the voice,
 * like every song that is the page's own. A file not listed yet plays at -16 LUFS, the level it is converted to.
 */
export const LULLABY_VOLUME: Record<string, number> = {};

/** ♪'s name on the good-night card. */
export const SING_LULLABY: EnglishFirst = {
  en: "Sing the lullaby",
  de: "Das Schlaflied singen",
  zh: "唱摇篮曲",
  hi: "लोरी चलाएँ",
  es: "Cantar la canción de cuna",
  ar: "شغّلوا التهويدة",
  ru: "Включить колыбельную",
};

/** ♪'s name while the lullaby plays. */
export const STOP_LULLABY: EnglishFirst = {
  en: "Stop the lullaby",
  de: "Das Schlaflied anhalten",
  zh: "停止摇篮曲",
  hi: "लोरी रोकें",
  es: "Parar la canción de cuna",
  ar: "أوقفوا التهويدة",
  ru: "Остановить колыбельную",
};

/** Each language's decoded lullaby, fetched once it is first asked for (a failed fetch is tried again next time). */
const buffers = new Map<string, Promise<AudioBuffer | null>>();
function bufferFor(language: string) {
  let buffer = buffers.get(language);
  if (!buffer) {
    buffer = loadSound(LULLABIES[language]);
    buffers.set(language, buffer);
    buffer.then((done) => {
      if (!done) buffers.delete(language);
    });
  }
  return buffer;
}

/**
 * The lullaby for the good-night card: `toggle()` loads it on the tap (the paw track shows while it comes) and sings it
 * once, or stops it; closing the card ends it. Sung in the app language, else English – never German, which a child
 * hearing another language can't follow –, and `available` is false where neither file is there yet. While it loads or
 * sings, the background song is off.
 */
export function useLullaby(appLanguage: string, available: readonly string[] = LULLABY_LANGUAGES) {
  const [on, setOn] = useState(false);
  const { later, clearAll } = useTimers();
  // Each start gets its number; a load or timer from an earlier one sees it is stale and does nothing.
  const run = useRef(0);
  const loop = useRef<Loop | null>(null);
  const language = songLanguageFor(appLanguage, available);

  const stop = () => {
    run.current++;
    clearAll();
    loop.current?.stop();
    loop.current = null;
    setOn(false);
  };

  // Closing the card ends the song.
  useEffect(
    () => () => {
      run.current++;
      loop.current?.stop();
    },
    [],
  );

  useNoBackgroundMusic(on);

  const start = () => {
    if (!language) return;
    const token = ++run.current;
    setOn(true);
    waitingFor(atMost(bufferFor(language))).then((buffer) => {
      if (token !== run.current) return;
      const ac = audioContext();
      const played = buffer && ac ? playLoop(buffer, { offset: 0, volume: LULLABY_VOLUME[language] ?? songGain(-16), once: true, fadeIn: 0.05 }) : null;
      if (!buffer || !played) return setOn(false);
      loop.current = played;
      // ♪ turns back once the song has ended by itself.
      later(
        () => {
          if (token !== run.current) return;
          loop.current = null;
          setOn(false);
        },
        buffer.duration * 1000 + 100,
      );
    });
  };

  return { on, available: language !== null, toggle: () => (on ? stop() : start()) };
}
