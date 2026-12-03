import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { FeedbackLayer, useTapFeedback } from "@/components/TapFeedback";
import { GameEnd } from "@/components/GameEnd";
import { useLeaveGame } from "@/components/GameShell";
import { PlayOptions } from "@/components/PlayOptions";
import { SettingsGroup } from "@/components/SettingControls";
import { DEV } from "@/lib/buildInfo";
import { type Texts, useAppLanguage, useT } from "@/lib/language";
import { playBlow, playMunch } from "@/lib/realSounds";
import {
  loadRecordings,
  playBeeps,
  playBuzz,
  playChime,
  playChimeNote,
  playClick,
  playClonk,
  playDing,
  playDrops,
  playCrack,
  playKnock,
  playLeaves,
  playMelody,
  playPlink,
  playPlop,
  playSizzle,
  playTusch,
  playTwinkle,
  playWhirr,
  playYawn,
  playYum,
  recorded,
} from "@/lib/sfx";
import { hush } from "@/lib/voice";
import { useTimers } from "@/lib/timers";
import { useWakeLock } from "@/lib/wakeLock";
import { AppleScene } from "./apples";
import { BlocksScene, blocksPlan, MAX_BLOCKS } from "./blocks";
import { MAX_DIG, TunnelScene, tunnelPlan } from "./tunnel";
import { floorTurnsAt, LiftScene, liftPlan } from "./lift";
import { JarScene, jarPlan, MAX_MARBLES } from "./jar";
import { FINAL_NOTES, FinalLight, finalMs, TimeBar, TimeBarChoice, TimeUp } from "./bar";
import { CaterpillarScene } from "./caterpillar";
import { ClockScene } from "./clock";
import { isSong, isTurns, nextPicture, OTHER_TIME, PICTURES, songVersion, tomorrowAt } from "./content";
import { TimerCardArt } from "./cardArt";
import { DiscScene } from "./disc";
import { FlowerScene } from "./flower";
import { appleTimes, ladybugLaps, MAX_APPLES, pieceMoments, soonMs } from "./pieces";
import { PauseControls, RunClockProvider, usePausableClock, useRunClock } from "./pause";
import { PizzaScene, SLICES } from "./pizza";
import { CandleBackdrop, candlePlan, Candles, Hourglass, SandBackdrop } from "./scenes";
import type { Players, SongPicture, TimeShown, TimerPicture, TimerSettings, TurnCount } from "./settings";
import { noteRoom, TimeShownChoice, TimeShownNote } from "./shown";
import { SunsetScene } from "./sunset";
import { SwapRun } from "./SwapPlay";
import { MAX_TOYS, TidyScene, tidyTimes } from "./tidy";
import { roomPlan, TidyRoomScene } from "./tidyRoom";
import { measuredTimeline, plannedTimeline, type SongTimeline, type SongVersion, useTidySong, waitForTidySong } from "./tidySong";
import { tidySong } from "./tidySongFiles";
import { clockOn, digits, ownTimeMs } from "./time";
import { PICTURE_LINES, SOON_LINE, type TimedPicture, timerLoad, timerSay } from "./voice";

/** The last candle goes out with a puff this long after the time is up. */
const BLOW_MS = 700;
/** Then children cheer, and „Nochmal“ and „Weiter“ come after this long (the butterfly takes longer to come out). */
const END_MS = 4200;
const END_MS_CATERPILLAR = 5600;
/** The cheer at the end comes this long after the picture's own sound, so both are heard. */
const CHEER_MS = 700;
/** A piece's sound (a plop, a munch) comes at most this often: with many apples or slices they come every few seconds. */
const PIECE_SOUND_GAP_MS = 2500;

/** Children cheering when the time is up (a recording, else a flourish). */
const playCheer = recorded("cheer", playTusch);
/** After this long without a tap, all that is small steps back and only what runs down stays bright (H-48). */
const FAR_AFTER_MS = 8000;

