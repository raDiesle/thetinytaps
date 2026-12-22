import type { PointerEvent } from "react";
import { DEV } from "./buildInfo";
import { readStored, writeStored } from "./storage";
import { createStore } from "./store";

/*
 * Picture keys (user request, 22 December 2026): every painted picture of the app has a short key of its own, unique
 * across all games and stories, so feedback on a wrong Gemini picture needs only that key – „7KQM2: the bunny has no
 * scarf“ – and never the game's or the story's name. Only the user sees them (user request, 22 December 2026): on the
 * dev server they show from the start, on the live site only once three quick taps on the app's name over the shelf
 * switch them on – never for a visitor who did not. Then each painted picture on screen shows its key in its bottom
 * right corner (`PictureKeys`), until three taps switch them off again (on the dev server too). `bun run picture-key
 * <key>` names the file, and /management/bilder/ shows each picture's key.
 */

/** The letters a key is written in: no 0, 1, I or O, which are read as one another. */
export const KEY_LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/** How many letters a key has: 32⁵ keys, few enough to read off a phone. */
export const KEY_LENGTH = 5;

/**
 * Pictures whose first key was another one's already: they hash once more (or as often as given). Only ever add a
 * path here, the newer picture of the two – never remove or change one, or a key told in feedback leads nowhere
 * (`pictureKey.test.ts` fails on two pictures sharing a key).
 */
export const SALTED: Readonly<Record<string, number>> = {
  "src/games/together/bilder/teile/planschbecken-gartenschlauch.webp": 1,
};

/** A 32-bit hash of `text` (FNV-1a, its bits mixed again so the last letters change the whole key). */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d) >>> 0;
  h ^= h >>> 12;
  return h >>> 0;
}

/**
 * The key of the picture at `path` (from the repository's root: „src/games/feelings/bilder/angry-1.webp“). It comes
 * from the path, not the pixels, so a picture drawn again keeps its key.
 */
export function pictureKey(path: string): string {
  let h = hash(path);
  for (let salt = SALTED[path] ?? 0; salt > 0; salt--) h = hash(`${salt}:${h}`);
  let key = "";
  for (let i = 0; i < KEY_LENGTH; i++) {
    key += KEY_LETTERS[h & 31];
    h >>>= 5;
  }
  return key;
}

/** A key as someone typed it („7kqm-2“, „ 7KQM2 “) in the form `pictureKey` writes it. */
export function typedKey(typed: string): string {
  return typed.toUpperCase().replace(/[^0-9A-Z]/g, "");
}

/** Where the switch is kept: it stays on across visits until switched off again. */
const STORAGE_KEY = "tinytaps.pictureKeys.v1";

/** Whether the picture keys are shown: on the dev server until switched off, on the live site only once switched on. */
export const pictureKeysShown = createStore(() => readStored(STORAGE_KEY, DEV));

/** Shows or hides the picture keys, and keeps the choice. */
export function showPictureKeys(on: boolean) {
  writeStored(STORAGE_KEY, on);
  pictureKeysShown.set(on);
}

/** How long three taps may take together to count as the switch. */
export const TRIPLE_TAP_MS = 900;

/**
 * The handler that switches the keys on or off at the third tap within `TRIPLE_TAP_MS` (the app's name on the shelf):
 * quick, so a child tapping the sign now and then never does it, and nothing else of the sign changes.
 */
export function tripleTapSwitch(): (event: PointerEvent) => void {
  let taps: number[] = [];
  return (event) => {
    if (event.button > 0) return;
    const now = performance.now();
    taps = [...taps.filter((at) => now - at < TRIPLE_TAP_MS), now];
    if (taps.length < 3) return;
    taps = [];
    showPictureKeys(!pictureKeysShown.get());
  };
}
