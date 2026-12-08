import { type CSSProperties, useLayoutEffect, useRef } from "react";
import { Link } from "react-router";
import { CardPicture } from "@/components/GameCard";
import { bookIdOf, type Game, gamePage } from "@/content/games";
import type { BackVisit } from "@/lib/goBack";
import { useT } from "@/lib/language";
import { useTurnPage } from "@/lib/look";
import { useFigurePictures } from "@/lib/figurePictures";
import { fitNames } from "@/lib/fitGrid";
import { loadOnIntent } from "@/lib/preloadPages";
import previews from "./vorschau/*.webp?glob";
import girlPreviews from "./vorschau-maedchen/*.webp?glob";

/**
 * A book's first page, laid out as a picture book's table of contents (user feedback, October 2026):
 * one line per game, its picture (a framed cut of the game, `vorschau/<book id>.webp`), its name, the dots leading to the
 * page it is on. The lines stand side by side in columns (`contentsGrid`) and share the room under the title, so each is
 * tall and its picture big, and the whole line is the tap: it turns the page to the game.
 */
export function BookContents({ games, world, seeAlso = [], here }: { games: Game[]; world: string; seeAlso?: Game[]; here?: string }) {
  const count = games.length + seeAlso.length;
  const { cols, rows } = contentsGrid(count);
  const list = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => (list.current ? fitContents(list.current) : undefined), []);
  return (
    <ol
      ref={list}
      className="toc"
      data-world={world}
      style={{ "--toc-cols": cols, "--toc-rows": rows, "--toc-upright-rows": Math.ceil(count / 2) } as CSSProperties}
    >
      {games.map((g, i) => (
        <li key={g.href}>
          <ContentsLine game={g} page={gamePage(i)} />
        </li>
      ))}
      {seeAlso.map((g) => (
        <li key={g.href}>
          <ContentsLine game={g} from={here} />
        </li>
      ))}
    </ol>
  );
}

/**
 * Keeps `--toc-top`, the room above the lines that their height leaves out (`.toc` in `book.css`), at where the lines
 * really begin: the stylesheet's estimate from the ribbon's size was 8 px too much on a phone and 20 px on a tablet,
 * room the pictures lost (user request, November 2026: no room given away on phones and tablets). Measured by layout
 * offsets, never the drawn box, which a book flying off the shelf scales. Then shrinks the names alike where the
 * longest word no longer fits beside or under its picture (`fitNames`). Returns the clean-up.
 */
function fitContents(list: HTMLOListElement) {
  const place = () => {
    let top = 0;
    for (let el: HTMLElement | null = list; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
    list.style.setProperty("--toc-top", `${Math.ceil(top)}px`);
    fitNames(list, ".toc-title");
  };
  place();
  // What stands above the lines may change after the first frame (fonts, the ribbon's picture), and the screen turns.
  const page = list.closest("main") ?? list.parentElement;
  const observer = new ResizeObserver(place);
  if (page) for (const child of page.children) if (child !== list) observer.observe(child);
  window.addEventListener("resize", place);
  void document.fonts?.ready.then(place);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", place);
  };
}

/**
 * How the lines of a table of contents are laid out on a wide screen: side by side in columns, never one long column
 * of flat lines, so each line is tall and its picture big (user request, November 2026: the pictures were far too
 * small). Up to three games stand in one row, more in two rows (an upright screen takes two columns, see `book.css`).
 */
export function contentsGrid(count: number): { cols: number; rows: number } {
  const cols = count <= 3 ? Math.max(count, 1) : Math.ceil(count / 2);
  return { cols, rows: Math.ceil(count / cols) };
}

/**
 * One line of the table of contents: a game of this book on its `page`, or, with `from` (this book's address), a game
 * of another book it points to (`Category.seeAlso`): an arrow stands where the page number would, and that game's way
 * back leads here (`BackVisit`).
 */
function ContentsLine({ game, page, from }: { game: Game; page?: number; from?: string }) {
  const t = useT();
  const back: BackVisit | undefined = from ? { backTo: from } : undefined;
  const turnPage = useTurnPage(game.href, "forward", back);
  const title = t(game.title);
  const pictures = useFigurePictures(previews, girlPreviews);
  const picture = <CardPicture className="toc-picture" emoji={game.emoji} picture={pictures[`${bookIdOf(game.href)}.webp`]} />;
  const name = (
    <span className="toc-name">
      <span className="toc-title">{title}</span>
      <span className="toc-blurb">{t(game.blurb)}</span>
    </span>
  );
  return (
    <Link
      to={game.href}
      state={back}
      className="toc-line"
      data-tap
      aria-label={title}
      // The page starts loading as the finger lands or a mouse comes over it, not only once the tap is done.
      {...loadOnIntent(game.href)}
      onClick={turnPage}
    >
      {picture}
      {name}
      <span className="toc-dots" aria-hidden />
      <span className="toc-page" aria-hidden>
        {page ?? "→"}
      </span>
    </Link>
  );
}
