// Tunes, notes and game sounds (jumps, pops, chimes, sparkles).

import { PENTATONIC, hiss, note, struck, tone } from "./core";

/** A springy jump. */
export function playBoing() {
  note({ from: 180, to: 620, duration: 0.4, type: "triangle", volume: 0.3 });
}

/** A short happy tune from the radio. */
export function playMelody() {
  [0, 2, 4, 2, 5, 4].forEach((step, i) => note({ from: PENTATONIC[step], duration: 0.22, type: "triangle", volume: 0.18, delay: i * 0.24 }));
}

/** A pop, as if something jumps out of a hole. */
export function playPop() {
  note({ from: 300, to: 1100, duration: 0.12, type: "sine", volume: 0.3 });
}

/** A random soft note, used for shapes and bubbles. */
export function playRandomNote() {
  const freq = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
  tone(freq, 0.6, "sine", 0.25);
}

/** A rising note for the i-th counted item, so counting "climbs". */
export function playCountNote(i: number) {
  tone(PENTATONIC[i % PENTATONIC.length], 0.35, "triangle", 0.2);
}

/**
 * The i-th note of a long climb (the Counting Tower's blocks, low 0 up to as high as it goes): the five notes of the
 * pentatonic scale go on upwards octave by octave, so every step is higher than the one before, also past eight.
 */
export function playClimbNote(i: number, volume = 0.18) {
  const steps = [523.25, 587.33, 659.25, 783.99, 880];
  note({ from: steps[i % steps.length] * 2 ** Math.floor(i / steps.length), duration: 0.35, type: "triangle", volume });
}

/**
 * A xylophone bar struck at `freq` that rings `seconds` (a held note rings longer): the marble run's song (K-11).
 * Something heavy strikes it two octaves lower, long and dull, like `playDeepNote`.
 */
export function playSongNote(freq: number, seconds: number, deep = false) {
  if (deep) note({ from: freq / 4, duration: Math.max(0.7, seconds), type: "triangle", volume: 0.4, lowpass: 700 });
  else note({ from: freq, duration: Math.max(0.35, seconds), type: "triangle", volume: 0.2 });
}

/** "Dong" – the i-th note struck by something heavy: two octaves lower, long and dull. */
export function playDeepNote(i: number) {
  note({ from: PENTATONIC[i % PENTATONIC.length] / 4, duration: 0.7, type: "triangle", volume: 0.4, lowpass: 700 });
}

/** A short two-note chime when a new letter appears. */
export function playChime() {
  playChimeIn(0);
}

/**
 * The chime `seconds` from now, both notes scheduled on the audio clock: never a JS timer, which would still ring
 * after ✕ (code review, December 2026: its second note and Gefühle's light both waited in a bare `setTimeout`).
 */
export function playChimeIn(seconds: number) {
  note({ from: PENTATONIC[2], duration: 0.4, type: "sine", volume: 0.2, delay: seconds });
  note({ from: PENTATONIC[5], duration: 0.5, type: "sine", volume: 0.2, delay: seconds + 0.09 });
}

/** A cheerful brushing tune in steps of the pentatonic scale; null is a rest. */
const TUNE = [0, 2, 4, 4, 5, 4, 2, null, 1, 3, 4, 3, 2, null, null, null, 0, 2, 4, 4, 5, 4, 5, 6, 7, 5, 4, 2, 0, null, null, null];
const TUNE_BASS = [130.81, 196.0, 146.83, 196.0];

/** The i-th beat of the brushing tune, which loops; a soft bass note starts every bar. */
export function playTuneNote(i: number) {
  const step = TUNE[i % TUNE.length];
  if (step !== null) note({ from: PENTATONIC[step], duration: 0.26, type: "triangle", volume: 0.12 });
  if (i % 4 === 0) note({ from: TUNE_BASS[Math.floor(i / 4) % TUNE_BASS.length], duration: 0.9, type: "sine", volume: 0.14 });
}

/** A calm waiting tune for sitting on the potty, in four bars of four beats; null is a rest. */
const WAIT_TUNE = [4, 4, 2, null, 4, 4, 2, null, 5, 4, 3, 2, 1, null, 0, null];
const WAIT_BASS = [130.81, 174.61, 196.0, 130.81];

/** The i-th beat of the waiting tune, which repeats every four bars; a soft bass note starts every bar. */
export function playWaitNote(i: number) {
  const step = WAIT_TUNE[i % WAIT_TUNE.length];
  if (step !== null) note({ from: PENTATONIC[step], duration: 0.4, type: "triangle", volume: 0.13 });
  if (i % 4 === 0) note({ from: WAIT_BASS[Math.floor(i / 4) % WAIT_BASS.length], duration: 1.4, type: "sine", volume: 0.14 });
}

