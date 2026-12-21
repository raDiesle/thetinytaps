import { type ReactNode, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useAppLanguage } from "@/lib/language";
import { isCrawler } from "@/lib/locale";
import { type PageWords, useSeoWords as useWords } from "@/lib/seoText";

/**
 * Below the first screen of a menu, for grown-ups who scroll down: what the page is, in the words search
 * engines get (src/content/seo.ts), in the app language. Google reads
 * the page after the app has started, which replaces the built page's text, so without this a start screen
 * would say four words. The home page has its words behind the wooden „i“ block under the shelf instead (RoomNotes).
 */
export function SeoText() {
  if (!useSeoWords()) return null;
  return (
    <footer className="page-foot" data-below-fold>
      <SeoWords />
    </footer>
  );
}

/** The page's words for search engines, in the app language where it has them; they come after the page (seoText.ts). */
function useSeoWords() {
  const { pathname } = useLocation();
  const { id } = useAppLanguage();
  return useWords(pathname, id);
}

/**
 * What the page is, in the words search engines get, on a panel of its own: SeoText's, or the one behind the shelf's
 * „i“ block. Their title is a heading below the page's own (a menu's title, the shelf's name); `main` makes it the
 * page's one `<h1>`, for a page that has no other while it shows them: a game playing, which replaced the built
 * page's `<h1>` with its picture and left Google a page without a main heading.
 */
export function SeoWords({ main = false }: { main?: boolean }) {
  const words = useSeoWords();
  return words ? <WordsPanel words={words} main={main} /> : null;
}

/** How far below the screen the pictures' place may still be when they start loading: there before one scrolls to it. */
const NEAR = "300px";

/**
 * The page's pictures (`SeoPictures`), loaded once their place comes near the screen – never while a game plays, whose
 * words are in the page unseen – and at once for a search engine, which doesn't scroll. Where they don't come (offline),
 * the words stand without them: never `lazy` here, whose failed load would put the error page in the menu's place.
 */
function Pictures({ words: { path, language } }: { words: PageWords }) {
  const place = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(isCrawler);
  const [pictures, setPictures] = useState<ReactNode>(null);
  useEffect(() => {
    const element = place.current;
    if (near || !element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && setNear(true), { rootMargin: NEAR });
    observer.observe(element);
    return () => observer.disconnect();
  }, [near]);
  useEffect(() => {
    if (!near) return;
    let gone = false;
    import("./SeoPictures")
      .then(async ({ SeoPictures, loadAlts }) => {
        const alts = await loadAlts(language);
        if (!gone) setPictures(<SeoPictures path={path} alts={alts} />);
      })
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [near, path, language]);
  return <div ref={place}>{pictures}</div>;
}

/** The panel of `words`, their title the page's `<h1>` where `main` says so, else an `<h2>` (SeoWords). */
export function WordsPanel({ words, main }: { words: PageWords; main: boolean }) {
  const Heading = main ? "h1" : "h2";
  return (
    <section className="seo-text">
      <Heading>{words.title}</Heading>
      <p>{words.text}</p>
      <Pictures words={words} />
      <p>{words.promise}</p>
    </section>
  );
}
