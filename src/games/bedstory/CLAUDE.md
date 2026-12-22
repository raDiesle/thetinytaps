# Sleep Tight („Tapsi's Big Bed“ and „Tapsi's Own Bed“)

Route `/grosses-bett/` · idea H-106 · research „grosses-bett“.

The book „Sleep Tight“ („Schlaf gut“; named „Big Bed“ until 24 November 2026, when its second story came, then „Bed“ until
26 November 2026, when it became the book of sleeping – night, nap and quiet time, never with a timer (H-138, H-153,
H-154; user request); the address stays `/grosses-bett/`)
among the Alltagshelfer, right of „Hair Washing“ (`BED_STORY_BOOK`, a spine book of its own, playing at once). Its first
story, „Tapsi's Big Bed“ (line „From the cot“, `BED_STORY_KIND`), is about moving from the cot into a bed of one's own, in chapters like „Abstillen“,
„Schnullerfee“, „Kita-Start“ and „Hair Washing“, read by a grown-up with the child in the days before the big bed comes
and in its first evenings. Its pictures were all made on 21 November 2026, and it was published on the user's word on
23 November 2026: on the shelf right of „Hair Washing“, in the sitemap and named in the home page's search text.

Tapsi the fox (the same family and home as in the other books) stretches in the cot and the feet bump the end, then
climbs the bars – Papa is there and says Tapsi is growing. Mama reads a picture book about a mouse in a big bed, says
it will stand just where the cot is now, and that Bunny, the little yellow blanket and their song come along. Tapsi
picks blue covers, says thank you and goodbye to the cot, hands Papa the boards and makes the bed with Mama. The rail is
tried by rolling against it, the moon night light glows, and the first sleep in the bed is a nap with Mama on a chair
beside it. In the evening all is as every evening – pyjamas, teeth, story, song – and Papa promises to look in and does.
When Tapsi gets up in the night, Papa brings Tapsi back, calm and with few words, as often as it takes. Mama sits on the
chair beside the bed and moves it further away evening by evening, until she sits by the door. In the morning Mama and
Papa share Tapsi's pride. Then Bruno, Tapsi's bear friend from „Kita-Start“, moves out of his parents' bed into his own
room (naps first, Mama Bear lying beside him, Papa Bear holding his paw, someone always comes when he calls), and on one
night Tapsi has a bad dream: Mama comes at once, listens, lies down beside the bed and stays – Mama and Papa are always
close and love Tapsi in the little bed and the big one.
- `bedStory.ts`: the chapters and pages (`BED_STORY`) and the steps of the move as the guides give them (`BED_STEPS`).
- `bedStoryPictures.ts`: the Gemini prompt of every page (place, light, cast and night clothes, bunny, blanket, chair,
  night light, boat pillow, a safe bed), as the picture queue takes them; a made picture goes on `MADE`.
- The choice shows its stories in two sorts (Q-31, user request, 22 December 2026), coloured areas with their name on a
  pill like the start screens' sorts (`BookSort`, `OWN_BED_SORT`, `GOOD_NIGHT_SORT` in `names.ts`): „A bed of their own“
  (the two stories that prepare a child for its own bed) and „Good-night stories“ (the flap stories for winding down,
  built as `src/components/FLAP-STORIES.md` says: „The Last Light in the Forest“, „The House That Couldn't Sleep“
  (`src/games/sleepyhouse`), „Who Is Awake at Night?“ (`src/games/nightwatch`) and „The Snow Tucks Everyone In“
  (`src/games/snowblanket`), the last three with their pictures made and published on 22 December 2026). A new
  good-night story joins the second sort, never the first, and `BED_STORIES`; each story's `cover` is one of its pages'
  ids, never a chapter's (`bedStoryGame.test.ts`).
- `BedStoryGame.tsx` opens like „Abstillen“ on the choice (`StoryChoice.tsx`, `B0`): one line per story with its picture
  and a „Lesen“ slip telling its pictures and minutes – never its chapters – and the story starts on its first page (user
  request, 23 November 2026; neither has a short version yet). **The second story, „Tapsi's Own Bed“**, out of Mama and
  Papa's bed into Tapsi's own (`src/games/ownbed`, its own `CLAUDE.md`; idea H-148, user request, 24 November 2026), has
  the line „From Mama and Papa's bed“ at `/grosses-bett/eigenes-bett/`; `titleAt` gives the tab the story's title. It is read with the shared `ChapterBook` (`first="en"`, dev tags `B0`, `B<chapter>-<page>`). A change
  to how the book reads goes there, so all chapter books get it. Tapsi's voice reads each page (`voice`, from `stimme/`,
  listed in `recordedLines.ts` as `grosses-bett`, recorded only when the user asks), and the voice's note switches it off
  (`VoiceSwitch`); a page without its recording stays silent.
  **The third story, „The Last Light in the Forest“** (`src/games/lastlight`, its own `CLAUDE.md`; idea Q-03, December 2026),
  is the first one for falling asleep rather than about sleeping, a flap story at its own address `/letztes-licht/`; its
  pictures were made on 17 December 2026 and its line stands in the choice since. The rules below are for the two stories about beds, not for it.
