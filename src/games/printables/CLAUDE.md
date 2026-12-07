# Zum Ausdrucken („Things to Print“)

Route `/zum-ausdrucken/:level?`, a line in the book „Gefühle“ (after „Mutmach-Sätze“), ideas P-02, P-04, P-05,
P-11 to P-17 and P-20 (area P, `src/content/ideas/p-encouraging-words.ts`), built 7 December 2026 from the study
`mutmach-saetze` and the area's ideas. The user chose one page with a card per sheet (not a page per sheet) and the
sheets before the songs (P-07 to P-10, P-18, P-19 stay open; songs only when the user orders them from Suno).

**`unfinished: "labelled"`** in `games.ts`: it stands in the book with „in Bearbeitung“ and opens only where
`canTestUnfinished` holds, while its 37 new pictures wait in the picture queue (`ausdrucken-<id>`, four to a Lite
sheet, `pictures.ts`) and the user checks names and sentences in the trade mark registers (P-06). In the built site a
sheet whose pictures are not all made is left out (`sheetComplete`); the dev server shows every sheet with
placeholders naming the file.

## How it plays

A start screen of cards, one per sheet (`sheets.ts`, `SHEETS`), grouped by sort (`KINDS`: words, feelings, together):

| Sheet (`id`)      | Idea | Pages printed                                                                                          |
| ----------------- | ---- | ------------------------------------------------------------------------------------------------------ |
| `mutmach-karten`  | P-02 | 36 cards, eight to a page, coloured by theme, each with its „when it fits“ line; the jar's label       |
| `ich-saetze`      | P-04 | 8 concrete I-sentences for children from about four, as cards                                          |
| `warum`           | P-05 | one page for parents: why these sentences, what we read                                                |
| `gefuehle-poster` | P-11 | the eight feelings with how one notices them; the feelings wheel with its pointer                      |
| `ausmalen`        | P-17 | five faces to colour (fox and bear child, `MascotHead`), the bear child whole: „Where do you feel it?“ |
| `ruhe-karten`     | P-12 | 10 ways to calm down as cards (P-20: counting, the glitter jar); the cosy corner's sign                |
| `troesten`        | P-14 | 6 ways to comfort a friend as cards                                                                    |
| `wieder-gut`      | P-13 | the four steps of making up, numbered to hang up, and as cards                                         |
| `warten`          | P-15 | the „I'm next!“ card (hourglass) and „first you, then me“ in three steps                               |
| `kita-tag`        | P-16 | the Kita day as a numbered strip, ending with pick-up; our goodbye ritual and two hearts for the bag   |

A card opens its sheet as tiles, each a picture with its words (the story-sentence style: serif, first letter big and
red). A tap turns the page to it big, with its line for grown-ups under it as a caption; a tap on the big picture turns
on to the next, the corner back to all (`useInnerBack`); keys: ← ↑ back, any other key on. The item stands in the
address (`?seite=<id>`). Behind ⚙️ (held, `PlayOptions intro`): „On the screen: Pictures | Pages“ (`settings.view`,
the pages as printed, to scroll through) and Print. The parents' page has no tiles and always shows as its page.

## Pictures

Nothing is painted twice (area P): the poster's ten from `src/games/encourage/bilder/`, Gefühle's faces, needs and
comfort (`gefuehl-*`, `brauche-*`, `trost-*`), Kita-Start's day (`kita-*`); only what no game paints yet is new
(`OWN_PICTURES`, prompts in `pictures.ts`: a grown-up with one child, or the fox child with the little bear for
making up, comforting and taking turns). The faces to colour, the bear child, the hourglass, the heart and the wheel's
pointer are SVG (`art.tsx`); colouring pages turn every colour of the shared head white by CSS (`.prn-colour`), so
only its lines print.

## Files

- `words.ts`: every text in English (`EN`) and `useWords()`; the six other languages in `printables.<lang>.ts`, loaded
  with the page as the part „printables“ (`texts-<lang>-printables.ts`, `withTexts` in App.tsx) – never import them
  from game code.
- `sheets.ts`: the sheets and their items (`Pic` says where each picture comes from). `pictures.ts`: the queue.
- `pages.tsx`: the A4 pages (`SheetPages`), sized in `cqw` of the page so they look alike printed and small on the
  screen. `art.tsx`: the drawings. `PrintablesGame.tsx` (cards), `PrintablesPlay.tsx` (tiles, big, ⚙️, `PrintRoot`),
  `printables.css` (prefix `prn-`), `names.ts`, `settings.ts` (`tinytaps.printables.v1`).

## Rules

- Every sentence follows the study: said by the grown-up, short and plain, never praise of a fixed trait, never a
  comparison, never love on a condition, and nothing that changes for boy or girl – nor for the one who says it (the
  header of `words.ts` says how in each language). „Mein Körper gehört mir“ and „Du bist gut, so wie du bist“ stand
  only as sentences, never as a title.
- A new text gets its six translations in the same commit (`printables.test.ts` checks every key in every language and
  no Latin letters in Russian, Chinese, Hindi and Arabic).
- Printing goes through the shared `PrintRoot`, never a rule of the game's own hiding `body > …`.
- A new sheet gets its level id in `LEVEL_IDS` (`src/content/levelPages.ts`) and, once its pictures are made, its
  preview (`bun run previews /zum-ausdrucken/`).
