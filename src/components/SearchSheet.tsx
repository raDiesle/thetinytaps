import "./siteSearch.css";
import { type MouseEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { PageCornerArt } from "@/components/PageCornerArt";
import { SEARCH_LABEL, SearchGlass, searchAddress } from "@/components/SiteSearch";
import { NAMED_GAMES, useLevelNames } from "@/components/trophyNames";
import { pagePicture } from "@/components/trophyPictures";
import { useFigure } from "@/lib/common";
import type { BackVisit } from "@/lib/goBack";
import { useAppLanguage, useT } from "@/lib/language";
import { loadOnIntent, pageCodeSoon } from "@/lib/preloadPages";
import { levelEntries, type MapSection, pageEntries, type SearchEntry, search, siteMap } from "@/lib/siteSearch";

/**
 * The search over the whole screen (opened from the slip on the shelf, SiteSearch.tsx): a field at the top, the way
 * back in the top left corner as everywhere, and below it what answers, each a picture from its game with its name, the
 * game or book it is in and one sentence for grown-ups. Before anything is typed, a line says what can be searched, and
 * under it stands everything there is, as the shelf holds it (`SiteMap`): each group, its games, and each game's levels
 * or stories to start at once (user request, 8 December 2026).
 */
export function SearchSheet({ onClose, initialQuery = "" }: { onClose: () => void; initialQuery?: string }) {
  const t = useT();
  const language = useAppLanguage();
  const figure = useFigure();
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);
  const levelName = useLevelNames(NAMED_GAMES, language.id);
  // Rebuilt as the level names come in (each game's a moment after the sheet opens): cheap, the texts are folded once.
  const entries = [...pageEntries(language.id, levelName), ...levelEntries(language.id, levelName)];
  const results = search(entries, query);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  /**
   * Opens a result. The shelf's address takes the query first (`?suche=`), and the page opened is told to come back
   * there (`BackVisit`): its ✕ leads back to the search with these results, the screen seen before – not to the game's
   * own menu, which the grown-up never passed (user rule „back is always the screen seen before“).
   */
  const go = (path: string) => {
    const here = searchAddress(query);
    navigate(here, { replace: true });
    const back: BackVisit = { backTo: here };
    // The page drawn before it shows, as from a book's line (`useTurnPage`).
    void pageCodeSoon(path).then(() => navigate(path, { state: back }));
  };
  const open = (path: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(path);
  };

  const label = t(SEARCH_LABEL);
  const back = t({ de: "Schließen", ru: "Закрыть", en: "Close", zh: "关闭", hi: "बंद करें", es: "Cerrar", ar: "إغلاق" });
  return (
    <div className="search-sheet" role="dialog" aria-modal="true" aria-label={label}>
      <button type="button" className="page-corner" aria-label={back} title={back} onClick={onClose}>
        <PageCornerArt />
      </button>
      <form
        className="search-head"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results[0]) go(results[0].path);
        }}
      >
        <label className="search-field">
          <SearchGlass />
          <input
            type="search"
            // The grown-up tapped the search to type: the keyboard comes at once.
            // biome-ignore lint/a11y/noAutofocus: the sheet opens only to type into this field
            autoFocus
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            aria-label={label}
            placeholder={t({
              en: "Story, game or topic …",
              de: "Geschichte, Spiel oder Thema …",
              zh: "故事、游戏或主题……",
              hi: "कहानी, खेल या विषय …",
              es: "Cuento, juego o tema …",
              ar: "قصة أو لعبة أو موضوع …",
              ru: "История, игра или тема …",
            })}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </form>
      <div className="search-body">
        {!query.trim() ? (
          <>
            <p className="search-note">
              {t({
                en: "Type what you are looking for – a story, a game or something it is about, such as vaccination, fire engine, pacifier, angry or bath. Or pick from everything below.",
                de: "Tippen Sie ein, was Sie suchen – eine Geschichte, ein Spiel oder worum es darin geht, zum Beispiel Impfen, Feuerwehr, Schnuller, Wut oder Baden. Oder wählen Sie unten aus allem, was es gibt.",
                zh: "输入您要找的内容——故事、游戏或相关主题，比如打针、消防车、奶嘴、生气或洗澡。也可以在下面的全部内容中挑选。",
                hi: "आप जो ढूँढ रहे हैं, लिखिए – कोई कहानी, कोई खेल या उसका विषय, जैसे टीका, दमकल, चुसनी, गुस्सा या नहाना। या नीचे दी गई पूरी सूची में से चुनिए।",
                es: "Escriba lo que busca: un cuento, un juego o de qué trata, por ejemplo vacuna, bomberos, chupete, enfado o baño. O elija entre todo lo que hay abajo.",
                ar: "اكتبوا ما تبحثون عنه – قصة أو لعبة أو موضوعها، مثل التطعيم أو سيارة الإطفاء أو اللهّاية أو الغضب أو الاستحمام. أو اختاروا من كل ما تجدونه في الأسفل.",
                ru: "Введите, что вы ищете, – историю, игру или о чём она, например прививка, пожарная машина, соска, злость или купание. Или выберите ниже из всего, что есть.",
              })}
            </p>
            <SiteMap sections={siteMap(entries, language.id)} figure={figure} open={open} />
          </>
        ) : results.length ? (
          <ul className="search-results">
            {results.map((entry) => (
              <li key={entry.path}>
                <Result entry={entry} figure={figure} open={open} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="search-note">
            {t({
              en: "Nothing found. Try another word.",
              de: "Nichts gefunden. Versuchen Sie ein anderes Wort.",
              zh: "没有找到。请换个词试试。",
              hi: "कुछ नहीं मिला। कोई दूसरा शब्द आज़माइए।",
              es: "No se ha encontrado nada. Pruebe con otra palabra.",
              ar: "لم نجد شيئًا. جرّبوا كلمة أخرى.",
              ru: "Ничего не найдено. Попробуйте другое слово.",
            })}
          </p>
        )}
      </div>
    </div>
  );
}

/** What opens a page or level from the sheet: its link's click, which comes back to the search (`go` above). */
type Opener = (path: string) => (e: MouseEvent<HTMLAnchorElement>) => void;

/** A result, or a game in the map: its picture, its name, the game or book it is in and one sentence for grown-ups. */
function Result({ entry, figure, open }: { entry: SearchEntry; figure: ReturnType<typeof useFigure>; open: Opener }) {
  const picture = pagePicture(entry.path, figure);
  return (
    <Link to={entry.path} className="search-result" onClick={open(entry.path)} {...loadOnIntent(entry.path)}>
      <span className="search-picture">{picture && <img src={picture} alt="" loading="lazy" decoding="async" />}</span>
      <span className="search-words">
        <span className="search-name">{entry.name}</span>
        {entry.where && <span className="search-where">{entry.where}</span>}
        {entry.about && <span className="search-about">{entry.about}</span>}
      </span>
    </Link>
  );
}

/**
 * Everything there is, before a word is typed: a heading for each group of the shelf (linking to its book where it has
 * one), its games as results, and under a game with levels, stories or parts each of them small, to start it at once.
 */
function SiteMap({ sections, figure, open }: { sections: MapSection[]; figure: ReturnType<typeof useFigure>; open: Opener }) {
  return (
    <nav className="search-map">
      {sections.map((section) => (
        <section key={section.name} className="search-map-section">
          <h2 className="search-map-name">
            {section.path ? (
              <Link to={section.path} onClick={open(section.path)} {...loadOnIntent(section.path)}>
                {section.name}
              </Link>
            ) : (
              section.name
            )}
          </h2>
          <ul className="search-map-games">
            {section.games.map(({ entry, parts }) => (
              <li key={entry.path} className={parts.length ? "search-map-game with-parts" : "search-map-game"}>
                <Result entry={{ ...entry, where: undefined }} figure={figure} open={open} />
                {parts.length > 0 && <Parts game={entry.path} parts={parts} figure={figure} open={open} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}

/**
 * A game's levels, stories or parts in the map: each with its own picture where it has one; where none has a picture
 * of its own (the Timer's pictures are drawn live, a story's short version shows its book), only their names, as slips
 * in a row – the game's picture again and again said nothing.
 */
function Parts({ game, parts, figure, open }: { game: string; parts: SearchEntry[]; figure: ReturnType<typeof useFigure>; open: Opener }) {
  const own = pagePicture(game, figure);
  const pictures = parts.map((part) => pagePicture(part.path, figure)).map((picture) => (picture === own ? undefined : picture));
  const words = pictures.every((picture) => !picture);
  return (
    <ul className={words ? "search-map-parts words" : "search-map-parts"}>
      {parts.map((part, i) => (
        <li key={part.path}>
          <Link to={part.path} className="search-part" onClick={open(part.path)} {...loadOnIntent(part.path)}>
            {!words && (
              <span className="search-picture">
                {/* Among parts with pictures of their own, one without shows its game's, never an empty frame. */}
                {(pictures[i] ?? own) && <img src={pictures[i] ?? own} alt="" loading="lazy" decoding="async" />}
              </span>
            )}
            <span className="search-part-name">{part.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
