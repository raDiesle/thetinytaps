# Mutmach-Sätze („Encouraging Words“)

Route `/mutmach-saetze/:level?` (`lied`, `poster`), a line in the book „Gefühle“ (after „Was ist passiert?“), idea P-01 (area P,
`src/content/ideas/p-encouraging-words.ts`), built 7 December 2026 from the study `mutmach-saetze`
(`src/content/research/mutmach-saetze.ts`): its ten ⭐ sentences. Written English first, in all seven app languages.
The user chose an own page in the book over a new kind of print in the Belohnungstafel's wizard.

**`unfinished: "labelled"`** in `games.ts` (user request, 7 December 2026: in the book with „in Bearbeitung“): its ten
pictures wait in the picture queue (`mutmach-<id>`, ten small ones, four to a Lite sheet) and the title must be checked
in the trade mark registers first (P-06, by the user, from another computer). Take the mark off only when both are
done, then `bun run previews /gefuehle/`. Its pictures and sentences are reused by „Zum Ausdrucken“
(`src/games/printables/`, the cards P-02) and by the Tagesplan's good-night ritual (P-03, `GoodNightSentence`): a
changed sentence changes there too.

## How it plays

**A start screen of two cards** (user request, 8 December 2026: „wenn man das Spiel aufmacht, soll es zwei Optionen
geben: Lied-Modus oder Poster“), each a level with its own address: „Lied“ (`/mutmach-saetze/lied/`) and „Poster“
(`/mutmach-saetze/poster/`). The cards are made like the Belohnungstafel wizard's (`OptionCard`, same request: „ähnliche
Visualisierung wie beim Wizard für Tagesplaner“) – name on top, a drawing of what it opens, a short line for grown-ups
under it (`modeCards.tsx`, laid into `GameMode.art`) – but one tap opens the mode, with no radio and no „Weiter“, since
nothing is asked after it. Never back to a game that plays at once with printing behind ⚙️ (`encourage.test.ts`).
The two cards fill the menu's whole room side by side (`GameShell fill`, `FILL_CARDS` in `src/lib/fitGrid.ts`), never in
a card format of their own (user feedback, 8 December 2026: „die Menüs sollen nicht im Druckformat sein“ – at 1.6 : 1
and at most 220 px high they stood small in the middle of the page).

**„Lied“ starts at once**: the song begins on the big picture of „I love you“ without another tap (`EncouragePlay`, its
first effect calls `song.start()`, which waits for the page to lie still). When it ends, ♪ stops it or the corner goes
back, it is the poster on the screen – a line on top („For Mila“ with a name set, else the poster's title
`POSTER_TITLE`) and ten tiles, 5 × 2 sideways and 2 × 5 upright, each a picture in its sentence's soft wash with the
sentence under it, set as every story's sentence (the book's serif, first letter big and red). A tap on a tile turns
the page to it shown big (`turnPageWith`), and Tapsi's voice reads it once recorded; a tap on the big picture turns on
to the next (wrapping round), the corner (`useInnerBack`) goes back to all ten, ✕ to the two cards. Keys: 1–9 and 0
pick a sentence, ← and ↑ go back, every other key on. The sentence shown stands in the address (`?seite=cry`), and a
link with it opens that sentence big, silent until a tap.

♪ beside the poster's line and under the big picture sings the Mutmach-Lied „Komm in den Arm“ (P-07, `song.ts`,
`musik/musik-mutmach-<lang>.mp3`, words and Suno takes in `src/content/feelingSongDrafts.ts`): the page turns to
„I love you“ at once, the song starts once it lies still (loading behind the paw track), and the page turns on with
each part a second before its first word – chorus `love`, verse 1 `mistakes`, verse 2 `courage`, verse 3 `cry`,
outro `team` (`PART_SENTENCES`; the part starts per language in `SONG_PARTS`, from Suno's word alignment). It plays
in the app language, else English, never German; Musik off or not, it is the page's own song (the background song is
off while it loads and plays). While it sings, taps on the picture only ripple and keys do nothing, Tapsi's voice
stays quiet, ♪ (yellow while on) stops it, and the corner back to all ten or ✕ ends it.

**„Poster“ is the print view at once** (`PosterView`; user request, 8 December 2026: „sieht man die Druckansicht direkt
mit den Optionen oben drüber wie Format und direkt das Drucksymbol – kein Einstellungen-Popup“): one row on top with the
child's name (kept only in localStorage, `tinytaps.encourage.v1`, never sent), the paper (A4 or A3, slips) and the
drawn printer as the print button, the printing hint beside it (on a phone only its tooltip); under it the sheet exactly
as printed, kept in mm and scaled whole into the room left. What is printed is the same `PosterSheet` (`poster.tsx`):
one sheet upright, title or name on top, the ten sentences in two columns with the picture beside each,
`littlestepstogrow.com` at the foot, sized in container units of the sheet so A3 is A4 made bigger. The `@page` size
comes from a `<style>` the view mounts, since only a stylesheet can set it.

## Files

- `content.ts`: `SENTENCES` (id, text in seven languages, the tile's wash), `FOR_NAME` (with `{name}`), `POSTER_TITLE`.
- `names.ts`: the book's title and blurb. `settings.ts`: name and paper.
- `pictures.ts`: the picture queue's entries (prompts per sentence, refs to the bear and fox families), `MADE`.
- `song.ts`: the song's files by language, loudness, part starts and `useEncourageSong`.
- `voice.ts`: `encourageVoice`, the recordings in `stimme/` by language (`bun run voice make --only mutmach`, only when
  the user asks; listed in `recordedLines.ts` and `voiceLines.ts`).
- `EncourageGame.tsx` (the two cards), `modeCards.tsx` (their faces), `EncouragePlay.tsx` (the song,
  tiles, big view), `PosterView.tsx` (options row, print view, `PrintRoot`), `poster.tsx` (`PosterSheet`, `Picture`,
  `Words`, `useHeading`, the printer drawing), `encourage.css` (prefix `mut-`).

## Rules

- The sentences say nothing about whether the child is a boy or a girl, and nothing about who says them (Hindi
  „मुझे तुमसे प्यार है“, not „मैं … करता/करती हूँ“; Russian without past-tense forms). Keep it so when one changes, and
  translate a changed sentence again in every language and in the search texts, which quote five of them.
- Never a sentence praising a trait („You're clever“, „I am strong“) nor a title like „You are enough“ / „Du bist gut,
  so wie du bist“ (a book's or a registered mark's name; study `mutmach-saetze`).
- Printing goes through the shared `PrintRoot` (`src/components/PrintRoot.tsx`), never a rule of the game's own that
  hides `body > …` while printing: such a rule in one game's CSS (loaded with the shelf's preloads) blanked another
  game's print. `printRoot.test.ts` checks it.
- A new take of the song in a language gets its part starts measured again (`audio-lyrics-alignment`, the first word
  of each chorus, verse and the outro) – never guessed from the tempo; `encourage.test.ts` checks every file has them.
- Search texts in Russian, Chinese, Hindi and Arabic write the paper sizes in their own script (А4, Ａ４, ए4, أ4): the
  test allows no Latin letters there.