/** "Puff!" – a little monster vanishes in a cloud, with a sparkle after. */
export function playPoof() {
  note({ from: 900, to: 180, duration: 0.25, type: "sine", volume: 0.25 });
  note({ from: PENTATONIC[7] * 2, duration: 0.3, type: "sine", volume: 0.08, delay: 0.18 });
}

/** A slow, soft lullaby falling down the scale, for good night. */
export function playLullaby() {
  [5, 4, 2, 3, 1, 0].forEach((step, i) => note({ from: PENTATONIC[step], duration: 0.9, type: "sine", volume: 0.12, delay: i * 0.6 }));
}

/** A soft, warm chord that rings out slowly, once: the end of a picture in the evening light (Lebendige Bilder). */
export function playEvening() {
  [0, 2, 4].forEach((step, i) => note({ from: PENTATONIC[step], duration: 2.2 - i * 0.2, type: "sine", volume: 0.09, delay: i * 0.18 }));
}

/** Funkel, funkel: quick high notes, like a star glittering. */
export function playTwinkle() {
  [7, 5, 6, 4, 7].forEach((step, i) => note({ from: PENTATONIC[step] * 2, duration: 0.25, type: "sine", volume: 0.08, delay: i * 0.09 }));
}

/** "Wusch!" – something flies past: a soft sweep up and down. */
export function playWhoosh() {
  note({ from: 300, to: 1600, duration: 0.35, type: "sawtooth", volume: 0.05, lowpass: 1400 });
  note({ from: 1600, to: 200, duration: 0.5, type: "sine", volume: 0.1, delay: 0.3 });
}

/** "Bidibidibidi" – a film spooling backwards, as a cartoon rewinds: quick chirps, each sliding down, the row going down too. */
export function playRewind() {
  for (let i = 0; i < 7; i++) note({ from: 1500 - i * 80, to: 1050 - i * 80, duration: 0.055, type: "triangle", volume: 0.12, delay: i * 0.065 });
}

/** "Trrrillll!" – a whistle with a rolling pea inside. */
export function playTrill() {
  [0, 0.55].forEach((start, n) => {
    for (let i = 0; i < (n ? 8 : 4); i++) note({ from: i % 2 ? 2350 : 2150, duration: 0.05, type: "sine", volume: 0.12, delay: start + i * 0.045 });
  });
}

/** "Ding!" – a small bright bell that rings out. */
export function playDing() {
  note({ from: 1568, duration: 1.3, type: "sine", volume: 0.22 });
  note({ from: 3920, duration: 0.5, type: "sine", volume: 0.05 });
}

/** "Wirrr" – a marble running round and round a funnel, getting faster and lower. */
export function playSwirl() {
  for (let i = 0; i < 12; i++) note({ from: 1000 - i * 55, to: 940 - i * 55, duration: 0.1, type: "sine", volume: 0.07, delay: i * (0.16 - i * 0.006) });
}

/**
 * The modes of a struck drum skin, as ratios to its lowest one, with how loud and how long each rings: a skin's
 * overtones are not a tone's (2, 3, 4 …) but these uneven ones, which is what makes it a drum and not a note.
 */
const SKIN_MODES = [
  { ratio: 1, volume: 0.38, seconds: 0.42 },
  { ratio: 1.59, volume: 0.3, seconds: 0.3 },
  { ratio: 2.14, volume: 0.3, seconds: 0.24 },
  { ratio: 2.3, volume: 0.24, seconds: 0.2 },
  { ratio: 2.65, volume: 0.22, seconds: 0.17 },
  { ratio: 2.92, volume: 0.18, seconds: 0.14 },
  { ratio: 3.16, volume: 0.15, seconds: 0.12 },
];

/**
 * "Bumm!" – a hand drum struck with the flat paw: the skin's modes (`SKIN_MODES`) on a 160 Hz drum, each bent down a
 * little in the first moment as a struck skin is, a short slap of the paw on top, and nothing that hums on. It once was
 * a falling sine with a buzzing sawtooth over it, which sounded like a laser, not a drum (user feedback, December 2026).
 * A phone's speaker plays nothing under about 400 Hz, so the drum's body must sound in the middle too (the drums of Die
 * Schatzinsel were once 20 dB under a bird's chirp there, November 2026): the upper modes from 340 to 510 Hz and the
 * slap carry it on a phone – through a 500 Hz high-pass as loud in its first 150 ms as the old drum, measured with an
 * OfflineAudioContext – and the low ones fill it out on headphones.
 */