/** In development, `?sekunden=<n>` in the address makes every run take n seconds. */
export function devMs() {
  const seconds = DEV ? Number(new URLSearchParams(window.location.search).get("sekunden")) : 0;
  return seconds > 0 ? seconds * 1000 : 0;
}

/** How long a run takes from now: the row's length or the own time – or `"past"`, a clock time already behind us today. */
function planMs(settings: TimerSettings, dev = devMs()): number | "past" {
  if (dev) return dev;
  if (settings.useOwn && settings.own) return ownTimeMs(settings.own, new Date());
  return settings.seconds * 1000;
}

/** running: the picture runs down; blow: the time is up, the last candle goes out with a puff; done: the picture's end. */
type Phase = "running" | "blow" | "done";

/**
 * The timer: one picture runs down for the minutes a grown-up set, with no numbers for the child – the red disc
 * shrinks, the sand runs through the hourglass, the candle burns down. Every tap or key gets an answer (twinkling, the
 * flame flaring, a munch). At the end a friendly tune, then „Nochmal“ and
 * „Weiter“ (the next picture, the same minutes).
 */
export function TimerPlay({
  settings,
  onPicture,
  onKids,
  onPlayers,
  onShown,
  onBar,
}: {
  settings: TimerSettings;
  onPicture: (picture: TimerPicture) => void;
  /** A grown-up sets how many children take turns behind ⚙️. */
  onKids: (kids: TurnCount) => void;
  /** A grown-up gives the children taking turns their names or photos behind ⚙️. */
  onPlayers: (players: Players) => void;
  /** A grown-up has the time left shown in the picture, or not, behind ⚙️. */
  onShown: (shown: TimeShown) => void;
  /** A grown-up has the bar along the bottom shown, or not, behind ⚙️. */
  onBar: (bar: boolean) => void;
}) {
  const [run, setRun] = useState(0);
  const again = () => setRun((n) => n + 1);
  const pick = (picture: TimerPicture) => {
    onPicture(picture);
    again();
  };
  return <TimerStart key={run} settings={settings} onAgain={again} onPicture={pick} onKids={onKids} onPlayers={onPlayers} onShown={onShown} onBar={onBar} />;
}

/**
 * One run's time, worked out as it starts. A clock time already behind us today (a „bis 17:30“ kept from yesterday, or
 * „Nochmal“ after it) is never quietly taken as tomorrow's: a grown-up is asked first (H-60).
 */
