import { Suspense, type ComponentType } from "react";
import { Navigate, Route, Routes } from "react-router";
import { PageErrorBoundary } from "@/components/PageErrorBoundary";
import { PageLoading } from "@/components/PageLoading";
import { CategoryPage } from "@/pages/CategoryPage";
import { useHistoryTrail } from "@/lib/goBack";
import { withTexts } from "@/lib/language";
import { lazyPage } from "@/lib/lazyPage";
import { registerPage } from "@/lib/preloadPages";
import { Home } from "@/pages/Home";

/**
 * A page loaded only when it is opened, so the first visit doesn't download every
 * game (three.js, all pictures). Offline the service worker has them all anyway.
 * `paths` are the addresses it opens at, so a card can load it as the finger lands on it (`loadOnIntent`).
 * A load that fails is tried once more, then shows `PageErrorBoundary`, whose „Nochmal“ loads it anew (`lazyPage`).
 */
function page<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K, ...paths: string[]) {
  registerPage(paths, load);
  return lazyPage(load, name);
}

const AdventurePage = page(() => import("@/pages/AdventurePage"), "AdventurePage", "/abenteuer/");
const AnimalsPage = page(() => import("@/pages/AnimalsPage"), "AnimalsPage", "/tiere/");
const ElevatorPage = page(
  withTexts("elevator", () => import("@/pages/ElevatorPage")),
  "ElevatorPage",
  "/kleine-abenteuer/",
);
const FeelingsPage = page(
  withTexts("feelings", () => import("@/pages/FeelingsPage")),
  "FeelingsPage",
  "/gefuehle/",
);
const LettersPage = page(() => import("@/pages/LettersPage"), "LettersPage", "/buchstaben/");
const CountingPage = page(() => import("@/pages/LettersPage"), "CountingPage", "/zaehlen/");
const MovePage = page(() => import("@/pages/LettersPage"), "MovePage", "/mitmachen/");
const WordsPage = page(() => import("@/pages/LettersPage"), "WordsPage", "/woerter/");
const CasePage = page(() => import("@/pages/LettersPage"), "CasePage", "/gross-klein/");
const TapAwayPage = page(() => import("@/pages/TapAwayPage"), "TapAwayPage", "/drauflos/");
const ImprintPage = page(() => import("@/pages/LegalPage"), "ImprintPage");
const PrivacyPage = page(() => import("@/pages/LegalPage"), "PrivacyPage");
// The management page's list of lines still to record reads the chapter stories' German translations.
const ManagementPage = page(
  withTexts("chapters", () => import("@/pages/ManagementPage")),
  "ManagementPage",
);
const PicturesPage = page(() => import("@/pages/PicturesPage"), "PicturesPage");
const ResearchPage = page(() => import("@/pages/ResearchPage"), "ResearchPage");
const SongsPage = page(() => import("@/pages/SongsPage"), "SongsPage");
const TeethVideoPage = page(() => import("@/pages/TeethVideoPage"), "TeethVideoPage");
const HandwashVideoPage = page(() => import("@/pages/HandwashVideoPage"), "HandwashVideoPage");
const IntroVideoPage = page(() => import("@/pages/IntroVideoPage"), "IntroVideoPage");
const OutroVideoPage = page(() => import("@/pages/OutroVideoPage"), "OutroVideoPage");
const TidySongVideoPage = page(() => import("@/pages/TidySongVideoPage"), "TidySongVideoPage");
const TidySong10VideoPage = page(() => import("@/pages/TidySongVideoPage"), "TidySong10VideoPage");
const EncourageSongVideoPage = page(() => import("@/pages/EncourageSongVideoPage"), "EncourageSongVideoPage");
const FairyStoryVideoPage = page(() => import("@/pages/ReadAloudVideoPage"), "FairyStoryVideoPage");
const KitaStoryVideoPage = page(() => import("@/pages/ReadAloudVideoPage"), "KitaStoryVideoPage");
const IslandVideoPage = page(() => import("@/pages/IslandVideoPage"), "IslandVideoPage");
const PottyVideoPage = page(() => import("@/pages/PottyVideoPage"), "PottyVideoPage");
const PottyParentsVideoPage = page(() => import("@/pages/PottyParentsVideoPage"), "PottyParentsVideoPage");
const ChoosePage = page(() => import("@/pages/ChoosePage"), "ChoosePage", "/du-waehlst/");
const MoodPage = page(() => import("@/pages/MoodPage"), "MoodPage", "/wie-gehts-dir/");
// No `withTexts`: the stories' translations come with the first story read (`loadStory`, src/games/everyday/catalog.ts).
const EverydayPage = page(() => import("@/pages/EverydayPage"), "EverydayPage", "/alltagsgeschichten/");
const CausePage = page(() => import("@/pages/CausePage"), "CausePage", "/was-ist-passiert/");
const EncouragePage = page(() => import("@/pages/EncouragePage"), "EncouragePage", "/mutmach-saetze/");
const PrintablesPage = page(
  withTexts("printables", () => import("@/pages/PrintablesPage")),
  "PrintablesPage",
  "/zum-ausdrucken/",
);
const TowerPage = page(() => import("@/pages/TowerPage"), "TowerPage", "/zaehlturm/");
const MarblePage = page(() => import("@/pages/MarblePage"), "MarblePage", "/kettenreaktion/");
// The book „Schnullerfee“ and its stories: the fairy's at its own address and its short version, the pacifier tree's
// whole and short below it.
const PacifierStoryPage = page(
  withTexts("chapters", () => import("@/pages/PacifierStoryPage")),
  "PacifierStoryPage",
  "/schnullerfee/",
  "/schnullerfee/kurz/",
  "/schnullerfee/baum/",
  "/schnullerfee/baum/kurz/",
);
// The book „Kita-Start“ and its stories: the Kita's at its own address and its short version, the childminder's whole and
// short below it.
const KitaStoryPage = page(
  withTexts("chapters", () => import("@/pages/KitaStoryPage")),
  "KitaStoryPage",
  "/kita/",
  "/kita/kurz/",
  "/kita/tagesmutter/",
  "/kita/tagesmutter/kurz/",
);
// The book „Haare waschen“ and its stories: the bath's at its own address and its short version, the shower's whole and
// short below it.
const HairStoryPage = page(
  withTexts("chapters", () => import("@/pages/HairStoryPage")),
  "HairStoryPage",
  "/haare-waschen/",
  "/haare-waschen/kurz/",
  "/haare-waschen/dusche/",
  "/haare-waschen/dusche/kurz/",
);
const BottleStoryPage = page(
  withTexts("chapters", () => import("@/pages/BottleStoryPage")),
  "BottleStoryPage",
  "/flaeschchen/",
  "/flaeschchen/kurz/",
);
const BedStoryPage = page(
  withTexts("chapters", () => import("@/pages/BedStoryPage")),
  "BedStoryPage",
  "/grosses-bett/",
  "/grosses-bett/eigenes-bett/",
  "/letztes-licht/",
  "/das-haus-schlaeft/",
  "/wer-ist-wach/",
  "/schnee-deckt-zu/",
);
const PottyPage = page(() => import("@/pages/PottyPage"), "PottyPage", "/toepfchen/");
const RewardsPage = page(() => import("@/pages/RewardsPage"), "RewardsPage", "/belohnungstafel/");
const PlannerPage = page(() => import("@/pages/RewardsPage"), "PlannerPage", "/tagesplan/");
const WaitPage = page(() => import("@/pages/RewardsPage"), "WaitPage", "/wie-lange-warten/");
const ScenePage = page(
  withTexts("scenes", () => import("@/pages/ScenePage")),
  "ScenePage",
);
const ScenesMenu = page(
  withTexts("scenes", () => import("@/pages/ScenesMenu")),
  "ScenesMenu",
  "/bilder/",
);
const ShadowsPage = page(() => import("@/pages/ShadowsPage"), "ShadowsPage", "/schatten/");
const SocksPage = page(() => import("@/pages/SocksPage"), "SocksPage", "/socken/");
const TeethPage = page(() => import("@/pages/TeethPage"), "TeethPage", "/zaehne/");
const HandwashPage = page(() => import("@/pages/HandwashPage"), "HandwashPage", "/haende-waschen/");
const TogetherPage = page(
  withTexts("together", () => import("@/pages/TogetherPage")),
  "TogetherPage",
  "/zusammen/",
);
const TimerPage = page(() => import("@/pages/TimerPage"), "TimerPage", "/timer/");
// The book „Abstillen“ and its stories: the long one at its own address, its short version, the goodbye party and the
// night one below it.
const MilkChainPage = page(
  withTexts("chapters", () => import("@/pages/MilkChainPage")),
  "MilkChainPage",
  "/abstillen/",
  "/abstillen/kurz/",
  "/abstillen/abschied/",
  "/abstillen/nachts/",
);
const TrophyRoomPage = page(() => import("@/pages/TrophyRoomPage"), "TrophyRoomPage", "/pokale/");

