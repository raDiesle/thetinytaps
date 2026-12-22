import {
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Link, useNavigate } from "react-router";
import { FullscreenButton } from "@/components/FullscreenButton";
import { Logo } from "@/components/Logo";
import { RoomSearch } from "@/components/SiteSearch";
import { RoomDrawer, RoomNotes } from "@/components/RoomOptions";
import { DRAFT_PICK_MS, StoryTagDraft, storyTagDraft } from "@/components/StoryTagDrafts";
import { TrophySign } from "@/components/TrophySign";
import { VideoMark } from "@/components/VideoMark";
import { WhatsNew } from "@/components/WhatsNew";
import { type WorldId, WorldCardScene } from "@/components/Worlds";
import { bookIdOf, CATEGORIES, calendarHref, hasPage, SHELF, shelfVolumes } from "@/content/games";
import { SORT_SPINES, SORTS } from "@/games/everyday/names";
import { openSort } from "@/games/everyday/openSort";
import type { StorySort } from "@/games/everyday/stories";
import { OPEN_EDITOR } from "@/games/rewards/openEditor";
import { takeOutBook } from "@/lib/bookTravel";
import { hasTouch } from "@/lib/device";
import { useFigure } from "@/lib/common";
import { type EnglishFirst, type Localized, type Texts, useT } from "@/lib/language";
import { CALENDAR_TITLE, LEARNING_GAMES, READ_ALOUD_STORIES } from "@/lib/sharedTexts";
import { afterPageMotion } from "@/lib/pageMotion";
import { tripleTapSwitch } from "@/lib/pictureKey";
import { useTimers } from "@/lib/timers";
import { loadOnIntent, pageCodeSoon } from "@/lib/preloadPages";
import { playChimeNote, playKnock } from "@/lib/sfx";
import { BOOK_ASPECT, DAILY_TALL, planShelf, type ShelfCell, type ShelfLayout, type ShelfRect, toySpan, railUnder } from "@/lib/shelfLayout";
import pictures from "./bilder/*.webp?glob";

/** The picture hanging on the wall where there is room: the fox family and the bear family reading together. */
const READING = pictures["buch-cover.webp"];

/**
 * A book on the shelf: a category, opening on its page (its table of contents) or on its only game, standing with its
 * cover out; or a game of a category whose games stand apart, standing with its spine out (`colour` its cloth).
 */
interface ShelfBook {
  /** Its `data-book`, by which the way back finds its gap (`shelfBookOf` in bookTravel.ts). */
  id: string;
  href: string;
  world: WorldId;
  title: Texts;
  /** The short name on its spine (`Game.spine`), where it stands spine out; else its title. */
  spineTitle?: Texts;
  blurb: Texts;
  emoji: string;
  /** The picture pasted on its cover (`bilder/cover-<category>.webp`); without one a piece of its world and its emoji. */
  cover?: string;
  /** A category's games, shown on its cover as a collage where it has no picture. */
  games?: string[];
  /** The cloth of a book standing spine out. */
  colour?: string;
  /** The small picture from its game on the label of a book standing spine out (`bilder/spine-<id>.webp`). */
  spine?: string;
  /**
   * The same picture with the child as a girl (`bilder/spine-<id>-maedchen.webp`), where its game draws the child:
   * shown when „Mädchen“ is chosen, on the spine and on the cover it flies with (`useSpine`).
   */
  spineGirl?: string;
  /** A game standing as several books tied together with a ribbon (`Game.volumes`): those books, spine out. */
  volumes?: ShelfBook[];
  /** A game standing as one ring-bound desk calendar (`Game.calendar`, `ShelfCalendar`) instead of its volumes' books. */
  calendar?: boolean;
  /** What the page it opens is told (`navigate`'s state): the calendar opens the Zeitplan right in its editor. */
  state?: unknown;
  /** One of the read-aloud stories (`Game.series`): standing together in the series' cloth under their own sign. */
  series?: boolean;
  /** The read-aloud stories' last thing, a stack of books lying flat, one per sort (`Game.stack`, `ShelfStack`). */
  stack?: boolean;
  /** Its game plays like a short film with music (`Game.video`): its spine's label carries the `VideoMark`. */
  video?: boolean;
  /** A toy standing on the board instead of a book (`Category.toy`), narrower than a picture book (`toySpan`). */
  toy?: "poster";
  /** The picture on a toy's poster (`bilder/plakat-<category>.webp`, made by `bun run previews`). */
  poster?: string;
}

/**
 * The cloth of each group's books, in the colour of the group's sign under them (`GroupSign`, `--paint` in
 * bookshelf-books.css): a book's colour says which sign it belongs to, and the shelf stays calm with three colours
 * instead of one per book (user request, 17 December 2026). A book is told apart by the picture on it, not its cloth.
 * The learning games' green is a light one, since their titles are printed on it in ink.
 */
const GROUP_CLOTH: Record<ShelfGroup, string> = { helpers: "#eeb238", stories: "#8a57b0", learning: "#86c077" };

/**
 * How wide each book spine out stands, in picture books' widths: wide enough for its name in one line, big enough to
 * read, and thick enough for a child's finger (user feedback, November 2026; six books once had 1.6 together, then
 * 0.27 each was still too thin to hit on a phone).
 */
const DAILY_SPINE = 0.38;

/**
 * How wide the ring calendar stands among the books spine out, in their widths (`Game.calendar`): as wide as the three
 * books tied together it replaced (user request, 26 November 2026), so its picture of a day's plan can be made out.
 */
const CALENDAR_SPINES = 3;

/**
 * How wide the stack of story books lies among the books spine out, in their widths (`ShelfStack`): long enough for a
 * sort's short name across each book in one line, big enough to read (user request, 8 December 2026).
 */
const STACK_SPINES = 1.8;

/** The sorts from the top of the stack down, as their cards follow each other in the game. */
const STACK_SORTS = Object.keys(SORTS) as StorySort[];

/**
 * The room between the helpers and the read-aloud stories, in picture books' widths: a little more than between two
 * books, so the two groups and their signs are seen apart (the bookends that parted them were taken out, user request,
 * 8 December 2026).
 */
const SERIES_GAP = 0.08;

/**
 * How wide the ring calendar may grow, in its height (`--wide` in bookshelf-books.css): wider it looked too wide
 * (user request, 27 November 2026).
 */
const CALENDAR_WIDE = 0.95;

/**
 * The room a book leaning left needs at its foot where it rests against the tied books upright left of it, in picture
 * books' widths: without it the book leant into them and hid half its name (the book „Abstillen“, November 2026).
 */
const LEAN_ROOM = 0.13;

/** Each place's width in picture books' widths. */
const spansFor = (upright: boolean) => PLACES.map((place) => (place[0].colour ? DAILY_SPAN : place[0].toy ? toySpan(upright) : 1));

/**
 * The trophy sign's width for a board's books `bh` high, as `--trophy-sign` in bookshelf.css sets it: the room kept free
 * at the right end of the lowest board of picture books, where it is nailed into the corner (user request, 8 December
 * 2026: with the column of things gone, the books grew into the corner it had, and the sign lay over the last book). At
 * 0.4 of the books' height it is a small sign beside them, never a book's size (user request, 8 December 2026: at 0.56,
 * up to 124 px, it was too big); `TrophySign.test.ts` keeps it and the CSS alike.
 */
const trophyKeep = (bh: number) => Math.min(90, Math.max(52, bh * 0.4));

/** That room in picture books' widths (the sign's 0.4 over `BOOK_ASPECT`), kept beside the last picture book in the plan (`ShelfOptions.keep`). */
const TROPHY_SPAN = 0.5;

/** The room the plan keeps for the trophy sign: beside the last picture book, `TROPHY_SPAN` wide. */
const trophyRoom = () => ({ place: PLACES.findLastIndex((place) => !place[0].colour && !place[0].toy), span: TROPHY_SPAN });

/**
 * The room between two of the everyday helpers' books, in picture books' widths (`--daily-gap`): spread apart, each
 * is seen as a book of its own and a finger finds it, never its neighbour (user request, 29 November 2026: pressed
 * together they looked crowded, once the carved words' place beside them was gone).
 */
const DAILY_GAP = 0.1;

/**
 * The shelf's places, each standing where a picture book can: a picture book, or the books of a category whose games
 * stand apart, side by side with their spines out in the room of one picture book.
 */