function TimerStart({
  settings,
  onAgain,
  onPicture,
  onKids,
  onPlayers,
  onShown,
  onBar,
}: {
  settings: TimerSettings;
  onAgain: () => void;
  onPicture: (picture: TimerPicture) => void;
  onKids: (kids: TurnCount) => void;
  onPlayers: (players: Players) => void;
  onShown: (shown: TimeShown) => void;
  onBar: (bar: boolean) => void;
}) {
  const t = useT();
  const leave = useLeaveGame();
  const [total, setTotal] = useState(() => planMs(settings));
  // The ladybug's dots come from the time set, also when `?sekunden=` shortens the run, so a
  // five-minute run can be watched in a few seconds while developing.
  const [minutes] = useState(() => planMs(settings, 0));
  const until = settings.useOwn && settings.own?.kind === "until" ? settings.own.at : undefined;

  // The Tidy-Up Song (H-119) runs as long as its song, whatever time is set.
  if (isSong(settings.picture))
    return <SongStart picture={settings.picture} settings={settings} onAgain={onAgain} onPicture={onPicture} onShown={onShown} onBar={onBar} />;
  if (total === "past" && until) {
    return (
      <div className="tm-play tm-asking">
        <section className="settings tm-ask">
          <p>
            {t({
              de: `Es ist schon nach ${until}.`,
              en: `It's already past ${until}.`,
              zh: `已经过了 ${until}。`,
              hi: `${until} बज चुके हैं।`,
              es: `Ya son más de las ${until}.`,
              ar: `تجاوزت الساعة ${until} بالفعل.`,
              ru: `Уже позже ${until}.`,
            })}
          </p>
          <div className="tm-sheet-actions">
            <button type="button" className="tm-sheet-secondary" onClick={leave}>
              {t(OTHER_TIME)}
            </button>
            <button type="button" className="tm-sheet-ok" onClick={() => setTotal(clockOn(until, new Date(), true) - Date.now())}>
              {t(tomorrowAt(until))}
            </button>
          </div>
        </section>
      </div>
    );
  }
  if (isTurns(settings.picture)) {
    // Abwechseln (H-52): the time set is one child's turn, and the turns go on until a grown-up stops – or, with a
    // clock time set, until then, each turn as long as the row's length.
    const turn = devMs() || (settings.useOwn && settings.own?.kind === "for" ? settings.own.seconds * 1000 : settings.seconds * 1000);
    return (
      <SwapRun
        picture={settings.picture}
        turnMs={turn}
        totalMs={until ? (total === "past" ? 0 : total) : undefined}
        until={until}
        kids={settings.kids}
        onKids={onKids}
        players={settings.players}
        onPlayers={onPlayers}
        timeShown={settings.timeNote}
        onShown={onShown}
        bar={settings.bar}
        onBar={onBar}
        onAgain={onAgain}
        onPicture={onPicture}
      />
    );
  }
  const ms = total === "past" ? 0 : total;
  const set = typeof minutes === "number" ? minutes : ms;
  return (
    <TimerRun
      picture={settings.picture}
      total={ms}
      set={set}
      until={until}
      shown={settings.timeNote}
      onShown={onShown}
      bar={settings.bar}
      onBar={onBar}
      onAgain={onAgain}
      onPicture={onPicture}
    />
  );
}

/** What a run of the Tidy-Up Song needs of its song: the version, where its parts lie, and the decoded song if it plays. */
interface SongRun {
  version: SongVersion;
  timeline: SongTimeline;
  /** The decoded song, or null while it is not made (or `?sekunden=` shortens the run): then the picture runs alone. */
  buffer: AudioBuffer | null;
  /** Its measured loudness, which sets its volume. */
  lufs?: number;
}

/**
 * A run of the Tidy-Up Song (H-119): it waits for its song first – the paw track shows while it comes, never longer
 * than SOUND_WAIT_MS – so the song starts with the picture and is never switched in while it moves. It lasts until the
 * song sings „Geschafft!“, or five or ten minutes while the song is not made; `?sekunden=` shortens it, then silent.
 */
function SongStart({
  picture,
  settings,
  onAgain,
  onPicture,
  onShown,
  onBar,
}: {
  picture: SongPicture;
  settings: TimerSettings;
  onAgain: () => void;
  onPicture: (picture: TimerPicture) => void;
  onShown: (shown: TimeShown) => void;
  onBar: (bar: boolean) => void;
}) {
  const language = useAppLanguage().id;
  const version = songVersion(picture);
  const [dev] = useState(() => devMs());
  const [song] = useState(() => (dev ? null : tidySong(version, language)));
  const [buffer, setBuffer] = useState<AudioBuffer | null | undefined>(song ? undefined : null);
  useEffect(() => {
    if (!song) return;
    let on = true;
    waitForTidySong(version, language).then((b) => on && setBuffer(b));
    return () => {
      on = false;
    };
  }, [song, version, language]);
  const run = useMemo((): SongRun | null => {
    if (buffer === undefined) return null;
    if (buffer && song) return { version, timeline: measuredTimeline(song.measured), buffer, lufs: song.measured.lufs };
    const total = dev || version * 60_000;
    return { version, timeline: plannedTimeline(version, total), buffer: null };
  }, [buffer, song, version, dev]);
  if (!run) return <div className="tm-play" />;
  return (
    <TimerRun
      picture={picture}
      total={run.timeline.done}
      set={run.timeline.done}
      song={run}
      shown={settings.timeNote}
      onShown={onShown}
      bar={settings.bar}
      onBar={onBar}
      onAgain={onAgain}
      onPicture={onPicture}
    />
  );
}

