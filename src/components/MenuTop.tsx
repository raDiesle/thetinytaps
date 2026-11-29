import type { ReactNode } from "react";
import { Link } from "react-router";
import { FullscreenCorner } from "@/components/FullscreenButton";
import { PageCornerArt } from "@/components/PageCornerArt";
import { useTurnPage } from "@/lib/look";

/**
 * The way back from a page that is no book's page (Impressum, Datenschutz, the management page): the same ✕ corner as
 * every way back (user request, 29 November 2026), `back` naming where it leads, for screen readers and as a tooltip.
 */
export function MenuTop({ to, back }: { to: string; back: string }) {
  return <PageCorner to={to} back={back} />;
}

/**
 * The top of a menu: the centred title, the way back as the page's corner in the top left (PageCorner), and the
 * fullscreen button and `tools` (⚙️) as paper notes clipped onto the page's top edge in the top right (`book.css`).
 * There is only that one way back, one page back – never a second one beside it straight onto the shelf (user request,
 * 29 November 2026: two ways back side by side confused). `children`, such as a start screen's labelled buttons for grown-ups, go in a row of
 * their own under the title.
 */
export function MenuHead({ to, back, title, tools, children }: { to: string; back: string; title: string; tools?: ReactNode; children?: ReactNode }) {
  return (
    <div className="menu-head">
      <div className="menu-top">{tools}</div>
      <h1 className="menu-title">{title}</h1>
      <FullscreenCorner />
      <PageCorner to={to} back={back} />
      {children}
    </div>
  );
}

/**
 * The way back from a menu: the corner of the page before stands up at the spine, the page's top left, with the ✕ on
 * it that every way back has (`PageCornerArt`), and a tap on it turns that page back over to the right – the corner
 * touched is the page that turns (user feedback, October 2026; in the top right it turned the other page, and grown-ups
 * didn't look there). Back to the shelf it is the same corner, and the book closes and goes back (bookTravel.ts). Big, so
 * a grown-up finds it at once; `back` names where it leads, as tooltip and for screen readers.
 */
function PageCorner({ to, back }: { to: string; back: string }) {
  const turnPage = useTurnPage(to, "back");
  return (
    <Link to={to} className="page-corner" aria-label={back} title={back} onClick={turnPage} data-tap>
      <PageCornerArt />
    </Link>
  );
}
