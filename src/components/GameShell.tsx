import { useLocation, useNavigate } from "react-router";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { GoodNight } from "@/components/GoodNight";
import { CardPicture, pictureCard, UNFINISHED_LABEL } from "@/components/GameCard";
import { EndShown, GameExit, InnerBack, LeaveGame, LeavesToShelf, useInnerBackState, usePlayGuards } from "@/components/gameExit";
import { LevelOnScreen, useLevelAddress, useLevelSync } from "@/components/gameLevelAddress";
import { LevelMenu } from "@/components/LevelMenu";
import { MenuHead } from "@/components/MenuTop";
import { CountsPlaytime, Dusk, PlaytimeNote } from "@/components/playtimeUi";
import { SeoText, SeoWords } from "@/components/SeoText";
import { Sky } from "@/components/Sky";
import { categoryHref, categoryOf, hubOf, isHidden, pagesBetween } from "@/content/games";
import { useNoBackgroundMusic } from "@/lib/backgroundMusic";
import { putBookBack } from "@/lib/bookTravel";
import { FILL_CARDS, PICTURE_CARDS, useFitGrid } from "@/lib/fitGrid";
import { enterKidMode, exitKidMode } from "@/lib/fullscreen";
import { useT } from "@/lib/language";
import { codeSoon } from "@/lib/lazyPart";
import { backFrom, goBack } from "@/lib/goBack";
import { levelHref } from "@/lib/levelAddress";
import { countGame, isPlaytimeOver, usePlaytime } from "@/lib/playtime";
import { track } from "@/lib/analytics";
import { routineReturn } from "@/lib/routine";
import { unlockAudio } from "@/lib/sfx";
import { stopSpeaking, unlockSpeech } from "@/lib/speech";
import { useHold } from "@/lib/hold";
import { UNLOCK_HOLD_MS, canPlayUnfinished, unlockUnfinished } from "@/lib/localTest";
import { turnPageWith, useTurnTo } from "@/lib/look";
import { loadOnIntent } from "@/lib/preloadPages";
import { forwardNearTaps } from "@/lib/tapTargets";
import { hush as hushVoice } from "@/lib/voice";

// Leaving, the level's address and play time live in modules of their own; games keep importing their hooks from here.
export { useEndShown, useInnerBack, useLeaveGame, useLeavesToShelf } from "@/components/gameExit";
export { useLevelOnScreen } from "@/components/gameLevelAddress";
export { useCountsPlaytime } from "@/components/playtimeUi";

/**
 * A slip under a mode's picture card that starts it in one of its versions, telling what it holds (user request, 29
 * November 2026: Bewegungsabenteuer's lengths „like Abstillen“, each with its time and its stations – `StoryChoice`'s
 * start slips).
 */
export interface ModeStart {
  id: string;
  /** Its name on the slip („Short“). */
  label: string;
  /** Small lines under the name for grown-ups („12 stations“, „about 3½ min“). */
  size: string[];
  /** The version a tap on the card itself starts, marked like `StoryChoice`'s first slip. */
  chosen?: boolean;
  /** Picks this version before the mode starts. */
  onPick: () => void;
}

/** One way to play a game, picked on its start screen with a big card. */
export interface GameMode {
  id: string;
  emoji: string;
  title: string;
  /**
   * What sort of level it is when a game has several (e.g. „🛗 Aufzug“): the cards of one sort stand together in a
   * frame, with the sort's name once above them.
   */
  kind?: string;
  /**
   * Its sort (`kind`) stands apart as one column at the menu's right edge, its cards one under the other, while the other
   * sorts run on left of it (the Timer's ways of taking turns, user request, 3 December 2026). Only for the last sort.
   */
  aside?: true;
  /**
   * A short label lying on the card's picture at its bottom left, for what a grown-up must know before tapping (the Timer's
   * Tidy-Up Song: „5 minutes“, since it runs as long as its song, whatever length is set; user request, 3 December 2026).
   */
  tag?: string;
  /** A short line for grown-ups under the card's name (what is special about it), shown only where the card has room. */
  note?: string;
  /**
   * A picture filling the card in place of its emoji, name and note, which are then only read out and its tooltip – for
   * cards whose picture says it all (the Timer's pictures as they look at their end).
   */
  art?: ReactNode;
  /**
   * Still being built: the card says „in Bearbeitung“ and starts only where it may be tested (`canTestUnfinished`: the
   * dev server or this computer); on the real site it stands greyed out and does nothing – unless held for
   * `UNLOCK_HOLD_MS`, a way only the grown-up who makes the app knows, which starts it with no sign (`unlockUnfinished`).
   */
  unfinished?: true;
  /** Slips under its picture card, one per version to start it in (`ModeStart`); the card itself starts the chosen one. */
  starts?: ModeStart[];
  /**
   * The card opens another game's page instead of a level of this one, turning a page forward to it (a menu of games,
   * „Du wählst“, whose games stand under it with `Game.under` and come back to it).
   */
  href?: string;
}

