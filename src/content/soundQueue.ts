/**
 * Sound effects the user has asked for that wait for a Claude cloud session (user request, 21 November 2026): the Mac
 * most sessions run on sits behind the company's Zscaler, which blocks ElevenLabs, so a session there writes the
 * approved sound down here, in the same commit as the code that plays it, and a Claude cloud session finds it with
 * `/paid-queue` (`.claude/skills/paid-queue/`).
 *
 * A sound effect is never generated with ElevenLabs (user decision, 21 December 2026): it is taken from ElevenLabs'
 * existing free sound library (elevenlabs.io/sound-effects), downloaded while signed in to a paid account, as
 * `src/lib/sounds/README.md` („From ElevenLabs' sound library“) says – searched for, listened to, cut by its loudness
 * to the sound itself and saved small – checked, and committed with this entry taken out (`soundQueue.test.ts` fails
 * while its file exists). Only a sound no CC0 recording on Freesound fits comes here (README), or one the user chose
 * ElevenLabs for (the Geräusch-Rätsel's, 21 November 2026).
 */

/** One sound effect to find. */
export interface QueuedSound {
  /** Unique, short; usually the file's name without folder and extension. */
  id: string;
  /** Where the finished sound goes, relative to the repository (`src/lib/sounds/<name>.mp3`, or a game's own folder of sounds). */
  file: string;
  /** What it is for, in German, for the grown-up on `/management/`. */
  use: string;
  /** What to look for in ElevenLabs' sound library, in English: the one sound and nothing else („a single hamster squeak“). */
  search: string;
  /** About how long the cut sound should be, in seconds (1–1.5 for a call). */
  seconds: number;
  /** What is left to do once it is there, beyond saving it at `file` (a line in `realSounds.ts`, a README row …). */
  after?: string;
  /** When it was asked for, YYYY-MM-DD. */
  date: string;
}

/** Approved and not found yet, oldest first. */
export const SOUND_QUEUE: QueuedSound[] = [];
