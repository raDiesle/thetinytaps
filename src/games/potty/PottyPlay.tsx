import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { ControlIcon } from "@/components/ControlIcon";
import { FeedbackLayer, useTapFeedback } from "@/components/TapFeedback";
import { GameEnd } from "@/components/GameEnd";
import { useNoBackgroundMusic } from "@/lib/backgroundMusic";
import { useDevice } from "@/lib/device";
import { useAppLanguage, useT } from "@/lib/language";
import { GO_ON, PAUSE, SPACE_OR_TAP_TO_GO_ON, TAP_TO_GO_ON } from "@/lib/sharedTexts";
import { noPointerClick } from "@/lib/press";
import { hush, voiceQuiet } from "@/lib/voice";
import { afterPageMotion, usePageStill } from "@/lib/pageMotion";
// Taps this soon after a step began only ripple, so a double tap doesn't skip a step: the app's one value for it.
import { TAP_GUARD_MS } from "@/lib/tapGuard";
import {
  playBoing,
  playChime,
  playDrops,
  playFlush,
  playGlug,
  playKnock,
  playMelody,
  playMunch,
  playPlop,
  playPop,
  playRandomNote,
  playRip,
  playRumble,
  playScrub,
  playSplash,
  playTrickle,
  playTwinkle,
  playWhoosh,
  loadRecordings,
  recorded,
} from "@/lib/sfx";
import { loadRealSounds, playGiggle } from "@/lib/realSounds";
import {
  asksWhatWasSaid,
  expectedWent,
  type Need,
  picturesFor,
  POTTY_TEXTS,
  SAID,
  type Said,
  SCENE_MS,
  scenePicture,
  SIT_GUARD_MS,
  scenesFor,
  type StepId,
  STEPS,
  storyFor,
  symbolsFor,
  symbolsOf,
  TAPSI,
  THOUGHT_FRAME_MS,
  WAIT_SCENE_MS,
  type WaitScene,
  type Went,
} from "./content";
import { CALL_PICTURE, CallBubble } from "./CallBubble";
import { framesFor, preloadImages } from "./images";
import { addStar, loadStars, saveStars, type StarLog } from "./stars";
import { MOVE_MS, StoryPicture } from "./StoryPicture";
import { StepArrow, StripSymbol } from "./StripSymbol";
import { pottyVoice } from "./voice";
import { WaitClock } from "./WaitClock";
import { WaitMouse } from "./WaitMouse";
import { WeekStars } from "./WeekStars";
import { useWaitingMusic, type WaitPasses } from "./waitMusic";
import { useStepAddress } from "@/lib/stepAddress";

const flush = recorded("flush", playFlush);
const splash = recorded("splash", playSplash);
const scrub = recorded("scrub", playScrub);
const munch = recorded("munch", playMunch);
const cheer = recorded("cheer", playMelody);
const partyHorn = recorded("partyhorn", playPop);

/** Where the story is: at a step, or sitting and thinking of a waiting scene. */
interface At {
  /** Index in STEPS. */
  step: number;
  /** While sitting: the scene in the thought bubble (an index into scenesFor), -1 before the first one. */
  scene: number;
  /** Nothing came on the potty: the story goes on with `NOTHING_STEPS`. */
  nothing: boolean;
}

/** The story opens on Tapsi eating and drinking, played at once (its line and sounds) when the game opens. */
const START: At = { step: 0, scene: -1, nothing: false };

const NEEDS: Need[] = ["pipi", "kaka"];
const DONE = STEPS.findIndex((s) => s.id === "done");
const SIT = STEPS.findIndex((s) => s.id === "sit");
/** A video's story ends with the party: no week's stars (`stars` is the step after it). */
const PARTY = STEPS.findIndex((s) => s.id === "party");

/** In a video, how long each step stays after its line is said and its movement played, so the picture can be looked at. */
export const VIDEO_LOOK_MS = 1600;
/** In a video, how long the party stays after its line, before the recording ends. */
export const VIDEO_TAIL_MS = 3000;
/** How often a video checks whether the voice is quiet, to go on. */
const VIDEO_CHECK_MS = 100;