export function playDrum() {
  const skin = 160;
  for (const mode of SKIN_MODES) struck({ freq: skin * mode.ratio, bend: 1.25, duration: mode.seconds, volume: mode.volume });
  // The paw's slap on the skin: a short burst of noise in the middle, and a dry knock of the shell.
  hiss({ from: 1800, to: 900, duration: 0.05, volume: 0.4, q: 0.9 });
  struck({ freq: 620, bend: 1.4, duration: 0.07, volume: 0.22, type: "triangle" });
}

/** One second of a snare drum roll, louder with each `i` (0, 1, 2 …): "trrrrr" building up to something. */
export function playDrumRoll(i: number) {
  const hits = 18;
  for (let k = 0; k < hits; k++) {
    const volume = (0.06 + 0.05 * i + (0.04 * k) / hits) * (0.85 + 0.3 * Math.random());
    hiss({ from: 2600, to: 1700, duration: 0.07, volume, delay: k / hits, q: 0.8 });
    note({ from: 210, to: 170, duration: 0.05, type: "triangle", volume: volume * 0.6, delay: k / hits });
  }
}

/**
 * The `i`-th knock (0, 1, 2) of a count-in to something big on the next beat (Zähne putzen's lion roars on the beat
 * after the third): a wooden toy drum, each knock higher and louder than the one before, and a short rising rush under
 * the last, so the child hears exactly when it comes and the tension grows. Its body lies between 400 Hz and 2 kHz, so a
 * phone's speaker plays it. `delay` seconds from now.
 */
export function playCountIn(i: number, delay = 0) {
  const pitch = [392, 494, 587][Math.min(i, 2)];
  const volume = 0.3 + 0.08 * Math.min(i, 2);
  note({ from: pitch * 1.5, to: pitch, duration: 0.22, type: "triangle", volume, delay });
  note({ from: pitch * 0.75, to: pitch * 0.5, duration: 0.18, type: "sawtooth", volume: volume * 0.8, lowpass: 2200, delay });
  hiss({ from: 2600, to: 1400, duration: 0.05, volume: volume * 0.6, delay, q: 0.9 });
  if (i >= 2) hiss({ from: 900, to: 4200, duration: 0.5, volume: 0.1, delay: delay + 0.04, q: 0.6 });
}

/**
 * "Peng – boiing!" – a loudness meter bursting, `delay` seconds from now (Zähne putzen's lion): a pop and a bang, a
 * spring wobbling out of it, then its bits clattering down. Its body is in the middle, so a phone's speaker plays it.
 */
export function playMeterBoom(delay = 0) {
  note({ from: 280, to: 1300, duration: 0.12, type: "sine", volume: 0.45, delay });
  hiss({ from: 2400, to: 500, duration: 0.45, volume: 0.5, q: 0.5, delay });
  note({ from: 220, to: 90, duration: 0.35, type: "triangle", volume: 0.4, lowpass: 1600, delay });
  for (let i = 0; i < 7; i++)
    note({ from: i % 2 ? 760 : 520, to: i % 2 ? 520 : 760, duration: 0.08, type: "triangle", volume: 0.26 - i * 0.03, delay: delay + 0.14 + i * 0.075 });
  [0.7, 0.82, 0.9, 1.05, 1.2].forEach((at, i) => {
    hiss({ from: 3200 + i * 400, duration: 0.03, volume: 0.16, q: 3, delay: delay + at });
    note({ from: PENTATONIC[(i * 3) % PENTATONIC.length] * 2, duration: 0.12, type: "sine", volume: 0.07, delay: delay + at });
  });
}

/** "Tusch!" – the end of a drum roll: a big drum, a cymbal and a bright chord. */
export function playTusch() {
  note({ from: 140, to: 45, duration: 0.7, type: "sine", volume: 0.55 });
  hiss({ from: 7000, to: 3500, duration: 1.4, volume: 0.22, q: 0.4 });
  [0, 2, 3, 5].forEach((step) => note({ from: PENTATONIC[step], duration: 1.1, type: "triangle", volume: 0.1 }));
}

/** A soft glockenspiel that rings out slowly, falling – the quiet end of a film (no drum, no cymbal). */
export function playGlockenspielEnd() {
  [5, 4, 2, 1, 0].forEach((step, i) => {
    note({ from: PENTATONIC[step] * 2, duration: 1.4, type: "sine", volume: 0.09, delay: i * 0.5 });
    note({ from: PENTATONIC[step] * 5.4, duration: 0.3, type: "sine", volume: 0.02, delay: i * 0.5 });
  });
}

