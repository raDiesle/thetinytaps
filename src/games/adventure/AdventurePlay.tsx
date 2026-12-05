import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { ControlIcon } from "@/components/ControlIcon";
import { GameEnd, type NextLevel } from "@/components/GameEnd";
import type { TargetLanguage, TargetLanguageId } from "@/content/targetLanguages";
import { useNoBackgroundMusic } from "@/lib/backgroundMusic";
import type { CommonSettings } from "@/lib/common";
import { useDevice } from "@/lib/device";
import { useAppLanguage, useT } from "@/lib/language";
import { afterPageMotion } from "@/lib/pageMotion";
import { playChime, playDing, playDrum, playKnock, playPop, playRecorded, playRumble, playTwinkle, playWhoosh, softly } from "@/lib/sfx";
import { loadRealSounds, playMeow, playSplash, playTweet } from "@/lib/realSounds";
import { noPointerClick } from "@/lib/press";
import { GO_ON, PAUSE, SPACE_OR_TAP_TO_GO_ON, TAP_TO_GO_ON } from "@/lib/sharedTexts";
import { spaced } from "@/lib/spacing";
import { screenTap } from "@/lib/tapGuard";
import { useWakeLock } from "@/lib/wakeLock";
import { clock } from "./clock";
import { partPlayed, phaseState, routeBounds, routeGrid, routePhase } from "./routeGrid";
import { movement } from "./library/movements";
import { type Cue, firstLanguage, type Story, type StoryFrame, storyTitle } from "./stories/story";
import { Music } from "./three/music";
import { StoryPlayer } from "./three/player";
import { Silhouette } from "./three/silhouette";
import { hush, loadVoice, say } from "./voice";
import "./adventure.css";
import { PROD } from "@/lib/buildInfo";
import { useStepAddress } from "@/lib/stepAddress";

/** How loud Kiki's chirp is against the other sounds (user feedback, 29 November 2026: far too loud, and too often). */
const TWEET_VOLUME = 0.3;
/** Kiki chirps at most this often, however many moments of a story ask for it. */
const TWEET_GAP_MS = 12_000;
const tweetGap = spaced(TWEET_GAP_MS);

/** Kiki's chirp: the recorded bird, softly, and never again within TWEET_GAP_MS; silent while the recording loads. */
function playKikiTweet() {
  if (tweetGap.pass()) playRecorded("tweet", () => {}, TWEET_VOLUME);
}

const CUES: Record<Cue, () => void> = {
  splash: playSplash,
  whoosh: playWhoosh,
  rumble: playRumble,
  chime: playChime,
  sparkle: playTwinkle,
  pop: playPop,
  knock: () => playKnock(),
  tweet: playKikiTweet,
  // About 12 dB under the full chirp, under Kiki's too: at full loudness with each beat it covered the drums, on a phone
  // wholly (November 2026), and still came too loud and too often (29 November 2026).
  startle: () => softly(0.25, playTweet),
  drum: playDrum,
  bell: playDing,
  meow: playMeow,
};

const smooth = (k: number) => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};

/** How much the outline shows: it comes in when Tapsi starts to show the movement and goes with the praise. */
const outlineShown = (f: StoryFrame) => smooth((f.act + f.demo + 0.8) / 0.8) * (1 - smooth(f.praise / 0.8));

/** What step `i` is called on the route, for grown-ups in the app language: the story's translation, else its own name. */
function stepName(story: Story, i: number, language: TargetLanguageId) {
  const step = story.sequence.steps[i];
  return story.translations?.[language]?.steps[i]?.name ?? step.name ?? movement(step.movement).name;
}

/**
 * What happens in step `i`, for screen readers: in the app language Tapsi's first line there; for a German player of a
 * German story the library's description of the step (`story` is already the one said in the language played).
 */
