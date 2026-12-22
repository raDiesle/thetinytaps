import "./siteSearch.css";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { PageCornerArt } from "@/components/PageCornerArt";
import { type FactOf, type PartFact, usePartFacts } from "@/components/partFacts";
import { type SortOf, sortRuns, usePartSorts } from "@/components/partSorts";
import { MENU_LABEL, SEARCH_LABEL, SearchGlass, searchAddress } from "@/components/SiteSearch";
import { NAMED_GAMES, useLevelNames } from "@/components/trophyNames";
import { pagePicture } from "@/components/trophyPictures";
import { useFigure } from "@/lib/common";
import { touchOnly } from "@/lib/device";
import type { BackVisit } from "@/lib/goBack";
import { useAppLanguage, useT } from "@/lib/language";
import { useSeoWords } from "@/lib/seoText";
import { loadOnIntent, pageCodeSoon } from "@/lib/preloadPages";
import { gameOf, levelEntries, type MapSection, pageEntries, type SearchEntry, search, siteMap } from "@/lib/siteSearch";

/**
 * The menu over the whole screen (opened from the sign on the shelf, SiteSearch.tsx), a second way to everything besides
 * the shelf: the way back in the top left corner as everywhere, its name and a search field at the top, and below it
 * everything there is, as the shelf holds it (`SiteMap`): each group, its games, and each game's levels or stories to
 * start at once (user requests, 8 December 2026: „Menü … praktisch den Nutzen eines alternativen Menüs“). A word in the
 * field narrows it to what answers, each a picture from its game with its name, the game or book it is in and one
 * sentence for grown-ups. The overview comes first: on a phone or tablet the keyboard waits for a tap on the field, since
 * it would cover the menu; on a computer the field takes the keys at once.
 */
