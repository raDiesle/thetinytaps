import songFiles from "./musik/*.mp3?glob";
import { useEffect, useRef, useState } from "react";
import { DUCK, songGain } from "@/lib/loudness";
import { type Loop, loadSound, playLoop, playWaitNote } from "@/lib/sfx";
import { talking } from "@/lib/voice";
import { BEAT_MS } from "./content";

// The waiting song while the animal sits on the potty: musik/musik-toepfchen-warten-<lang>.mp3,
// found by its file name, so a new language needs only its file (see the README there).
// Sitting lasts as long as it lasts, so the song repeats until the tap that ends it.

/** The language code in a waiting song's file name, or null for any other file. */
export const waitLanguageOf = (file: string) => /musik-toepfchen-warten-([a-z]{2})\.mp3$/.exec(file)?.[1] ?? null;

/** The language the waiting song is sung in: the app language, German when there is none in it, null when there is no song at all. */
export const waitLanguageFor = (appLanguage: string, available: readonly string[]) =>
  available.includes(appLanguage) ? appLanguage : available.includes("de") ? "de" : null;

/** The bundled waiting songs by language. */
const SONGS: Record<string, string> = Object.fromEntries(
  Object.entries(songFiles).flatMap(([file, url]) => {
    const lang = waitLanguageOf(file);
    return lang ? [[lang, url]] : [];
  }),
);

/** Loudness of the song: as loud as the voice (every language's song measured −15.8 to −16.3 LUFS, see src/lib/loudness.ts). */
export const WAIT_SONG_VOLUME = songGain(-16.1);
const VOLUME = WAIT_SONG_VOLUME;
/** Loudness while the voice speaks, so it can be understood. */
const DUCKED = VOLUME * DUCK;
const DUCK_CHECK_MS = 150;

/**
 * The part of each song that repeats, in seconds, measured on its beat grid (`bun run song`): from just before the
 * first sung word to the same place in the bar after the last turnaround, so the beat goes on across the jump: a whole
 * number of bars, unless Suno dropped a beat inside (then the parts' measured distances). Looping inside the file rather than the whole file keeps it seamless in every browser, however it
 * trims the silence an MP3 starts and ends with. A song without an entry repeats the whole file.
 */
const LOOPS: Record<string, { loopStart: number; loopEnd: number }> = {
  // 100 BPM, beats at 0.48 + 0.6 k s; „Ich“ comes on the eighth before the first bar; 55 bars (verses, choruses,
  // bridge, the 8-bar turnaround), then the file holds a little of what follows, never reached.
  de: { loopStart: 0.08, loopEnd: 0.08 + 55 * 2.4 },
  // 97.42 BPM (Suno sang it a little slower than asked), beats at 0.898 + 0.6159 k s; „Си-“ comes on the eighth
  // before the first bar; 47 bars (verses, choruses, bridge, the instrumental after the last chorus), ending just
  // before the bass drops into an extra quiet chorus that is never reached.
  ru: { loopStart: 0.5, loopEnd: 0.5 + 47 * (240 / 97.42) },
  // 100.91 BPM on average (Suno sped up a little, from 99.6 to 101.7), the first verse's first bar at 0.5 s and „Me“
  // just after it; 48 bars (verses, choruses, bridge), from a tenth before that bar to the same place after the last
  // chorus, where Suno goes on into a bell interlude and sings the last verse again – never reached.
  es: { loopStart: 0.4, loopEnd: 0.4 + 48 * (240 / 100.91) },
  // 98.71 BPM (the choruses come exactly 8, 8, 12 and 8 bars apart), „I'm“ on the beat before the first bar at 0.5 s;
  // 44 bars (verses, choruses, bridge), from a tenth before „I'm“ to the same place after the last chorus, where the
  // backing goes on as before verse 2 and Suno ends with a few bars of outro – never reached.
  en: { loopStart: 0.4, loopEnd: 0.4 + 44 * (240 / 98.71) },
  // 100 BPM exactly (the choruses come 8 bars apart to the hundredth), each verse's first word („我“) on the second
  // beat, at 0.55 s; 44 bars (verses, choruses, bridge), from just before it to the same place after the last chorus,
  // where a kazoo outro begins – never reached.
  zh: { loopStart: 0.4, loopEnd: 0.4 + 44 * 2.4 },
  // 100.0 BPM (the choruses come exactly 8, 8, 12 and 8 bars apart), a woodblock count-in before „पॉटी“ at 0.5 s;
  // 44 bars (verses, choruses, bridge), from a tenth before it to the same place after the last chorus, where the
  // backing goes on as before verse 2 and Suno ends with a few bars of bells – never reached.
  hi: { loopStart: 0.4, loopEnd: 0.4 + 44 * (240 / 100.007) },
  // 101.5 BPM (the choruses come 8, 12 and 12 bars apart), but Suno sang the last verse two beats short, so the loop is
  // no whole number of bars: its length is measured, the last chorus 102.64 s after the first (where it goes on into
  // verse 2) and verse 1 18.955 s before verse 2. From a tenth before „أجلسُ“ to the same place after the last chorus,
  // where Suno sings one more line of it – never reached.
  ar: { loopStart: 0.4, loopEnd: 0.4 + 102.64 + 18.955 },
};

const loading = new Map<string, Promise<AudioBuffer | null>>();

