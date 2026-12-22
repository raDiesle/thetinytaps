# Good-night flap stories: how they are built

How a good-night flap story of Little Steps to Grow is made, so that every one is interesting, loving and right for
small children, and so that many can be made without each starting from nothing (user request, 22 December 2026:
„überlege Grundsätzliches, wie solche Geschichten aufgebaut sein sollten … damit sie jedes Mal interessant und liebevoll
für Kinder geeignet sind“). Read it, and the rules of every flap story in `src/games/lastlight/CLAUDE.md`, before
writing one. The first story, „The Last Light in the Forest“ (`src/games/lastlight`), is the worked example.

They stand in the book „Sleep Tight“ under the sort „Good-night stories“ (`GOOD_NIGHT_SORT`, `BedStoryGame.tsx`), apart
from the two stories that prepare a child for a bed of its own. Parents search for „Gute-Nacht-Geschichte“, hardly ever
for „Klappbuch“ (study „klappbuch-schlafgeschichten“): name them so in titles and search texts.

## What every good-night story has

1. **A beginning that lets the child in (2–3 pages, no flaps).** Before anything is tapped, the child knows *who* (the
   figures by name, each with one thing that makes them them – Tapsi's lantern, Oma's warm scarf), *where and when*
   (one place the child can picture, and that it is evening: the light, a yawn, pyjamas), and *what we are doing
   tonight* – the little goal the whole story follows, said plainly in one sentence („Tapsi and Mama bring the whole
   house to bed“). The goal is what the flaps do, so every tap moves the story on.
2. **A round of stations (the middle, 10–18 pages).** The same shape again and again with something new in it: we come
   somewhere – a flap – somebody or something quietens – the refrain. Sameness calms and lets the child say it along;
   what is new (who, how they sleep, a true little fact) keeps it interesting. Between stations a page without a flap,
   to breathe and walk on.
3. **The way home (2–3 pages).** The round ends where the child is: Tapsi's own room, own bed, the grown-up beside it.
   The last flap is the child's own (its window, its blanket, its door).
4. **The quiet end (the last 2–3 pages, nothing to tap).** Dark, warm, safe; the grown-up stays a little longer. The last
   sentence ends in love and safety, „Good night …“ – never „go to sleep“.

## Winding down, page by page

- Everything gets quieter as the story goes: sentences shorter, the paper darker (`dusk`), the pictures calmer and
  emptier, the flaps' movements slower and fewer, the last stations the sleepiest. Nothing gets more exciting towards
  the end.
- No danger, no villain, no chase, no getting lost, no fright, no loud surprise. A problem, if there is one, is tiny and
  soft (the house creaks, the moon is cold) and is solved by caring for someone, never by being brave.
- Nobody is told to sleep, scolded or hurried; no clock, no „must“. Somebody friendly is always awake or close.

## The refrain and the language

- One short refrain per story, the same words on every station's page in every language (a test checks it), so a
  two-year-old can say it along: „Good night. See you tomorrow.“ Each story has its own refrain.
- English first, present tense, lines of at most 110 characters, every page understood without tapping: **the sentence
  comes first, the flap shows it**. Then every app language at once (root CLAUDE.md; `src/content/texts/TRANSLATION-RULES.md`).
- Tapsi has no gender; the fox and bear families are as in the other books (Tapsi, Mama, Papa, Oma and Opa Fuchs;
  Bruno and his parents). The child does the thing, a grown-up is beside it.

## True where it can be

What the story tells about the world – how an animal sleeps, what a night worker does, what lies under snow – is looked
up before it is written, and the source goes into the story's `CLAUDE.md` and its parents' page. What is not found
confirmed is not told. Fantasy is welcome where it is plainly fantasy (a house that can't sleep).

## Making many that stay fresh

Each new story differs from the ones before in at least four of these, written down before the first page:

| | Last Light | … |
| --- | --- | --- |
| Cast | Tapsi and Papa | Mama, Oma, Bruno and Mama Bear … |
| Place | the forest | the house, the town, the snow, the sea, the farm … |
| Season and light | June evening | winter, autumn rain, a full moon … |
| What the flaps do | lights go out behind doors | things go quiet, gates open on people awake, snow covers and uncovers … |
| The movement | hinge, light | slide, hinge, light; new ones only with Q-32 |
| Refrain | „Good night. See you tomorrow.“ | its own |
| Gift to the child | animals sleep in their own way | night noises are friendly, someone keeps watch … |

**The story sheet.** Every story starts as a short sheet at the top of its data file: the one-sentence idea, cast,
place, season and time, the goal said on its first pages, the refrain, the list of stations (who or what is behind each
flap, the true fact, the movement), the darkening by page and the ending. Only then the pages, then the pictures'
prompts, then the translations.

**Length.** 16–25 pages, about 4–6 minutes read aloud; a story for the youngest may be shorter.

## How a story is put together in code

One folder per story in `src/games/<name>/`, made like `src/games/lastlight/`:

- `<name>.ts` – the story sheet as a comment, then the pages (`StoryChapter`s whose pages are `FlapPage`s with `id`,
  `text`, `picture` prompt, `cast`, `dusk`, `things`). Use the shared shapes of `src/lib/flaps.ts`: `bedtime()` for
  somebody going to bed behind a flap (shut – open and yawning – shut with the light out – open and asleep),
  `square()` for a square cut-out's box, and plain `FlapThing`s for anything else (a slide, a light).
- `<name>Pictures.ts` – every page's and part's prompt for the picture queue, as `lastLightPictures.ts`, with `MADE`.
- `story.ts` – voice, pictures, translations and parents' page for the book, as `lastlight/story.ts`.
- `names.ts` (title in all seven languages), `parents.ts` (words for parents and sources, as `lastlight/parents.ts`:
  before teeth, never a screen in bed, no promise of sleep), `<lang>.ts` for de, zh, hi, es, ar, ru, a `CLAUDE.md` and
  a test that runs the shared checks of `src/components/flapStoryChecks.ts` plus the story's own.
- Then it is registered like „The Last Light in the Forest“ (`git grep -n letztes-licht`): a line in `BedStoryGame.tsx`
  under `GOOD_NIGHT_SORT` and in `BED_STORIES`, its `cover` a page's id, never a chapter's (a chapter's broke the built book
  once its pictures were made, `bedStoryGame.test.ts`), its address in `App.tsx`, `Game.also` in `games.ts`, `SEO_PATHS` and every `seo.<lang>.ts`,
  `languageStatus.ts`, `recordedLines.ts`, `voiceLines.ts`, the language chunks `texts-<lang>-chapters.ts` with its key
  in `src/content/texts/index.ts`, `trophyNames.ts`, `pictureGallery.ts`, `pictureQueue.ts`, `shareSources.ts` and
  `share/<lang>.ts`, and the tests that list the read-aloud books (`VoiceSwitch.test.ts`, `inlineTexts.test.ts`,
  `recordedLines.test.ts`). Its pictures wait in the queue until a cloud session makes them (`/paid-queue`); until then
  players don't see it, while the dev server shows it with stand-ins.

## The switch for the flaps

Every flap book has two notes in the top right corner: the voice's, and left of it the flaps' (`FlapSwitch`, user
request, 22 December 2026). On, the default, the child moves each flap by tapping. Off, each page's flaps move by
themselves, one step after the other, once the page's sentence has been read (`useAutoFlaps`): so every thing must
also make sense played through once from its first step to its last, and its last step should be the restful one
(asleep, covered, quiet). A tap still moves a flap, and from then on that page waits for the child.
