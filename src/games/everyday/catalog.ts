import type { TargetLanguageId } from "@/content/targetLanguages";
import type { TextsPart } from "@/content/texts";
import { appLanguage, askTextsPart } from "@/lib/language";
import { type LazyPart, lazyPart } from "@/lib/lazyPart";
import type { StoryParents } from "./parents";
import type { EverydayStory, StorySort } from "./stories";

// Every story is a chunk of its own, loaded only when it is read: all forty stories' bodies with their picture texts
// were some 66 KB gzip, and the parents' pages 18 KB more, which every visitor of the menu downloaded and ran first
// (code review, December 2026; root CLAUDE.md, „Only what the visitor picks is loaded“). What the cards, the address
// and „Weiter“ need before a story is loaded – its id, emoji and sort, whether it has a card, and its pages' ids (so the
// built menu counts the pages with pictures, as the book will show them) – stands here, its title in `names.ts`.
// The translations come with the first story read too: every story's sections and pages and every parents' page in one
// language (the texts part `everyday`, `texts-<lang>-everyday.ts`) were 34 (German) to 44 KB gzip (Hindi) that the menu
// downloaded in every language but English (December 2026) – so `loadStory` loads that part in the app language beside
// the story, and the menu's page loads none of it (no `withTexts` in App.tsx).
// `everyday.test.ts` checks the catalog against the stories themselves and that game code imports no story statically:
// `stories.ts` (every story at once) is for tests, tools and the management page.

/** A story as the menu knows it before its text is loaded. */
export interface StoryEntry {
  /** The story's id (`EverydayStory.id`). */
  id: string;
  /** The card's sign while its menu picture isn't made yet. */
  emoji: string;
  sort: StorySort;
  /** Read only from its own address, no card, no trophy, no „Weiter“ (`EverydayStory.unlisted`). */
  unlisted?: true;
  /** Its pages' ids in reading order, separated by spaces – kept short, since every visitor of the menu loads them. */
  pages: string;
  /** Loads the story's own chunk. */
  load: () => Promise<EverydayStory>;
}

