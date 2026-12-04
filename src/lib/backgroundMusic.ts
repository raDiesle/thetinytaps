import { useEffect, useState } from "react";
import { downloadMusic } from "@/lib/musicFile";
import { BACKGROUND_GAIN, DUCK, songGain } from "@/lib/loudness";
import { afterPageMotion } from "@/lib/pageMotion";
import { afterLoad, savesData } from "@/lib/pwa";
import { decodeSound, type Loop, playLoop, unlockAudio } from "@/lib/sfx";
import { createStore, useStore } from "@/lib/store";
import { talking } from "@/lib/voice";

// The song every game plays in the background (downloaded in musicFile.ts), unless
// the game has its own music or must stay quiet. It is on by default and switched
// off for all games in the options on the home page. Without the file there is no music.

/**
 * Where things are in the song, in seconds. It runs at 97 BPM with a new part
 * every 8 bars (19.79 s); it goes round the first eight parts, right before the
 * break Suno put after them. Measure again for a new song.
 */
export const BACKGROUND_SONG = {
  /** First beat of the first part. */
  start: 0.46,
  /** End of the eighth part: the song goes back to `start` here. */
  loopEnd: 158.81,
};

/**
 * Loudness of the song: matched to the voice by its measured −17.3 LUFS (see src/lib/loudness.ts; measure a new song
 * again), then lowered by `BACKGROUND_GAIN`, so words and sounds stand clearly above it.
 */
export const BACKGROUND_VOLUME = songGain(-17.3) * BACKGROUND_GAIN;
const VOLUME = BACKGROUND_VOLUME;
/** Loudness while the voice speaks, so it can be understood. */
const DUCKED = VOLUME * DUCK;
/** How often to look whether the voice is speaking. */
const DUCK_CHECK_MS = 150;

let song: Promise<AudioBuffer | null> | null = null;

/**
 * The decoded song, once per visit; null when there is none. Where its download failed it is forgotten, so the next
 * look tries again (musicFile.ts); a file that came and can't be decoded stays so, its bytes are used up.
 */
const loadSong = () => {
  song ??= downloadMusic().then((data) => {
    if (data) return decodeSound(data);
    song = null;
    return null;
  });
  return song;
};

// Where the song was when it last stopped, so in the next game (or after a trip
// into another picture) it goes on there instead of starting over.
let stoppedAt = BACKGROUND_SONG.start;

/** Where in the song it is `seconds` after starting from `from`, going round the parts. */
const songAt = (from: number, seconds: number) =>
  BACKGROUND_SONG.start + ((from - BACKGROUND_SONG.start + seconds) % (BACKGROUND_SONG.loopEnd - BACKGROUND_SONG.start));

const hidden = () => typeof document !== "undefined" && document.hidden;

// How many mounted parts of the game want the song off (see useNoBackgroundMusic).
const hushes = createStore(0);
// How many mounted parts of the game want the song quiet, as while the voice speaks (see useQuietBackgroundMusic).
const lowers = createStore(0);
// Whether anyone has tapped or pressed a key in this visit: the browser lets the song play only after that.
const tapped = createStore(false);

/**
 * Keeps the background song off while the calling component is mounted (and
 * `when` holds): for games with music of their own, a microphone that would hear
 * it, or a picture that is about falling asleep.
 */
export function useNoBackgroundMusic(when = true) {
  useEffect(() => {
    if (!when) return;
    hushes.set(hushes.get() + 1);
    return () => hushes.set(hushes.get() - 1);
  }, [when]);
}

/**
 * Keeps the background song as quiet as while the voice speaks, for as long as the calling component is mounted (and
 * `when` holds), and brings it back up after: for a part whose sounds are the point and must stand out, as the roars
 * of Zähne putzen's lion (user feedback, 1 December 2026: the roaring was not loud enough over the song).
 */
export function useQuietBackgroundMusic(when = true) {
  useEffect(() => {
    if (!when) return;
    lowers.set(lowers.get() + 1);
    return () => lowers.set(lowers.get() - 1);
  }, [when]);
}

/** Whether the song plays quiet now: while the voice speaks (recorded or the browser's, voice.ts) or a part asks for it. */
const low = () => talking() || lowers.get() > 0;

