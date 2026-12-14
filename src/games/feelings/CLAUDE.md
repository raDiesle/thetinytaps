# Gefühle

A book of its own on the shelf (category `gefuehle` in `games.ts`, world „gefuehle“ in `Worlds.tsx`, cover
`cover-gefuehle.webp`; user decision, November 2026) with three games (the third, „Was ist passiert?“ (J-03), lives in `src/games/cause/` with its own CLAUDE.md, published 10 November 2026; 9 November 2026: „Wie geht's dir?“ holds „Was brauche ich?“ as its second card); the names of the translated
ones are in `names.ts`, „Was brauche ich?“ in its own file (`needs.ts`), so each language row reads its own.
Since 8 December 2026 (user request) these three stand together as one line of its table of contents, „Du wählst“
(`/du-waehlst/`, `src/games/choose/` with its own CLAUDE.md): its start screen holds three cards, „Wie verhalten?“
(Alltagssituationen), „Was ist passiert?“ and „Wie geht's dir?“, in that order; each game keeps its own address, search
texts and trophies, is marked `under: "/du-waehlst/"` in `games.ts` and goes back there with ✕. Its start screen's way
back is „Du wählst“, never the table of contents. Below that line follow the book's other games. A fourth line, „Mutmach-Sätze“ (P-01, `/mutmach-saetze/`), the poster of encouraging words, lives in
`src/games/encourage/` with its own CLAUDE.md; it is `unfinished` until its ten pictures are made and its title checked (P-06). „Was brauche ich?“ is no game of its own in the book any more (9 November 2026, below). Ideas for more games in the book are area J on `/management/` (`src/content/ideas/j-feelings-games.ts`), new scenes
area C, read-aloud stories about everyday problems area U and things to print and songs area P. An idea round for this book
covers every feelings topic that helps children – naming feelings, calming down, empathy and comforting, fighting and
making up, sharing and waiting, goodbyes, feelings in the body, friendship – never one topic alone (user feedback,
7 December 2026: the printables and songs had stayed with encouraging sentences only). The first two are small games of their own, each doing one thing (user feedback, November 2026: copying faces and
what helps were steps of „Wie geht's dir?“ and became games of their own; „Gefühle nachmachen“ was then removed, see below):
- **„Wie geht's dir?“** (`/wie-gehts-dir/`, `MoodGame.tsx`, `MoodPlay.tsx`, `mood.ts`, `moodArt.tsx`). Its start screen is a
  small sub-menu of two cards, „Wie geht's dir?“ and „Was brauche ich?“ (`GameShell` `modes`, `MoodGame.tsx`); the card picked
  plays, and ✕ goes back to the sub-menu. A routine's card (the Tagesplan, `{ returnTo }`) plays the feeling at once. The
  feeling part:
  1. Eight cards of feelings (`MOODS`: fröhlich, stolz, aufgeregt, ruhig, müde, traurig, wütend, ängstlich – C-29) in
     two groups (`MoodGroups`, `moodGroups.tsx`): the pleasant ones on a warm yellow panel, the unpleasant ones on a cool
     blue-grey one, each named small for grown-ups („Angenehme / Unangenehme Gefühle“), side by side on wide screens and
     one above the other upright. Each card is the little bear alone with the feeling, in a moment that brings it
     (`Mood.moment`, `gefuehl-…`, made 6 November 2026, prompts in `bilder/prompts/wie-gehts-dir.md`). Digits pick that card, any
     other key one at random.
  2. A tap shows at once three pictures of that feeling side by side, weak to strong: „Wie doll ist es?“ (C-36). The
     card's own picture is the middle („Schon ziemlich“); `gefuehl-<id>-wenig` („Ein bisschen“) and `-doll` („Ganz
     doll“) are the same moment drawn from it (`moodImages.strength`, prompts and how to
     draw them in `bilder/prompts/wie-gehts-dir.md`, „Wie doll ist es?“). A tap on one (digits, arrows, any other key steps on and back) plays a note, higher the
     stronger, and the voice says „Ein bisschen.“, „Schon ziemlich.“ or „Ganz doll!“; the other two go pale (by filter)
     and stay tappable to change it. In the bottom right corner a paper slip with the hug's round picture leads on to
     „Was brauche ich?“ (`NeedsLink`, user wish, November 2026): a page turns forward and the same game shows its
     other card (`onNeeds`); ✕ there goes back to the sub-menu. Under the row a still band from thin to thick in the group's colour tells grown-ups
     the direction; upright the three stand one above the other without it. Captions are the answers without their
     marks (`asCaption`). It was a slider with a drawn bear (`FeelingBear`, removed 6 November 2026): the user wanted
     pictures, and three steps a child tells apart at a glance rather than five that differ little.
     **Every step differs plainly from the next** (user wish, November 2026): a little is calm in body and face (arms
     down, a small smile or pout, no tears, no red), a whole lot changes the whole body (jumping off the floor, fists
     high, crying with tears streaming, asleep under the blanket, hiding behind the curtain) – never the card again with
     a slightly different mouth. Look at each feeling's three side by side before keeping them; the first batch gave a
     „Ganz doll“ jumping that looked like the card, a „müde“ that only lay there again, and „Ein bisschen Angst“ hugging
     its knees as on the card, so the prompt says what is NOT so any more („His legs are NOT pulled up“). Keep the
     bear's head as it is: told „ears drooping“ or „ears pressed flat“, Gemini drew him as a puppy, so the prompt says
     his small round ears stay up; and ask for red cheeks drawn flat, not a „red face“, which came out as a red smear.
     The cards' paper rings (9px round them, 15px below) lie outside their box: every size worked out in `feelings.css`
     (`--card-w` of `.mood-groups`, `.mood-needs`) counts them, the panels' borders (`--rim`) and the gaps, so no ring
     touches another, a group's name or the screen's edge (they did at 844×390 and ran past 1024×768 before).
     The corner in the top left is a round arrow back to all feelings while one is shown (`useInnerBack`, see the root
     `CLAUDE.md`), the ✕ again on the cards. **Morning and evening** (C-33): the feeling picked is kept per time of day
     (`MoodDay` under `tinytaps.mood.day.v2`, `daytimeOf` from `src/lib/days.ts`: before 14:00 is morning, as for brushing); in the evening the
     card picked this morning carries „Heute früh“ on a page marker of coloured film over its top edge (`ChoiceCard
     marker`); its caption stays the feeling alone („Traurig“). A note for grown-ups never joins a card's caption: „Heute
     früh: Traurig“ took three lines over the bear's face (user feedback, November 2026; `feelings.test.ts`). Only today's morning counts (`morningMood`). The Tagesplan's
     „Wie geht's dir?“ card (a ritual, `rituals.ts` in `rewards/`) opens the game with `{ returnTo }`, and the pick calls
     `finishRoutineStep()`, so back on the plan the card is ticked.
- **„Gefühle nachmachen“ was removed** (C-35, user decision, 6 November 2026): the little bear's faces to copy in a
  mirror. Its drawings stay to be used again for something else: each feeling's face (`Mood.face`) drawn big by
  `BigFace` (`moodArt.tsx`, the shared `MascotHead`). Don't delete them as unused.
- **„Was brauche ich?“** (`NeedsPlay.tsx`, `needs.ts`, C-31; the second card of „Wie geht's dir?“ since 9 November 2026, its
  old address `/was-brauche-ich/` leads there): cards of what the
  child may need or want now (`NEEDS`: in den Arm nehmen, allein sein, toben, stampfen und pusten, trinken, essen,
  ausruhen, ein Lied, and the „Grundbedürfnisse“ of 9 November 2026 – aufs Töpfchen, warm anziehen, ein Pflaster, frische
  Luft, translated 10 November 2026 (not yet recorded), their pictures `brauche-toilette` … `brauche-luft` drawn on 9 November with the bear's first
  picture as the only reference, prompts in `bilder/prompts/was-brauche-ich.md`) – none is wrong; a tap marks the one picked where it stands (the others go pale, as in „Wie doll
  ist es?“, and stay tappable to change it) and its line says it does good, so the grown-up sees what the child needs.
  **A need never shows big** (user feedback, November 2026: the picture was not to be tapped open): no big picture,
  no screen of its own, so the corner always leaves the game (`feelings.test.ts`). Every card is a picture of the little bear doing it (`brauche-…`, made 6 and 9 November 2026), never
  a drawn head among them: „Tief pusten“ was the bear's drawn face with a breathing circle and didn't fit the pictures
  beside it (user feedback, November 2026), so it became a scene too – the bear stamping on the floor and blowing out,
  the breath seen as a swirl rising upwards. Picked, it is done together (`Need.together`): „Komm, wir pusten
  zusammen“, two slow breaths (`BREATH_MS`), then „Schon besser.“. A tap on the picked card again says it again; digits
  pick that card, any other key one at random.

- **„Alltagssituationen“** (`/gefuehle/`, `FeelingsGame.tsx`, `FeelingsPlay.tsx`): by default one card per **day** of
  the little bear, „Tag 1“, „Tag 2“ … (`days.ts`, `DayPlay.tsx`, idea C-68, see „Tagesgeschichten“ below); the level row
  „Geschichten: 📅 Tage / 😊 Nach Gefühlen“ (`settings.order`; on phones and touch tablets folded into a paper note in
  the top right that slides it in from the right edge, on a computer beside the title – `GameShell levelFold`, user
  request, 29 November 2026: as a row it took the cards a fifth of a phone's height) switches to one card per group of feelings
  (`groups.ts`: Traurig, Wütend, Frust & Warten, Angst, Freude & Stolz, Müde & zu viel, Streit im Kindergarten, Freunde & Familie,
  Igitt & Hoppla – every story in exactly one, checked in `feelings.test.ts`), played without the days' pages. The cards
  always stand in their fixed order; the day or group played last keeps its place, marked „zuletzt“, and goes on with
  the scene where the child stopped (`settings.day`/`dayScene`, `settings.group`/`scene`). Each card has its own
  address below `/gefuehle/` (see „Every level has its own address“ in the root `CLAUDE.md`), and one that names no
  card, like the old `/gefuehle/zuhause/` and `/gefuehle/kindergarten/`, leads back to `/gefuehle/` (`GameShell`).

**Pictures of the feelings (user feedback, November 2026):** always the same figure, the little bear, never the fox or
a changing child; alone – no grown-up beside him – unless the thing shown needs one (a hug); close and big, the
feeling the biggest thing in the picture, with little background to distract; and in a moment children know that brings
the feeling (a birthday cake in front of him, the tower he built, waiting at the open door, lying on the bed, a toy
broken, the lollipop too high on the shelf, lightning outside). He and everyone else wears clothes, as in every picture
of the app. The pictures made before (`gesicht-…`, `hilft-…`, `wetter-…`) are kept for later use, never deleted.
`feelings.test.ts` checks the bear, his clothes and the groups. Good and unpleasant feelings always stand apart, as two
groups, wherever the feelings are listed.

**Tagesgeschichten (user idea, November 2026):** every scene stands in exactly one of fifteen days (`DAYS`, checked in
`feelings.test.ts`), in the order of a day from getting up to going to sleep, and before each scene a **page of the
story** (`DayPage.tsx`) tells in one or two sentences how the day goes on to it; after the last scene the night
(`tag-nacht`) ends the day with „Nochmal“ and „Weiter“ (the next day, named under it). Rules:
- A page of the story only tells, and **must never look like a scene to choose in**: a picture-book page – the picture
  printed on the paper with its edge fading into it, no white mat, no cards, no question, no ✓ or ✗; the text beside it
  (below it on an upright screen) in the book's serif letters with a big first letter. The whole page is one tap (or any
  key) to the scene, with ▶ in the screen's bottom right corner as in the scenes (see „▶ has one place“); never a timer.
  The dots on top are the day's scenes. The voice's note is not on a page: there it changes nothing and only lay over ▶
  (user feedback, November 2026). ◀ in the bottom left corner – on a wide page too, never under the column of words (user feedback, 14 December 2026) – goes back to the scene before the page (`onBack`; none on a day's first
  page), and ◀ in a scene back to its page.
- A page never says how the scene before it ended: a scene asks another of its steps each time it is played
  (`settings.steps`, shared with the groups), so „Der Turm steht wieder“ would be wrong two times out of three. It says
  what comes next, and nothing in it may contradict the next scene's first picture (who is there, the place, the
  weather): a day keeps its weather (the snow day stays indoors after the snow, the rainy day ends in the storm) and a
  scene that needs something (the jacket) is not put where the scene before already did it.
