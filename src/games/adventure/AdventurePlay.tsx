import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { GameEnd, type NextLevel } from "@/components/GameEnd";
import type { TargetLanguage, TargetLanguageId } from "@/content/targetLanguages";
import { useNoBackgroundMusic } from "@/lib/backgroundMusic";
import type { CommonSettings } from "@/lib/common";
import { useAppLanguage, useT } from "@/lib/language";
import { afterPageMotion } from "@/lib/pageMotion";
import { playChime, playDing, playDrum, playKnock, playPop, playRecorded, playRumble, playTwinkle, playWhoosh, softly } from "@/lib/sfx";
import { loadRealSounds, playMeow, playSplash, playTweet } from "@/lib/realSounds";
import { spaced } from "@/lib/spacing";
import { screenTap } from "@/lib/tapGuard";
import { useWakeLock } from "@/lib/wakeLock";
import { clock } from "./clock";
import { routeGrid } from "./routeGrid";
import { movement } from "./library/movements";
import { type Cue, firstLanguage, type Story, type StoryFrame, storyTitle } from "./stories/story";
import type { Pose } from "./three/guide";
import { Music } from "./three/music";
import { StoryPlayer } from "./three/player";
import { routePoses } from "./three/routePoses";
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

/** What a route's picture shows of the figure (viewBox units): the body with its arms up or out, without the room the dancer's box keeps for jumps. */
const ROUTE_VIEW = "-0.82 -1.86 1.64 1.96";

/** A step's picture on the route: the dark child figure, drawn once in the pose its movement is plainest in (`routePoses`). */
function RoutePose({ pose }: { pose: Pose }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const figure = new Silhouette();
    // Seen from behind like the fox most of the story, so left is left.
    figure.update(pose, Math.PI);
    figure.svg.setAttribute("viewBox", ROUTE_VIEW);
    ref.current?.append(figure.svg);
    return () => figure.svg.remove();
  }, [pose]);
  return <span ref={ref} className="adventure-route-pose" aria-hidden />;
}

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
 * on the picture pauses (and a tap on the big ▶ goes on); grown-ups also pause and
 * jump between steps with the buttons in the corner, by tapping a picture on the
 * route, or with the keys (arrows jump, Space pauses).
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
  const playedRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  // The story's step on screen, from 1, in the address (stepAddress.ts).
  useStepAddress(step + 1);
  const [pointing, setPointing] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const musicRef = useRef<Music | null>(null);
  const t = useT();
  const app = useAppLanguage();
  const steps = story.sequence.steps.length;
  // The route's columns follow its height: as many as keep each picture big enough to see the pose (`routeGrid`).
  const routeRef = useRef<HTMLOListElement>(null);
  const [grid, setGrid] = useState({ cols: 1, rows: steps, shown: false });
  useEffect(() => {
    const route = routeRef.current;
    if (!route) return;
    const fit = () => {
      // Hidden on a phone (no height): its figures aren't drawn at all there.
      const next = { ...routeGrid(steps, route.clientHeight), shown: route.clientHeight > 0 };
      setGrid((now) => (now.cols === next.cols && now.rows === next.rows && now.shown === next.shown ? now : next));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(route);
    return () => observer.disconnect();
  }, [steps]);
  const poses = useMemo(() => (grid.shown ? routePoses(story) : null), [grid.shown, story]);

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
    // How far the story is, for grown-ups: written straight into the bar and the number, never through React, since it
    // changes in every frame – the bar by a transform (no repaint), the number only when its second changes.
    let shownPart = -1;
    let shownClock = "";
    const showTime = (time: number) => {
      const total = player.duration;
      const part = Math.round(Math.min(1, Math.max(0, time / total)) * 1000) / 1000;
      if (part !== shownPart && playedRef.current) {
        shownPart = part;
        playedRef.current.style.transform = `scaleX(${part})`;
      }
      const left = `−${clock(total - time)}`;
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
        onPointing: setPointing,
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
  const back = t({ de: "Zurück", en: "Back", zh: "后退", hi: "पीछे", es: "Atrás", ar: "رجوع", ru: "Назад" });
  const forward = t({ de: "Vor", en: "Forward", zh: "前进", hi: "आगे", es: "Adelante", ar: "تقدّم", ru: "Вперёд" });
  const resume = t({ de: "Weiter", en: "Go on", zh: "继续", hi: "जारी रखें", es: "Seguir", ar: "متابعة", ru: "Дальше" });
  const pause = t({ de: "Pause", en: "Pause", zh: "暂停", hi: "रुकें", es: "Pausa", ar: "إيقاف مؤقت", ru: "Пауза" });
  const space = t({ de: "Leertaste", en: "Space", zh: "空格键", hi: "स्पेस", es: "Espacio", ar: "مسافة", ru: "Пробел" });

  return (
    <div className="adventure">
      {/* A tap on the picture pauses (user request, November 2026); the ▶ over it goes on. */}
      <canvas
        ref={canvasRef}
        className="adventure-canvas"
        onPointerDown={(e) => {
          if (e.button === 0 && !ended && !paused) togglePause();
        }}
      />
      <div ref={flashRef} className="adventure-flash" aria-hidden />
      <div ref={outlineRef} className="adventure-outline" aria-hidden />
      {/* The way through the story along the left edge, top to bottom: each step the dark figure in its movement's pose. */}
      <ol
        ref={routeRef}
        className="adventure-route"
        aria-label={storyTitle(story, app.id)}
        style={{ "--cols": grid.cols, "--rows": grid.rows } as CSSProperties}
      >
        {story.sequence.steps.map((_, i) => (
          <li key={i} className={pointing !== null ? (i === pointing ? "now" : "") : i < step ? "done" : i === step ? "now" : ""}>
            <button type="button" title={stepName(story, i, app.id)} aria-label={stepName(story, i, app.id)} onClick={() => jump((p) => p.jump(i))}>
              {poses && <RoutePose pose={poses[i]} />}
            </button>
          </li>
        ))}
      </ol>
      {/* How far the story is: the bar filled as far as it has played, the time still to come beside it. For grown-ups, small. */}
      <div className="adventure-time" hidden={ended} aria-hidden>
        <div className="adventure-time-bar">
          <div ref={playedRef} className="adventure-time-played" />
        </div>
        <span ref={leftRef} className="adventure-time-left" />
      </div>
      <div className="adventure-controls">
        <button type="button" onClick={() => jump((p) => p.skip(-1))} aria-label={back} title={`${back} (←)`}>
          ⏮
        </button>
        <button type="button" onClick={togglePause} aria-label={paused ? resume : pause} title={`${paused ? resume : pause} (${space})`}>
          {paused ? "▶" : "⏸"}
        </button>
        <button type="button" onClick={() => jump((p) => p.skip(1))} aria-label={forward} title={`${forward} (→)`}>
          ⏭
        </button>
      </div>
      {paused && (
        <button type="button" className="adventure-paused" onClick={togglePause} aria-label={resume}>
          ▶
        </button>
      )}
      {ended && <GameEnd level={storyId} onAgain={again} next={next} />}
      <p className="adventure-sr-only">{scene}</p>
    </div>
  );
}