export function App() {
  // Where each way back can step back in the history (goBack.ts).
  useHistoryTrail();
  return (
    // While a page's code still loads, a sheet of paper with a paw track, never an empty screen (PageLoading); when it
    // can't load (offline, a chunk gone after a deploy) the same paper with a way to the shelf and „Nochmal“.
    <PageErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        {/* A game with cards takes its level as the last part of its address (`abenteuer/:level?`, levelAddress.ts): one
          route for the cards and their levels, so the page stays while the address follows the level. An address
          naming no level of the game (Gefühle's old `/gefuehle/zuhause/`) leads to its cards (GameShell). */}
        <Routes>
          <Route index element={<Home />} />
          <Route path="spiele/:category" element={<CategoryPage />} />
          <Route path="buchstaben" element={<LettersPage />} />
          <Route path="zaehlen" element={<CountingPage />} />
          <Route path="mitmachen" element={<MovePage />} />
          <Route path="woerter" element={<WordsPage />} />
          <Route path="gross-klein" element={<CasePage />} />
          <Route path="drauflos" element={<TapAwayPage />} />
          <Route path="tiere" element={<AnimalsPage />} />
          <Route path="zusammen" element={<TogetherPage />} />
          <Route path="bilder" element={<ScenesMenu />} />
          <Route path="bilder/:scene" element={<ScenePage />} />
          <Route path="zaehne" element={<TeethPage />} />
          <Route path="haende-waschen" element={<HandwashPage />} />
          <Route path="toepfchen" element={<PottyPage />} />
          {/* A chapter book opens on the choice of its stories (StoryChoice.tsx): the same page at each story's address, so it stays between them. */}
          <Route path="abstillen" element={<MilkChainPage />} />
          <Route path="abstillen/kurz" element={<MilkChainPage />} />
          <Route path="abstillen/abschied" element={<MilkChainPage />} />
          <Route path="abstillen/nachts" element={<MilkChainPage />} />
          <Route path="schnullerfee" element={<PacifierStoryPage />} />
          <Route path="schnullerfee/kurz" element={<PacifierStoryPage />} />
          <Route path="schnullerfee/baum" element={<PacifierStoryPage />} />
          <Route path="schnullerfee/baum/kurz" element={<PacifierStoryPage />} />
          <Route path="kita" element={<KitaStoryPage />} />
          <Route path="kita/kurz" element={<KitaStoryPage />} />
          <Route path="kita/tagesmutter" element={<KitaStoryPage />} />
          <Route path="kita/tagesmutter/kurz" element={<KitaStoryPage />} />
          <Route path="haare-waschen" element={<HairStoryPage />} />
          <Route path="haare-waschen/kurz" element={<HairStoryPage />} />
          <Route path="haare-waschen/dusche" element={<HairStoryPage />} />
          <Route path="haare-waschen/dusche/kurz" element={<HairStoryPage />} />
          <Route path="flaeschchen" element={<BottleStoryPage />} />
          <Route path="flaeschchen/kurz" element={<BottleStoryPage />} />
          <Route path="grosses-bett" element={<BedStoryPage />} />
          <Route path="grosses-bett/eigenes-bett" element={<BedStoryPage />} />
          <Route path="letztes-licht" element={<BedStoryPage />} />
          <Route path="das-haus-schlaeft" element={<BedStoryPage />} />
          <Route path="wer-ist-wach" element={<BedStoryPage />} />
          <Route path="schnee-deckt-zu" element={<BedStoryPage />} />
          <Route path="belohnungstafel" element={<RewardsPage />} />
          {/* The Tagesplan shares the Belohnungstafel's page; its own address opens it on a plan (and keeps its search entry). */}
          <Route path="tagesplan" element={<PlannerPage />} />
          <Route path="wie-lange-warten" element={<WaitPage />} />
          <Route path="timer/:level?" element={<TimerPage />} />
          <Route path="gefuehle/:level?" element={<FeelingsPage />} />
          <Route path="du-waehlst" element={<ChoosePage />} />
          <Route path="wie-gehts-dir/:level?" element={<MoodPage />} />
          <Route path="alltagsgeschichten/:level?" element={<EverydayPage />} />
          {/* „Was brauche ich?“ is one of the two games of „Wie geht's dir?“ now (its card on the start screen). */}
          <Route path="was-brauche-ich" element={<Navigate to="/wie-gehts-dir/" replace />} />
          <Route path="was-ist-passiert" element={<CausePage />} />
          <Route path="mutmach-saetze/:level?" element={<EncouragePage />} />
          <Route path="zum-ausdrucken" element={<PrintablesPage />} />
          <Route path="zaehlturm" element={<TowerPage />} />
          <Route path="schatten" element={<ShadowsPage />} />
          <Route path="socken" element={<SocksPage />} />
          <Route path="kettenreaktion/:level?" element={<MarblePage />} />
          {/* Kettenreaktion's old address, then the Klingende Kugelbahn's; the marble run is a level of Kettenreaktion now. */}
          <Route path="kugelbahn" element={<Navigate to="/kettenreaktion/" replace />} />
          <Route path="kleine-abenteuer/:level?" element={<ElevatorPage />} />
          {/* Its old name and address, for bookmarks and the home screen. */}
          <Route path="aufzug" element={<Navigate to="/kleine-abenteuer/" replace />} />
          <Route path="abenteuer/:level?" element={<AdventurePage />} />
          <Route path="pokale" element={<TrophyRoomPage />} />
          <Route path="impressum" element={<ImprintPage />} />
          <Route path="datenschutz" element={<PrivacyPage />} />
          <Route path="management" element={<ManagementPage />} />
          <Route path="management/bilder" element={<PicturesPage />} />
          <Route path="management/recherchen" element={<ResearchPage />} />
          <Route path="management/lieder" element={<SongsPage />} />
          <Route path="management/video-zaehne" element={<TeethVideoPage />} />
          <Route path="management/video-haende" element={<HandwashVideoPage />} />
          <Route path="management/video-intro" element={<IntroVideoPage />} />
          <Route path="management/video-outro" element={<OutroVideoPage />} />
          <Route path="management/video-aufraeumlied" element={<TidySongVideoPage />} />
          <Route path="management/video-aufraeumlied-10" element={<TidySong10VideoPage />} />
          <Route path="management/video-mutmachlied" element={<EncourageSongVideoPage />} />
          <Route path="management/video-schnullerfee" element={<FairyStoryVideoPage />} />
          <Route path="management/video-kita" element={<KitaStoryVideoPage />} />
          <Route path="management/video-schatzinsel" element={<IslandVideoPage />} />
          <Route path="management/video-toepfchen" element={<PottyVideoPage />} />
          <Route path="management/video-toepfchen-eltern" element={<PottyParentsVideoPage />} />
          {/* Its old name and address, for bookmarks. */}
          <Route path="ideen" element={<Navigate to="/management/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </PageErrorBoundary>
  );
}
