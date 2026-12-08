import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { ChapterBook, withPictures } from "@/components/ChapterBook";
import type { NextLevel } from "@/components/GameEnd";
import type { ParentsNote } from "@/components/ParentsPage";
import { GameShell, type GameMode, useLeaveGame, useLevelOnScreen } from "@/components/GameShell";
import { useGameSettings } from "@/lib/common";
import { useAppLanguage, useT } from "@/lib/language";
import { afterPageMotion } from "@/lib/pageMotion";
import { stepIndexInAddress } from "@/lib/stepAddress";
import { EVERYDAY_TITLE, pagesLabel, SORTS } from "./names";
import { sortToOpen } from "./openSort";
import { DEFAULT_EVERYDAY_SETTINGS, EVERYDAY_SETTINGS_KEY } from "./settings";
import { EVERYDAY_STORIES, type EverydayStory, pagesOf, type StorySort, titleOf } from "./stories";
import { PARENTS, READ_TOGETHER_STUDY } from "./parents";
import { EVERYDAY_PARENTS, EVERYDAY_TRANSLATIONS, EVERYDAY_VOICE, picturesOf } from "./story";
import previews from "./vorschau/*.webp?glob";

/** The order of the sorts on the start screen. */
const SORT_ORDER = Object.keys(SORTS) as StorySort[];

/**
 * The stories players see: in the built site only those with a picture made (a story whose pictures all wait stays out,
 * root CLAUDE.md), in the dev server all of them with their placeholders; sorted by sort.
 */
const PLAYED = EVERYDAY_STORIES.filter((story) => withPictures(story.chapters, picturesOf(story.id)).length > 0).sort(
  (a, b) => SORT_ORDER.indexOf(a.sort) - SORT_ORDER.indexOf(b.sort),
);

/** Each story's number of pages as its book shows them (`withPictures`, as `ChapterBook` reads it). */
const PAGE_COUNT: Record<string, number> = Object.fromEntries(
  PLAYED.map((story) => [story.id, withPictures(story.chapters, picturesOf(story.id)).reduce((sum, c) => sum + c.pages.length, 0)]),
);

/**
 * „Everyday Stories“ (idea U-01): one card per story with its picture, grouped by sort („On the go“, „Fear“ …, named once
 * over their cards); a card opens its story as a book read page by page (`ChapterBook`), its sections headed by their
 * names only, and the last page ends with the story's trophy. The corner goes back to the cards.
 */
export function EverydayGame() {
  const [settings, update] = useGameSettings(EVERYDAY_SETTINGS_KEY, DEFAULT_EVERYDAY_SETTINGS);
  const t = useT();
  const { id: language } = useAppLanguage();
  const modes: GameMode[] = PLAYED.map((story) => ({
    id: story.id,
    emoji: story.emoji,
    title: t(titleOf(story)),
    kind: t(SORTS[story.sort]),
    // How many pages it has, as its book will show them (user request, 8 December 2026).
    tag: pagesLabel(PAGE_COUNT[story.id], language),
    ...(story.unlisted && { unlisted: true as const }),
  }));
  const story = PLAYED.find((s) => s.id === settings.story) ?? PLAYED[0];
  useGlideToSort();
  return (
    <GameShell previews={previews} title={t(EVERYDAY_TITLE)} modes={modes} mode={story?.id} onMode={(id) => update({ story: id })}>
      {story && <Stories key={story.id} first={story} />}
    </GameShell>
  );
}

/**
 * Opened from one of the shelf's lying books (`openSort`, the stack of „More Stories“): once the book has flown and the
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

/** A story in the other languages, as far as they are loaded (`EVERYDAY_TRANSLATIONS` holds every story's by language). */
const translationsOf = (story: EverydayStory) =>
  Object.fromEntries(Object.entries(EVERYDAY_TRANSLATIONS).flatMap(([language, stories]) => (stories?.[story.id] ? [[language, stories[story.id]]] : [])));

/** The stories with a card, which „Weiter“ goes through; an unlisted one (U-20, U-21) is read only from its address. */
const LISTED = PLAYED.filter((story) => !story.unlisted);

/**
 * The story picked on a card, and after it the ones „Weiter“ goes on to (U-27): the next card's story in the cards'
 * order, after the last the first, shown with its card's picture. The address names the story on screen. An unlisted
 * story ends without „Weiter“ and without a trophy: parents who looked for it read it, and it leads nowhere else.
 */
function Stories({ first }: { first: EverydayStory }) {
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
  return <EverydayPlay key={run.n} story={story} next={next} fromStart={run.n > 0} />;
}

/**
 * A story's parents' page (U-25) in the app language: its translated points where the language has them, else the
 * English ones; its sources as they are, and last the study the advice to read it together comes from.
 */
function parentsOf(story: EverydayStory, language: string): ParentsNote | undefined {
  const own = PARENTS[story.id];
  if (!own) return undefined;
  const translated = language === "en" ? own.points : EVERYDAY_PARENTS[language as keyof typeof EVERYDAY_PARENTS]?.[story.id];
  return { points: translated ?? own.points, sources: [...own.sources, READ_TOGETHER_STUDY], lang: translated ? undefined : "en" };
}

/** One story read as a book; „Nochmal“ at its end opens it again from its first page, the corner goes back to the cards. */
function EverydayPlay({ story, next, fromStart }: { story: EverydayStory; next?: NextLevel; fromStart: boolean }) {
  const leave = useLeaveGame();
  const t = useT();
  const { id: language } = useAppLanguage();
  const pictureOf = useMemo(() => picturesOf(story.id), [story.id]);
  const note = parentsOf(story, language);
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
