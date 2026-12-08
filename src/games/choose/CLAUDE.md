# Du wählst

Route `/du-waehlst/` (`ChooseGame.tsx`, `names.ts`, `choose.css`), a line of the book „Gefühle“ (user request, 8 December
2026: „Das Kind wählt“ – the games where the child picks the answer, under one menu item). English „You Choose“, German
„Du wählst“, all seven languages in `names.ts`.
- Its start screen is three cards made like Mutmach-Sätze's and the Belohnungstafel wizard's (name on top, the game's
  picture, a short line for grown-ups under it; `GameMode.art`): „Wie verhalten?“ (`/gefuehle/`, the game still called
  „Alltagssituationen“ elsewhere), „Was ist passiert?“ (`/was-ist-passiert/`) and „Wie geht's dir?“ (`/wie-gehts-dir/`),
  in that order. The three cards share the whole room, side by side on a wide screen and one under the other on an
  upright one, every cell taken (`GameShell fill`, `FILL_CARDS`; user feedback, 8 December 2026: at a fixed 1.6 : 1 and
  at most 220 px they stood two over one with an empty cell). Each card is as big as the room allows **in its face's own
  shape** (`FACE_ASPECT` in `src/lib/fitGrid.ts`, `--face-aspect` in `book.css`), the free room going round the cards,
  and each picture is shown whole in its 3 : 2 – never a card stretched to the room's height with its picture cut to it
  (`object-fit: cover`), which made the cards huge and the pictures a zoomed-in strip (user feedback, 8 December 2026,
  „die Bilder sind zu stark gezoomt und die Karten zu groß“; `fitGrid.test.ts`). Nothing plays here: each card carries `GameMode.href` and turns the page to its game (`useTurnTo`),
  loading its code as the finger lands (`loadOnIntent`).
- The three games stay games of their own in `CATEGORIES` (address, search texts, trophies, language rows) and carry
  `under: "/du-waehlst/"`: they get no line in the table of contents, and their way back (✕, Esc, their start screen's
  corner) leads here (`hubOf` in `games.ts`, `GameShell`). A new game joining them gets `under` too, a card here, and
  its address in `UNDER` of `tools/previews.ts` so its line's picture is made (`previews.test.ts` checks).
- The card pictures are the games' own table-of-contents pictures (`src/components/vorschau/<address>.webp`); this
  line's own picture is a copy of Alltagssituationen's (`SAME_AS` in `tools/previews.ts`).
- It has no trophy and no level address of its own (`trophies.test.ts` and `content.test.ts` skip a hub).
