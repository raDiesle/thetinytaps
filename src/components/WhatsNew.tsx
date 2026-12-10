import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { type EnglishFirst, useT } from "@/lib/language";
import { keepsOffline, usePwa } from "@/lib/pwa";
import { markSeen, type NewInBook, newSince, openablePaths, seenPaths } from "@/lib/whatsNew";

/** The note's name, on top of it. */
const TITLE: EnglishFirst = {
  en: "New in the books",
  de: "Neu in den Büchern",
  ru: "Новое в книгах",
  zh: "书里有新内容",
  hi: "किताबों में नया",
  es: "Novedades en los libros",
  ar: "جديد في الكتب",
};

/** The one sentence over the list of books. */
const INTRO: EnglishFirst = {
  en: "With the latest update, something new came into these books:",
  de: "Mit dem neuesten Update ist in diesen Büchern Neues dazugekommen:",
  ru: "С последним обновлением в этих книгах появилось новое:",
  zh: "最新更新为这些书添加了新内容：",
  hi: "नए अपडेट के साथ इन किताबों में कुछ नया आया है:",
  es: "Con la última actualización hay novedades en estos libros:",
  ar: "مع آخر تحديث أُضيف جديد إلى هذه الكتب:",
};

/**
 * Tells grown-ups who keep an offline copy (`keepsOffline`: an installed app, or „Ohne Internet spielen“ chosen) what
 * came new with an update, and in which books (user request, 9 December 2026). On the home page only, once per
 * update: closed, what it named is seen. The first start on a device only remembers what is there, and a page still
 * running an older build never forgets what a newer one showed (`markSeen` keeps both). It opens as the drawer's menus
 * do (the same sheet, `.room-menu`), outside the shelf's 3D.
 */
export function WhatsNew() {
  const t = useT();
  const { offline } = usePwa();
  const [news, setNews] = useState<{ books: NewInBook[]; seen: string[] } | null>(null);
  const kept = keepsOffline(offline);

  useEffect(() => {
    if (!kept) return;
    const now = openablePaths();
    const seen = seenPaths();
    if (!seen) return markSeen(now);
    const all = [...new Set([...seen, ...now])];
    const books = newSince(seen, now);
    if (books.length) setNews({ books, seen: all });
    // New grown-ups' pages, in no book: remembered without a note.
    else if (all.length > seen.length) markSeen(all);
  }, [kept]);

  const close = () => {
    if (news) markSeen(news.seen);
    setNews(null);
  };

  useEffect(() => {
    if (!news) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  if (!news) return null;
  const title = t(TITLE);
  return createPortal(
    <div className="room-menu">
      {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: a tap beside the note closes it; Esc does the same */}
      <div className="home-menu-backdrop" onClick={close} />
      <div className="home-menu-panel" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <div className="home-menu-head">
          <span className="home-menu-name">
            <span aria-hidden>📦</span> {title}
          </span>
          <button
            type="button"
            className="home-menu-close"
            aria-label={t({ de: "Schließen", ru: "Закрыть", en: "Close", zh: "关闭", hi: "बंद करें", es: "Cerrar", ar: "إغلاق" })}
            onClick={close}
          >
            ✕
          </button>
        </div>
        <div className="home-menu-body whats-new">
          <p>{t(INTRO)}</p>
          <ul>
            {news.books.map(({ book, count }) => (
              <li key={book.id}>
                <span>{t(book.game?.title ?? book.category.title)}</span> <b>+{count}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>,
    document.body,
  );
}