/** Fetches and decodes the waiting song sung for `appLanguage` (once); resolves with it, or null when there is none. */
export function loadWaitSong(appLanguage: string): Promise<AudioBuffer | null> {
  const lang = waitLanguageFor(appLanguage, Object.keys(SONGS));
  if (!lang) return Promise.resolve(null);
  if (!loading.has(lang)) loading.set(lang, loadSound(SONGS[lang]));
  return loading.get(lang) ?? Promise.resolve(null);
}

/** The repeating part of the waiting song sung for `appLanguage`, in seconds of its file; null for a song without `LOOPS`, or none. */
export function waitLoop(appLanguage: string): { loopStart: number; loopEnd: number } | null {
  const lang = waitLanguageFor(appLanguage, Object.keys(SONGS));
  return (lang && LOOPS[lang]) || null;
}

/** The waiting song's file sung for `appLanguage` (German where there is none in it), or null. */
export function waitSongUrl(appLanguage: string): string | null {
  const lang = waitLanguageFor(appLanguage, Object.keys(SONGS));
  return lang ? SONGS[lang] : null;
}

/** How long one pass of the waiting song's repeating part lasts in `appLanguage`, in seconds; null while unknown (a song without `LOOPS`, or none). */
export function waitLoopSeconds(appLanguage: string): number | null {
  const lang = waitLanguageFor(appLanguage, Object.keys(SONGS));
  const part = lang ? LOOPS[lang] : undefined;
  return part ? part.loopEnd - part.loopStart : null;
}

/**
 * When `passes` whole passes of the repeating `part` end, in ms after the song started at `offset` seconds into its file:
 * the rest of the pass it is in, then whole passes – so a video's waiting never ends inside a verse.
 */
export const passesEndMs = (offset: number, part: { loopStart: number; loopEnd: number }, passes: number) =>
  (part.loopEnd - offset + (passes - 1) * (part.loopEnd - part.loopStart)) * 1000;

/** For a video (`PottyVideoRun`): the waiting ends after this many whole passes of the song, never inside one. */
export interface WaitPasses {
  passes: number;
  /** Called at the end of the last pass, where the song would begin its first verse again. */
  onEnd: () => void;
}

// The voice speaks from recordings, which the browser's speechSynthesis never sees: `talking()` knows both.
const speaking = talking;

/** Where a loop playing since `startedAt` (performance.now()) from `offset` stands now, wrapped into its repeating part. */
export function loopPosition(offset: number, startedAt: number, now: number, part: { loopStart: number; loopEnd: number }) {
  const at = offset + (now - startedAt) / 1000;
  if (at < part.loopEnd) return at;
  return part.loopStart + ((at - part.loopStart) % (part.loopEnd - part.loopStart));
}

/**
 * Plays the waiting song in `appLanguage` (see waitLanguageFor) over and over while
 * `playing`, getting quiet while the voice speaks; the synthesized tune repeats
 * instead while there is no song or it still loads. It stops when `playing` ends, and while `paused` it stops and goes
 * on where it was (like the brushing song), starting from the top only for a new sitting.
 */
export function useWaitingMusic(playing: boolean, paused: boolean, appLanguage: string, passes?: WaitPasses) {
  const lang = waitLanguageFor(appLanguage, Object.keys(SONGS));
  const [buffer, setBuffer] = useState<{ lang: string; buffer: AudioBuffer | null } | null>(null);
  const song = buffer?.lang === lang ? buffer.buffer : null;
  /** Where the song stood when it was paused, in seconds into its file; null to start from its loop's start. */
  const position = useRef<number | null>(null);
  const passesRef = useRef(passes);
  passesRef.current = passes;
  // After the song's cleanup kept where it stood: once sitting ends, the next sitting starts from the top.
  useEffect(() => {
    if (!playing) position.current = null;
  }, [playing]);

  // Loaded when sitting begins, not before: most visits never get that far.
  useEffect(() => {
    if (!playing || !lang) return;
    let alive = true;
    void loadWaitSong(appLanguage).then((loaded) => {
      if (alive) setBuffer({ lang, buffer: loaded });
    });
    return () => {
      alive = false;
    };
  }, [playing, lang, appLanguage]);

  useEffect(() => {
    if (!playing || paused) return;
    if (!song) {
      let beat = 0;
      playWaitNote(beat++);
      const timer = setInterval(() => playWaitNote(beat++), BEAT_MS);
      return () => clearInterval(timer);
    }
    let ducked = speaking();
    const part = (lang && LOOPS[lang]) || { loopStart: 0, loopEnd: song.duration };
    const offset = position.current ?? part.loopStart;
    const startedAt = performance.now();
    const loop: Loop | null = playLoop(song, { offset, volume: ducked ? DUCKED : VOLUME, ...part });
    const timer = setInterval(() => {
      if (speaking() === ducked) return;
      ducked = !ducked;
      loop?.fade(ducked ? DUCKED : VOLUME, ducked ? 0.25 : 0.8);
    }, DUCK_CHECK_MS);
    // A video's waiting ends at the end of its last pass: from here to the end of this pass, then whole passes.
    const end = passesRef.current;
    const ending = end ? setTimeout(() => passesRef.current?.onEnd(), passesEndMs(offset, part, end.passes)) : undefined;
    return () => {
      clearInterval(timer);
      clearTimeout(ending);
      loop?.stop();
      position.current = loopPosition(offset, startedAt, performance.now(), part);
    };
  }, [playing, paused, song, lang]);
}