if (typeof window !== "undefined") {
  const onFirst = () => {
    // The tap also lets the audio play, wherever it lands (a menu, a game).
    unlockAudio();
    tapped.set(true);
  };
  // The song goes with the click, not as the finger lands: a tap on a book on the shelf takes it out only with its
  // click, and the song must wait until that book lies open (pageMotion.ts), never start before it flies.
  window.addEventListener("pointerdown", unlockAudio, { capture: true });
  window.addEventListener("click", onFirst, { capture: true });
  window.addEventListener("keydown", onFirst, { capture: true });
}

/**
 * The background song for the whole app (`enabled` while music is on), mounted
 * once, so it runs on without a break from the menus into a game and back. It
 * starts with the first tap or key of the visit, stops while the page is hidden
 * or a game part wants quiet (useNoBackgroundMusic), and gets quiet while the
 * voice speaks.
 */
export function useBackgroundMusic({ enabled }: { enabled: boolean }) {
  const hushed = useStore(hushes, (count) => count > 0);
  const going = useStore(tapped);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [visible, setVisible] = useState(() => !hidden());
  /** Counts the times the song is asked for again after its download failed (see below). */
  const [tries, setTries] = useState(0);
  const on = enabled && !hushed;

  // Downloaded and decoded only once the page has loaded and nothing moves, as downloadMusicIfOn does: fetching it right
  // at the start came down with the shelf's code and first pictures on a slow phone (November 2026). A visitor saving
  // data gets it only with the first tap. Not decoded at that tap either: on the shelf the first tap takes a book out, and
  // the decoded song (tens of MB) made the page turn after it stutter on an old phone (`bun run perf menues`).
  useEffect(() => {
    if (!on || (savesData() && !going)) return;
    let alive = true;
    let cancel = () => {};
    afterLoad(() => {
      if (!alive) return;
      cancel = afterPageMotion(
        () =>
          void loadSong().then((loaded) => {
            if (alive) setBuffer(loaded);
          }),
      );
    });
    return () => {
      alive = false;
      cancel();
    };
  }, [on, going, tries]);

  useEffect(() => {
    const onChange = () => setVisible(!hidden());
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  // A song whose download failed is asked for once more when the page comes back to the front or the browser is online
  // again – one new try each time, never a loop of them: a flaky request at the first tap left the visit without music.
  useEffect(() => {
    if (buffer) return;
    const again = () => {
      if (!hidden()) setTries((count) => count + 1);
    };
    window.addEventListener("online", again);
    document.addEventListener("visibilitychange", again);
    return () => {
      window.removeEventListener("online", again);
      document.removeEventListener("visibilitychange", again);
    };
  }, [buffer]);

  useEffect(() => {
    if (!on || !going || !visible || !buffer) return;
    let started: { loop: Loop | null; from: number; at: number; timer: ReturnType<typeof setInterval> } | null = null;
    const begin = () => {
      const from = stoppedAt;
      const loop = playLoop(buffer, {
        offset: from,
        volume: low() ? DUCKED : VOLUME,
        loopStart: BACKGROUND_SONG.start,
        loopEnd: BACKGROUND_SONG.loopEnd,
        fadeIn: 1.5,
      });
      let ducked = low();
      const timer = setInterval(() => {
        if (low() === ducked) return;
        ducked = !ducked;
        loop?.fade(ducked ? DUCKED : VOLUME, ducked ? 0.25 : 0.8);
      }, DUCK_CHECK_MS);
      started = { loop, from, at: performance.now(), timer };
    };
    // The song never starts while a book opens or a page turns, only once it lies still (pageMotion.ts); a song already
    // playing plays on. The first click of a visit may be the one that takes a book out: the song looks only once
    // every handler of that click has run.
    let cancel = () => {};
    const look = setTimeout(() => (cancel = afterPageMotion(begin)));
    return () => {
      clearTimeout(look);
      cancel();
      if (!started) return;
      clearInterval(started.timer);
      started.loop?.stop();
      stoppedAt = songAt(started.from, (performance.now() - started.at) / 1000);
    };
  }, [on, going, visible, buffer]);
}