/**
 * The time left in digits, for grown-ups behind ⚙️ only (H-62): the child sees no number. Ticks only while it is shown.
 * `title` names what it counts down to, when that is not the end (the next child's turn).
 */
export function TimeLeft({ endsAt, until, title }: { endsAt: number; until?: string; title?: string }) {
  const t = useT();
  const clock = useRunClock();
  const [now, setNow] = useState(clock.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(clock.now()), 250);
    return () => clearInterval(timer);
  }, [clock]);
  const left = endsAt - now;
  return (
    <SettingsGroup
      title={
        title ?? t({ de: "Restzeit", en: "Time left", zh: "剩余时间", hi: "बचा हुआ समय", es: "Tiempo restante", ar: "الوقت المتبقي", ru: "Осталось времени" })
      }
    >
      <p className="tm-left">
        <b>
          {left > 0
            ? t({
                de: `${digits(left)} noch`,
                en: `${digits(left)} left`,
                zh: `还剩 ${digits(left)}`,
                hi: `${digits(left)} बाकी`,
                es: `Quedan ${digits(left)}`,
                ar: `بقي ${digits(left)}`,
                ru: `Осталось ${digits(left)}`,
              })
            : t({
                de: "Die Zeit ist um.",
                en: "Time's up.",
                zh: "时间到了。",
                hi: "समय पूरा हुआ।",
                es: "Se acabó el tiempo.",
                ar: "انتهى الوقت.",
                ru: "Время вышло.",
              })}
        </b>
        {until && (
          <span>
            {t({
              de: `bis ${until}`,
              en: `until ${until}`,
              zh: `到 ${until}`,
              hi: `${until} बजे तक`,
              es: `hasta las ${until}`,
              ar: `حتى ${until}`,
              ru: `до ${until}`,
            })}
          </span>
        )}
      </p>
    </SettingsGroup>
  );
}