/** How much wider than tall a card that is a picture (`GameMode.art`) looks best: about a screen's shape. */
const ART_ASPECT = 1.6;

/** The modes in runs of one `kind` each, in the order the kinds first come; one run without kinds when none has one. */
function byKind(modes: GameMode[]) {
  const groups = new Map<string | undefined, GameMode[]>();
  for (const m of modes) groups.set(m.kind, [...(groups.get(m.kind) ?? []), m]);
  return [...groups].map(([kind, modes]) => ({ kind, modes, aside: modes.every((m) => m.aside) }));
}

interface GameShellProps {
  title: string;
  /** Ways to play, as big cards: tapping one picks it and starts the game. Without them there is one start button. */
  modes?: GameMode[];
  /**
   * The cards (`GameMode.art`, a face with name, picture and a line for grown-ups) fill the menu's whole room, every
   * cell taken, instead of standing in a card's own shape (`FILL_CARDS`: Mutmach-Sätze, „Du wählst“).
   */
  fill?: boolean;
  /**
   * The code the level `id` (none: the one picked) needs, in a game that loads each level by its own `import()`
   * (`lazyPart`): fetched as the finger lands on its card and waited for a moment (`codeSoon`) before the page turns,
   * so the level is drawn before the motion, not in its middle. Still missing then, the page turns to the loading paper.
   */
  prepare?: (id?: string) => Promise<unknown>;
  /**
   * The game's `vorschau/` folder (`import previews from "./vorschau/*.webp?glob"`): `<mode id>.webp` is a framed cut of
   * the game as that card plays it, shown on the card in place of its emoji (user request, November 2026). `bun run
   * previews` makes them; a still picture costs a phone nothing, where the game's own svg in every card would.
   */
  previews?: Record<string, string>;
  /** The mode played last, marked on its card. */
  mode?: string;
  onMode?: (id: string) => void;
  /**
   * Plays this mode as soon as the page opens, without a start screen, for a game a grown-up opens in the moment (the
   * child has to go now) or one with nothing to pick first. Leaving it (✕, Esc, „Menü“) goes back to the page it was
   * opened from, its category's page (or the shelf): never to a start screen the child didn't see before playing.
   */
  startMode?: string;
  /** With `startMode`: the menu before the game when it isn't its category's page (a picture of Lebendige Bilder: `/bilder/`). */
  leaveTo?: string;
  /** A level or difficulty choice shown above the mode cards. */
  level?: ReactNode;
  /**
   * Puts `level` into the menu's head, as Lebendige Bilder's menu does: on a phone on its side beside the way back, in
   * the room the corner or ribbon takes anyway, so a menu with many cards (the Timer's twelve) still shows them all.
   */
  levelInHead?: boolean;
  /**
   * Folds `level` away where it would take a row from the cards: on a phone or tablet into a note in the top right that
   * slides it in as a side menu (`LevelMenu`), on a wide computer screen beside the title (Gefühle's
   * „Alltagssituationen“, user request, 29 November 2026). `label` names the row (its choice's legend), `chosen` the
   * choice made, written on the note.
   */
  levelFold?: { label: string; chosen: string };
  /** Parent-facing options shown on the start screen; left out where the game needs none. */
  settings?: ReactNode;
  /** The game itself; only mounted while playing. */
  children: ReactNode;
  /**
   * A tool for the day rather than a game (the Timer): no play time counted or checked, so it still works when play
   * time is over, like the Belohnungstafel (add its address to `PlaytimeLock` too).
   */
  tool?: boolean;
  /** Where the start screen's back link leads; by default the game's category on the home menu. */
  backHref?: string;
  backLabel?: string;
}

