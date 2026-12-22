# Geschichten aus dem Alltag (Everyday Stories)

`/alltagsgeschichten/`, a book of its own spine out on the shelf's top board among the everyday helpers, beside
„Sleep Tight“ (idea U-01, built 7 December 2026 in the book „Gefühle“; moved up and published on 8 December 2026, user
request – its spine picture `src/components/bilder/spine-alltagsgeschichten.webp` is cut from „Tapsi Feels Ill“'s
`krank-heiss`, Tapsi ill on the sofa: a bear hugging its cub looked like the cover of „Gefühle“ beside it). Short read-aloud picture stories about everyday troubles, one card per story, the cards
grouped by sort (`SORTS` in `names.ts`, `GameMode.kind`). A card opens its story as a book with the shared `ChapterBook`
(`sections`: a section's title stands without „Kapitel n“), its address `/alltagsgeschichten/<story id>/` with
`?seite=`, and its end is `GameEnd` with the story's trophy and „Weiter“ – the next story's card picture, in the cards'
order, after the last the first (U-27, `Stories` in `EverydayGame.tsx`: it reads the next one from its first page and
the address follows, `useLevelOnScreen`); ✕ goes back to the cards. The user decided (7 December
2026) that the bigger transitions planned before – a new sibling (H-12), the doctor (H-13), the dentist (H-107) – become
stories here too, never books of their own on the shelf.

On the shelf it is no longer a spine but „All Stories“ („More Stories“ until 21 December 2026), a pile of books lying flat, one per sort (user choice, 8
December 2026; `ShelfStack` in `Bookshelf.tsx`): each carries its sort's short name (`SORT_SPINES` in `names.ts`, one
plain word or two, in every app language – a new sort gets one, and its own cloth in `SORT_COLOURS`), and a tap on it
opens this menu with `openSort(sort)` in the router state (`openSort.ts`): once the page lies still the menu glides to
that sort's name (`useGlideToSort`), never reordering the cards. The big yellow tag „All Stories“ on top, round whose edge a soft light wanders now and then, takes the pile's top book and opens this menu
at its top, with every sort (user request, 21 December 2026: „man soll das normale Menü der Stories sehen, nicht das
Such-Menü“ – until then it opened the shelf's menu at this game). The shelf's menu shows the stories in the same sorts,
from `STORY_SORTS` in `names.ts` (the cards' order and each story's sort, checked against `EVERYDAY_STORIES`): a new story
gets its line there.

This menu holds **every read-aloud story** (user request, 21 December 2026): its first sort, „Big steps“
(`SERIES_SORT`), is a card for each other book of the shelf's series (`Game.series`, never the pile itself nor an
`unfinished` one, read from `CATEGORIES`), its book's spine picture (`spine-<id>.webp`) and title, id `book-<id>`. Such a
card carries `GameMode.href` and turns the page to its book with a `BackVisit`, so the book's ✕ comes back here; it is no
level (`playable`), no story to remember as read last, and „Weiter“ never goes to it. A new book of the series gets its
card by itself (`everyday.test.ts`).

## Files

- `stories.ts` – the types (`EverydayStory` → sections → pages), `EVERYDAY_STORIES` in the cards' order, `MAX_LINE`.
  It imports every story at once, so it is for tests, tools and the management page only: game code takes nothing but
  types from it.
- `catalog.ts` – what the menu needs before a story is loaded (code review, December 2026: the stories' bodies and the
  parents' pages were some 84 KB gzip that every visitor of the menu downloaded): each story's id, emoji, sort, whether
  it is `unlisted`, and its pages' ids as one string (so the built menu counts the pages with pictures, as the book
  shows them), and its own chunk by `import()`. `loadStory` (`lazyPart`) loads a story with the parents' pages, one
  chunk all stories share, and the translations of the app language (below); the start screen passes `GameShell prepare`, so a tapped card's story is there before the
  page turns, and a story being read fetches the next one for „Weiter“ (`prefetchStory`). A story's built page
  preloads its chunk and the parents' (`storyModulesFor` in `tools/pageStart.ts`, read from this file), and its
  language's translations with the language's texts. A new story, or
  a page added to or taken from one, gets its line here too: `catalog.test.ts` names the exact `pages` string, and fails
  on `EverydayGame.tsx`, `story.ts` or the catalog importing a story, `stories.ts`, `parents.ts` or `pictures.ts`.
