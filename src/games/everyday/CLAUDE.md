# Geschichten aus dem Alltag (Everyday Stories)

`/alltagsgeschichten/`, a book of its own spine out on the shelf's top board among the everyday helpers, beside
„Sleep Tight“ (idea U-01, built 7 December 2026 in the book „Gefühle“; moved up and published on 8 December 2026, user
request – its spine picture `src/components/bilder/spine-alltagsgeschichten.webp` is cut from „Tapsi Feels Ill“'s
`krank-heiss`, Tapsi ill on the sofa: a bear hugging its cub looked like the cover of „Gefühle“ beside it). Short read-aloud picture stories about everyday troubles, one card per story, the cards
grouped by sort (`SORTS` in `names.ts`, `GameMode.kind`). A card opens its story as a book with the shared `ChapterBook`
(`sections`: a section's title stands without „Kapitel n“), its address `/alltagsgeschichten/<story id>/` with
`?seite=`, and its end is `GameEnd` with the story's trophy; ✕ goes back to the cards. The user decided (7 December
2026) that the bigger transitions planned before – a new sibling (H-12), the doctor (H-13), the dentist (H-107) – become
stories here too, never books of their own on the shelf.

## Files

- `stories.ts` – the types (`EverydayStory` → sections → pages), `EVERYDAY_STORIES` in the cards' order, `MAX_LINE`.
- `<story>.ts` – one story each, written English first (`feelingIll.ts`: „Tapsi Feels Ill“, U-03; `littlePrick.ts`: „The
  Little Prick“, U-04; `mamaComesBack.ts`: „Mama Comes Back“, U-05; `shadow.ts`: „Who Lives in the Shadow?“, U-06;
  `anger.ts`: „When Anger Comes“, U-07; `buckleUp.ts`: „Click! Buckle Up“, U-02).
- `names.ts` – the game's name and blurb, the sorts and each story's title, in all seven app languages.
- `de.ts`, `zh.ts`, `hi.ts`, `es.ts`, `ar.ts`, `ru.ts` – each story's sections and pages by id, loaded only through
  `src/content/texts/texts-<lang>.ts` (`everydayStories`), never imported by game code.
- `story.ts` – pictures (`bilder/<story>-<page>.webp`), the voice (`stimme/<lang>/`) and the translations by language.
- `pictures.ts` – the Gemini prompts, queued in `src/content/pictureQueue.ts` until a Claude cloud session makes them.
- `EverydayGame.tsx` – the cards and the story's book; `everyday.test.ts` – the checks below.

## Rules

- Follow the U ideas' rules (`src/content/ideas/u-everyday-stories.ts`, its intro): a fox or bear child acts itself and
  learns a step of its own, the grown-up helps beside it; feelings may be, nobody is „good“ or „naughty“, nothing shames
  or threatens, nothing differs for boy or girl; honest („it pricks for a moment“, never „it won't hurt“). Never the
  words „Social Story“, also not in search texts.
- Each story is made to become a YouTube video without rework: 8 to 12 pages in 3 to 5 sections parents would search
  for, one sentence a page (at most `MAX_LINE` letters in English), understood from picture and voice alone.
- English first, translated into all seven app languages in the same commit (`everyday.test.ts` fails on a missing
  section or page, and on Latin letters in Russian, Chinese, Hindi and Arabic: names in the language's script, „Бруно“,
  „布鲁诺“, „ब्रूनो“, „برونو“). Mark the story in `languageStatus.ts` (`"text"` until recorded) and list nothing new in
  the voice lists: `voiceLines.ts` and `recordedLines.ts` read the stories themselves.
- Bruno is Tapsi's bear friend from Kita-Start and „Sleep Tight“, in the same clothes (red T-shirt, blue dungarees);
  Papa Bear in a mustard-yellow sweater, Mama Bear in the pink cardigan of „Sleep Tight“, Grandma Bear as in
  `src/components/bilder/buch-oma-baer.webp` (`pictures.ts`). Lena the babysitter is a young bear woman in a turquoise
  hoodie, the doctor a bear woman in a white coat; no needle is ever seen in a picture, only the cotton pad.
  A new person or place gets its description in `WHO` / `PLACES` there, said on every page it is in.
- Tapsi and the fox family (Mama with a flower in yellow, Papa with glasses in green) are the ones of the chapter books;
  their home is drawn from those books' pictures – the living room from „Abstillen“'s, Tapsi's room from the
  Schnullerfee's (`PLACES.was` says where the foxes stood there, so Gemini leaves those places empty) – never a new home.
  A page drawn from an earlier page names who of that page is gone (`NAMED`). Tapsi's plush toy is the light-grey bunny
  of Kita-Start, Tapsi wears pyjamas where the picture text says so. Tapsi follows the chapter books' grammar: named in
  German instead of „er“ or „sie“, masculine in Russian, Hindi and Arabic, no gendered adjective in Spanish.
- A story still being written is `unfinished: true` (`EverydayStory`): its card says „in Bearbeitung“ (`GameMode.unfinished`)
  and opens only where it may be tested (user request, 7 December 2026, for „Tapsi Feels Ill“). Take the mark off once
  the user has seen it with its pictures. The first six stories were published together with the book (8 December 2026).
- Pictures are landscape, what matters in the middle, no words in them; every page's picture goes into the queue with
  the story (`pictures.ts`), a made one onto `MADE`. A story whose pictures are missing stays out of the built game
  (`withPictures`); the dev server shows it with placeholders. Once a story's pictures are there, `bun run previews
  alltagsgeschichten --url <dev server>` cuts its card's picture (from its `cover` page; the built site shows no story
  without pictures). The
  tool opens the cover page by its `?seite=` and hides the book's words and buttons (`PLAYS` and `HIDE_ALSO` under
  `everyday` in `tools/previews.ts`), so a new story needs nothing there. All six stories' pictures were made on 7
  December 2026 and their cards cut.
- Every story's card shows how many pages it has („10 Seiten“, `GameMode.tag` from `pagesLabel` in `names.ts`, by the
  language's plural forms), lying on the picture just above the name's band, and the story shows under its words which
  page this is of how many („Seite 3 von 10“, `ChapterBook pageCount`; user request, 8 December 2026). Both count the
  pages as the book reads them (`withPictures`), so they always agree.
- A thing that comes back in a picture is described once in `thingsOf` (`pictures.ts`), matched by its word in the
  page's picture text – keep that word unique to it: „cup“ once matched Lena's cup of tea and „blocks“ the words „no
  blocks“, which would have told Gemini about two coloured cups and a box of blocks that aren't there.
- A new story: its file, its line in `EVERYDAY_STORIES`, its title in `STORY_TITLES`, its id in `LEVEL_IDS`
  (`src/content/levelPages.ts`), its trophy name comes from `STORY_TITLES` (`trophyNames.ts`), its translations in every
  language file, its row part in `languageStatus.ts` and `mascotStatus.ts`, and the game's search texts in `seo*.ts`
  updated where they name the stories.
- Open (ideas): the parents' page after a story (U-25), a search page per story (U-26), „Weiter“ to the next story
  (U-27: there are six now, but none has a menu picture yet for „Weiter“ to show), the little buckle-up song (U-28).
