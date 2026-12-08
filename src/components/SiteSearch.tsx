import { type CSSProperties, Suspense, use, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router";
import { useT } from "@/lib/language";
import { lazyPart } from "@/lib/lazyPart";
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

/** The sheet's code (and its list of what can be found), loaded only when a grown-up reaches for the search. */
const sheet = lazyPart(() => import("./SearchSheet"));

/**
 * A request from elsewhere on the shelf to open the menu at one game's place in its map: the tag „More Stories“ on the
 * pile of story books opens it at the Everyday Stories (user request, 8 December 2026). The address of the game, or null.
 */
const menuRequest = createStore<string | null>(null);

/** Opens the menu scrolled to the game at `path` in its map (`ShelfStack`'s tag). */
export const openMenuAt = (path: string) => menuRequest.set(path);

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
  const at = useStore(menuRequest);
  const open = opened || at !== null;
  const opener = useRef<HTMLButtonElement>(null);
  const label = t(MENU_LABEL);
  const close = () => {
    setOpen(false);
    menuRequest.set(null);
    // Opened again later, it starts empty.
    setInitialQuery(null);
    if (new URLSearchParams(search).has(SEARCH_PARAM)) navigate(pathname, { replace: true });
    opener.current?.focus({ preventScroll: true });
  };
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
        onClick={() => setOpen(true)}
      >
        <SearchGlass />
        <span>{label}</span>
      </button>
      {open &&
        createPortal(
          <Suspense fallback={null}>
            <Sheet onClose={close} initialQuery={initialQuery ?? ""} at={at ?? undefined} />
          </Suspense>,
          document.body,
        )}
    </>
  );
}

/** The sheet, once its code is there. */
function Sheet({ onClose, initialQuery, at }: { onClose: () => void; initialQuery: string; at?: string }) {
  const { SearchSheet } = use(sheet.load());
  return <SearchSheet onClose={onClose} initialQuery={initialQuery} at={at} />;
}
