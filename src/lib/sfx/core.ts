import soundFiles from "../sounds/*.mp3?glob";
import { EFFECTS_GAIN } from "../loudness";
import { silent } from "../silent";

// The audio context, recorded sounds and the note helpers every synthesized sound is made of.

// C-major pentatonic: any sequence of these notes sounds pleasant.
export const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

let ctx: AudioContext | null = null;
let masterVolume = 1;
let limiter: DynamicsCompressorNode | null = null;
/** While `soundsAt` runs: the context its sounds go to, whose clock stands at that moment, and where they go. */
let captured: { ac: AudioContext; out: AudioNode } | null = null;

function audio(): AudioContext | null {
  if (captured) return captured.ac;
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  // Silent: the context runs (timing, microphone) but has no speaker to play to.
  // (`sinkId` is not in TypeScript's types yet.)
  ctx ??= silent ? new AudioContext({ sinkId: { type: "none" } } as AudioContextOptions) : new AudioContext();
  return ctx;
}

/** The shared audio context, e.g. to listen to the microphone; unlockAudio() resumes it. */
export function audioContext(): AudioContext | null {
  return audio();
}

/**
 * Where every sound, song and voice line goes instead of straight to the speaker: a limiter, so music as loud as the
 * voice (src/lib/loudness.ts) with a sound on top never goes past full scale and crackles on a phone's speaker.
 */
export function speaker(ac: AudioContext): AudioNode {
  if (captured && ac === captured.ac) return captured.out;
  if (!limiter || limiter.context !== ac) {
    limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -3;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.2;
    limiter.connect(ac.destination);
  }
  return limiter;
}

/** The share of their loudness every effect plays at while a game asks for quieter sounds (`setGameSoundShare`). */
let gameShare = 1;

/** The volume of an effect at `volume`: a little under voice and music, faded with play time and by the game's share. */
const effect = (volume: number) => volume * masterVolume * gameShare * EFFECTS_GAIN;

/**
 * Plays every effect at `share` of its loudness until set back to 1, while voice and songs keep theirs: a game whose
 * many small sounds drown its voice sets it while it is played (`useSoundShare`, the Counting Tower; user request,
 * 9 December 2026).
 */
export function setGameSoundShare(share: number) {
  gameShare = share;
}

/** Scales all effects and songs, e.g. while play time fades out. */
export function setSfxVolume(volume: number) {
  masterVolume = volume;
}

/**
 * Plays what `play` starts right away at `share` of its usual loudness – a sound heard softly, like a picture's thing
 * saying hello before the first tap (Lebendige Bilder, B-15). Only what starts during the call is softer.
 */
export function softly(share: number, play: () => void) {
  const before = masterVolume;
  masterVolume = before * share;
  try {
    play();
  } finally {
    masterVolume = before;
  }
}

/**
 * Lays what `play` starts onto `ac` at second `at` of its clock into `out`, instead of playing it now: a video drawn frame
 * by frame (`bun run video zaehne`) puts a game's own sounds on its time line this way, rendered into its file by an
 * OfflineAudioContext. Its random pitches come from `random`, so every rendering sounds alike. Recordings must be loaded
 * before (`recordingReady`), or the synthesized stand-in is laid down.
 */
