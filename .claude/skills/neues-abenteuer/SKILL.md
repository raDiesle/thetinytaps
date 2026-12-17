---
name: neues-abenteuer
description: Make a new trail level ("Weg-Abenteuer") for the game „Kleine Abenteuer“ in Little Steps to Grow – a scrolling world, a goal that goes away, a bag of three things, obstacles, stairs and a small party at the end. Use when the user asks for a new Abenteuer, a new level for Kleine Abenteuer, a trail level, or wants to build one of the G ideas (e.g. "mach G-03", "neues Abenteuer", "neues Level für Kleine Abenteuer").
---

# New trail level for „Kleine Abenteuer“

A trail level is a picture adventure of 3–5 minutes for 2–3-year-olds: something the
child loves goes away, the child follows it through a long world seen from the side
that scrolls along, picks things up into a bag and uses them at obstacles. „Der
Drachen“ (`src/games/elevator/trail/`) is the reference – read it before starting and
copy its patterns.

Read first, every time:

- `src/games/elevator/CLAUDE.md`, the sections **„Rules for every story“** and
  **„What the parent wants next“**. They are the parent's feedback; a level that
  breaks one of them is not done. New feedback on a level goes there as a general
  rule, in the same commit as the fix.
- `src/games/elevator/trail/CLAUDE.md`: how a trail level plays and is built, and the
  „Levels so far“.
- The ideas in `src/content/ideas/g-little-adventures.ts` (area „G“). Pick the one
  the user named, or the next open one that fits a side-scrolling world.

## Files

```
src/games/elevator/trail/
  types.ts        // the level format: TrailLevel, Pickup, Obstacle, Climb, SceneryProps – read it
  levels.ts       // TRAIL_LEVELS: the list of every level, for tests and tools only – never imported by the game
  levels.test.ts  // checks every level in TRAIL_LEVELS (see "Checks")
  drachen.tsx     // „Der Drachen“: its world drawing (DrachenScenery, DrachenBackdrop, ground constants) and its data DRACHEN_LEVEL
  <level>.tsx     // the new level, same shape: drawing and `<LEVEL>_LEVEL` in one module, a chunk of its own
  sounds.ts       // TRAIL_SOUNDS: the real recordings every level may play
  items.tsx       // ItemId, the bag's things (ITEMS) and the goals (GOALS), drawn standing on (0, 0)
  TrailPlay.tsx   // the script: walking, bag, choosing, nudges, the end – usually no change needed
  trail.css       // all classes and @keyframes, prefixed `tl-`
src/games/elevator/catalog.ts        // CARDS: every card's id, emoji, title and kind, and how its code loads
src/games/elevator/cards.tsx         // „Weiter“ at the end: the next card of CARDS
```

The child (`Kid` from `../kid`), the thought bubble and the action button (`../house`)
come from `elevator.css`, which the game always loads. Shared drawing helpers (`INK`,
`Cloud`, `Face` …) come from `@/games/scenes/shared`; sounds from `@/lib/sfx`.

## The level format, with „Der Drachen“

Each level's module (`drachen.tsx`) holds its `TrailLevel` below its drawing:

```ts
export const DRACHEN_LEVEL: TrailLevel = {
  id: "drachen",                  // also the mode id on the start screen and the card id
  title: "Der Drachen",           // parents' start screen only – the child never sees text
  goal: "kite",                   // a key of GOALS: the card and the thought bubble show it
  Scenery: DrachenScenery,        // the world near the path (scrolls with the child)
  Backdrop: DrachenBackdrop,      // far hills, clouds, sun (scroll at 0.3 of the speed, for depth)
  ground: [[-3000, GROUND_Y], [4420, GROUND_Y], ...STAIRS, [9000, TOP_Y]], // the line the child walks on
  start: 300,                     // where the child stands at the start
  away: { to: [5420, 150], ms: 3600, pose: "reach", sounds: [...], say: "Huch! Der Wind nimmt den Drachen mit. Hinterher!" },
  stations: [ /* in walking order, see below */ ],
  finale: { to: [5820, -200], ms: 2600, say: "Der Drachen fliegt! Hurra!" },
};
```

World points: x to the right, y down, the ground at y = 740 at the start. The screen is
1600 × 900 and keeps the child's feet at (760, 740), so about 760 points left and 840
right of the child are visible. `away.to` is where the goal ends up: next to the last
obstacle, which keeps it until it is solved.

