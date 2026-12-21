import { type HTMLAttributes, type ReactNode, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { Bookshelf } from "@/components/Bookshelf";
import { useTurnPage } from "@/lib/look";
import { useT } from "@/lib/language";
import { buildDate, useUpdateBetweenGames } from "@/lib/pwa";
import { useTitle } from "@/lib/title";

/** Holding Papa Fox and his child on the title's o this long opens the hidden management page. */
const IDEAS_HOLD_MS = 2000;

/**
 * Impressum and Datenschutz, for grown-ups: small in the room's corner, and after them when the running build was made
 * (user request, 21 December 2026: to see whether the newest version is deployed). The time comes from the page's
 * `<meta name="build-time">` (`buildDate`), never from the code, which would rename chunks on every build.
 */
function LegalLinks() {
  const t = useT();
  return (
    <>
      <LegalLink to="/impressum/">
        {t({ de: "Impressum", ru: "Выходные данные", en: "Legal notice", zh: "网站信息", hi: "कानूनी जानकारी", es: "Aviso legal", ar: "بيانات الموقع" })}
      </LegalLink>{" "}
      ·{" "}
      <LegalLink to="/datenschutz/">
        {t({ de: "Datenschutz", ru: "Конфиденциальность", en: "Privacy", zh: "隐私", hi: "गोपनीयता", es: "Privacidad", ar: "الخصوصية" })}
      </LegalLink>{" "}
      · <span className="room-build">{buildDate()}</span>
    </>
  );
}

/** One of the LegalLinks: the page turns to it. */
function LegalLink({ to, children }: { to: string; children: ReactNode }) {
  const turnPage = useTurnPage(to, "forward");
  return (
    <Link to={to} onClick={turnPage}>
      {children}
    </Link>
  );
}

/**
 * The home page: a room with a bookshelf, its books the categories (Bookshelf). The bookshelf fills the screen and nothing
 * is to be scrolled to (user feedback, October 2026): what grown-ups read opens from the little
 * wooden „i“ block under the shelf (RoomNotes), their options from the drawer beside it (RoomDrawer), the legal links
 * small in the room's corner.
 */
export function Home() {
  useTitle();
  useUpdateBetweenGames();
  const secretProps = useSecretHold();
  return <Bookshelf secretProps={secretProps} legal={<LegalLinks />} />;
}

/**
 * Holding the foxes on the title's o opens the hidden management page: the handlers for them. Not `useHold`, which
 * fills a ring (a new render of the whole shelf), keeps the tap from the page and holds on when the finger slides off.
 */
export function useSecretHold(): HTMLAttributes<HTMLElement> {
  const navigate = useNavigate();
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelHold = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = null;
  };
  const beginHold = () => {
    // A second finger landing starts the hold anew: its timer must not leave the first one running, which no lift
    // would stop any more – the page would open under a child's hand after both fingers were gone.
    cancelHold();
    holdTimer.current = setTimeout(() => navigate("/management/"), IDEAS_HOLD_MS);
  };

  useEffect(() => cancelHold, []);

  return {
    onPointerDown: beginHold,
    onPointerUp: cancelHold,
    onPointerLeave: cancelHold,
    onPointerCancel: cancelHold,
    onContextMenu: (e) => e.preventDefault(),
  };
}