function stepScene(story: Story, i: number, language: TargetLanguageId) {
  const own = language === firstLanguage(story) ? undefined : story.translations?.[language]?.steps[i];
  if (own) return own.situation ?? own.instruction;
  if (firstLanguage(story) === "de" && language === "de") return story.sequence.steps[i].situation;
  return story.lines[i].situation ?? story.lines[i].instruction;
}

/**
 * A 3D movement story: the fox Tapsi shows each movement and the child does
 * it along in front of the screen; the world answers on its own time. Nobody
 * has to tap, and nothing has to be read – Tapsi says everything. A tap anywhere
 * on the picture pauses (and a tap on the pause screen goes on); grown-ups also
 * pause with the paper disc under the route and jump to a step by tapping or
 * sliding along the route on the strip at the left edge, or with the keys (arrows
 * jump, Space pauses) – the same strip as Zähne putzen's.
 */
export function AdventurePlay({
  story,
  storyId,
  language,
  settings,
  next,
}: {
  story: Story;
  /** The story's id in `STORIES`, for its trophy at the end. */
  storyId: string;
  language: TargetLanguage;
  settings: CommonSettings;
  /** The story „Weiter“ starts at the end; none where only one story can be played. */
  next?: NextLevel;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<StoryPlayer | null>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  // The story's step on screen, from 1, in the address (stepAddress.ts).
  useStepAddress(step + 1);
  // Which part of the route plays: a step's pause or the step itself (`routePhase`), set only when it changes.
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const musicRef = useRef<Music | null>(null);
  const t = useT();
  const app = useAppLanguage();
  const { touchOnly } = useDevice();
  const steps = story.sequence.steps.length;
  // The route's columns follow its height: as many as keep each step big enough to read (`routeGrid`).
  const routeRef = useRef<HTMLOListElement>(null);
  const [grid, setGrid] = useState({ cols: 1, rows: steps });
  useEffect(() => {
    const route = routeRef.current;
    if (!route) return;
    const fit = () => {
      const next = routeGrid(steps, route.clientHeight);
      setGrid((now) => (now.cols === next.cols && now.rows === next.rows ? now : next));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(route);
    return () => observer.disconnect();
  }, [steps]);

  useWakeLock(!ended && !paused);
  // The story has its own music, which the stop dance needs to control.
  useNoBackgroundMusic();
  useEffect(() => loadRealSounds([playSplash, playTweet, playMeow]), []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const music = new Music();
    musicRef.current = music;
    const silhouette = new Silhouette();
    outlineRef.current?.append(silhouette.svg);
    let player: StoryPlayer;
    // How far the story is, for grown-ups: written straight into the route's grooves and the time, never through React,
    // since it changes in every frame – each groove's fill by a transform, and only where its share changed (the one
    // playing now, or all of them after a jump), the time only when its second changes.
    const bounds = routeBounds(story);
    const fills = [...(routeRef.current?.querySelectorAll<HTMLElement>(".adventure-groove > span") ?? [])];
    const shownFill = fills.map(() => -1);
    let shownClock = "";
    let shownPhase = -1;
    const showTime = (time: number) => {
      fills.forEach((fill, part) => {
        const played = Math.round(partPlayed(bounds, part, time) * 200) / 200;
        if (played === shownFill[part]) return;
        shownFill[part] = played;
        fill.style.transform = `scaleY(${played})`;
      });
      const left = clock(player.duration - time);
      if (left !== shownClock && leftRef.current) {
        shownClock = left;
        leftRef.current.textContent = left;
      }
    };
    try {
      player = new StoryPlayer(canvas, story, {
        onLine(text, kind, at) {
          // A new step starts fresh; within a step, lines wait for each other.
          say(text, language, { queue: kind !== "situation" && !(kind === "instruction" && !story.lines[at].situation) });
        },
        onStep(at) {
          setStep(at);
          setEnded(false);
          music.energy = story.sequence.steps[at].energy;
        },
        onFlash(amount) {
          if (flashRef.current) flashRef.current.style.opacity = String(amount);
        },
        onQuiet(quiet) {
          music.hush(quiet);
        },
        onCue(cue) {
          CUES[cue]();
        },
        onEnd() {
          setEnded(true);
        },
        onPose(pose, frame, view) {
          showTime(frame.time);
          const now = routePhase(frame);
          if (now !== shownPhase) {
            shownPhase = now;
            setPhase(now);
          }
          const box = outlineRef.current;
          if (!box) return;
          const shown = outlineShown(frame);
          box.style.opacity = String(shown);
          if (shown > 0) silhouette.update(pose, view);
        },
      });
    } catch {
      // No WebGL (very old device or switched off).
      setFailed(true);
      return;
    }
    const voiceReady = loadVoice(story, language);
    playerRef.current = player;
    // For trying out scenes in the browser console: __adventure.seek(90)
    if (!PROD) Object.assign(window, { __adventure: player });
    const fit = () => player.resize(canvas.clientWidth, canvas.clientHeight);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    // The first picture is drawn at once, but the story and its music start only once the page has turned (pageMotion.ts)
    // and Tapsi's first lines are loaded (the paw track meanwhile), so the first one comes with the start.
    const paused = player.paused;
    player.paused = true;
    player.start();
    let alive = true;
    const go = afterPageMotion(() =>
      voiceReady().then(() => {
        if (!alive) return;
        player.paused = paused;
        if (settings.music) music.start();
      }),
    );
    return () => {
      alive = false;
      go();
      observer.disconnect();
      music.stop();
      hush();
      player.dispose();
      silhouette.svg.remove();
      playerRef.current = null;
      musicRef.current = null;
    };
    // The story is built once; changing settings mid-play is not possible anyway.
  }, [story]);

  const togglePause = () => {
    const player = playerRef.current;
    if (!player) return;
    // A child's hand often lands twice: the second tap must not undo the first one's pause.
    if (!screenTap()) return;
    player.paused = !player.paused;
    setPaused(player.paused);
    if (player.paused) {
      hush();
      musicRef.current?.stop();
    } else if (settingsRef.current.music) {
      musicRef.current?.start();
    }
  };

  /** Jumps to a step (-1 is the opening); what was being said stops, the step's first line comes again. */
  const jump = (to: (player: StoryPlayer) => void) => {
    const player = playerRef.current;
    if (!player) return;
    hush();
    to(player);
  };

  /** The step a finger sliding along the route jumped to last. */
  const slid = useRef<number | null>(null);

  const keys = useRef({ togglePause, jump });
  keys.current = { togglePause, jump };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") keys.current.jump((p) => p.skip(1));
      else if (e.key === "ArrowLeft") keys.current.jump((p) => p.skip(-1));
      else if (e.key === " ") {
        e.preventDefault();
        keys.current.togglePause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const again = () => {
    playerRef.current?.restart();
    setEnded(false);
  };

  if (failed) {
    return (
      <div className="adventure adventure-failed">
        <p>
          {t({
            de: "Dieses Gerät kann die 3D-Bilder leider nicht zeigen.",
            en: "Sorry, this device can't show the 3D pictures.",
            zh: "抱歉，这台设备无法显示 3D 画面。",
            hi: "माफ़ कीजिए, यह डिवाइस 3D तस्वीरें नहीं दिखा सकता।",
            es: "Lo sentimos, este dispositivo no puede mostrar las imágenes en 3D.",
            ar: "عذرًا، لا يستطيع هذا الجهاز عرض الصور ثلاثية الأبعاد.",
            ru: "К сожалению, это устройство не может показать 3D-картинки.",
          })}
        </p>
      </div>
    );
  }

  const scene = stepScene(story, step, app.id);

  /** The step under a finger or mouse on the route, if any. */
  const stepUnder = (e: PointerEvent) => {
    const at = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-step]");
    return at && routeRef.current?.contains(at) ? Number(at.dataset.step) : null;
  };
  // A press on a step jumps to its start, its pause, and sliding along the route jumps on from step to step, like
  // Zähne putzen's bar; the step jumped to last is not jumped to again while the finger rests on it.
  const slide = (e: PointerEvent, first: boolean) => {
    const at = stepUnder(e);
    if (at === null || (!first && at === slid.current)) return;
    slid.current = at;
    jump((p) => p.jump(at));
  };

  return (
    <div className="adventure">
      {/* A tap on the picture pauses (user request, November 2026); the pause screen over it goes on. */}
      <canvas
        ref={canvasRef}
        className="adventure-canvas"
        onPointerDown={(e) => {
          if (e.button === 0 && !ended && !paused) togglePause();
        }}
      />
      <div ref={flashRef} className="adventure-flash" aria-hidden />
      <div ref={outlineRef} className="adventure-outline" aria-hidden />
      {/* Over the picture, under the strip, so a grown-up can still jump while paused – as in Zähne putzen. */}
      {paused && (
        <button type="button" className="adventure-paused" onClick={togglePause}>
          <span className="adventure-paused-icon" aria-hidden>
            <ControlIcon kind="pause" className="adventure-button-icon" />
          </span>
          {t(PAUSE)}
          <small>{t(touchOnly ? TAP_TO_GO_ON : SPACE_OR_TAP_TO_GO_ON)}</small>
        </button>
      )}
      {/* The grown-ups' strip along the left edge, Zähne putzen's (user request, December 2026): the route on top, pause
          and the time still to come side by side under it. Hidden at the end, where GameEnd takes the picture's foot. */}
      <div className="adventure-controls" hidden={ended}>
        {/* The way through the story, top to bottom: each step its number beside its two grooves, its pause over the
            step itself, each filled as it plays. */}
        <ol
          ref={routeRef}
          className="adventure-route"
          aria-label={storyTitle(story, app.id)}
          style={{ "--cols": grid.cols, "--rows": grid.rows } as CSSProperties}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            slide(e, true);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) slide(e, false);
          }}
        >
          {story.sequence.steps.map((_, i) => {
            const name = `${i + 1}. ${stepName(story, i, app.id)}`;
            const now = phase === 2 * i || phase === 2 * i + 1;
            const state = phase > 2 * i + 1 ? "done" : now ? "now" : "next";
            return (
              <li key={i} data-step={i} aria-current={now ? "step" : undefined}>
                <button type="button" className={state} title={name} aria-label={name} onClick={noPointerClick(() => jump((p) => p.jump(i)))}>
                  <span className="adventure-route-number" aria-hidden>
                    {i + 1}
                  </span>
                  <span className="adventure-route-lane" aria-hidden>
                    {/* Nothing to do: travelling there and Tapsi showing the movement. */}
                    <span className={`adventure-groove pause ${phaseState(2 * i, phase)}`}>
                      <span />
                    </span>
                    {/* The child moves along. */}
                    <span className={`adventure-groove act ${phaseState(2 * i + 1, phase)}`}>
                      <span />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <button type="button" className="adventure-button adventure-pause" onClick={togglePause} aria-label={paused ? t(GO_ON) : t(PAUSE)}>
          <ControlIcon kind={paused ? "play" : "pause"} className="adventure-button-icon" />
        </button>
        {/* The time still to come, the story's opening included; its box as wide as the widest time („0:00“). */}
        <span
          ref={leftRef}
          className="adventure-time"
          aria-label={t({
            de: "Restzeit",
            en: "Time left",
            zh: "剩余时间",
            hi: "बाकी समय",
            es: "Tiempo restante",
            ar: "الوقت المتبقي",
            ru: "Осталось времени",
          })}
        />
      </div>
      {ended && <GameEnd level={storyId} onAgain={again} next={next} />}
      <p className="adventure-sr-only">{scene}</p>
    </div>
  );
}
