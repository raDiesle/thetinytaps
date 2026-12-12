# Counting Tower (Zähl-Turm)

`/zaehlturm/`, a page of the book „Buchstaben & Zahlen“ (L-18). Built new on 24 November 2026 (user request): one
house built from 1 to 100 in one go. Its name, line and the row buttons' and slider's names are in all seven languages (`names.ts`).

## How it plays

- **One continuous level from 1 to 100** (user request, 24 November 2026): no rounds, no cards, no options behind ⚙️.
  It plays at once (`startMode`). Each tap or key lowers the next block from the crane's hook into its place and the
  voice says its number.
- **The number comes only as the block lands** (user request, 25 November 2026): the block on the hook shows a „?“
  (`HouseBlock hidden`), and its number appears once it is laid.
- **The screen's width is used** (user request): a floor is ten blocks side by side across the screen
  (`houseLayout` in `layout.ts`), the beam reaching a little past both ends. When a
  floor's ten are laid, a colourful wooden beam slides in over it from the left, and **the
  camera goes up a floor like a jump-and-run** (the whole world is one layer moved by its transform; `cameraAt`). The
  next ten fill the next row from left to right.
- **No block looks like another** (user request, 25 November 2026): each floor has its own colours, pattern and beam
  (`FLOORS` in `floors.ts`), and each block wears a dressing of its own round its number – cat or bunny ears,
  headphones, a crown, wheels, spikes, flowers, water the number swims in, a cake's candle, wings … (`DRESSINGS`,
  `dressingOf`: shifted by `FLOOR_SHIFT` each floor, so no dressing repeats beside or above itself) – which arrives with
  a little move and, where it has one, its sound (`DRESS_ARRIVAL` in `TowerPlay.tsx`). A floor's tenth comes down
  slowly to a drum roll.
- **Big blocks** (user request, asked twice): ten across the whole width left inside the book's paper margin
  (`--frame`, measured and passed to `houseLayout`), at most a fifth of the screen's height; the slider's narrow strip
  (`SIDE_ROOM`, `sideAt`) is all that stands beside them (`layout.test.ts` checks every screen, at 844 wide at least 70 px).
- **A row is added or taken away with two buttons in the top right corner** (user request, 12 December 2026: the
  small dashed plus beside the next row – which had replaced the elevator panel's loud arrows on 25 November – was
  neither understood nor seen): two paper tiles left of the fullscreen slip (in its place in fullscreen), each a row of
  three blocks on its beam with a round green plus or an orange minus over it (`RowButton`, `.zt-rows`), as big as
  `--zt-row` allows (44–64 px). The plus lays the rest of this ten at once and goes on at 11, 21 …; the minus takes this
  row's blocks away, or the row below when none of this one lie yet, and goes on at its first. The camera rides from
  where it was. Where one can't go (the top floor, nothing laid) it stays, faded, so the pair never moves. Never a plus
  in the picture again, and no panel showing the number. Only a tap on a button jumps (`screenTap`), never a press
  elsewhere, and never while a beam slides in.
- **The scene never scrolls; a slider looks up and down the house** (user request, 12 December 2026, replacing the
  swipe and mouse wheel of 25 November): a thin light track along the right edge, in the strip beside the floors from
  under the corner's buttons to the foot, with a small round white thumb with two chevrons (`.zt-look`), quiet. Its top
  is the top of `lookRange` (a little sky over the floor being built), its bottom the meadow; the thumb follows the
  camera as it goes up a floor or rides back (`moveThumb`). Dragging or pressing it moves the camera and lays nothing;
  the next press on the scene rides back to the building floor (`BACK_MS`) and lays its block. Never bring back a swipe
  or the wheel: the whole scene is the child's to tap.
- At 100 the roof comes down on the crane's rope, smoke puffs from the chimney, the flag
  goes up and the camera zooms out to the whole house, then `GameEnd` with the game's one trophy. „Nochmal“ builds it
  again from 1 (`onAgain`); there is no „Weiter“ (one level).
- Where it stands is kept: the address's `?seite=` is the next block's number (`useStepAddress`), and the next number is
  stored (`tinytaps.tower.v1`), so a link or a new visit goes on there; after 100 a new visit starts at 1.

## Rules

- **No figure in the house** (user feedback, 12 December 2026: the fox or bear child hopping onto every block, jumping
  onto each beam and waving from the roof „looks odd and doesn't fit“, and was taken out with its ledge): the crane,
  the blocks and the voice are the game. Never bring back a fox, bear or child to climb or watch the house.
- Classes are prefixed `zt-` (Tippzauber has `tw-`; `css.test.ts` fails on a prefixed class two games style).
- **The number is the same on every block** (user feedback, 25 November 2026): one font, size, weight and outline
  (`BlockNumber`), always in the block's middle. A block differs only round it – its frame, outline, colour, pattern
  and the dressing – never by a smaller, moved or differently drawn number, and nothing lies over it. So no motif that
  needs the face for itself (a door, a window with a light in it: not recognised, user feedback). A dressing draws
  behind the face (`back`), on the face under the number, clipped to it (`inside`, like the water), or round the edge in
  front (`front`), in the 100 × 100 cell and the room just outside it.
- A new dressing gets its name in `DRESSINGS`, its drawing in `dressParts` (`drawings.tsx`) and its move and sound in
  `DRESS_ARRIVAL`; `layout.test.ts` keeps every block's look (pattern + dressing) unique, no dressing beside or above
  itself, and every dressing used. A dressing must be big enough to be seen at a phone's block size (look at 844×390).
- Everything that moves (the world as camera, blocks and their dressings, beams, the hook, roof, flag, smoke)
  is an HTML layer moved by its transform or opacity with `element.animate` (set the final style, animate from the
  old). The backdrop is one svg drawn once (`Backdrop`, `memo`), never animated inside. `bun run perf zaehlturm`
  measures a floor and the camera going up.
- **A press lays its block as the finger lands** (`onPointerDown`), as everywhere; keys lay at once. The row buttons and
  the slider stop their press from reaching the scene.
- One press, one block; presses while a block comes down, a beam slides or the camera moves only ripple, with a soft
  knock at most every `EXTRA_SOUND_GAP_MS`, and a dressing's sound comes at most that often too. Numbers are said one
  after the other (`queue`).
- The voice: one to nine from the letters games' recordings (`lettersVoice`), 10–99 their two-digit words
  (`TWO_DIGIT_WORDS`), 100 `HUNDRED` – all recorded in all seven languages (9 December 2026), each language in the
  voice its one to nine are in (German and Russian their clones, the others Tapsi's own), so a count never changes voice.
  A number word needs its text in every app language: German has no English stand-in (`recordingUrl`), so a German
  block without its German word stays silent (10–99 did until 9 December 2026). The current and next floor's words are
  loaded as a floor starts.
- **The sounds play at half their loudness** (`TOWER_SOUND_SHARE`, `useSoundShare`; user request, 9 December 2026: too
  loud here): with every block a knock, a note, the dressing's sound and the lift, which put the counting voice under
  them. The voice keeps its loudness; never raise the share again (`sound.test.ts`).
- Upright phones (after „Trotzdem hochkant“) show the house narrow with much sky; that is fine, phones are played
  sideways.