- `names.ts`: the book's name on the shelf, the story's title, its name in the choice and its blurb, in all seven languages.
- `de.ts`, `zh.ts`, `hi.ts`, `es.ts`, `ar.ts`, `ru.ts`: the chapters and pages in the other languages (`StoryTranslation`,
  keyed by chapter and page id), loaded only with their language's texts (`texts-<lang>-chapters.ts`, the part „chapters“ loaded with the stories' pages, `bedStory`) and read by
  `BedStoryGame.tsx` through `byLanguage`; never import them from game code (`texts.test.ts`).

## Rules

- **English first** (root CLAUDE.md, Language): pages, title, book name and blurb are written in English, and the whole
  story is translated into all seven app languages (22 November 2026); a new or changed page, chapter or name gets the
  other languages, German too, in the same commit (user decision, 22 November 2026; `bedstory.test.ts` checks every
  language has every chapter, page and name, Tapsi and Bruno in each script). Tapsi's recordings are still missing in
  every language (`languageStatus.ts` says what is missing). The search texts (`seo.ts`, `seo.<lang>.ts`) stand in all seven languages.
- **The chapters follow the guides' steps in their order** (`BED_STEPS`, checked): the signs that it is time (climbing
  out, too small), telling and reading about it beforehand, choosing and helping, the bed where the cot stood with the
  old blanket, the cuddly toy, a rail and a night light and naps first, the same evening ritual with a promise to look in
  that is kept, bringing back calmly, a grown-up close who moves away step by step, pride in the morning, and from the
  family bed (Bruno). The last chapter, the bad dream, tells no step.
- **Gentle and true** (research „grosses-bett“): nobody scolds, punishes, locks a door or lets a child cry it out; a fear
  is listened to, never „only a dream“ or „there are no monsters“; and there is no sticker chart or reward – the guides
  disagree on rewards for sleep, and Graf & Seide advise against them where fear or the wish for closeness is behind it,
  so the morning has praise and pride, nothing to earn (`bedstory.test.ts` checks the words). No rule about the
  parents' bed in this story: the sources disagree, so it shows parents who stay near and come; the second story is for
  the families who have decided on the own bed, and stays as gentle (`src/games/ownbed/CLAUDE.md`). A grown-up is in every
  picture of the night but the two where Tapsi gets up or calls (checked). No clock, age or weekday; lines ≤ 110
  characters, in the present tense, ending in love.
- The move is never tied to something else that changes (a sibling, Kita-Start, the potty): the guides advise against
  it, so no page of this book mentions them.
- Tapsi is an animal, not the child's figure, so it does not follow „Junge / Mädchen“.
- Pictures (`/bild-erzeugen`, read Kita-Start's lessons in `src/games/kitastory/CLAUDE.md` and the hair book's in
  `src/games/hairstory/CLAUDE.md` first – they all hold here): the living room comes from Abstillen's
  (`kette-fragen-nicht`), Tapsi's room from the Schnullerfee's (`fee-drei`) – the big bed is the very bed Tapsi has in
  the other books. The room with the cot is drawn once from it („eng“, the bed swapped for a white cot), and the made bed
  with its rail and moon night light once („machen“); every later page of a room is drawn from that first picture, so a
  thing wrongly in „eng“ or „machen“ comes back on up to 20 pages: look at those two hardest before the rest are made –
  the cot must stand where the bed stands, the rail and the moon must be there and the room otherwise unchanged. Bruno's
  two rooms are drawn once from the bear family and Kita-Start's Bruno (`kita-stuhl`, only Bruno of it). Every bear
  keeps a tiny round bear tail (checked; Mia came with a fox's tail), the night's clothes follow the page's words
  („Tapsi in pyjamas“, „Mama in her nightgown“, checked), and whoever lies in bed lies safely inside it (`SAFE_BED`,
  checked). Count the characters, each once, look for stray tails, and name faces, never „seriously“.
- Every picture was made on 21 November 2026 (`/paid-queue`), with the spine picture
  (`src/components/bilder/spine-grosses-bett.webp`, Tapsi with the bunny on the bed, cut from „machen“) and the perf
  scenario „grosses-bett“. Published on the user's word on 23 November 2026 (`unfinished` taken out of `games.ts`, the
  home page's search text naming the book in all seven languages).