export function soundsAt(ac: BaseAudioContext, out: AudioNode, at: number, play: () => void, random: () => number) {
  const timed = new Proxy(ac, {
    get: (target, key) => {
      if (key === "currentTime") return at;
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  }) as AudioContext;
  const before = Math.random;
  captured = { ac: timed, out };
  Math.random = random;
  try {
    play();
  } finally {
    captured = null;
    Math.random = before;
  }
}

/** Must be called from a user gesture so the browser allows audio. */
export function unlockAudio() {
  void audio()?.resume();
}

// Real recordings for sounds that should sound like the real thing (animals,
// bells, water …), one file per sound name; sources in sounds/README.md.
const RECORDING_URLS = new Map(Object.entries(soundFiles).map(([file, url]) => [file.replace(/\.mp3$/, ""), url]));
const recordings = new Map<string, Promise<AudioBuffer | null>>();
const loaded = new Map<string, AudioBuffer>();
/** When a recording last failed to load (`performance.now()`), so it is not asked for again right away. */
const failedAt = new Map<string, number>();

/**
 * How long a recording that failed to load is left alone: every tap on its sound asks for it again (playRecorded), and
 * a child hammering a key offline must not send a request with each press.
 */
export const RECORDING_RETRY_MS = 5000;

/**
 * Starts loading these recordings, so they are ready by the first tap; names without a file are skipped. One that
 * failed is forgotten and loaded again by a later call (after RECORDING_RETRY_MS): kept as failed, one flaky request
 * left only the synthesized sound for the whole visit.
 */
export function loadRecordings(names: Iterable<string>) {
  const ac = audio();
  if (!ac) return;
  for (const name of names) {
    const url = RECORDING_URLS.get(name);
    if (!url || recordings.has(name)) continue;
    const failed = failedAt.get(name);
    if (failed !== undefined && performance.now() - failed < RECORDING_RETRY_MS) continue;
    const buffer = loadSound(url).then((decoded) => {
      if (decoded) {
        loaded.set(name, decoded);
        failedAt.delete(name);
      } else {
        recordings.delete(name);
        failedAt.set(name, performance.now());
      }
      return decoded;
    });
    recordings.set(name, buffer);
  }
}

/** Loads the recording `name` if it isn't yet; resolves once it is there (or failed, or has no file). */
export function recordingReady(name: string): Promise<unknown> {
  loadRecordings([name]);
  return recordings.get(name) ?? Promise.resolve();
}

/** How many seconds the recording `name` lasts, once it is loaded. */
export const recordingSeconds = (name: string): number | undefined => loaded.get(name)?.duration;

/** Fetches and decodes the sound file at `url`; null without audio or if it fails. */
export async function loadSound(url: string): Promise<AudioBuffer | null> {
  if (!audio()) return null;
  try {
    const response = await fetch(url);
    // An error page (a 404 after a deploy, the service worker's answer offline) is no sound to decode.
    if (!response.ok) return null;
    return await decodeSound(await response.arrayBuffer());
  } catch {
    return null;
  }
}

/** Decodes a sound file fetched before (the bytes are used up); null without audio or if it fails. */
export async function decodeSound(data: ArrayBuffer): Promise<AudioBuffer | null> {
  const ac = audio();
  if (!ac) return null;
  try {
    return await ac.decodeAudioData(data);
  } catch {
    return null;
  }
}

/** A sound playing on repeat, see playLoop. */
export interface Loop {
  /** Glides the loudness to `volume` (times the effects volume) over `seconds`. */
  fade(volume: number, seconds: number): void;
  /** Fades out quickly, so it ends without a click. */
  stop(): void;
}

/** How playLoop plays a piece of music. */
export interface LoopOptions {
  /** Where to start, in seconds into the file. */
  offset: number;
  /** Loudness to fade in to, times the effects volume. */
  volume: number;
  /** The part that repeats, in seconds; the whole file if left out. */
  loopStart?: number;
  loopEnd?: number;
  /** Play on to the end of the file once instead of repeating, e.g. a finale. */
  once?: boolean;
  /** Seconds to fade in; short to go on seamlessly from music that just stopped. */
  fadeIn?: number;
}

/** Plays `buffer` on repeat (or once), fading in: background music. */
export function playLoop(
  buffer: AudioBuffer,
  { offset, volume, loopStart = 0, loopEnd = buffer.duration, once = false, fadeIn = 0.4 }: LoopOptions,
): Loop | null {
  const ac = audio();
  if (!ac) return null;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.loop = !once;
  source.loopStart = loopStart;
  source.loopEnd = loopEnd;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0, ac.currentTime);
  source.connect(gain).connect(speaker(ac));
  source.start(0, Math.min(offset, buffer.duration));
  const fade = (to: number, seconds: number) => {
    const t = ac.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(to * masterVolume, t + seconds);
  };
  fade(volume, fadeIn);
  return {
    fade,
    stop() {
      fade(0, 0.15);
      source.stop(ac.currentTime + 0.2);
    },
  };
}

/**
 * Plays the recording `name`, slightly higher or lower each time; `synth` while it is still loading or if there is none.
 * `volume` (1 by default) plays it quieter or louder, where a sound grows from round to round (Zähne putzen's roars),
 * and `delay` seconds from now starts it exactly on a beat, where a cue comes a moment before it (the synth then plays
 * at once).
 */
export function playRecorded(name: string, synth: () => void, volume = 1, delay = 0) {
  const ac = audio();
  const buffer = loaded.get(name);
  if (!ac || !buffer) {
    loadRecordings([name]);
    synth();
    return;
  }
  playBuffer(buffer, volume, delay);
}

