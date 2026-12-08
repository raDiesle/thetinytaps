import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { audioContext, speaker } from "@/lib/sfx";
import { CANVAS, type Canvas } from "./canvas";
import { wavBytes } from "./sound";

// What every video drawn frame by frame shares (the intro, the outro): a 1920 × 1080 canvas (a Short's upright) scaled to its stage, the
// live play following the clock with its sound laid onto the same start, and the handle `bun run video` drives with
// `?render` to step through it frame by frame.

/** How far ahead the sound is laid onto the audio context's clock, so its first note is never late against the picture. */
const SOUND_AHEAD_SECONDS = 0.05;

/** What `bun run video` drives in the page (only with `?render`), as `window.__video`. */
export interface VideoRenderApi {
  seconds: number;
  /** Shows the frame at second `t` and resolves once it is painted. */
  seek: (t: number) => Promise<void>;
  /** The video's sound rendered without playing, as a WAV file in base64. */
  sound: () => Promise<string>;
  /** Files to write beside the video, by their ending (`srt`, `youtube.txt`): what YouTube Studio takes with it. */
  files?: () => Record<string, string>;
}

/** Whether the page is opened by `bun run video` to be stepped through (`?render`). */
export const isRender = () => typeof location !== "undefined" && new URLSearchParams(location.search).has("render");

/** Waits until every one of `pictures` is decoded, so no frame shows one missing. */
export const decodePictures = (pictures: readonly string[]) =>
  Promise.all(
    pictures.map((src) => {
      const img = new Image();
      img.src = src;
      return img.decode().catch(() => undefined);
    }),
  );

/** Whether `pictures` are decoded, for the recorder's `ready`. */
export function usePicturesDecoded(pictures: readonly string[]) {
  const [ready, setReady] = useState(false);
  const list = useRef(pictures);
  useEffect(() => {
    void decodePictures(list.current).then(() => setReady(true));
  }, []);
  return ready;
}

const nextPaint = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

/** How the canvas lies in its box on this screen: scaled to fit it whole and centred in it. */
interface Fit {
  scale: number;
  x: number;
  y: number;
}

/**
 * The canvas's place in the box on this screen: scaled to fit it whole – a 1920 × 1080 video fills a 16 : 9 stage, a
 * Short's upright canvas stands in its middle – and centred.
 */
