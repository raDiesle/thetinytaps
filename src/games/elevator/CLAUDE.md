# Kleine Abenteuer

Route `/kleine-abenteuer/` (the old `/aufzug/` redirects there) · ideas N-37 and area G („Kleine Abenteuer“), in „Lebendige Welten“. Was called „Spaß im Aufzug“; the folder, the code names (`Elevator…`) and the settings key `tinytaps.elevator.v2` keep the old name so saved settings and other branches still fit.

Picture adventures of a few minutes for 2–3-year-olds. Three kinds, picked on the start screen, where the cards stand in groups on pale frames with the group's name once above them („🎬 Filme“, „🛗 Aufzug“, „🚶 Laufen“ – in that order, the films first, user requests, 3 and 10 December 2026: the `kind` of `GameMode`, which `GameShell` groups by – every trail level is „Laufen“, also one on the water like „Das Floß“: no group of its own for one level, a „🛶 Paddeln“ group was removed; the start screen lists them in `CARDS` order, `catalog.ts`); at the end the ✕ goes back to the start screen, „Nochmal“ plays the same one again and „Weiter“ (any key too) goes on to the next in `CARDS` order, after the last back to the first (`cards.tsx`, the shared `GameEnd`):

## Loading

- **Every level is a chunk of its own, loaded only when it is played** (November 2026: all 20 in the start screen's chunk
  were 591 KB of code, 166 KB gzip, fetched before the cards showed). `catalog.ts` holds what the start screen,
  the address and „Weiter“ need – id, emoji, title, kind (`CARDS`) – and loads a card's code when its card is pressed
  (`GameShell prepare`) or it is played (`Played` in `ElevatorGame.tsx`, read as `use(loadCard(card))`
  under `Suspense` with the loading paper). The three lift stories share one chunk (`ElevatorPlay.tsx` with the house and
  rooms), each trail level and each film is its own, with its player shared. Only the end (`StoryEnd`) fetches ahead, the
  next card „Weiter“ starts – never on the start screen, nothing in the idle (user decision: load only what the child
  picked). The start screen, `cards.tsx` and the catalog never import a level, a player or the lists of all of them
  (`STORIES`, `TRAIL_LEVELS`, `FILMS`, which only tests and tools read), and `voice.ts` or another shared module never
  imports `content.ts`; `catalog.test.ts` checks it. A new level gets its card in `CARDS`.

## Lift stories (`content.ts`, `ElevatorPlay.tsx`)