/**
 * The story played for a YouTube video (`PottyVideo`, idea Y-21): the picture alone – no row of steps, no buttons, no
 * pause, no week's stars, no `GameEnd` – and nothing kept. What a grown-up taps in the game is fixed before: what Tapsi
 * needs, what comes, and how many passes of the waiting song Tapsi sits.
 */
export interface PottyVideoRun {
  /** What Tapsi needs, said from the first step on (the game only learns it while Tapsi calls). */
  said: Went;
  /** What is in the potty at the end, or `nothing`: the other story, „Heute kommt nichts. Macht nichts!“ (idea Y-24). */
  came: Need | "nothing";
  /** How many whole passes of the waiting song Tapsi sits (`WaitPasses`). */
  passes: number;
  /**
   * Only the sitting (idea Y-23): the video starts as Tapsi sits down and ends with the last pass of the waiting song,
   * a „potty song“ to leave running while the child sits on the real potty.
   */
  sittingOnly?: boolean;
  /** The party (or Tapsi playing, when nothing came) is over: the video ends. */
  onFinished: () => void;
  /** A step begins, for the video's chapter marks. */
  onStep?: (id: StepId) => void;
  /** A thought comes into the bubble while Tapsi sits, for the chapter marks of a sitting-only video. */
  onThought?: (scene: WaitScene) => void;
}

/** What `begin` plays a step with, when it is not what is picked now. */
interface Begin {
  /** What the ✓ chose. */
  came?: Went | null;
  /** What the child said, when it was just picked. */
  said?: Said;
  /** Whether nothing came (the other story). */
  nothing?: boolean;
  /** The step's words wait for what is being said (what the child said, just picked). */
  queue?: boolean;
}

/** Loads the story's real recordings (flushing, washing, cheering …), so even the first sound of each is real – for a video ahead of time. */
export function preloadPottySounds() {
  loadRecordings(["flush", "splash", "scrub", "munch", "cheer", "partyhorn"]);
  loadRealSounds([playGiggle]);
}

/** A sound of a step: `play` at `at` ms after the step began. */
export interface StepSound {
  at: number;
  play: () => void;
}

/**
 * What a step sounds like, in ms after it began – the game plays these as it begins a step, and the rendered video
 * (`src/video/toepfchen/`) lays the very same onto its time line, so a new sound is heard in both. `said` is what the
 * child said, `came` what the ✓ chose, `moves` whether the step plays its movement first, `star` whether a new star pops in.
 */
export function stepSounds(id: StepId, { said, came, moves, star }: { said: Said; came: Went | null; moves: boolean; star: boolean }): StepSound[] {
  const at = (ms: number, play: () => void): StepSound => ({ at: ms, play });
  switch (id) {
    case "eat":
      // In time with the pictures: eating first, drinking when its picture comes.
      return [at(0, munch), at(1800, playGlug)];
    case "need":
      return [
        ...(said !== "kaka" ? [at(0, playBoing), at(500, playDrops)] : []),
        ...(said !== "pipi" ? [at(said === "kaka" ? 0 : 900, playRumble), at(said === "kaka" ? 700 : 1300, playRumble)] : []),
      ];
    case "call":
      return [at(0, playChime)];
    case "go":
      // Footsteps into the bathroom.
      return Array.from({ length: Math.ceil(1500 / 320) }, (_, k) => at(k * 320, () => playKnock((k * 320) % 640 ? 380 : 440)));
    case "down":
      return [at(moves ? 700 : 0, playWhoosh)];
    // Sitting starts the waiting song, which plays alone: no plop over its first bars, no line.
    case "done":
      return [...(came !== "kaka" ? [at(0, playTrickle)] : []), ...(came !== "pipi" ? [at(came === "both" ? 500 : 0, playPlop)] : []), at(900, cheer)];
    case "wipe":
      return [at(300, playRip), at(1000, playGiggle)];
    case "up":
      return [at(0, playBoing), at(500, playWhoosh)];
    case "flush":
      return [at(200, flush)];
    case "wash":
      return [at(0, splash), at(900, scrub)];
    case "party":
      return [at(0, cheer), at(300, partyHorn)];
    case "stars":
      // In time with the new star popping in.
      return star ? [at(900, playTwinkle)] : [];
    case "play":
      // Mama and Papa knock at the open door before they ask.
      return [at(0, () => playKnock(440)), at(260, () => playKnock(440)), at(1200, playGiggle)];
    default:
      return [];
  }
}

