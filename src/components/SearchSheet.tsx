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
import { levelEntries, pageEntries, search } from "@/lib/siteSearch";

/**
 * The search over the whole screen (opened from the slip on the shelf, SiteSearch.tsx): a field at the top, the way
 * back in the top left corner as everywhere, and below it what answers, each a picture from its game with its name, the
 * game or book it is in and one sentence for grown-ups. Before anything is typed, a line says what can be searched.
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
          <p className="search-note">
            {t({
              en: "Type what you are looking for – a story, a game or something it is about, such as vaccination, fire engine, pacifier, angry or bath.",
              de: "Tippen Sie ein, was Sie suchen – eine Geschichte, ein Spiel oder worum es darin geht, zum Beispiel Impfen, Feuerwehr, Schnuller, Wut oder Baden.",
              zh: "输入您要找的内容——故事、游戏或相关主题，比如打针、消防车、奶嘴、生气或洗澡。",
              hi: "आप जो ढूँढ रहे हैं, लिखिए – कोई कहानी, कोई खेल या उसका विषय, जैसे टीका, दमकल, चुसनी, गुस्सा या नहाना।",
              es: "Escriba lo que busca: un cuento, un juego o de qué trata, por ejemplo vacuna, bomberos, chupete, enfado o baño.",
              ar: "اكتبوا ما تبحثون عنه – قصة أو لعبة أو موضوعها، مثل التطعيم أو سيارة الإطفاء أو اللهّاية أو الغضب أو الاستحمام.",
              ru: "Введите, что вы ищете, – историю, игру или о чём она, например прививка, пожарная машина, соска, злость или купание.",
            })}
          </p>
        ) : results.length ? (
          <ul className="search-results">
            {results.map((entry) => {
              const picture = pagePicture(entry.path, figure);
              return (
                <li key={entry.path}>
                  <Link to={entry.path} className="search-result" onClick={open(entry.path)} {...loadOnIntent(entry.path)}>
                    <span className="search-picture">{picture && <img src={picture} alt="" loading="lazy" decoding="async" />}</span>
                    <span className="search-words">
                      <span className="search-name">{entry.name}</span>
                      {entry.where && <span className="search-where">{entry.where}</span>}
                      {entry.about && <span className="search-about">{entry.about}</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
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