Stations (`types.ts`), each with a unique `id`, the child's stop `x` on the ground, and
two spoken sentences `ask` (on arrival) and `done` – only with „Vorlesen“:

- **`pickup`** – a thing lying on the way: `item` (an `ItemId`), `at` (the middle of the
  thing where it lies: the child takes it from there, holds it up and puts it into its
  backpack), `sound`. Drachen: ball in the grass, carrot from the
  vegetable patch, plank at the shed, lantern at the hut, apple from the tree.
- **`obstacle`** – something in the way: `need` (the thing that helps), `at` (where the
  thing flies to), `meet` (sounds on arrival), `sounds` + `ms` (while it is solved),
  `nope` (the funny sound for a wrong thing), `frees: true` only on the last one, which
  gives the goal back, and `why` – the thought bubble that says why the thing helps:
  `{ wants: [x, y] }` for a creature (or plants) thinking of what it wants, the bubble's tip just above its
  head (it grows to the right, away from the child), or `{ worry: "wet" | "splash" | "dark" | "dig" | "hot" }`
  for the child thinking of what would happen (`worries.tsx`; draw a new worry there when none fits).
  Drachen: dog → ball, horse → carrot, stream → plank, dark
  tunnel → lantern, squirrel with the kite → apple.
  With `befriends: { friend, from, say }` the creature helped here comes along (G-10, `friends.tsx`): `friend`
  is its picture in the backpack (an `ItemId` with an entry in `FRIENDS`), `from` where its feet are in the
  scenery; the scenery stops drawing it once `friends` (in `SceneryProps`) has it. A later obstacle can then
  `need` the friend: it runs to `at` (on the ground) and does its job in pose `work`. One friend per level;
  a friend counts as a thing in the bag of three. Never keep a thing that does the friend's job too.
  „Der Ball rollt weg“: the dog joins after the bone and digs the ball out of the sand.
- **`climb`** – stairs or a ladder: `steps` are ground points from the bottom up; the
  first tap climbs half, the second the rest. They must also be in `ground`
  (Drachen exports `STAIRS` from `drachen.tsx` and uses it in both). With `slide`
  (more ground points) the child slides down from the top by itself, arms up („Der
  Ball rollt weg“: ladder and slide in the park).
- **`moment`** – something that happens by itself when the child gets there, no bag:
  `pose` (what the child does), `sounds` + `ms`; then it is `done`. Ball: the child
  presses the button at the traffic light and it turns green.
- **`fork`** – two `ways` that both lead on (G-09, „Die kleine Lok“): each way has an
  `id`, a `Sign` picture (stairs, a tunnel) shown on a round sign at `sign`, a spoken
  `say`, its own `stations`, and optionally its own `ground` (with its stairs) that must
  be the level's ground before the fork and after the way. The child taps a sign or 1 / 2;
  the level draws only the signpost. Put the first station of each way within ~800
  points of the fork, so both ghosts are on the screen. Ways contain no further forks.
- **On water** (G-08, „Das Floß“): `raft: { Raft, until }` puts the child on a raft from the
  start; it paddles instead of walking up to `until`, which must be a `climb` (a ladder onto a
  jetty), where the raft stays behind. An obstacle with `float: { to, put }` lets the child
  float slowly down the ground points `to` after it is solved, holding the thing up (the umbrella
  down the waterfall), and then put it down at `put` (the drawing shows it there from then on).
- **`turns`** (on the level) – a world that goes up instead of sideways (G-04, „Wo ist die
  Katze?“, a stairwell): the ground's x is the way walked, and at each turn the drawing runs
  back the other way, one floor above (`placed`/`facing` in `ground.ts`). Ground, `start`,
  station `x` and steps are in walked x; `at`, `wants`, flights and the drawing are in drawn
  points between x 0 and 1600. The camera follows only the height. Draw the floors in
  `<level>.tsx` in drawn points (as `katze.tsx` does); `levels.test.ts` checks the ground stays inside.

The world drawing (`drachen.tsx`) exports the ground constants, `<Level>Scenery` and
`<Level>Backdrop`. `Scenery` gets `{ done, here, nope, party }` (`party`: the goal is back) and draws every station from
them:

- a pickup is drawn only while `!done.includes(id)` (`<Shed plank={!done.includes("plank")} />`);
- an obstacle gets class `tl-meet` while `here === id` and not solved (it looks up
  once), is wrapped in `<Nope id nope>` (it shakes its head at a wrong thing), and
  changes when solved (`.tl-dog.done` trots off and wags, the plank lies over the
  stream, `tl-dark` gets `lit`);
