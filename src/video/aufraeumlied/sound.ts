import { MAX_TOYS, tidyTimes } from "@/games/timer/tidy";
import { roomPlan } from "@/games/timer/tidyRoom";
import { EFFECTS_GAIN, songGain } from "@/lib/loudness";
import { playClonk, soundsAt } from "@/lib/sfx";
import { scheduleIntroSound } from "../intro/introSound";
import { schedulePinboardSound } from "../outro/outroSound";
import { knock } from "../sound";
import { ROOM_START, type TidyVideo } from "./timeline";

// The video's sound on one time line: the intro's own, the song from the room's first frame – as loud as in the Timer
// (`songGain` of its measured loudness) –, as a toy lands in its place the Timer's sound for it, spaced as the Timer
// spaces them (in the five minutes' room a soft plop, under the ten minutes' crane the toy's clonk in the box, the
// Timer's own `playClonk`), and the pin board's. Nothing else plays over the song, as in the Timer: it sings the
// minutes, the count and „Geschafft!“.

/** The Timer's spacing of the pieces' sounds (`PIECE_SOUND_GAP_MS` in `TimerPlay.tsx`), in seconds. */
const PLOP_GAP = 2.5;

/**
 * When a toy's sound plays in `video`, in seconds of the song: each landing, at most one every `PLOP_GAP` – in the five
 * minutes as the room's plan sets them, in the ten as the crane's (`tidyTimes` over the run to „Geschafft!“, the very
 * numbers its picture moves by), the last landing with „Geschafft!“, where the Timer's crane clonks at its end too.
 */
export function plops(video: TidyVideo): number[] {
  const lands = (
    video.minutes === 10 ? tidyTimes(video.timeline.done, MAX_TOYS).map((toy) => toy.land) : roomPlan(5, video.timeline).toys.map((toy) => toy.land)
  )
    .map((ms) => ms / 1000)
    .sort((a, b) => a - b);
  const kept: number[] = [];
  for (const at of lands) if (kept.length === 0 || at - kept.at(-1)! >= PLOP_GAP) kept.push(at);
  return kept;
}

/** Fetches and decodes the video's song for its sound, at the rate the file is rendered at. */
export async function loadSong(video: TidyVideo): Promise<AudioBuffer> {
  const bytes = await (await fetch(video.song.url)).arrayBuffer();
  return new OfflineAudioContext(2, 1, 48000).decodeAudioData(bytes);
}

/** Lays the whole of `video`'s sound onto `ac` from `at` seconds of its clock, with its decoded `song`. */
export function scheduleTidySongSound(video: TidyVideo, song: AudioBuffer) {
  const toys = plops(video);
  return (ac: BaseAudioContext, out: AudioNode, at: number) => {
    scheduleIntroSound(ac, out, at);
    const source = ac.createBufferSource();
    source.buffer = song;
    const gain = ac.createGain();
    gain.gain.value = songGain(video.song.measured.lufs ?? -16);
    source.connect(gain).connect(out);
    source.start(at + ROOM_START);
    // The ten minutes' crane: the Timer's own clonk, laid on the time line. The five minutes' room: the Timer's
    // `playPlop`, a soft sine falling from 260 to 90 Hz.
    if (video.minutes === 10) for (const clonk of toys) soundsAt(ac, out, at + ROOM_START + clonk, playClonk, () => 0.5);
    else for (const plop of toys) knock(ac, out, at + ROOM_START + plop, 260, 90, 0.3 * EFFECTS_GAIN, 0.2);
    schedulePinboardSound(ac, out, at + video.outroStart);
  };
}