function TimerRun({
  picture,
  total,
  set,
  until,
  shown,
  onShown,
  bar,
  onBar,
  onAgain,
  onPicture,
  song,
}: {
  picture: TimedPicture;
  /** How long it runs, in ms. */
  total: number;
  /** How long a grown-up set it to run, in ms, which the pieces are cut from (the same as `total` but while developing). */
  set: number;
  /** The clock time it runs to, when a grown-up set one („bis 17:30“). */
  until?: string;
  /** The time left in the picture's corner too, or not. */
  shown: TimeShown;
  onShown: (shown: TimeShown) => void;
  /** The bar along the bottom too, or not. */
  bar: boolean;
  onBar: (bar: boolean) => void;
  onAgain: () => void;
  onPicture: (picture: TimerPicture) => void;
  /** The Tidy-Up Song's song and parts (H-119), for its two pictures. */
  song?: SongRun;
}) {
  const t = useT();
  // The run's own clock: real time less every pause (`pause.tsx`), so a phone put to sleep in between still ends when
  // the minutes are over, and a grown-up's pause holds everything worked out from it.
  const { clock, pause, resume, pausedOnce, root } = usePausableClock();
  const { now, paused } = clock;
  const [endsAt] = useState(() => now() + total);
  const [phase, setPhase] = useState<Phase>("running");
  const [poke, setPoke] = useState(0);
  const [far, setFar] = useState(false);
  // Gleich ist es so weit (H-49): a while before the end the bell rings once, and a picture stepped back from afar comes bright again.
  const [soon, setSoon] = useState(false);
  const soonAt = endsAt - soonMs(total);
  // The last moments (user request, 22 November 2026): a warm light gathers from the edges, the bar's marker and flag
  // beat once a second, and the last seconds rise note by note to the end.
  const lastMs = finalMs(total);
  const finalAt = endsAt - lastMs;
  const [final, setFinal] = useState(false);
  const { later } = useTimers();
  const { effects, ripple, glow } = useTapFeedback();
  useWakeLock(phase === "running" && !paused);
  useEffect(() => loadRecordings(["cheer"]), []);
  // While the Tidy-Up Song plays, it is what is heard: it sings the start, the minutes left, the count and „Geschafft!“,
  // so no line, bell, rising note or cheer is said or played over it.
  const sings = song?.buffer != null;
  const elapsed = useCallback(() => now() - (endsAt - total), [now, endsAt, total]);
  useTidySong(song?.buffer ?? null, song?.lufs, phase !== "running" ? "done" : paused ? "paused" : "running", elapsed);

  // The voice (H-72): where the picture goes as it starts – once the page lies still, as `say` waits for that – the
  // bell's „Gleich ist es so weit!“ and what is there at the end, queued so no line cuts another off. Silent until
  // recorded; a grown-up leaving with ✕ stops it.
  const language = useAppLanguage().id;
  const lines = PICTURE_LINES[picture];
  const say = useCallback((line: Texts, queue = false) => timerSay(line, language, queue), [language]);
  useEffect(() => {
    if (sings) return;
    timerLoad([lines.start, SOON_LINE, lines.end], language);
    say(lines.start);
  }, [lines, language, say, sings]);
  useEffect(() => hush, []);

  // Piece by piece (H-45): many apples landing in the cart, the pizza's slices – each with its plop or its munch.
  const moments = useMemo(() => {
    if (picture === "apple")
      return appleTimes(total, MAX_APPLES)
        .harvest.slice(0, -1)
        .map((h) => h.land);
    if (picture === "pizza") return pieceMoments(total, SLICES);
    // A candle burnt down lights the fuse to the next one, which fizzes as the spark runs.
    if (picture === "candle")
      return candlePlan(total)
        .slice(0, -1)
        .map((c) => c.out);
    // Each toy landing in the box (H-118), the last one being the end's.
    if (picture === "tidy")
      return tidyTimes(total, MAX_TOYS)
        .slice(0, -1)
        .map((t) => t.land);
    // The block house (H-125): each block landing on its place, the last one being the end's.
    if (picture === "blocks")
      return blocksPlan(total, MAX_BLOCKS)
        .blocks.slice(0, -1)
        .map((b) => b.land);
    // The treasure tunnel (H-126): each block crumbling away, the last one being the end's.
    if (picture === "tunnel")
      return tunnelPlan(total, MAX_DIG)
        .blocks.slice(0, -1)
        .map((b) => b.gone);
    // Lift to the Top (H-127): each floor the display turns to, then the lift arriving at the top (always the last).
    if (picture === "jump") {
      const ride = liftPlan(total);
      return [...Array.from({ length: ride.floors }, (_, i) => floorTurnsAt(i + 1, ride)), ride.arrive];
    }
    // Marble Jar (H-149): each marble landing in its place in the jar, the last one being the end's.
    if (picture === "jar")
      return jarPlan(total, MAX_MARBLES)
        .marbles.slice(0, -1)
        .map((m) => m.land)
        .sort((a, b) => a - b);
    // The ladybug leaves a dot as it is back at the top (H-67).
    if (picture === "disc") return pieceMoments(total, ladybugLaps(set).dots);
    // The Tidy-Up Song (H-119): each toy landing in its place.
    if (song)
      return roomPlan(song.version, song.timeline)
        .toys.map((toy) => toy.land)
        .sort((a, b) => a - b);
    return [];
  }, [picture, total, set, song]);
  const nextMoment = useRef(0);
  const soonRang = useRef(false);
  const finalOn = useRef(false);
  const lastPieceSound = useRef(Number.NEGATIVE_INFINITY);

  // Seen from afar (H-48): a while after the last tap the small things step back, and a tap brings them back.
  useEffect(() => {
    setFar(false);
    if (phase !== "running" || paused) return;
    const timer = setTimeout(() => setFar(true), FAR_AFTER_MS);
    return () => clearTimeout(timer);
  }, [phase, poke, soon, paused]);

  // The end: checked at least every second, and again whenever the page comes back (timers sleep in the background).
  // Paused, nothing is checked: the run's clock stands still, and checking goes on from there.
  useEffect(() => {
    if (phase !== "running" || paused) return;
    let timer: ReturnType<typeof setTimeout>;
    const startedAt = endsAt - total;
    const check = () => {
      const at = now();
      const left = endsAt - at;
      if (left <= 0) return setPhase(picture === "candle" ? "blow" : "done");
      if (at >= soonAt && !soonRang.current) {
        soonRang.current = true;
        setSoon(true);
        if (!sings) {
          playDing();
          say(SOON_LINE, true);
        }
      }
      if (at >= finalAt && !finalOn.current) {
        finalOn.current = true;
        setFinal(true);
      }
      // A piece done: one sound, also when several passed while the page was away.
      if (nextMoment.current < moments.length && at >= startedAt + moments[nextMoment.current]) {
        while (nextMoment.current < moments.length && at >= startedAt + moments[nextMoment.current]) nextMoment.current++;
        // Many apples or slices fall every few seconds: their sound is spaced, so it never becomes a din. The lift's ding
        // as it arrives at the top always sounds.
        const arrived = picture === "jump" && nextMoment.current === moments.length;
        if (arrived || at - lastPieceSound.current >= PIECE_SOUND_GAP_MS) {
          lastPieceSound.current = at;
          if (picture === "apple") playPlop();
          else if (picture === "pizza") playMunch();
          else if (picture === "tidy") playClonk();
          else if (picture === "blocks") playKnock(520);
          else if (picture === "tunnel") playCrack();
          else if (picture === "candle") playSizzle();
          // A floor passed: a soft plink, the same each floor; arriving at the top: the lift's ding.
          else if (picture === "jump") arrived ? playDing() : playPlink(2);
          else if (picture === "disc" || picture === "jar") playPlink(nextMoment.current);
          else if (song) playPlop();
          else playDing();
        }
      }
      const toMoment = nextMoment.current < moments.length ? startedAt + moments[nextMoment.current] - at : Number.POSITIVE_INFINITY;
      const toSoon = soonRang.current ? Number.POSITIVE_INFINITY : soonAt - at;
      const toFinal = finalOn.current ? Number.POSITIVE_INFINITY : finalAt - at;
      timer = setTimeout(check, Math.max(10, Math.min(left, 1000, toMoment, toSoon, toFinal)));
    };
    const onVisible = () => {
      clearTimeout(timer);
      check();
    };
    check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [phase, paused, now, endsAt, total, picture, moments, soonAt, finalAt, say, set, sings, song]);

  // The last seconds rise note by note, softly, the last one a second before the end, so the end's own sound follows.
  // A pause drops the notes still waiting, and going on sets the rest again from the run's clock.
  useEffect(() => {
    if (!final || paused || sings) return;
    const notes = Math.min(FINAL_NOTES, Math.floor(lastMs / 1000));
    const waiting: ReturnType<typeof later>[] = [];
    for (let k = notes; k >= 1; k--) {
      const wait = endsAt - k * 1000 - now();
      if (wait >= 0) waiting.push(later(() => playChimeNote(notes - k + 2), wait));
    }
    return () => waiting.forEach(clearTimeout);
  }, [final, paused, now, endsAt, lastMs, later, sings]);

  useEffect(() => {
    if (phase === "blow") {
      const timer = setTimeout(() => {
        playBlow();
        setPhase("done");
      }, BLOW_MS);
      return () => clearTimeout(timer);
    }
    if (phase === "done") {
      // The song sings „Geschafft!“ and rings out: nothing else then.
      if (sings) return;
      if (picture === "apple") playPlop();
      else if (picture === "caterpillar") playTwinkle();
      else if (picture === "sand" || picture === "disc") playChime();
      else if (picture === "flower") playTwinkle();
      else if (picture === "sunset") playYawn();
      else if (picture === "pizza") playYum();
      else if (picture === "clock") playBeeps();
      else if (picture === "tidy") playClonk();
      else if (picture === "blocks") playChime();
      else if (picture === "tunnel") playTwinkle();
      else if (picture === "jump") playTwinkle();
      else if (picture === "jar") playChime();
      else if (song) playChime();
      say(lines.end, true);
      // The time is up, plain to see and hear (user feedback, November 2026): children cheer, the picture
      // lights up warmly, then the friendly tune – and the trophy with the end's buttons, nothing rising (user decision).
      const cheer = setTimeout(playCheer, CHEER_MS);
      const tune = setTimeout(playMelody, CHEER_MS + 1800);
      return () => {
        clearTimeout(cheer);
        clearTimeout(tune);
      };
    }
  }, [phase, picture, say, lines, sings, song]);

  /**
   * A tap or a key: twinkling sand, the flame flaring, a munch – and what is still left lights up softly
   * (H-51: the sand on top, the wax, the slices), so the child can look how long it still is.
   * After the end, soft ripples where it was.
   */
  const answer = useCallback(
    (x?: number, y?: number) => {
      if (phase !== "running") {
        ripple(x, y);
        return playTwinkle();
      }
      glow(x, y);
      setPoke((n) => n + 1);
      if (picture === "sand") playTwinkle();
      // The leaves rustle; once the blossoms are out, the bees buzz.
      else if (picture === "apple") (now() - (endsAt - total) < appleTimes(total, MAX_APPLES).grown ? playLeaves : playBuzz)();
      else if (picture === "caterpillar" || picture === "pizza") playMunch();
      else if (picture === "flower") playDrops();
      // The snooze bar is pressed down.
      else if (picture === "clock") playClick();
      // The crane's motor whirrs.
      else if (picture === "tidy") playWhirr();
      // The little car's engine hums.
      // The blocks still in the jumble give a soft knock.
      else if (picture === "blocks") playKnock(880);
      // The pickaxe gives a bright tink on the stone.
      else if (picture === "tunnel") playKnock(1200);
      // A lift's button clicks.
      else if (picture === "jump") playClick();
      // The marbles waiting in the tube clink.
      else if (picture === "jar") playPlink(Math.floor(Math.random() * 8));
      else playChimeNote(Math.floor(Math.random() * 8));
    },
    [phase, picture, ripple, glow, now, endsAt, total],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.repeat) return;
      answer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer]);

  // A tap on the picture answers as always (H-51) and pauses the timer (user decision, 23 November 2026): the veil
  // with ▶ and the round arrow comes, and a tap on it goes on.
  const down = (e: PointerEvent) => {
    answer(e.clientX, e.clientY);
    if (phase === "running") pause();
  };
  const next = nextPicture(picture);
  const nextInfo = PICTURES.find((p) => p.id === next);
  const name = PICTURES.find((p) => p.id === picture)?.name;
  const alarm = picture === "clock";
  // The note's room is kept for the whole run, so the bar never changes its length.
  const room = noteRoom(alarm ? "off" : shown, total);
  return (
    <RunClockProvider value={clock}>
      <div
        ref={root}
        className={`tm-play${bar ? " tm-with-bar" : ""}${paused ? " tm-paused" : ""}${room.className}`}
        style={room.style}
        data-picture={picture}
        onPointerDown={down}
        role="img"
        aria-label={name ? t(name) : undefined}
      >
        <div className={`tm-stage tm-${phase}${far ? " tm-far" : ""}`} style={stageStyle(total)}>
          <SceneParts picture={picture} phase={phase} total={total} set={set} poke={poke} startedAt={endsAt - total} timeline={song?.timeline} />
          {phase === "done" && <div className="tm-done-light" />}
        </div>
        {final && <FinalLight endsAt={endsAt} />}
        {phase !== "running" && <TimeUp />}
        {bar && <TimeBar startedAt={endsAt - total} total={total} soon={soon} final={final && phase === "running"} glow={poke} done={phase !== "running"} />}
        {/* The alarm clock shows the time left on its own screen, so it needs no note in the corner; once the time is up the note stays at 0:00. */}
        <TimeShownNote shown={alarm ? "off" : shown} endsAt={endsAt} total={total} up={phase !== "running"} />
        {phase === "running" && <PauseControls paused={paused} onPause={pause} onResume={resume} onRestart={onAgain} />}
        <FeedbackLayer effects={effects} />
        {phase === "done" && (
          <GameEnd
            delayMs={picture === "caterpillar" ? END_MS_CATERPILLAR : END_MS}
            level={picture}
            onAgain={onAgain}
            next={nextInfo && { name: t(nextInfo.name), onNext: () => onPicture(next), art: <TimerCardArt picture={next} /> }}
          />
        )}
      </div>
      <PlayOptions>
        {/* A clock time set („bis 17:30“) is no longer where it ends once it was paused. */}
        <TimeLeft endsAt={endsAt} until={pausedOnce ? undefined : until} />
        {!alarm && <TimeShownChoice value={shown} onChange={onShown} />}
        <TimeBarChoice value={bar} onChange={onBar} />
      </PlayOptions>
    </RunClockProvider>
  );
}

