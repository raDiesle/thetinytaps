import { type CSSProperties, Suspense, use, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router";
import { useT } from "@/lib/language";
import { lazyPart } from "@/lib/lazyPart";

/*
 * The search on the home page, for grown-ups looking for one story, game or level (user request, 8 December 2026:
 * „insbesondere für die Stories hilfreich“): small on the shelf – a little paper sign with a drawn magnifier and
 * „Search“, pinned up in the top right corner of the everyday helpers' compartment above the crate of more stories (user
 * request, 8 December 2026: first a slip under the name's sign) – and only once tapped a sheet over the whole screen,
 * with the field, everything there is as a map before a word is typed, and the results as pictures with their names
 * (SearchSheet.tsx). A tap on a result opens that very page or level.
 */

/** The sheet's code (and its list of what can be found), loaded only when a grown-up reaches for the search. */
const sheet = lazyPart(() => import("./SearchSheet"));

/** The words on the slip and over the sheet. */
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
 * The sign on the shelf that opens the search, its nail at `left`/`top` in the shelf and `size` px high; the sheet is
 * drawn over the whole page, outside the shelf's 3D (a transform would hold it in), and the focus comes back to the sign
 * when it closes.
 */
export function RoomSearch({ left, top, size }: { left: number; top: number; size: number }) {
  const t = useT();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  // Come back from a result (its ✕, the phone's back button): the search stands open again on what was typed.
  const [initialQuery, setInitialQuery] = useState(() => new URLSearchParams(search).get(SEARCH_PARAM));
  const [open, setOpen] = useState(initialQuery !== null);
  const opener = useRef<HTMLButtonElement>(null);
  const label = t(SEARCH_LABEL);
  const close = () => {
    setOpen(false);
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
            <Sheet onClose={close} initialQuery={initialQuery ?? ""} />
          </Suspense>,
          document.body,
        )}
    </>
  );
}

/** The sheet, once its code is there. */
function Sheet({ onClose, initialQuery }: { onClose: () => void; initialQuery: string }) {
  const { SearchSheet } = use(sheet.load());
  return <SearchSheet onClose={onClose} initialQuery={initialQuery} />;
}