const PLACES: ShelfBook[][] = [];
for (const entry of SHELF) {
  const c = entry.category;
  const last = PLACES.at(-1);
  const book: ShelfBook = {
    id: entry.id,
    href: entry.href,
    world: c.id as WorldId,
    title: entry.game?.title ?? c.title,
    spineTitle: entry.game?.spine,
    blurb: entry.game?.blurb ?? c.blurb,
    emoji: entry.game?.emoji ?? c.emoji,
    cover: entry.game ? undefined : pictures[`cover-${c.id}.webp`],
    games: !entry.game && hasPage(c) ? c.games.map((g) => g.emoji) : undefined,
    toy: c.toy,
    poster: c.toy ? pictures[`plakat-${c.id}.webp`] : undefined,
    series: entry.game?.series,
    stack: entry.game?.stack,
    video: entry.game?.video,
  };
  const volumes = (entry.game && shelfVolumes(entry.game))?.map(
    (v): ShelfBook => ({
      ...book,
      id: bookIdOf(v.href),
      href: v.href,
      title: v.title,
      spineTitle: undefined,
      emoji: v.emoji,
      colour: GROUP_CLOTH.helpers,
      spine: pictures[`spine-${bookIdOf(v.href)}.webp`],
      spineGirl: pictures[`spine-${bookIdOf(v.href)}-maedchen.webp`],
    }),
  );
  const calendar = entry.game?.calendar ? { href: calendarHref(entry.game), calendar: true, state: OPEN_EDITOR } : undefined;
  const daily = (): ShelfBook => ({
    ...book,
    colour: GROUP_CLOTH[book.series ? "stories" : "helpers"],
    spine: pictures[`spine-${book.id}.webp`],
    spineGirl: pictures[`spine-${book.id}-maedchen.webp`],
    volumes,
    ...calendar,
  });
  if (!entry.game) PLACES.push([book]);
  else if (last?.[0].colour && last[0].world === book.world) last.push(daily());
  else PLACES.push([daily()]);
}

/**
 * The everyday helpers in the order they stand: the ring calendar first, at the board's far left under the app's name,
 * and the books right of it (user request, 29 November 2026: the calendar, the shelf's eye-catcher, stood at the right
 * wall, where the eye comes last).
 */
const inShelfOrder = (books: ShelfBook[]) => [...books.filter((b) => b.calendar), ...books.filter((b) => !b.calendar)];

/**
 * How wide the books spine out stand together, in picture books' widths: each book's and each tied volume's width, the
 * room between them (`DAILY_GAP`), at the foot of a book leaning against the tied books, and the room parting the
 * read-aloud stories from the helpers (`SERIES_GAP`). A new everyday helper widens it, never squeezes the rest.
 */
const DAILY_SPAN = (() => {
  const books = inShelfOrder(PLACES.find((place) => place[0].colour) ?? []);
  const spines = books.reduce((n, book) => n + (book.volumes?.length ?? (book.calendar ? CALENDAR_SPINES : book.stack ? STACK_SPINES : 1)), 0);
  const upright = (book?: ShelfBook) => Boolean(book?.volumes || book?.calendar);
  const leaning = books.filter((book, i) => !upright(book) && upright(books[i - 1])).length;
  const parted = books.some((book) => book.series) ? SERIES_GAP : 0;
  return spines * DAILY_SPINE + (books.length - 1) * DAILY_GAP + leaning * LEAN_ROOM + parted;
})();

/**
 * The colours of the books standing with their spines out beside the picture books, only to fill the shelf: dusty and
 * dim, so that they are plainly not what is there to be taken – the books that open something are bright, labelled
 * and glowing (user feedback, November 2026).
 */
const SPINE_COLOURS = ["#5e4f44", "#475057", "#685e4b", "#515647", "#594c51", "#464750", "#645649", "#4d5450", "#5c574d", "#504a43"];

/**
 * The sign with the app's name hanging in front of a wide shelf: its letters' size for the room's height (at most
 * `SIGN_MAX` px), and its board's width and height in those (the name in one line, the sign's padding and frame, as
 * measured in the page). In one line, low and wide, at the shelf's far left over the tops of the books (user request,
 * 29 November 2026: in two or three lines it stood tall and looked odd).
 */
const SIGN_SIZE = 0.055;
const SIGN_MAX = 48;
const SIGN_EMS = 11;
const SIGN_BOARD = 1.47;
/** How far the foxes on its o rise above its board, in its letters' size: the plan keeps them on the screen. */
const SIGN_FOXES = 0.4;

/**
 * The least height of the shelf's legs, for the room's: the bottom's middle where browsers note how to leave
 * fullscreen; and in px, so the sign „Offline spielen“ hanging between them under the globe can be read and tapped.
 * Short on a phone, where the books need every px (user request, 29 November 2026: 46 px of legs left the top books
 * small); the sign hangs closer under the shelf there (`--hang`), clear of the Impressum.
 */
const LEGS = 0.1;
const MIN_LEGS = 34;

/** The eye's distance from the shelf and its height on it, as share of the shelf's (`perspective` in bookshelf.css). */
const EYE = 1300;
const EYE_HEIGHT = 0.36;
/** How deep the shelf is, in book heights (`--d` in bookshelf.css). */
const DEPTH = 0.56;

/**
 * A book only filling the shelf, tapped: it rocks on its board with a soft knock and stays where it is, so a child sees
 * the tap was felt even though this book opens nothing (user feedback, November 2026).
 */
function nudge(e: PointerEvent<HTMLElement>) {
  const book = (e.target as Element).closest<HTMLElement>(".shelf-spines > .shelf-spine, .shelf-lying");
  if (!book) return;
  book.classList.remove("nudged");
  // Read once so that the rocking starts again on a second tap while it still rocks.
  void book.offsetWidth;
  book.classList.add("nudged");
  book.addEventListener("animationend", () => book.classList.remove("nudged"), { once: true });
  playKnock(book.classList.contains("shelf-lying") ? 420 : 560);
}

/**
 * The home page: a room with a bookshelf, the first thing a visit sees. Each category is a picture
 * book standing in its middle compartments with its cover out, room round each; a tap takes it out and opens it
 * (bookTravel.ts). The shelf is all books, side to side: the grown-ups' options are a drawer under it at its right
 * (RoomDrawer: play time, who plays, offline, with the language and the music as brass plates on its front), and what
 * grown-ups read about the app and how to write to us (the „i“ block with a letter, RoomNotes) stands under it at its left (user request, 8
 * December 2026: the column of things at the shelf's right took the books' room). The app's name is a painted sign
 * hanging on chains: in front of a wide shelf standing on legs, down into its top compartment, above an upright one's.
 * The fullscreen button is a small sign nailed onto the shelf's top right corner. Drawn in 3D – each compartment a box
 * going back, the boards seen from the eye's height – but still: nothing moves until it is tapped. The room fills the
 * screen and nothing follows below it: `legal` (Impressum, Datenschutz) stands small in its bottom right corner.
 */