/**
 * Where leaving a game (✕, Esc, „Menü“) goes when it played at once: the menu seen before it, its `leaveTo` or `back`
 * (its category's table of contents, or the shelf). None for a game started from its own start screen, which shows
 * again.
 */
export function menuAfterPlay(game: Pick<GameShellProps, "startMode" | "leaveTo">, back: string) {
  return game.leaveTo ?? (game.startMode ? back : undefined);
}

/**
 * Wraps a game with a parent start screen (pick the way to play, options),
 * fullscreen (kept after the game) + keyboard lock while playing, and the exit: the corner's ✕ (a tap, or held where
 * grown-ups chose so), or holding Esc – children press Esc while typing, so it is always held.
 */
export function GameShell({
  title,
  modes,
  fill,
  prepare,
  previews,
  mode,
  onMode,
  startMode,
  leaveTo,
  level,
  levelInHead,
  levelFold,
  settings,
  tool,
  children,
  backHref,
  backLabel,
}: GameShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const turnTo = useTurnTo();
  const t = useT();
  // Opened as a step of a routine (the Tagesplan): plays at once, without play time, and goes back there afterwards.
  const returnTo = routineReturn(location.state);
  // Opened from another page that is to come back (the trophy room's play sign, `BackVisit`): ✕ goes back there.
  const backTo = returnTo ? undefined : backFrom(location.state);
  // Neither a routine's step nor a tool counts as play, nor stops when play time is over.
  const free = !!returnTo || !!tool;
  // A game still being built and on no shelf is opened from the management page only, so its way back leads there.
  const unfinished = isHidden(location.pathname);
  const category = unfinished ? undefined : categoryOf(location.pathname);
  // A game standing as a card on another game's start screen (`Game.under`) goes back there.
  const hub = unfinished ? undefined : hubOf(location.pathname);
  const back = backHref ?? (unfinished ? "/management/" : hub ? hub.href : category ? categoryHref(category) : "/");
  const backText =
    backLabel ??
    (unfinished
      ? "Management"
      : hub
        ? t(hub.title)
        : category
          ? t(category.title)
          : t({ de: "Alle Spiele", ru: "Все игры", en: "All Games", zh: "全部游戏", hi: "सभी खेल", es: "Todos los juegos", ar: "كل الألعاب" }));
  const menu = menuAfterPlay({ startMode, leaveTo }, back);
  const address = useLevelAddress({ modes, startMode, returnTo, pathname: location.pathname });
  const { addressed, levels, home, shownLevel, setOnScreen } = address;
  const [playing, setPlaying] = useState(false);
  // The end of a level is on screen (GameEnd): the corner is then the way back, not a „Menü“ button.
  const [ended, setEnded] = useState(false);
  // A screen inside the game to go back from (`useInnerBack`): the corner then goes there instead of leaving.
  const { innerBack, inner, setInnerBack, goInner, goInnerRef } = useInnerBackState();
  // The settings panel below the top row: folded away by default, so the start screen stays short.
  const [settingsOpen, setSettingsOpen] = useState(false);
  const playtime = usePlaytime(playing && !free);
  // How often the day's play time runs out in a game, for the grown-ups who make the app (src/lib/analytics.ts).
  useEffect(() => {
    if (playtime.goodNight) track("gute-nacht", { spiel: location.pathname });
  }, [playtime.goodNight, location.pathname]);
  const groups = modes?.some((m) => m.kind) ? byKind(modes) : undefined;
  const grid = useFitGrid(
    modes?.length ?? 0,
    groups?.map((g) => ({ size: g.modes.length, named: !!g.kind, aside: g.aside })),
    // Cards that are a picture come about as wide as a screen, the shape of the picture; cards with a preview picture
    // above their name get the biggest pictures.
    fill ? FILL_CARDS : modes?.some((m) => m.art) ? ART_ASPECT : modes?.some((m) => previews?.[`${m.id}.webp`]) ? PICTURE_CARDS : undefined,
    modes?.some((m) => m.starts),
  );
  // The background song runs on from the menus into the game (BackgroundMusic), until the play time is over.
  useNoBackgroundMusic(playing && playtime.goodNight);
  // Taps a little next to something the child can tap still count for it (see tapTargets.ts).
  const playArea = useRef<HTMLDivElement>(null);
  useEffect(() => (playing && playArea.current ? forwardNearTaps(playArea.current) : undefined), [playing]);

  const starting = useRef(false);
  /**
   * Starts playing; `turn` turns the page into the game (not when the page opens playing). A card's level `id` gets its
   * own address, a new step in the history, so the phone's back button comes back to the cards.
   */
  const start = async (turn = false, id?: string) => {
    // A second tap while the first still waits for its level's code starts nothing again.
    if (starting.current) return;
    // The menus are locked then (PlaytimeLock); this also stops a key that slips past it. A routine's step is no game.
    if (!free) {
      if (isPlaytimeOver()) return;
      countGame();
    }
    // These need the click as a user gesture, so run them before any await.
    unlockAudio();
    unlockSpeech();
    const play = () => {
      setPlaying(true);
      if (!id || !levels) return;
      shownLevel.current = id;
      navigate(levelHref(home, id));
    };
    if (turn && prepare) {
      // Fullscreen needs the tap as its gesture, so it is asked for before the wait.
      const kid = enterKidMode();
      starting.current = true;
      await codeSoon(prepare(id));
      starting.current = false;
      turnPageWith("forward", play);
      await kid;
      return;
    }
    if (turn) turnPageWith("forward", play);
    else play();
    await enterKidMode();
  };

  const stop = () => {
    stopSpeaking();
    hushVoice();
    // Only the keyboard lock ends: fullscreen stays on, the menus are part of the app too.
    exitKidMode();
    const leave = () => {
      setPlaying(false);
      // Back in the history too, so the phone's back button doesn't open the game again (goBack.ts).
      if (returnTo) goBack(navigate, returnTo);
      else if (backTo) goBack(navigate, backTo);
      else if (menu) goBack(navigate, menu);
      else if (levels && addressed) {
        shownLevel.current = undefined;
        goBack(navigate, home);
      }
    };
    // The page turns back from the game to its menu: as many pages as lie between them, or the book
    // closes and goes back on the shelf.
    if (!returnTo && !backTo && menu === "/") putBookBack(location.pathname, leave);
    else turnPageWith("back", leave, !returnTo && !backTo && menu ? pagesBetween(location.pathname, menu) : 1);
  };
  const stopRef = useRef(stop);
  stopRef.current = stop;

  // A greyed-out card „in Bearbeitung“ held for three seconds starts anyway, for this visit (unlockUnfinished): with no
  // ring, glow or sound while it is held, since only the grown-up who makes the app is to know it.
  const heldMode = useRef<string | undefined>(undefined);
  const unlockHold = useHold(() => {
    const id = heldMode.current;
    if (!id) return;
    unlockUnfinished();
    onMode?.(id);
    void start(true, id);
  }, UNLOCK_HOLD_MS);

  usePlayGuards(playing, () => {
    if (innerBack.current) goInnerRef.current();
    else stopRef.current();
  });

  // A game that starts at once (or a routine's step) does so only when the page opens, once (React runs effects twice
  // while developing).
  const started = useRef(false);
  useEffect(() => {
    if ((!startMode && !returnTo) || started.current) return;
    started.current = true;
    if (startMode) onMode?.(startMode);
    // Play time is over: no start screen to wait on, so back to the menu, which the lock covers.
    if (menu && !free && isPlaytimeOver()) goBack(navigate, menu);
    else void start();
  }, []);

  useLevelSync({ ...address, navigate, playing, setPlaying, mode, onMode, free, start, backTo });

  if (playing) {
    // Leaving closes the book and puts it back on the shelf (see `stop`).
    const toShelf = !returnTo && !backTo && menu === "/";
    return (
      // Resuming audio on any tap helps after a reload, when no "Los" click unlocked it.
      <div ref={playArea} className="play-area" onPointerDownCapture={unlockAudio}>
        {playtime.goodNight ? (
          <GoodNight />
        ) : (
          <LeaveGame value={stop}>
            <LeavesToShelf value={toShelf}>
              <EndShown value={setEnded}>
                <InnerBack value={setInnerBack}>
                  <LevelOnScreen value={setOnScreen}>
                    <CountsPlaytime value={!free}>{children}</CountsPlaytime>
                  </LevelOnScreen>
                </InnerBack>
              </EndShown>
            </LeavesToShelf>
          </LeaveGame>
        )}
        {!free && !playtime.goodNight && playtime.dusk > 0 && <Dusk level={playtime.dusk} />}
        {/* The edge of the book's page round the picture (`book.css`). */}
        <div className="book-frame" aria-hidden />
        {/* What the page is, unseen: Google reads the page after the app ran, and a game that plays at once replaced the
            built page's text with a picture and left Google a page without words (pages „gecrawlt – zurzeit nicht indexiert“, November 2026).
            Their title is the page's main heading here (`main`): while playing no menu's title stands above them. */}
        <div hidden>
          <SeoWords main />
        </div>
        <GameExit inner={inner} ended={ended} goodNight={playtime.goodNight} toShelf={toShelf} onInner={goInner} onLeave={stop} />
      </div>
    );
  }

  // Nothing to show before the game starts at once, or after it was left.
  if (menu) return null;

  /** „in Bearbeitung“ on a card still being built (`GameMode.unfinished`). */
  const unfinishedBadge = <span className="badge">{t(UNFINISHED_LABEL)}</span>;

  /** A mode's start slips under its card; greyed out with it where it can't be played. */
  const starts = (m: GameMode, disabled: boolean) =>
    m.starts && (
      <span className="mode-starts">
        {m.starts.map((s) => (
          <button
            key={s.id}
            type="button"
            className="mode-start"
            data-tap
            data-chosen={s.chosen || undefined}
            disabled={disabled}
            aria-label={`${m.title}, ${s.label}: ${s.size.join(", ")}`}
            onPointerDown={() => void prepare?.(m.id).catch(() => undefined)}
            onClick={() => {
              s.onPick();
              pick(m.id);
            }}
          >
            <span className="mode-start-label">{s.label}</span>
            {s.size.map((line) => (
              <span key={line} className="mode-start-size">
                {line}
              </span>
            ))}
          </button>
        ))}
      </span>
    );

  /** One mode's card; one still being built stands greyed out where it can't be tested. */
  const card = (m: GameMode, place?: CSSProperties) =>
    m.unfinished && !canPlayUnfinished() ? (
      <li key={m.id} className={m.starts ? "mode-has-starts" : undefined} style={place}>
        <div
          className={`game-card mode-card disabled${pictureCard(previews?.[`${m.id}.webp`])}`}
          role="button"
          aria-disabled
          data-mode={m.id}
          onPointerDown={(e) => {
            heldMode.current = m.id;
            unlockHold.props.onPointerDown(e);
          }}
          onPointerUp={unlockHold.props.onPointerUp}
          onPointerCancel={unlockHold.props.onPointerCancel}
          onContextMenu={unlockHold.props.onContextMenu}
        >
          <CardPicture emoji={m.emoji} picture={previews?.[`${m.id}.webp`]} />
          <span className="game-title">{m.title}</span>
          {unfinishedBadge}
        </div>
        {starts(m, true)}
      </li>
    ) : (
      <li key={m.id} className={m.starts ? "mode-has-starts" : undefined} style={place}>
        <button
          type="button"
          className={`game-card mode-card${m.art ? " mode-art-card" : pictureCard(previews?.[`${m.id}.webp`])}`}
          {...(m.href ? loadOnIntent(m.href) : { onPointerDown: () => void prepare?.(m.id).catch(() => undefined) })}
          onClick={() => pick(m.id)}
          data-mode={m.id}
          aria-label={m.art ? [m.title, m.note].filter(Boolean).join(": ") : undefined}
          title={m.art ? [m.title, m.note].filter(Boolean).join(": ") : undefined}
        >
          {m.art ? (
            <span className="mode-art">{m.art}</span>
          ) : (
            <>
              <CardPicture emoji={m.emoji} picture={previews?.[`${m.id}.webp`]} />
              <span className="game-title">
                {m.title}
                {m.note && <small className="game-note">{m.note}</small>}
              </span>
            </>
          )}
          {m.tag && <span className="mode-tag">{m.tag}</span>}
          {m.unfinished
            ? unfinishedBadge
            : m.id === mode &&
              (modes?.length ?? 0) > 1 && (
                <span className="badge">
                  {t({ de: "zuletzt", ru: "в прошлый раз", en: "last time", zh: "上次玩的", hi: "पिछली बार", es: "la última vez", ar: "آخر مرة" })}
                </span>
              )}
        </button>
        {starts(m, false)}
      </li>
    );

  const pick = (id: string) => {
    onMode?.(id);
    const href = modes?.find((m) => m.id === id)?.href;
    if (href) turnTo(href, "forward");
    else void start(true, id);
  };

  return (
    <main className="start-screen">
      <Sky />
      {/* The settings' small round sign right next to the way back: for grown-ups, out of the cards' way, taking no row of their own. */}
      <MenuHead
        to={back}
        back={backText}
        title={title}
        tools={
          <>
            {settings && (
              <PanelButton
                open={settingsOpen}
                onClick={() => setSettingsOpen(!settingsOpen)}
                icon={<span>⚙️</span>}
                label={t({ de: "Einstellungen", ru: "Настройки", en: "Settings", zh: "设置", hi: "सेटिंग्स", es: "Ajustes", ar: "الإعدادات" })}
              />
            )}
            {levelFold && level && (
              <LevelMenu label={levelFold.label} summary={levelFold.chosen}>
                {level}
              </LevelMenu>
            )}
          </>
        }
      >
        {levelInHead && level && <div className="mode-level">{level}</div>}
        {levelFold && level && <div className="mode-level level-beside">{level}</div>}
      </MenuHead>
      {settingsOpen && settings && <section className="settings">{settings}</section>}
      {/* Right under the title, so it stays in sight however long the options get. Centred in the room the
          cards leave (data-spread), so the back link and the grown-ups' buttons stay in the top row. */}
      {modes ? (
        <section
          className="mode-picker"
          data-spread
          aria-label={t({
            de: "Spielart wählen",
            ru: "Выбрать игру",
            en: "Choose a way to play",
            zh: "选择玩法",
            hi: "खेलने का तरीका चुनें",
            es: "Elegir modo de juego",
            ar: "اختيار طريقة اللعب",
          })}
        >
          {!levelInHead && !levelFold && level && <div className="mode-level">{level}</div>}
          <ul ref={grid.ref} className={`game-list mode-list ${grid.className}`} style={grid.style}>
            {groups
              ? groups.map((g, i) => {
                  // The cards run on from group to group (flowGroups): each card has its own cell, the frame comes in
                  // one piece per row the group touches.
                  const first = groups.slice(0, i).reduce((n, before) => n + before.modes.length, 0);
                  return (
                    <li key={g.kind ?? ""} className="mode-group">
                      {grid.frames
                        ?.filter((f) => f.group === i)
                        .map((f) => (
                          <span key={f.key} className="mode-group-frame" style={f.style} aria-hidden />
                        ))}
                      {g.kind && (
                        <span className="mode-group-label" style={grid.labels?.[i]} aria-hidden>
                          {g.kind}
                        </span>
                      )}
                      <ul className="mode-group-cards" aria-label={g.kind}>
                        {g.modes.map((m, j) => card(m, grid.cells?.[first + j]))}
                      </ul>
                    </li>
                  );
                })
              : modes.map((m) => card(m))}
          </ul>
        </section>
      ) : (
        <button type="button" className="start-button" data-spread onClick={() => void start(true)}>
          <span className="start-icon" aria-hidden>
            ▶
          </span>
          {t({ de: "Los geht’s!", ru: "Поехали!", en: "Let’s go!", zh: "出发！", hi: "चलो!", es: "¡Vamos!", ar: "هيّا بنا!" })}
        </button>
      )}
      <PlaytimeNote />
      <SeoText />
    </main>
  );
}

/**
 * The small round sign next to the way back (⚙️): opens its panel below the top row, or folds it away
 * again. Its name is only a tooltip and read out, so it takes no more room than the sign.
 */
function PanelButton({ open, onClick, icon, label }: { open: boolean; onClick: () => void; icon: ReactNode; label: string }) {
  return (
    <button type="button" className="home-menu-button icon-only panel-icon" aria-expanded={open} aria-label={label} title={label} onClick={onClick}>
      {icon}
    </button>
  );
}