/** Every story, in the order of `EVERYDAY_STORIES` (the cards' order within each sort, then the unlisted ones). */
export const STORY_ENTRIES: StoryEntry[] = [
  {
    id: "krank",
    emoji: "🤒",
    sort: "arzt",
    pages:
      "heiss stirn messen piep zuhause waehlen schlucken becher tropfen hase nachtwach trost tuch schluck summen husten fische hasezuerst abhoeren ohren erklaeren lang wuetend schwer puzzle malen besuch buch morgen kita spielen",
    load: () => import("./feelingIll").then((m) => m.FEELING_ILL),
  },
  {
    id: "kinderarzt",
    emoji: "🩺",
    sort: "arzt",
    pages:
      "hose morgen fragen koffer herz hasezuerst ohr loewe fische lang zaehlen aufrufen ausziehen waage giraffe stethoskop hasehoeren atmen eigenesherz lampe weinen pause schoss haseohr aaah knie nochmal turm aufkleber tschuess doktor abend",
    load: () => import("./checkUp").then((m) => m.CHECK_UP),
  },
  {
    id: "pieks",
    emoji: "💉",
    sort: "arzt",
    pages:
      "ehrlich weinen teddy schoss pusten teddypusten aerztin festhalten aua vorbei aussuchen geschafft teddyimpfen teddypflaster abends bescheid nein erinnern weisstdu ueben klammern angst selbst bereit plan gepiekst kurz stolz mamaimpfen mamapflaster",
    load: () => import("./littlePrick").then((m) => m.LITTLE_PRICK),
  },
  {
    id: "krankenhaus",
    emoji: "🏥",
    sort: "arzt",
    pages:
      "erzaehlen fragen spielen packen abschied gross aufzug armband knopf tablett bett nacht hunger lesen ueben fahren maske pusten einschlafen warten aufwachen weh atmen eis laufen mama arzt heim verband ab spielplatz",
    load: () => import("./hospital").then((m) => m.HOSPITAL),
  },
  {
    id: "zahnarzt",
    emoji: "🦷",
    sort: "arzt",
    pages:
      "putzen zaehlen erzaehlen fragen hase lampe pfoteheben mama abend ankommen krokodil hallo verstecken stuhl hasefaehrt papazuerst schoss fahren spiegel maske zu krokodilmund eins pause weiter lack buerste winken selbst gaehnen",
    load: () => import("./dentist").then((m) => m.DENTIST),
  },
  {
    id: "knie",
    emoji: "🩹",
    sort: "arzt",
    pages:
      "rennen stolpern weinen halten ruhig tragen waschen zaehlen aussuchen kleben zeigen erzaehlen bruno zuschauen wiederpark stehen verstehen gehen drei schauen abziehen wieder plumps nichts sagen faellt knien halten2 zaehlen2 rennen2",
    load: () => import("./scrapedKnee").then((m) => m.SCRAPED_KNEE),
  },
  {
    id: "wiederkommen",
    emoji: "🧣",
    sort: "abschied",
    pages:
      "kommt spielen tschuess ankuendigen mantel traurig kuss versprechen winken halstuch essen wo lesen wecken erzaehlen zurueck wieder nein bleib abschied2 lenahaelt aufwachen lenakommt riechen tuer einschlafen weiss zuerst umarmung sagt turm",
    load: () => import("./mamaComesBack").then((m) => m.MAMA_COMES_BACK),
  },
  {
    id: "umzug",
    emoji: "📦",
    sort: "abschied",
    pages:
      "neuigkeit ansehen baum kisten eigene klebeband draussen teddy traurig tschuess wagen foto fremd auspacken bett lied aufwachen spielplatz fenster weg gleich kita erzaehlen weinen halten abschied idee besuch zeigen gutenacht",
    load: () => import("./moving").then((m) => m.MOVING),
  },
  {
    id: "verreisen",
    emoji: "🧳",
    sort: "abschied",
    pages:
      "schatz neuigkeit nein mond ueben packen mitnehmen kiesel monde tschuess winken traurig leer vorlesen mond_abend streichen malen anruf zeigen zweiter turm wut weinen mond_hilft letzter warten zurueck kiesel_zurueck erzaehlen brummen gute_nacht",
    load: () => import("./papaAway").then((m) => m.PAPA_AWAY),
  },
  {
    id: "lotta",
    emoji: "👋",
    sort: "abschied",
    pages:
      "bald traurig wer ansehen lieblings gleise sandkasten emil malen foto tschuess gutenacht erste haken laut bruno vermissen nein weinen bein hallo lok abend morgen bild ella kitakind besuch spielen winken herz",
    load: () => import("./byeLotta").then((m) => m.BYE_LOTTA),
  },
  {
    id: "schatten",
    emoji: "🔦",
    sort: "angst",
    pages:
      "gutenacht dunkel schatten kommt nachsehen taschenlampe bademantel hase baer wache einschlafen morgen platz garten fangen pruefen wind wackeln decke mama_kommt erinnern fenster tanzen besuch fragen zeigen lachen schlafen_beide morgen_bruno",
    load: () => import("./shadow").then((m) => m.SHADOW),
  },
  {
    id: "traum",
    emoji: "🌙",
    sort: "angst",
    pages:
      "nacht licht halten erzaehlen atmen kissen teddy summen malen hut aufhaengen mama angst ehrlich plan selbst wunsch wieder kommt fest ruhig umdrehen bleiben spielen troesten atmen_teddy zudecken herz allein papa_kurz erzaehlt",
    load: () => import("./badDream").then((m) => m.BAD_DREAM),
  },
  {
    id: "gewitter",
    emoji: "⛈️",
    sort: "angst",
    pages:
      "dunkel blitz mama ohren erklaeren zaehlen weiter hoehle drinnen regenbogen nass frage ueben korb hase weckt boom kommen halten korb_nacht zaehlen_nacht schlafen besuch blitz_bruno pfote ohren_bruno zaehlen_bruno hoehle_bruno lieber",
    load: () => import("./thunder").then((m) => m.THUNDER),
  },
  {
    id: "silvester",
    emoji: "🎆",
    sort: "angst",
    pages:
      "bald sorge probieren klatschen hase erzaehlen knall ernst ohren zimmer fenster farben muede schlafen wach rufen da selbst summen wieder morgen erzaehlt einpacken peng halten weiter malen zeigen aufhaengen",
    load: () => import("./newYear").then((m) => m.NEW_YEAR),
  },
  {
    id: "schwimmbad",
    emoji: "🏊",
    sort: "angst",
    pages:
      "abend gross becher waschbecken ankommen rand pfote fragen rein blubber spritzer nochmal dusche handtuch wiederda strampeln rutschen husten kante beine abwischen entscheiden zehen pusten arme lachen erzaehlen zeigen teppich",
    load: () => import("./pool").then((m) => m.POOL),
  },
  {
    id: "hund",
    emoji: "🐕",
    sort: "angst",
    pages:
      "park verstecken arm zuschauen fragen okay erzaehlen spiel ueben ruecken rennen nah stopp zurueck zittern atmen weit frage bank schauen winken klein darf schnuppern streicheln zeigen grosser schlafen",
    load: () => import("./bigDog").then((m) => m.BIG_DOG),
  },
  {
    id: "besuch",
    emoji: "🧔",
    sort: "angst",
    pages:
      "erzaehlen kennen aussuchen ueben kommt verstecken schauen turm naeher klotz hoch waehlen winken abend wieder schnell weinen stopp erschreckt pfote atmen klatsch vorlesen baeckerei hinter klein schultern hochoben umarmen naechstes",
    load: () => import("./visitor").then((m) => m.VISITOR),
  },
  {
    id: "zuschauen",
    emoji: "👫",
    sort: "angst",
    pages:
      "fragen gross platz eimer ankommen festhalten schauen zuschauen sand buddeln bagger kuchen heim morgen fangen weinen benennen schoss ruhig loch daneben tiefer emil kennen leise schieben kuchen2 so erst abend",
    load: () => import("./justWatching").then((m) => m.JUST_WATCHING),
  },
  {
    id: "fest",
    emoji: "🎉",
    sort: "angst",
    pages:
      "nachricht viele zeichen ueben teddy ankommen voll zuviel leise kammer buch vergessen zurueck schoss kerzen muede schlafen besuch laut drueckt weint entschuldigung ruhig leiser wieder puzzle naechstes sofort pause stolz",
    load: () => import("./familyParty").then((m) => m.FAMILY_PARTY),
  },
  {
    id: "wut",
    emoji: "🌋",
    sort: "wut",
    pages:
      "bauen kaputt stampfen daneben werfen kissen pusten ruhig kuscheln neu ueben will bricht schreien erinnern haelften vorlaufen hinwerfen hier nicht_pusten leise_pusten aufstehen heim faellt sagen selbst allein weiter milch auch vorbei",
    load: () => import("./anger").then((m) => m.ANGER),
  },
  {
    id: "hauen",
    emoji: "✋",
    sort: "wut",
    pages:
      "sandkasten wegnehmen haut halten traurig pusten kuehl zeigen meins graben stolz ueben stopp_hase tauschen laut hase_lernt turm zu_schnell au mia pusten_ben schwer wieder stopp haelt teilen zusammen_turm mia_lob erzaehlen",
    load: () => import("./noHitting").then((m) => m.NO_HITTING),
  },
  {
    id: "abwechseln",
    emoji: "🛝",
    sort: "wut",
    pages:
      "ankommen nur_eine jetzt schwer vorschlag zaehlen zehn schaukeln fuer_tapsi zurueck lachen rutsche draengeln oma_rutsche bruno_sagt rutscht hintereinander mo zaehlt_allein weiter weinen oma_troestet fragen bitte fuenf danach zuerst wartet zaehlt ende",
    load: () => import("./takingTurns").then((m) => m.TAKING_TURNS),
  },
  {
    id: "wiedergut",
    emoji: "🏰",
    sort: "wut",
    pages:
      "bauen schaufel schubsen kaputt abstand atmen sagen eimer neu muschel tschuess abend geholfen ueben schlafen regen zug nichtfreund traenen knien luft woerter idee freunde kuchen heiss stopp sagt zusammen mia",
    load: () => import("./makingUp").then((m) => m.MAKING_UP),
  },
  {
    id: "allein",
    emoji: "🧩",
    sort: "wut",
    pages:
      "jacke klemmt wirft wartet fragen nochmal zipp geschafft puzzle hilfst morgen klett atmen druecken fertig malen knuellen socke hinwerfen schwer schoss sockehilfe sonne wand rad knifflig fragt versucht klack",
    load: () => import("./allByMyself").then((m) => m.ALL_BY_MYSELF),
  },
  {
    id: "anschnallen",
    emoji: "🚗",
    sort: "unterwegs",
    pages:
      "packen bescheid steif sehen wahl klettern klick teddy fahren ankommen stolz blumen spaet festhalten weinen verstehen heben papaklick schlafen morgen plan kissen teddywahl ueben winken traurig selbst papagurt tschuess",
    load: () => import("./buckleUp").then((m) => m.BUCKLE_UP),
  },
  {
    id: "fliegen",
    emoji: "✈️",
    sort: "unterwegs",
    pages:
      "packen ball decke rein raus loewe gross tunnel wieder fenster warten idee einsteigen gurt start trinken wolken lang weinen schlafen landen selbst rumms bett meer strandball heimweh schlaefe muschel ohren zuhause",
    load: () => import("./flying").then((m) => m.FLYING),
  },
  {
    id: "geschwister",
    emoji: "👶",
    sort: "alltag",
    pages:
      "neuigkeit waechst tritt foto bettchen strampler spielen lieb plan los backen vermissen anruf umarmen winzig finger broetchen daheim warten babysein wiegen turm darf stampfen jetztich brunozeit windel summen kinderwagen laecheln alle",
    load: () => import("./newSibling").then((m) => m.NEW_SIBLING),
  },
  {
    id: "anziehen",
    emoji: "👕",
    sort: "alltag",
    pages:
      "aufwachen spielen windel frisch hose zwei kopf da socken stiefel spiegel schnee nass rein kopfraus warm schlafanzug nein decke socke weinen hilfe geschafft schneemann selbst hoppla nochmal wobist teddy fertig",
    load: () => import("./gettingDressed").then((m) => m.GETTING_DRESSED),
  },
  {
    id: "windel",
    emoji: "🚽",
    sort: "alltag",
    pages:
      "nass spuelen winken bauch hut teddy buch nichts aussuchen leicht pfuetze wischen turm nein weinen pause warten nochmal lauschen rufen geschafft tanz ausleeren haende grosses spielplatz reisetopf manchmal nachtwindel morgen",
    load: () => import("./byeNappy").then((m) => m.BYE_NAPPY),
  },
  {
    id: "probieren",
    emoji: "🥦",
    sort: "alltag",
    pages:
      "tisch brokkoli baeh schauen riechen tippen lecken papa wieder beissen genug muede alles weinen rueber reis helfen waschen aufschneiden streifen knack mittag tapsi zeigen lila tellerchen erbsen schote kugel handvoll abendessen",
    load: () => import("./tasting").then((m) => m.TASTING),
  },
  {
    id: "krallen",
    emoji: "✂️",
    sort: "alltag",
    pages:
      "lang nein hase dran zaehlen feile morgen andere zehen kitzeln hasezeh stillhalten fuenf fuss autsch weinen pusten nie nurfeile langsam toben kratzer pustet schon holen mama zaehlt feilen gutenacht",
    load: () => import("./claws").then((m) => m.CLAWS),
  },
  {
    id: "sonnencreme",
    emoji: "🧴",
    sort: "alltag",
    pages:
      "sonne kalt selbst punkte verreiben raus schatten nochmal papa hoch heiss baum bank abends urlaub schirm ohren wellen graben nein weinen schwer handtuch wieder besser kita kann versteckt zeigen probiert garten",
    load: () => import("./sunCream").then((m) => m.SUN_CREAM),
  },
  {
    id: "troesten",
    emoji: "🧸",
    sort: "alltag",
    pages:
      "rutschen aua schauen fragen teddy streicheln pflaster lachen erzaehlen freuen stossen aufhoeren wehtun pusten danke schaukel weiss weg traurig moment bank schaut anbieten nimmt daneben zurueck turm fragt pfote neu",
    load: () => import("./comforting").then((m) => m.COMFORTING),
  },
  {
    id: "geschenk",
    emoji: "🎁",
    sort: "alltag",
    pages:
      "ball einpacken tuer schwer geben auspacken freut kuchen tuete seifenblasen denken erinnern spielplatz rollen hin bald malen behalten band hinten fuermich hart zeit atmen ueberreichen wand pfluecken fuerdich warm",
    load: () => import("./present").then((m) => m.PRESENT),
  },
  {
    id: "verschieden",
    emoji: "🌈",
    sort: "alltag",
    pages:
      "gruppe gross brille sprachen schwanz raeder brillefrage klein leise hallo nachsagen kitawort ball hoch tunnel zug baeren nicht allein ellakommt sagen auch springen alle sandkasten ellafrage rand burg malen wand kreis",
    load: () => import("./different").then((m) => m.DIFFERENT),
  },
  {
    id: "stopp",
    emoji: "✋",
    sort: "alltag",
    pages:
      "kitzeln zuviel haende atmen bestimmen fuesse testen spielen brunostopp turm idee einfrieren papa zaehlt kuss lieber abklatschen umarmen leise angst laut los fragen klatschen fangen mostopp stampfen buddeln erzaehlen jeder gutenacht",
    load: () => import("./stopMeansStop").then((m) => m.STOP_MEANS_STOP),
  },
  {
    id: "nachhause",
    emoji: "🛝",
    sort: "alltag",
    pages:
      "rutschen bald nein benennen eins zwei tschuess eimer schleichen buch abholen drei burg fuellen kitatschuess wolken sofort wut trotzdem sitzen tragen handtuch vergessen fensterwinken zusammen tapsinein helfen zaehlen heim stolz",
    load: () => import("./homeTime").then((m) => m.HOME_TIME),
  },
  {
    id: "aufwachen",
    emoji: "🥱",
    sort: "alltag",
    pages:
      "wach nein still schoss vorhang apfel laecheln spielen abend wagen hell bank schossfrage schatten los schnell zuschnell decke entschuldigung leise fruehstueck kita weggehen mia sagen turm sofa grummeln neben teller papawach",
    load: () => import("./wakingUp").then((m) => m.WAKING_UP),
  },
  {
    id: "hase",
    emoji: "🐰",
    sort: "alltag",
    pages:
      "garten ohren park bank fehlt weint ernst bett sofa halstuch schlafen baeckerei regal druecken tagsueber angst vergessen ueben broetchen tuer zurueck spielplatz wissen rutsche idee sand umarmen heim gutenacht",
    load: () => import("./lostBunny").then((m) => m.LOST_BUNNY),
  },
  {
    id: "hoppel",
    emoji: "🐇",
    sort: "abschied",
    unlisted: true,
    pages:
      "alt loewenzahn muede still gestorben weh weinen kiste begraben zurueck leer vergessen wieder fuerdich ball wuetend traenen halten auch lange erinnern blume besuch erzaehlen gemeinsam hoppeln malen aufhaengen gutenacht",
    load: () => import("./hoppel").then((m) => m.HOPPEL),
  },
  {
    id: "zweizuhause",
    emoji: "🏠",
    sort: "abschied",
    unlisted: true,
    pages:
      "rot blau lieb schuld neu bett regal fremd da woche packen abholen nein knien frage beide fluestern vermissen anrufen auchpapa malen warten kommen bild wunsch antwort winken lied schlafen",
    load: () => import("./twoHomes").then((m) => m.TWO_HOMES),
  },
];

