import { Suspense, use, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { ChapterBook } from "@/components/ChapterBook";
import type { NextLevel } from "@/components/GameEnd";
import { PageLoading } from "@/components/PageLoading";
import type { ParentsNote } from "@/components/ParentsPage";
import { GameShell, type GameMode, useLeaveGame, useLevelOnScreen } from "@/components/GameShell";
import { CATEGORIES, bookIdOf } from "@/content/games";
import { useGameSettings } from "@/lib/common";
import { type EnglishFirst, useAppLanguage, useT } from "@/lib/language";
import { PROD } from "@/lib/buildInfo";
import { afterPageMotion } from "@/lib/pageMotion";
import { savesData } from "@/lib/pwa";
import { stepIndexInAddress } from "@/lib/stepAddress";
import { type LoadedStory, loadStory, pageIdsOf, prefetchStory, STORY_ENTRIES, type StoryEntry } from "./catalog";
import { EVERYDAY_TITLE, pagesLabel, SORTS, STORY_TITLES } from "./names";
import { sortToOpen } from "./openSort";
import { DEFAULT_EVERYDAY_SETTINGS, EVERYDAY_SETTINGS_KEY } from "./settings";
import type { EverydayStory, StorySort } from "./stories";
import { EVERYDAY_PARENTS, EVERYDAY_TRANSLATIONS, EVERYDAY_VOICE, picturesOf } from "./story";
import storyPreviews from "./vorschau/*.webp?glob";
import shelfPictures from "../../components/bilder/spine-*.webp?glob";

/** The order of the sorts on the start screen. */
const SORT_ORDER = Object.keys(SORTS) as StorySort[];

/**
 * How many pages a story's book shows, counted from the catalog's page ids, so the menu needs no story's text: in the
 * built site only the pages with a picture made, in the dev server all – as `withPictures` leaves them to `ChapterBook`.
 */
const shownPages = (entry: StoryEntry) => {
  const pictureOf = picturesOf(entry.id);
  return pageIdsOf(entry).filter((id) => !PROD || pictureOf(id)).length;
};

/**
 * The stories players see: in the built site only those with a picture made (a story whose pictures all wait stays out,
 * root CLAUDE.md), in the dev server all of them with their placeholders; sorted by sort.
 */
const PLAYED = STORY_ENTRIES.filter((entry) => shownPages(entry) > 0).sort((a, b) => SORT_ORDER.indexOf(a.sort) - SORT_ORDER.indexOf(b.sort));

/** Each story's number of pages as its book shows them. */
const PAGE_COUNT: Record<string, number> = Object.fromEntries(PLAYED.map((entry) => [entry.id, shownPages(entry)]));

/**
 * The other read-aloud books of the shelf's series (`Game.series`: Abstillen, Schnullerfee, Kita …), the first sort of
 * this menu (user request, 21 December 2026: „All Stories“ should hold every read-aloud story): a card each, its book's
 * spine picture, turning the page to that book, whose way back leads here (`GameMode.href`, a `BackVisit`).
 */
const SERIES_BOOKS = CATEGORIES.flatMap((c) => c.games).filter((g) => g.series && !g.stack && !g.unfinished);

/** A series book's card id, never one of a story's. */
const bookCard = (href: string) => `book-${bookIdOf(href)}`;

/** The cards' pictures: the stories' cuts, and the series books' spines under their cards' ids. */
const previews: Record<string, string> = {
  ...storyPreviews,
  ...Object.fromEntries(
    SERIES_BOOKS.flatMap((g) => {
      const spine = shelfPictures[`spine-${bookIdOf(g.href)}.webp`];
      return spine ? [[`${bookCard(g.href)}.webp`, spine]] : [];
    }),
  ),
};

/** The name over the series books' cards. */
const SERIES_SORT: EnglishFirst = {
  en: "Big steps",
  de: "Große Schritte",
  zh: "成长的大步",
  hi: "बड़े कदम",
  es: "Grandes pasos",
  ar: "خطوات كبيرة",
  ru: "Большие шаги",
};

/** A story's title, in every app language (`names.ts`). */
const titleOf = (entry: { id: string }) => STORY_TITLES[entry.id];

/**
 * „Everyday Stories“ (idea U-01), the menu of every read-aloud story: first the series' other books („Big steps“, each
 * opening its own book), then one card per story with its picture, grouped by sort („On the go“, „Fear“ …, named once
 * over their cards); a card opens its story as a book read page by page (`ChapterBook`), its sections headed by their
 * names only, and the last page ends with the story's trophy. The corner goes back to the cards.
 */
export function EverydayGame() {
  const [settings, update] = useGameSettings(EVERYDAY_SETTINGS_KEY, DEFAULT_EVERYDAY_SETTINGS);
  const t = useT();
  const { id: language } = useAppLanguage();
  const books: GameMode[] = SERIES_BOOKS.map((g) => ({
    id: bookCard(g.href),
    href: g.href,
    emoji: g.emoji,
    title: t(g.title),
    kind: t(SERIES_SORT),
  }));
  const stories: GameMode[] = PLAYED.map((story) => ({
    id: story.id,
    emoji: story.emoji,
    title: t(titleOf(story)),
    kind: t(SORTS[story.sort]),
    // How many pages it has, as its book will show them (user request, 8 December 2026).
    tag: pagesLabel(PAGE_COUNT[story.id], language),
    ...(story.unlisted && { unlisted: true as const }),
  }));
  const modes = [...books, ...stories];
  const story = PLAYED.find((s) => s.id === settings.story) ?? PLAYED[0];
  useGlideToSort();
  return (
    <GameShell
      previews={previews}
      title={t(EVERYDAY_TITLE)}
      modes={modes}
      mode={story?.id}
      // Only a story is remembered as the one read last: a series book's card turns the page to another book.
      onMode={(id) => PLAYED.some((s) => s.id === id) && update({ story: id })}
      // A tap on a card waits a moment for its story's text, so the book is drawn before the page turns to it.
      prepare={(id) => {
        const entry = PLAYED.find((s) => s.id === (id ?? story?.id)) ?? story;
        return entry ? loadStory(entry) : Promise.resolve();
      }}
    >
      {story && <Stories key={story.id} first={story} />}
    </GameShell>
  );
}

/**
 * Opened from one of the shelf's lying books (`openSort`, the stack of „All Stories“): once the book has flown and the
 * page lies still, the menu glides down to that sort's cards – the cards keep their order and place (root CLAUDE.md), the
 * child only finds itself where the book it took said. Never before the page lies still: the flying book shows the menu
 * from its top.
 */
function useGlideToSort() {
  const sort = sortToOpen(useLocation().state);
  useEffect(() => {
    const first = sort && PLAYED.find((s) => s.sort === sort);
    if (!first) return;
    return afterPageMotion(() => {
      const card = document.querySelector(`.mode-list [data-mode="${first.id}"]`);
      const mark = card?.closest(".mode-group")?.querySelector(".mode-group-label") ?? card;
      if (!mark) return;
      const top = mark.getBoundingClientRect().top + window.scrollY - GLIDE_MARGIN;
      if (top > 0) window.scrollTo({ top, behavior: "smooth" });
    });
  }, [sort]);
}

/** How far above a sort's name the menu stops gliding, in px, so the name is seen whole. */
const GLIDE_MARGIN = 12;

/** A story in the other languages, as far as they are loaded (`EVERYDAY_TRANSLATIONS` holds every story's by language, `loadStory` loads the app language's). */
const translationsOf = (story: EverydayStory) =>
  Object.fromEntries(Object.entries(EVERYDAY_TRANSLATIONS).flatMap(([language, stories]) => (stories?.[story.id] ? [[language, stories[story.id]]] : [])));

/** The stories with a card, which „Weiter“ goes through; an unlisted one (U-20, U-21) is read only from its address. */
const LISTED = PLAYED.filter((story) => !story.unlisted);

/**
 * The story picked on a card, and after it the ones „Weiter“ goes on to (U-27): the next card's story in the cards'
 * order, after the last the first, shown with its card's picture. The address names the story on screen. An unlisted
 * story ends without „Weiter“ and without a trophy: parents who looked for it read it, and it leads nowhere else.
 */
function Stories({ first }: { first: StoryEntry }) {
  const t = useT();
  const [run, setRun] = useState({ id: first.id, n: 0 });
  useLevelOnScreen(run.id);
  const story = PLAYED.find((s) => s.id === run.id) ?? PLAYED[0];
  const at = LISTED.indexOf(story);
  const following = at >= 0 && LISTED.length > 1 ? LISTED[(at + 1) % LISTED.length] : undefined;
  const next: NextLevel | undefined = following && {
    name: t(titleOf(following)),
    onNext: () => setRun((r) => ({ id: following.id, n: r.n + 1 })),
    picture: previews[`${following.id}.webp`],
  };
  // „Weiter“ should not wait for the next story's text: fetched while this one is read, so its book is drawn at once.
  useEffect(() => {
    if (following && !savesData()) prefetchStory(following);
  }, [following]);
  return (
    <Suspense fallback={<PageLoading />}>
      <LoadedPlay key={run.n} entry={story} next={next} fromStart={run.n > 0} />
    </Suspense>
  );
}

/**
 * A story's book once its text and its translation in the app language are there: the menu's tap and „Weiter“ fetch
 * them ahead, a link waits on the loading paper.
 */
function LoadedPlay({ entry, ...props }: { entry: StoryEntry; next?: NextLevel; fromStart: boolean }) {
  const { id: language } = useAppLanguage();
  return <EverydayPlay loaded={use(loadStory(entry, language))} {...props} />;
}

/**
 * A story's parents' page (U-25) in the app language: its translated points where the language has them, else the
 * English ones; its sources as they are, and last the study the advice to read it together comes from.
 */
function parentsOf({ story, parents: own, study }: LoadedStory, language: string): ParentsNote | undefined {
  if (!own) return undefined;
  const translated = language === "en" ? own.points : EVERYDAY_PARENTS[language as keyof typeof EVERYDAY_PARENTS]?.[story.id];
  return { points: translated ?? own.points, sources: [...own.sources, study], lang: translated ? undefined : "en" };
}

/** Every page of a story, in reading order. */
const pagesOf = (story: EverydayStory) => story.chapters.flatMap((c) => c.pages);

/** One story read as a book; „Nochmal“ at its end opens it again from its first page, the corner goes back to the cards. */
function EverydayPlay({ loaded, next, fromStart }: { loaded: LoadedStory; next?: NextLevel; fromStart: boolean }) {
  const { story } = loaded;
  const leave = useLeaveGame();
  const t = useT();
  const { id: language } = useAppLanguage();
  const pictureOf = useMemo(() => picturesOf(story.id), [story.id]);
  const note = parentsOf(loaded, language);
  // A link to one of its pages (`?seite=4`) opens it there, the step after its last page its parents' page; else it
  // starts on its first page. A story „Weiter“ went on to starts on its first page, whatever the address said before.
  const [opened] = useState(() => (fromStart ? 0 : (stepIndexInAddress(pagesOf(story).length + (note ? 1 : 0)) ?? 0)));
  const [round, setRound] = useState(0);
  return (
    <ChapterBook
      key={round}
      chapters={story.chapters}
      pictureOf={pictureOf}
      translations={translationsOf(story)}
      voice={EVERYDAY_VOICE}
      first="en"
      code="U"
      level={story.id}
      sections
      pageCount
      opensAt={round === 0 ? opened : 0}
      onContents={leave}
      onAgain={() => setRound((r) => r + 1)}
      next={next}
      trophy={!story.unlisted}
      parents={note && { title: t(titleOf(story)), note }}
    />
  );
}
