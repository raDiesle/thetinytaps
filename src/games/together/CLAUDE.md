# Was gehört zusammen?

Route `/zusammen/`, in the Zuordnen book. Ideas Z-03 („Was gehört zusammen?“, things of the day) and Z-13 („Wer braucht
das?“, helpers and their tools), built as one game (user decision, November 2026).

One flowing game, like Was gehört zum Tier?: its card plays at once (`startMode`), with no start screen, no cards and no
`level` row; ✕ goes back to the table of contents. ◀ bottom left shows the round before again, as it was dealt
(`StepBack`, the rounds kept by turn in `TogetherRounds`; going on after it plays the rounds already dealt). Two kinds of rounds take turns (`KIND_ORDER` in `levels.ts`):
1. Dinge aus dem Alltag (Z-03): a thing stands in its place – the toothbrush in the bathroom, the door in a house
   front – and the child taps what belongs to it (toothpaste, key …).
2. Helfer und ihr Werkzeug (Z-13): a fox or bear grown-up stands in its role and place – the fire fox by the burning
   shed, the bear hairdresser by mirror and chair, the fox postman by the letter box – and the child taps the tool.

Each round begins with its **wish** (Z-25, `wish` on every pair): the voice says what the one above wants to do or what
is the matter, never the thing it needs – „Die Feuerwehr will das Feuer löschen.“, „Die Blume hat Durst.“, „Die Tür ist
zu. Wir wollen rein.“ – so the child thinks what it is for. In every language it is the question
(`TogetherTexts.question`), said when the round comes, after a wrong pick and on a tap on the picture, and it stands as
the line under the picture for grown-ups (`RoundTopic.tsx`). Each choice has its name small below it. The child taps a
choice (with a mouse it may also drag its partner up onto the picture, user request, November 2026). The right one flies up into the picture and the two set to
work (`.working`, `WORK_MS`). A wrong pick stays still on its plate, and the one it belongs to peeks up over its plate
(`.tg-owner`) – never shown as wrong – and stays there long enough to be looked at while the voice says whom it belongs
to (`WRONG_MS`, 3.5 s; user feedback, December 2026: at 1.4 s it was gone before a child saw it). Never shorten it to
a flash again; its peek takes its length from `WRONG_MS` (`--peek`).

## The pairs

Each pair belongs to a **topic** (`topics.ts`: Im Bad, Küche & Essen, Zu Hause, Anziehen, Kita & Schule, Spielen, Garten, Wetter,
Unterwegs, Feste – things of the day; Berufe, Bauen & Reparieren, Fahrzeuge, Arzt & Krankenhaus, Feuerwehr, Polizei &
Rettung, Laden, Café & Küche, Bauernhof & Wald, Musik & Bühne, Sport, Märchen & Abenteuer – helpers), so grown-ups may
one day choose topics behind ⚙️. Helpers are split by place on purpose: since the wrong choices come from other topics
first, helpers of one place (the builder's bricks, the crane driver's crane) are rarely dealt together. There are three sorts:
- **Handmade** (`HANDMADE` in `pairs.tsx`, nine: Zahnbürste, Tür, Topf, Blume, Papier, Feuerwehr, Ärztin, Bäcker,
  Friseurin): drawn layer by layer with motions of their own in `together.css` (`.pair-<id>`), translated in
  `content.<lang>.ts`. Drawn in their old 200 × 200 units and moved into the middle of the wide box
  (`handmade`), on a backdrop.
- **Painted** (`painted/<topic>.ts`, `PaintedPair`, user decision, November 2026 – the way new pairs are made): two
  pictures of ONE scene painted with Gemini, the first showing what waits for its partner, the second the very same
  scene with the partner at work, fading in over the first as the partner lands (`PairPicture`'s `live`, `.tg-framed`
  in `together.css`). A pair is written as plain data with its prompts (`before`, `after`, in English) and plays only
  once its pictures are made (`fromPainted`, `framesOf` in `frames.ts`); `picturePrompts.ts` puts the rest into the
  picture queue, as cheap as it gets (user feedback, November 2026: the first 14 pairs went out one picture per
  request and cost twice what they had to): a pair's two frames are **one** request, drawn one under the other with
  the fox and bear families as reference and cut apart (`framesJob`, `panels`), and the painted partners share 2x2
  sheets, drawn from their own words with no reference; all of it goes out in one batch (`bun run image queue
  --make`), never pair by pair. `content.test.ts` fails on a picture drawn alone or a partner with a reference. Check
  each pair before and after side by side (`bun run frames` too), mark it `made`, and redraw what isn't clear: a pair
  whose two frames drift apart is redrawn as one request again, and only if that fails twice its second frame alone
  from the first (`fromFirst` on the pair keeps the first and queues `secondFrameJob`, `alone: "second frame"`; 17 pairs
  needed it in November 2026, the test keeps it under a fifth).
