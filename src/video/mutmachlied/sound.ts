import songFiles from "../../games/encourage/musik/*.mp3?glob";
import { SONG_VOLUME, songLanguageOf } from "@/games/encourage/song";
import { songGain } from "@/lib/loudness";
import { scheduleIntroSound } from "../intro/introSound";
import { schedulePinboardSound } from "../outro/outroSound";
import { type EncourageShort, FADE_IN, FADE_OUT } from "./short";
import { type EncourageVideo, SONG_START } from "./timeline";

// The video's sound on one time line: the intro's own, the Mutmach-Lied from the song's first picture – as loud as on the
// game's page (`SONG_VOLUME`, its measured loudness) –, and the pin board's. Nothing plays over the song: it sings every
// sentence the pictures show.

/** The song files by language, by their own address: never through the visit's one shared music buffer (src/video/CLAUDE.md). */
const SONG_URLS: Record<string, string> = Object.fromEntries(
  Object.entries(songFiles).flatMap(([file, url]) => {
    const language = songLanguageOf(file);
    return language ? [[language, url]] : [];
  }),
);

/** The address of `language`'s song file, or undefined where it isn't there yet. */
export const songUrl = (language: string): string | undefined => SONG_URLS[language];

/** A song measured without its loudness yet (a new file) plays at the songs' usual −16 LUFS. */
const USUAL_LUFS = -16;

/** The song's volume in `video`: the game's own for its language. */
export const songVolume = (video: Pick<EncourageVideo, "language">) => SONG_VOLUME[video.language] ?? songGain(USUAL_LUFS);

/** Fetches and decodes the video's song for its sound, at the rate the file is rendered at. */
export async function loadSong(video: Pick<EncourageVideo, "language">): Promise<AudioBuffer> {
  const url = songUrl(video.language);
  if (!url) throw new Error(`The Mutmach-Lied in „${video.language}“ is missing.`);
  const bytes = await (await fetch(url)).arrayBuffer();
  return new OfflineAudioContext(2, 1, 48000).decodeAudioData(bytes);
}

/** Lays the whole of `video`'s sound onto `ac` from `at` seconds of its clock, with its decoded `song`. */
export function scheduleEncourageSongSound(video: EncourageVideo, song: AudioBuffer) {
  return (ac: BaseAudioContext, out: AudioNode, at: number) => {
    scheduleIntroSound(ac, out, at);
    const source = ac.createBufferSource();
    source.buffer = song;
    const gain = ac.createGain();
    gain.gain.value = songVolume(video);
    source.connect(gain).connect(out);
    source.start(at + SONG_START);
    schedulePinboardSound(ac, out, at + video.outroStart);
  };
}

/**
 * Lays the Short's sound onto `ac` from `at` seconds of its clock: only the song's stretch of the chorus, at the same
 * loudness, coming in over a breath and fading out at the end while the first picture comes back – nothing else.
 */
export function scheduleEncourageShortSound(short: EncourageShort, song: AudioBuffer) {
  return (ac: BaseAudioContext, out: AudioNode, at: number) => {
    const source = ac.createBufferSource();
    source.buffer = song;
    const gain = ac.createGain();
    const volume = songVolume(short);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + FADE_IN);
    gain.gain.setValueAtTime(volume, at + short.seconds - FADE_OUT);
    gain.gain.linearRampToValueAtTime(0, at + short.seconds);
    source.connect(gain).connect(out);
    source.start(at, short.songFrom, short.seconds);
  };
}
