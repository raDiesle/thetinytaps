import { Component, type CSSProperties, type ReactNode, Suspense, use, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router";
import { PageLoading } from "@/components/PageLoading";
import { appLanguage, useT } from "@/lib/language";
import { routerBase } from "@/lib/pageAddress";
import { lazyPart } from "@/lib/lazyPart";
import { loadSeoWords } from "@/lib/seoText";
import { createStore, useStore } from "@/lib/store";

/*
 * The home page's menu for grown-ups, a second way to everything besides the shelf (user requests, 8 December 2026:
 * first a search, „insbesondere für die Stories hilfreich“, then „Menü“, „praktisch den Nutzen eines alternativen
 * Menüs“): small on the shelf – a little paper sign with a drawn magnifier and „Menu“ (the word says „everything is
 * here“, the glass „and it can be found“; user decision, 8 December 2026: three lines only said „menu“ twice), pinned
 * up in the top right corner of the everyday helpers' compartment above the stack of more stories – and only once
 * tapped a sheet over the whole screen with everything there is as a map, a book's table of contents for the whole
 * site, and a field above it that narrows it to what a word finds (SearchSheet.tsx). A tap on a line opens that very page or level.
 */

/**
 * The sheet's code (and its list of what can be found), loaded only when a grown-up reaches for the search, together
 * with the texts for search engines it finds pages by (seoText.ts), which no page waits for before.
 */
const sheet = lazyPart(() => Promise.all([import("./SearchSheet"), loadSeoWords(appLanguage())]).then(([module]) => module));

/**
 * A request from elsewhere on the shelf to open the menu at one game's place in its map: the tag „All Stories“ on the
 * pile of story books opens it at the Everyday Stories (user request, 8 December 2026). The address of the game, or null.
 */
const menuRequest = createStore<string | null>(null);

/** Opens the menu scrolled to the game at `path` in its map (`ShelfStack`'s tag). */
export const openMenuAt = (path: string) => {
  armMenu(path);
  menuRequest.set(path);
};

/** Starts loading the menu's code, as a finger lands on something that opens it. */
export const loadMenu = () => void sheet.load();

/** The words on the sign and the sheet's name. */
export const MENU_LABEL = {
  de: "Menü",
  en: "Menu",
  zh: "菜单",
  hi: "मेन्यू",
  es: "Menú",
  ar: "القائمة",
  ru: "Меню",
};

/** The field's name, read out. */
export const SEARCH_LABEL = {
  de: "Suchen",
  en: "Search",
  zh: "搜索",
  hi: "खोजें",
  es: "Buscar",
  ar: "بحث",
  ru: "Поиск",
};

/** The address's question that holds the search open with its words, so a way back from a result comes back to it. */
const SEARCH_PARAM = "suche";

/** The address's question that opens the menu at one game's place (`openMenuAt`), after a reload brought it back. */
const AT_PARAM = "bei";

/*
 * A click on „Menu“ or „More Stories“ that brings no menu reloads the page with the menu open (user request, 21 December
 * 2026: on a PC both did nothing on the live site, and it could not be found again). The click shows the loading paper
 * at once (`MenuLoading`), and `armMenu` starts a watch as the button is let go – even where no click follows –, which
 * the sheet ends as it shows (`menuShown`). Neither within `MENU_STUCK_MS`, or its code failing to load (`MenuFailed`),
 * the page loads anew at the menu's address, from the network with the newest build. Never more than once in
 * `MENU_RELOAD_GUARD_MS`, so a menu broken for good never reloads in a loop: then it only closes again.
 */

/** How long a click may wait for the menu before the page reloads with it open. */
export const MENU_STUCK_MS = 6000;

/** How long after such a reload no second one comes. */
export const MENU_RELOAD_GUARD_MS = 60_000;

/** Where the last reload's time is kept for the visit. */
const RELOAD_KEY = "tinytaps.menuReload";

/** The watch of the click waiting for the menu. */
let watch: ReturnType<typeof setTimeout> | undefined;

/** Starts (or starts again) the watch for a menu asked for, at `at` (a game's address) or at its top. */
export function armMenu(at?: string) {
  clearTimeout(watch);
  watch = setTimeout(() => reloadWithMenu(at), MENU_STUCK_MS);
}

/** The menu shows: no reload. */
export function menuShown() {
  clearTimeout(watch);
  watch = undefined;
}

/** The shelf's address that opens the menu by itself, at `at` where given (below the router's language prefix). */
export function menuAddress(at?: string) {
  const query = new URLSearchParams({ [SEARCH_PARAM]: "" });
  if (at) query.set(AT_PARAM, at);
  return `${routerBase().replace(/\/$/, "")}/?${query}`;
}

/** Whether a reload for the menu may come now (not within `MENU_RELOAD_GUARD_MS` of the last); `now` for tests. */
export function mayReloadForMenu(last: string | null, now = Date.now()) {
  return !last || !(now - Number(last) < MENU_RELOAD_GUARD_MS);
}

/** Reloads the page with the menu open; returns false (and reloads nothing) when one came only a moment ago. */
function reloadWithMenu(at?: string): boolean {
  menuShown();
  let last: string | null = null;
  try {
    last = sessionStorage.getItem(RELOAD_KEY);
  } catch {}
  if (!mayReloadForMenu(last)) {
    menuGaveUp.set(menuGaveUp.get() + 1);
    return false;
  }
  try {
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {}
  location.replace(menuAddress(at));
  return true;
}

/** Counts the menus given up after a reload did not help, so the open one closes and the shelf can be used again. */
const menuGaveUp = createStore(0);

/** The shelf's address with the search open on `query`. */
export const searchAddress = (query: string) => `/?${new URLSearchParams({ [SEARCH_PARAM]: query.trim() })}`;

/** A magnifying glass drawn in the ink line of the notes, never an emoji. */
export function SearchGlass() {
  return (
    <svg className="search-glass" viewBox="0 0 24 24" aria-hidden>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5.5 5.5" />
    </svg>
  );
}

/**
 * The sign on the shelf that opens the menu, its nail at `left`/`top` in the shelf and `size` px high; the sheet is
 * drawn over the whole page, outside the shelf's 3D (a transform would hold it in), and the focus comes back to the sign
 * when it closes.
 */
export function RoomSearch({ left, top, size }: { left: number; top: number; size: number }) {
  const t = useT();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  // Come back from a result (its ✕, the phone's back button): the search stands open again on what was typed.
  const [initialQuery, setInitialQuery] = useState(() => new URLSearchParams(search).get(SEARCH_PARAM));
  const [opened, setOpen] = useState(initialQuery !== null);
  // Reloaded by `reloadWithMenu` at a game's place: the menu opens there again.
  const [reloadedAt, setReloadedAt] = useState(() => new URLSearchParams(search).get(AT_PARAM));
  const at = useStore(menuRequest) ?? reloadedAt;
  const open = opened || at !== null;
  const opener = useRef<HTMLButtonElement>(null);
  const label = t(MENU_LABEL);
  const close = () => {
    setOpen(false);
    menuRequest.set(null);
    // Opened again later, it starts empty.
    setInitialQuery(null);
    setReloadedAt(null);
    if (new URLSearchParams(search).has(SEARCH_PARAM)) navigate(pathname, { replace: true });
    opener.current?.focus({ preventScroll: true });
  };
  // A menu that would not come even after a reload closes, so the shelf stays usable.
  const gaveUp = useStore(menuGaveUp);
  const seenGaveUp = useRef(gaveUp);
  useEffect(() => {
    if (gaveUp === seenGaveUp.current) return;
    seenGaveUp.current = gaveUp;
    setOpen(false);
    menuRequest.set(null);
    setInitialQuery(null);
    setReloadedAt(null);
  }, [gaveUp]);
  return (
    <>
      <button
        ref={opener}
        type="button"
        className="shelf-search-sign"
        style={{ left, top, "--search-sign": `${size}px` } as CSSProperties}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={label}
        onPointerDown={() => void sheet.load()}
        onPointerEnter={() => void sheet.load()}
        onPointerUp={() => armMenu()}
        onClick={() => {
          armMenu();
          setOpen(true);
        }}
      >
        <SearchGlass />
        <span>{label}</span>
      </button>
      {open &&
        createPortal(
          <MenuFailed at={at ?? undefined}>
            <Suspense fallback={<MenuLoading />}>
              <Sheet onClose={close} initialQuery={initialQuery ?? ""} at={at ?? undefined} />
            </Suspense>
          </MenuFailed>,
          document.body,
        )}
    </>
  );
}

/** The sheet, once its code is there. */
function Sheet({ onClose, initialQuery, at }: { onClose: () => void; initialQuery: string; at?: string }) {
  const { SearchSheet } = use(sheet.load());
  useEffect(menuShown, []);
  return <SearchSheet onClose={onClose} initialQuery={initialQuery} at={at} />;
}

/** The paper with the paw track over the whole screen, at once, while the menu's code still comes. */
function MenuLoading() {
  return (
    <div className="shelf-menu-loading">
      <PageLoading />
    </div>
  );
}

/** Catches the menu failing to load or draw, and reloads the page with it open (`reloadWithMenu`). */
class MenuFailed extends Component<{ at?: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    reloadWithMenu(this.props.at);
  }

  render() {
    return this.state.failed ? <MenuLoading /> : this.props.children;
  }
}
