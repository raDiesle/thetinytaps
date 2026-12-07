// What the print step makes – the picture cards as photos, the photo poster, the A4 pages, the board's stars – as tabs
// side by side (user request, 7 December 2026: „‚Bildkarten‘ und ‚Fotoposter‘ deutlich erkennbar und zum Expandieren …
// nebeneinander gepackt, und man wechselt zwischen ihnen, um einzustellen und dann herunterzuladen“). Each tab is a
// radio with a small drawing and a plain name, never „Als …“; the panels stay mounted while hidden, so a poster drawn
// once is not drawn again when the grown-up comes back to it.

import { type ReactNode, useState } from "react";
import { type EnglishFirst, useT } from "@/lib/language";

/** Which tab: the board's stars, the picture cards, the poster or the A4 pages. */
export type PrintTabId = "stars" | "cards" | "poster" | "a4";

/** The tabs' names, short and without „Als“. */
export const PRINT_TAB_NAMES: Record<PrintTabId, EnglishFirst> = {
  stars: {
    en: "Stars to stick on",
    de: "Sterne zum Ankletten",
    zh: "粘贴用的星星",
    hi: "चिपकाने वाले सितारे",
    es: "Estrellas para pegar",
    ar: "نجوم للتثبيت",
    ru: "Звёзды на липучках",
  },
  cards: {
    en: "Picture cards",
    de: "Bildkarten",
    zh: "图片卡",
    hi: "तस्वीर कार्ड",
    es: "Tarjetas con imágenes",
    ar: "بطاقات الصور",
    ru: "Карточки с картинками",
  },
  poster: { en: "Photo poster", de: "Fotoposter", zh: "照片海报", hi: "फ़ोटो पोस्टर", es: "Póster fotográfico", ar: "ملصق صور", ru: "Фотопостер" },
  a4: { en: "A4 paper", de: "A4-Papier", zh: "纸张", hi: "कागज़", es: "Papel A4", ar: "ورق", ru: "Бумага А4" },
};

const INK = "#3d3045";

/** Each tab's small drawing: a photo cut into cards, a framed poster, a page with its corner turned, a star. */
const TAB_SIGNS: Record<PrintTabId, ReactNode> = {
  stars: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M16 3 l3.8 7.9 8.7 1.2 -6.3 6 1.6 8.6 -7.8 -4.2 -7.8 4.2 1.6 -8.6 -6.3 -6 8.7 -1.2z"
        fill="#ffd23f"
        stroke={INK}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  ),
  cards: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect x="5" y="3" width="22" height="26" rx="2" fill="#fff" stroke={INK} strokeWidth="1.6" />
      <path d="M16 3 v26 M5 11.7 h22 M5 20.3 h22" stroke={INK} strokeWidth="1" strokeDasharray="2 1.6" />
      <circle cx="10.5" cy="7.4" r="2.2" fill="#ffd23f" />
      <circle cx="21.5" cy="16" r="2.2" fill="#7cc6ff" />
      <circle cx="10.5" cy="24.6" r="2.2" fill="#ff8a7a" />
    </svg>
  ),
  poster: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect x="3" y="6" width="26" height="20" rx="1.5" fill="#fff" stroke={INK} strokeWidth="1.8" />
      <path d="M5 23 l6 -7 5 5 4 -3 7 5 z" fill="#8fd18a" />
      <circle cx="22" cy="11.5" r="2.6" fill="#ffd23f" />
    </svg>
  ),
  a4: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M8 3 h12 l6 6 v20 h-18 z" fill="#fff" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M20 3 v6 h6" fill="none" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M11 14 h11 M11 18 h11 M11 22 h8" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
    </svg>
  ),
};

/** One tab: its id and what its panel holds. */
export interface PrintTab {
  id: PrintTabId;
  content: ReactNode;
}

/** The tabs in their row, the first one open at first, and each one's panel under them. */
export function PrintTabs({ tabs }: { tabs: PrintTab[] }) {
  const t = useT();
  const [open, setOpen] = useState<PrintTabId | undefined>(undefined);
  const shown = tabs.find((tab) => tab.id === open) ?? tabs[0];
  if (!shown) return null;
  return (
    <div className="rw-print-tabs">
      <div className="rw-print-tab-row" role="tablist">
        {tabs.map((tab) => {
          const on = tab.id === shown.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`rw-print-tab-${tab.id}`}
              aria-controls={`rw-print-panel-${tab.id}`}
              aria-selected={on}
              className={`rw-print-tab${on ? " rw-print-tab-on" : ""}`}
              data-print-tab={tab.id}
              onClick={() => setOpen(tab.id)}
            >
              <span className="rw-print-tab-radio" aria-hidden="true" />
              <span className="rw-print-tab-sign">{TAB_SIGNS[tab.id]}</span>
              <span className="rw-print-tab-name">{t(PRINT_TAB_NAMES[tab.id])}</span>
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`rw-print-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`rw-print-tab-${tab.id}`}
          className="rw-print-tab-panel"
          hidden={tab.id !== shown.id}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