Picture stories of about two minutes in a house in cross-section with four floors and a lift. A thought bubble above the child shows what it needs next (the same drawing as the thing in the room), and the child rides the lift to that floor – big buttons 1–4 right of the house, a tap on the room, or the number keys and arrows. Nothing in the room is outlined or marked while the child rides there. A wrong floor: the child looks out and shakes its head (pose `shake`: the face slides from side to side so the head seems to turn, with swish lines, frowning brows and pressed lips), a light runs along the outline of the bubble and the right room starts to glow; after a while without a tap the same happens again. In the room the moves happen by themselves. There is no action button: only a move that matters for the story and can clearly be seen is wished for in the bubble, just like a floor, and the number of the floor the child is on lights up to be pressed again (or a tap on the room or the child) – cracking the two eggs, the mixer, each pancake, flushing the toilet, tidying the blocks, putting the boat into the puddle. Another number then: the child shakes its head („Erst hier!“). Three stories (`content.ts`): „Pfannkuchen“ (hungry: chef's hat, eggs from the fridge in the cellar, batter and pancakes in the kitchen, fetch the little brother, his juice, eat together on the roof terrace), „Gute Nacht“ (bath, pyjama, warm milk, brushing teeth, teddy, bed – the house goes dark) and „Pfützen“ (rain: boots, raincoat, umbrella, rain hat, paper boat, jump in the garden puddles until the rainbow comes). The children with their poses and clothes and the thought bubble are in `kid.tsx`, the things in `things.tsx`, the ten rooms in `rooms.tsx`, house, lift and floor buttons in `house.tsx`, sizes in `layout.ts`; the story runs as a script of waits in `ElevatorPlay.tsx`. All drawn in SVG, no emojis, nothing to read.

**The house fills the screen** (user request, November 2026): the chimney's top is the picture's top, the roof is low,
and no sky stands beside or above the house. The svg covers the whole page inside the book's paper margin
(`.el-svg`), `ElevatorPlay` measures its shape and `roomWidthFor` makes the rooms as wide as that shape needs
(never narrower than drawn, `DESIGN_ROOM_W`). The rooms are still drawn in design units (40 to 1040): `rx` of
`useLayout()` spreads a design x over the real width, and a room's things stand in **groups** that move together with
`<At x={group}>` (a translate, never a stretch – things keep their size and only stand further apart; walls, stripes,
boards and railings are drawn over the real `W` of `useRoom()`). The children keep design x too: `KID_ZONES` in
`rooms.tsx` says which group a spot belongs to, so a child moves with the thing it uses. A new thing in a room goes into
a group (or a group of its own with its zone), and a new spot lies in the zone of the group it uses –
`layout.test.ts` fails on a spot far from its group. A thought bubble on the top floor slides down beside the child
rather than leave the picture (`bubbleShift`).

## Trail adventures („Weg-Abenteuer“, `trail/`)

A long world seen from the side that scrolls along with the child, a goal that goes away, a backpack of three things, obstacles, friends, forks and stairs: `trail/` holds the level format, the engine (`trail/TrailPlay.tsx`), its layers and one drawing per level.
How it plays, how it is built and the „Levels so far“ are in `trail/CLAUDE.md` – read it before touching that part; the rules for every story below apply there too.

## Films („🎬 Filme“, `film/`, G-14)

Stories told like television, from place to place with a cut in between, with taps, choices as cards, a strip of scenes and a pause: `film/` holds the film format, the engine (`film/FilmPlay.tsx`) and one file per film.
How it plays, the „Films so far“, the „Rules for films“ and how a new film comes in English first are in `film/CLAUDE.md` – read it before touching that part; the rules for every story below apply there too.

## Languages (German, English, Chinese, Hindi, Spanish, Arabic, Russian)

The game follows the app language chosen on the home page (`useAppLanguage`). The stories, levels and films stay written in German (`content.ts`, `trail/levels.ts`, `film/`); `en.ts`, `zh.ts`, `hi.ts`, `es.ts`, `ar.ts` and `ru.ts` are the phrasebooks – every spoken sentence and every story/level/film title, keyed by its German text, or by its English text for a film written English first, whose German is in `de.ts` – and `phrases.ts` (`PHRASEBOOKS`) looks a sentence up (`spokenIn` for speech, `titleIn` for titles). Every sentence is said from its ElevenLabs recording (Tapsi's voice, October 2026): `sayIn(german, language)` in `voice.ts` plays `stimme/<hash>.mp3` or `stimme/<language>/<language>-<hash>.mp3`; a sentence the language has no recording of is said from its English recording (`english` of `spokenIn`), never the German one, and where there is none by the browser's voice below; a level or film not yet translated has German text and speaks it with the browser's voice only. A sentence with no recording yet is said by the browser's voice in the language it is in (`speechLang` of `spokenIn`), since the voice tells the story. A story, level or film fetches only its own lines as it starts (`storyLines` in `content.ts`, `trailLines`, `filmLines` in `voice.ts`; a film only up to its next choice, then the way picked), never all of the game's, and holds its first line until it is there (`linesReady`, with the paw track meanwhile). Its lines in every language come from `src/content/recordedLines.ts` (the stories, trail levels and films as listed in `src/content/voiceLines.ts`); after new or translated sentences, `bun run voice make --only kleine-abenteuer` records what is missing, only when the user asks. Small texts of the start screen and labels (`Stock 1`, `Los`, the key note) are inline `t({ de, en, zh, hi, es, ar, ru })`.
- New and changed sentences and titles of the older German-first games come in German; **a new film comes in English first** (see above). Their lines in the phrasebooks are written in the same commit, in every app language (user decision, 22 November 2026). A level or story is translated whole or not at all: one whose title has no line in the app language is said all in German (`voice` in `TrailPlay.tsx`), shared lines like „Ab in den Rucksack!“ too, so a level never mixes two languages; `phrases.test.ts` checks a language's sentences per story, level and film, only where it has the title. When you change a German sentence that has translations, update those lines with it: `phrases.test.ts` fails on a left-over one, on a sentence missing in a language translated so far, and on Latin letters in Russian, Chinese, Hindi or Arabic. One German sentence has one line per language, so where the same German line is used for things of different gender, keep the translation gender-free („Берём с собой.“, „Let's take it along.“, „نأخذ هذا معنا.“).
- For the child: short, present tense, nothing that depends on the child being a boy or a girl – Russian „ты“/„мы“ without past-tense or adjective forms („Я хочу спать“, not „Я устал“), Spanish (Latin American) „Tengo sueño“, not „Estoy cansado“, Hindi „मुझे …“, requests or „let's“, Arabic noun phrases or „we“, never a command. Sound words as the language writes them („Кря-кря“, „Quack“, „嘎嘎“). An emergency number is said only where one number fits the language's countries (the fire film's call: 112 in Russian and Hindi, 119 in Chinese; English, Spanish and Arabic just say hello to the fire brigade) – a child must never learn a wrong one. Bello the dog is „Buddy“ / „豆豆“ / „शेरू“ / „Toby“ / „بيلو“ in English, Chinese, Hindi, Spanish and Arabic.

## Rules for every story (from feedback; follow them in new stories and trail levels too)

- **The child is a boy or a girl, as chosen on the home page** (👦 / 👧, F-01–F-03): draw it with `useHero()` from
  `kid.tsx`, never a fixed `Look` – also as a head alone (bath, bed, worries, the fire engine's crew). The girl has two
  pigtails with yellow bands and her own shirt and trousers; size, poses and outfits are the same, so a new pose or
  outfit must look right on both. The brother stays a boy. The cards' pictures come twice too (`vorschau/` and
  `vorschau-maedchen/`, F-06): after changing what a card shows, run `bun run previews kleine-abenteuer` for both.
- **The end is the goal answering, calmly** (G-33, A-30): what the story was about answers in the picture – the kite
  flies, the castle stands, the house goes dark for the night – and the children wave once, slowly (pose `wave`, the
  goodbye of G-31: a few sways, then the hand rests raised), never a cheer bouncing on until the end's buttons come.
  The lift stories' children wave where the story ends, the trail's child waves once its goal has landed (not with a
  kite's or balloon's string in its hand), and a film's last page shows „The End“ fading in once over the picture's
  top in the book's serif italics, in the app language (`fm-the-end`). Nothing rises, blinks or rains there.
- **The first thing in a room happens by itself.** Getting out of the lift, the child does the first move on its own (puts the hat on, opens the fridge, sits down) – the ride was the child's tap. A step whose whole point is one move needs no tap at all.
- **Only ask for moves that matter.** A move in the room is wished for (a task with `wish`) only when it really belongs to what the child is doing and can clearly be seen: cracking eggs, pouring a pancake, flushing, tidying. Waving, chewing, blowing, putting on, looking in the mirror are only shown – they do themselves. No wish while the child is hidden in the tub or the bed (`content.test.ts`).
- **A move in the room is asked like a floor.** The bubble shows the thing, and the number of the floor the child is on lights up to be pressed again – no extra action button in the lift stories (the trails keep theirs).
- **At most two presses in a row**, and several only where the child can count what each one does: two eggs, one press per pancake. Between runs something happens by itself (a task without `wish`, a `wait`, or a walk to a new `spot`). `content.test.ts` checks this.
- **Nothing in a room is framed.** No outline, dashed line or ring marks where the thing of the bubble stands (a dashed outline was tried and removed at the parent's wish): the bubble shows the thing, and after a wrong floor the right room glows. Nothing else is pointed at; in the room only the floor buttons light up.
- **A bubble picture shows the action, not only things.** „Jump into puddles“ is the child in boots in mid-air over a splashing puddle – a cloud over a flat puddle didn't say what it is about. A child drawn inside a picture keeps still (`el-pic-kid`).
- **Only wish for what can be seen.** The thing in the bubble stands visibly in its room – nothing in a cupboard, nothing to find in a second place, no trip to fetch something forgotten.
- **Things stand out from their room.** A thing to use has a colour (and a dark outline) that differs from the wall, worktop or furniture behind it – no blue bowl in front of blue cupboards, no white bag on white tiles.
- **Show what happens, with solid things.** What goes into a bowl, a pot or a puddle stays visible – in its opening, seen a little from above (the yolks, the milk, the flour heap, the mixer in the batter) – never through a see-through side: a glass bowl you could see through looked wrong and was made solid.
- **The thought bubble pops up once per wish.** Reminders don't pop it again; a light runs along its outline instead.
- **The bag is a backpack you can see working.** The child carries it on its back, and the one on the screen looks the same, open, with the things standing in it. Nothing jumps straight between the world and the corner: a thing goes into the child's hand, up high, over the shoulder into the backpack, and only then drops into the one on the screen – and comes out the same way back.
- **Things fit together.** What an animal wants is what it really eats or plays with (a dog a bone or a ball, a horse a carrot, ducks bread), and the thing comes from a place where it belongs: a dog wanting a pretzel from the bakery made no sense.
- **The button shows what it does before it is pressed** (trails): footprints to the child's ghost, the thing on the button. A press must never be a surprise.
- **Reminders show the next step, never the end goal** (trails). The goal far away doesn't help a 2-year-old waiting at a station; the button jumps and the footprints and the ghost come again. The goal is in the bubble only when it goes away.
- **A thing to pick up is clearly marked** (trails): a dashed yellow ring round it in the world, and the same ring round its pale picture in the backpack, where it will go.
- **Say why a thing helps** (trails): every obstacle has a `why` bubble – the creature thinks of the thing it wants (hungry ducks of bread), or the child of what would happen without it (it gets wet, it falls into the water, it can't see). The type requires it; `levels.test.ts` checks a creature's bubble is on the screen next to the child.
- **What the child sees it should give, it can tap to give** (trails): a creature's `why` bubble shows the thing it wants, so a tap on the bubble gives it, like a tap on the thing in the backpack. Where a picture points at one choice, tapping that picture makes the choice too, never only a hint.
- **A friend replaces a thing, never sits next to it.** Where a friend does a job, no thing in the backpack does the same job (the dog digs the ball out, so the level has no shovel any more): exactly one choice fits.
- **Animals move the way they look, and away from danger.** A creature drawn looking left that moves right is
  mirrored first (ducklings swimming backwards looked wrong), and nothing heads for a waterfall, a road or an edge
  when it leaves: the duck family goes up the far bank, not towards the falls.
- **What is used, is seen doing its job.** Food is eaten where it lies, bite by bite, never left lying untouched (bread just floating in the pond made no sense); a plank lies over the gap, the lantern lights the tunnel.
- **Bag and button are easy to find and reach, and never cover the play.** Both along the screen's bottom edge, not the picture's, the button right next to the bag on the left, on every screen (phone, tablet, computer); the child walks above them, so the world moves up and the sky gives way – never let them cover the child or the way (they once stood beside the child's feet). The bag is plainly the child's backpack (its red body, handle and lid are the frame) and plainly holds three things: three pockets, each a button to take its thing out, lit while the child picks. Key hints are small and on the pockets, under the things.
- **A tap must do something worth a tap** (trails). The button never lights up just to walk on: to an obstacle or a fork the child walks by itself, stairs are one tap. A station that only walks needs no tap.
- **A tap is never lost** (trails). Tapped while something is still going on, the next walk goes on by itself after the footprints have shown for a moment – a child shouldn't have to wait for the button and tap again.

## What the parent wants next (read before making a level)

New levels of this game should be **trail adventures**, not more lift stories (keep the lift stories as they are):
- Point-and-click like Monkey Island, but for a 2-year-old: one tap does one thing, no inventory juggling.
- Anywhere, not only a house: stairs, nature, street, beach, snow, forest, water … A world that scrolls sideways (or up, for stairs and towers) is the default.
- The Disney-style bag: up to three things; at an obstacle the child is asked what to use (bag opens, voice asks), taps one, and the child uses it automatically. Mix in a thing that is not needed yet, so there is a real choice; every wrong try is funny, never an error.
- **No text anywhere the child looks: the child can't read.** Pictures, movement, sounds and the (optional) voice only. Titles exist only for the parents' start screen and screen readers.
- Shape of a level: a goal goes away at the start → 8–12 stations (pickups, obstacles, one climb) → the goal comes back → a small party. About 3–5 minutes.
- Make a new level with the skill `/neues-abenteuer` (`.claude/skills/neues-abenteuer/SKILL.md`).
- Ideas for further levels and mechanics are in `src/content/ideas/g-little-adventures.ts`, area „G“ (G-02 onward). Mark them done there when built.