export function Bookshelf({ secretProps, legal }: { secretProps: HTMLAttributes<HTMLElement>; legal?: ReactNode }) {
  const navigate = useNavigate();
  const room = useRef<HTMLDivElement>(null);
  // Three quick taps on the app's name switch the picture keys on or off (src/lib/pictureKey.ts).
  const [keySwitch] = useState(tripleTapSwitch);
  const [plan, setPlan] = useState<{ layout: ShelfLayout; roomWidth: number; spans: number[]; sign: number } | null>(null);

  // The shelf's plan follows the room it has (the screen turned, the window resized).
  useLayoutEffect(() => {
    const box = room.current;
    if (!box) return;
    // The inputs the plan was made from: the same again (the room's own resize after the plan changed its height, the
    // window's resize event after the observer's) plans nothing anew, so the 3D shelf is drawn once, not three times.
    let planned = "";
    const measure = () => {
      const [width, height] = [box.clientWidth, box.clientHeight];
      // The screen's shape decides, not the room's: the room's height follows the plan (`data-plan` in bookshelf.css).
      const upright = window.innerWidth / window.innerHeight < 0.95;
      const inputs = `${width}×${height}${upright ? " upright" : ""}`;
      if (inputs === planned) return;
      planned = inputs;
      const sign = Math.min(SIGN_MAX, Math.max(17, height * SIGN_SIZE));
      const options = {
        upright,
        sign: { width: sign * SIGN_EMS, height: sign * SIGN_BOARD, rise: sign * SIGN_FOXES },
        legs: Math.min(90, Math.max(MIN_LEGS, height * LEGS)),
        // A computer without a touch screen: the books may stand closer and grow by it (`MOUSE_BOOK_GAP`).
        mouse: !hasTouch(),
      };
      const spans = spansFor(upright);
      setPlan({ layout: planShelf(width, height, spans, { ...options, keep: trophyRoom() }), roomWidth: width, spans, sign });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  /** Takes `book` out of the shelf from the element `from` (its box on the board) and opens it. */
  const takeFrom = (book: ShelfBook, from: HTMLElement) =>
    takeOutBook(from, () => navigate(book.href, book.state === undefined ? undefined : { state: book.state }));
  const take = (book: ShelfBook) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    takeFrom(book, e.currentTarget);
  };

  const layout = plan?.layout;
  const margin = layout && plan ? (plan.roomWidth - layout.width) / 2 : 0;
  const style = layout
    ? ({
        "--bh": `${layout.bookHeight}px`,
        "--gap": layout.gap,
        "--daily-gap": DAILY_GAP,
        "--daily-tall": DAILY_TALL,
        "--toy-span": toySpan(layout.upright),
        "--post": `${layout.frame.post}px`,
        "--crown": `${layout.frame.crown}px`,
        "--plinth": `${layout.frame.plinth}px`,
        ...(!layout.upright && { "--sign": `${plan?.sign}px` }),
        "--legs": `${layout.legs}px`,
        width: `${layout.width}px`,
        height: `${layout.height}px`,
      } as CSSProperties)
    : undefined;

  return (
    <main className="room">
      <div className="room-scene" data-plan={layout?.upright ? "upright" : "wide"}>
        <div className="room-wall" aria-hidden />
        <div className="room-floor" aria-hidden />
        {READING && margin > 200 && (
          <span
            className="room-picture"
            style={{ width: Math.min(margin - 60, 300), left: `calc(var(--side) + ${(margin - Math.min(margin - 60, 300)) / 2}px)` }}
            aria-hidden
          >
            <img src={READING} alt="" decoding="async" />
          </span>
        )}
        <div className="room-shelf-place" ref={room}>
          {layout && (
            <div className="shelf" style={style}>
              {/*
               * The app's name, painted on a sign in one line: hanging in front of a wide shelf at its far left, over the
               * tops of the books in its top compartment, above an upright one's left end.
               */}
              <div className="shelf-sign" style={layout.sign && { left: layout.sign.x, top: layout.sign.y }} onPointerDown={keySwitch}>
                <Logo secretProps={secretProps} />
              </div>
              {/*
               * The menu, a little paper sign pinned up in the top right corner of the everyday helpers' compartment,
               * above the stack of more stories (RoomSearch, user request, 8 December 2026).
               */}
              <RoomSearch {...searchSignAt(layout)} />
              {/*
               * The fullscreen button, a little sign nailed onto the shelf's top right corner (user request, November
               * 2026): above the shelf it took a strip of the screen the books now have.
               */}
              <FullscreenButton className="shelf-fullscreen" />
              {/*
               * The way to the trophy room: a wooden sign nailed into the bottom right corner of the picture books'
               * compartment, at the end of the learning games' board, reaching left into it (user requests, November and
               * 8 December 2026).
               */}
              <TrophySign {...trophySignAt(layout)} />
              <div className="shelf-box" onPointerDown={nudge}>
                <span className="shelf-back" />
                {layout.cells.map((cell, i) => (
                  <Compartment
                    key={i}
                    cell={cell}
                    layout={layout}
                    spans={plan.spans}
                    seed={i * 5}
                    label={labelOf(cell, layout)}
                    keep={cell === trophyCellOf(layout) ? trophyKeep(cell.bh ?? layout.bookHeight) : 0}
                  >
                    {cell.books?.map((b) =>
                      PLACES[b][0].colour ? (
                        <DailyGroup key={PLACES[b][0].id} books={PLACES[b]} take={take} takeFrom={takeFrom} />
                      ) : PLACES[b][0].toy ? (
                        <ShelfToy key={PLACES[b][0].id} book={PLACES[b][0]} />
                      ) : (
                        <Book key={PLACES[b][0].id} book={PLACES[b][0]} onClick={take(PLACES[b][0])} />
                      ),
                    )}
                  </Compartment>
                ))}
                {layout.planks.map((p, i) => (
                  <span key={i} className={`shelf-plank${p.w > p.h ? " board" : ""}`} style={rect(p)} />
                ))}
                <span className="shelf-post left" />
                <span className="shelf-post right" />
                <span className="shelf-crown" />
                <span className="shelf-plinth" />
              </div>
              {/*
               * Standing on four legs at its corners, none in the middle, so the bottom of the screen's middle, where the
               * browser shows how to leave fullscreen, holds nothing to tap. The back legs stand behind the front ones.
               */}
              <span className="shelf-legs" aria-hidden>
                <span className="back" />
                <span className="back" />
                <span />
                <span />
              </span>
              {/*
               * Under the shelf, inside its front legs: at the left the „i“ block with its letter, at the right the
               * grown-ups' drawer (user request, 8 December 2026) – the middle stays free for the browser's note.
               */}
              <div className="shelf-under left">
                <RoomNotes />
              </div>
              <div className="shelf-under right">
                <RoomDrawer />
              </div>
              <WhatsNew />
            </div>
          )}
        </div>
        {legal && <nav className="room-legal">{legal}</nav>}
      </div>
    </main>
  );
}

/**
 * The books of a category whose games stand apart, spines out side by side, marked as groups by a library's label with
 * its name clipped on the board's edge under them (chosen from four drafts, user decision, November 2026). A game with
 * several parts stands as its books tied together with a red ribbon (`BookBundle`), or as one ring-bound calendar
 * (`ShelfCalendar`): the Belohnungstafel's, glowing brightest, so it is what the eye finds first – first on the board at
 * its far left, under the app's name, the books right of it (`inShelfOrder`). They begin the top board at its far left,
 * a little apart from each other (`DAILY_GAP`). The read-aloud stories (`Game.series`) stand together as one series, a
 * little further apart from the routines (`SERIES_GAP`), and the sign „Read-Aloud Stories“ hangs under them, the category's „Everyday Helpers“ under the calendar and
 * the routines left of them (user request, 8 December 2026): each rail spans its own books, measured in the page
 * (`useGroupRails`), since the calendar's width and the books' depend on the screen.
 */
function DailyGroup({
  books,
  take,
  takeFrom,
}: {
  books: ShelfBook[];
  take: (book: ShelfBook) => (e: MouseEvent<HTMLAnchorElement>) => void;
  takeFrom: (book: ShelfBook, from: HTMLElement) => void;
}) {
  const t = useT();
  const name = t(CATEGORIES.find((c) => c.id === books[0].world)?.title ?? books[0].title);
  const ordered = inShelfOrder(books);
  const first = ordered.findIndex((book) => book.series);
  const last = ordered.findLastIndex((book) => book.series);
  const row = useRef<HTMLSpanElement>(null);
  const rails = useGroupRails(row, first, last);

  return (
    <span className="shelf-daily-row" style={{ "--span": DAILY_SPAN, "--lean-room": LEAN_ROOM, "--series-gap": SERIES_GAP } as CSSProperties}>
      <span className="shelf-daily-books" ref={row}>
        {ordered.map((book, i) =>
          book.calendar ? (
            <ShelfCalendar key={book.id} book={book} onClick={take(book)} />
          ) : book.stack ? (
            <ShelfStack key={book.id} book={book} take={take} takeFrom={takeFrom} />
          ) : book.volumes ? (
            <BookBundle key={book.id} volumes={book.volumes} take={take} />
          ) : (
            <SpineBook key={book.id} book={book} onClick={take(book)} first={i === first} />
          ),
        )}
        {first < 0 ? (
          <GroupSign name={name} group="helpers" />
        ) : (
          rails && (
            <>
              <GroupSign name={name} group="helpers" style={rails.helpers} />
              <GroupSign name={t(READ_ALOUD_STORIES)} group="stories" style={rails.stories} />
            </>
          )
        )}
      </span>
    </span>
  );
}

/**
 * Where the two signs' rails run under the top board's books: the helpers' from the first thing on the board to the
 * last before the read-aloud stories, the stories' from their first book (`first`) to their last (`last`). Measured in
 * the page from the books' places in their row (their leaning and turning left aside), again whenever one of them
 * changes its size.
 */
function useGroupRails(row: RefObject<HTMLSpanElement | null>, first: number, last: number) {
  const [rails, setRails] = useState<{ helpers: CSSProperties; stories: CSSProperties }>();
  useLayoutEffect(() => {
    const el = row.current;
    if (first < 1 || !el) return;
    const things = () => [...el.children].filter((child): child is HTMLElement => child instanceof HTMLElement && !child.classList.contains("shelf-group"));
    const span = (from: HTMLElement, to: HTMLElement): CSSProperties => ({
      left: `calc(${from.offsetLeft}px - var(--bh) * 0.02)`,
      right: "auto",
      width: `calc(${to.offsetLeft + to.offsetWidth - from.offsetLeft}px + var(--bh) * 0.04)`,
    });
    const measure = () => {
      const all = things();
      if (!all[last]) return;
      setRails({ helpers: span(all[0], all[first - 1]), stories: span(all[first], all[last]) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const child of things()) observer.observe(child);
    observer.observe(el);
    return () => observer.disconnect();
  }, [row, first, last]);
  return rails;
}

/**
 * The sort whose book was taken from the stack last: its book is the one the way back finds (`data-book`), so a book
 * goes back to the place it was taken from. Kept for the visit, like the shelf itself.
 */
let lastSort: StorySort | undefined;

/** Pictures of the read-aloud stories for the tag's drafts that show them (`StoryTagDrafts.tsx`). */
const DRAFT_PICTURES = ["kita", "grosses-bett", "abstillen", "haare-waschen"].map((id) => pictures[`spine-${id}.webp`]).filter((src): src is string => !!src);

/**
 * „All Stories“ (`Game.stack`, user request, 8 December 2026: chosen from six drafts, after a crate with the one book;
 * „More Stories“ until 21 December 2026): a stack of books lying flat, one for each sort of the everyday stories
 * (`SORTS`), its short name across its spine on a paper label in one line (`SORT_SPINES`), all in the stories' cloth, and
 * „All Stories“ in two lines on a big sunny yellow tag taped on top (`TagLines`; user choice of four drafts, 21 December
 * 2026: the small cream tag was hardly seen). Once the shelf lies still (`data-light`) a soft light wanders slowly round
 * the tag's edge, now and then – besides the trophy sign's glints the one thing on the shelf that moves by itself (user
 * decision, 21 December 2026, so grown-ups find all the stories; a glow lighting up twice with a glint on its corner,
 * the first try, blinked too much, user feedback the same day). A tap on a book takes
 * it out – it stands up as it lifts (`data-lying` in bookTravel.ts) and flies as the stories' book – and opens the game
 * at that sort's cards (`openSort`). A tap on the tag takes the pile's top book and opens the stories' own menu at its
 * top, with every sort and story in their groups – never the shelf's menu (`RoomSearch`), whose map it opened until 21
 * December 2026 (user request: „man soll das normale Menü der Stories sehen, nicht das Such-Menü“).
 */
function ShelfStack({
  book,
  take,
  takeFrom,
}: {
  book: ShelfBook;
  take: (book: ShelfBook) => (e: MouseEvent<HTMLAnchorElement>) => void;
  takeFrom: (book: ShelfBook, from: HTMLElement) => void;
}) {
  const t = useT();
  const back = lastSort ?? STACK_SORTS[0];
  const tag = t(book.spineTitle ?? book.title);
  const [light, setLight] = useState(false);
  // Its light waits until the shelf lies still: nothing moves while a book flies back into its gap.
  useEffect(() => afterPageMotion(() => setLight(true)), []);
  // Drafts of the tag (`?stapel=1` … `4`, StoryTagDrafts.tsx), until the user picks one.
  const [draft] = useState(storyTagDraft);
  const [picked, setPicked] = useState(false);
  const { later } = useTimers();
  return (
    <span className="shelf-story-stack" style={{ "--spines": STACK_SPINES, "--count": STACK_SORTS.length } as CSSProperties}>
      <button
        type="button"
        className="shelf-story-tag"
        data-light={light || undefined}
        data-draft={draft.variant || undefined}
        data-picked={picked || undefined}
        title={tag}
        data-tap
        {...loadOnIntent(book.href)}
        onClick={(e) => {
          // The top book, right under the tag, flies – and is the one the way back puts on the pile again.
          const top = e.currentTarget.parentElement?.querySelector<HTMLElement>(".shelf-story-book");
          if (!top) return;
          lastSort = STACK_SORTS[0];
          if (!draft.variant) return takeFrom(book, top);
          if (picked) return;
          setPicked(true);
          later(() => {
            setPicked(false);
            takeFrom(book, top);
          }, DRAFT_PICK_MS);
        }}
      >
        {draft.variant ? <StoryTagDraft variant={draft.variant} worm={draft.worm} text={tag} pictures={DRAFT_PICTURES} /> : <TagLines text={tag} />}
      </button>
      {STACK_SORTS.map((sort, i) => {
        const name = t(SORT_SPINES[sort]);
        const sortBook: ShelfBook = { ...book, spineTitle: SORT_SPINES[sort], state: openSort(sort) };
        const style = {
          "--c": book.colour,
          "--w1": book.colour,
          // Each a little shorter or longer and pushed a little aside, as books lie on a pile.
          "--lw": `${[0.9, 0.96, 0.88, 1, 0.92, 0.97][i % 6]}`,
          "--lx": `${[2, -2, 3, -1, 1, -3][i % 6]}%`,
        } as CSSProperties;
        const pick = take(sortBook);
        return (
          <Link
            key={sort}
            to={book.href}
            state={sortBook.state}
            className="shelf-story-book"
            style={style}
            data-lying
            data-book={sort === back ? book.id : undefined}
            data-world={book.world}
            data-tap
            aria-label={`${t(book.title)}: ${t(SORTS[sort])}`}
            title={t(SORTS[sort])}
            {...loadOnIntent(book.href)}
            onClick={(e) => {
              lastSort = sort;
              pick(e);
            }}
          >
            <span className="box-front">
              <span className="shelf-story-label" style={{ "--len": [...name].length } as CSSProperties}>
                {name}
              </span>
            </span>
            <span className="box-left" />
            <span className="box-right" />
            <span className="box-top" />
            <span className="shelf-daily-book" data-world={book.world} data-spine style={style} hidden>
              <BookFaces book={sortBook} spine />
            </span>
          </Link>
        );
      })}
    </span>
  );
}

/**
 * The stack's paper tag, its name in two lines (user request, 8 December 2026: „Mehr Stories“, now „Alle Stories“, in two lines): broken at
 * its first space, or, in a language written without spaces (Chinese), after half its letters.
 */
function TagLines({ text }: { text: string }) {
  const letters = [...text];
  const at = text.indexOf(" ");
  const half = Math.ceil(letters.length / 2);
  const lines = at > 0 ? [text.slice(0, at), text.slice(at + 1)] : [letters.slice(0, half).join(""), letters.slice(half).join("")];
  return (
    <span className="shelf-story-tag-paper" style={{ "--len": Math.max(...lines.map((line) => [...line].length)) } as CSSProperties}>
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
      {/* The light wandering round its edge: one track across, one up and down, the light itself riding on both. */}
      <span className="shelf-story-trail" aria-hidden>
        <span className="shelf-story-trail-y">
          <span className="shelf-story-trail-light" />
        </span>
      </span>
    </span>
  );
}

/**
 * Books tied together with a red ribbon and a bow, each a part of one game with its own name on its spine (the
 * Belohnungstafel's three until they became a calendar): the ribbon shows they belong together, and each opens its own part.
 * Tied, they are one block standing upright (leaning, they looked unnatural), and one ribbon runs round all of them – a band on each book looked like
 * three small ribbons (user feedback, November 2026). They stand on the board like the books beside them – a box round
 * them looked as if it floated (user feedback, November 2026).
 */
function BookBundle({ volumes, take }: { volumes: ShelfBook[]; take: (book: ShelfBook) => (e: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <span className="shelf-bundle" style={{ "--volumes": volumes.length } as CSSProperties}>
      {volumes.map((book) => (
        <SpineBook key={book.id} book={book} onClick={take(book)} />
      ))}
      {volumes.length > 1 && (
        <span className="shelf-bundle-ribbon" aria-hidden>
          <RibbonBow />
        </span>
      )}
    </span>
  );
}

/**
 * The Belohnungstafel's calendar (user request, 26 November 2026: one thing instead of three books tied together): a
 * ring-bound desk calendar standing on the board as a tent – its pages leaning back on a cardboard stand behind them,
 * the two meeting in the rings on top like an upside-down V (user request, 26 November 2026: it should stand and look
 * 3D). Its page shows a day's plan under its name „Zeitplan & Belohnungstafel“, set big like the picture books'
 * titles, with a gear: two of the Tagesplan's pictures side by side and as big as the page allows on a sunny and a
 * sky-blue band filling the page, a small star at the middle of each picture's foot, and „Morning“ and „Afternoon“ small
 * in the middle between the two stars (user requests, 27 November 2026) – no reward, no plain white page (user request, 26 November 2026: small pictures on white paper with the reward
 * looked boring). First on its board, under the app's name, it stands at the left wall, turned to face right into the
 * room, its stand touching the wall and its front page clear of the post (user requests, 27 and 29 November 2026). One tap takes it out and opens the Zeitplan in
 * its editor, whose quick access reaches the other two parts. Its page is the cover that swings open as it flies
 * (`.shelf-book-cover`, bookTravel.ts; the tent's other parts stay behind). Still, like everything on the shelf, and
 * glowing as the shelf's eye-catcher.
 */
function ShelfCalendar({ book, onClick }: { book: ShelfBook; onClick: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const t = useT();
  const link = useRef<HTMLAnchorElement>(null);
  // Turned to face right, its stand swings out to the left by as much as the shelf's perspective makes of it, which
  // differs with every screen: so the room before the left wall is measured in the page, until the stand's left edge
  // meets the wall's inner face (`WALL_TOUCH`) – touching it, never cut off by the post (user requests, 27 and 29
  // November 2026). Standing under the app's name, it is as tall as it can be with its rings and name clear below the
  // name's sign (`--calendar-h`) – no lower (user request, 1 December 2026: kept clear of „mehr …“, which hung under the
  // sign then, it stood too low). Measured again when the compartment changes size.
  useLayoutEffect(() => {
    const calendar = link.current;
    const cell = calendar?.closest<HTMLElement>(".shelf-cell");
    const wall = cell?.querySelector<HTMLElement>(".shelf-wall.left");
    const stand = calendar?.querySelector<HTMLElement>(".shelf-calendar-stand");
    const above = [calendar?.closest(".shelf")?.querySelector<HTMLElement>(".shelf-sign")].flatMap((e) => e ?? []);
    if (!calendar || !cell || !wall || !stand) return;
    const fit = () => {
      calendar.style.removeProperty("--calendar-h");
      const scale = cell.getBoundingClientRect().width / cell.offsetWidth || 1;
      const top = stand.getBoundingClientRect();
      const over = Math.max(
        0,
        ...above.map((e) => e.getBoundingClientRect()).map((r) => (r.right > top.left && r.left < top.right ? (r.bottom + 4 * scale - top.top) / scale : 0)),
      );
      if (over > 0) calendar.style.setProperty("--calendar-h", `${calendar.offsetHeight - over}px`);
      // A few steps, since the room taken from the left moves the calendar's page and so its perspective too.
      for (let step = 0; step < 3; step++) {
        const scale = cell.getBoundingClientRect().width / cell.offsetWidth || 1;
        const face = wall.getBoundingClientRect();
        const over = (face.right - face.width * WALL_TOUCH - stand.getBoundingClientRect().left) / scale;
        if (Math.abs(over) < 0.5) break;
        const room = parseFloat(getComputedStyle(calendar).marginLeft) || 0;
        calendar.style.setProperty("--wall-room", `${Math.max(0, room + over)}px`);
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(cell);
    return () => observer.disconnect();
  }, []);
  return (
    <Link
      ref={link}
      to={book.href}
      state={book.state}
      className="shelf-calendar"
      style={{ "--spines": CALENDAR_SPINES } as CSSProperties}
      data-book={book.id}
      data-world={book.world}
      data-tap
      aria-label={t(book.title)}
      title={t(book.blurb)}
      {...loadOnIntent(book.href)}
      onClick={onClick}
    >
      <span className="shelf-calendar-shadow" aria-hidden />
      <span className="shelf-calendar-stand" aria-hidden>
        <span className="shelf-calendar-flipped" />
      </span>
      <span className="shelf-calendar-front">
        <span className="shelf-calendar-pages" aria-hidden />
        <span className="shelf-book-cover shelf-calendar-sheet">
          <CalendarRings />
          <span className="shelf-calendar-head" aria-hidden>
            <span className="shelf-calendar-title" style={{ "--len": longestWord(t(CALENDAR_TITLE)) } as CSSProperties}>
              {t(CALENDAR_TITLE)}
            </span>
            <CalendarGear />
          </span>
          <span className="shelf-calendar-day">
            {CALENDAR_PARTS.map((part) => (
              <span key={part.id} className="shelf-calendar-part" data-part={part.id} aria-hidden>
                <span className="shelf-calendar-label">{t(part.name)}</span>
                <span className="shelf-calendar-cards">
                  {part.cards.map((card) => (
                    <span key={card} className="shelf-calendar-card">
                      <img src={pictures[`kalender-${card}.webp`]} alt="" decoding="async" draggable={false} />
                      <CalendarStar />
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        </span>
      </span>
    </Link>
  );
}

/**
 * The calendar page's two parts of the day, each with its name and two of the Tagesplan's pictures in the day's order
 * (`bilder/kalender-<card>.webp`, copies of `src/games/rewards/bilder/`, cut to the figure and 240 px wide).
 */
const CALENDAR_PARTS: { id: string; name: EnglishFirst; cards: string[] }[] = [
  {
    id: "morning",
    name: { en: "Morning", de: "Vormittag", zh: "上午", hi: "सुबह", es: "Mañana", ar: "الصباح", ru: "Утро" },
    cards: ["fruehstueck", "zaehne"],
  },
  {
    id: "afternoon",
    name: { en: "Afternoon", de: "Nachmittag", zh: "下午", hi: "दोपहर", es: "Tarde", ar: "بعد الظهر", ru: "День" },
    cards: ["spielplatz", "malen"],
  },
];

/**
 * Where on the left wall's inner face, seen from the room, the calendar's stand ends: as a share of the face's width
 * from its back edge, so the stand, a little behind the page, meets the wall instead of going into it.
 */
const WALL_TOUCH = 0.3;

/** How many letters the longest word of a name has: what its size must fit into one line of the calendar's head. */
function longestWord(name: string): number {
  return Math.max(...name.split(/\s+/).map((word) => [...word].length));
}

/**
 * A gear beside the calendar's name, in the name's cream with a golden hub like the stars below: a tap on the calendar
 * opens the editor to set it up.
 */
function CalendarGear() {
  const teeth = 8;
  return (
    <svg className="shelf-calendar-gear" viewBox="0 0 40 40" aria-hidden>
      <g fill="#fff6dc" stroke="#133352" strokeWidth={1.2} strokeLinejoin="round">
        {Array.from({ length: teeth }, (_, i) => (
          <rect key={i} x={16.5} y={2.5} width={7} height={9} rx={1.6} transform={`rotate(${(i * 360) / teeth} 20 20)`} />
        ))}
        <circle cx={20} cy={20} r={12.5} />
      </g>
      <circle cx={20} cy={20} r={5} fill="#ffc531" stroke="#c07d0c" strokeWidth={1.2} />
    </svg>
  );
}

/**
 * The star a picture's step earned, as the Tagesplan gives one: a small golden star in a round field sitting in the
 * middle of the picture's bottom edge, half on it and half below it (user requests, 27 November 2026).
 */
function CalendarStar() {
  return (
    <svg className="shelf-calendar-star" viewBox="0 0 40 40" aria-hidden>
      <circle cx={20} cy={20} r={18} fill="#fff4cf" stroke="#d99a1c" strokeWidth={3} />
      <path
        d="M20 7.5 L23.7 15.6 L32.4 16.4 L25.8 22.2 L27.8 30.8 L20 26.3 L12.2 30.8 L14.2 22.2 L7.6 16.4 L16.3 15.6 Z"
        fill="#ffc531"
        stroke="#c07d0c"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <path d="M17.2 14.4 L19.4 10.6" stroke="#fff6cf" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}

/** The calendar's metal rings through the punched holes along its top edge. */
function CalendarRings() {
  const rings = 7;
  return (
    <svg className="shelf-calendar-rings" viewBox="0 0 70 12" preserveAspectRatio="none" aria-hidden>
      {Array.from({ length: rings }, (_, i) => {
        const x = 5 + (i * 60) / (rings - 1);
        return (
          <g key={i}>
            <ellipse cx={x} cy={8.2} rx={1.6} ry={1.3} fill="#3b2c22" />
            <path d={`M${x - 1.1} 8.6 C${x - 1.6} 2.4 ${x + 1.6} 2.4 ${x + 1.1} 8.6`} fill="none" stroke="#5b5f66" strokeWidth={1.3} strokeLinecap="round" />
            <path d={`M${x - 0.7} 6 C${x - 0.6} 3.9 ${x + 0.3} 3.6 ${x + 0.6} 4.6`} fill="none" stroke="#e9edf2" strokeWidth={0.5} strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  );
}

/** The ribbon's bow, tied in the middle of a bundle's ribbon: two loops, a knot and two ends. */
function RibbonBow() {
  return (
    <svg className="shelf-bundle-bow" viewBox="0 0 40 32" aria-hidden>
      <path d="M20 16 L9 30 L13 31 L20 18 L27 31 L31 30 Z" fill="#8f1f24" />
      <path d="M20 16 C12 4 2 4 3 11 C4 18 12 19 20 16 Z" fill="#c8323a" stroke="#7a1a1f" strokeWidth="1.2" />
      <path d="M20 16 C28 4 38 4 37 11 C36 18 28 19 20 16 Z" fill="#c8323a" stroke="#7a1a1f" strokeWidth="1.2" />
      <path d="M9 9 C12 8 15 11 17 14 M31 9 C28 8 25 11 23 14" fill="none" stroke="#ffffff59" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="16.5" y="12.5" width="7" height="7" rx="2" fill="#b0262d" stroke="#7a1a1f" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Which group a sign names: each has its own paint and metal (`data-group` in `bookshelf-books.css`), so the three
 * groups are told apart at a glance (user request, 8 December 2026: three alike brass rails and brown signs looked like one).
 */
type ShelfGroup = "helpers" | "stories" | "learning";

/**
 * A group's sign: a metal rail along the board's front edge under all of its books, from the first to the last, with
 * its ends turned up round them, and the painted wooden sign with the group's name hanging big from the rail's middle –
 * so it is plain at a glance that the name stands for every book on that board (user feedback, November 2026: the small
 * sign alone was hardly seen, and not that it named all the books). Each group has its own colours (`group`).
 */
function GroupSign({ name, group, board, style }: { name: string; group: ShelfGroup; board?: boolean; style?: CSSProperties }) {
  return (
    <span className={`shelf-group${board ? " board" : ""}`} data-group={group} style={style}>
      <span className="shelf-group-rail" />
      <span className="shelf-group-label">{name}</span>
    </span>
  );
}

/** The rail of a group's sign under a compartment's picture books, a toy among them left out (`railUnder`). */
function groupWidth(cell: ShelfCell, bh: number, spans: number[], gap: number, keep: number): CSSProperties {
  return railUnder(cell, bh, spans, (b) => Boolean(PLACES[b][0].toy), gap, keep);
}

/**
 * The name on a wooden sign under a compartment's books: „Lernspiele“ where all the picture books stand together on
 * one board and nothing else does (user feedback, November 2026) – split over several boards there is no group to name.
 */
function labelOf(cell: ShelfCell, layout: ShelfLayout): Localized | undefined {
  const pictureBooks = (c: ShelfCell) => (c.books ?? []).filter((b) => !PLACES[b][0].colour).length;
  const all = layout.cells.reduce((sum, c) => sum + pictureBooks(c), 0);
  const own = pictureBooks(cell);
  return own > 0 && own === cell.books?.length && own === all ? LEARNING_GAMES : undefined;
}

/**
 * Where the trophy room's sign is nailed on: the bottom right corner of the lowest compartment holding picture books, at
 * the end of the learning games' board, reaching left into it.
 */
function trophySignAt(layout: ShelfLayout): { left: number; top: number } {
  const cell = trophyCellOf(layout);
  return { left: cell.x + cell.w, top: cell.y + cell.h };
}

/** The compartment the trophy sign is nailed into: the lowest holding picture books (the rightmost of them). */
function trophyCellOf(layout: ShelfLayout): ShelfCell {
  const pictureBooks = layout.cells.filter((cell) => cell.books?.some((b) => !PLACES[b][0].colour));
  return pictureBooks.sort((a, b) => b.y - a.y || b.x - a.x)[0] ?? layout.cells[layout.cells.length - 1];
}

/**
 * Where the search's sign is pinned up: the top right corner of the everyday helpers' compartment (the topmost holding
 * them), above the stack of more stories – `left` the compartment's inner right edge, `top` the middle of the board or
 * top board above it, where its nail is driven in – and its height by the books there.
 */
function searchSignAt(layout: ShelfLayout): { left: number; top: number; size: number } {
  const daily = layout.cells.filter((cell) => cell.books?.some((b) => PLACES[b][0].colour)).sort((a, b) => a.y - b.y)[0];
  const cell = daily ?? layout.cells.filter((c) => c.books).sort((a, b) => a.y - b.y)[0] ?? layout.cells[0];
  const board = layout.planks.find((p) => p.w > p.h && Math.abs(p.y + p.h - cell.y) < 2 && p.x <= cell.x + cell.w - 1 && p.x + p.w >= cell.x + cell.w - 1);
  return {
    // Clear of the fullscreen sign nailed onto the shelf's top right corner, where the compartment reaches the right post.
    left: Math.min(cell.x + cell.w, layout.width - layout.frame.post * 0.2 - FULLSCREEN_SIGN),
    top: board ? board.y + board.h / 2 : cell.y - layout.frame.crown / 2,
    size: Math.min(Math.max((cell.bh ?? layout.bookHeight) * SEARCH_SIGN, 26), 60),
  };
}

/** The search sign's height for the books of its compartment. */
const SEARCH_SIGN = 0.2;

/** The room the fullscreen sign takes from the shelf's right edge (`.shelf-fullscreen`: 48 px, tipped), and a gap. */
const FULLSCREEN_SIGN = 64;

/** A rectangle of the shelf's plan as a style. */
const rect = (r: ShelfRect): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });

/**
 * A compartment of the shelf, a box going back from its opening: walls, the board's underside above and its top below,
 * the shadow inside. In it picture books (`children`) with books spine out filling its ends.
 */
function Compartment({
  cell,
  layout,
  spans,
  seed,
  label,
  keep,
  children,
}: {
  cell: ShelfCell;
  layout: ShelfLayout;
  spans: number[];
  seed: number;
  label?: Localized;
  /** Room kept free at the board's right end, in px (the trophy sign's corner). */
  keep: number;
  children?: ReactNode;
}) {
  const t = useT();
  // What is stuck on the back panel moves away from the eye by half of what the depth draws it towards the middle, so
  // it sits in the middle of the back that can be seen, not half behind the plank in front.
  const back = (layout.bookHeight * DEPTH) / EYE / 2;
  // Each board's books as big as its own room allows (`ShelfCell.bh`), and all on it – the books spine out too – sized by them.
  const bh = cell.bh ?? layout.bookHeight;
  const style = {
    ...rect(cell),
    ...(cell.bh && { "--bh": `${cell.bh}px` }),
    "--cw": `${cell.w}px`,
    "--ch": `${cell.h}px`,
    "--sx": `${(cell.x + cell.w / 2 - layout.width / 2) * back}px`,
    "--sy": `${(cell.y + cell.h / 2 - layout.height * EYE_HEIGHT) * back}px`,
  } as CSSProperties;
  // The everyday helpers begin their board at its far left, under the sign (a visitor looks at the left first).
  const leads = cell.books?.[0] !== undefined && Boolean(PLACES[cell.books[0]][0].colour);
  const ends = cell.books ? endsFor(cell, bh, spans, leads, layout.gap, keep) : undefined;
  // The stack of books lying flat goes to one end, the left in one compartment, the right in the next.
  const stackLeft = !leads && seed % 2 === 0;
  return (
    <div className="shelf-cell" style={style}>
      <span className="shelf-cell-shade" />
      {cell.books && <BooksLight cell={cell} bh={bh} spans={spans} leads={leads} gap={layout.gap} keep={keep} />}
      <span className="shelf-wall left" />
      <span className="shelf-wall right" />
      <span className="shelf-cell-ceiling" />
      <span className="shelf-cell-floor" />
      {ends && (
        <div
          className="shelf-row"
          data-leads={leads || undefined}
          style={{ ...(ends.grow && { "--grow": `${ends.grow}px` }), ...(keep && { "--keep": `${keep}px` }) } as CSSProperties}
        >
          <span className="shelf-end">
            {ends.stack > 0 && stackLeft && <Stack seed={seed} />}
            <Spines count={stackLeft ? ends.left - ends.stack : ends.left} seed={seed} />
          </span>
          {children}
          <span className="shelf-end">
            <Spines count={stackLeft ? ends.right : ends.right - ends.stack} seed={seed + 3} />
            {ends.stack > 0 && !stackLeft && <Stack seed={seed + 1} />}
          </span>
        </div>
      )}
      {label && cell.books && <GroupSign name={t(label)} group="learning" board style={groupWidth(cell, bh, spans, layout.gap, keep)} />}
    </div>
  );
}

/**
 * Warm light falling on the back panel behind the books of a compartment that can be taken, so the eye goes to them and
 * the books only filling the shelf stand in its shadow (user decision, November 2026). Where the everyday helpers begin
 * the board at its far left (`leads`), it lies there too. Still: it never moves.
 */
function BooksLight({ cell, bh, spans, leads, gap, keep }: { cell: ShelfCell; bh: number; spans: number[]; leads: boolean; gap: number; keep: number }) {
  const books = cell.books ?? [];
  const span = books.reduce((sum, b) => sum + spans[b], 0);
  const width = span * bh * BOOK_ASPECT + (books.length + 1) * gap * bh;
  return <span className="shelf-light" style={{ left: leads ? 2 : (cell.w - keep - width) / 2, width }} />;
}

/**
 * How many books stand spine out at each end of a compartment of picture books, and whether a stack lies there too:
 * what the room beside the books leaves, the books standing together in the middle with `gap` round each – or,
 * where the everyday helpers begin the board at its far left (`leads`), all of it at the right end. The ring calendar
 * first among them grows by the room it may still take (`grow`, `--grow`: up to `CALENDAR_WIDE` of its height and the
 * room before the left wall), and only what is left goes to books filling the shelf.
 */
function endsFor(cell: ShelfCell, bh: number, spans: number[], leads: boolean, gap: number, keep: number) {
  const n = cell.books?.length ?? 0;
  const span = (cell.books ?? []).reduce((sum, b) => sum + spans[b], 0);
  const room = cell.w - span * bh * BOOK_ASPECT - (n + 1) * gap * bh - 4;
  const calendar = leads && PLACES[cell.books?.[0] ?? 0].some((b) => b.calendar);
  // The calendar's height as `.shelf-daily-books` sets it (`--sh`), and so its widest, against the three spines' width it has.
  const tall = Math.min(cell.h * 0.9, bh * DAILY_TALL) * 0.97;
  const grow = calendar ? Math.max(0, Math.min(room, tall * (CALENDAR_WIDE + 0.12) - CALENDAR_SPINES * DAILY_SPINE * bh * BOOK_ASPECT)) : 0;
  const free = room - grow;
  // The left end's share: half of what is free besides the room kept at the right end (`keep`).
  const end = leads ? 0 : Math.max(0, free - keep) / 2;
  // The widest spine's room, so that they never reach past the wall.
  const spine = bh * 0.17 + 1;
  const count = (space: number) => Math.max(0, Math.min(24, Math.floor(space / spine)));
  // A stack takes the room of this many spines, where there is room for it.
  const stack = free - end >= bh * 0.6 ? Math.ceil((bh * 0.62) / spine) : 0;
  return { left: count(end), right: count(free - end), stack, grow };
}

/** A few books standing with their spines out, only to fill the shelf: their colours and heights from `seed`. */
function Spines({ count, seed }: { count: number; seed: number }) {
  return (
    <span className="shelf-spines" aria-hidden>
      {Array.from({ length: Math.max(0, count) }, (_, i) => {
        const n = seed + i;
        const style = {
          "--c": SPINE_COLOURS[(n * 7) % SPINE_COLOURS.length],
          "--sh": `${[0.86, 0.94, 0.8, 0.98, 0.9, 0.84][n % 6]}`,
          "--sw": `${[0.16, 0.13, 0.19, 0.14, 0.17][n % 5]}`,
        } as CSSProperties;
        return (
          <span key={i} className={`shelf-spine${n % 4 === 1 ? " label" : ""}`} style={style}>
            <span className="box-front" />
            <span className="box-left" />
            <span className="box-right" />
            <span className="box-top" />
          </span>
        );
      })}
    </span>
  );
}

/** Two or three books lying flat on each other, as on a shelf that is used. */
function Stack({ seed }: { seed: number }) {
  return (
    <span className="shelf-stack" aria-hidden>
      {Array.from({ length: 2 + (seed % 2) }, (_, i) => {
        const n = seed + i * 3;
        const style = {
          "--c": SPINE_COLOURS[(n * 3 + 1) % SPINE_COLOURS.length],
          "--lw": `${[0.62, 0.56, 0.5][i]}`,
          "--lx": `${[0, 4, -3][i]}%`,
        } as CSSProperties;
        return (
          <span key={i} className="shelf-lying" style={style}>
            <span className="box-front" />
            <span className="box-left" />
            <span className="box-right" />
            <span className="box-top" />
          </span>
        );
      })}
    </span>
  );
}

/** A picture book standing on the shelf with its cover out: a box of cover, spine, pages' edge and top. */
function Book({ book, onClick }: { book: ShelfBook; onClick: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const t = useT();
  return (
    <Link
      to={book.href}
      className="shelf-book"
      style={{ "--w1": GROUP_CLOTH.learning } as CSSProperties}
      data-book={book.id}
      data-world={book.world}
      data-tap
      aria-label={t(book.title)}
      title={t(book.blurb)}
      // The page starts loading as the finger lands or a mouse comes over it, not only once the tap is done.
      {...loadOnIntent(book.href)}
      onClick={onClick}
    >
      <span className="shelf-book-shadow" />
      <BookFaces book={book} />
    </Link>
  );
}

/** How long the poster is pressed back before its game opens, in ms (`.shelf-toy.pressed` in bookshelf-books.css). */
const TOY_PRESS_MS = 260;

/**
 * How wide the poster looks against its place (`TOY_SPAN`): a little into the gap on either side, as big as it can be
 * and still clear of the book beside it.
 */
const POSTER_REACH = 1.5;

/**
 * The clear room kept round the poster's paper on every side, as a part of its width: its tape reaches about 0.15 of it
 * past the corners, and a little more stays free to the boards above and below, the wall on the left and the book on
 * the right. With its foot on the board, the board's front hid its lower tape, and against the wall the wall hid its
 * left tape – both looked cut off (user feedback, 25 November 2026).
 */
const POSTER_MARGIN = 0.22;

/**
 * The room left of the poster's paper, as a part of its width: it hangs at the far left of the panel, its tape (0.15)
 * just clear of the wall, away from the group sign above and the first book (user request, 17 December 2026).
 */
const POSTER_LEFT = 0.18;

/** The clear room between the group sign hanging from the board above and the poster's paper, as a part of its width. */
const POSTER_UNDER_SIGN = 0.1;

/**
 * A toy's place on the board among the picture books instead of a book (`Category.toy`, user request, 24 November
 * 2026): a big poster from its game (`ToyPoster`), stuck flat onto the shelf's back panel in the middle between the
 * boards, clear of them, the wall and the book beside it, tape included (user feedback, 25 November 2026) – never leaning, never behind the book beside it, and nothing standing in front of it (a toy keyboard stood there first
 * and looked like a till; it was taken out, user feedback, 24 November 2026). A tap presses the poster with a knock and a
 * note, and its game opens – no book comes out, no page turns, and the way back simply comes to the shelf again.
 */
function ShelfToy({ book }: { book: ShelfBook }) {
  const t = useT();
  const navigate = useNavigate();
  const link = useRef<HTMLAnchorElement>(null);
  usePosterPlace(link);
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const toy = e.currentTarget;
    if (toy.classList.contains("pressed")) return;
    toy.classList.add("pressed");
    playKnock(560);
    playChimeNote(Math.floor(Math.random() * 8));
    // The game's code was asked for as the finger landed; the poster is pressed meanwhile, and it opens once both are done.
    const code = pageCodeSoon(book.href);
    window.setTimeout(() => void code.finally(() => navigate(book.href)), TOY_PRESS_MS);
  };
  return (
    <Link
      ref={link}
      to={book.href}
      className="shelf-toy"
      data-toy={book.toy}
      data-tap
      aria-label={t(book.title)}
      title={t(book.blurb)}
      {...loadOnIntent(book.href)}
      onClick={onClick}
    >
      <span className="shelf-poster-spot" />
      <ToyPoster title={t(book.title)} picture={book.poster} />
    </Link>
  );
}

/**
 * Keeps the poster on the back panel over its own place. The shelf's perspective draws everything on the panel towards
 * the middle of the shelf and makes it smaller, so a poster laid out in its place was seen behind the book beside it
 * (user feedback, 24 November 2026). `.shelf-poster-spot` is the place moved back onto the panel, unseen: measured
 * against the place itself (the link, standing in the row), it tells how far the panel moves and shrinks it there, and
 * the poster is moved back over its place and grown by that much (`--poster-x`, `--poster-k`) – but only as far as
 * it fits, tape and `POSTER_MARGIN` round it, into the compartment's panel as seen (`.shelf-cell-shade`, below the
 * board above's front edge, right of the wall) and left of the book beside it; it hangs at the far left (`POSTER_LEFT`),
 * in the middle between the boards (`--poster-y`) or, where a group's sign hangs over it, lower, clear of all of them
 * (user feedback, 25 November and 17 December 2026).
 */
function usePosterPlace(link: RefObject<HTMLAnchorElement | null>) {
  useLayoutEffect(() => {
    const place = link.current;
    const spot = place?.querySelector<HTMLElement>(".shelf-poster-spot");
    if (!place || !spot) return;
    const measure = () => {
      const seen = place.getBoundingClientRect();
      const back = spot.getBoundingClientRect();
      if (!back.width || !spot.offsetWidth) return;
      // How much one px moved on the panel is seen, and how far the panel's version of the place lies from the place.
      const shrink = back.width / spot.offsetWidth;
      // Seen on the screen: as wide as `POSTER_REACH` over the middle of its place, as long as that fits.
      const hw = back.height / back.width;
      let w = seen.width * POSTER_REACH;
      let cx = seen.left + seen.width / 2;
      let bottom = back.bottom;
      const cell = place.closest(".shelf-cell");
      const shade = cell?.querySelector(".shelf-cell-shade")?.getBoundingClientRect();
      if (cell && shade?.height) {
        // The panel as seen: from the board above's front edge (or the panel's top, whichever is lower) to the board
        // below, from the wall (or what stands before it in the row) to the book after it.
        const top = Math.max(shade.top, cell.getBoundingClientRect().top);
        const room = shade.bottom - top;
        // What stands there as seen, its sides too; the row's end may be there without a single book, only as room.
        const before = [...(place.previousElementSibling?.querySelectorAll(".shelf-spine *, .shelf-lying *") ?? [])];
        const left = Math.max(shade.left, ...before.map((e) => e.getBoundingClientRect().right));
        const right = Math.min(shade.right, place.nextElementSibling?.getBoundingClientRect().left ?? Infinity);
        w = Math.min(w, room / (hw + 2 * POSTER_MARGIN), (right - left) / (1 + POSTER_LEFT + POSTER_MARGIN));
        // A group's sign hanging from the board above over the poster's place: the poster stays below it.
        const reach = left + (1 + POSTER_LEFT + POSTER_MARGIN) * w;
        const signs = [...(place.closest(".shelf")?.querySelectorAll(".shelf-group-label") ?? [])].map((e) => e.getBoundingClientRect());
        const sign = Math.max(top, ...signs.filter((r) => r.left < reach && r.right > left && r.bottom < (top + shade.bottom) / 2).map((r) => r.bottom));
        if (sign > top) w = Math.min(w, (shade.bottom - sign) / (hw + POSTER_UNDER_SIGN + POSTER_LEFT));
        cx = left + w * (POSTER_LEFT + 0.5);
        bottom = Math.max(top + (room + w * hw) / 2, sign > top ? sign + w * (POSTER_UNDER_SIGN + hw) : 0);
      }
      // Back from the screen to the panel, where one px is seen `shrink` px; the spot's foot is the scale's origin.
      const x = (cx - (back.left + back.width / 2)) / shrink;
      const y = (bottom - back.bottom) / shrink;
      const k = w / back.width;
      place.style.setProperty("--poster-x", `${x.toFixed(1)}px`);
      place.style.setProperty("--poster-y", `${y.toFixed(1)}px`);
      place.style.setProperty("--poster-k", k.toFixed(3));
    };
    measure();
    // The shelf plans its boards anew after a resize, so the compartment may change after the place did: watch it too,
    // and measure once more a frame later (turned upright, a stale measure left the poster off the middle).
    let frame = 0;
    const later = () => {
      measure();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(later);
    observer.observe(place);
    const cell = place.closest(".shelf-cell");
    if (cell) observer.observe(cell);
    window.addEventListener("resize", later);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", later);
    };
  }, [link]);
}

/**
 * The poster (user request, 24 November 2026): a big picture from the game – a firework, a number with its shapes,
 * letters – under the game's name, on paper taped at three corners. The fourth, top right, curls away from the wood.
 * All drawn still, in CSS (`.shelf-poster` in bookshelf-books.css).
 */
function ToyPoster({ title, picture }: { title: string; picture?: string }) {
  return (
    <span className="shelf-poster" aria-hidden>
      <span className="shelf-poster-paper">
        <span className="shelf-poster-title" style={{ "--len": Math.max(...title.split(/\s+/).map((word) => [...word].length)) } as CSSProperties}>
          {title}
        </span>
        {picture && <img className="shelf-poster-picture" src={picture} alt="" decoding="async" draggable={false} />}
      </span>
      <span className="shelf-poster-curl" />
      <span className="shelf-poster-tape" data-corner="top-left" />
      <span className="shelf-poster-tape" data-corner="bottom-left" />
      <span className="shelf-poster-tape" data-corner="bottom-right" />
    </span>
  );
}

/**
 * A game's own book, standing with its spine out and its name printed on a label along the spine, so grown-ups find it
 * like a book on a real shelf. It keeps the picture book it is hidden inside (`.shelf-daily-book`): taken out, that one
 * turns its cover out and opens (bookTravel.ts).
 */
function SpineBook({ book, onClick, first }: { book: ShelfBook; onClick: (e: MouseEvent<HTMLAnchorElement>) => void; first?: boolean }) {
  const t = useT();
  const spine = useSpine(book);
  const style = { "--c": book.colour, "--w1": book.colour } as CSSProperties;
  return (
    <Link
      to={book.href}
      className={`shelf-spine shelf-daily${first ? " shelf-series-first" : ""}`}
      style={style}
      data-book={book.id}
      data-world={book.world}
      data-tap
      aria-label={t(book.title)}
      title={t(book.blurb)}
      {...loadOnIntent(book.href)}
      onClick={onClick}
    >
      <span className="box-front">
        <SpineLabel title={t(book.spineTitle ?? book.title)} picture={spine} video={book.video} />
      </span>
      <span className="box-left" />
      <span className="box-right" />
      <span className="box-top" />
      <span className="shelf-daily-book" data-world={book.world} data-spine style={style} hidden>
        <BookFaces book={book} spine />
      </span>
    </Link>
  );
}

/** The picture on a game's own book's spine and cover, showing the child as „Junge / Mädchen“ chooses where its game draws it. */
function useSpine(book: ShelfBook): string | undefined {
  return (useFigure() === "girl" && book.spineGirl) || book.spine;
}

/**
 * The paper label on the spine of a game's own book: a small picture from its game on top, so a child finds it at a
 * glance – never an emoji, the pictures look better (user feedback, November 2026) – its name running down below in one
 * line, never broken (user feedback, November 2026) – the longer the name, the smaller (`--len`).
 */
function SpineLabel({ title, picture, video }: { title: string; picture?: string; video?: boolean }) {
  return (
    <span className="shelf-daily-label" style={{ "--len": [...title].length } as CSSProperties}>
      <img className="shelf-daily-picture" src={picture} alt="" decoding="async" draggable={false} />
      {video && <VideoMark className="shelf-video-mark" />}
      <span className="shelf-daily-title">{title}</span>
    </span>
  );
}

/**
 * A picture book's faces: spine, pages' edge, top, and the cover with its title and picture. A
 * game's own book (`spine`) has its name on its spine too, as it stood on the shelf.
 */
function BookFaces({ book, spine }: { book: ShelfBook; spine?: boolean }) {
  const t = useT();
  const picture = useSpine(book);
  return (
    <>
      <span className="box-left">{spine && <SpineLabel title={t(book.spineTitle ?? book.title)} picture={picture} video={book.video} />}</span>
      <span className="box-right" />
      <span className="box-top" />
      {spine && picture ? (
        // A game's own book opens with the very picture of its spine and nothing else: no title, no line, no second picture.
        <span className="shelf-book-cover" data-spine-art>
          <img className="shelf-book-art" src={picture} alt="" decoding="async" draggable={false} />
        </span>
      ) : (
        <span className="shelf-book-cover">
          <span className="shelf-book-title">{t(book.title)}</span>
          <span className="shelf-book-picture">
            {book.cover ? (
              <img className="shelf-book-art" src={book.cover} alt="" decoding="async" draggable={false} />
            ) : (
              <>
                {/* Without a picture of its own, a book shows a piece of its category's world. */}
                <WorldCardScene world={book.world} />
                {book.games ? (
                  <span className="shelf-book-collage" data-count={Math.min(book.games.length, 4)}>
                    {book.games.slice(0, 4).map((e, i) => (
                      <span key={i}>{e}</span>
                    ))}
                  </span>
                ) : (
                  <span className="shelf-book-emoji">{book.emoji}</span>
                )}
              </>
            )}
          </span>
        </span>
      )}
    </>
  );
}
