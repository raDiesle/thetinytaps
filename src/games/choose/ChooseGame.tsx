import { type GameMode, GameShell } from "@/components/GameShell";
import { ALLTAG_BLURB, MOOD_BLURB, MOOD_TITLE } from "@/games/feelings/names";
import { CAUSE_BLURB, CAUSE_TITLE } from "@/games/cause/names";
import { type Texts, useT } from "@/lib/language";
import { BEHAVE_TITLE, CHOOSE_TITLE } from "./names";
import "./choose.css";
// The three games' own lines' pictures, as `bun run previews` cuts them for a table of contents (`UNDER` in `tools/previews.ts`).
import pictures from "../../components/vorschau/*.webp?glob";

/**
 * A card's face, made like Mutmach-Sätze's start cards and the Belohnungstafel wizard's (user request, 8 December 2026:
 * „ähnlich wie neue Mutmach-Sätze Modusauswahl“): its name on top, the game's picture, a short line for grown-ups
 * under it. Laid into the card as `GameMode.art`; one tap opens the game.
 */
function Face({ title, note, picture, focus }: { title: string; note: string; picture: string | undefined; focus?: string }) {
  return (
    <span className="choose-face">
      <span className="choose-face-title">{title}</span>
      <span className="choose-face-pic">
        {picture ? (
          <img src={picture} alt="" draggable={false} decoding="async" style={focus ? { objectPosition: focus } : undefined} />
        ) : (
          <span className="choose-missing" />
        )}
      </span>
      <span className="choose-face-note">{note}</span>
    </span>
  );
}

/**
 * The three games, in the user's order: how to act („Alltagssituationen“), what happened, how the child feels. `focus`
 * is the part of the picture kept where the card, filling the menu (`GameShell fill`), is narrower than the picture:
 * „Wie geht's dir?“'s picture is two blocks of feelings, of which the left one is kept whole.
 */
const GAMES: { id: string; href: string; emoji: string; title: Texts; note: Texts; focus?: string }[] = [
  { id: "verhalten", href: "/gefuehle/", emoji: "🐻", title: BEHAVE_TITLE, note: ALLTAG_BLURB },
  { id: "passiert", href: "/was-ist-passiert/", emoji: "❓", title: CAUSE_TITLE, note: CAUSE_BLURB },
  { id: "wie-gehts", href: "/wie-gehts-dir/", emoji: "😊", title: MOOD_TITLE, note: MOOD_BLURB, focus: "0% 50%" },
];

/** Where the cards lead, for the tests and `bun run previews`. */
export const CHOOSE_HREFS = GAMES.map((game) => game.href);

/**
 * „Du wählst“, a line of the book „Gefühle“ (user request, 8 December 2026): the three games where the child picks the
 * answer – „Wie verhalten?“ („Alltagssituationen“), „Was ist passiert?“ and „Wie geht's dir?“ – as three cards. A card
 * turns the page to its game, whose way back leads here (`Game.under`).
 */
export function ChooseGame() {
  const t = useT();
  const modes: GameMode[] = GAMES.map(({ id, href, emoji, title, note, focus }) => ({
    id,
    href,
    emoji,
    title: t(title),
    note: t(note),
    art: <Face title={t(title)} note={t(note)} picture={pictures[`${href.replaceAll("/", "")}.webp`]} focus={focus} />,
  }));
  // Nothing plays here: every card opens a game of its own.
  return (
    <GameShell title={t(CHOOSE_TITLE)} modes={modes} fill>
      {null}
    </GameShell>
  );
}