- `<story>.ts` – one story each, written English first (`feelingIll.ts`: „Tapsi Feels Ill“, U-03; `littlePrick.ts`: „The
  Little Prick“, U-04; `mamaComesBack.ts`: „Mama Comes Back“, U-05; `shadow.ts`: „Who Lives in the Shadow?“, U-06;
  `anger.ts`: „When Anger Comes“, U-07; `buckleUp.ts`: „Click! Buckle Up“, U-02; and from 8 December 2026 `moving.ts`:
  „We're Moving“, U-08; `hospital.ts`: „Bruno Goes to Hospital“, U-09; `gettingDressed.ts`: „I Get Dressed!“, U-10;
  `noHitting.ts`: „Stop, Not Hit“, U-11; `takingTurns.ts`: „First You, Then Me“, U-12; `tasting.ts`: „The Tasting
  Plate“, U-13; `thunder.ts`: „Boom Goes the Sky“, U-14; `flying.ts`: „We're Flying!“, U-15; `pool.ts`: „Splash! At
  the Pool“, U-16; `claws.ts`: „Little Claws“, U-17; `sunCream.ts`: „Sunscreen Dots“, its last section until 21 December 2026; `papaAway.ts`: „Papa Goes Away“, U-18; `newYear.ts`: „Bang Goes the Sky“, U-29, the
  New Year's Eve version of the thunder story; `makingUp.ts`: „Friends Again“, U-22; `comforting.ts`: „Bruno Comforts“, U-23; `bigDog.ts`: „The Big Dog“, U-31; `visitor.ts`: „Uncle Bear Visits“,
  U-36; `allByMyself.ts`: „All By Myself – Almost!“, U-34; `homeTime.ts`: „One More Slide“, U-30; `lostBunny.ts`: „Where Is
  Bunny?“, U-40; `badDream.ts`: „A Bad Dream“, U-32; `scrapedKnee.ts`: „Ouch, My Knee!“, U-33; `wakingUp.ts`: „Waking Up
  Takes Time“, U-35; `stopMeansStop.ts`: „Stop Means Stop“, U-37; `justWatching.ts`: „Just Watching First“, U-41; `familyParty.ts`: „So Many People!“, U-38; `present.ts`: „The Present Is
  for Lina“, U-39; `different.ts`: „Everyone Is Different“, U-24; `byeLotta.ts`: „Bye-Bye, Lotta!“, U-19, the sequel of
  „Tapsi Goes to Lotta's“; from 16 December 2026 the two long ones, `newSibling.ts`: „A Baby Is Coming“, H-12, and
  `dentist.ts`: „Tapsi at the Dentist“, H-107; from 21 December 2026 two more long ones, `checkUp.ts`: „Tapsi at the
  Children's Doctor“, H-13, and `byeNappy.ts`: „Bye-Bye, Diaper!“, U-42; and without a card, `hoppel.ts`: „Goodbye, Hoppel“, U-20, and `twoHomes.ts`: „Two Homes“, U-21).
- `names.ts` – the game's name and blurb, the sorts and each story's title, in all seven app languages.
- `de.ts`, `zh.ts`, `hi.ts`, `es.ts`, `ar.ts`, `ru.ts` – each story's sections and pages by id, loaded only through
  `src/content/texts/texts-<lang>-everyday.ts` (`everydayStories`, the texts part `everyday`), never imported by game code.
- `parents.ts` – each story's parents' page (U-25) in English with its sources, `PARENTS_SOURCES` all pages read;
  `parents.<lang>.ts` the points in the other six languages, in the same part as the stories' translations.
- **How the translations load**: the part `everyday` (every story's translation and translated parents' page in one
  language, 34 KB gzip in German to 44 in Hindi) comes with the first story read, never with the menu (code review, 21
  December 2026: the menu's page fetched it in every language but English). `loadStory(entry, language)` loads the
  story's chunk, the parents' chunk and that part in the app language together (`askTextsPart` in `src/lib/language.ts`,
  which also remembers it, so a later switch of 🌐 brings the new language's part before switching), one promise per
  story and language; `LoadedPlay` passes the app language, so `GameShell prepare` and „Weiter“'s `prefetchStory` fetch
  the translation with the story and the book is drawn before the page turns. App.tsx loads `EverydayPage` without
  `withTexts`. The build knows the part from `STORY_TEXTS` and `LATER_TEXTS_PARTS` in `tools/pageStart.ts` (checked
  against `catalog.ts` in `src/pageStart.test.tsx`): a story's built page fetches it in the visitor's language with the
  language's texts (`laterTextsPartFor`), the menu's page doesn't, and the offline copy keeps it with the book in the
  chosen language. One chunk per language rather than per story: per story it would be some 250 files that every new
  story and every translation would have to be split into. Tests and tools read every language as before
  (`loadEveryText`), so the voice lists, `languageStatus` and `everyday.test.ts` see every translation.
- `story.ts` – pictures (`bilder/<story>-<page>.webp`), the voice (`stimme/<lang>/`) and the translations by language.
- `pictures.ts` – the Gemini prompts, queued in `src/content/pictureQueue.ts` until a Claude cloud session makes them.
- `EverydayGame.tsx` – the cards (from `catalog.ts`) and the story's book (`use(loadStory(…))` under `Suspense`);
  `everyday.test.ts` – the checks below.

## Rules

- Follow the U ideas' rules (`src/content/ideas/u-everyday-stories.ts`, its intro): a fox or bear child acts itself and
  learns a step of its own, the grown-up helps beside it; feelings may be, nobody is „good“ or „naughty“, nothing shames
  or threatens, nothing differs for boy or girl; honest („it pricks for a moment“, never „it won't hurt“). Never the
  words „Social Story“, also not in search texts.
- **One story tells one everyday trouble** (user feedback, 21 December 2026: „Little Claws“ ended with three pages of
  sun cream – „das sollten separate Stories sein“): every section serves the story's one topic, its title and search
  page name only that, and a second trouble, however close (cutting claws, then sunscreen), becomes a story of its own
  with its own card, parents' page and search page – never a last section tacked on to fill the pages.
- Each story is made to become a YouTube video without rework: 28 to 32 pages in 6 to 8 sections parents would search
  for (see „Long stories“ below; 8 to 12 in 3 to 5 was the short form until 21 December 2026), one sentence a page (at most `MAX_LINE` letters in English),
  understood from picture and voice alone.
- **Long stories** (`long: true`, some thirty pages in six to eight sections; user feedback, 16 December 2026: 8 to 12
  pages are „ganz schön kurz“) stand beside the short ones, with no label of their own – the card's „31 pages“ says it.
  A long one is for a big change a family lives with for days or weeks (a new sibling, the first visit to the dentist),
  where there is enough to tell. **A short story about such a change is made long too** (user request, 21 December
  2026: „wenn sinnvoll … etwa 30 Seiten“): „Tapsi Feels Ill“, „Bruno Goes to Hospital“, „We're Moving“, „We're
  Flying!“, „Papa Goes Away“, „Bye-Bye, Lotta!“ and „Two Homes“ (`LONGER_2026_12_21` in `pictures.ts`). Such a story
  keeps every page it had – its id, its sentence in every language, its picture, its recordings (named by the text's
  hash) – in the same order, and grows by whole new sections and a few pages between the old ones: the built site
  shows only the pages with pictures, so until the new ones are made it still reads as the short story, and its search
  page tells the short one until then (`afterLonger` in its queue entries). `everyday.test.ts` (`KEPT_PAGES`) checks
  it. Every page at a place is drawn from the story's first page there (`firstAt`): a new page put before the made
  ones at an old place would be drawn afresh from the family pictures, and the place's later new pages would drift from
  the made ones – so put new pages after them, or let that place's `ref` be a made picture of it (`neues_zimmer` is
  drawn from `umzug-fremd` since „We're Moving“ looks at the empty room before the move). **Every story is long** (user request, the same evening, 21 December 2026: „idealerweise für alle“ – the rule that a
  story of one moment stays short was taken out): a story of one moment (buckling up, the tasting plate, a thunderstorm,
  a scraped knee) grows across days, places and situations of that same trouble – never by putting pages in between the
  old arc, and never by a second trouble. And: each section a small story with its own turn, so it can be read one evening at a time, never the short
  arc with pages put in between, and in the middle it is really hard before it gets better. The step of the child's own
  is practised early and comes back when it counts (the paw in the air, the crocodile's mouth). A new one gets its
  picture date in `pictures.ts` (`LONG_2026_12_16`). Whom no family picture shows (the baby, the dentist) stands on
  `NEWCOMERS` there: from their second page on they are drawn from a page that shows them (checked).
- Juna, Bruno's baby sister, is a tiny dark-brown bear in a yellow romper with white clouds, never alone with Bruno in a
  picture (checked). Mama Bear is pregnant only where a page's picture text says „big round belly“. The other stories
  play without Juna: never put her into one by the way. The dentist is a bear woman with cream-coloured fur in a
  light-violet tunic, with mask and gloves only where the page says so; no drill, needle or pointed tool is ever in her
  room. Their places: the bears' bedroom (`baeren_schlafzimmer`), the maternity room (`wochenzimmer`), the dentist's
  two rooms (`zahnarzt_warten`, `zahnarzt_zimmer`) and the foxes' bathroom (`bad`), drawn from „Hair Washing“'s.
  At the check-up („Tapsi at the Children's Doctor“) the doctor is the bear woman in a white coat of the other doctor's
  stories, her waiting room the one with the fish tank (`wartezimmer`), her room for check-ups `vorsorge` (scales, the
  painted giraffe that measures, a low table with blocks, never a needle); Tapsi wears vest and pants where the page says
  „vest and pants“, and where Tapsi wears her stethoscope („wearing the doctor's stethoscope“) none hangs round her neck.
  „Bye-Bye, Diaper!“ plays at the bears' home, in their bathroom (`baerenbad`, a little step at the toilet and at the
  basin), at the playground and in Bruno's new room; at home Bruno wears his red T-shirt with the nappy or with his
  rocket underpants as the page says („Bruno in his red T-shirt and underpants“), and nothing is ever seen inside the
  potty or the toilet.
- English first, translated into all seven app languages in the same commit (`everyday.test.ts` fails on a missing
  section or page, and on Latin letters in Russian, Chinese, Hindi and Arabic: names in the language's script, „Бруно“,
  „布鲁诺“, „ब्रूनो“, „برونو“). Mark the story in `languageStatus.ts` (`"text"` until recorded) and list nothing new in
  the voice lists: `voiceLines.ts` and `recordedLines.ts` read the stories themselves.
- Bruno is Tapsi's bear friend from Kita-Start and „Sleep Tight“, in the same clothes (red T-shirt, blue dungarees);
  Papa Bear in a mustard-yellow sweater, Mama Bear in the pink cardigan of „Sleep Tight“, Grandma Bear as in
  `src/components/bilder/buch-oma-baer.webp` (`pictures.ts`). Lena the babysitter is a young bear woman in a turquoise
  hoodie, the doctor a bear woman in a white coat; no needle is ever seen in a picture, only the cotton pad.
  Uncle Bear has a bushy beard and a red-and-black checked flannel shirt; the dog owner is a bear woman in a dark-green
  rain jacket with a big shaggy dog and a little white-and-brown one (both on the cast, so the prompt counts them); the
  baker is a bear man in white; Ole and Ida, the two bigger bear children at the playground („Just Watching First“), wear
  orange and purple. At Grandma's birthday („So Many People!“) Aunt Bear wears an orange blouse with white dots and Bruno's two
  cousins yellow and turquoise – one cast member, `cousins`, counted as two (`GROUP_SIZE`); Lina, the birthday child of
  „The Present Is for Lina“, is a little bear girl in a yellow dotted party dress with a golden paper crown, her mama in
  lilac. Tapsi's Kita („Everyone Is Different“) is the Kita of „Kita-Start“: its play room and garden (`kita_raum`,
  `kita_garten`) are drawn from that book's pictures, and Mia wears her teal cardigan there too; in the group Ben is
  tall (dark red), Mo wears round red glasses, Ella rides a small wheelchair with blue wheels – all bears, since the
  prompts allow no second fox beside Tapsi. Bruno's room at night („A Bad Dream“) is his new room from „We're Moving“ (`neues_zimmer`). The park (`park`), the way home from the playground (`heimweg`) and the bakery
  (`baeckerei`) are places of their own.
  A new person or place gets its description in `WHO` / `PLACES` there, said on every page it is in.
  A new person's name stays apart from every older one in each language's own script, not only in English: Lina (the
  birthday child) and Lena (the babysitter) both came out 莉娜 in Chinese and لينا in Arabic, so Lina is 丽娜 and لينة
  there; and a name that is a word of the language is spelt so it can't be read as one (Ella is „Ela“ in Spanish,
  where „ella“ means „she“; Ben keeps its kasra, بِن, where a bare بن reads „son of“).
- Tapsi and the fox family (Mama with a flower in yellow, Papa with glasses in green) are the ones of the chapter books;
  their home is drawn from those books' pictures – the living room from „Abstillen“'s, Tapsi's room from the
  Schnullerfee's (`PLACES.was` says where the foxes stood there, so Gemini leaves those places empty) – never a new home.
  A story that needs a room the foxes' home has never shown (a kitchen) goes to the bears, whose home is drawn from
  the family picture („The Tasting Plate“, 8 December 2026); only the garden behind it (`garten`, seen through the
  living room's window) was added for the foxes.
  A page drawn from an earlier page names who of that page is gone (`NAMED`). Tapsi's plush toy is the light-grey bunny
  of Kita-Start, Tapsi wears pyjamas where the picture text says so. Tapsi follows the chapter books' grammar: named in
  German instead of „er“ or „sie“, masculine in Russian, Hindi and Arabic, no gendered adjective in Spanish.
- No story's card says „in Bearbeitung“ (user decision, 8 December 2026: what a menu shows plays for everyone): a story
  whose pictures still wait is left out of the built site (its placeholders show only in the dev server), and every
  story with its pictures plays for everyone.
- Pictures are landscape, what matters in the middle, no words in them; every page's picture goes into the queue with
  the story (`pictures.ts`), a made one onto `MADE`. A story whose pictures are missing stays out of the built game
  (`withPictures`); the dev server shows it with placeholders. Once a story's pictures are there, `bun run previews
  alltagsgeschichten --url <dev server>` cuts its card's picture (from its `cover` page; the built site shows no story
  without pictures). The
  tool opens the cover page by its `?seite=` and hides the book's words and buttons (`PLAYS` and `HIDE_ALSO` under
  `everyday` in `tools/previews.ts`), so a new story needs nothing there. All six stories' pictures were made on 7
  December 2026 and their cards cut; the stories queued on 8 December (U-08 to U-41, with „Goodbye, Hoppel“ and „Two
  Homes“) got theirs on 8 December 2026, their cards cut the same day; „Splash! At the Pool“'s ten and „First You, Then Me“'s eleven were
  queued anew on 21 December 2026 (see the water rule and the one swing below), their old pictures playing until the new ones come – „First You, Then Me“ got all eleven the same day, while the pool's page „fragen“ came out three times with the water at Papa's knees, was kept on its fourth try (see the water rule), and the six water pages drawn from it came on 22 December 2026. „Little Claws“, told anew without its sunscreen pages, has all
  eight pictures since 21 December 2026: its card („zaehlen“) was cut and its search page published that day. The two long stories' pictures were made on 16 December 2026; the two of 21 December 2026 (`LONG_2026_12_21`, the check-up and the diaper) and „Sunscreen Dots“ got all theirs the same day, their cards cut and search pages published. All seven stories made longer that day („Tapsi Feels Ill“, „Papa Goes Away“, „We're Flying!“, „Bruno Goes to Hospital“, „We're Moving“, „Bye-Bye, Lotta!“ and „Two Homes“) have all their new pictures since 21 December 2026, and their search pages retold the long story the same day. Of the thirty made long that evening, 21 have all their new pictures since 21 December 2026 (made in five rounds and each looked at); „The Little Prick“, „Splash! At the Pool“, „Uncle Bear Visits“, „So Many People!“, „When Anger Comes“, „Little Claws“, „Sunscreen Dots“, „Everyone Is Different“ and „Where Is Bunny?“ waited for 16 pictures, since Gemini's prepaid credits ran out that night, and got them on 22 December 2026 (six drawn again as close-ups after two tries, one with Mama and Papa Bear swapping seats drawn again from the page before), so every story now reads long in the built site too. A picture drawn from another page copies that
  page's mistakes (a second Tapsi in `verschieden-ball` came back in `verschieden-hoch`): when a page is redone, look
  again at the pages drawn from it.
- A reference picture with a cub in it (`buch-baeren`, `buch-oma-baer`) hands its cub on: the light-brown cub there
  made Bruno light brown on six pages of „A Baby Is Coming“ and gave him Grandma's picture book (16 December 2026). So
  such a picture is said to give only the grown-ups' look (`BEARS_ONLY_LOOK`, `GRANDMA_ONLY_LOOK`), and Bruno's fur is
  looked at on every page made – a page drawn from one with a light Bruno is light too. The family picture itself made
  Bruno, Mama and Papa Bear light brown on nine of the pages made on 21 December 2026 (the hospital, the pool, the
  playground, the potty story), and a chapter book's room or a page without Mama Bear did the same: so every page
  drawing one of the bear family that its reference page doesn't show gets the dark family (`DARK_BEARS`,
  `geschwister-neuigkeit`) as a reference too, told it gives only their fur (`DARK_BEARS_LOOK`, checked in
  `everyday.test.ts`). The stories made on 8 December keep the lighter Bruno they were drawn with: redraw a whole story
  or none of it, never a few pages, so Bruno doesn't change colour within it. That holds for a story made longer too:
  the seven lengthened on 21 December got their new pages with the dark family while their old pages stayed lighter,
  so Bruno (and in „We're Moving“ Mama Bear) changes colour between rooms in „Papa Goes Away“, „Tapsi Feels Ill“, „Bye-Bye,
  Lotta!“, „Bruno Goes to Hospital“ and „We're Moving“ – whether to redraw their old pages dark is the user's call
  (U-43). The thirty stories made long the same evening (`OWN_BEARS` in `pictures.ts`) draw their new pages from the
  story's own bears instead: `bearFurOf` gives each its old page with the bear family (`FUR_PAGE`, named so new pages never take its place) as the fur's
  reference (told so by `OWN_BEARS_LOOK`), and `DARK_BEARS` only where the story has no such page or is drawn again
  whole (`REDONE`) – a story made longer later does the same, never a few pages dark among lighter ones. Where a story's old
  pages already differ by place (in „Buckle Up!“ Bruno is dark at home and on the street but light at Grandma's and in
  the car, in „The Family Party“ light in the little room and the car), a new page at such a place comes out like that
  place's old page whatever the fur reference says, and is kept so: within one place the bears look alike. A new page
  at a place no old page shows must match the fur reference (review, 21 December 2026: eleven new pages there came
  out light and were drawn again, with `OWN_BEARS_LOOK` now calling a lighter reference wrong in its fur). The fur
  reference shows every bear of the family the new pages draw: one showing only Bruno left Papa without one, and he
  came out light (`FUR_PAGE` of „A Bad Dream“ moved to „licht“). Beside the fur reference the light family picture
  (`buch-baeren`) is never given – with both, the light one won on six pages of the second round (`refOf` drops it) –,
  and the fur reference is told it gives only the fur also where it stands first (`furOnly` in `promptOf`). Where the
  page drawn from shows the bears and its light still made them lighter, the story goes on `FUR_EVERY_PAGE` („Hoppel“'s
  living room) and every page gets the fur reference too.
- **A mistake in an old page is copied by every page drawn from it**: „Everyone Is Different“'s group page shows Bruno twice
  (a second cub seen from behind on the rug), and eight new pages copied him. Such a page gets its line in
  `REFERENCE_FAULTS` (`pictures.ts`), said wherever it is the first reference; whether to redraw the old page is the
  user's call. Furniture a page's characters sit on may come forward from its place for a close-up (Grandma's bench in
  „Just Watching First“, the sofa in „The Little Prick“ and „Uncle Bear Visits“) – kept, as long as it stays the one bench or sofa:
  a second one beside it is drawn again (review, 21 December 2026).
- **A small action that two tries missed is drawn as a close-up**: a scratch, a breath blown, a paw squeezed or an
  ear dabbed came out tiny, missing or done by the grown-up in a wide room three times on 21 December 2026 („Little
  Claws“, „Sunscreen Dots“, „The Family Party“, „The Little Prick“, „Splash! At the Pool“). A page's third text frames it
  close, names the action as the picture's biggest thing and says plainly what the others' paws do instead (in their own
  lap, an arm's length away) – never the same wide room with louder words.
- **Water and the rooms round it are drawn as they are** (user feedback, 21 December 2026, „Splash! At the Pool“: Papa
  stood „in the water“ on the tiles with his legs sunk into the floor or gone, Bruno stood where his leg was cut off, and
  the shower stood beside the pool). The pool hall (`schwimmbad`) is seen from inside the pool, its edge one straight
  line across the picture, and each of its picture texts says where everyone is – on the dry tiles, on the edge with the
  feet in the water, or in the pool in front of the edge with the water up to the waist; `thingsOf` adds that the water's
  surface crosses a body as a line, the legs below it faint through the water, never missing or in the floor. Showering
  and changing happen in a room of their own (`umkleide`: showers, cubicles, bench, no pool), never beside the water – a
  new story with a pool, bath or beach thinks the same way about where a thing really is. A place whose first page shows
  another arrangement than most of its pages (both bears on the tiles, then Papa in the water) draws them from a typical
  page (`TYPICAL`), and every later page is told its reference is another moment, so it never keeps a pose from it
  (the splash page had kept Bruno crying at Papa's leg; `everyday.test.ts`).
  Never call such a pool „shallow“ in a place's or page's text, and never say its bottom shows through: Gemini then drew
  the water at Papa's knees or shins twice, his trunks dry above it, however often the page said „up to the waist“
  (21 December 2026) – the place says how deep it is in what one sees (the trunks under the surface, the edge at a
  grown-up's chest). The new page „fragen“ still came out knee-deep on its fourth try, Papa plainly standing in the
  pool with his legs seen through the water: it was kept (21 December 2026) rather than drawn a fifth time, since it is
  drawn right otherwise – look at it again if the pool's later pages show it much deeper.
- **A picture shows what its sentence says, in the same place as the pages before** (user feedback, 21 December 2026,
  „Friends Again“: the push page showed the two building, a second sandpit stood where the slide was, a second red spade
  lay beside the one they fought over, the castle stood whole before they rebuilt it, and between the two calm pages
  everyone changed seats, Papa Bear on the sandpit's edge). So a page's picture text describes the sentence's action as
  its biggest thing, at its plainest moment, and never says something else (the bucket page's text had Tapsi fill the
  bucket where the sentence says Bruno fills); it says where everyone is, on something one really sits on (a bench, the
  grass, never the sandpit's edge), and what is still as it was (the castle a broken heap until it is built again).
  Every prompt carries its sentence (`promptOf`), a place says it has one of each of its things (`spielplatz`), and a
  page going on with the moment before (the two calm pages) is drawn from that page and keeps everyone where they were
  (`CONTINUES`; `everyday.test.ts`). Every picture made is looked at beside its sentence and the page before it, and
  one that doesn't show its sentence or changes the place is made again – a wrong one already in the game is queued
  anew with `REDONE` and taken off `MADE`, its old file playing until the new one comes.
- Every story's card shows how many pages it has („10 Seiten“, `GameMode.tag` from `pagesLabel` in `names.ts`, by the
  language's plural forms), lying on the picture just above the name's band, and the story shows under its words which
  page this is of how many („Seite 3 von 10“, `ChapterBook pageCount`; user request, 8 December 2026). Both count the
  pages as the book reads them (`withPictures`), so they always agree.
- **A sentence that counts keeps to what Gemini draws** (21 December 2026: „seven orange fish“ came out six, four, then
  six again): keep a number a picture must show small (up to five), or count no further than its picture shows – the
  check-up's fish became six in every language, to fit the third try. And a thing that arrives on a page (Lotta's photo
  hung up in the Kita's hall) is in the place only from that page on: later pages there are drawn from it (`TYPICAL`),
  never from the place's first page, which lacks it – drawn from that, „hallo“ put a bunny photo on a locker.
- **Never show a thing „out of use“ to explain why there is only one** (user feedback, 21 December 2026, „First You,
  Then Me“): a second swing tied up over the bar came out as one swing with two seats, differently on every page, and
  a free second one would have left nothing to wait for. Show only the one (`ONE_SWING`: one A-frame, one red seat, the
  same on every page, checked in `everyday.test.ts`) and let the sentence say there is only one. A thing a story turns
  on gets one exact description in `thingsOf`, said alike on every page.
- A thing that comes back in a picture is described once in `thingsOf` (`pictures.ts`), matched by its word in the
  page's picture text – keep that word unique to it: „cup“ once matched Lena's cup of tea and „blocks“ the words „no
  blocks“, which would have told Gemini about two coloured cups and a box of blocks that aren't there.
- **Every story has a search page of its own** (U-26, 8 December 2026): `/alltagsgeschichten/<id>/` is in
  `LEVELS_WITH_PAGES` (`src/content/levelPages.ts`), so the build writes it from its own entry in `seo.ts` and every
  `seo.<lang>.ts` (title as parents search, „Der kleine Pieks – Kleinkind aufs Impfen vorbereiten“; a text telling this
  story page by page and what a parent takes from it; German first, then the six others), with its own canonical link,
  in the sitemap and under the book in the breadcrumbs. While a story's pictures are missing the built game leaves it
  out, so its page stays in `WAITING_PATHS` (`seo.ts`: noindex, out of the sitemap) and the book's own text does not name
  it yet; the queue's `after` says to take it out and name it once the last picture is made. `everyday.test.ts` fails
  on a story without its page and on a page found while its pictures are missing (or hidden once they are there).
- A new story: its file, its line in `EVERYDAY_STORIES` and in `STORY_ENTRIES` (`catalog.ts`), its title in `STORY_TITLES`, its id in `LEVEL_IDS`
  (`src/content/levelPages.ts`, in the cards' order), its search page in `seo.ts` and every `seo.<lang>.ts` (in
  `WAITING_PATHS` until its pictures are made), its link's picture (`WAITING_PAGES` in `src/content/sharePictures.ts`,
  the game's, until its own two pages get a recipe in `tools/shareSources.ts`), its trophy name comes from `STORY_TITLES` (`trophyNames.ts`), its
  translations in every language file, its row part in `languageStatus.ts` and `mascotStatus.ts`, and the book's search
  texts in `seo*.ts` updated where they name the stories once it shows.
- A new person, place or thing goes into `pictures.ts` (`WHO`/`NAMED`, `PLACES`, `thingsOf`) with a match word only its
  own pages use: „picture book“ of „We're Moving“ would have given Tapsi's bedtime pages in two older stories Bruno's
  green book, so it is matched as „green picture book“. Bruno's clothes follow the page where it says so
  (`brunoWears`: „Bruno in pyjamas“, „Bruno in only a nappy“, „Bruno in the green jumper“ …), and at the pool Bruno's
  and Papa Bear's follow the place (`schwimmbad`: swimming trunks). A new thing never takes a word an older thing
  matches: Tapsi's drink in the plane is a „drinking beaker“, since „water bottle“ is Papa Fox's green metal bottle of
  „Stop, Not Hit“.
- Fireworks (and anything frightening outside) are only seen small and far away through a window, never close or in
  the room (`thingsOf`: „firework“, „coloured light“) – match words that also catch older pages are kept out: „flash of
  light“ would have caught the thunder story's „flash of lightning“.
- A story never gives medical advice of its own, nor does its search text (when to see a doctor after a fall, what a
  night terror is): that belongs on the parents' page (U-25), written from a health body read first („Ouch, My Knee!“,
  „A Bad Dream“).
- **A story only for parents who look for it** (a pet dies, U-20; two homes, U-21; user decision in the ideas, 8 December
  2026) is `unlisted`: no card among the others (`GameMode.unlisted`, which `GameShell` leaves off the start screen while
  its address still opens it), no trophy at its end (`ChapterBook trophy={false}` → `GameEnd trophy={false}`), no
  „Weiter“ to or from it (`LISTED` in `EverydayGame.tsx`) – a child tapping through the book never comes to it by
  chance. It is found by its address and its own search page, which the book's search texts never name, and in the
  grown-ups' menu (`SearchSheet`), which lists every published page. It stays in `LEVEL_IDS` and in the language and
  mascot tables like any story, and its queued pictures need no card picture (`after`). `everyday.test.ts` checks.
- „Bye-Bye, Lotta!“ (U-19) continues „Tapsi Goes to Lotta's“ (`src/games/childminder/`): Lotta and Emil wear what they
  wear there, Lotta's play room and hall (`lotta_spielzimmer`, `lotta_flur`) are drawn from that book's `tm-sofa` and
  `tm-besuch`, and the Kita's cloakroom (`kita_flur`, the hook under the yellow star sign) from Kita-Start's
  `kita-ankommen` – so Tapsi goes from Lotta to the Kita of Kita-Start, where Bruno already is. Hoppel (U-20) is Bruno's
  old brown-and-white rabbit, a real animal, in the bears' garden (`baerengarten`); Mo of „Everyone Is Different“ has
  his two homes in „Two Homes“ (U-21), with bear parents (`mos_mama` in coral red, `mos_papa` in navy blue), a red and a
  blue front door (`mos_mama`, `mos_papa` places) and his knitted elephant; Mo wears pyjamas where the page says so.
- **Every story ends with a page for its parents** (U-25, 8 December 2026): under the last page, beside „Page 10 of
  10“, a small underlined „For parents“ opens a sheet of the book's paper over the end (`ParentsPage` in
  `src/components/`, `ChapterBook parents`), with its own step in the address (`?seite=` one past the last page) and ◀
  back to the end, which stays mounted under it (so its trophy isn't handed over twice). It says what the story shows and
  what helps, in two to four short paragraphs (`parents.ts`, English first; the other six languages in
  `parents.<lang>.ts`, loaded with the first story read as the part `everyday`, `texts-<lang>-everyday.ts`), then the
  advice every page shares, to read it together several times and ask along the way (`READ_TOGETHER` there, from the
  study „Tom is in Hospital“, `READ_TOGETHER_STUDY`), and its sources as links. Every point rests on a page that was read
  before writing it (research „elternseiten“ on `/management/recherchen/`): a new story gets its parents' page in the same
  commit, its sources read first – what a health body says (when to see a doctor after a fall, night terrors, fever,
  pain relief at a vaccination) is taken from its page, never from memory, and a story's own pages still give no medical
  advice. Plain sentences without markup, since the same words become the story's video description (Y-40).
  `everyday.test.ts` checks every story has one, in every language with as many points, and its sources' addresses.
- Open (ideas): the little buckle-up song (U-28).
- The book „Gefühle“ points here with a last line in its table of contents (`Category.seeAlso`, user request, 8
  December 2026: the stories are about feelings too): it turns the page straight to the cards, and their corner leads
  back to „Gefühle“ (`BackVisit`), while the book stays on its own on the shelf. Its picture there is
  `src/components/vorschau/alltagsgeschichten.webp`, made by `bun run previews gefuehle` with the book's other lines.