- food that is given is eaten where it can be seen: it lies in the mouth (`tl-chew`) or at the beak, which pecks
  at it while it gets smaller bite by bite (`tl-bites`, `late` when the animal first hops down to it) – never
  left lying untouched (the bread just floating in the duck pond made no sense);
- the goal itself is drawn by `TrailPlay`, not by the scenery; what must be in front
  of it (the sand that half hides the ball) goes into an optional `<Level>Front`.

Things live in `items.tsx`: a component drawn standing on (0, 0), centred, in `ITEMS`
with its size (`{ w, h, draw }`), and its id in `ItemId`. The same drawing is used in
the world, in the child's hands and in the backpack on the screen. Goals are in `GOALS` the same way, plus how
the child carries them (`carry: "string"` for the kite above, `"hands"` for the ball)
and `roll` for a ball that turns as it moves. `away` and `finale` are flights: `via`
points with their times, then `to`; `sway` swings them (120 for the kite, 0 for a ball).

## Steps

1. **Pick the idea** from `g-little-adventures.ts` and say in two lines what goes
   away, where the child follows it, and how it comes back.
2. **Plan the stations** before drawing – a list with x positions:
   - 8–12 stations, about 3–5 minutes; something happens by itself between the taps
     (the walk, the obstacle's answer). Never more than two taps in a row. Only pickups, moments and
     climbs take a tap; the child walks to an obstacle or a fork by itself, so give a walk only a tap
     where something worth it happens at its end.
   - The bag holds three things at most. When the child reaches an obstacle, the bag
     should hold at least one thing that is **not** needed there (a distractor), so
     there is a real choice. Pick up two or three things first, then alternate.
   - Each thing has one obvious use a 2-year-old knows (ball for the dog, carrot for
     the horse, plank over water, lantern in the dark). No combining, no tricks.
   - Exactly one climb, one tap up all its steps (stairs, ladder, hill path), usually near the end.
   - Only things that can be seen: every thing lies visibly on the way; nothing
     hidden in boxes, nothing fetched from a second place.
   - The last station is an obstacle with `frees: true` that holds the goal.
   - Stops at least ~200 points apart, so every walk is a visible walk.
   - Keep the room round each stop free: no tree, post or other scenery right behind the child's
     stop (its ghost shows there before the tap), and a creature's `why` bubble must not cover the
     place the obstacle is about (the empty bird table the birds want to eat at) – move the place
     beside the bubble. Both were found only in the preview („Der Schneemann“), so look for them there.
3. **Draw the scenery** in `src/games/elevator/trail/<level>.tsx`: export the ground
   constants, `<Level>Scenery` and `<Level>Backdrop`, built like `drachen.tsx`
   (ground strip first, then places from left to right, obstacles as their own
   components taking `SceneryProps`). New things go into `items.tsx` (`ItemId`,
   `ITEMS`), a new goal into `GOALS`. Animations and states go into `trail.css`,
   every class and `@keyframes` prefixed `tl-` and unique (`tl-<level>-…` when it is
   level-specific). Nothing moves before the child acts.
   - A level that needs something new from `TrailPlay.tsx` (a new kind of station, a
     new way to carry the goal) adds it there generically and checks that the other
     levels still play.
4. **Add the data** to the level's own module (`<level>.tsx`, below its drawing, as `<LEVEL>_LEVEL`) – never to another
   level's module, which would load both levels together: the `TrailLevel` with stations, sounds from
   `@/lib/sfx` (add a new sound to the fitting topic file there, built on `note()`),
   short sentences in the present tense, **English first** (root `CLAUDE.md`: everything new since November 2026).
   Append it to `TRAIL_LEVELS` in `levels.ts` (the list for tests and tools). The levels so far are German first, their phrasebooks (`src/games/elevator/en.ts`,
   `ru.ts`, …) keyed by the German sentence: the first English-first level teaches `levels.ts` and the phrasebooks a
   level's first language (its own sentences English, German a translation like the others, the level said in English
   where one is missing), with a test – never by writing it German first after all. Its lines in the other six
   languages, German included, come in the same commit (user decision, 22 November 2026); add a row part for it in
   `src/content/ideas/languageStatus.ts`, `"text"` where the recordings still wait (made only when the user asks).
   When you change a sentence in its first language that already has translations, delete or update them
   (`phrases.test.ts` fails on a left-over one).
