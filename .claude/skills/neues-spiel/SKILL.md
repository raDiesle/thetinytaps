---
name: neues-spiel
description: Add a new game to Little Steps to Grow – folder, start screen, settings, page, route, home menu, docs and checks. Use when the user asks for a new game or wants to build an idea from the ideas page (e.g. "mach N-12") that is a game of its own, not a new mode of an existing game.
---

# New game

Read the root `CLAUDE.md` first (toddler rules, style). Pick the closest existing
game as reference and copy its patterns: `shadows/` (small, cards and drag),
`elevator/` (SVG story with a script of waits), `socks/` (a game that plays at once).

If the idea fits an existing game as a mode or level, add it there instead
(`modes` on its `GameShell`) – fewer games in the menu are easier for parents.

## Files

```
src/games/<game>/          folder name: short English word (marbles, elevator)
  <X>Game.tsx              start screen: <GameShell title emoji modes mode onMode level settings>
  <X>Play.tsx              the game, mounted only while playing; props: settings (+ mode)
  settings.ts              <X>Settings, DEFAULT_<X>_SETTINGS, <X>_SETTINGS_KEY = "tinytaps.<game>.v1"
  content.ts               English texts (the first language of everything new), pictures, sentences
  <game>.css               all styles; every class prefixed (`elev-`, `shadow-` …), CSS is global
  CLAUDE.md                what the game does and where its parts are (see below)
src/pages/<X>Page.tsx      useTitle("<Titel>"); return <XGame />
```

Wire it up (the tests in `src/content/content.test.ts` fail if one is missing):

1. Route in `src/App.tsx`, German path with trailing slash in the link (`/aufzug/`).
   Lazy-load it like the other pages.
2. `CATEGORIES` in `src/content/games.ts`: the game in the fitting category.
3. The idea in `src/content/ideas/<area>.ts`: `done: true` (what is left becomes a new idea, see CLAUDE.md).
   And its address in `SEO_PATHS` (`src/content/seo.ts`) and its German entry in `src/content/seo.de.ts`: a title with what parents search for (see the research
   on `/management/`), a description of 80–160 characters and a short text; true to what the game does.
   The same three in English in `src/content/seo.en.ts` (what English-speaking parents search for), for the
   page at the plain address (English is the root), and in the other five app languages in `seo.<lang>.ts` (search texts always come in all seven).
4. One line in the README structure table and the roadmap.
5. Written English first and translated at once into all seven app languages, German as one of them (root
   `CLAUDE.md`, user decision, 22 November 2026): the title and blurb in the game's `names.ts` as
   `{ en: "…", de: "…", … }` (`EnglishFirst`), start-screen and in-game texts as `t({ en: "…", de: "…", … })`; the
   game's row in `src/content/ideas/languageStatus.ts` marks every language, `"text"` where its lines still wait for
   their recording (recordings only when the user asks). Its search texts come in all seven languages too (step 3).

## Settings and shared parts

- `useGameSettings(KEY, DEFAULTS)` in `<X>Game`; include `speech` and `sounds` fields
  if the game talks or makes noise – they are filled in from the home page options.
  Defaults: `speech: false`, `sounds: true`.
- A game has no „Über das Spiel“ (`GameShell` has no `info`, user decision, October 2026) and a new game no `settings`
  („⚙️ Einstellungen“): it explains itself by playing
  (glow, pointing hand, a reaction to every tap), and what a switch would choose is decided once, the way that plays
  best. Only if the user asks for an option, put it into `settings` with `SettingsGroup`, `Toggle`, `Choice`
  (`src/components/SettingControls.tsx`) – only options, no description; never an own switch for
  Vorlesen, Töne, Musik or Sprache, the home page sets those for all games.
- Sounds: build on `note()` and friends in `src/lib/sfx/core.ts` (the new sound goes into the topic file it fits), or `playRecorded(name, fallback)`
  for a recording in `src/lib/sounds/`. Voice: lines are
  said from their recordings with `recordedVoice` (`src/lib/voice.ts`), never `speak()`; there are no speech or sounds settings.
- End of a level: `<GameEnd onAgain next />` from `src/components/GameEnd.tsx`.
- Leaving is handled by `GameShell` (hold Esc / ✕). Never add another exit.

## The game itself

- Every tap and every key does something at once – also "wrong" ones, which do
  something nice instead of an error. Keys: letters, digits, arrows, Space, Enter.
- Nothing to read; big targets (≥ 60 px on a phone); works upright and landscape.
- Every tappable thing carries `data-tap` (`tapState({ goal, done })` for the right answer / one tapped already),
  so taps next to it count too (`src/lib/tapTargets.ts`); react on `onPointerDown`, not `onClick`.
- Still and silent until the child acts.
- A figure that stands for the child (its own face, a child walking through the game) follows „Junge / Mädchen“ from
  the home page: ask `useFigure()` (`src/lib/common.ts`) – or reuse `Kid`/`useHero()` from `src/games/elevator/kid.tsx` –
  and add the file to `CHILD_DRAWINGS` in `src/figure.test.ts`. Never a choice of the game's own for it.
- Drawings in SVG components with CSS animations; generated pictures via `/bild-erzeugen`.

## CLAUDE.md of the game

Start with `# <Titel>`, the route and the idea id, then a paragraph on how it plays
and which file holds what. Add notes that save the next session time: dev helpers
(`?level=`, `window.__x.seek`), rules learned from feedback, what not to break.

## Checks before you finish

Its menu card needs its picture: `bun run previews <its menu's folder or address>` writes it into the `vorschau/` folder (a new menu: add it to `MENUS` in `tools/previews.ts` and pass `previews` to `GameShell`); look at it before committing.
Its page or level also needs its share picture, the one a link sent by WhatsApp shows: a recipe in `tools/shareSources.ts`, `bun run share <name>`, and what it shows in every `src/content/share/<lang>.ts` (root `CLAUDE.md`, Search engines).

1. `bun run verify`; add a `<game>.test.ts` for content rules (unique ids, every
   sentence non-empty, references between lists exist).
2. Preview (`preview_start` with `dev`): start screen, every mode, touch and keys,
   the end of a level, leaving with Esc held. `document.getAnimations()` is empty
   before the first tap.
3. Commit on the branch, merge into local main.
