# Bewegungsabenteuer

Route `/abenteuer/`.

A 3D movement story (three.js, loaded only on this page). The fox Tapsi shows each movement, the child does it along in front of the screen, and the world answers on its own time – there is no camera and no text, Tapsi says everything. The movement library (`library/`: categories, 107 movements, worlds, scenarios, sequences, quality notes in `library/README.md`) is kept apart from the 3D story (`stories/treasureIsland/`, „Die Schatzinsel“, about 7½ minutes in its long version: `build()` and the moving in `index.ts`, the steps and their timing in `script.ts`, the props in `scenery.ts`, put together in `world.ts`, positions along the path in `layout.ts`): it opens with a red dotted trail drawing the way to the chest like on a treasure map, and at every station Tapsi first shows the movement alone, then the child joins in. Tapsi always faces the island and the camera looks from behind, so the child sees what Tapsi sees and left is left; where arms in front of the body would be hidden (rope, key) it moves round to the side and up; it films the stone jumps from the side like a jump-and-run, and goes centered and low behind Tapsi when things roll at it – closer and down at knee height, looking up a little through the legs, for the middle round, whose coconuts are bigger (`ROLL_MIDDLE_RADIUS`, as big as the straddled legs leave room for, checked by a test; user feedback, December 2026: from higher up the small nut between the legs was hardly seen); for the swinging log it stands far back and low, looking up, so the whole swing over Tapsi's head shows (the star boxes of the jumps fly off first, so nothing hangs in the way), and for the apples it stands centred behind Tapsi, far back at chest height, so the whole stretching body on Ole, the apples clear above head and paws and the basket beside Ole all show (user feedback, 29 November 2026: closer and looking up into the tree, Tapsi was cut at the waist and the basket out of the picture). It stands centred and close behind Tapsi's shoulders for the drums, only a little over the head and looking along the path, with two big birds for every beat sitting beside the drums as it sees them, never behind them (`drumBirdSpot`), beside Tapsi at the crank (Tapsi stands beside the big red crank, not behind it), and swings round to the side, level with the key, while the key turns (the lock sits a key's length in front of the paw, so the key never reaches into the body). When fishing it stands behind on the right; Kiki watches from far out on the right, high and further away than the float, wholly in the picture (in the middle it seemed to be in front of the rod cast out, user feedback, November 2026) The camera keeps the fox big in every shot. After the trail the camera swings round in front of Tapsi, centred on it while it waves, with Kiki flying on its right, so the child sees its face first, then goes behind. Tapsi starts standing on Ole: it waves to Kiki, casts a fishing rod over the right shoulder like a real cast – the left paw above the right one on the rod, a wind-up as big as it can be (both paws over to the right side: the left arm first across in front of the chest, low under the chin, and up behind the right shoulder only once the paw is beside the head, so the arm passes the head, never through it; the right paw holds the rod's end in front of the right shoulder; the body turns far with it, the rod nearly level behind; `ROD_PAW`, `castWindup`, `cast` in `three/clips/arms.ts`, whose arm angles are those the grip brings the arms to, so the child figure moves alike), a short hold, a snap forward and a follow-through, the float flying out far in a high arc (`CAST_REACH`, `CAST_ARC` in `layout.ts`) and the line sagging while it lies out (the paws go where the rod is; the left elbow points forwards as it crosses, `rodElbowL`, given to `guide.hold`, which otherwise bends elbows down and back); the rod is taken up round Tapsi's left side and put down the same way, the right paw taking hold only in front of the chest, then sits down and later stands up again as steps of their own, so the child does it too – only the movement itself, done together with no showing first and no waiting after (`PRAISE` is short there), through a squat like a child (`sitDown` in `three/player.ts`); it paddles sitting with its paws – no paddle (user feedback, December 2026: rowing with a double paddle was too hard to copy – it comes back only at the long version's very end, see below): one paw reaches forward, then sweeps down in one line into the water beside Ole's shell, right, then left (`hand_paddle` in `three/clips/arms.ts`, `HAND_PADDLE_PERIOD`, `HAND_PADDLE_DIP`), each stroke a splash where the paw dips, and Ole surges forward with each stroke (`paddleSplash`, `boatZ` in `index.ts`; a test checks every paw lands in the water beside the shell, never in it). Every movement does something to a thing in front of Tapsi: fish leaping over the float, waving to Kiki, a splash for every paw stroke, scorpions, a star box over every jump to bump with the head (Ole walks fast enough that each jump has its own), the log, two hanging drums whose every beat scares a bird off the path, the crank (under a gate high enough for Tapsi's ears, `GATE_LIFT`, checked by a test), coconuts the monkeys throw down (they land on a raised bank in front of Ole, `ROLL_BANK`, and hop over Ole's head so the turtle never hides them; passing right where Tapsi stood: a big step aside, then from the left under the lifted left leg, then through the straddled legs), the riddle door (twice round), cobwebs, the rope (pulled in hand over hand: the raft moves only while a paw pulls, `pulledIn` in `motion.ts`, and the rope runs from the paws past the body's side onto the ground), and at the end, in this order: the key opens the chest in its lock, the crabs carry it up the beach and set it down right behind Ole, Tapsi turns round to it on Ole's back (it never leaves Ole), reaches deep into it and throws the coins up high with both arms (a rain of gold instead of a dance; `CARRY`, `tossAt` in `script.ts`), then turns round to us and cheers, and waves goodbye at sunset. Only the long version rows away in between (user request, December 2026: a harder variant of a movement comes late and only there, after the easy one, reusing what was built): two porter crabs dig the double paddle out of the sand and lay it on Ole's left side while Tapsi turns forwards again and sits down with the child (`S.sitBack`, `carryPaddle`), then Tapsi lifts it onto its lap round the left side and rows – the low blade dipping right, then left, a splash at every dip, the shaft tipped no further than clears the shell (`PADDLE_TILT`) – while Ole crawls down the beach and swims out into the bay along `ROW_LAND`/`ROW_WATER` (`rowPlace`: on each stroke Ole surges on), seen from behind (`rowAt`'s yaw); in the praise the camera swings round in front of Tapsi (`rowFront`), the island and the open chest behind it, and Tapsi lays the paddle back on the shell over the side, its inner end swinging forwards (`holdPaddle`, `TURNED`), so the paws are free to wave goodbye from out on the water, Kiki flying out to it and the dusk shared over the three last steps (`afterHooray`). `treasureIslandMotion.test.ts` checks every blade dips once a go and the paddle stays out of the shell. Every step's clip is a whole number of goes and each go has its target (`CYCLES` in `script.ts`, checked by `treasureIsland.test.ts`), so nothing is left over at the end of a movement. Paws hold what they turn (`guide.hold` for rod, crank bar, key ring), and Ole walks from the cobwebs through the gorge into the bay – no cut, no flash. The fox is a posable rig (`three/guide.ts`) with a child's body – one torso with shoulders, waist, hips, tummy and bottom, a neck under a head about a quarter of its height, the cream running from throat to tummy in the torso's own colours – with one motion clip per movement (`three/clips/`: one file per body part, which decides what glows; building blocks and timings in `motion.ts`); `three/player.ts` plays a story on a clock (arrow keys skip, Space pauses), `three/stage.ts` has renderer, sky, light and water. While Tapsi talks its mouth opens smoothly with the syllables, a small open mouth with a tongue like its laugh (`speech` in `three/guide.ts`). The fox has a thin ink outline, and only the body part a movement is about (e.g. the arms at the crank) gets a wide glowing one while it moves (`three/contour.ts`, inverted hulls). A dark child figure with a glowing rim like in "Just Dance" (`three/silhouette.ts`) shows every movement too, seen from the same side as the camera sees the fox. In development `__adventure.seek(seconds)` in the console jumps to a moment.

The grown-ups' controls are Zähne putzen's strip and follow its rules and look (user request, December 2026: the
phase display and the buttons as in Zähne putzen): one slim strip of paper along the left edge from the top to the
bottom, inside the book's paper margin (`var(--frame)`, which once hid half the route) and the same gap from the
picture's left, top and bottom edge, the ✕'s corner lying over its top left and the route starting below it, on phones
too – never hidden for a low screen, never a row under the picture, never buttons in a corner of their own. The strip
is one column and as narrow as its buttons (user request, 10 December 2026: it was too wide): the route takes its whole
height, and under it pause, a round paper disc with the drawn sign (`ControlIcon`, never an emoji), and below that the
time still to come („3:12“, `clock.ts`, its box always as wide as „0:00“). There is no ⏮ ⏭: a press
on a step jumps to its start, sliding along the route jumps on from step to step, and the arrow keys still skip. The
whole strip is hidden while `GameEnd` shows. Pause shows Zähne putzen's pause screen – a white veil, the drawn sign,
„Pause“ and the shared hint to go on – under the strip, so a grown-up can still jump while paused; a tap on the picture
pauses, a tap on the veil goes on.

The route shows the story's progress and nothing of its scenes (user request, 29 November 2026: the dancer's figure in
each movement's pose, and the emojis before it, were taken out – never a picture, emoji or symbol of a step's own there
again): one continuous bar from top to bottom, a groove pressed into the paper like Zähne putzen's bar, in one column
whatever the number of steps, with no numbers – each step a segment of it, all of equal height, parted by a thin line
(user request, 10 December 2026: numbers, several columns and two grooves per step split it up too much). Within a
step's segment its pause runs straight into the movement, no line between them, so a grown-up still sees at a glance
when the child has nothing to do and when it moves along: the pause on top, a third of the segment (the praise of the
step before, travelling there and Tapsi showing the movement alone, the opening before step 1), filling with grey
stripes, and the step itself below, two thirds, filling with orange while the child does the movement (`routePhase` and
`routeBounds` in `routeGrid.ts`, `routeGrid.test.ts`, `routePhase.test.ts`). The step playing now has a golden ring
round its segment, still. Each step's button is as wide as the strip, so a finger finds it beside the bar too, and
sliding reaches every step however thin its segment. The fills and the time are written straight into the DOM from
`onPose` (each part's fill by `scaleY`, only where its share changed, the time only when its second changes; only the
part playing now has a layer of its own), never through React state in every frame, and the strip has no backdrop
blur, which would be drawn again with every frame of the 3D picture. The
dancer's box bottom right reaches down to the picture's foot.