/** A story's page ids from its entry, in reading order. */
export const pageIdsOf = (entry: StoryEntry) => entry.pages.split(" ");

/** Everything one story's book needs: the story and, where it has one, its parents' page (U-25) with the shared study. */
export interface LoadedStory {
  story: EverydayStory;
  parents?: StoryParents;
  /** The study every parents' page ends with (`READ_TOGETHER_STUDY`). */
  study: StoryParents["sources"][number];
}

/** The parents' pages of every story, one chunk shared by all stories, loaded with the first one read. */
const parentsPart = lazyPart(() => import("./parents"));

/**
 * The part of the texts with every story's translation and every translated parents' page in one language
 * (`src/content/texts/texts-<lang>-everyday.ts`), loaded with the first story read in that language – never with the
 * menu. `askTextsPart` remembers it, so a later switch of language brings it in the new language before switching.
 * The build preloads it on a story's own page and keeps it offline with the book (`STORY_TEXTS` in tools/pageStart.ts).
 */
export const STORY_TEXTS = "everyday" satisfies TextsPart;

const parts = new Map<string, LazyPart<LoadedStory>>();
const partOf = (entry: StoryEntry, language: TargetLanguageId) => {
  const key = `${entry.id} ${language}`;
  let part = parts.get(key);
  if (!part) {
    part = lazyPart(() =>
      Promise.all([entry.load(), parentsPart.load(), askTextsPart(STORY_TEXTS, language)]).then(([story, { PARENTS, READ_TOGETHER_STUDY }]) => ({
        story,
        parents: PARENTS[story.id],
        study: READ_TOGETHER_STUDY,
      })),
    );
    parts.set(key, part);
  }
  return part;
};

/**
 * A story with its parents' page and its translation in `language` (the app language), loaded once (the same promise
 * every time, as `use()` needs; another language is another promise, which loads that language's part).
 */
export const loadStory = (entry: StoryEntry, language: TargetLanguageId = appLanguage()): Promise<LoadedStory> => partOf(entry, language).load();

/** Fetches a story ahead, quietly: a failure (offline) leaves it to the tap, which shows the loading paper and tries again. */
export function prefetchStory(entry: StoryEntry | undefined) {
  if (entry) loadStory(entry).catch(() => {});
}