function useFit(box: React.RefObject<HTMLDivElement | null>, canvas: Canvas) {
  const [fit, setFit] = useState<Fit>({ scale: 1, x: 0, y: 0 });
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      const scale = height > 0 ? Math.min(width / canvas.width, height / canvas.height) : width / canvas.width;
      setFit({ scale, x: (width - canvas.width * scale) / 2, y: height > 0 ? (height - canvas.height * scale) / 2 : 0 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [box, canvas]);
  return fit;
}

/** The canvas (1920 × 1080 unless given), scaled to fit the box it lies in. */
export function Fitted({ children, canvas = CANVAS }: { children: ReactNode; canvas?: Canvas }) {
  const box = useRef<HTMLDivElement>(null);
  const fit = useFit(box, canvas);
  return (
    <div className="vi-box" ref={box}>
      <div className="vi-fit" style={{ transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.scale})` }}>
        {children}
      </div>
    </div>
  );
}

/** A video's frame at a second, its length and its sound: what the live play and the render need of it. */
interface Clip {
  seconds: number;
  scene: (t: number) => ReactNode;
  /** Lays the sound onto `ac` from `at` seconds of its clock into `out`. */
  schedule: (ac: BaseAudioContext, out: AudioNode, at: number) => void;
  /** The canvas it is drawn on: 1920 × 1080 unless given (a Short's is upright, `SHORT_CANVAS`). */
  canvas?: Canvas;
}

/** Whether a key press belongs to a field being typed in, where Space is a space and pauses nothing. */
const typing = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/**
 * The video played live on the recorder's stage: the frame follows the clock, the sound was laid onto the same start.
 * Space or a click on the picture pauses it and goes on (user request, 27 November 2026, to look at a moment while
 * testing): the clock stands, and the audio context is suspended with it, so picture and sound stay together.
 */
export function LivePlay({ seconds, scene, schedule, canvas, onFinished }: Clip & { onFinished: () => void }) {
  const [t, setT] = useState(0);
  const [paused, setPaused] = useState(false);
  const finished = useRef(onFinished);
  finished.current = onFinished;
  const sound = useRef(schedule);
  const toggle = useRef<() => void>(() => undefined);
  useEffect(() => {
    const ac = audioContext();
    if (ac) sound.current(ac, speaker(ac), ac.currentTime + SOUND_AHEAD_SECONDS);
    let start = performance.now() + SOUND_AHEAD_SECONDS * 1000;
    let pausedAt: number | null = null;
    toggle.current = () => {
      const now = performance.now();
      if (pausedAt === null) {
        pausedAt = now;
        void ac?.suspend();
      } else {
        start += now - pausedAt;
        pausedAt = null;
        void ac?.resume();
      }
      setPaused(pausedAt !== null);
    };
    let frame = requestAnimationFrame(function tick(now) {
      if (pausedAt !== null) {
        frame = requestAnimationFrame(tick);
        return;
      }
      const second = Math.max(0, (now - start) / 1000);
      setT(Math.min(second, seconds));
      if (second >= seconds) finished.current();
      else frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
      if (pausedAt !== null) void ac?.resume();
    };
  }, [seconds]);
  useEffect(() => {
    // Space on a focused button would also press it on its keyup: both are held back while the video plays.
    const space = (event: KeyboardEvent) => event.code === "Space" && !typing(event.target);
    const down = (event: KeyboardEvent) => {
      if (!space(event)) return;
      event.preventDefault();
      if (!event.repeat) toggle.current();
    };
    const up = (event: KeyboardEvent) => {
      if (space(event)) event.preventDefault();
    };
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    return () => {
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
    };
  }, []);
  return (
    <div className="vi-live" onPointerDown={() => toggle.current()}>
      <Fitted canvas={canvas}>{scene(t)}</Fitted>
      {paused ? (
        <p className="vi-paused" aria-live="polite">
          ⏸ Pause bei {t.toFixed(2)} s – Leertaste oder Klick spielt weiter
        </p>
      ) : null}
    </div>
  );
}

/** Renders a schedule of sound without playing it (for the video file): `seconds` long, at 48 kHz in stereo. */
export async function renderSound(seconds: number, schedule: Clip["schedule"]): Promise<AudioBuffer> {
  const ac = new OfflineAudioContext(2, Math.ceil(48000 * seconds), 48000);
  const limiter = ac.createDynamicsCompressor();
  limiter.threshold.value = -3;
  limiter.ratio.value = 20;
  limiter.connect(ac.destination);
  schedule(ac, limiter, 0);
  return ac.startRendering();
}

/** For `bun run video`: the window is the canvas, and the tool steps through it frame by frame. */
export function RenderPlay({ seconds, scene, schedule, canvas, pictures, files }: Clip & { pictures: readonly string[]; files?: VideoRenderApi["files"] }) {
  const [t, setT] = useState(0);
  const clip = useRef({ seconds, schedule, pictures, files });
  useEffect(() => {
    const { seconds, schedule, pictures, files } = clip.current;
    const api: VideoRenderApi = {
      seconds,
      seek: async (second) => {
        await decodePictures(pictures);
        flushSync(() => setT(second));
        await nextPaint();
      },
      sound: async () => {
        const bytes = wavBytes(await renderSound(seconds, schedule));
        let text = "";
        for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        return btoa(text);
      },
      files,
    };
    (window as unknown as { __video?: VideoRenderApi }).__video = api;
  }, []);
  return (
    <div className="vi-render">
      <Fitted canvas={canvas}>{scene(t)}</Fitted>
    </div>
  );
}