The start screen picks the story (`settings.story`, the modes are the sequences' titles). Under every story's card
stand start slips like „Abstillen“'s (user request, 29 November 2026; `GameMode.starts` in `GameShell`, styled in
`book.css`, their room under the picture `STARTS_ROOM` in `fitGrid.ts`): its name, then small its movement stations
(the steps on the route) and about how many minutes it plays, to the half minute – one slip „Starten“ for a story of
one length, one per length for Die Schatzinsel. The numbers stand in the catalog (`StoryEntry.sizes`), since the start
screen loads no story, and `catalog.test.ts` checks them against the stories played: a story or step changed changes
them. A slip starts its version; the card itself starts the length played last, whose slip is coloured. Die Schatzinsel comes in three lengths (user request,
November 2026: `settings.length`, „Kurz“, „Normal“ – the default –, „Lang“; `Story.versions`, `storyOfLength` in
`stories/story.ts`), never chosen in a row of their own above the cards again: the long one is the whole story;
`stories/treasureIsland/versions.ts` plans the others as the same story with steps left out (`PLANS`: which steps, the
travel before each, where the treasure stands). Neither shorter one has the star boxes; the normal one ends after the
monkeys' coconuts, the short one also leaves out the crank (the gate stands open) and the coconuts' second and third
round. There the chest stands on the path just past the monkeys' palms (`IN_THE_WAY`), the opening's trail ends at it,
no raft, lock or crabs: Ole walks up to it and turns side-on, its lid opens as they arrive, Tapsi steps to Ole's edge
and throws the gold up, then cheers and waves as in the long one. `build()` maps every frame back to the whole story's
step (`full`), so the movements, clips and `goes` stay those of the long story; each version's translations are the long
one's picked by its steps (the coins' situation line, which tells of the crabs, is left out). The perf scenario plays
the long one; `collisions.treasureIslandVersions.test.ts` checks the two shorter ones. At the end of a story the shared `GameEnd` offers „Nochmal“ and „Weiter“ (the next playable story in `STORIES` order (`catalog.ts`), after the last the first; none while only one can be played). A story still being built is marked `building` in `STORIES` (`catalog.ts`) and left out of the built site (`PROD`): no card, no „Weiter“ to it, no level page (`LEVEL_IDS` in `src/content/levelPages.ts` lists only the others), its address shows the cards – while the dev server shows it like any other, never labelled, greyed out or marked „in Bearbeitung“ (root CLAUDE.md; user decisions, 8 and 14 December 2026). Taking the mark away publishes it, together with its id in `LEVEL_IDS` (`levelPages.test.ts` checks both). The second story is
`stories/cloudTrip/`, „Die Wolkenreise“ (about 3 minutes, same files as the treasure island): it opens at a
dark rain cloud that hides the sun, then flies back over the land to Tapsi standing on the little cloud Wolle
on a meadow by a village (the camera far enough back that Wolle's underside shows). Tapsi waves Kiki over,
flaps its arms so Wolle rises (only on the downstrokes), ducks under small planes (camera further back, low
and looking a little up, so the whole body shows; each plane dives in from the top edge, passes over the head and
flies on at us, out of the picture – never pulling up), taps balloons that float in from ahead on both sides at
paw height and wait there (seen from behind; the paws take turns reaching forwards and out to their side,
flowing, `tapReach`, and a balloon pops the moment the paw touches it, `popAt`), sits down for the fast part, leans left and right (the reaching paw glowing too) through the
curves for the stars beside the cloud towers (Wolle darts quickly aside, `CURVE_SWING`, and the low camera
follows only part of the way, so each star is seen coming), stands up under the rain cloud, pushes its grey
puffs up and away until the sun comes out (camera far back), paints a rainbow band by band with big arm arcs
– a paint bucket rises out of Wolle with a long brush for each paw, held along the forearm, and before each band
Tapsi bends down and dips the brush (`ARC_DIP` in `three/clips/motion.ts`; the bucket is placed where the measured
brush tips are at the deepest dip, `holdBrushes`); then the bristles go round circles in front of Tapsi (`ARC`,
`brushArm`), the rainbow far off is those circles as the held-still camera sees them, so Tapsi stands in its middle,
and each band is painted up to where the tip is seen (`paintedTo` in `index.ts`, `three/clips/arc.test.ts`) –, turns round to us and cheers on Wolle (it bounces under every landing), and
waves goodbye while Kiki flies off into the sun. Kiki keeps its distance, looping slowly further and nearer
round its place (`kikiLoop`), and changes to Tapsi's left once, ahead of it, at the balloons (`KIKI` in
`index.ts`), because the camera often looks from the right from then on; while Wolle turns round in the
hooray its places stay put in the world instead of turning with Tapsi into the camera. A tap or click on
the picture pauses any adventure (`AdventurePlay`), ▶ goes on. The timing helpers (`passTime`, `tapTime`, `starTime`,
`pushTime`, `curveZ`) are in `script.ts`; `cloudTrip.test.ts` checks whole goes and lengths.

