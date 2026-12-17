# Sprüche & Karten („Sayings & Cards“, first „Zum Ausdrucken“)

Route `/zum-ausdrucken/` (the address kept its first name), a line in the book „Gefühle“,
ideas P-02, P-04, P-05, P-11 to P-17 and P-20 (area P, `src/content/ideas/p-encouraging-words.ts`), built 7 December
2026 from the study `mutmach-saetze` and the area's ideas, made one long page on 8 December 2026 (user request). The
songs (P-07 to P-10, P-18, P-19) stay open; songs only when the user orders them from Suno.

Published for everyone since 8 December 2026 (user decision: no „in Bearbeitung“ in a menu). Its last pictures
(`turn-mine`, `calm-count`, `calm-jar`) were made on 17 December 2026, so every sheet shows in the built site and the
search texts (`seo.<lang>.ts`, `/zum-ausdrucken/`) name the calming, comfort and making-up sheets again. A new picture
waits in the picture queue (`ausdrucken-<id>`, `pictures.ts`) until made; meanwhile a sheet whose pictures are not all
made is left out of the built site (`sheetComplete`), and the dev server shows it with placeholders naming the file.

## How it plays

It plays at once (`startMode="play"`, no start screen, ✕ back to the book): one page to scroll down, every sheet one
under the other with its name, a „Drucken“ button and how many A4 pages it prints, and on top „Alles drucken“ with a
note on the printer's settings. **First on the page stands „Mutmach-Sätze“** (user request, 8 December 2026): the three
cards „Als Lied“, „Zum Vorlesen“ and „Als Poster“ (`EncourageChoices` from `src/games/encourage/modeCards.tsx`), opening
`/mutmach-saetze/lied/`, `/mutmach-saetze/vorlesen/` and `/mutmach-saetze/poster/`, whose ✕ comes back here – the Mutmach-Sätze have no line of their
own in the book any more (`under` in `games.ts`). Its section is `?seite=mutmach-saetze`. Below each sheet's head stand its pages exactly as they print (A4, `SheetPages`), two
or more side by side where the screen is wide. A tap on a print button prints that sheet (or all) through `PrintRoot`.
The sheet seen stands in the address (`?seite=<sheet id>`), and a link with it scrolls there.

| Sheet (`id`)      | Ideas            | A4  | What it prints                                                                                                        |
| ----------------- | ---------------- | --- | --------------------------------------------------------------------------------------------------------------------- |
| `mutmach-karten`  | P-02             | 5   | 36 cards, eight to a page, coloured by theme, each with its „when it fits“ line; the jar's label shares the last page |
| `ich-saetze`      | P-04             | 1   | 8 concrete I-sentences for children from about four, as cards                                                         |
| `warum`           | P-05             | 1   | one page for parents: why these sentences, what we read                                                               |
| `gefuehle-poster` | P-11             | 2   | the eight feelings with how one notices them; the feelings wheel with its pointer                                     |
| `ausmalen`        | P-17             | 2   | six faces to colour (fox and bear child, `MascotHead`), the bear child whole: „Where do you feel it?“                 |
| `ruhe-und-trost`  | P-12, P-14, P-20 | 3   | 10 ways to calm down as cards, 6 ways to comfort a friend as cards, the cosy corner's sign                            |
| `miteinander`     | P-13, P-15       | 3   | the four steps of making up and „first you, then me“ to hang up, and all of it with „I'm next!“ as cards              |
| `kita-tag`        | P-16             | 2   | the Kita day as a numbered strip, ending with pick-up; our goodbye ritual and two hearts for the bag                  |

A sheet is a list of `parts` (`sheets.ts`: cards, poster, wheel, steps, faces, body, read, corner, kita), each printing
one or more pages (`PartPages` in `pages.tsx`).

## Pictures

Nothing is painted twice (area P): the poster's ten from `src/games/encourage/bilder/`, Gefühle's faces, needs and
comfort (`gefuehl-*`, `brauche-*`, `trost-*`), Kita-Start's day (`kita-*`); only what no game paints yet is new
(`OWN_PICTURES`, prompts in `pictures.ts`: a grown-up with one child, or the fox child with the little bear for
making up, comforting and taking turns). The faces to colour, the bear child, the hourglass, the heart and the wheel's
pointer are SVG (`art.tsx`); colouring pages turn every colour of the shared head white by CSS (`.prn-colour`), so
only its lines print. Pictures below the first screen load lazily (`LazyPictures`), and before printing every picture
of the print root is decoded.

## Files

- `words.ts`: every text in English (`EN`) and `useWords()`; the six other languages in `printables.<lang>.ts`, loaded
  with the page as the part „printables“ (`texts-<lang>-printables.ts`, `withTexts` in App.tsx) – never import them
  from game code. The page's own few texts (print buttons, the printer note) are inline `t({ en: … })`.
- `sheets.ts`: the sheets, their parts and items (`Pic` says where each picture comes from). `pictures.ts`: the queue.
- `pages.tsx`: the A4 pages, sized in `cqw` of the page so they look alike printed and on the screen. `art.tsx`: the
  drawings. `PrintablesGame.tsx` (the shell), `PrintablesPlay.tsx` (the long page, print, `PrintRoot`),
  `printables.css` (prefix `prn-`), `names.ts`.

## Rules

- **The screen shows the print** (user request, 8 December 2026): the pages on screen are the printed pages, no tiles,
  no big single pictures, no other view – and printing is a button over each sheet and over all, never behind ⚙️. No
  start screen of cards and no level per sheet: all sheets on one page to scroll through.
- **Every printed page is full** (same request): a sheet prints at least one whole A4 page, and no page of it stands
  half empty. Where a sort has too little for a page, join it with a related one into one sheet (calm and comfort,
  making up and taking turns) or give it more (a sixth face), rather than printing a half-empty page; a short last page
  of cards takes what belongs to it (the jar's label). `printables.test.ts` checks the cards (even, at least six or
  sharing with the label, at most `MAX_CARDS_PER_PAGE`) and the faces (2 × 3).
- A page's padding sits on `.prn-page-sheet` inside `.prn-page`, never on `.prn-page` itself: `cqw` on a container's
  own padding measures the next container up – the window – and the pages got huge margins and narrow cards.
- Every sentence follows the study: said by the grown-up, short and plain, never praise of a fixed trait, never a
  comparison, never love on a condition, and nothing that changes for boy or girl – nor for the one who says it (the
  header of `words.ts` says how in each language). „Mein Körper gehört mir“ and „Du bist gut, so wie du bist“ stand
  only as sentences, never as a title.
- A new text gets its six translations in the same commit (`printables.test.ts` checks every key in every language and
  no Latin letters in Russian, Chinese, Hindi and Arabic).
- Printing goes through the shared `PrintRoot`, never a rule of the game's own hiding `body > …`.
- The book's line keeps its preview of the printed cards (`src/components/vorschau/zum-ausdrucken.webp`): `bun run
  previews gefuehle` now pictures the page's top – the Mutmach-Sätze choices and a sheet's head – which looked worse
  (17 December 2026), so look at a new one against the old before keeping it.