/** The recordings the story's sounds play (`recorded`), for a video to load before it lays them down. */
export const POTTY_RECORDINGS = ["flush", "splash", "scrub", "munch", "cheer", "partyhorn", "laugh"];

/**
 * The story played for the parents' video (`ParentsVideo`, idea Y-29): a grown-up's drawn hand taps through it, so it
 * keeps nothing and ends on the week's stars – no star saved, no `GameEnd` (no trophy, no game counted), no step in the
 * address – and a click of the one recording goes nowhere.
 */
export interface PottyDemo {
  /** The week shown at the end instead of the stored one; this round's star is added to it, never saved. */
  stars: StarLog;
}

/**
 * „Aufs Töpfchen“ (H-06): Tapsi eats, drinks, has to go, calls Mama and Papa and goes to the potty. Any tap or key goes on, a few
 * steps by themselves (`Step.auto`); while sitting a tap brings the next thought. What it has to do is what the child said,
 * picked by a grown-up while Tapsi calls (unknown until then); what came – or that nothing came – is chosen at the ✓.
 */
export function PottyPlay({ video, demo }: { video?: PottyVideoRun; demo?: PottyDemo } = {}) {
  const language = useAppLanguage();
  const t = useT();
  const texts = t(POTTY_TEXTS);
  const [said, setSaid] = useState<Said>(video?.said ?? "unsure");
  /** What really came, chosen at the ✓; null before. */
  const [went, setWent] = useState<Went | null>(null);
  const scenes = useMemo(() => scenesFor(said), [said]);
  const [at, setAt] = useState<At>(START);
  // The step on screen in the address by its name (stepAddress.ts); the bubble's scenes while sitting are no steps.
  useStepAddress(video || demo ? undefined : STEPS[at.step].id);
  const [busy, setBusy] = useState(false);
  /**
   * The buttons for what the child said show in this step: only while calling, never again on the way.
   * They carry „Weiter“'s ▶ then, so there is no „Weiter“ beside them; a tap elsewhere goes on with nothing picked.
   */
  const [asking, setAsking] = useState(false);
  /** Bumped for every step and scene, so the overlays and the picture start again. */
  const [beat, setBeat] = useState(0);
  const { effects, ripple, glow } = useTapFeedback();
  const { touchOnly } = useDevice();
  /**
   * The waiting is paused (only while sitting, where things run by themselves: the song, the clock, the thoughts, the
   * mouse): a tap on the picture or the pause button pauses and goes on, as in Zähne putzen (user request, November 2026).
   */
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  // Refs as well as state: a quick second tap can come before React has rendered the first.
  const busyRef = useRef(false);
  const atRef = useRef<At>(START);
  /** What waits to happen later in this step (`later`), each as the function that cancels it. */
  const timers = useRef(new Set<() => void>());
  /** When the step began, for `TAP_GUARD_MS`. */
  const startedAt = useRef(0);
  /** A grown-up tapped a ✓ in this round: something really came, so the end brings a star. */
  const checked = useRef(false);
  /** This round's star is on the chart: one round, one star, also when the end is reached twice. */
  const starred = useRef(false);
  const [log, setLog] = useState<StarLog>(() => demo?.stars ?? loadStars());
  /** The star of this round pops in on the chart. */
  const [fresh, setFresh] = useState(false);

  /** Runs `run` `ms` after the step began – counted from when the page lies still, never while it turns (pageMotion.ts). */
  const later = useCallback((ms: number, run: () => void) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const cancel = () => {
      waiting();
      clearTimeout(timer);
      timers.current.delete(cancel);
    };
    const waiting = afterPageMotion(() => {
      timer = setTimeout(() => {
        timers.current.delete(cancel);
        run();
      }, ms);
    });
    timers.current.add(cancel);
  }, []);

  // The real recordings, loaded at once so even the first sound of each is real.
  useEffect(preloadPottySounds, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((cancel) => cancel());
  }, []);

  // The tap on the game's card started the story: its first step speaks and sounds like every other one (it was
  // silent until the first tap, so the eating line was never heard) – once the book lies open, never while it still
  // flies or its page turns (pageMotion.ts).
  const opened = useRef(false);
  const still = usePageStill();
  useEffect(() => {
    if (opened.current || !still) return;
    opened.current = true;
    begin(video?.sittingOnly ? SIT : 0, { came: null, said: video?.said ?? "unsure", nothing: false });
  });

  const story = storyFor(at.nothing);
  const step = story[at.step];
  const sitting = step.id === "sit";
  const last = at.step === story.length - 1;

  // The waiting song is part of sitting (like the brushing song), so it plays even with Töne or Musik off;
  // the background song waits meanwhile.
  useNoBackgroundMusic(sitting || !!video);
  // A video sits as many passes of the song as chosen, then the ✓ chosen before says what came.
  /** The video's end, through a ref, so the timers started for a step reach the page's newest one. */
  const onFinished = useRef(video?.onFinished);
  onFinished.current = video?.onFinished;
  // Sitting alone ends with the song; „nothing“ takes the other story.
  const passes = useMemo<WaitPasses | undefined>(
    () =>
      video && {
        passes: video.passes,
        onEnd: () => (video.sittingOnly ? onFinished.current?.() : video.came === "nothing" ? finishWithNothing() : finish(video.came)),
      },
    [video],
  );
  useWaitingMusic(sitting, paused, language.id, passes);

  // The next step's pictures load while this one plays, the thought bubble's once the animal sits.
  useEffect(() => {
    // After sitting both endings load, since either can come.
    const here = storyFor(at.nothing);
    const nexts = here[at.step]?.id === "sit" ? [STEPS[SIT + 1], ...storyFor(true).slice(SIT + 1)] : [here[at.step + 1]];
    const names = nexts.flatMap((s) => (s ? picturesFor(s, s.id === "done" ? "unsure" : (went ?? said)) : [])).map((p) => `${TAPSI.pictures}-${p}`);
    if (nexts.some((s) => s?.id === "call")) names.push(CALL_PICTURE);
    if (here[at.step]?.id === "down") names.push(...scenes.map((s) => `${TAPSI.pictures}-${scenePicture(s)}`));
    preloadImages(names);
  }, [at.step, at.nothing, said, went, scenes]);

  /** Says `text` from its ElevenLabs recording (a German one where it is not translated); `queue` waits for what is said. */
  const say = (text: string, queue = false) => pottyVoice.say(text, language.id, { queue });
  // Its few dozen lines are fetched as it starts, so none comes late (src/lib/voice.ts: `loadAll` only for so few).
  useEffect(() => pottyVoice.loadAll(language.id), [language.id]);
  const sound = (ms: number, play: () => void) => {
    later(ms, play);
  };

  const goTo = (next: At, ms: number) => {
    atRef.current = next;
    busyRef.current = true;
    setAt(next);
    setBusy(true);
    setBeat((b) => b + 1);
    later(ms, () => {
      busyRef.current = false;
      setBusy(false);
    });
  };

  /** Plays step `index`: its picture shows, its sounds and words come here. */
  const begin = (index: number, { came = went, said: saidNow = said, nothing = atRef.current.nothing, queue = false }: Begin = {}) => {
    const { id, ms, moves } = storyFor(nothing)[index];
    goTo({ step: index, scene: -1, nothing }, ms);
    video?.onStep?.(id);
    startedAt.current = performance.now();
    setPause(false);
    setAsking(!video && asksWhatWasSaid(id));
    const line = texts.steps[id](t(TAPSI.name), came ?? saidNow);
    // The end shows this week's stars, with a new one only when a ✓ said what really came in this round.
    const star = id === "stars" && checked.current && !starred.current;
    // Sitting is the waiting song's alone: no line of its own, and what the step before still said stops.
    if (id === "sit") hush();
    else if (star) say(texts.star, queue);
    else if (nothing && id === "wash") {
      say(texts.nothing, queue);
      say(line, true);
    } else say(line, queue);
    if (id === "stars") {
      if (star) {
        starred.current = true;
        const next = addStar(demo?.stars ?? loadStars(), new Date());
        if (!demo) saveStars(next);
        setLog(next);
        setFresh(true);
      } else setLog(demo?.stars ?? loadStars());
    }
    for (const cue of stepSounds(id, { said: saidNow, came, moves: !!moves, star })) sound(cue.at, cue.play);
  };

  /**
   * While sitting Tapsi thinks of the next thing, endlessly – the animal sits as long as it takes. It comes by itself
   * every few seconds, or at once on a tap, silently: the waiting song plays alone, with no sound and no voice over it
   * (both disturbed the user, who wants to listen to the song).
   */
  const nextScene = () => {
    const scene = (atRef.current.scene + 1) % scenes.length;
    goTo({ ...atRef.current, scene }, SCENE_MS);
    video?.onThought?.(scenes[scene]);
  };

  /** Pauses the waiting or goes on with it; pausing stops the voice mid-sentence, as in Zähne putzen. */
  const setPause = (on: boolean) => {
    if (pausedRef.current === on) return;
    pausedRef.current = on;
    setPaused(on);
    if (on) hush();
  };

  /**
   * A tap anywhere on the picture (not on a button): while sitting it pauses the waiting or goes on with it (as in Zähne
   * putzen), everywhere else it does what „Weiter“ does, also while the step's sounds still run (what the child said stays
   * as picked, unknown when nobody did). It only ripples at the end and right after a step began (a double tap; the tap
   * that sat down).
   */
  const act = (x?: number, y?: number) => {
    // In a video nothing on the picture answers a click: the recording must not change by chance.
    if (video) return;
    const { step: index, nothing } = atRef.current;
    const here = storyFor(nothing);
    const sittingNow = here[index].id === "sit";
    if (index >= here.length - 1 || performance.now() - startedAt.current < (sittingNow ? SIT_GUARD_MS : TAP_GUARD_MS)) {
      ripple(x, y);
      // While sitting the waiting song plays alone.
      if (!sittingNow) playRandomNote();
      return;
    }
    if (sittingNow) {
      ripple(x, y);
      setPause(!pausedRef.current);
    } else {
      playPop();
      jump(index + 1);
    }
  };

  // The story goes on by itself where nothing real has to happen (Step.auto), and the thoughts follow each other. Through a ref, so the timer started for a step runs with what was picked meanwhile.
  const goOn = useRef(() => {});
  goOn.current = () => {
    if (storyFor(atRef.current.nothing)[atRef.current.step].id === "sit") nextScene();
    else begin(atRef.current.step + 1);
  };
  // While paused the next thought waits; going on, it comes a whole thought's time later.
  useEffect(() => {
    const here = storyFor(at.nothing)[at.step];
    const ms = here.id === "sit" && at.scene >= 0 ? WAIT_SCENE_MS : here.auto;
    // A video goes on from every other step by itself (below), sitting ends after its passes of the song.
    if (ms === undefined || paused || (video && here.id !== "sit")) return;
    const timer = setTimeout(() => goOn.current(), ms);
    return () => clearTimeout(timer);
  }, [at, paused]);

  // A video goes on from each step once its picture has played its movement once, its line is said and it was looked at
  // a moment: where the game waits for a tap (`Step.nudge`), the video can't. After the party it ends.
  useEffect(() => {
    if (!video || !still || beat === 0) return;
    const story = storyFor(at.nothing);
    const here = story[at.step];
    if (here.id === "sit") return;
    /** The story ends with the party, or with Tapsi playing when nothing came. */
    const end = at.nothing ? story.length - 1 : PARTY;
    const shown = Math.max(here.ms, (here.moves ?? []).flatMap((p) => framesFor(`${TAPSI.pictures}-${p}`)).length * MOVE_MS);
    let timer: ReturnType<typeof setTimeout>;
    const quiet = () => {
      if (!voiceQuiet()) timer = setTimeout(quiet, VIDEO_CHECK_MS);
      else
        timer = setTimeout(
          () => {
            if (at.step >= end) onFinished.current?.();
            else begin(at.step + 1);
          },
          at.step >= end ? VIDEO_TAIL_MS : VIDEO_LOOK_MS,
        );
    };
    timer = setTimeout(quiet, shown);
    return () => clearTimeout(timer);
  }, [beat, still]);

  /** A button while calling: what the child said is kept, and the story goes on with it at once – the only way on there. */
  const pick = (choice: Went, e: PointerEvent) => {
    playPop();
    glow(e.clientX, e.clientY);
    setSaid(choice);
    stopTimers();
    // Said before the next step's words, which wait for it.
    say(texts.said[choice]);
    begin(atRef.current.step + 1, { came: null, said: choice, queue: true });
  };

  /** A ✓ while sitting: a grown-up says what is in the potty, and the story goes on with it. */
  const finish = (came: Went) => {
    checked.current = true;
    setWent(came);
    begin(atRef.current.step + 1, { came });
  };

  /** Nothing came: the other story, washing hands and then playing, until Mama and Papa ask again. */
  const finishWithNothing = () => {
    checked.current = false;
    setWent(null);
    begin(SIT + 1, { came: null, nothing: true });
  };

  /** Stops what the step before still had to play, so another one can begin at once. */
  const stopTimers = () => {
    for (const cancel of [...timers.current]) cancel();
    busyRef.current = false;
  };

  /**
   * A tap on the row of steps: the story jumps there at once, also while a step still plays. Before the
   * potty nothing has come yet; from „fertig“ on, what the child said came (both when nobody knew) unless a ✓ chose.
   * Back on the potty or before it, the usual story starts again, since nothing has been chosen there yet.
   */
  const jump = (index: number) => {
    stopTimers();
    const nothing = atRef.current.nothing && index > SIT;
    const came = nothing || index < DONE ? null : (went ?? expectedWent(said));
    if (came === null) checked.current = false;
    setWent(came);
    begin(index, { came, nothing });
  };

  /** „Weiter“: the next step at once, also while this one's sounds still play. */
  const next = (e: PointerEvent) => {
    e.stopPropagation();
    playPop();
    jump(atRef.current.step + 1);
  };

  useEffect(() => {
    // A video's keys belong to its page (Esc stops it); in the parents' video only the drawn hand plays.
    if (video || demo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.key === "Escape") return;
      // While sitting Enter is the ✓ for what the child said (pipi when it said both or nothing), Space pauses or goes
      // on (as in Zähne putzen), and every other key goes on when paused, else brings the next thought (silently).
      // Everywhere else every key is „Weiter“.
      const here = storyFor(atRef.current.nothing)[atRef.current.step];
      if (here?.id !== "sit") act();
      else if (performance.now() - startedAt.current < SIT_GUARD_MS) ripple();
      else if (e.key === "Enter") finish(expected ?? "pipi");
      else if (e.key === " ") {
        e.preventDefault();
        setPause(!pausedRef.current);
      } else if (pausedRef.current) setPause(false);
      else if (!busyRef.current) nextScene();
      else ripple();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  // While sitting the picture stays the same (its frames only clap): the thoughts come in the bubble, so nothing jumps.
  const pictures = picturesFor(step, went ?? said).map((p) => `${TAPSI.pictures}-${p}`);
  const moves = step.moves?.map((p) => `${TAPSI.pictures}-${p}`);
  const thought = sitting && at.scene >= 0 ? scenes[at.scene] : null;
  const thoughtPicture = thought ? `${TAPSI.pictures}-${scenePicture(thought)}` : "";
  // The picture before stays under the new one while it fades in, so pictures blend into each other.
  const [shown, setShown] = useState({ now: pictures, before: null as string[] | null });
  if (shown.now.join() !== pictures.join()) setShown({ now: pictures, before: shown.now });
  /** The ✓ with a yellow ring: what the child said, when that was one of the two. */
  const expected = said === "pipi" || said === "kaka" ? said : null;

  return (
    <div
      className={`potty-play pt-${went ?? said} pt-at-${step.id}${busy ? " busy" : ""}${sitting && paused ? " pt-on-hold" : ""}`}
      // In the video only the drawn hand taps (its events are not trusted): a click of the one recording goes nowhere.
      onPointerDown={(e: PointerEvent) => (demo && e.isTrusted ? undefined : act(e.clientX, e.clientY))}
    >
      {shown.before && <StoryPicture key={`before-${shown.before.join()}`} name={shown.before} moving={false} />}
      <StoryPicture
        key={pictures.join()}
        name={pictures}
        moves={moves}
        // A video goes on after the movement played once, so it never starts again only to be cut off.
        again={video ? undefined : step.again}
        moving={still && !paused}
        // The book opens on the first picture, already there: only the pictures after it fade in.
        className={beat > 1 ? "pt-picture pt-picture-new" : "pt-picture"}
      />

      {/* While sitting: everybody waits (a clock on the wall ticks), Tapsi thinks of things that help in a bubble. */}
      {sitting && <WaitClock />}
      {sitting && <WaitMouse paused={paused} />}
      {thought && (
        <div className="pt-think" aria-hidden>
          <div
            key={beat}
            className={`pt-think-scene${thought.focus ? " focused" : ""}`}
            style={thought.focus && ({ "--fx": thought.focus.x, "--fy": thought.focus.y, "--zoom": thought.focus.zoom } as CSSProperties)}
          >
            {framesFor(thoughtPicture).length > 0 ? (
              <StoryPicture name={thoughtPicture} moving={still && !paused} frameMs={THOUGHT_FRAME_MS} className="pt-think-picture" />
            ) : (
              <span className="pt-think-emoji">{thought.emoji}</span>
            )}
          </div>
        </div>
      )}
      {/* The end: this week's stars over the party picture. */}
      {step.id === "stars" && <WeekStars log={log} fresh={fresh} />}
      {/* „Mama! Papa!“: a speech bubble with the potty, without words. */}
      {step.id === "call" && <CallBubble />}

      {/* The pause screen while sitting, under the buttons; a tap on it goes on (act). */}
      {sitting && paused && (
        <div className="pt-paused">
          <span className="pt-paused-icon" aria-hidden>
            <ControlIcon kind="pause" className="pt-pause-icon" />
          </span>
          {t(PAUSE)}
          <small>{t(touchOnly || demo ? TAP_TO_GO_ON : SPACE_OR_TAP_TO_GO_ON)}</small>
        </div>
      )}

      {/* Only for grown-ups, so small and calm in the corner next to the row of steps: the child looks at the story.
          A video shows only the picture. */}
      {!video && (
        <div className="pt-bottom">
          {/* Every step in the row jumps there. Plain buttons, not grown tap areas: only a tap right on one jumps,
            one next to the row goes on with the story, and the buttons next to it keep their reach. */}
          <ol className="pt-steps">
            {story.map((s, i) => (
              <li key={s.id} className={i < at.step ? "done" : i === at.step ? "now" : undefined}>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    jump(i);
                  }}
                >
                  <span className="pt-step-symbols">
                    {symbolsFor(s, i >= DONE ? (went ?? said) : said).map((name) => (
                      <StripSymbol key={name} name={name} />
                    ))}
                  </span>
                  {s.arrow && <StepArrow way={s.arrow} />}
                </button>
              </li>
            ))}
          </ol>

          <div className="pt-grown">
            {/* What the child said: one choice of three, each going on at once, so each carries „Weiter“'s ▶ and they
              call for attention like „Weiter“ does elsewhere. */}
            {asking && (
              <div className="pt-choice pt-ask" role="group" aria-label={texts.askSaid}>
                <span className="pt-choice-label">{texts.askSaid}</span>
                <div className="pt-choice-buttons">
                  {SAID.map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      className={`pt-said${choice === said ? " picked" : ""}`}
                      data-tap
                      aria-label={texts.said[choice]}
                      aria-pressed={choice === said}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        pick(choice, e);
                      }}
                    >
                      <span className="pt-tile-symbols">
                        {symbolsOf(choice).map((name) => (
                          <StripSymbol key={name} name={name} />
                        ))}
                      </span>
                      <span className="pt-said-next">▶</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* A ✓ for pipi and one for kaka, since what comes may not be what the child said: a grown-up taps what is in
              the potty (for both, either one: the user wanted only the two). */}
            {/* Pause or go on, as in Zähne putzen: only while sitting, where things run by themselves. */}
            {sitting && (
              <button
                type="button"
                className="pt-pause"
                aria-label={paused ? t(GO_ON) : t(PAUSE)}
                aria-pressed={paused}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setPause(!pausedRef.current);
                }}
                onClick={noPointerClick(() => setPause(!pausedRef.current))}
              >
                <ControlIcon kind={paused ? "play" : "pause"} className="pt-pause-icon" />
              </button>
            )}
            {sitting && (
              <div className="pt-choice" role="group" aria-label={texts.askWent}>
                <span className="pt-choice-label">{texts.askWent}</span>
                <div className="pt-choice-buttons">
                  {NEEDS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`pt-finish${n === expected ? " expected" : ""}`}
                      data-tap="goal"
                      aria-label={texts.went[n]}
                      onPointerDown={(e) => {
                        if (busyRef.current) return; // the tap goes on to ripple
                        e.stopPropagation();
                        finish(n);
                      }}
                    >
                      <span className="pt-tile-symbols">
                        <StripSymbol name={n} />
                      </span>
                      <span className="pt-finish-check">✓</span>
                    </button>
                  ))}
                  {/* Nothing came: a story of its own, so it looks unlike the ✓, and says so in a word for the grown-up. */}
                  <button
                    type="button"
                    className="pt-finish pt-nothing"
                    data-tap
                    aria-label={texts.nothing}
                    onPointerDown={(e) => {
                      if (busyRef.current) return; // the tap goes on to ripple
                      e.stopPropagation();
                      finishWithNothing();
                    }}
                  >
                    <span className="pt-tile-symbols">
                      <StripSymbol name="toepfchen" />
                    </span>
                    <span className="pt-nothing-word">{texts.nothingButton}</span>
                  </button>
                </div>
              </div>
            )}

            {/* On the first steps nothing goes on without it, so it calls for attention there; never next to the buttons
              for what the child said, which are the way on then. */}
            {!sitting && !last && !asking && (
              <button type="button" className={`pt-next${step.nudge ? " nudge" : ""}`} data-tap aria-label={texts.next} onPointerDown={next}>
                ▶
              </button>
            )}
          </div>
        </div>
      )}

      {/* There is one story only, so „Weiter“ would be „Nochmal“ again, and once on the potty a child is done: only
          „Menü“ with the shelf, small in the corner so the party picture stays free. */}
      {last && !video && !demo && <GameEnd delayMs={step.ms} once corners />}
      <FeedbackLayer effects={effects} />
    </div>
  );
}