/** The stage's lengths for the CSS: the run's. */
export function stageStyle(total: number) {
  return { "--tm-ms": `${total}ms` } as CSSProperties;
}

/**
 * One picture's drawing on the stage, for a run of `total` ms cut into the pieces of `set` ms: in a run, and halfway
 * through one on the start screen's card (`TimerCardArt`, `still`: no clock of its own ticks on).
 */
export function SceneParts({
  picture,
  phase,
  total,
  set,
  poke,
  startedAt,
  still,
  timeline,
}: {
  picture: TimerPicture;
  phase: Phase;
  total: number;
  set: number;
  /** Counts the taps, each lighting what is left. */
  poke: number;
  startedAt: number;
  /** A menu's card: the picture at this moment, with nothing that counts on by itself. */
  still?: boolean;
  /** The Tidy-Up Song's parts in the run; planned evenly over `total` where none is given (a card). */
  timeline?: SongTimeline;
}) {
  const song = isSong(picture) ? songVersion(picture) : null;
  const parts = useMemo(() => (song ? (timeline ?? plannedTimeline(song, total)) : null), [song, timeline, total]);
  return (
    <>
      {song && parts && <TidyRoomScene version={song} total={total} timeline={parts} glow={poke} />}
      {picture === "apple" && <AppleScene count={MAX_APPLES} total={total} glow={poke} />}
      {picture === "caterpillar" && <CaterpillarScene glow={poke} startedAt={startedAt} total={total} done={phase === "done"} still={still} />}
      {picture === "disc" && <DiscScene glow={poke} total={total} set={set} />}
      {picture === "pizza" && <PizzaScene glow={poke} />}
      {picture === "tidy" && <TidyScene count={MAX_TOYS} total={total} glow={poke} />}
      {picture === "blocks" && <BlocksScene count={MAX_BLOCKS} total={total} glow={poke} />}
      {picture === "tunnel" && <TunnelScene count={MAX_DIG} total={total} glow={poke} still={still} />}
      {picture === "jump" && <LiftScene total={total} startedAt={startedAt} glow={poke} still={still} />}
      {picture === "jar" && <JarScene count={MAX_MARBLES} total={total} glow={poke} />}
      {picture === "clock" && <ClockScene glow={poke} endsAt={startedAt + total} total={total} running={phase === "running"} still={still} />}
      {picture === "flower" && <FlowerScene glow={poke} total={total} />}
      {picture === "sunset" && <SunsetScene glow={poke} />}
      {picture === "sand" && (
        <>
          <SandBackdrop />
          <Hourglass running={phase === "running"} glow={poke} />
        </>
      )}
      {picture === "candle" && (
        <>
          <CandleBackdrop />
          <Candles out={phase === "done"} flare={phase === "running" ? poke : 0} glow={poke} startedAt={startedAt} total={total} />
        </>
      )}
    </>
  );
}