The third story is `stories/fireRescue/`, „Fire Rescue“ (about 2¾ minutes, same files), the first
written English first (`Story.language`, `LANGUAGE` in its `lines.ts`). **Tapsi never walks** (user request, November
2026): it stands on Robo, a red hover robot with a glowing ring and a beam, which carries it everywhere (`roboAt`),
bobs only while nothing is done on it and squashes at landings. It opens at a house with smoke at its windows and
kittens on its gutter, then flies back over the street and the washing lines into the yard of the fire station. Tapsi
waves Kiki over, reaches high up and pulls the bell's rope down hand over hand (the handle hangs so high that Tapsi
stretches onto its toes and looks up, `pull_down`; it lies in the paws, `holdRope`; each pull rings the
bell and lifts the roller door of the yard's gate a bit, high enough for Tapsi's ears on Robo, `GATE_OPEN`, checked by
a test), ducks under washing lines across the street (their bottom between the measured heights of the ears standing
and ducking, `LAUNDRY_BOTTOM`), pumps water at a fountain (a pump's handle comes out of Robo's hatch, held in both
paws and pushed down at every go, `pump` clip, `PUMP_PERIOD`; a blue suction hose runs from the top of a tank into the
fountain, and Robo's two see-through tanks fill a little with every stroke, `pumped`, emptied again by the hose),
sprays left and right with a hose coming out of Robo's hatch (one window's smoke at
every swing, the windows placed where the measured water arc lands, Robo rising a floor after each go), catches a
kitten jumping off the gutter at every go – six of them, so the catching lasts (it hops on and rides on Robo, `RIDE`), cheers while Robo turns round to us, and
waves goodbye. Every place a paw has to reach is measured from the clip (`measure`, `aimNow` in `index.ts`), not set by
hand. Cameras – each keeps Robo in the picture under Tapsi, also while it rises up the house: from Tapsi's left at the
bell, so the head doesn't hide the paws; behind, low and far enough back under the washing; from the left at the pump,
so fountain, hose and tanks show; high behind for the hose, which swings to both sides; behind on the left, well back,
for the catch; in front for the hello, the hooray and the goodbye. Kiki has a place of its own in every step (`KIKI` in
`index.ts`, with how far it loops), clear of every thing, in the picture and away from the dancer's box:
`three/companions.test.ts` plays the story without a screen and fails when Kiki flies through a thing or stays hidden,
out of the picture or under the box for longer than a moment (user feedback, November 2026: Kiki flew through the house
and hovered behind the bell's post); for Die Schatzinsel and Die Wolkenreise it checks that Kiki flies through nothing
(user feedback, 29 November 2026: in the treasure island Kiki circled over Tapsi right through the star boxes, the log,
the apples and the gate – where something hangs over the way, Kiki waits beside it, `placeOf` in its `index.ts`). The
check tests only triangles near Kiki's way (`gridOf`): three.js's raycast tested every triangle of the baked scenery and
took over two minutes for the treasure island. Kiki chirps rarely and softly: a few moments per story, played at
`TWEET_VOLUME` and at most every `TWEET_GAP_MS` (`cues.ts`; user feedback, 29 November 2026, far too loud and
too often). `fireRescue.test.ts` checks whole goes, lengths, one kitten per go, where the lines
hang and the gate's height. The card's and the trophy's picture show Tapsi spraying on Robo (`PLAYS` in
`tools/previews.ts`; every story's picture is a station in play, without the dancer's box or the route, `HIDE_ALSO`). Die Schatzinsel's card is the whole screen's width 13.55 s in, where the long version showed 6:44 still to come before it rowed away, 7:11 since (opening
and hello are alike in every length; Tapsi's arm out to the side, waving to Kiki), with the dark dancer of that very moment cut out of its box and set a little smaller into
the picture's bottom right corner (`INSETS` in `tools/previews.ts`; user requests, 28 November 2026: the same picture
hangs on the videos' outro), reached by `__adventure.seek`, which only the dev server has: run
`bun run previews --url <dev server> adventure` for it, else the card is kept as it is.

The fourth story is `stories/winterForest/`, „Snowy Forest“ (id `winterwald`, about 2½ minutes, same files, English
first), still `building`: only the dev server shows it. Tapsi never walks here either: it stands on Zippy, a red magic
sled with a face, and Kiki the parrot flies along. Tapsi waves hello, ducks under snowy fir branches, throws snowballs
at the snow stuck in front of the bird houses' doors, sits down on Zippy, leans into the slalom's curves brushing the
snow off little firs, stands up again, pushes a snowball that grows as it rolls into a snowman's belly, cheers while the
snowman's head hops on top, and waves goodbye. Like Fire Rescue it has its collisions test
(`three/collisions.winterForest.test.ts`), Kiki's check in `three/companions.test.ts`, a limit in
`three/sceneSize.test.ts` and its bakes in `three/bake.test.ts`; its card's picture is the snowball throwing, 2 s into
the movement (`PLAYS` in `tools/previews.ts`, dev server only), and its recordings wait in `src/content/voiceQueue.ts`.

## Nothing goes into Tapsi

No solid thing reaches into another (user feedback, November 2026: picking up the rod, paw and rod were inside Tapsi's
body); only water, air, clouds and the thin fishing line may be passed through. `three/collisions.*.test.ts` plays every
story frame by frame without a screen – the same clock and poses as the player (`storyTimes`, `storyFrame`,
`storyPose`, `worldPose` exported from `three/player.ts`) – and fails on any moment where a paw or something Tapsi
holds reaches more than `FUR` into its torso or head, or an arm (upper arm below the shoulder, forearm) into its torso,
neck or head (`guide.insideNow()`, measured against the same torso outline and skull the meshes are built from; an arm
crossing in front of the body with the default bend went through chin and neck while its paw stayed clear, and the
crank, the old paddle and the key pressed the arms into the chest). An arm reaching across in front of the body or up beside the
head gets an elbow direction in `guide.hold` (body space): the rod's left elbow forwards and its right elbow out, the
bell rope's and the crank's elbows out, the key's elbow out to the right. Where a hint would change a
movement that is already clear (the cast), `elbowWeight` steers only while the thing is picked up or laid
down. The clip angles follow the grip (crank, `turn_key`), so the child figure moves alike. The test reports each
step's deepest hit on its own, keyed by thing and step: keyed by thing alone, one step's hit hid all others. A story lists what Tapsi holds, picks up or puts down in `StoryWorld.held()`: a new
prop in Tapsi's paws goes there, and a new story gets its own test there. Clips that pass a held thing near the body
(picking up, laying down, a wind-up) are checked by it; when it fails, it names the thing, the step and the second, so
`__adventure.seek` shows the moment.

## Tapsi's voice

What Tapsi says is in `stories/<story>/lines.ts` (no three.js there, so Node can read it), and in the other
languages of the app (`src/content/targetLanguages.ts`) in `lines.<language>.ts` next to it: the same steps and
lines in the same order (`StoryTranslation`, listed in `src/content/texts/texts-<lang>.ts` (`stories`), which fills the story's `translations.ts`; `storyIn()` swaps them in).
Tapsi speaks the app language (🌐 on the home page), like the menus; a story without a translation into it
is said in English, then German. The other recorded languages wait until the
whole app speaks them and they join 🌐. Translations say
nothing that changes for a boy or a girl (no "you did", no "brave boy"): commands, "we" and "your turn".
Each line can have a recording in `stories/<story>/stimme/<hash>.mp3` (German) or
`stimme/<language>/<language>-<hash>.mp3`, made with ElevenLabs as a warm children's coach voice, the same voice
in every language (`bun run voice`, see `scripts/elevenlabs-voice.mjs`; the voice and model are in `stimme.json`,
the key in `ELEVENLABS_API_KEY`). The file name is a hash of the text (`src/lib/voiceName.ts`), so a changed line has no
recording until `bun run voice make` records it again; `voice.ts` plays recordings always, without a switch, like a sound
(root `CLAUDE.md`); a line without one is said by the browser's voice until it is recorded (Tapsi's lines are the game).
A story fetches its own lines as it starts (`loadVoice`, files only) and starts only once its first lines are there, with
the paw track meanwhile, so Tapsi's first line comes with the start. `voice.test.ts` checks the translations against the German steps and that a
language with recordings has one for every line and no extra ones. Recordings in other languages than German
are not kept offline by every phone, only once the story has started in that language (`tools/build.ts`, `src/sw.js`).
- A line that only loses its last sentence keeps its recordings, cut, never recorded again (November 2026, „Ich hüpfe
  runter!“ in eight languages): find the pause before that sentence (`ffmpeg -af silencedetect`, word times from
  `whisper-cli -ml 1` with `~/.cache/whisper/ggml-base.bin`), cut 0.15 s into it with a short fade and 0.25 s of
  quiet after, encode like the others (22,050 Hz mono, 32 kbit/s MP3), save it under the shortened line's name
  (`recordingName`), delete the old file and let Whisper hear the cut file once. Shorten the line in every
  `lines.<language>.ts` alike; `voice.test.ts` checks that names and lines match.
- A new story or new lines are written English first (root `CLAUDE.md`, user decision, 11 November 2026): its `lines.ts`
  says `LANGUAGE = "en"`, its recordings go to `stimme/en/`, and German is one of the translations. A changed line of an
  older, German-first story is changed in its German. Translate (`lines.<language>.ts`) into every app language in the
  same commit (user decision, 22 November 2026), record (`bun run voice make`) only when the user asks for it, and keep
  the story's row in `src/content/ideas/languageStatus.ts` true, `"text"` where a recording still waits
  (`content.test.ts` checks it against the files).
- ElevenLabs always with the turbo model (`eleven_v4_turbo`, in `stimme.json`): it costs half the credits, and
  the 10,000 credits a month have to reach for every language. `bun run voice make --dry [--lang en]` shows what
  would be recorded and how many credits it costs; the German lines were recorded with `eleven_v4` and audio
  tags before, the other languages with turbo and `--no-tags`. The service says turbo costs 0.5 credits per character,
  but in October 2026 10,399 characters cost 995 credits, 6,398 (with tags) 498 and 34,408 3,506, so the script estimates
  and checks with a measured 0.1 per character (`CREDITS_PER_CHARACTER`); check `bun run voice credits` after a run.
  Audio tags are not spoken in any language (Whisper heard none in 140 lines of seven languages), so other games are
  recorded with them in every language.

The game has no settings of its own: its own music and the language follow the shared options on the home page (`useCommonSettings`, `useAppLanguage`), the glow and the child figure are always on. Only the story played last and Die Schatzinsel's length are stored (`settings.ts`). The start screen has only the story cards and the length row above them: no „Über das Spiel“ (removed October 2026, like in every game).

## Grown-ups' texts in the app language

- The start screen, buttons, tooltips and notes follow the app language of the home page (`src/lib/language.ts`), as
  Tapsi does. A text that has a translation is written as `t({ de: "…", en: "…", zh: "…", hi: "…", es: "…", ar: "…", ru: "…" })` (`useT()`); new texts
  are written English first and come with all seven languages at once, German included, like Tapsi's new lines (root
  `CLAUDE.md`, user decision, 22 November 2026); a changed line of an older German-first text is changed in its German
  and its translations with it.