/** Plays a recording loaded elsewhere (`loadSound`) as a sound effect, slightly higher or lower each time, `delay` seconds from now. */
export function playBuffer(buffer: AudioBuffer, volume = 1, delay = 0) {
  const ac = audio();
  if (!ac) return;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = 0.96 + Math.random() * 0.08;
  const gain = ac.createGain();
  gain.gain.value = effect(volume);
  source.connect(gain).connect(speaker(ac));
  source.start(ac.currentTime + Math.max(0, delay));
}

/** `synth` as a recording where there is one, e.g. `recorded("honk", playHonk)`. */
export const recorded = (name: string, synth: () => void) => () => playRecorded(name, synth);

interface Note {
  /** Start pitch in Hz; glides to `to` if given. */
  from: number;
  to?: number;
  duration: number;
  type: OscillatorType;
  volume: number;
  /** Seconds from now. */
  delay?: number;
  /** Cut-off in Hz, to soften harsh waveforms like sawtooth. */
  lowpass?: number;
}

export function note({ from, to = from, duration, type, volume, delay = 0, lowpass }: Note) {
  const ac = audio();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(effect(volume), start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  let out: AudioNode = osc.connect(gain);
  if (lowpass) {
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = lowpass;
    out = out.connect(filter);
  }
  out.connect(speaker(ac));
  osc.start(start);
  osc.stop(start + duration);
}

/**
 * Something struck that rings out – a drum's skin, a wooden shell: a tone starting `bend` times higher that falls to
 * `freq` within its first 40 ms, as a struck skin does, sounds at once (2 ms) and dies away over `duration` seconds.
 * `note` glides over its whole length and swells in for 10 ms, which makes a hit sound like a sweep.
 */
export function struck({
  freq,
  bend = 1,
  duration,
  volume,
  delay = 0,
  type = "sine",
}: {
  freq: number;
  bend?: number;
  duration: number;
  volume: number;
  delay?: number;
  type?: OscillatorType;
}) {
  const ac = audio();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq * bend, start);
  osc.frequency.exponentialRampToValueAtTime(freq, start + Math.min(0.04, duration / 2));
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(effect(volume), start + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain).connect(speaker(ac));
  osc.start(start);
  osc.stop(start + duration);
}

/**
 * A voice saying vowels one after another: a buzzing tone through two band-pass filters at the
 * vowel's first two formants (Hz), e.g. "a" [1000, 1600] → "u" [450, 1000] → "a" for „Aua!“.
 * `pitch` and `vowels` are points spread evenly over `duration`, glided between.
 */
export function voice({
  pitch,
  vowels,
  duration,
  volume,
  delay = 0,
}: {
  pitch: number[];
  vowels: [number, number][];
  duration: number;
  volume: number;
  delay?: number;
}) {
  const ac = audio();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const at = (i: number, count: number) => start + (count > 1 ? (duration * i) / (count - 1) : 0);
  const osc = ac.createOscillator();
  osc.type = "sawtooth";
  pitch.forEach((hz, i) => (i ? osc.frequency.linearRampToValueAtTime(hz, at(i, pitch.length)) : osc.frequency.setValueAtTime(hz, start)));
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(effect(volume), start + 0.04);
  gain.gain.setValueAtTime(effect(volume), start + duration * 0.8);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  gain.connect(speaker(ac));
  for (const formant of [0, 1]) {
    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = formant ? 9 : 6;
    vowels.forEach((v, i) =>
      i ? filter.frequency.linearRampToValueAtTime(v[formant], at(i, vowels.length)) : filter.frequency.setValueAtTime(v[formant], start),
    );
    osc.connect(filter).connect(gain);
  }
  osc.start(start);
  osc.stop(start + duration);
}

export function tone(freq: number, duration: number, type: OscillatorType, volume: number) {
  note({ from: freq, duration, type, volume });
}

/** White noise through a band-pass filter gliding from `from` to `to` Hz: rushing water, blowing air. */
export function hiss({
  from,
  to = from,
  duration,
  volume,
  delay = 0,
  q = 1,
}: {
  from: number;
  to?: number;
  duration: number;
  volume: number;
  delay?: number;
  q?: number;
}) {
  const ac = audio();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * duration), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + duration);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(effect(volume), start + Math.min(0.08, duration / 4));
  gain.gain.setValueAtTime(effect(volume), start + duration * 0.6);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  source.connect(filter).connect(gain).connect(speaker(ac));
  source.start(start);
  source.stop(start + duration);
}