- **The scene after a page never says again what the page told** (user feedback, November 2026: „Oma ist
  weggefahren“ stood on the page and was said again at once by the scene). Where the scene's first sentence tells the
  same thing, the page's entry in `days.ts` carries `told` (how many of the scene's first beats it told) and the scene
  starts after them (`afterPage` in `rounds.ts`; their sounds still play). It counts beats, never words, so it holds in
  every language; the page's text stays as it is, keeping its translations and recordings. A new page checks this, and
  `feelings.test.ts` fails where a scene's first sentence shares a noun with its page without `told`.
- The pages' text is said by the voice like the scenes (`DayPage` says it); a page without its recording stays silent
  until the user asks for the recordings (`bun run voice make --only gefuehle`).
- A page's picture is the next scene's place a moment _earlier_, nothing has happened yet: drawn from that scene's first
  picture (`firstImage`) as its only `--ref`, made with `dayPage` of `dayPictures.ts`, and queued there
  (`DAY_PICTURE_QUEUE`, `bilder/prompts/tagesgeschichten.md`; `feelings.test.ts` checks both).
- A new scene gets its place in a day (or a new day) in the same commit, with its page. The built site shows a day only
  once all its pages' pictures and scenes are made (`playableDays`); with none, it shows no row and only the groups. When
  the days go live in the built site, the search texts (`seo.ts`, `seo.en.ts`, which say „nach Gefühlen geordnet“) are
  changed to tell of the days in the same commit.