- A story's title and its step names on the route come from its translations (`title`, `name` per step in
  `lines.<language>.ts`), shown in the app language (`storyTitle`, `stepName` in `AdventurePlay.tsx`), German where a
  translation has none; the movement library itself stays German (notes for building stories, shown only as a fallback name).
- Names: Wolle is Woolly / 棉棉 / रुई / Pelusa / قطنة / „Пушинка“; Tapsi is Tapsi / 塔普西 / टैप्सी / تابسي / „Тапси“;
  Kiki is Kiki / 琪琪 / कीकी / كيكي / „Кики“; Ole is Ole / 奥乐 / ओले / أولي / „Оле“; Robo is Robo / 罗博 / रोबो / روبو / „Робо“. Every story has a title and every
  step name in each language it is translated into (Fire Rescue, English first, has German among them) (`voice.test.ts` checks it, and that Russian, Chinese, Hindi and Arabic ones have no Latin letters).

## Keeping the scene cheap

three.js visits every object in every frame – world matrices, culling, shadows, the glow's depth – drawn or not, and
each mesh is a draw call or more; that, not the drawing, kept an old phone's main thread busy (`bun run perf abenteuer`,
October 2026: 2,186 objects, 79 % busy, budget 60 %). So:
- Bake what does not move: a prop builder ends with `mergeParts(group, keep)` (`three/props.ts`), which turns all parts
  that never move against the group into one mesh per material; what moves on its own (a lid, a pivot, a head that
  pecks, legs that wiggle) goes into `keep` and stays as it is, and parts shown or hidden together go into a group of
  their own, baked by itself and kept (the star box's face stars). Parts whose materials differ only in colour bake
  together too: their colours go into the vertices (`bakeColours`, one white material with `vertexColors`; December
  2026, the drums' draws went from 453 to 341 with it), while a different roughness, metalness, side, a texture or a
  glow keeps them apart – so make a prop's materials once, never `mat(…)` inside a loop. A material the story changes
  while it plays (its colour, glow, opacity: the rainbow's paint, the sun) must keep its own mesh: wrap it in `live(…)`;
  `three/bake.test.ts` plays every story and fails on a baked material that changes. Code that bakes makes the
  material (which writes the colours into the parts) before `mergeGeometries`, and `mergeStatic` keeps a part's `color`
  attribute: merged first, or stripped of it, the parts came out black. Code that looks for a part (the palm's top) runs
  before the bake. Scenery that never moves at all goes through `mergeStatic` – also what a station sets up beside its
  moving things, gathered into a group of its own: the monkeys' two palms and their ten coconuts, each nut a mesh of its
  own, were 40 draws at the drums until baked together (December 2026). The fox's rigid parts are baked per
  joint with `outlined`, so the ink line keeps its width.
- The sun's shadow pass draws one mesh per caster, whatever it looks like, so a baked prop's shadow is thrown by one
  mesh per side of its own (`shadowCasters` in `three/props.ts`, made by `mergeParts` and `mergeStatic`) and the fox's
  by one skinned mesh (`shadowSkin` in `three/skin.ts`), both drawn only into the shadow: the stage marks the frustum it
  hands the shadow pass (`shadows` in `three/stage.ts`) and such a mesh's `intersectsFrustum` answers only that one
  (the fox's shadow went from 25 draws to 1). A part left alone by the bake keeps its own shadow, since code may still
  move or hide it, and so does a mirrored part (its triangles would turn inside out). A thing with moving parts (the
  monkeys, Kiki, the drums, the gate) ends its builder with `shadowSkin(group)` after `mergeParts`: each part is a joint
  of its own, a part hidden or taken off the thing later folds to nothing in the shadow too, and the skin is culled by
  a sphere round the thing (December 2026: the drums' shadow pass went from 84 draws to about 55). Never for a part
  whose vertices change while it plays (a sagging line, a stretching cloud): the skin keeps the shape it was made with. A shadow-only skinned mesh has
  empty bounds: `Box3.setFromObject` keeps a skinned mesh's first bounds for good, and with the fox's shadow in it
  Fire Rescue's washing hung at another height (`skin.test.ts`).
- Parts that move against each other but look alike are skinned: the fox's arms and legs with fingers and toes are one
  skinned mesh per look (`skinRigid`, `three/skin.ts`), each vertex following its joint, so a limb is a handful of draws
  in every pass instead of sixty. Skin after the ink line, the glow's mask and the see-through materials are made, and
  hand the result to `contour.adopt`. Shaders of the fox's own (`contour.ts`) include three's skinning chunks, and code
  that needs a skinned part's bounds asks `RigidSkin.reach`, never its geometry, which lies in its joints' spaces. Body
  and head stay plain meshes: their see-through copies blend in the order three.js sorts them per mesh.
- Many copies of one moving thing (the birds, the apples) are one `InstancedMesh` per part (`makeFlock`, `makeApples` in
  `stories/treasureIsland/scenery.ts`): the builders keep their groups to move, `update()` copies their matrices into
  the instances, hides a hidden copy by scaling it to nothing and keeps the mesh's `boundingSphere` around all copies,
  which culling and the glow's depth pass read.
- The stage leaves out the shadow of anything whose shadow can't fall into the picture (`sun.shadow.getFrustum` in
  `three/stage.ts`: a caster's sphere drawn out along the sunlight down to the lowest thing receiving shadows); nothing
  to do for a new prop.
- The stage's scene has `matrixWorldAutoUpdate = false`: `updateMoved()` (`three/matrices.ts`) brings up to date only
  what moved. Use it, not `updateMatrixWorld(true)`, on anything big (the fox, Ole, a raft with things on it).
- What draws nothing at the moment is hidden (`visible = false`), not left to draw nothing: the glow masks, the fox's
  see-through copies while no limb marks. The glow's depth pass draws only what comes nearer than the fox.
- An extra picture of the scene (the glow's depth pass) sees the same lights as the main one, also when its camera
  looks at other layers: when the lights change from one picture to the next, three.js works out the program of every
  lit material again – it did so every frame while a part glowed, a phone's whole frame.
- `three/sceneSize.test.ts` keeps the fox and both worlds under an object count; `bun run perf abenteuer` measures the
  opening and the drums (glowing). Check a new prop or station with both, and the look with a pixel diff in the preview
  (`__adventure.seek`, then `readPixels`): baking must not change a pixel. Compare shots taken in one run over the same
  times in the same order – seeking about differently changes the state, and two such runs differ by thousands of
  pixels with the same code. Surest is two players in one page: put the change behind a passing `localStorage` switch,
  build two `new __adventure.constructor(canvas, __adventure.story, …)` on hidden 844×390 canvases, one with it and one
  without, and for each time `seek`, `tick(1/60)` twenty times and `readPixels` both; two players without the change
  differ by 0 values there, so anything above a few dozen edge values is real. Across reloads the glow and the clouds
  follow the clock, not the story: compare such shots by where they differ, never by the count alone. Check every story, not only the one
  changed (Fire Rescue's washing moved, December 2026, while both other stories stayed pixel-equal), and count draws
  with `renderer.info.render.calls` (`info.autoReset = false` around one `tick`). Measure perf with the preview on an idle page (a story playing there costs the measured
  browser a fifth of its time) and compare two versions back to back, as other programs change the numbers too.
  After swapping the game's files under a running dev server (`git checkout` of another version), a story may fail to
  build („Dieses Gerät kann die 3D-Bilder leider nicht zeigen“, the error is swallowed in `AdventurePlay.tsx`) and a
  reload doesn't help: change a file the page imports, or restart the server, before checking or measuring.
- Never drop to 30 fps on slow devices (user decision, October 2026): the motions must stay smooth. A part that holds a
  steady 60 fps (p95 17 ms) may stay over the busy budget, but only as a per-part `budget` in `tools/perfScenarios.ts`
  with the decision written next to it – never by loosening the scenario's limits.
- What is drawn anew in every frame over the 3D picture (the child figure's svg in `.adventure-outline`) is an HTML
  layer of its own (`will-change: transform`, `layers.test.ts`), and a new overlay (a bar, a counter, a button) is
  measured with `bun run perf abenteuer` and `feuerwehr` before it is committed: the time bar added in November 2026
  changed how Chrome grouped the overlays, the figure's repaint landed in a shared layer, and the drums rastered 47
  screens a second instead of 18 (Schlauch 37) until the figure got its own layer.
- Where it stands (3 December 2026, measured with other programs loading the computer, load 7–8): the glowing drums
  draw 239 times a frame (453 before baking colours, shadow-only casters and the monkeys' palms) and are 88–98 % busy,
  medians 93–95 %, at 60 fps (p95 17 ms), where `main` before was 98–99 % at 53–57 fps (p95 33 ms); the opening 50–61 %,
  medians 54–58 %, as before. What is left is three.js's work per draw and per object (`renderBufferDirect`,
  `projectObject`, `setProgram`), and about a sixth of the busy time is the headless browser's GL work on the CPU
  (SwiftShader), which a phone's graphics chip does.

## Working on levels

- Read `LEVEL-REGELN.md` in this folder first and check the work against it. Every piece of feedback
  on a level goes into it as a general rule (German), in the same commit as the fix.
- The movement library has its own notes in `library/README.md`; `library/library.test.ts` checks that
  scenarios and sequences only use movements that exist.
- `__adventure.seek(seconds)` in the console jumps to a moment; arrow keys skip, Space or a tap on the picture pauses.
- three.js is only imported below this folder, so the rest of the app stays small.
- **The story is also a YouTube video** (`src/video/schatzinsel/`, Y-43), made from the same code: the player shows a
  given second (`StoryPlayer.show`), what Tapsi says and when is told by `dueLines` and `lineWaits` (`three/player.ts`),
  the world's sounds stand in `cues.ts`, the music's notes in `three/music.ts` (`playEighth`), when the child
  figure shows in `outlineShown` (`three/silhouette.ts`). So nothing in a story's world moves by a bit per frame or by
  the wall clock: it is placed from the story's `time` (the treasure island's clouds once drifted faster on a 120 Hz
  screen), and a sound is asked for through `cue`, never played directly.
- The start screen loads neither three.js nor a story (R-P11, November 2026: its chunk was 1.17 MB, now 3 KB): a
  story's card data (id, emoji, title, first language, translations) lives in `catalog.ts`, each story and
  `AdventurePlay` come by `import()` behind a `Suspense` showing `PageLoading`, and the player and a story load only
  once its card is pressed (`prepare`, as the finger lands), never ahead in an idle moment (it was 280 KB gzip of
  three.js and a story for every visitor of the start screen; user request, November 2026) – a new story gets its entry there, never a static import in `AdventureGame.tsx`
  (`catalog.test.ts`).