/** "Bumm, bamm, bimm" – toy drums from big and low (0) to small and high. */
export function playDrumNote(i: number) {
  const pitch = 130 * 1.4 ** i;
  note({ from: pitch, to: pitch * 0.4, duration: 0.45, type: "sine", volume: 0.5 });
  hiss({ from: 900 + i * 300, to: 250, duration: 0.18, volume: 0.14, q: 0.6 });
}

/** "Plinng" – a hanging metal chime, low (0) to high, ringing on softly. */
export function playChimeNote(i: number) {
  const freq = PENTATONIC[i % PENTATONIC.length];
  note({ from: freq, duration: 1.6, type: "sine", volume: 0.16 });
  note({ from: freq * 2.76, duration: 0.5, type: "sine", volume: 0.04 });
}

/** "Pling, pling" – a music box: slow, high, bell-like notes of a lullaby. */
export function playMusicbox() {
  [4, 2, 4, 2, 1, 0].forEach((step, i) => {
    note({ from: PENTATONIC[step] * 2, duration: 0.6, type: "sine", volume: 0.1, delay: i * 0.3 });
    note({ from: PENTATONIC[step] * 4, duration: 0.25, type: "sine", volume: 0.025, delay: i * 0.3 });
  });
}

/** "Plink" – a marble on a nail: a short, bright note of the pentatonic scale, low (0) to high. */
export function playPlink(i: number) {
  // Any whole number picks a note, negative ones too (the Licht-Kette's rabbit counts its hops below 0): a plain `%`
  // gave no note there and the browser threw on its frequency.
  const n = PENTATONIC.length;
  const freq = PENTATONIC[((Math.round(i) % n) + n) % n];
  note({ from: freq, duration: 0.3, type: "triangle", volume: 0.12 });
  note({ from: freq * 3, duration: 0.07, type: "sine", volume: 0.04 });
}

/** "Ba-ding!" – a coin or star picked up in a platform game: two quick bright notes, the second higher, low (0) to high. */
export function playCoin(i: number) {
  const n = PENTATONIC.length;
  const freq = PENTATONIC[((Math.round(i) % n) + n) % n] * 2;
  note({ from: freq, duration: 0.08, type: "square", volume: 0.05, lowpass: 3500 });
  note({ from: freq * 1.5, duration: 0.35, type: "square", volume: 0.05, lowpass: 3500, delay: 0.075 });
}

/** A soft clap: two short bursts of noise, as two small hands meet. */
export function playClap() {
  hiss({ from: 2400, to: 1400, duration: 0.09, volume: 0.5, q: 0.9 });
  hiss({ from: 1200, to: 800, duration: 0.06, volume: 0.25, q: 1.2, delay: 0.012 });
}

/** A hop: a springy rise, and a soft landing after `land` seconds. */
export function playHop(land = 0.42) {
  note({ from: 200, to: 560, duration: 0.3, type: "triangle", volume: 0.22 });
  note({ from: 140, to: 70, duration: 0.18, type: "sine", volume: 0.3, delay: land });
}

/** A stamp: a low thump on the floor after `delay` seconds. */
export function playStamp(delay = 0) {
  note({ from: 120, to: 42, duration: 0.35, type: "sine", volume: 0.6, delay });
  hiss({ from: 500, to: 150, duration: 0.16, volume: 0.16, q: 0.6, delay });
}

/** A firework: a whistle rising, the bang after `bangAt` seconds and, with `crackle`, sparks crackling after it. */
export function playFirework(bangAt = 0.45, crackle = true) {
  note({ from: 500, to: 1700, duration: bangAt * 0.95, type: "sine", volume: 0.07 });
  note({ from: 150, to: 45, duration: 0.5, type: "sine", volume: 0.4, delay: bangAt });
  hiss({ from: 1800, to: 600, duration: 0.35, volume: 0.18, q: 0.6, delay: bangAt });
  if (crackle)
    for (let i = 0; i < 8; i++) hiss({ from: 2500 + Math.random() * 3000, duration: 0.03, volume: 0.12, delay: bangAt + 0.25 + Math.random() * 0.8, q: 3 });
}

/** A balloon blown up: a short glide upwards. */
export function playInflate() {
  note({ from: 380, to: 760, duration: 0.35, type: "sine", volume: 0.12 });
}
