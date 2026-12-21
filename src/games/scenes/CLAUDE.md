# Lebendige Bilder

Routes `/bilder/` (menu) and `/bilder/<id>/`. The menu has the mode as a choice row above the pictures
(`mode` in `settings.ts`), and a tap on a picture plays it at once in that mode: a picture has no start screen,
no „Über das Spiel“ and no „Einstellungen“ (`GameShell` with `startMode` and `leaveTo`), and ✕ and Esc go
back to `/bilder/`.

Scene engine (modes in menu order: "Freies Entdecken" first and the default, see below; the „Geräusch-Rätsel“ below; colouring in – a tapped item gets its colour back, and every tap paints a big round dab of colour into the grey background, so the parts that never move can be painted too; Space paints a random spot of the background where nothing happens (Enter still starts the item in the frame), shown as a small wide key at the bottom in the middle while the key badges are on; find with only the item, glowing, in the bubble; trait questions in `quests.ts` (colours also count for a part, `colourParts.ts`); "Taschenlampe" in `torch.tsx` (idea B-17: the picture lies under a night layer, an HTML div above the svg whose radial gradient leaves a round light where the mouse hovers, a finger slides or taps and the arrow keys push it; any other key takes the light to some item; no key badges and no ⌨️ there; what comes into the light wakes up – moves, sounds and is counted – and at the end the night fades away, while a bedtime picture stays dark; a tap still starts the tapped item itself); "Straße malen" (see below); "Freies Entdecken" with chain reactions and the end once all is found (see „The end of a picture“); tap, or keys with arrow-key frame in `focus.ts` (keys mode is on wherever there is a keyboard, with the key
badges in the picture; ⌨️ in the bottom left corner switches it off and on, kept for the next pictures); vehicles that drive into another picture in `roads.ts` – every second tap sends the fire engine, the tractor, the bus or the dump truck off, a sign at the edge follows it, and in the other picture the same drawing drives in and parks as a guest) and the scenes `baustelle/`, `stadt/`, `bauernhof/`, `hof/`, `zoo/`, `unterwasser/`, `badezimmer/`, `wald/`, `feuerwache/`, `weltall/`, `spielplatz/`, `kueche/`, `supermarkt/`, `flughafen/`, `winterbaustelle/` (reuses the Baustelle drawings with snow on top), `kita/`, `kinderarzt/`, `strand/`, `dinotal/`, `gutenacht/` (bedtime picture: `bedtime` on the scene makes every tapped thing fall asleep, and when all sleep the room goes dark instead of the evening light and the bows), and the season pictures `winter/`, `herbst/`, `ostern/`; every tap on the background brings something to life in `spots.tsx` (a thing of the background wrapped in `<Poke>` sways, wobbles, hops or glows; anywhere else the scene's `spots` say what comes out there – a gust of wind in the sky that bends the trees and blows the clouds along, a beetle crawling out of the floor tiles, a spider on the wall, a flower and butterfly from the meadow, a fish jumping out of the water; no speech, so nothing to translate); hidden surprises in `hideout.tsx` (an item with `hideout` draws a `<Hideout>` behind its door, lid or sand pile, and on every tap another animal or present peeks out); shared depth helpers (`onFloor` for rooms), drawing helpers and sky in `layout.ts`, `shared.tsx`, `sky.tsx`; leaves and snow on the ground and in the air for outdoor pictures in `weather.tsx`.

## Straße malen (idea N-43)

Mode `road`, „🛣️ Straßen“ in the row. A line drawn with a finger or the mouse becomes a road, and a car, a tractor or a
steam engine drives exactly along it, through bends and loops; at its end it honks, hops and waits. What it drives past
wakes up like in the torch's light (moves, sounds, is counted), so the picture ends as every picture does (see „The end of a picture“).
- `lanes.ts`: the numbers and geometry (points, pose along the road, the smooth path, the vehicle's turn and mirror so it
  never drives upside down, the bend a key draws); `lanes.test.ts` checks them. `LaneLayer.tsx`: the roads, the three
  vehicles, the pointer handling and the frame loop; `lanes.css` (classes `lane-`).
- The layer is an HTML div of its own above the picture's svg (same viewBox), so a moving vehicle never repaints the
  picture. It reads pointers on the picture without stopping them: a tap still does what it does in „Freies Entdecken“,
  and only a line longer than `MIN_LANE` becomes a road (it appears once that long, and its vehicle follows the finger).
- Each kind has its own road: the car asphalt with a dashed line, the tractor a dirt track, the train rails on sleepers.
  A road begun near a waiting vehicle is that vehicle's next one; elsewhere the next kind in turn comes, and with all
  three out, the one that has had its road longest jumps to it. At most `MAX_LANES` roads stay.
- A tap on a waiting vehicle honks. Keys work as in „Freies Entdecken“ and also draw a road from the last waiting vehicle
  (or the bottom middle) to the key's item (`LaneControl.driveTo`).
- Everything is still once the vehicles wait: wheels turn only while driving, and the frame loop stops.
- The frame loop sets each driving vehicle's transform on its group itself; React draws the layer again only when a road
  grows or a vehicle starts, stops or honks, never once per frame, and a road (`LaneRoad`, memo) only when its points
  change – drawn every frame, the layer worked out every road's smooth path 60 times a second.
- Its prompt is `roadPrompts` in `phrases.ts`, in every language.

## Geräusch-Rätsel (idea B-02)

Mode `sound`, „🔊 Sounds“ in the row (English first and in every app language, „🔊 Geräusche“ in German, its texts in
`soundRiddle.ts`, a part of its own in `languageStatus.ts`). Only a sound plays – a dog barks, a digger rumbles – and the child taps who made it. The bubble at
the top shows a loudspeaker and nothing to read; a tap on it plays the sound again, after `REPEAT_PAUSE_MS` (meanwhile
it only ripples), and so does a key where the key badges are off. Every item with that sound is right (`needed: 1`);
after `HINT_AFTER_MS` or two misses a ring marks one and the sound comes once more.
- Only sounds a small child knows by ear are asked (`RIDDLE_SOUNDS`: animals, vehicles, a few things like the clock, the
  toilet and the kettle), never a synthesized pop, boing or chime. An item that only borrows such a sound (the fox and
  the seal barking like a dog, a washing machine on the digger's engine) goes on `BORROWED_SOUNDS`: it asks nothing, but
  counts as right where another item asks its sound. A new item with a sound of the list is either what a child
  pictures hearing it or goes on that list; every picture asks at least two sounds (`soundRiddle.test.ts`).
- Its sounds come from ElevenLabs (user decision, 21 November 2026), one recording per sound in `geraeusche/` (its
  README: prompt, cut, mono 44.1 kHz 64 kbit/s), made by a cloud session from `src/content/soundQueue.ts`. They are
  fetched **only while the mode is on** (user request): `riddleSounds.ts`, imported by `ScenePlay` alone, whose
  `loadRiddleSounds` is called only in the sound mode's start; the glob holds addresses, never the files. In the mode
  the items sound with them too (`playRiddleSound`), so the answer sounds like the question; a sound without its
  recording yet plays the usual one. The first sound waits for the page to lie still and for its recording (at most
  `RIDDLE_WAIT_MS`).

## „Hier bin ich!“ (idea B-15)

Where the child taps freely (explore and colour mode, never with a question, the torch or roads), nobody tapping a
picture for `HELLO_AFTER_MS` after it lies still makes one item rock gently on its foot twice (`HELLO_KEYFRAMES`,
moving the item's own layer about its foot like a bow at the end, never its group inside the svg), then every `HELLO_AGAIN_MS` another, at most `HELLO_TIMES` (`hello.ts`: animals
first, nearest to the middle first). The first tap or key ends it for the picture. It makes **its own sound softly**
(`softly(HELLO_VOLUME, …)` from `@/lib/sfx`, user decision, 21 November 2026), never a „Hallo!“ or any voice: the
pictures have none (see Rules); the bedtime picture waves without it. `hello.test.ts` checks it. Never make it repeat for ever, grow or glow: an invitation, not a task.

## The end of a picture (idea B-21)

Once everything is found (Entdecken, Ausmalen, Taschenlampe, Straßen; `curtainCall` in `ScenePlay.tsx`, the numbers
and the order in `curtainCall.ts`, `curtainCall.test.ts`): the light turns warm like an evening and stays so until
„Nochmal“ (`.scene-evening`, an HTML layer over the items whose opacity alone fades in, `mix-blend-mode: multiply` so
the drawing keeps its contrast), and everything found bows once, one after the other from left to right like actors at
the end of a play – silently, then one soft warm chord (`playEvening`) once the last has bowed, and only then the
trophy and the end's buttons (`curtainEndAt`). The bedtime picture goes dark instead (`goodNight`).
- A bow moves the item's own layer, its `SceneLayer` svg, with the Web Animations API about the item's foot
  (`layerPoint` turns the foot into the layer's pixels under `meet`), never the item's group inside its svg, which
  would paint that svg again in every frame. `bun run perf bilder` measures it („Ende: Abendlicht und Verbeugung“).
- All bows begin within a few seconds, however many things a picture has (`bowStep`), so the trophy comes after
  about six seconds at most; never one sound per bow, never everything dancing at once (the old party, user idea B-21),
  and nothing rising.

## Working on scenes

- **Every picture is a chunk of its own** (perf analysis, November 2026: all pictures in one chunk were 1.6 MB of code,
  downloaded and run before the menu or any single picture showed). The menu, the end's „Weiter“ and exit signs know a
  picture by its entry in `catalog.ts` (`SCENE_ENTRIES`: id, emoji, German title, `load`); the game gets the picture
  itself only from `loadScene` / `loadedScene`. `index.ts`'s `SCENES` imports them all and is only for the tests and the
  management page – never import it in the game (`scenes.test.ts` checks, and that both lists agree). Whatever
  another picture is needed for loads it ahead: a vehicle driving off loads the picture it drives to, the end the
  next picture for „Weiter“, and a visiting vehicle's own picture loads with the one it visits (`ScenesGame`).
- **A picture is a stack of svgs, one per item** (A-28, November 2026: with all items in one svg an old phone painted
  the whole airport again in every frame while a tapped item moved – busy 84–96 %, now 43–53 %): the background's svg
  (`scene-svg`) holds only the still background and its colouring copy; each item, what background taps bring out,
  the overlay and the marks have a `SceneLayer` of their own, all full-size with the picture's viewBox, so the stack
  looks exactly like one svg. An item's layer is a layer of the graphics card while it plays or drives (`moving`), not
  at the end, where dozens at once would fill an old phone's memory. Never put something that moves back into the
  background's svg (`layers.test.ts`), and since an item now lies in an svg of its own, its drawing must not rely on
  the background's ids or structure: a gradient, filter or clip path it uses is defined in its own drawing (the grey
  filter of colouring in is the one shared reference). Cropping an item's svg to its own box measured worse – don't.
  The background's own movements (`<Poke>`, the gust of wind) still repaint it whole; they are short and only on a tap.
- **The drawings are made once per picture** (code review, December 2026): every tap re-renders `ScenePlay` (a play
  starts and ends, an effect comes and goes), so the background, the overlay and each item's drawing are memoized
  elements (`background`, `overlay`, `arts`) – written as `<scene.Background />` or `<item.Art />` in its JSX, React
  went through about 2,600 svg elements of the airport again at each of them (`layers.test.ts`). A drawing inside a
  mark (the find question's `Thumbnail`, `KeyBadges`) is a `memo`, and an Art takes no props, so a memo always holds.
  `bun run perf bilder` measures the airport after changing what moves.
- **The scene fills the whole screen** (user feedback, November 2026: on a phone the picture stood in the middle with
  plain bands of colour left and right): every picture is drawn 1600 × 1000 and shown whole (`meet`), and the room a
  screen of another shape leaves beside it (phone on its side) or above and below it (tablet) shows the picture's own
  background, mirrored at its edges (`bleed.ts`, `MirroredEdges` in `ScenePlay.tsx`; the falling overlay too), in an svg
  of its own (`scene-mirrors`), so a `<Poke>` or the wind never paints the copies again (inside the background's svg
  the airport's taps were busy 57–61 % instead of 54–56 %, `bun run perf bilder`). Never
  zoom in to fill the screen: the items reach every edge of the picture, so some would be cut off. A tap there brings
  out what lives in that part (`spotAt` takes the nearest edge), colouring paints the point it mirrors
  (`intoPicture`), and the torch's light goes there too. A background draws nothing beyond its 1600 × 1000 that
  should be seen – it is clipped to the box, and its mirror takes that room.
- New picture or many new items: run `/neue-szene` (`.claude/skills/neue-szene/SKILL.md`); it has the full
  guide to depth, keys, drawing style, animations and the browser checks.
- Two of the hidden surprises are the app's mascots as a family (`MascotFamily` in `hideout.tsx`): the fox or bear
  child in front with its paws on the edge, its grown-up bigger behind it, both with the shared `MascotHead`. A new
  surprise with a fox or bear comes the same way, never a lone fox or bear child.
- Grown-ups in a role (the baker, the cashier, the teacher, the doctor, the forester) may be foxes or bears: `MascotFace`
  (`shared.tsx`) puts the shared head where the person's round head was (its middle and radius), drawn without a line,
  hats and glasses over it in the picture's coordinates, hands as paws in `MASCOT_COLORS`. Never draw a fox or bear
  head of its own here. In a picture whose wild animals include a fox (Wald), the one in a role is a bear, so the
  child doesn't take the forester for the fox of the wood (nor a fox among the farm's hens: the farmer is a bear).
  Mama, Papa, Oma and Opa next to a human child stay people.
- No fox or bear family stands or walks in a picture as decoration: families walking hand in hand (`WalkingFamily`,
  in Stadt, Strand, Spielplatz, Herbst, Winter, Ostern and the Kita garden) were taken out again (user feedback,
  November 2026) – children tapped them, thought they belonged to the game, and they only added things to look at.
  Fox and bear come into a picture only as what the picture already has: a grown-up in a role (above), a surprise a
  hideout lets out, a driver – never as one more figure of their own.
- Drivers and passengers are `Rider` (`shared.tsx`); most are the app's mascots (`animal="fox"` or `"bear"`, a cap sits
  small between the ears), some stay people. A new vehicle's driver is a fox or a bear more often than not, and a grown-up
  riding with a child sits beside it (`child`, smaller) – never a lone fox or bear child.
  Figures drawn by a scene's own helper take the shared head the same way: the Baustelle's cab `Driver` and Weltall's
  space `Helmet` have an `animal` prop (`lashes` for a woman), and a role's head is swapped for `MascotFace` with the
  role's hat as its `children` (the Strand's lifeguard) or kept over it (the Winterbaustelle's woolly hat). Where a wild
  fox lives in the picture (Winter, Winterbaustelle, Wald) the role-holder is a bear.
- `scenes.test.ts` checks every picture's data (unique ids, articles, tap sizes, chains, keys,
  plural grammar in questions, roads). `bun test` after every change to items.
- The mode labels for the row on `/bilder/` are `SCENE_MODES` in `settings.ts`, so their languages count for this game in
  `languageStatus.ts`; a new mode comes with its label written English first and translated into every app
  language at once, German included (root `CLAUDE.md`, user decision, 22 November 2026; `label` is a `Texts`, as
  „🔊 Sounds“, kept in the mode's own file so its part of the language status covers it), and a part there saying
  what it has. The row always stands in one line, never two, on every screen and in every language (user feedback,
  December 2026: on a phone it broke into two lines and pushed the pictures down): it is `one-line` with `useOneLine`
  (`src/lib/oneLine.ts`), which shrinks its font, gaps and paddings alike until it fits, down to `MIN_ROW_FIT`, and
  only past that (a phone held upright) lets it scroll sideways – never `flex-wrap` back on. Every way to play always
  shows its words: smaller words, never an emoji alone for the ways not chosen (user decision, December 2026, after a
  version that hid them on narrow phones; `oneLine.test.ts`). So keep labels short („Straße malen“ is „🛣️ Straßen“):
  German, the longest, is about 0.8 of its size at 844 × 390 and about 0.55 at 640 × 360. After adding a mode or
  changing a label, check the row at 640 × 360 and 844 × 390 in German, Russian and Spanish.
- `ScenePlay.tsx` is the engine and is shared by every picture (sounds in `sounds.ts`, the marks drawn over a picture in `marks.tsx`): keep scene-specific things in the
  scene's folder and its CSS, and prefix CSS classes and SVG ids by the scene (CSS is global).
- Music is the background song of all games (`src/lib/backgroundMusic.ts`, played once for the whole app by
  `BackgroundMusic`, switched on the home page), so it goes on when the child follows a vehicle into another picture.
  Not in Gute Nacht (`bedtime`, `useNoBackgroundMusic`), which could get a lullaby of its own.

## Languages (German, Russian, English, Chinese, Hindi, Spanish, Arabic)

The pictures speak the app language (chosen on the home page, `src/lib/language.ts`). Rules:
- An item's words live in two places: German in the scene's item (`name`, `sentences`, chains), every other
  language in the scene folder's `ru.ts`, `en.ts`, `zh.ts`, `hi.ts`, `es.ts`, `ar.ts` (`SceneTranslation`: description,
  items by id with name, sentences, `gender`/`plural`, chain sentences in order), listed in
  `src/content/texts/texts-<lang>-scenes.ts` (the part „scenes“, loaded only with `/bilder/` and its pictures through
  `withTexts`; `translations.ts` fills `SCENE_TRANSLATIONS`). A picture's title stands apart in `titles.<lang>.ts`
  (`SCENE_TITLES`), in the language's chunk before the first screen, since the menu search, the trophies and „Weiter“
  name pictures outside `/bilder/` (`sceneTitle` in `catalog.ts`); `scenes.test.ts` checks both agree. New items and sentences are written English first and translated into every app language, German included, in the
  same commit (root `CLAUDE.md`, user decision, 22 November 2026): the pictures so far are German first, so the first English-first one teaches the scene data and
  `sceneLanguage` a scene's first language, with a test (`/neue-szene`) – never by writing it German first after all.
  A changed line of a German-first picture is changed in its German; when a German
  line's meaning changes, translate it again in the same commit. A picture plays in a language only when its translation covers
  every item and chain step, otherwise entirely in German, voice and keys included (`sceneLanguage` in
  `localize.ts`), never mixed; mark such a gap in `src/content/ideas/languageStatus.ts`.
- The grammar contract of a translated name (`scenes.test.ts` checks it, and that ru/zh/hi/ar lines have no Latin letters):
  - ru: no article; `gender` ("m"/"f"/"n") or `plural`, never both.
  - en: no article, lower case (a proper name, every word in capitals – Santa Claus –, gets no „the“); `plural` where plural; no gender.
  - zh: bare noun, no measure word; neither gender nor plural.
  - es: no article; always `gender` "m"/"f", plurals too (`plural`). The engine adds el/la/los/las (el agua).
  - hi: always `gender` "m"/"f", plurals too. The name never stands before a postposition (के, में, से) in
    `phrases.ts`, since that would change its form (घोड़ा → घोड़े).
  - ar: with its article ال (on the second word of a construct: سيارة الإطفاء); always `gender`, plurals too: a plural
    of things or animals is "f" (it takes feminine singular agreement), a plural of people "m" (masculine plural).
- Grammar follows the translation, never the German: an item can be plural in a translation and not in German
  (санки, часы) and the other way round. `localize.ts` (`localizeScene`, `localizeItem`) gives ScenePlay,
  the menu and guests from other pictures the scene in the app language, German where the translation is missing or incomplete.
- Every sentence the engine builds itself (prompts, praise, the end, find and trait questions, wrong taps,
  vehicles driving between pictures, labels) is in `phrases.ts`, one block per language; never put a
  German sentence into `ScenePlay.tsx` or `quests.ts`. Adjectives and verbs agree with the item's gender/plural
  (Russian `agree`, `esAgree`, `hiAgree`, `arAgree`); nothing said to the child depends on it being a boy or a girl
  (Arabic says „let's“, هيّا, instead of an imperative). Start-screen texts are inline with `t({ de, ru, en, … })` in
  `ScenesGame.tsx`; the surprises in a hideout have `found` in every language.
- Keys mode (`keys.ts`): an item wants the first letter of its whole
  translated name (put the noun first in a translation where you can), typed at its place on any keyboard
  (`pressedKey`), so a German keyboard types every language. Russian: the Cyrillic letters (`RUSSIAN_SCENE_KEYS`,
  `cyrillicLetterOf`). Hindi: the InScript letters without Shift (`HINDI_SCENE_KEYS`, `devanagariLetterOf`); a
  letter on Shift (ख, घ, भ) counts as the letter on the same key without it, so a toddler never needs Shift.
  Arabic: the 28 letters (`ARABIC_SCENE_KEYS`, `arabicLetterOf`), the first letter after ال, forms as their letter
  (أ → ا). English and Spanish: Latin keys, accents dropped (ñ → N). Chinese: the German keys, by the German name.
  The Latin `key` wishes count only in German and Chinese.

## Rules

- **The pictures answer with their sounds, not with a voice** (user decision, November 2026): the sounds fit well, and
  the sentences (`sentences`, chains, find and trait questions, praise) are never recorded with ElevenLabs. They stay
  in the data (and on `/management/`'s voice list, marked 🅿️ parked, `parked` in `src/content/voiceLines.ts`), and
  Lebendige Bilder stays out of `RECORDED_GAMES` (`voiceLines.test.ts` checks): no `bun run voice make` picks them up.
  Should they ever be recorded, then only what people in the picture say themselves („Hallo, hier ist der Kinderarzt!“),
  never the narration – and only when the user orders exactly that for Lebendige Bilder.
- The picture keeps its count of what was found: „⭐ found/all“ (`scene-goal`) and the stars in Suchen (`find-stars`).
  Grown-ups need both (user decision, November 2026), though other games lost their stars; never remove them.
- No options for grown-ups on a picture: what the start screen once offered (counting to an end, vehicles
  driving into other pictures, hints in Fragen, the picture moving by itself, how the picture is set off, what
  is said) is fixed – the end, the vehicles and the hints are always on, the picture never moves by itself.
  The only choice is the mode, in the row on `/bilder/`; don't bring back a ⚙️ or ℹ️ for a picture, and put
  something a grown-up must switch while playing (like ⌨️) small into a corner of the picture.
- Every tap on a picture brings something to life, never only a ripple: on an item its animation, on the
  background a `<Poke>` thing or what lives in that part of the picture (`spots`, covering the whole picture,
  `scenes.test.ts`). A new picture or a new background drawing gets both; pick what a toddler expects there
  (a crab from sand, not from a kitchen floor), and keep bedtime pictures calm (fireflies, stars).
- One way of finding at a time: a mode with its own way to find things (the torch light) shows no key badges and no ⌨️,
  since letters in the picture would give away what the light is for; its keys still do something (move the light).
- Find mode asks without words on screen: the bubble shows only the item (the question is the bubble's
  `aria-label`; nothing says it, see the first rule), small enough to leave the picture free, and makes itself seen by a glow that grows and
  shrinks three times when a new question comes, then stands still.
- **The question's bubble never covers what is asked for** (user feedback, December 2026: the searched thing lay under
  its own picture): it stands at the top in the middle, and where an answer lies there it steps aside along the top edge,
  then to the bottom edge, then anywhere free (`bubblePlace.ts`, its glow and growing counted in, measured anew when the
  screen changes). `bubblePlace.test.ts` checks every picture's every thing in Suchen and Geräusche on six screens: a new
  item, a bigger bubble or another thing laid over the picture while the child searches must keep that so. A written
  question is small on a phone on its side for the same reason; one with many answers may still have no free place there,
  and then covers as little as it can.
- Answers are judged generously, never only by the tags: for a colour question every item with a visible part
  in that colour is right (`coloursIn` reads the colours from the drawing, `colourName` decides what a child would
  call red, yellow, green or blue – `colourParts.test.ts`), praised with „Da ist Rot!“ instead of „Der Bus ist rot!“.
  `traits` still tag what is not drawn as a colour (flies, wheels, animal, big, small) and the items that are all
  or mostly one colour; a new kind of question needs the same care, so a child who taps something that partly fits
  is never told otherwise.