- Wide screens put the picture left and the words right like a book's spread; at a day's end „Weiter“ (the next
  day's picture) and „Nochmal“ (the round arrow) stand side by side in the narrow column of words, the trophy under
  them, never past the page's edge (one over the other the trophy left the screen at 844×390; measure the boxes). Look at 844×390, 1024×768 and 1280×720.

**The voice can be switched off in „Alltagssituationen“ (user decision, November 2026):** a grown-up may want to
tell the scenes to the child in their own words. So while a scene plays (never on a page of a day's story), a paper
note hangs in the top right corner beside the fullscreen note (`VoiceSwitch.tsx`, the same in every game that has it,
user request, 10 December 2026: it stood at the bottom left of ▶ before), showing a mouth from the side, an orange wedge with sound
waves, over a small slider (user choice, 12 December 2026: plain, so it plainly means the voice, and plainly on or off). One tap on it (never held: held, it was too slow for grown-ups, user feedback, November
2026) switches off everything said – the scene,
the question, the answers, „Juhu!“ – and the mouth shuts, the slider grey and to the left; tapped again, it speaks again. The sounds
(crying, laughing, a crash) stay. It is kept in `settings.voice` and checked when a line is due (`useVoice`), so lines
already waiting stay silent too, and the beats keep the length of their recordings, giving the grown-up the same time
to tell them. „Wie geht's dir?“ and „Was brauche ich?“ always speak (their `…Game` sets `voice: true`) and
have no such switch; besides the chapter books read aloud (`ChapterBook`), no other game gets one
(`feelings.test.ts`, `VoiceSwitch.test.ts`). The switch itself is shared (`src/components/VoiceSwitch.tsx` and its
`voiceSwitch.css`), and it places itself: this game only mounts it (`VoiceSwitch.test.ts`).

**The whole text stands under the pictures (user wish, November 2026):** everything the voice says in a round – the
scene and its question, the not-so-good idea's answer, what the good one tells, the happy end – stands whole under the
pictures, the part said now (`roundText` in `rounds.ts`, `StoryWords` in `storyParts.tsx`), so grown-ups who switched the
voice off read it out from there. It is set like Abstillen's sentence (`.fg-words` copies `.mk-words`): the book's
serif, small at `--caption-size`, its first letter big and red, curled flourishes beside it on wide screens. There is
no button to show the text: a paper note with a book that opened it on a sheet (`ReadAlong`) was removed with it. A new
kind of line said in a round goes into `roundText` too (`feelings.test.ts` checks every line is there).

**One scene, one choice (user feedback, November 2026).** A round (`rounds.ts`, `RoundPlay.tsx`) is one scene and one
step of its story: the starting picture, one question, exactly two cards – the not-so-good idea and the good one. After
the good one comes its picture (and, on the story's last step, its happy end), then the _next scene_ of the group
(`PassPlay.tsx`) – never back to the same starting picture for another choice. A pass plays each scene of its
group once; each story remembers its next step (`settings.steps`), so the next pass shows the same scenes with their
other choices. After the last scene of a pass come „Nochmal“ (the group again) and „Weiter“ (the next group), which
writes the next group's name under it (`GameEnd showNext`): where „Weiter“ changes the feeling, grown-ups see which one
comes before they tap (user feedback, November 2026).
The dots at the top are the pass's scenes, tapped to play one again (see „The dots go back“).

**One tap chooses** (user feedback, November 2026): no first tap that only shows a card big, no ring waiting for a
second tap, no hand tapping, no way back from a card. The not-so-good card shows big with a still red frame, a cross on
the corner and what it leads to, heard, while the answer says why; then the starting picture with that card crossed
out and the good one left. The good card gets a still green frame with a tick and a laugh („Juhu!“), then its picture.
Keys: the left arrow picks the not-so-good idea, every other key the good one.

**▶ has one place, and the whole screen goes on (user feedback, November 2026):** wherever the game waits for a tap
to go on – a scene told, a chosen idea's last picture, a page of a day's story – ▶
stands at the same spot, the screen's bottom right corner, printed into the page like ◀ in the bottom left one
(`PrintedArrow`, `StepBack printed`, both just inside the page frame's line by `--pad`; user request, 14 December 2026), and a tap anywhere on the screen goes on (`GoOn` in
`storyParts.tsx`), except within reach of anything else that can be tapped (the dots, ◀, the voice's note, ✕), whose taps
stay theirs. Nothing else ever stands in that corner (`feelings.test.ts`). ▶ on
the picture's corner and ▶ under a page's text moved from screen to screen and lay under the notes.

**The dots go back (user wish, November 2026):** the dots at the top are tapped – a ✓ plays that scene again with the
choice it played this visit, the yellow one starts the scene now from its beginning; the dots still to come are not
tapped. All of them are plain targets (`data-tap=""`), never `"done"`, so a tap just next to one finds the nearest, not
the next one to come.

**A scene goes on with a tap, never by a timer (user feedback, November 2026):** the starting picture is told and
then waits, with ▶; one tap anywhere (or any key) brings the two cards. The
narration goes on meanwhile. **The choice (user wish, November 2026):** the scene shrinks to a small picture on top
and the two cards A and B stand side by side below it, as big as the room left allows, with no arrows between them
(`choose` in `RoundPlay.tsx`); on a phone (shorter side < 600 px) the small scene is left out, so the cards get all the
room (user wish, November 2026). A and B differ in colour, ring and letter's circle alike – A blue, B yellow, never the
green or red of a right or wrong answer (`data-letter`). A tap on the small scene, or ◀ bottom left, steps back to the
scene alone, big (`minimised`); a tap on a card picks it. After the not-so-good idea (A) its picture comes back crossed
out and the choices stand again. After the good choice the
story goes on by itself only within the scene (the good idea's picture, the happy end); then that picture waits with ▶
again, and only a tap (or any key) brings the next scene (`onDone`; user feedback, November 2026: it went on by
itself before one could look). The last scene of a pass waits with its end buttons instead.

**One tap, one step (user feedback, November 2026):** a child's hand often lands twice in quick succession, and the
second tap must not pick a card on the screen the first one just brought, nor skip a page unseen. Every tap or key that
changes the screen – ▶ and the whole screen's tap, ◀, a card, a dot, the small scene, a page – asks the shared guard
first (`screenTap` in `src/lib/tapGuard.ts`), and a new picture or the cards coming mark the screen changed
(`screenChanged`), so for `TAP_GUARD_MS` after it nothing changes it again. A new control that changes the screen does
the same.

**Calm (user feedback, November 2026):** nothing floats up (no hearts, stars, 💢, 💥, 💧, 💤, 🎉), nothing hops,
shakes, pulses, glows, stamps or grows – not after a choice, not while waiting. Only one thing moves at a time, its
two frames fading slowly into each other (`FRAME_MS`, 1.5 s, `Frames` in `storyParts.tsx`): the big picture while the scene
is shown and while a chosen idea plays, the two cards while the child chooses – then the big picture stands on its
first frame (user feedback, November 2026). The picture of the
choice – the relieved, happy bear – is the answer. `GameEnd`'s pop and „Weiter“'s breathing are switched off here too.
`feelings.test.ts` fails on a `float(`, the old keyframes, or a second `infinite` animation.

A step's question and caption stand on their own: a step is played in its own pass, from the story's first picture,
never right after the step before it. So a new question never says „noch“ or „wieder“ as if an earlier step had just
happened. The questions written before (November 2026: „Der Bär ist noch traurig“, „Der Fuchs ist noch da“, about 15
in `bear.ts`, `kita.ts`, `selbst.ts`) still do; rewriting them means new recordings and translations, so it waits
until the user asks.

**The whole text, never cut short, and it says whose view the scene takes (user feedback, November 2026):** the big
picture carries everything the voice says with it – the scene's sentences and its question, the not-so-good idea's
answer, what the good one tells – the same text as its part of `roundText`, never a short form of it; it
stands under the pictures (`StoryWords`), never on them (user feedback, November 2026). The question says what is the matter
and who chooses – „Der Bär hat Angst. Was machst du?“ when the child helps him, „Der kleine Bär
ist ganz oben. Was kann er tun?“ when the bear acts himself. A separate role sentence before it („Stell dir vor: Du
bist der kleine Bär.“, `ROLE_LINES`) was tried and taken out again: two sentences in turn said less than one question.
A caption, big or on a card, always shows whole: it takes a second line, never „…“ (`feelings.test.ts` checks).

**Layout (user's choice, November 2026):** one grid (`.story-play`): the scene, then the text, then (at a pass's end)
„Nochmal“ and „Weiter“. The scene is as big as the room above the text allows while it is told and shown. While the
child chooses (`data-stage="choose"`) it is small on top (left out on a phone), the cards A (not-so-good, left) and B
(good, right) below it, upright one above the other, each with its caption under it – set exactly like the sentence
under the pictures (the book's serif at `--caption-size`, its ink, never smaller or paler; user request, 28 November
2026: at 0.85rem the choices were hard to read), and `--cap` keeps two such lines free.
**No room is wasted** (user feedback, November 2026, asked a second time): on a wide screen a 4:3 picture leaves room
at its sides anyway, so ◀ stands in a narrow column of its own on the left and ▶ in one on
the right (`--side`), the dots lie on the picture's top edge instead of a row of their own, and the pictures and the text
take everything between from top to bottom; the curls beside the text go on a phone, where they cost a line. While
choosing, the cards' row is only as tall as the cards as wide as they can be, and the small scene above takes all the
rest (`minmax(22%, 1fr)`). Upright, where the pictures take the whole width, the buttons stand under the text. After a
change measure the pictures' boxes against their room (`getBoundingClientRect`) at each size, not only by eye: a gap of
a fifth of the screen round the cards was there before.
Cards are never see-through or pale by opacity: a crossed-out or waiting card goes pale by filter. Look at 844×390,
390×844, 1024×768 and 1280×720 after a change.

**Who hurts is a raccoon, never fox or bear (user decision, November 2026):** in a new story the other child who
pushes, kicks, takes something away or knocks it over is the raccoon (`bilder/README.md`, „Figuren“); fox and bear,
the app's mascots, help and comfort. The kindergarten stories made before (`kita.ts` and about 56 pictures) keep their
fox for now: redrawing them costs money, so neither their pictures nor their lines (with translations and recordings)
are changed until the user asks (the task stays open in `mascotStatus.ts`).

The stories. Zu Hause (`bear.ts`): the bear is sad, angry, tired or scared, and
three comforts (hug, teddy, blowing …) make it happy again, one per step; on his birthday he is
happy already and the three kind things celebrate with him (dance, streamers,
hug), asked with its own `Feeling.question`. And kindergarten stories – pushed,
kicked, toy taken, slide full, wanting a toy, angry yourself, goodbye at the door,
a newcomer, fallen down, someone who doesn't stop (`kita.ts`): what happened, then the good next step.
After them come stories of more feelings (`selbst.ts`, built into rounds like the kindergarten's, ids `selbst-…`):
disappointed (the cookie breaks), jealous (the bear baby is cuddled), disgust (broccoli), embarrassed (wet trousers in
the kindergarten), excited (the first snow) – ideas C-05, C-12, C-16, C-17, C-18 – and a second round of 19
(pictures made November 2026): leaving the playground, a show that ends, no lolly at the checkout, a
jacket that won't go on, waiting for pancakes, the vacuum cleaner, a big dog, the doctor, washing hair, waking at night,
the lost cuddly toy, not allowed to join in, a party too loud, proud on the climbing frame, missing grandma, shy with a
visitor, bored on a rainy day, caring when the fox cries, startled by a bang (C-01 to C-15, C-23 to C-28). Then 31
everyday scenes (`alltag.ts`, ids `alltag-…`, ideas C-37 to C-72 but C-52 to C-54, C-66 and C-68, November 2026): the
puzzle, a lost race, a friend going home, „Ich will selber!“, the first night at Grandma's, the hairdresser, an accident,
laughed at, too excited to sleep, envy, lost in the supermarket, not understood, a bee, waiting while the phone goes on,
having hit, picked up, silly in the bath, a butterfly, a grumpy morning, worn out, ill, a long drive, sticky paint, a
smelly nappy, wet socks, a licking dog, the baby's paintbrush, the blue cup, the nap, brushing teeth and bedtime. They
were written German first and are kept apart from `SELF_SITUATIONS` (whose check wants every language); their texts in
the six other languages are in `kita.<lang>.ts` after the others (19 November 2026, text only, not yet recorded; the
raccoon is named as in `days.<lang>.ts`: the raccoon, 小浣熊, रैकून, el mapache, الراكون, Енотик). They are
told in Tag 9 to Tag 15; their pictures are described per story in `alltagDrawings.ts` (`StoryDrawing`), whose prompts
`storyPictures.ts` wraps in the frames of „So bleibt die Szene gleich“ for the picture queue. A new story of this kind
goes there the same way. Where an idea's family plot needs a bear baby to take something (the paintbrush), the baby may
do it – it doesn't mean to; the raccoon is for the other child who hurts. The little
bear has the feeling and
helps himself (a body trick, saying how he feels, doing something else); the feeling itself is never the not-so-good
idea, only what hurts someone or breaks something is (hiding when embarrassed is the feeling, so its not-so-good idea is
playing on in wet trousers).
A good idea does something that helps – comforts, calms, mends, shares – never only looks at what happened in another
way: „Zwei Hälften zeigen“ („Jetzt hab ich zwei Kekse!“) made no sense to grown-ups and was taken out; the broken cookie
is shared with the fox instead (user feedback, November 2026). Pictures are named by a step's place (`cookie-2`,
`cookie-nein-2`), so a step taken out renames the pictures of the steps after it, in `bilder/` and its story's file in `bilder/prompts/`.
Saying how one feels is a good idea only where saying it changes something (it brings comfort, stops someone, asks for
help). Where the feeling asks for something to do – bored on a rainy day – the good idea is the doing itself, best
something creative played together with what the picture shows (cooking a rain soup with the pots, a blanket cave, a
box car), never only naming the feeling („Mir ist langweilig“ sagen was too little a way out, user feedback, November
2026).

The bear stands for the child, and at home whoever comforts it is anyone there –
usually a parent – so texts never say „Kind“. A feeling's title names the scene in
a few words („Angst bei Gewitter“, „Müde am Abend“) and is the caption of its
first picture while the story is told.

Every choice is asked with a question that says who acts (`Feeling.questions`, one per round;
`KitaStep.question`): first what is the matter, then „Was machst du?“ when the child helps the bear
(at home, mostly), „Was kann der kleine Bär tun?“ / „Was kann er machen?“ when he does it himself
(the kindergarten, and the angry bear at home stomping and blowing). It is read aloud before the
round and stands as the big picture's caption while the child chooses, so grown-ups can tell too.
`feelings.test.ts` fails when a question doesn't end by naming who acts. A Russian story without its
own questions asks the old general ones (`HELP_QUESTION`, `QUESTION`) until they are translated.

**Who acts must be plain (user feedback):** a grown-up must never wonder whether a card means
the one from the first picture does it himself (the bear says „Stopp!“, goes away), someone
else does it for him (the child comforts the bear), or the one with the feeling goes to someone
to be comforted. For every new situation and its pictures:
- Decide for each card who does it, and write it into the step: the narration names that one
  („Du nimmst den Bären in den Arm.“ when the child helps, „Der Bär sagt laut: Stopp!“ when he acts,
  „Der Bär läuft zur Erzieherin.“ when he fetches comfort), and the card's prompt says it in its
  first sentence.
- In the picture the one who acts is in front, big and clearly doing it; the others look at or
  react to it. When the child helps, only its hands or arms come in from the edge (as at home);
  when the bear acts, no hands from the edge. When the one with the feeling goes to someone, he is
  seen moving towards them, not already in their arms.

**Whose view a story takes is the child's own (user feedback, November 2026):** where the child itself is the one
with the feeling at that moment – tired at bedtime – the child is the bear, and the whole story is the bear acting
himself („Was kann er machen?“, „Hinlegen und zudecken“, no hands from the edge); its not-so-good ideas are what a
child in that moment does itself (hops on the bed, gets up to play, cries), never what a second child does to the
bear (pulling his blanket away, drumming next to his bed), which brings in someone who isn't there.

A card only takes, throws or breaks what the story's first picture already shows (a teddy the
bear doesn't hold can't be taken from him, nor a present the birthday picture doesn't show – „Geschenk wegnehmen“
became „Partyhut wegnehmen“): pick another idea rather than redraw the first picture. A good idea, too, uses only what
the first picture shows (the teddy from the toy box, the lamp, the cake on the table, the fox sitting there) and never
something that could break, burst or startle (user feedback, November 2026: the balloon story's „Kleinen Ballon
quietschen lassen“ used a small balloon the first picture hardly showed, and a balloon can burst – right after a bang;
it became „Mit dem Fuchs Kuchen essen“). Only a not-so-good idea may bring a small new thing (the pin, the monster
puppet). `bilder/prompts/zuhause.md` lists what each first picture shows (the other stories' files say it with each story).

**What a story is about is named so it can't be mixed up with anything in the picture (user feedback, November 2026):**
in „Traurig, Kuschelhase weg“ the text said only „das Kuscheltier ist weg“ while the fox sat there holding his own plush
dog, and with „Dem Fuchs seins wegnehmen“ a grown-up couldn't tell whether the fox had the bear's lost toy. Where
another one in the picture has something of the same kind, every line names each by what it is (the bear's
„Kuschelhase“, the fox's „Kuschelhund“), never by the kind alone („Kuscheltier“, „Spielzeug“, „seins“), and a card that
takes the other one's thing says whose it is.

**Every card tells one thing without its caption (user feedback, November 2026):** the angry bear's thrown toy car
wasn't seen as thrown, his deep breath blew towards the fallen tower so he seemed to blow it over, his stomp with both
feet couldn't be told, and he still blew with a red angry face. For every new story or level, before its pictures are
made and again when they are there, look at each card alone, as a grown-up without its caption would, and ask what it
shows (`bilder/README.md`, „Jede Karte versteht man ohne Worte“, has the wording for the prompts):
- The action is the biggest thing in the picture, caught at its plainest moment: a throw with the arm stretched out
  and the thing just leaving the paw, close to it; a stomp with him seen down to both feet, both soles hitting the
  floor together, both lifted in the second frame.
- Nothing lies where the action goes: a breath, throw, kick or stomp goes into empty space (a breath rises upwards),
  or it reads as blowing over, hitting or breaking that thing. A breath never goes towards a cake or any food: he
  turns away from the table and blows upwards (user feedback, November 2026: beside the birthday cake his „Tief
  pusten“ looked like blowing out the candles or spitting on the cake). So pick a story's cause that no card seems to act on
  (the home's angry bear: a shoe that won't go on, no longer a fallen tower).
- A good idea shows in the face that it helps: after blowing, breathing or a hug he looks relieved and happy (soft
  closed eyes, a smile, no red face); only the first picture and the not-so-good ideas keep the angry face. The others
  in a good idea's picture are glad too: the fox the bear calls up or helps smiles, never looks worried (user feedback,
  November 2026: on the climbing frame the fox looked sad on the good cards).
- When he acts himself, the prompt says „No hands, no arms come in from the edges“ (the home's room prompt allows a
  child's hands, and Gemini drew one pointing at the bear throwing alone).

Every choice has a not-so-good idea next to it, so the child always really chooses: at home one per round
(`Feeling.instead`), in the kindergarten one per step (`KitaStep.instead`). Its answer starts softly with „Hmm,“ and
says what is better; what it leads to is heard (`instead.sound`): „Aua!“ when someone gets hurt, a crash when something
breaks, otherwise crying – never an error sound. Crying, the crash, the laugh and the good moments' sounds are CC0
recordings (`SOUNDS`, `RECORDED_SOUNDS` in `story.ts`, loaded when a round starts; `feelings.test.ts` fails when a file
is missing); „Aua!“ is synthesized (`playAua`) until an `aua.mp3` is found.

The picture of the story is a framed photo – white mat, soft shadow – so it never looks like one of the cards
(which have the yellow ring and stand out like buttons). While the cards stand, the scene is the small one on top.

Every picture is a Gemini illustration from `bilder/`, shown big in the middle (only the little bear's faces kept from
„Gefühle nachmachen“ are drawn, see above).
`images.ts` finds them by name (`storyImages`, `bearImages`: `push-passiert`,
`push-1`, `push-nein`, `push-nein-2`, `push-ende`, `baer-sad`, `trost-hug`,
`baer-sad-nein`, `baer-sad-nein-2`, `baer-sad-gut`); a second frame `-b` (or `-c`) fades slowly in and out
for a little movement (`Frames` in `storyParts.tsx`): in the big picture while the scene is shown, on the cards while the
child chooses. A picture the game asks for that is not made yet shows a placeholder with its
file name (`Placeholder` in `storyParts.tsx`): new pictures are never generated on your own – list each one
with its prompt in `bilder/prompts/geplant.md`, so the user can look at the idea first, and into the
picture queue (`src/content/pictureQueue.ts`), where it waits to be made together with other sessions' pictures in one
batch when the user asks (`/bild-erzeugen`) – never `--make` it yourself, not even when its sheet is full (user
feedback, November 2026). A new story (`selbst.ts`) whose pictures are still planned would show players placeholders:
the built site leaves it off the start screen until all its pictures are made (`stories.ts`, `PROD`, `situationImages`) –
with only the first one made, seven of eight cards were still placeholders – and the dev server shows it to look at. `feelings.test.ts` allows a missing picture only while it is listed there,
and fails when a listed one has been made (move its row into its table). Choices are picture cards (`ChoiceCard` in `storyParts.tsx`)
with a green tick or red cross, so children can choose without reading; „Nochmal“ and „Weiter“ at a pass's
end are the shared `GameEnd` (`inline`), drawn like in every game: the round arrow and the next day's or group's picture (its menu card's cut, `vorschau/`), its name small under it; in the narrow column of a day's end the picture and the arrow stand side by side and the trophy under them, reaching down between ◀ and ▶. Timing of a story's beats and its sounds in
`story.ts`.

Nothing grows or shrinks in an animation: the cards change between big on top and small behind the picture at once,
and a new picture only fades in where the last one was (`feelings.css` works the room out from the screen alone, cq
units of `.story-play`).

Under every picture, big, small or card, a short caption says what it shows – for
grown-ups, to tell the story and give feedback on the pictures; the child chooses
by the picture. Every picture has one (`caption`, `endCaption`, `instead.caption`,
`Feeling.title`). Choices say what to do, as short as a button: „Hand halten“,
„Licht anmachen“, „Zurückschubsen“, „„Stopp!“ sagen“ – no subject („Kind hält
Bärs Pfote“ is wrong), no full stop.

New or changed pictures: `/bild-erzeugen` (`bun run image`); file names and prompts
are listed by topic in `bilder/prompts/` – `bilder/README.md` has only the rules for every picture (style block,
characters) and the list of which file holds which story, so read that list and then only the file you need (the
prompts were one file of 468 KB once; `feelings.test.ts` keeps them split). Grown-ups are only in a picture once a step fetched
them; a second frame only moves a little and is drawn from the first (`--ref`),
never as a grid pair – `bun run frames` lists pairs that jump. Within a story only what
the characters do changes: every picture is drawn from the story's first one
(`…-passiert`, `baer-…`) as the only `--ref`, with the same cast and background, and what the first picture shows
happened stays seen in every later one (the burst balloon's scraps lie on the floor, the bear keeps his party hat –
pictures that lost them were redrawn, user feedback, November 2026; name them in the prompt) –
`bun run frames --scenes` lists pictures whose background drifted. `feelings.test.ts` fails when a story or the
bear asks for a picture that is not in `bilder/`.

## Languages

The game speaks the app language (German, English, Chinese, Hindi, Spanish, Arabic or Russian, chosen on the home
page, `src/lib/language.ts`): start screen, captions and everything read aloud. The German data (`bear.ts`,
`kita.ts`, `selbst.ts`) holds pictures, sounds and order; `bear.<lang>.ts` and `kita.<lang>.ts` (en, zh, hi, es, ar, ru;
the stories of `selbst.ts` are in `kita.<lang>.ts` too, after the kindergarten's) hold only the words, by id, step for step and beat for beat, and `localized.ts` lays them over the German (`feelingIn`,
`situationIn`, `comfortsIn`, `storyIn`; `COMFORT_TEXTS`, `FEELING_TEXTS`, `SITUATION_TEXTS` by language). The days' pages of the story are in `days.<lang>.ts` (by day id, one page per scene in the German order, and the
day's end), laid over by `dayIn`; a scene added to or moved within a day changes every `days.<lang>.ts` too, or that
day's entry there is deleted (it is then told in German; `feelings.test.ts` checks the pages match). Small texts
(the questions, praise, weather captions, start screen notes) are `Localized` inline: `t({ de, en, zh, hi, es, ar, ru })`.
Everything said is played from its ElevenLabs recording (`useVoice` in `shared.tsx`, files in `stimme/`), recorded in
every app language (November 2026); a line still in German (not translated yet) stays silent in another language. A beat with a recording stays long enough to be heard (`beatMs`), and a
scene loads only its own lines and the next one's opening, never a whole day or group at once (the game has about
600 lines per language): a scene or page of the story starts telling once its opening lines are there, with the paw track
meanwhile (`useLinesReady` in `shared.tsx`, `openingLines`), then the rest of it and what the next page or scene opens
with load quietly (`nextLines`, given by `DayPlay` and `PassPlay`). With the voice switched off nothing of it is loaded
(`preload` and `useLinesReady` check `settings.voice`), and the story still waits each line's length. A new or changed line is listed by `src/content/recordedLines.ts`
(`gefuehle`) and recorded with `bun run voice make --only gefuehle`, only when the user asks. „Wie geht's dir?“ and
„Was brauche ich?“ are on that list in every language they are translated into (C-73, `MOOD_SAID`, `NEEDS_SAID`): a
child picking a feeling hears it in its own language; a new line said there goes into those lists with all its languages.
A feeling's card, tapped, says its name („Traurig“) before „Wie doll ist es?“. Rules:
- New stories, feelings and kind things are written English first (root `CLAUDE.md`, Language); their translations,
  German included, are written in the same commit (user decision, 22 November 2026), and a changed line of an older
  German-first story is changed in its German and in its translations. The stories so far are written in German with the other languages laid over them, so the first
  English-first one teaches the game a story's first language, with a test – never by writing it German first after
  all. Of the German-first ones, a missing entry in `bear.<lang>.ts`/`kita.<lang>.ts` is told in German. A not-so-good idea at home
  without its translation is `null` and told in German; `useVoice` plays a line that is still German from its German
  recording. But a story that has a translation must match the German step for step and beat for
  beat (a sound-only beat is `{}`): when you add or remove a step or beat in a translated story, change every
  `kita.<lang>.ts` too, or delete that story's entry there. `feelings.test.ts` fails when they don't match, when a
  language translated so far misses a story, feeling or kind thing, and when Russian, Chinese, Hindi or Arabic has
  a Latin letter.
- Names: the bear is „Little Bear“ / „小熊“ / „भालू“ (kindergarten „छोटा भालू“) / „Osito“ / „الدبدوب“ / „Мишка“ (at home and in the
  kindergarten); the fox „Little Fox“ / „小狐狸“ / „लोमड़ी“ / „Zorrito“ / „الثعلب الصغير“ / „Лисёнок“; the hare „Bunny“ /
  „小兔子“ / „खरगोश“ / „Conejito“ / „الأرنب“ / „Зайчик“; the hedgehog „Hedgehog“ / „小刺猬“ / „साही“ / „Erizo“ / „القنفذ“ /
  „Ёжик“; the teacher „the teacher“ / „老师“ / „टीचर“ / „la maestra“ / „المعلمة“ / „воспитательница“; the one who brings
  the bear „Big Bear“ / „大熊“ / „बड़ा भालू“ / „el oso grande“ / „الدب الكبير“ / „большой медведь“. Spanish is Latin American
  („¡Alto!“, „enojado“), Hindi's kindergarten the „प्ले स्कूल“.
- Nothing said to or about the child depends on boy or girl: Russian feelings as „Мишке грустно“, captions as
  adverbs („Дождь, грустно“), praise „Молодец!“; Spanish „tú“ without adjectives about the child; Hindi requests
  (सहलाओ) or the bear as subject; Arabic „we“ (نعانق، ماذا نفعل؟) or what the bear can do, never a command.
  The not-so-good answers start with „Hmm,“ / „嗯，“ / „Хм,“ like the German „Hmm,“.
