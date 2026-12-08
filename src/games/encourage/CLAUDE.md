# Mutmach-Sätze („Encouraging Words“)

Route `/mutmach-saetze/:level?` (`lied`, `poster`), idea P-01 (area P, `src/content/ideas/p-encouraging-words.ts`),
built 7 December 2026 from the study `mutmach-saetze` (`src/content/research/mutmach-saetze.ts`): its ten ⭐ sentences.
Written English first, in all seven app languages. The user chose an own page over a new kind of print in the
Belohnungstafel's wizard. **It has no line of its own in the book „Gefühle“ since 8 December 2026** (user request: „wenn
wir Mutmach-Sätze zu Sprüche & Karten verschieben und integrieren, brauchen wir den separaten Menüpunkt nicht mehr“):
it is reached from the top of „Sprüche & Karten“ (`/zum-ausdrucken/`), where a section „Mutmach-Sätze“ shows its two
cards (`EncourageChoices` in `modeCards.tsx`), and its entry in `games.ts` is marked `under: "/zum-ausdrucken/"`, so ✕
leads back there.

**`unfinished: "labelled"`** in `games.ts` (user request, 7 December 2026: seen already, opening only where `canTestUnfinished` holds): its ten
pictures wait in the picture queue (`mutmach-<id>`, ten small ones, four to a Lite sheet) and the title must be checked
in the trade mark registers first (P-06, by the user, from another computer). Take the mark off only when both are
done, then `bun run previews /gefuehle/`. Its pictures and sentences are reused by „Zum Ausdrucken“
(`src/games/printables/`, the cards P-02) and by the Tagesplan's good-night ritual (P-03, `GoodNightSentence`): a
changed sentence changes there too.

## How it plays

**No start screen of its own**: the two cards stand at the top of „Sprüche & Karten“, „Als Lied“
(`/mutmach-saetze/lied/`) and „Als Poster“ (`/mutmach-saetze/poster/`; the bare address shows the poster too). They are
a menu's choice, small and side by side (user feedback, 8 December 2026: „die Menüpunkte sind viel zu groß und
überlappen sich. es sieht nicht aus wie eine Menüauswahl“): each a 4 : 3 picture with its name on a paper band at its
foot and a short line for grown-ups under it, at most `min(21rem, 60vh)` wide, never the menu's whole room. The
poster's card shows the real poster small – its real title and beside each picture a word or two of its sentence
(`Sentence.gist`, in every language) – never greyed bars in place of words, and no printer drawn on either card (same
feedback). One tap opens it (`useTurnTo`, forward), never a radio and „Weiter“. Never back to a game that plays at
once with printing behind ⚙️ (`encourage.test.ts`).

**„Lied“ starts at once**: the song begins on the big picture of „I love you“ without another tap (`EncouragePlay`, its
first effect calls `song.start()`, which waits for the page to lie still). When it ends, ♪ stops it or the corner goes
back, it is the poster on the screen – its title `POSTER_TITLE` on top and ten tiles, 5 × 2 sideways and 2 × 5 upright, each a picture in its sentence's soft wash with the
sentence under it, set as every story's sentence (the book's serif, first letter big and red). A tap on a tile turns
the page to it shown big (`turnPageWith`), and Tapsi's voice reads it once recorded; a tap on the big picture turns on
to the next (wrapping round), the corner (`useInnerBack`) goes back to all ten, ✕ to „Sprüche & Karten“. Keys: 1–9 and 0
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
paper (A4 or A3, slips, kept in localStorage, `tinytaps.encourage.v1`) and the
drawn printer as the print button, the printing hint beside it (on a phone only its tooltip); under it the sheet exactly
as printed, kept in mm and scaled whole into the room left. What is printed is the same `PosterSheet` (`poster.tsx`):
one sheet upright, its title on top, the ten sentences in two columns with the picture beside each,
`littlestepstogrow.com` at the foot, sized in container units of the sheet so A3 is A4 made bigger. The `@page` size
comes from a `<style>` the view mounts, since only a stylesheet can set it.

## Files

- `content.ts`: `SENTENCES` (id, text and its `gist` in seven languages, the tile's wash), `POSTER_TITLE`, the cards' names, `ENCOURAGE_LEVELS`.
- `names.ts`: the title and blurb. `settings.ts`: the paper.
- `pictures.ts`: the picture queue's entries (prompts per sentence, refs to the bear and fox families), `MADE`.
- `song.ts`: the song's files by language, loudness, part starts and `useEncourageSong`.
- `SongButton.tsx` (+ `songButton.css`): ♪, shared by the Mutmach-Lied and the lullaby; its CSS travels with it, so the
  Tagesplan's good-night card can show it without loading this game's stylesheet.
- `lullaby.ts`: the encouraging lullaby „Wiegen, wiegen, sacht“ (P-09, `musik/musik-schlaflied-<lang>.mp3`, words and
  takes in `src/content/feelingSongs/lullaby.ts`), its loudness per file and `useLullaby`, used by the Tagesplan's
  good-night card (`src/games/rewards/GoodNightSentence.tsx`): ♪ under tonight's sentence sings it once, from start to
  end, in the app language else English, only once that file is there, and never by itself.
- `voice.ts`: `encourageVoice`, the recordings in `stimme/` by language (`bun run voice make --only mutmach`, only when
  the user asks; listed in `recordedLines.ts` and `voiceLines.ts`).
- `EncourageGame.tsx` (the level: song or poster), `modeCards.tsx` (`EncourageChoices`, the two cards shown in „Sprüche & Karten“), `EncouragePlay.tsx` (the song,
  tiles, big view), `PosterView.tsx` (options row, print view, `PrintRoot`), `poster.tsx` (`PosterSheet`, `Picture`,
  `Words`, the printer drawing), `encourage.css` (prefix `mut-`).

## Rules

- The sentences say nothing about whether the child is a boy or a girl, and nothing about who says them (Hindi
  „मुझे तुमसे प्यार है“, not „मैं … करता/करती हूँ“; Russian without past-tense forms). Keep it so when one changes, and
  translate a changed sentence again in every language and in the search texts, which quote five of them.
- **No child's name on the poster** (user feedback, 8 December 2026: „Name des Kindes oben funktioniert nicht … ich
  schlage vor das rauszunehmen“): no name field, no „For Mila“ line; the poster's title stands on top. Never bring the
  field back (`encourage.test.ts`).
- Never a sentence praising a trait („You're clever“, „I am strong“) nor a title like „You are enough“ / „Du bist gut,
  so wie du bist“ (a book's or a registered mark's name; study `mutmach-saetze`).
- Printing goes through the shared `PrintRoot` (`src/components/PrintRoot.tsx`), never a rule of the game's own that
  hides `body > …` while printing: such a rule in one game's CSS (loaded with the shelf's preloads) blanked another
  game's print. `printRoot.test.ts` checks it.
- A new take of the song in a language gets its part starts measured again (`audio-lyrics-alignment`, the first word
  of each chorus, verse and the outro) – never guessed from the tempo; `encourage.test.ts` checks every file has them.
- Search texts in Russian, Chinese, Hindi and Arabic write the paper sizes in their own script (А4, Ａ４, ए4, أ4): the
  test allows no Latin letters there.