5. **Add its card** to `CARDS` in `catalog.ts` after the other trail levels: `{ id, emoji, title, kind: "trail", level:
   () => import("./trail/<level>").then((m) => m.<LEVEL>_LEVEL) }` – the start screen shows it from there, and the level's
   code loads only when its card is pressed (`catalog.test.ts` checks it against `TRAIL_LEVELS`). If the start-screen note mentions the levels or keys, keep it true.
6. **„Weiter“ picks it up**: `cards.tsx` goes on in `CARDS` order – nothing to add.
7. **Mark the idea done**: `done: true` (what is left becomes a new idea, see CLAUDE.md) in
   `g-little-adventures.ts`, and add the level to „Levels so far“ in
   `src/games/elevator/trail/CLAUDE.md` with its stations in one line.

## Hard rules (from the parent – never break)

- **No text for the child.** Nothing written in the picture, on things, signs or
  buttons. `title` is for the parents' start screen only.
- **Speech in the level's first language** (English for new levels) or the app language's translation, and only with „Vorlesen“ on: `ask`, `done`, `away.say`,
  `finale.say`. Short words, present tense.
- **Nothing is pointed at** beyond what `TrailPlay` shows by itself: before each tap
  yellow footprints lead to the child's pale ghost, standing where the tap takes it and
  doing what it will do there, the button shows the thing it gets (or feet, or
  stairs), and a thing to pick up has a dashed yellow ring round it and waits pale, ringed the same, in the
  backpack. No extra arrows, frames or hands; at an obstacle the `why` bubble explains and the bag's right
  thing glows. The goal is shown in the bubble only when it goes away – reminders never show it again.
- **One action button**, the same in every level (drawn by `TrailPlay`, framed, next to
  the bag along the screen's bottom edge, under the child). Don't add buttons, and no other way
  to leave than `GameShell`'s.
- **Room for bag and button under the child.** The screen puts the child's feet just above them
  and zooms tall screens in, so keep what matters (things, creatures, bubbles) above the ground and
  within about 650 above the child's feet; nothing a child must see lies more than ~200 below the ground
  at a stop.
- **Things fit together.** What an animal wants is what it really eats or plays with
  (a dog a bone or a ball, a horse a carrot, ducks bread), and a thing comes from a
  place where it belongs (the bone from the pet shop, not a pretzel from the bakery).
- **Things stand out from their background**: a colour that differs from the grass,
  wall or wood behind it, and a dark `INK` outline – no green thing on the meadow, no
  brown plank on the brown shed.
- Every wrong try is funny (a head shake and a silly sound), never an error.

## Checks before you finish

Its menu card needs its picture: `bun run previews <its menu's folder or address>` writes it into the `vorschau/` folder (a new menu: add it to `MENUS` in `tools/previews.ts` and pass `previews` to `GameShell`); look at it before committing.
Its page or level also needs its share picture, the one a link sent by WhatsApp shows: a recipe in `tools/shareSources.ts`, `bun run share <name>`, and what it shows in every `src/content/share/<lang>.ts` (root `CLAUDE.md`, Search engines).

1. `bun run verify` – `levels.test.ts` runs for every level in `TRAIL_LEVELS`: unique
   station ids, ground and stations left to right, the bag never over three and
   always holding what the next obstacle needs, only the last station frees the
   goal, stair steps on the ground, a creature's `why` bubble on the screen next to the child. Also the unique-`@keyframes` and ideas tests.
2. Play it through in the preview (`preview_start` with `dev`, `/kleine-abenteuer/`,
   pick the level): **Space** walks on at every station, **1–3** pick from the open
   bag. At every obstacle try a wrong thing first (shake, sound, it flies back, the
   right one glows), then the right one. Does the `why` bubble sit right above the creature, and is its
   picture easy to read? Look at each station: is the thing visible
   and does it stand out, does the obstacle react, does the scenery change when
   solved, is nothing cut off at the screen edges, does nothing hide behind bag and button? Climb takes
   one press; the child walks to each obstacle by itself. At the
   end the goal comes back, hearts, stars and notes rising, and the cards (1–4) include the new level.
   `document.getAnimations()` is empty right after load; the console has no errors.
3. Play „Der Drachen“ once too if `TrailPlay.tsx`, `items.tsx` or `trail.css`
   shared parts changed.
4. Commit on the branch (`Kleine Abenteuer: <what>`), merge into local `main`, never push.