- **Scenes** (`scenes/<topic>.ts`, about 220, the older emoji scenes, `SceneSpec` and `fromScene` in `scene.tsx`): written as data – a backdrop, the thing
  as a big emoji (or, for a helper, the fox or bear in its outfit, `Helper.tsx`, with what it works on), a few small
  emoji round it for context (`props`), the partner, and one of a few shared motions (`Act`: onto, into, beside, rub,
  pour, tap, turn, light, hold; `.act-<act>` in `together.css`). A helper's tool lands in its paw first and is carried
  to the thing (`--from-x`, `--t`); then the thing hops, then the helper.

The picture is a wide box, 300 × 200 (`BOX_W`, `BOX_H`), as big as the room above allows; on a phone on its side it
stands at the left, as tall as the screen, and the choices beside it two to a row. **Backdrops** (`backdrops/`, one
file each for home, outside and places of work) tell where a thing or helper is: drawn once, still, paler than what
stands in front, the middle kept quiet, no people, no words and never a thing that could be an answer (rules at the
top of `backdrops/index.ts`). A new scene picks a backdrop that tells its place; a new place gets a backdrop there.

While developing, a `DevTag` at the bottom right names the pair on screen (`C07`: its topic's letter and its place in the topic, plus the id), and `?pair=<id>` shows that pair first and `?level=N` starts on difficulty step N.

**Difficulty** (`TOGETHER_LEVELS`, `dealRound` in `levels.ts`): 2, 3, 3, 4, 4 things to choose from, with the step rule
of Schatten finden (`nextLevel` in `src/lib/rounds.ts`), always found by the game itself. Every visit begins on the first step. Every six rounds count as a game for the
play-time limit (`gameEnded`, `countGame`). A thing comes again only after all of its kind (`useDeck`, also there).

## Rules

### Painted pairs (user feedback from the review of the emoji scenes, November 2026)

- **The first picture plainly lacks the partner, and shows nothing else that would do its job.** No cake that already
  has candles, no letter box with a letter in it, no present that already has its bow, no building site where the
  bricks already lie ready. Whoever is there shows it waits: a fox or bear empty-pawed, unsure or searching, looking
  at what is missing – feelings only in faces and poses, never a „?“ or other sign floating in the air. Write the face
  („brows raised, mouth a small o“), never „puzzled“ or „confused“: Gemini drew a „?“ over the head for that word in a
  quarter of 166 pairs, whatever else the prompt said (review, November 2026).
- **The second picture is the very same scene a moment later**: the partner in use (the candles burning on the cake,
  the brush down in the chimney held by its rope, the reindeer pulling the sleigh) and everyone glad to have it.
  Nothing else changes. A partner that is merely there, lying beside someone with empty paws, is no answer: the
  prompt says who holds it and what it does. The partner comes to whoever waits, never the other way round: nobody
  moves to another place between the frames (into a cockpit, up a cliff), since Gemini then draws them twice, at the old
  place and the new – the rescue pilot climbing into her helicopter came out doubled three times, and stands beside it
  on its landing pad now (November 2026).
- **The thing lacks the partner, never the other way round**: the juicer waits for its orange, not the orange for its
  juice; the fire pit with its stacked wood waits for the fire, not the fire for wood.
- **A helper needs a tool, vehicle, animal or instrument to do its job – never what it hands out or makes** (Father
  Christmas needs his reindeer, not a present; the pastry cook a piping bag, not a cake), and never a thing every child
  has at home (the dentist needs her mouth mirror, not a toothbrush).
- **The place is plain at a glance**: a building site behind its barrier with a half-built wall, a lifeguard tower on
  the beach, a mine with its cart on rails, a kitten up a tree for the fire engine's ladder. Name the few things that
  tell the place in `before`, nothing more.
- **Only partners that look one way**: a thing a child knows by one look (a carrot, a key, a life ring), never one that
  looks very different from home to home (a charging cable was removed). Emblems on things (a shield, a flag, a coat, a vehicle)
  are neutral – a star, a paw, stripes – never a religious or national sign, since children in every app language play
  it (the knight's shield had a cross and was redrawn with a star, a rescue helicopter came with a Swiss cross; November
  2026) – say so in the words of anything that often carries one.
- **The partner on its plate looks like the partner in the second picture**: its emoji only where Apple's emoji
  matches it (🍊, 🦌, 🥕), else a `part` whose words describe it as the second frame shows it (Apple's 🕯️ stands on a
  metal dish – birthday candles don't); check the plate against the frame and redraw the part where they differ.
- **Review every made pair before marking it `made`**, frame by frame and the plate on grey (a contact sheet of
  before | after | plate; subagents can share the looking): of the first 166 drawn as one request each, 70 needed
  their frames again (a character or the partner twice in the second, the partner already somewhere in the first, a
  „?“, a drawn frame, a changed framing) and 77 their plate (white frame lines, a coloured panel left behind, cut off at
  its cell's edge – the sheet prompt for cut-outs was wrong then). `TWO_FRAMES` in `picturePrompts.ts` now says each
  of these per panel; a fault that comes back often goes there, not into each pair's words. Delete what fails and let
  `made` say what is left (`true`, `"frames"`, `"part"`): the queue then draws only the rest. Small motion strokes
  pass; a „?“, stars, sparkles, glow rays, hearts or letters in the picture, or on a uniform, fail (the second frame is
  the answer, and nothing floats up after an answer). Of the 92 redrawn on shared sheets, 33 pairs and 12 plates failed
  again, most because someone moved to a new place (now a rule above) or the framing drifted.
- One plain scene, the main thing big in the middle, a few things that tell the place, and only the characters named,
  each once (`CAST` in `picturePrompts.ts` says so to Gemini). Fox and bear take turns; a helper is a fox or bear
  grown-up in its role, children are fox or bear children, and everyone wears clothes. Things and children stay as the
  rules for all pairs below say (exactly one choice fits, `alsoFits` both ways, partner names unique within a kind).
  A character meant to be seen whole is told how small it is and where its edges lie („helmet well below the top
  edge, both feet well above the bottom edge“): „seen whole from her helmet to her feet“ alone came back cut off at the
  hips (the cyclist, November 2026).

### All pairs

- The one option is „Was drankommt“ („Gemischt“ or exactly one kind, `settings.kinds` – never a mix of some), shown
  right in the top right corner while playing as the shared paper note of words (`CornerChoices`, as in Was gehört zum
  Tier?) – no ⚙️ to hold, no panel popping up, no signs before the kinds' names (user request, November 2026). One kind
  chosen comes at once, a round of the other kind on screen giving way to it; „Gemischt“ lets the round play on. There
  is no „Schwierigkeit“ any more: the game always finds it itself (`content.test.ts`). No other options.
- A finger picks a choice the moment it touches it, never dragging it (user feedback, November 2026, for every game: a
  child's finger moves a little while it taps, and its tap became a drag that picked nothing; `mayDrag`,
  `touchPicks.test.ts`). Only a mouse may drag the partner onto the picture, and so a mouse's press picks on release:
  let go on its own plate without having left it, or anywhere near the picture, it picks; let go elsewhere, the partner
  slides back onto its plate and nothing is picked. The finger is followed on the window,
  since a tap just beside a plate is handed to it by `tapTargets` while the finger's later events stay where it came
  down. A pick right after a new round came is ignored (`screenTap`), and every round calls `screenChanged`.
- ◀ (`StepBack`, shared in `src/components/`) lies in the choices' bottom left corner (`back` of `TogetherPlay`, inside
  `.tg-ground`): beside the picture on a phone on its side, never over the picture's corner, where it first lay.
- Exactly one choice fits. Kinds never mix in one round, and the wrong choices come from other topics first, each from
  a topic of its own (`dealRound`), so things of one topic may belong loosely together (soap and sponge in the
  bathroom) – requiring every partner of a topic to fit nothing else in it left a bathroom of two pairs. A partner is
  the obvious answer for its own one; where it also fits another pair of its kind, in any topic (no second thing a key
  opens, no other helper who uses scissors), the two name each other in `alsoFits` and are never dealt together. Ask
  it both ways: does this partner fit another thing, and does another partner fit this thing (a cushion on the chair,
  a pine cone on the Christmas tree)? A partner that fits a whole group names every pair of it (a coin every slot a coin goes into).
  Within a kind every emoji – partner or thing – is used once, and no context emoji is a partner (`content.test.ts`).
  No animals as things (Was gehört zum Tier? pairs animals with food and homes).
- What stands above shows its context (user feedback, November 2026): the door in a house front, the hairdresser
  with mirror and chair, the postman with letter box and bicycle. No stray figures that play no part (the postman's
  child was removed).
- Neither the thing nor its backdrop already shows the answer: no police car whose emoji has its blue light, no
  building site with a crane and a pile of bricks, no space with a ringed planet, no moon with the night's stars, no
  second bed or jacket in the room behind, no paint box or brushes on the painting table (all taken out in the reviews
  of the many scenes, November 2026). Look at the emoji itself, magnified, before choosing it: Apple's 🛶 holds its
  own paddle, so the canoe was left out. An emoji that looks like a photo or a sign (🏞️, 🛣️) or carries letters or
  numbers (🏪's „24“, 📓's printed label – 📒 instead) is no thing either.
- Look at every new scene before it goes in, at the end of its motion (`?pair=<id>`; in a hidden preview pane call
  `finish()` on `document.getAnimations()`): the partner stands plainly on, in or beside the thing, big enough to see
  – a helper's vehicle as big as what it stands on (`spot`), never a small one by the paw.
- Helpers are fox or bear grown-ups in their role (`Helper.tsx`: the shared `MascotHead`, `Arm`, `BODY` with an outfit –
  coat, hat, detail), the children they help fox or bear children (`Mascot child`); no drawn people, no heads of their
  own. Fox and bear take turns, so neither is left out.
- Each picture is made of layers (`Layer`), every one a small layer of its own placed in per cent of the box: what moves
  moves as a whole layer, by `transform` or `opacity` (phones, see the root `CLAUDE.md`). What must stay when something
  goes (the logs under the fire) is a layer of its own, and a layer drawn behind another comes first (the salon chair
  before the child sitting on it). Every layer's class is styled in `together.css` (`content.test.ts`).
- A partner is an emoji or a drawing; draw it where the emoji vanishes on the picture (🩺 on a green coat), and where
  there is no emoji or only one newer than Unicode 13 (🛟, 🛞, 🪏 and 🪈 show as empty boxes on older phones): such tools
  are drawn in `tools.tsx`, big and plain in the 100 × 100 box, and checked at the size of a choice on a phone.
- A tool that should still be seen at work moves `onto`, `beside` or with `rub` / `tap` / `turn`; `into` makes it
  vanish (the letter in its box, the pizza in the oven), so use it only where vanishing is the point (the chimney
  sweep's brush vanished into the chimney and the scene showed nothing).
- A helper is named by what the child sees it do with its tool: players by their instrument (Trommler, Geigerin –
  never a „Musiker“ several instruments would fit), and a role whose usual tool another helper has gets another of its
  own (the witch has the broom, so the cleaner has a vacuum cleaner).
- After the right pick the picture's change and its sound are the answer: nothing floats up (no sparkles, the old
  ones were removed), only the thing and the helper hop.
- Nothing to read in the picture; names only below the choices (for grown-ups) and as `aria-label`. No stars or count
  of rounds.
- **A wish never names its partner** (Z-25, the user's words: what the person wants to do, „ohne den Gegenstand zu
  nennen“): not the word, not a word holding it („Kamin“ for the Kaminbesen, „Pizza“ for the Pizzaschieber, „Feuer“
  for the Feuerlöscher), and not the one above's name where that holds it – say „Der Bär will …“ for the Geiger, the
  Kranführer, the Surfer, or name the person by what it does instead („Der Verkäufer“ for the Kassierer).
  `content.test.ts` (`namesPartner`) catches the word and its stem; read the sentence for the meaning too. It says
  the aim, not the tool („will das Loch in der Jacke zunähen“, not „braucht etwas zum Nähen“), in short present-tense
  German a child understands, the helpers keeping their gender.
- **Exactly one choice fits the wish**: ask which partners of the other topics (the wrong choices come from there) would
  also do what it says, and narrow the sentence („mit vielen Leuten weit weg fliegen“ for the plane, not the rocket or
  the balloon), or name each other in `alsoFits` where the partner really fits both (a horse could pull Father
  Christmas's sleigh, so `weihnachtsmann` and `reiterin`). Never name another pair's partner in a wish either
  („Schlitten“ in Father Christmas's would point at the Rodlerin's).
- A new pair comes with its wish in the same commit (`content.test.ts` wants one on every pair, also painted pairs not
  made yet), written English first and translated into every app language at once (see Languages below), and
  unrecorded until the user asks.

### Picture and caption come together (user feedback, November 2026)

- A round's caption (the line under the picture) shows only once the round's picture files are decoded
  (`useImagesReady` in `TogetherRounds.tsx`): the text never stands alone waiting for its picture. Any new picture
  file a round shows goes into `imagesOf` there.
- The main picture is as big as the room allows: the picture's share of the height is `flex: 1.75` on a computer and
  `1.6` on a phone on its side (`together.css`); a smaller box is a fault to report, not a setting to add.
- The caption is set like Abstillen's sentence under its picture (user feedback, November 2026: the bold, greyed line
  looked poor): the book's serif at `--caption-size`, its first letter big and red, a curl on either side on wide
  screens (`.tg-words`, `.tg-topic`, copied from `.cb-words` in `chapterBook.css`) – never a face, weight or size of
  its own.
- The caption under the picture is a full sentence (user request, November 2026): the pair's wish, then a question about
  what is needed („… Was werfen wir in den gelben Postkasten?“). It is the `caption` field of each pair in every
  language (`captions.ts` for German), shown but never spoken, so the recordings of the wish stay valid. It never names
  the partner nor a word holding it, ends with „?“, and stays within 120 characters so it fits two lines. Every pair
  has one in all six other languages too (`content.test.ts` checks).

## Languages

The game speaks the app language (German, English, Chinese, Hindi, Spanish, Arabic, Russian; November 2026). Grown-ups'
texts (name, blurb, ⚙️, the topic line) are inline `t({ de, … })`; the sentences are `TOGETHER_TEXTS` (`pick(…, language.id)`),
German built from the pairs' articles (`GERMAN_SAYS`: „gehört“, „gehören“ for a `plural` partner, „braucht“), every
other language written out per pair in `content.<lang>.ts` (a `TogetherTranslation`: name, partner, question – the
pair's wish in that language –, right, belongs) and listed in `src/content/texts/texts-<lang>-together.ts` (a chunk loaded with the game's page, `withTexts`), never imported from game code. A pair without its sentences
in a language is said wholly in German, and its name under the choice shows in German. Things "go with" each other,
helpers "need" their tools; where a verb would follow someone's gender, the sentence is built so it follows the tool or
no one (Hindi „… के लिए … चाहिए“, Russian „нужен / нужна / нужны“), and the helpers keep the German ones' gender
(Spanish la doctora, Arabic تحتاج). Every pair is translated in all six languages, wish included (November 2026; the nine handmade ones in
`content.<lang>.ts`, all others, painted ones not made yet too, in `content.scenes.<lang>.ts`; both are merged in
`src/content/texts/texts-<lang>-together.ts`, and `content.test.ts` checks that every pair has its sentences in each language,
which differ from the German, the names of things excepted in languages with Latin letters: Pizza, Computer; that the
game says exactly them; and that no wish holds its partner's name in that language). A translated wish keeps the rules
of the German one: it never names its partner, nor in the helper's name where that holds it in that language (English
„guitarist“, Chinese 水管工 – say „the fox“, „the bear“ then), nor another pair's partner where the German doesn't.
The topics' names are translated inline in `topics.ts`. A new pair or topic is written English first and gets its
translations, German included, in the same commit (root `CLAUDE.md`, user decision, 22 November 2026): the pairs and the topics' names so far
are German first (their words, `GERMAN_SAYS`, a topic's `name: Localized`), so the first English-first pair or topic
teaches them a part's first language (a name: `Texts` of `src/lib/language.ts`), with a test – never by writing it
German first after all –, and `languageStatus.ts` says what is missing. A
changed line of an older pair is changed in its German and in its translations. A pair added German first and not translated yet stands on
`GERMAN_ONLY` in `content.test.ts` (empty now), and `languageStatus.ts` says so, until its
sentences are added to each `content.scenes.<lang>.ts`. Every sentence is said from its ElevenLabs recording (`voice.ts`, files in `stimme/`), recorded in every app
language but German and Russian for the painted pairs and the wishes (November 2026, the month's credits ran out): a
sentence without its recording stays silent. With hundreds of sentences per language the game never loads them all
(`loadAll`): `TogetherRounds` draws the next round's pair a turn ahead (only the pair – its choices and difficulty are
dealt on its turn) and fetches its question and praise while this round plays, and a round shows only once the lines it
may say are loaded (`roundLines`: question, praise, and whom each wrong choice belongs to; `useVoiceReady`) – till then
the last round's picture stays and the paw track shows. New sentences are listed by
`src/content/recordedLines.ts` (`zusammen`) and recorded with `bun run voice make --only zusammen`, only when the user
asks. `languageStatus.ts` says what is missing.