export function SearchSheet({ onClose, initialQuery = "" }: { onClose: () => void; initialQuery?: string }) {
  const t = useT();
  const language = useAppLanguage();
  const figure = useFigure();
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);
  const levelName = useLevelNames(NAMED_GAMES, language.id);
  const sortOf = usePartSorts(language.id);
  const factOf = usePartFacts(language.id);
  // The pages are found by their texts for search engines, loaded with the sheet; after a switch of language the new
  // language's come a moment later and the sheet draws again (seoText.ts).
  useSeoWords("/", language.id);
  // Rebuilt as the level names come in (each game's a moment after the sheet opens): cheap, the texts are folded once.
  const entries = [...pageEntries(language.id, levelName), ...levelEntries(language.id, levelName)];
  const results = search(entries, query);
  const body = useRef<HTMLDivElement>(null);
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

  const label = t(MENU_LABEL);
  const searchLabel = t(SEARCH_LABEL);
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
        <h1 className="search-title">{label}</h1>
        <label className="search-field">
          <SearchGlass />
          <input
            type="search"
            // On a computer typing starts at once; a phone's keyboard would cover the menu, so it waits for a tap there.
            // biome-ignore lint/a11y/noAutofocus: only where no keyboard slides over the menu
            autoFocus={!touchOnly()}
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            aria-label={searchLabel}
            placeholder={t({
              en: "Search for a story, game or topic …",
              de: "Geschichte, Spiel oder Thema suchen …",
              zh: "搜索故事、游戏或主题……",
              hi: "कहानी, खेल या विषय खोजें …",
              es: "Buscar un cuento, juego o tema…",
              ar: "ابحثوا عن قصة أو لعبة أو موضوع …",
              ru: "Найти историю, игру или тему …",
            })}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </form>
      <div className="search-body" ref={body}>
        {!query.trim() ? (
          <>
            <p className="search-note">
              {t({
                en: "Everything at a glance – tap to open it. Or type above what you are looking for, such as vaccination, fire engine, pacifier, angry or bath.",
                de: "Alles auf einen Blick – zum Öffnen einfach antippen. Oder tippen Sie oben ein, was Sie suchen, zum Beispiel Impfen, Feuerwehr, Schnuller, Wut oder Baden.",
                zh: "所有内容一目了然——点一下就能打开。也可以在上方输入您要找的内容，比如打针、消防车、奶嘴、生气或洗澡。",
                hi: "सब कुछ एक नज़र में – छूते ही खुल जाता है। या ऊपर लिखिए कि आप क्या ढूँढ रहे हैं, जैसे टीका, दमकल, चुसनी, गुस्सा या नहाना।",
                es: "Todo de un vistazo: un toque lo abre. O escriba arriba lo que busca, por ejemplo vacuna, bomberos, chupete, enfado o baño.",
                ar: "كل شيء في لمحة – لمسة واحدة تفتحه. أو اكتبوا في الأعلى ما تبحثون عنه، مثل التطعيم أو سيارة الإطفاء أو اللهّاية أو الغضب أو الاستحمام.",
                ru: "Всё сразу – нажмите, чтобы открыть. Или введите вверху, что вы ищете, например прививка, пожарная машина, соска, злость или купание.",
              })}
            </p>
            <SiteMap sections={siteMap(entries, language.id)} figure={figure} open={open} sortOf={sortOf} factOf={factOf} />
          </>
        ) : results.length ? (
          <ul className="search-results">
            {results.map((entry) => (
              <li key={entry.path}>
                <Result entry={entry} figure={figure} open={open} fact={factOf(gameOf(entry.path), entry.path)} />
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

/**
 * A result, or a game in the map: its picture, its name, the game or book it is in and one sentence for grown-ups; a
 * story found shows its own picture and size as its game's menu does (`fact`).
 */
function Result({ entry, figure, open, fact }: { entry: SearchEntry; figure: ReturnType<typeof useFigure>; open: Opener; fact?: PartFact }) {
  const picture = fact?.picture ?? pagePicture(entry.path, figure);
  return (
    <Link to={entry.path} className="search-result" onClick={open(entry.path)} {...loadOnIntent(entry.path)}>
      <span className="search-picture">{picture && <img src={picture} alt="" loading="lazy" decoding="async" />}</span>
      <span className="search-words">
        <span className="search-name">{entry.name}</span>
        {(entry.where || fact?.size) && <span className="search-where">{[entry.where, fact?.size].filter(Boolean).join(" · ")}</span>}
        {entry.about && <span className="search-about">{entry.about}</span>}
      </span>
    </Link>
  );
}

/**
 * Everything there is, before a word is typed: a heading for each group of the shelf (linking to its book where it has
 * one), its games with their pictures, and under a game with levels, stories or parts all of them as picture cards to
 * start at once, in the sorts the game's own menu shows them in – each sort on an area of its own colour with its name,
 * as on the game's start screen (user request, 21 December 2026: bigger pictures and words, „ähnlich wie in den
 * jeweiligen Menüs, also auch die Kategorien“).
 */
function SiteMap({
  sections,
  figure,
  open,
  sortOf,
  factOf,
}: {
  sections: MapSection[];
  figure: ReturnType<typeof useFigure>;
  open: Opener;
  sortOf: SortOf;
  factOf: FactOf;
}) {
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
              <li key={entry.path} className={parts.length ? "search-map-game with-parts" : "search-map-game"} data-map-path={entry.path}>
                <Result entry={{ ...entry, where: undefined }} figure={figure} open={open} />
                {parts.length > 0 && <Parts game={entry.path} parts={parts} figure={figure} open={open} sortOf={sortOf} factOf={factOf} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}

/** A run of a game's parts under one sort's name (`sortRuns`); a game without sorts has one run without a name. */
interface SortRun {
  name?: string;
  parts: { entry: SearchEntry; picture?: string; size?: string }[];
}

/**
 * A game's levels, stories or parts in the map, as its menu shows them: a picture card each – the picture taped on with
 * its name on a band of paper across its foot –, in its menu's sorts, and on a story its size as its menu tells it (a
 * chapter book's pictures and minutes, an Everyday Story's pages; `partFacts.ts`, user request, 22 December 2026). Where
 * none has a picture of its own, only their names, as slips: the game's picture again and again said nothing.
 */
function Parts({
  game,
  parts,
  figure,
  open,
  sortOf,
  factOf,
}: {
  game: string;
  parts: SearchEntry[];
  figure: ReturnType<typeof useFigure>;
  open: Opener;
  sortOf: SortOf;
  factOf: FactOf;
}) {
  const own = pagePicture(game, figure);
  const pictured = parts.map((entry) => {
    const fact = factOf(game, entry.path);
    const picture = fact?.picture ?? pagePicture(entry.path, figure);
    return { entry, picture: picture === own ? undefined : picture, size: fact?.size };
  });
  const words = pictured.every((part) => !part.picture);
  const runs: SortRun[] = sortRuns(game, pictured, sortOf);
  return (
    <div className="search-map-sorts">
      {runs.map((run, r) => (
        // A run without a sort's name (a game without sorts, or parts its menu doesn't show) lies on the page itself.
        <div key={run.name ?? r} className={run.name ? "search-map-sort" : "search-map-sort plain"}>
          {run.name && <h3 className="search-map-sort-name">{run.name}</h3>}
          <ul className={words ? "search-map-parts words" : "search-map-parts"}>
            {run.parts.map(({ entry, picture, size }) => (
              <li key={entry.path}>
                <Link to={entry.path} className="search-part" onClick={open(entry.path)} {...loadOnIntent(entry.path)}>
                  {!words && (
                    <span className="search-part-picture">
                      {/* Among parts with pictures of their own, one without shows its game's, never an empty frame. */}
                      {(picture ?? own) && <img src={picture ?? own} alt="" loading="lazy" decoding="async" />}
                    </span>
                  )}
                  {size && <span className="search-part-size">{size}</span>}
                  <span className="search-part-name">{entry.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
