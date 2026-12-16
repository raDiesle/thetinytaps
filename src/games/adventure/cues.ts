import { loadRealSounds, playMeow, playSplash, playTweet } from "@/lib/realSounds";
import { playChime, playDing, playDrum, playKnock, playPop, playRecorded, playRumble, playTwinkle, playWhoosh, softly } from "@/lib/sfx";
import { spaced } from "@/lib/spacing";
import type { Cue } from "./stories/story";

// The sounds a story's world asks for (`Cue`), as the game plays them – and the story's video, which lays the same ones
// on its time line.

/** How loud Kiki's chirp is against the other sounds (user feedback, 29 November 2026: far too loud, and too often). */
const TWEET_VOLUME = 0.3;
/** Kiki chirps at most this often, however many moments of a story ask for it. */
export const TWEET_GAP_MS = 12_000;

/** Each cue's sound. Kiki's chirp is the recorded bird, softly; silent while the recording loads. */
export const CUE_SOUNDS: Record<Cue, () => void> = {
  splash: playSplash,
  whoosh: playWhoosh,
  rumble: playRumble,
  chime: playChime,
  sparkle: playTwinkle,
  pop: playPop,
  knock: () => playKnock(),
  tweet: () => playRecorded("tweet", () => {}, TWEET_VOLUME),
  // About 12 dB under the full chirp, under Kiki's too: at full loudness with each beat it covered the drums, on a phone
  // wholly (November 2026), and still came too loud and too often (29 November 2026).
  startle: () => softly(0.25, playTweet),
  drum: playDrum,
  bell: playDing,
  meow: playMeow,
};

/** The recordings the cues play, by name. */
export const CUE_RECORDINGS = ["splash", "tweet", "meow"];

/** Starts loading the cues' recordings, so even the first sound is the real one. */
export const loadCueSounds = () => loadRealSounds([playSplash, playTweet, playMeow]);

const tweetGap = spaced(TWEET_GAP_MS);

/** Plays a cue now; Kiki's chirp never again within TWEET_GAP_MS. */
export function playCue(cue: Cue) {
  if (cue !== "tweet" || tweetGap.pass()) CUE_SOUNDS[cue]();
}
