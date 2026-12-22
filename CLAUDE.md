# Little Steps to Grow – notes for Claude

Keyboard and touch games for toddlers. A React 19 single-page app
built and served by Bun, deployed to GitHub Pages, works offline (PWA). No backend.

## Commands (always Bun, never npm, yarn or npx)

```bash
bun run verify     # lint + format check + typecheck (the app, and the scripts in `scripts/` by their JSDoc types, `tsconfig.scripts.json`) + unit tests, all at once (about 7 s, `tools/verify.ts`; its last line says `verify: OK` or `verify: FAILED (…)` with what failed) – run before every commit (never piped into tail or grep before `&& git commit` or `&& git merge`: the pipe hides a failure and the commit or the merge into main goes in anyway – one left main half-merged)
bun run format     # format everything and apply safe lint fixes (Biome)
bun test           # unit tests only (about 17 s one file after the other, `bun test --parallel` about 7 s; one file: `bun test <path>`, < 1 s); bun test --watch while working
bun run build      # production build into out/ (tools/build.ts) – never `bun build`, that is Bun's bare bundler
bun run lint       # Biome alone; bun run typecheck: tsc alone (both are part of verify)
bun run previews   # the menus' pictures of the games, see „Menus show pictures from the games“
bun run share      # the pictures of shared links (og:image), one per page and level: what is missing, or `bun run share <words>` anew, see Search engines
bun run voice ...  # recordings with ElevenLabs (paid, only when asked), see Rules for every game
bun run image ...  # picture with Gemini, see /bild-erzeugen
bun run paid       # every approved paid request at once (voice queue, cheap pictures, lists the sounds) – only in a Claude cloud session (/paid-queue), see Working here
bun run media push # takes new MP3s to Cloudflare R2 and out of the working tree before a commit (`pull` fetches the second copy, `check` asks R2 for every listed one main lacks, `repair` uploads missing ones from the second copy), see Architecture
bun run song ...   # measure a song from Suno, see /musik-erzeugen
bun run picture-key <key> # which picture a picture key names (three taps on the shelf's name show the keys), see Working here
bun run perf ...   # how smoothly the games run on a ten-year-old Android phone, see Language and style
bun run video intro # the YouTube videos' intro as an MP4 into video-out/, frame by frame, see src/video/CLAUDE.md
bun run guard      # in a Claude cloud session: is every picture made here pushed and every recording on R2? A red box says what would be lost (also at the end of every cloud turn, `paid` and `ship`), see Working here
bun run ship       # in a Claude cloud session after every finished task: merge into main, push, delete the branch, see Working here
bun run dev:restart # after every merge into local main: restarts the repo root's dev server if one runs, see Working here
bun run frames     # do the two frames of each moving picture stay the same scene? --scenes: every picture of a story
```

Bun does everything: installs, runs the scripts and tools (`[run] bun = true`, no Node needed), tests, bundles
(`tools/build.ts`) and serves (`tools/dev.ts`, `tools/preview.ts`); no other bundler, no Node.
`bunfig.toml` keeps installs safe and `src/packageSafety.test.ts` checks it stays so: only the public npm
registry, only versions at least 3 days old (`minimumReleaseAge`), no install scripts (also none of Bun's built-in
trusted list: `trustedDependencies: []`), no packages fetched on the fly, a text lockfile, and no lifecycle or
`pre…`/`post…` scripts in `package.json`, which `bun run` would run unseen around another (a step goes into the
script itself). Why each package is there and whether to replace it: study `abhaengigkeiten`. Never loosen these; a version younger than three days only when the user names it, for that one command (`bun add --exact --minimum-release-age=0 <name>@<version>`, as html-to-image 2.0.1 on 21 December 2026), never by lowering `minimumReleaseAge` or excluding a package in `bunfig.toml` (the frozen install of the deploy takes what the lockfile holds); the app's font is no package but `src/styles/fonts/` with its licence; add a package with `bun add --exact <name>` (`-d` for tools), never with `bunx`
or `bun x`, which fetch past the lockfile. Tests import from `bun:test`.
What a bundler adds to the code comes from one Bun plugin (`tools/appPlugin.ts`), used alike by build, dev server
(`bunfig.toml`, `[serve.static]`) and tests (`src/testPreload.ts`): a folder of files is `import files from
"./bilder/*.webp?glob"` (relative to the importing file – an `@/` path finds no files and no error says so –, one extension per pattern – Bun can't load `{a,b}` – `**` for subfolders; on the dev server a file is its address under `/_src/`, read from the disk when asked for: imported,
Bun read and hashed all ~25,000 recordings before the first page, an 11 s start – never let the dev server bundle them
again, `buildTools.test.ts`), facts about the
build come from `src/lib/buildInfo.ts` (never `import.meta.env`; never a value that changes with every build compiled
into the JS, which renamed 139 of 196 chunks at each deploy – the build's time stands only in each page's
`<meta name="build-time">`, `buildTools.test.ts`), and in the build a stylesheet a module imports travels in
that module's chunk (Bun alone would load every game's CSS with the start page; the dev server still does, for hot
reload, so a game borrowing another's CSS shows only in `preview-pages` – `css.test.ts` checks the keyframes). Bun embeds
every font a stylesheet names as base64, which made the start's stylesheet 64 KB instead of 28: the build moves them out
into files named by their content and preloads the latin one (`fontsOutOfStyles` in `tools/build.ts`), and fails when a
stylesheet still holds one. Keep it that way when adding such code.
`bun run build` writes over the last build in `out/` (code review, November 2026: a build was 25–40 s, nearly all of it
deleting and writing 28,000 files; a repeated one is now about 3 s): it bundles in memory, writes only files whose content
changed (a static asset named by its own bytes is trusted by name and size, everything else compared byte by byte, each
written under a temp name and renamed), deletes what this build did not make, and hashes the worker's version from all
names plus the content of every file not named by its own bytes. `bun run build --clean` starts from an empty `out/`, as
CI always does. Never let a build step list `out/` to learn what the build made (`buildTools.test.ts`).

Dev servers are in `.claude/launch.json`: start them with `preview_start`.
Use `dev` – it moves to the next free port when another session has 3000, so
never add configs with fixed ports (only `preview-pages` keeps its 3200). Bun's dev server can stay stuck on „Could not resolve“ after a merge brought new
files with their importers; `tools/dev.ts` then restarts it on the same port (the page reloads), so a „Could not
resolve“ that stays is a real typo or missing file – never work around it in the code. `preview-pages` serves the built site with
the service worker – only once its build passes: a local build holds every MP3 and stops at `MAX_SITE_MB` (December 2026),
and the tab then shows an older build from the worker's cache, as if the new code were broken; look in `preview_logs` for
its address, and serve `bun run build --dry` with `bun run preview` on a free port instead. Sound and speech are muted when the browser
is Claude's preview (`src/lib/silent.ts`), also at the pane's phone sizes, which swap in an Android user agent without
„Claude/“ – sounds once reached the user's headset that way (user feedback, November 2026; `silent.test.ts`). A sound
must never play on the user's device while Claude tests: every sound goes through the one `AudioContext` of
`src/lib/sfx/core.ts` and speech through `speak()`, which both honour `silent`; never play audio past them.
In a fresh worktree run `bun install` first.

## Working here

- Several Claude sessions work in parallel, each in its own worktree. When a task
  is done: `bun run verify`, commit on the branch, merge into **local** `main` without asking,
  never push (and don't offer to – pushing is the user's move). When the user asks you to push `main`, run `bun run
  verify` in the main checkout on exactly the commit you push, right before it: other sessions merge into `main` between
  your branch's verify and the push, and on 21 December 2026 another session's unformatted file stopped the deploy at
  lint – a branch verified green says nothing about the `main` pushed. **A Claude cloud session ships instead** (user request,
  21 November 2026): after every task it finished well it commits and runs `bun run ship` (`tools/ship.ts`, only where
  `CLAUDE_CODE_REMOTE` is set), which merges `origin/main` into the branch, verifies, fast-forwards `main`, pushes it
  and deletes the session's branch on GitHub once `main` holds it – no question asked (where the cloud's git proxy refuses the deletion, HTTP 403, it says so and the user deletes the branch on GitHub). It stops on a dirty tree, a failed
  verify, a conflict or a refused push and changes nothing then: fix it and run it again, or, where pushing `main` is
  refused, leave the pushed branch and tell the user to merge it. It never forces or rewrites history (`ship.test.ts`). Other sessions merge into `main` all the time: merge `main` into your branch and verify there first, and when the merge into `main` still conflicts, `git merge --abort` it there at once and resolve on your branch – never resolve conflicts in the main checkout or leave it half-merged. Never squash a branch with `git reset --soft main`: `main` may have moved since you merged it, and the commit then takes the other session's work out again without a conflict (16 December 2026: thirteen ideas and half a study) – merge, and look in `git diff --stat main` for files you never touched before committing. Each session may run a dev server on its own
  port, so when you hand merged work over, name the URL of the one running from the repo root (local `main`) –
  the user once checked another session's server by mistake. **After every merge into local `main`, run `bun run
  dev:restart`** (`tools/restartDev.ts`; user request, 5 December 2026): it restarts the repo root's dev server on its
  port if one runs and does nothing when none does – never start one there, and never check first whether the merge
  already shows (a running dev server misses new files, a changed `index.html`, new exports between modules, changed
  CSS rules and changed data in a module, so checking cost time and still handed over stale URLs). Name the URL it
  prints. A server started before `dev:restart` existed is left alone and named by it: tell the user to restart that
  one once by hand (`bun run dev` in the repo root).
  Shared files many branches touch (`ScenePlay.tsx`, `src/lib/sfx/`, `src/styles/`,
  `src/content/ideas/`): keep edits there small and local, so merges stay easy.
  Before building something bigger in a game, merge local `main` into your branch and read the game's latest
  commits and `CLAUDE.md`: another session may already be building the same thing (two sweets stories once
  had to be folded into one), and its new rules apply to your work too.
- A paid run (`bun run voice make`, `bun run image`) finishes before the Mac may sleep or go offline: never tell the
  user a sleeping Mac loses nothing (user feedback, November 2026). A request on its way when the lid closed was made
  and charged by the service while its answer never came, and the line had to be bought again; so the voice script
  never sends an unanswered request again (`ANSWER_LIMIT_MS`) and keeps the Mac awake while it runs. When the user wants
  to stop for the night, say how long the run still takes and let it end first.
  Tapsi's voice (`stimme.json`) was made with Voice Design and lives only in the first ElevenLabs account and its
  workspace: no other account's key can use it, and it can't be shared there (November 2026: hours went into looking for
  it under a second key). While the first account's credits are spent, the second account (`ELEVENLABS_API_KEY_2` in
  `~/.zshrc`, used as `ELEVENLABS_API_KEY="$ELEVENLABS_API_KEY_2" bun run voice …`) records with clones of Tapsi made
  by `bun run voice clone` from about 2.5 minutes of the original's takes in one language: „Tapsi Coach (Klon)“ from
  English for en, zh, hi, es and ar (`--voice iGb9o2uzfokG3rIleRfg`), „Tapsi Coach (Klon de)“ for German
  (`P8WiXqMIbsXF2nUgvRI0`) and „Tapsi Coach (Klon ru)“ for Russian (`wlDm46LsfSYnFAMs48Uv`) – the user chose the clone
  of the language's own takes over the English one by ear (November 2026), always with `--parallel 2` (Starter allows 3
  requests at once, the default 4 stopped a run); check a key's account first
  (`bun run voice credits`; both are Creator plans since November 2026, the first with Tapsi's own voice). The clone sounds close, not the same: use it for
  whole parts or languages or whole rounds (a pair, a scene: what is heard together comes from one voice), and say so in `languageStatus.ts`. Where a queued job needs Tapsi's own voice and the first account's credits are spent, `/paid-queue` records it with the clones anyway, each language with its own clone above, rather than waiting (user decision, 7 December 2026, for the Schatzinsel's new paddling lines inside a story told in the original) – the job then runs as several `voice make` calls, one per clone. It speaks Chinese, Hindi, Spanish and Arabic well though made from English takes (checked with `whisper-cli`, which writes Hindi in Urdu letters).
- **Only what ElevenLabs licenses for commercial use is made with it** (user decision, 21 November 2026): every
  recording, sound or song from ElevenLabs must be allowed in our YouTube videos (monetized too), so it comes from a
  paid account (the free plan has no commercial license) and from a model or service that plan's commercial license
  covers – never a Beta Service, which ElevenLabs leaves out of it, and music only under terms that name YouTube or
  social media. The voice script records only with a model on its `LICENSED_MODELS` and refuses a free account before
  the first paid request (`requireLicense` in `scripts/elevenlabs-voice.mjs`, `src/elevenLabsLicense.test.ts`); a new
  model joins that list, and a new kind of ElevenLabs output (sound effects, music) gets the same check, only after
  ElevenLabs' own pages show it is no Beta Service and its terms allow publishing („Can I publish the content I
  generate on the platform?“ in the help center, the service-specific terms) – read there, never assumed.
  **Sound effects are never generated with ElevenLabs** (user decision, 21 December 2026): they come from its existing
  free sound library (elevenlabs.io/sound-effects), downloaded while signed in to a paid account, whose terms let a
  downloaded sound be built into apps and videos but never passed on alone (`src/lib/sounds/README.md`, „From
  ElevenLabs' sound library“; `soundQueue.test.ts` fails on code calling the sound generation).
- **This Mac reaches neither ElevenLabs nor Gemini** (user decision, 21 November 2026): the company's Zscaler answers
  every request to api.elevenlabs.io and generativelanguage.googleapis.com with „Website blocked“, for good. So never
  start a paid run here (`bun run voice make`, `try`, `clone`, `credits`, `bun run image` with a prompt, `queue --make`,
  a download from ElevenLabs' sound library) and never look for a way round the filter; the scripts ask before their first
  request and stop with a pointer to the queue (`scripts/networkFilter.mjs`). Every prompt that would go to Gemini or
  ElevenLabs – a picture, a recording, a sound effect – goes into a queue instead, in the same commit as the work that
  needs it: pictures into `src/content/pictureQueue.ts` as always, recordings as a job in `src/content/voiceQueue.ts`
  (parts, languages, the account and clone its voice lives in – `voiceQueue.test.ts` checks them), sound effects into
  `src/content/soundQueue.ts` (what to look for in the library, about how long, the file; `soundQueue.test.ts`). The game's code is wired up
  before (a picture plays once its file is there, what still waits for it stays out of the built site), and what is
  left to do once the file comes – a crop, a line of code, `bun run previews`, a placeholder to take out – goes into the
  entry's `after`, so the session that makes it finishes the task without this conversation. Then merge into local main
  (pushing stays the user's move). **The queue is made only in a Claude cloud session** (claude.ai/code, user decision,
  21 November 2026): its container is outside Zscaler and its environment holds `ELEVENLABS_API_KEY`,
  `ELEVENLABS_API_KEY_2`, `GEMINI_API_KEY` and the four `R2_…` settings (recordings and sounds go to R2, see Architecture) as secrets, so once main is pushed the user starts a cloud session on the
  repo and says `/paid-queue` (`.claude/skills/paid-queue/`: `bun run paid --dry`, `bun run paid`, the sound effects,
  look at everything made and redo what is wrong, do each `after`, take what was made out of its queue in the commit
  that brings its files, `bun run verify`, `bun run ship`). Running `bun run paid` on another computer (the user's
  Windows PC) as a bare script without Claude is deprecated (user decision, 21 November 2026): nobody looks at the
  pictures there, redoes a wrong one or finishes the work round it – never suggest it again, nor a VPN or proxy. It
  should happen by itself (user request, 21 November 2026): a scheduled task starting a fresh cloud session each
  evening with „Run /paid-queue“ – scheduled tasks are off for the organization so far (an admin turns them on under
  Organization settings → Capabilities); create it once they are on. Whether anything is open for Claude Cloud is the
  first thing on `/management/` (`CloudQueueStatus`, right under the title, `CloudQueueStatus.test.ts`), each queue there one short line folded open to its whole list (🎙️ Stimmen, 🔊 Geräusche, 🖼️ Offene Bilder; user request, 21 November 2026: never a section of its own further down again). `scripts/paid-queue.mjs` refuses to start where the filter answers. A cloud session
  asked to work on the queue may start the paid run there – the rule against paid runs is for this Mac. **A cloud session makes the pictures of
  its own new work itself**, in the same session, before handing it over (user feedback, 22 December 2026: three
  stories written in a cloud session were left waiting for `/paid-queue`): `bun run image queue --make --only <its
  folders>` keeps to them (the sheets they don't fill forced too, where the work is only done with every picture), then it
  looks at them and does their `after` as `/paid-queue` would; the rest of the queue stays for `/paid-queue`. A
  refusal of the service (a 402 for spent credits) is told to the user, the pictures left queued. The free parts
  still run here (`bun run voice make --dry`, `bun run image queue`, `bun run paid --dry`). A job, picture or sound
  leaves its queue in the commit that brings its files (for an MP3 its line in `media.txt`).
  **Nothing paid for is lost with a cloud session's container** (user request, 21 December 2026: pictures or recordings
  that never reached git or R2 would be made and paid for again by the next session, unnoticed): `bun run paid` writes
  a test file to R2 before the first credit and pushes each job's takes to R2 at once, a redone picture is noted as made
  in `src/content/picturesRedrawn.json` the moment it is saved (`tools/pictureMade.ts`), pictures are committed and the
  branch pushed right after they are saved, and `tools/paidGuard.ts` (`bun run guard`; the Stop hook of
  `.claude/settings.json` at the end of every cloud turn, the end of `paid` and of `ship`, which also pushes the branch
  when it stops) shows a red box of everything that would be lost – a Gemini batch still running too, whose pictures are paid and would never be fetched once its note in `.git/image-batches/` goes with the container (`bun run image fetch --wait` first). When it shows one, the session's last message opens
  with that warning, big and plain – never a quiet line (`paidGuard.test.ts`).
- **A backup the user asks for is one ZIP without the YouTube videos and without git's history** (user decision, 16
  December 2026: the first one was 9.7 GB, 8.1 of it videos and 0.8 the history; like this it is about 0.8): the newest
  state of `main` (`git archive`) in three folders, `code`, `mp3` and `bilder`, each keeping the repository's paths, so
  laid over each other they are the whole project again. The MP3s that stand only in a `media.txt` belong in it too,
  since git lacks them: `bun run media pull` first, then `media-store/`. No keys (`.env*`, `settings.local.json`),
  `node_modules` or `out/`. It goes beside the repository (`thetinytaps-backup-<date>.zip`), is unpacked once on trial,
  and the user takes it to Google Drive. Videos or the history only when the user names them.
- **Every game with many scenes or rounds names the one on screen in the dev server** (user request, November 2026): a
  `<DevTag code id />` (`src/components/DevTag.tsx`) in the bottom right corner, visible only when `DEV`, with a short
  code (topic letter + number, „C07“) and the full id, so feedback can say exactly which scene is meant. A new game of
  that kind mounts one (so far Was gehört zusammen?, Gefühle, Was ist passiert? and the chapter books, `ChapterBook`).
- **Every painted picture has a key, shown only to the user** (user requests, 22 December 2026): a 5-letter key in each
  painted picture's bottom right corner, on the dev server from the start, on the live site only after three quick taps
  on the app's name over the shelf – never for a visitor who didn't tap so; three taps hide them again, there and on the
  dev server (`src/lib/pictureKey.ts`, `PictureKeys` mounted in `index.tsx`, kept across visits; the tools picturing the
  games hide them, `gameMoments.ts`). Each key sits at its own picture's corner and scrolls with it, none for a picture
  scrolled partly out or covered by a sheet – never held at a scrolling menu's edge (user feedback, 22 December 2026;
  `labelEdge`, `PictureKeys.test.ts`). Unique across all games and
  stories, so feedback on a wrong picture is the key alone. The key comes from the file's path, so a picture drawn again
  keeps it; `bun run picture-key <key>` names the file and where its prompt is, /management/bilder/ shows each key, and
  `/bild-erzeugen` says how to fix it. It finds the pictures on screen by their address (`allPictures`, loaded only
  while the keys show), so a new game needs nothing for it – a picture folder outside the gallery's gets no key until
  `PICTURE_SOURCES` has it. Two pictures sharing a key: the newer one's path goes into `SALTED`, never another change
  (`pictureKey.test.ts`).
- A new or changed script in `scripts/` stays `.mjs` with JSDoc types and passes verify's typecheck of the scripts,
  never `@ts-nocheck` or a loosened option: two of them spend money when they run (voice, image), so a typo must fail
  before it costs credits (`src/verify.test.ts`; code review, November 2026).
- Look for files with `git ls-files '*.ts*'` and `git grep -l`, never `find` or `ls -R` over `src`: about 25,000
  recordings under the games' `stimme/` folders flood the output (code review, November 2026). Tests list files the same
  way, through `sourceFiles` of `src/testSources.ts` (which asks git), never `readdirSync(…, { recursive: true })`:
  walking the recordings took 4.7 s per test process on a busy Mac and timed out dozens of tests (code review, December
  2026; `testSources.test.ts`).
- Commit messages: `<Game or area>: <what changed, in plain words>`, e.g.
  `Lebendige Bilder: the belt loader at the airport has wheels too`.
- Each game documents itself in a `CLAUDE.md` in its folder (loaded when you work
  there). Update that file with the code, not the README – the README only has one
  line per game, so parallel branches don't all conflict on it.
- **Feedback becomes a written rule**, so the next session doesn't make the same mistake. Write it
  generally (what to always/never do, not a note about one bug), in the same commit as the fix, into the
  file that is loaded where it matters: one game → that game's `CLAUDE.md` (its rules section);
  a Bewegungsabenteuer level → [`src/games/adventure/LEVEL-REGELN.md`](src/games/adventure/LEVEL-REGELN.md)
  (German; read it before touching a level and check the work against it); work done with a skill →
  its `.claude/skills/<name>/SKILL.md`; every game or how to work here → this file. When a rule
  already covers it, sharpen that rule instead of adding a second one; when new feedback
  contradicts a rule, replace the old one. Feedback the user gives "only to keep" about how future
  content should be made (stories, pictures) is such a rule too, not an idea in `src/content/ideas/`. The same goes for mistakes you find yourself (a failed
  check, a bug seen in the preview, a wrong assumption) that the next session could make again.
  A check beats a sentence: when a test can catch it, add the test. Claude's private memory is only
  for things that don't belong in the repo. A `UserPromptSubmit` hook (`.claude/hooks/feedback-reminder.md`)
  repeats this reminder with every message.
- Ideas live in `src/content/ideas/` (one file per area) with fixed IDs ("mach N-04"). A game with ideas of its own gets an area of
  its own (a `key` sharing the old prefix, like „Wie geht's dir?“ and „Timer“), never a run of them inside a long mixed
  area, where the user could no longer find the Timer's ideas (user feedback, November 2026). When an idea is
  built, set `done: true` there: `/management/` then no longer lists it (user feedback, November 2026: the page shows
  only what is still to decide), while the data keeps it so its number stays taken and the research and mascot tables
  still link it. Never leave an idea half done: `partial` is only a note on a done (or rejected) idea of what was built,
  and what is really left becomes a new idea with the area's next number, while a rest that is only translations or
  recordings is no rest at all (`languageStatus.ts` and the voice list track those; `content.test.ts`). An idea the user
  turns down gets `rejected: true` (kept, never deleted). An idea the user parks gets `parked: "<why, and the words that
  start it>"` (🅿️ on `/management/`): it is never built, generated or recorded with other work, never put into a batch or
  the picture queue and never offered – only done when the user says those words (H-88, user decision, November 2026).
  An idea round only collects – the user decides later what to implement, so don't offer to implement
  after one (say „umsetzen“, not the ambiguous „bauen“).
- The hidden page `/management/` (hold Papa Fox and his child on the o of „Grow“ in the home title, `Logo`; `/ideen/` is its old address) is where
  everything goes that helps the user decide: ideas, the language table, and research. Its page `/management/bilder/`
  shows every picture of the app at once, by game and story, a picture with its frames and variants side by side
  (`src/content/pictureGallery.ts`, read from the file names' conventions): a new folder of pictures gets its line in
  `PICTURE_SOURCES`, a new naming convention for pictures that belong together its rule there (`pictureGallery.test.ts`). Scrolling down it always shows
  every open idea: a tap above (the overview's numbers, the contents) jumps to its place and marks it, never filters, and
  the list's own filters last only for the visit (a stored filter kept the list short for good, user feedback, November 2026). Research (searches,
  market or keyword analyses, measurements) is written into `src/content/research/` (one file per study, joined in its `index.ts`) with its date, method,
  findings and the ideas it led to – not only told in chat. `content.test.ts` checks that its ideas and games exist.
  **Every result is documented on the management pages, never only in chat** (user request, November 2026): a study
  there, what a built idea became in its `partial`, what is left or must be checked by the user as a new idea, and a new
  page for grown-ups under `/management/` as a line in `TOOL_GROUPS` (`src/pages/management/tools.ts`, shown in the
  page's contents; `tools.test.ts` fails on a route missing there). The research has a page of its own,
  `/management/recherchen/`, grouped by topic (`area`, `RESEARCH_AREAS` in `src/content/research/types.ts`; a new kind
  of study gets its topic there), while `/management/` names only the newest; both start with a table of contents
  (`Contents`, with „↑ Inhalt“ to come back), and a new section of either gets its line there. An idea number on
  another page links to `/management/#<id>`, a study to `/management/recherchen/#<id>`.
  What a conclusion rests on and you could not read (a price behind a configurator, a law's text) you read some other
  way or ask the user for before concluding, never guess or give an impression: guessed desk calendars at 4–7 € each
  were 0.72 €, and a flip calendar first called „eher kein Spielzeug“ is one by the EU's own guidance on books.
  Research on how children feel, grow or are brought up starts from known literature and established sources – books
  by recognised authors (Gottman, Siegel & Bryson, Juul, Renz-Polster, Imlau, Graf & Seide), programmes used in Kitas
  (Papilio), and bodies like Zero to Three or the BZgA – read where they can be (a publisher's sample, a programme's
  own booklet), and only then adds school pages, parents' blogs and search suggestions; the method says which were read
  and which known only from summaries (user feedback, November 2026: a first round from Kita pages and Google
  suggestions had to be done again from the literature).

## Language and style

- **Everything new the child or parent sees or hears is written in English first** (short, simple, present tense;
  user decision, 11 November 2026: new games, features, stories, modes, lines, menus' texts – German is no longer the
  first language). What came before was written German first and stays so: a line changed in such a text is changed
  in its German (see below), never rewritten English first. Other languages come game by game: the app aims at
  German, the five most spoken languages (English, Chinese, Hindi, Spanish, Arabic), Russian and Italian
  (`src/content/targetLanguages.ts`).
  **Every new or changed text is translated at once into all seven app languages** (`APP_LANGUAGES`: German, English,
  Chinese, Hindi, Spanish, Arabic, Russian; user decision, 22 November 2026 – before, new texts stayed English only
  until the user asked): a new game, feature, story, mode, picture's name, menu text or line, and a line whose meaning
  changed, gets its translations in the same commit, unasked, in every game, German included. Written English first,
  then translated, following the rules for each language below. Recordings (ElevenLabs voice, Suno songs) still cost
  credits and are made **only when the user asks**: a translated line waiting for its recording is `"text"` in
  `src/content/ideas/languageStatus.ts`. This wins over any game's `CLAUDE.md` or skill still saying a new text „comes
  in English only“ until asked; where a game's data is built on German sentences, its first English-first part
  teaches it a part's first language (see below). Italian, a target language not yet in `APP_LANGUAGES`, waits until
  it joins them.
  Keep `src/content/ideas/languageStatus.ts` (shown on `/management/`) true in the same commit: what is there and what
  is missing, per game, as `parts` where a part (a story, a mode, the song) differs, and `"text"` where it is
  translated but not yet recorded. `content.test.ts` checks it where files tell, `inlineTexts.test.ts` checks that every
  inline `t({ en: … })` (or older `t({ de: … })`) of a game has each language its row marks as there, German included,
  and `languageGaps.test.ts` fails on any part missing an app language (the gaps left from before were all translated on
  22 November 2026) – so a new text can't be marked missing instead of translated; `"partial"` only where a language
  can't have the thing at all, its note saying why. A new game keeps its card's title and blurb in its own folder (`names.ts`,
  imported by `games.ts`, like `/zusammen/`).
  **One language for everything, never mixed**: menus, letters and keys, words and voice all follow the app language
  (🌐 on the home page, `useAppLanguage()`); no game, menu or option adds a language choice of its own (a „Spielsprache“ once
  put Russian letters under German menus, and the offline copy's choice of languages was taken out again, user feedback,
  November 2026: what is kept follows 🌐). A language joins `APP_LANGUAGES` only once the menus and the letters and
  words games speak it (`language.test.ts` checks the pack); until then packs and recordings in other languages wait
  in the code. No second language next to the first either (a „Zweite Sprache“, „Bär – bear“, was removed), and
  grown-ups choose exactly one language, in one place: 🌐. The app language starts on
  `playLanguage(…)` (`src/lib/locale.ts`): German while developing, whatever the browser says (new English-first
  texts show in English there until translated) – German is only the user's language for prompts and testing –, for
  players the first of the browser's languages the app speaks, else English (user decision, 4 December 2026: English
  is the site's own language, at its root) – never a hard-coded `"de"`. Where a game lacks the language, it plays in English, then German.
  Code, comments, docs and commit messages are English, except
  the German names of the older games, modes and content.
- **How each language sounds – the words parents use, Tapsi's neutral wording, what is always written wrong – stands in
  `src/content/texts/TRANSLATION-RULES.md`: read it before writing or translating any text** (from proofreading every
  text on 16 December 2026, study `textpruefung`; `wording.test.ts` beside it catches what a machine can see). A recorded
  line that could be said better is never changed on the way: it goes onto that study's list (idea A-74).
- **The whole app speaks German, English, Chinese, Hindi, Spanish, Arabic and Russian** (🌐 on the home page,
  `APP_LANGUAGES` in `src/lib/language.ts`): grown-ups' screens and what the child hears and sees (Russian, then the
  other five, October 2026; since 22 November 2026 every new text in all of them at once, see above). Write every user-facing text so it can be translated: short
  texts inline as `t({ en: "…" })` (a text several components share stands once in `src/lib/sharedTexts.ts`; `useT()`; typed `EnglishFirst`, the older German-first ones `Localized`, and a
  field taking either is `Texts`, all in `src/lib/language.ts`), with the other languages beside it; larger content gets a `<lang>.ts` / `*.<lang>.ts` file next to its first language's data (English
  for what is new), keyed by id, and a table by language. German has a chunk of its own
  for that (`texts-de.ts`, since „Haare waschen“, November 2026): the older German-first games need nothing there, and
  German English-first content is listed in it like any other language's. Games whose data is built on German sentences (Lebendige Bilder's items and
  `sceneLanguage`, the elevator's phrasebook keyed by German sentence) are taught to take a part's first language with
  their first English-first part, checked by a test – never by writing that part German first after all.
  A visit downloads only its own language: such a file is imported only by `src/content/texts/texts-<lang>.ts` (one chunk
  per language, loaded before the first screen; the service worker keeps only the languages played), and the game's
  table fills from there with `byLanguage(…)` – never import it from game code, or every visitor downloads it
  (`texts.test.ts` checks this). A game whose translations are big (Was gehört zusammen?, Gefühle, Kleine Abenteuer,
  Lebendige Bilder's pictures, the stories told in chapters) keeps them in a part of its own, `texts-<lang>-<part>.ts`
  (`PART_MODULES` in `src/content/texts/index.ts`), loaded with its page by `withTexts(part, …)` in `App.tsx` (the
  pictures' pages in `catalog.ts`), never in the language's chunk the first screen waits for: a new big game's
  translations go into such a part, another page that shows them loads the part too (the management page loads the
  stories' part for its voice list), what other pages name stays in the chunk (the pictures' titles, `titles.<lang>.ts`),
  and tests, tools and the video pages load everything with `loadEveryText`. The words for search engines
  (`seo.<lang>.ts`) are the part „seo“ of every language, no page's: a built page holds its own words already, so the app
  fetches them after the page has loaded (`useSeoWords` in `src/lib/seoText.ts`, which the title, `SeoHead`, `SeoText`
  and the menu's search follow; a crawler gets them before the first screen, `loadAppLanguage`), and the title waits for
  them rather than showing another first. The chunk the first screen waits for was 88 KB gz in English and 112 KB in
  Russian and Hindi, then 90 and 123 again by December 2026, and after these parts 12 (English) to 17 KB (Russian). Inline texts stay in the code with all their languages: moving them into the language
  chunks at build time was tried (October 2026) and saved too little for what it cost (the app waiting for its
  language, a reload on every switch, a build step), so don't do it again.
  A text without a translation shows in its first language – German for the older texts, English for what is new
  (`pick`, `firstLanguage`, `language.test.ts`) –; a browser voice speaks it with that language's voice – never German
  or English words with another language's voice: speak a text with the speech language of the language it is in (`spokenIn`),
  never a fixed `de-DE`. **A recording missing in the app language is replaced by the English one, else nothing plays,
  never the German one** (user decision, November 2026: a child hearing Russian or Spanish can't follow German;
  `recordingUrl` in `src/lib/voice.ts`, `voice.test.ts`): a line with several languages passes its English text as
  `say(…, { english })` (`spokenIn` and the elevator's phrasebook do), and only the games told by their voice fall
  back to the browser's voice after that. When the meaning of a line changes in its first language, translate it again in every language in the same commit,
  never leaving wrong ones. For the child: present tense, informal (ты, tú, तुम, 你), and nothing that changes for boy or
  girl – Spanish without adjectives about the child, Hindi with requests or „let's“ instead of gendered verbs, Arabic
  with „let's“ (هيّا ن…) instead of an imperative. Grown-ups: вы, usted, आप, Arabic plural. Names the voice says
  (Tapsi → „Тапси“, „塔普西“, „टैप्सी“, „تابسي“) are written in the language's own script, never in Latin letters inside a
  Russian, Chinese, Hindi or Arabic sentence (the tests check those four for Latin letters). Keys that stand for
  letters take the letter at their place on that language's keyboard: Cyrillic at ЙЦУКЕН (`cyrillicKeys.ts`),
  Devanagari at InScript (`devanagariKeys.ts`, a Shift letter also on its key without Shift), Arabic on the Arabic
  keyboard (`arabicKeys.ts`); Chinese types pinyin on Latin keys. Arabic text runs right to left (`:root[lang="ar"]`
  in `base.css`) while pictures and layout stay as they are. Only the management page and Impressum and Datenschutz (German law) stay German; the pages for search engines come in all seven languages (see Search engines).
- Texts for parents (the home page's foot, the SEO texts' prose) speak as the parents who made the app: warm,
  flowing sentences in our own words, the way one parent tells another. The user's notes on what to say are a rough
  guide, never wording to copy or to turn into a list of steps (user feedback, October 2026).
- Comments explain *why* and what a thing is for, in plain sentences; every exported
  type, field and function has a short `/** … */`. Match that density.
- Names are English (`ScenePlay`, `useGameSettings`); folder and route names of games
  are German where they are user-facing (`/bilder/`, `/aufzug/`).
- Bun's bundler writes every `:is(…)` holding an element out three times, as `:-webkit-any(…)`, `:-moz-any(…)` and
  `:is(…)`, and Chrome weighs `:-webkit-any()` as a class, not as its arguments: `.x > :is(button, span)` then beats a
  later `.x .open > button`, and the later rule seems to do nothing (the Belohnungstafel's stepper, December 2026). Where
  a later rule must override it, write the list out (`.x > button, .x > span`) instead of `:is()`. `:where()` is kept.
- Container units (`cqw`, `cqh`) measure the nearest container *above* the element: on the container itself (its own
  padding, gap) they measure the next one up, often the whole window, so size only a container's children with them.
- CSS is global and each game's CSS arrives only when the game is opened: prefix
  classes and `@keyframes` by game or scene (`el-`, `bs-`), a prefix no other game has (the Counting Tower and
  Tippzauber both used `tw-`; `css.test.ts` now fails on a prefixed class two games style); never style another
  game's classes. A game using another game's parts imports that CSS itself. Keyframes a game borrows
  (`pop-in`, `wiggle`, `bob`, …) live in `src/styles/animations.css`, which every page loads – never use
  keyframes from another game's CSS (`css.test.ts` checks it). Game sheets arrive in any order (the shelf preloads
  them), so a class a game styles alone is prefixed even when it looks private: Was gehört zusammen?'s boxes carry
  the class `scene`, and the scene engine's root rule is `.scene-root` for that reason (code review, November 2026).
  A shared component's CSS lives beside it in `src/components/` and is imported by the component
  (`touchKeyboard.css`, `tapHint.css`), never kept in `globals.css` for it: the start's stylesheet holds only what
  the menus and every game need. Layers that order things across the whole page have names, `--z-…` on `:root` in
  `src/styles/base.css`; a z-index above 10 is never a bare number in `src/styles/`, only local stacking inside one
  component stays a literal, and a new page-wide layer gets its name and its place in the comment there (`css.test.ts`).
- Drawings are SVG in React components, animated with CSS classes; no image files
  unless an emoji or drawing can't do it (`public/images/`, `bilder/` folders).
  Phones must keep up: what moves across a big picture as a whole (a scrolling world, a camera) is an HTML layer of its
  own (its own svg in a `div` with `will-change: transform`, or the whole world's svg moved by a CSS transform like
  Kettenreaktion's `cameraLayer`), never a moved group inside one big svg nor a changing `viewBox`, which the browser
  paints whole again in every frame; and a big still drawing is built once (`useMemo`, `memo`), not again with every
  tick, step or key (Zähne putzen and Kleine Abenteuer both stuttered on phones from this). What moves on every frame
  moves by CSS (`transform`, `opacity`, `filter` of an HTML layer), never by React drawing it again per frame, and only
  what the child is busy with moves (waiting figures stand still). Any CSS animation of an element *inside* an svg, and
  of `mask-position`, `background-position`, `clip-path`, a `background` colour (a page's colour fading per letter rastered
  the whole screen 54 times a second; `PageColor`, `css.test.ts`) or a size, has the phone paint that whole svg or box again in
  every frame: a glow pulsing over the teeth with the lips in one svg, and a shadow band slid across the page beneath
  as a moving mask, each repainted most of the screen 60 times a second. Give such a thing a layer of its own (its own
  svg or element) and animate that layer's `transform` or `opacity`: a small figure that sways or glows is a small
  HTML layer round its own little svg, and the HTML moves, not a group inside (even small svgs animating inside kept an
  old phone's main thread busy; Zähne putzen's monsters, `Sprite`). Chrome does composite a `transform` or `opacity`
  keyframe on a group inside an svg, but still lays the whole svg out in every frame, and Safari (iPads) repaints it all
  (study `svg-animation-leistung`, November 2026) – so the rule stands; where something still moves inside an svg, its
  keyframes use `transform`, never the separate `translate`, `rotate` or `scale` properties, which Chrome never
  composites there (`css.test.ts` names the keyframes checked to run on HTML elements, where they are fine). A layer is only as big as what it shows: a phone
  rasters a changed layer in bands as wide as the screen. Never an attribute selector inside `:has()` (`:has([aria-label=…])`)
  nor `*` after it (`.row:has(…) > *`): while such a rule is loaded Chrome restyles the whole page at every change of the
  DOM, and the shelf preloads every game's CSS, so two games' rules made the book's take-out stutter (November 2026;
  `css.test.ts`) – mark the element with a class, put the attribute on the element that carries `:has()`, and name what
  the rule styles. Likewise a class toggled while playing (a pause, a state) is prefixed by its game and never followed
  by `*` or a bare tag (`.x.paused .stage *`): Chrome restyles every element under it at each toggle, and since it keys
  such rules by the class's name across all loaded CSS, one game's `.paused … *` restyled another's whole picture
  (Zähne putzen's 1300 elements at every pause, December 2026). A pause holds a picture's animations with `useFrozenWhilePaused` (`src/lib/frozenWhilePaused.ts`, a playback rate of 0 through the Web Animations API), never a rule after a pause class (the Timer, Hände waschen and the marble runs, A-63/A-64; `css.test.ts` fails on a state class of a game's `…-play` root followed by `*` or a bare tag, and on a bare `.paused`). Nothing heavy runs while a book flies or a page turns: a new page is drawn before the motion starts, its pictures decoded (`picturesReady`: the menus' pictures arriving mid-flight cost a stutter),
  never in its middle, and loading other pages' code waits (`holdPreloads` in `src/lib/preloadPages.ts`); what a game downloads meanwhile (a song in pieces) never draws the whole game again per piece – only the small part showing how far it is follows it (Zähne putzen, December 2026).
  `bun run perf` measures it: it plays each game in headless
  Chrome as a ten-year-old Android phone (6× slower CPU, 640×360 at 3× pixels) and fails a stretch over the budget
  (`tools/perfScenarios.ts`: p95 frame ≤ 34 ms, ≤ 0.5 frames over 50 ms a second, main thread ≤ 60 % busy, and ≤ 30
  screens of pixels rastered anew a second – the GPU's work, which a gaming phone's 120 Hz screen doubles). Until
  November 2026 it rastered at 1× and counted the idle seconds of collecting its trace into every stretch, so it found
  nothing while the user's phone stuttered: when a phone stutters and the tool says it's fine, doubt the tool first.
  Until 26 November 2026 it also sized each rastered tile by its memory address alone, which Chrome reuses for tiles of
  other layers and sizes, so the screens rastered a second swung 21–39 on the same code and could read half the truth
  (A-41): a tile is now found by address and layer in the snapshot after its raster (`tools/perfTrace.ts`,
  `perfTrace.test.ts`), and raster numbers from before that date in `tools/perf-history/` don't compare with later ones. A stretch that
  starts with a tap also counts the frames before the motion, where the next page is drawn while the screen stays still,
  and whether it catches them depends on when its counter starts: before blaming a motion, compare where the stutters
  fall with when it starts (in „Buch aus dem Regal nehmen“ all of them fell in the 0.2 s before the book lifts, and
  splitting that work over two frames only added one, since neither half got under 50 ms; November 2026). So a stretch
  meant to measure a motion that starts a moment after its tap waits for it with `startWhen` (`tools/perfScenarios.ts`):
  the stretch begins with the first moving frame, and the wait from the finger landing is a number of its own with its
  own limit („tap to lift“, about 0.3 s on the old phone) – never one stretch judging both by chance. A new game,
  or a new part that moves a lot, gets a scenario there; run it after changing what moves, and after changing a page a scenario taps through (the home page's cards became a bookshelf and its menu scenario failed until the weekly run; `bun run perf <name>`,
  `--profile` names the functions that cost – its profiler starts with the page, never with a stretch, where starting it
  gave every stretch a stutter of its own in its first 0.4 s (A-47) –, `--shots` shows what was measured). A stretch's numbers swing with where it
  falls in a game's own clock (Zähne putzen's „Putzen: Los!“ passed and failed on the same code, and a marble run's
  start painted 21 and then 39 screens a second, November 2026): before blaming or crediting a change, measure `main`
  the same way on the same day, both with `--repeat 3`, which plays each scenario three times and judges each stretch by
  its median with the spread beside it – one run alone says nothing there –, with
  `--seed <n>` where a game deals its rounds at random (both builds then play the same ones), in turns rather than one
  build after the other (A-39), and never across days: whether the Mac is in low power mode (`pmset -g`, `powermode 1`)
  or busy belongs beside the numbers –, and `--trace` (paint per element in the trace) tells
  which layer is painted how often. A stretch after one that taps everything starts wherever those taps left the game: start it
  from a reload (`{ eval: "location.reload()" }`, a wait, then the fullscreen question's `.screen-hint-button`), as
  „wie-gehts-dir“ does – its second stretch waited for a screen it never reached, and nobody saw it until it was run. After each stretch the tool reads its trace for
  seconds while the game plays on, so in a game running by its own clock every stretch jumps to its part first (`toTeethPart`) and
  its `--shots` picture is looked at: „Brüllen“ once measured the brushing (December 2026). The build ships React's production code
  (`PRODUCTION` in `tools/appPlugin.ts`, checked in `buildTools.test.ts`): without it every game ran several times slower.
  A scheduled task on the user's Mac (`tinytaps-perf-weekly`, Mondays) measures every game, keeps the numbers in
  `tools/perf-history/<date>.json` to compare with the week before, and turns a game over budget or clearly worse into
  an idea „Leistung: <Spiel> …“ in `src/content/ideas/a-all-games.ts` – the user picks it, the run fixes nothing.
- **The app's mascots are the fox and the bear** (Tapsi is a fox, the book's readers are a fox and a bear family; user
  decision, October 2026 – the fox alone was dropped with the address toddlerfox.com): they come back as a motif in
  the games, so a child finds them again – but **only where they belong to the game** (user feedback, November 2026):
  a figure the game shows and that acts in it (Mitmachen's child hopping the number, a family that a hideout lets out
  when tapped, a part the child plays like Tapsi in Bewegungsabenteuer), or a
  role the picture already has, taken by a fox or bear instead of a person (the baker, the doctor, the driver). **Never
  as decoration**: no family standing by, pointing, watching, walking through a picture or cheering beside the end's
  buttons – children want to tap it and think it belongs to the game, and a game wants as few things and movements as
  it can have, so no child is flooded. Families like that (in Zählen, Wörter tippen, „Wer schaut da raus?“, Socken-Paare,
  Mitmachen's grown-up, seven Lebendige Bilder, every Timer picture and every `GameEnd`) were taken out again – and the
  Timer's children that did act (basket, hose, candle) looked odd as drawings in its calm pictures and went too;
  `Mascot.test.ts` lists where a whole figure may stand and what it does there. People may stay, and a bear is as welcome as a fox (never turn a bear
  into a fox). Animals that are a game's subject (the farm's cow, the Gefühle animals) stay what they are. Games get them
  step by step from the table „🦊🐻 Fuchs & Bär“ on `/management/` (`src/content/ideas/mascotStatus.ts`, area D): a game
  that gets its fox or bear marks it there in the same commit, and a new game or picture adds its row or task.
  Pictures from Gemini wait there and are made together in one batch when the user asks, since a batch costs less.
  In every picture a fox or bear wears clothes (user feedback, November 2026; the style blocks of `/bild-erzeugen` say so).
  **Every fox or bear drawn in SVG has the one shared head** (`MascotHead`, or the whole `Mascot`, in
  `src/components/Mascot.tsx`, with its colours `MASCOT_COLORS` for the body round it): drawn like the Gemini family
  pictures (`bilder/buch-fuechse.webp`, `buch-baeren.webp`) – a plum-brown line, the fox's white cheeks in tufts, fluff
  in the ears, the far side of the fur in shadow, brows, eyes with two lights, a shiny nose. Never a head of its own
  from circles and triangles: those flat heads looked poor (user feedback, November 2026). Cuddly and true to the
  animal, for children (user feedback, November 2026): eyes a little below the head's middle with a warm brown iris
  round the pupil (a child's bigger and lower), light in the fur as soft tufts, never a round plastic shine; bodies
  round with chubby arms and round paws with toes, the fox's legs dark below the elbow as a real fox's. A head that looks where it goes rather than at us (a driver at the wheel) takes `turn`, and never floats alone:
  its body shows below it (user feedback, 21 December 2026). Hats, bows and glasses go
  in as its `children`, clothes and bodies round it in its colours and line; a better fox or bear is made there, so
  every game gets it. Toys (a teddy), wild animals of a scene and tiny patterns stay drawn on their own. `Mascot.test.ts` checks.
- TypeScript is strict with `noUnusedLocals`/`noUnusedParameters`: delete what is no
  longer used instead of leaving it around.
- Formatting is Biome's (`biome.json`, 160 columns): don't format by hand, run
  `bun run format`. Lint rules that don't fit SVG drawings (index keys, `role` on `<g>`)
  are off; fix what the rest reports instead of ignoring it.

## Rules for every game (toddlers play alone)

- A game of short scenes (a picture, a question, a choice, then the next – also a flowing game of rounds like Was gehört
  zusammen?) and every story read page by page (`ChapterBook`) has a way back bottom left to the scene or page before,
  the shared `StepBack` (`src/components/StepBack.tsx`, first in Gefühle's „Alltagssituationen“; `onBack`; „Vorige
  Szene“ in every language, so its aria label is translated with the rest), never over the picture. It is small and
  quiet and sizes itself – a game only places it – while ▶ is the big one (user request, 12 December 2026: children
  rarely tap back, they go on; `StepBack.test.ts`). Where ▶ stands bottom right, ◀ mirrors it: its middle level with
  ▶'s and as far from the left edge as ▶'s from the right, never hugging the page's edge (user feedback, same day). The
  stories read page by page and Gefühle print both into the page's margin instead (`PrintedArrow`, `StepBack printed`;
  user choice of four drafts, 14 December 2026, Gefühle the same day): a hand-drawn ink square round a triangle, ▶ with
  a light yellow wash, never a round button, paper, tape or shadow lying on the page – and ◀ sits low in the page's
  bottom left corner, as far in as ▶ in the right one. Anything a game places at the screen's edge while playing stays
  inside the page frame's line (`var(--frame)` and a few px): the frame's paper band lies over it further out and cut
  off the outer edges of ◀ and ▶ in both games (`StepBack.test.ts`). One tap is one step there: a quick second tap (a child's
  hand often lands twice) changes nothing on the screen the first one just brought – every tap or key that turns to the
  next picture, page or choice asks `screenTap()` of `src/lib/tapGuard.ts`, and a screen that changes by itself calls
  `screenChanged()` (user feedback, November 2026; Gefühle, Abstillen, Aufs Töpfchen; `tapGuard.test.ts`). Captions of a picture always stand under it, never on it, in every phase – small, since only grown-ups read them, at the one size of every caption (`--caption-size` in `base.css`), and the picture takes all the room they leave. In a **flap story** (`ChapterBook flaps`, `src/components/FlapPicture.tsx`, `src/lib/flaps.ts`; Q-01, December 2026) the picture's paper parts are what a tap moves and only ▶ turns the page: one or two things a page that show just what its sentence says, followed without tapping too, nothing to tap on the last pages, the paper darker page by page – rules in `src/games/lastlight/CLAUDE.md`, and how a good-night flap story is built (who and where first, stations with a refrain, a quiet end) and checked in `src/components/FLAP-STORIES.md` (`flapStoryChecks.ts`); a new flap story is data for these parts, never a page component of its own. A small note beside the voice note lets grown-ups have the flaps open by themselves after the sentence is read (`FlapSwitch`, `useAutoFlaps`; by hand by default, user request, 22 December 2026) – only in a flap story. A story's sentence a grown-up reads aloud under its picture is set alike in every story and game (user feedback from Abstillen, November 2026, and from Was gehört zusammen?'s round captions): the book's serif with its first letter big and red, as Gefühle's day pages and scenes, Abstillen and Was gehört zusammen? do – never a face, weight or size of its own.
- **Players never see a picture that isn't made yet** (user request, November 2026): a story, scene, page, pair or round
  whose painted pictures are still waiting (in the queue, not generated) is left out of the built site – the rest of the
  game plays without it, a chapter or pass left empty goes too – while the dev server shows it with its placeholder, so
  it can be looked at (`PROD` from `src/lib/buildInfo.ts`; `ChapterBook`'s `withPictures`, Was ist passiert?'s
  `PLAYED_PASSES`, Gefühle's stories and day scenes, Was gehört zusammen?'s `fromPainted`; `missingPictures.test.ts`).
  A new game or part showing painted pictures does the same, never an empty frame, a „Bild folgt“ or a gap for players;
  a whole game whose pictures are all still waiting is `unfinished` (see below). A small symbol that has a drawn or
  emoji stand-in (Aufs Töpfchen's strip, the Belohnungstafel) may keep it.
- One tap or key = one immediate, visible and audible reaction. Every key does something.
  The feedback fits what the tap did (`useTapFeedback`, `src/components/TapFeedback.tsx`; user feedback, November 2026):
  a tap or key that sets nothing off gets soft rings as on water (`ripple`), or better something of the game's own world
  (Lebendige Bilder's `spots`) – in the menus, start screens and on the bookshelf too (`MenuRipples`, mounted once in
  `index.tsx`, which leaves out what answers by itself and the grown-ups' pages); a tap that sets something off gets a warm light where the finger was (`glow`) and the
  thing itself answers – never a random shape. A reaction, never a firework: **after a choice or an answer the
  picture's change and its sound are the answer** – the faces turning happy or relieved, the animal eating, the door
  opening. Nothing floats up then (no hearts, stars, sparkles, 💢 💥 💧, no `celebrate`), and no card, button or frame
  hops, shakes, pulses, blinks or grows – not the one picked, not the others, not „Weiter“ at the end (user feedback
  from Gefühle, November 2026: too much fast blinking and movement for small children, for every game). What lives in
  the picture may still act (an animal shaking its head at the wrong food, a hidden one coming out happy). A level's or
  a story's end is celebrated by its picture and its sound (everyone in it cheering, the tune) and by its trophy handed
  over (see trophies below) – nothing rises there any more: the hearts, stars and notes of `celebrate`
  were replaced by the trophy (user decision, November 2026), and never a storm of confetti, shapes or fast movement.
  `celebrate` is left only to a grown-ups' chart filled (Belohnungstafel, Tagesplan). The one place where a key or tap
  is meant to set off a show is Frei tippen, where keys without a letter, number or job, and taps beside the card, open
  a surprise (a firework, a present, an egg hatching, user request, November 2026) – one at a time, never a storm, and
  never copied into another game's answers (`src/games/letters/CLAUDE.md`) – and „Tippzauber“ („Tap Magic“), its copy without
  the card standing as a toy keyboard on the shelf, where every press is such a show (`src/games/tapaway/CLAUDE.md`). `tapFeedback.test.ts` keeps it
  calm, `calmAnswers.test.ts` keeps answers still and `celebrate` out of the games.
- No wrong answers, no error sounds, nothing to read: pictures, sounds and voice. That means no words in the picture
  for a sound or a call either – no floating „Mäh!“, „Brumm!“, „Krah!“, no „Danke!“ or „Bäh!“ bubble (removed, user
  feedback, November 2026): the sound says it, and what floats up from a thing tapped in the picture is a music note
  (♪ ♫), a heart or a puff of that thing – never after a choice or an answer (see above). Signs that
  belong to the drawn world (FEUERWEHR, TAXI) may stay. `src/soundWords.test.ts` checks the drawings. Where a
  game plays only synthesized noises, a real CC0 recording from Freesound is better: `src/lib/sounds/README.md` says how
  to cut one, and a game loads its recordings when it starts (`loadRecordings`), so even the first sound is the real one.
  An animal, water or machine sound that has a recording is imported from `@/lib/realSounds` (same names as in
  `@/lib/sfx`, preloaded with `loadRealSounds`), not from `@/lib/sfx` – unless the recording doesn't fit the moment (a
  bicycle bell is no telephone, the farm's goat and donkey bend the synthesized sheep, horse and cow).
- What a child can set off quickly, one answer after the other, never piles up into a din (user feedback from
  Socken-Paare, November 2026): the answer's own sound always plays, but extras round it (a boing, a twinkle, a second
  knock) come at most every `EXTRA_SOUND_GAP_MS`, and a line that only accompanies the play – praise like „Ein Paar!“,
  „Toll!“, an end's „Alle … !“, never a line needed to follow the game – is said with `say(…, { gap:
  ASIDE_LINE_GAP_MS })` (`src/lib/spacing.ts`, `voice.ts`): only when nothing else is said and the last such line lies
  far enough back, never cutting another line off. Where a level's last answer leads straight into its end, it leaves
  its praise and extras to the end's.
  A line is never cut off nor said over another, and a voice line never sounds together with the call or noise it
  speaks about (user feedback from Was gehört zum Tier?, November 2026): lines of a game of rounds wait for each other
  (`queue`), the next round, page or pick comes only once the voice is quiet (`voiceQuiet` in `voice.ts`, as the
  game's `whenQuiet` does), and a line about a call follows that call.
  The same key (or the same thing tapped) pressed again and again is said and sounded again only after a pause
  (`repeatPause`, `REPEAT_PAUSE_MS` in `src/lib/spacing.ts`), and meanwhile only ripples, silently; the soft note of a
  press that sets nothing off is such an extra too (user feedback from Buchstaben & Zahlen, November 2026: hammering B
  said „B wie Ball!“ and played a note at every press). A press the game asks for again (the next step, the digit that
  comes when the same number is pressed again) is no repeat.
- No row of stars counting the rounds played or the things found (user feedback, November 2026): a game flows on with
  nothing to collect. The one exception is Lebendige Bilder, whose „⭐ found/all“ of a picture grown-ups need
  (`src/progressStars.test.ts`). A star chart that is the point (Belohnungstafel, the week charts) is no such count.
  What a child does collect are **trophies** (user decision, November 2026): every level's or story's end gives the
  trophy of that level, and it waits in the trophy room next to the shelf – never a count while playing; won again, its foot shows how often („3×“, `wins`, counted once per end: a trophy given early by `onGoal` is not counted again by its `GameEnd`). One system for
  every game: `GameEnd` awards it (`awardTrophy`, `src/lib/trophies.ts`, finding the game by its address) and hands it
  over so it is plainly won, yet calmly (user feedback, November 2026: small beside the buttons, bottom right in Aufs
  Töpfchen, it was hardly seen; then, at two thirds of the screen for over three seconds and nearly half of it landed
  with a golden glow, too loud): in the middle of the screen at about two fifths of its height with a small
  „Geschafft!“ under it, for a short moment, then shrinking onto its little wooden board – into the collection – which
  stands apart from the buttons in the bottom left corner (user request, 23 November 2026: beside „Weiter“ it crowded
  the buttons; the end spans the picture's foot as a grid, `game-end.css`, the buttons at its right end; an `inline` or
  `corners` end keeps it beside them) – and
  only then the buttons come (`AWARD_MS`, `AWARD_HEIGHT`, a tap on it lands it at once; one transform,
  measured from its board, `GameEnd.test.ts`); a new `GameEnd` passes `level` (the level's or story's id; without it the game has one trophy).
  Landed it is about a quarter of the screen's height (`--trophy-h` in `game-end.css`, smaller in an `inline` end) –
  never a bigger one again – and still plainly something won and to tap: a soft golden rim round its outline, still, like
  a bonus in a game (`.game-end-trophy-art`'s drop-shadows; user request, 24 November 2026) – never a hand pointing at
  it (taken out of every game's end, user request, 24 November 2026), a ring round it, a pulsing glow or waves; its count
  („3×“) on a light plate on the foot, big enough to read at a glance (user feedback, November 2026: it wasn't clear the
  trophy can be tapped and its number was hard to read; `GameEnd.test.ts`).
  Each looks like no other (`Trophy.tsx`: its metal by the game, form, handles, lid and foot by the level, the level's
  own picture in its medallion, `trophyPictures.ts`), drawn still, handed over once slowly – never shining, sparkling or
  bouncing. They stand in the trophy room, a page of its own at `/pokale/` (`TrophyMuseum`, user request, November
  2026), never in the bookshelf (between its books a trophy stood as if in the wall) nor in a popup: reached by a small
  brass plate with a cup drawn on it, the last of the plates on the grown-ups' drawer under the shelf, at its far right
  beside the music's (`TrophyPlate`, only once a trophy is won) – alike to the other plates, never bigger, brighter,
  glinting or anywhere in the shelf (user request, 22 December 2026: a wooden board with a big golden cup nailed into the
  picture books' corner, glinting now and then, caught the eye too much; `TrophyPlate.test.ts`) – a tap
  turns the eye to the right, a wall comes round with a door, it opens and one walks in – and by a tap on the trophy
  landed beside a level's end buttons, which opens the room at that trophy shown big. Inside it is a little museum in
  simple pseudo-3D using the whole screen (user request, November 2026): one walks into a hall with a door and a sign
  for each category that has trophies, a tap on a door walks into that category's room – trophies grouped by category,
  never rooms in a row to walk left and right through. The number of trophies shapes the room: they stand on as many
  tiers (boards along the back wall) as are needed to keep each big enough to be recognised (`tierPlan`, `MIN_TROPHY`),
  and a category too big for one room is a wing, a hall of its own with a door for each game (`museumTree`). A small
  brass plate under each trophy names its level in small letters; the category stands once, on the room's sign, never
  repeated on every trophy (the game's name only where a room holds several games). A tap on a trophy shows it whole
  and big (`trophyNames.ts`, loaded per game, never a whole game's code; `trophies.test.ts`), with its level's picture
  taped on beside it and the drawn play sign over it, which opens that very level (`trophyHref`; user request, November
  2026) – and ✕ there leads back into the room, the trophy still big: a page that opens a game to come back to it
  passes `BackVisit` (`src/lib/goBack.ts`), which `GameShell` follows before its own menu. The way back to the shelf
  is always there, the ✕ corner in the top left as everywhere; the left doorway leads one room back, the hall's to the shelf.
  Every door says where it leads (a sign over the left doorway: „← Hall“, the wing, the shelf; the hall's doors carry the
  category's name), and a plan of all rooms behind the map note beside the fullscreen one shows where one is and walks to
  any room with one tap (`Plan`; user request, November 2026) – a new kind of room or door gets its place there.
A game may give it before its end where reaching the goal once is enough (Kettenreaktion: one ball in the goal,
  `onGoal`). „🏆 Alle Pokale im Pokalzimmer ansehen“ at the top of `/management/` opens `/pokale/?alle` with every
  trophy there is, for a look without playing – nothing stored (`everyTrophy`).
- A game that gets harder does so in what the child has to see, remember or tell apart (more things, more alike,
  some hidden like memory cards) – never by asking it to be quicker: no faster pace, nothing that speeds up, no clock.
  Time may only hint how easy a round was (Socken-Paare skips a step when it was quick), never be a hurdle.
- What the child taps to set things off is plainly marked by the shared `TapHint` (`src/components/TapHint.tsx`): a
  golden ring round it and a drawn hand pointing at it, still at first, and the longer the child doesn't find it the
  clearer (user feedback, November 2026, from Kettenreaktion and Kleine Abenteuer: the 👆 and the yellow ring were too
  plain and looked poor) – after a few seconds the hand taps and rings go out at each press, later the picture round it
  darkens and both grow (`TAP_HINT_STAGES_MS`); that waiting is the one animation allowed before a tap. Never an emoji
  finger nor a hint of a game's own, and never drawn inside a big svg: it is an HTML layer over the picture (a machine's
  world point goes there by `cameraPoint`/`worldHint`). Its hand lies on the side where it covers nothing to tap and
  stays whole on the screen (look at it at 844×390). What is marked lies wholly in the picture, clear of the edges and
  the ✕. Where the picture moves away from it, a big button brings it back.
- Where the child picks one of several (Zuordnen, Schatten, a quiz), exactly one choice fits: never offer a wrong
  choice a child could rightly pick (no lettuce or apple next to the rabbit's carrot – a rabbit eats those too).
  The choices are as big as the room below (or beside) the picture allows – sized from that room as a size container,
  never from fixed `vh` caps – with clear room between them; each has its name small and quiet below it for grown-ups
  (one line, the same words as its `aria-label`), and what a round is about („Was brauche ich?“) stands as plain small
  text under the picture: no emoji, no bubble, no frame (user feedback from the Zuordnen games, November 2026: small
  buttons with room to spare, a loud topic bubble; `choiceRows` in `src/lib/rounds.ts`).
- Silent and still until the child acts: no sound without a tap/hover/key, no idle
  animation unless the parent turns it on (`document.getAnimations()` is empty after load; only a `TapHint` left
  waiting starts to move after its first stage, on the shelf the ladybug on the sign „All Stories“, and in Lebendige Bilder a
  few items waving one after the other before the first tap, B-15 – each with its own sound, softly, the one sound
  allowed before a tap, user decision, November 2026). In a game that plays
  at once (`startMode`), the tap on its card is that act: it may start moving and sounding right away – but never
  while the book still opens or a page turns (user feedback, November 2026: Aufs Töpfchen and Zähne putzen talked and
  moved during it). The new screen is drawn before the motion, and everything that starts by itself waits for it to lie
  still (`src/lib/pageMotion.ts`): the voice (`recordedVoice`) and the background song do so by themselves, a game's
  CSS animations stand on their first frame (`data-page-moving` in `book.css`) – but a picture's short entrance from
  invisible (`pop-in`) is shown over at once, so the page moves in whole: held invisible, the pictures were missing
  while the question under them and the corner's note already stood there (user feedback, November 2026; `isEntrance`
  in `pageMotion.ts`) –, and a game's own story, clock or timers
  start in `afterPageMotion` / `usePageStill` – a new game that starts by itself does the same (`pageMotion.test.ts`).
- Sounds and voice have no switch (user decision, October 2026): sounds always play, and the browser's voice speaks
  nothing of its own – it sounds too poor for a child, and no game has a `speech` or `sounds` setting to branch on (both
  were dead switches and were taken out, code review, November 2026). What a game says comes as a high-quality
  ElevenLabs recording (like Tapsi's lines in Bewegungsabenteuer), which always plays, like a sound; a line without
  one stays silent – except in a game whose story is told by the voice and can't be followed without it (Kleine
  Abenteuer, Bewegungsabenteuer): there the browser's voice (Google's) says a line until its recording is made
  (`recordedVoice(files, { browser: true })`, user decision, October 2026). Give a game that fallback only where it
  really helps, never for a game that plays fine silent. Never add a switch for either again, with one exception: where a grown-up may want to tell a story to the
  child in their own words, a paper note in its top right corner, switched by one tap, switches its voice off
  (`VoiceSwitch` in `src/components/`, user decisions, November 2026). It is one and the same everywhere (user request,
  10 December 2026): clipped on beside the fullscreen note like ⚙️ (under it upright), one plain drawn sign on it that says „voice“ at
  a glance – a mouth from the side, an open wedge in a soft fox's orange with sound waves, over a small slider, soft green and
  right while on, the mouth shut and the slider grey and left while off, the note flat (no taller than the fullscreen note) and its colours muted
  (user feedback, 14 December 2026: tall and bright it caught the eye too much) (user choice of several drafts, 12 December
  2026: „mehr verständlich, dass es um Stimme geht, einfach simpel“, „etwas, das man an- oder ausschaltet“; never a
  loudspeaker, read as music, a painted picture, too busy at a fingertip's size, nor a head or lips in profile, which
  looked unnatural) –, each tap telling for a moment on a small slip under it what it did („Voice off“ /
  „Voice on“, `VOICE_TOLD_MS`, user request, 12 December 2026), and it places itself – a game only mounts it, never wraps, moves or restyles it – Gefühle's „Alltagssituationen“ and the chapter
  books read aloud by Tapsi's voice (`ChapterBook`'s `voice`: Abstillen, Schnullerfee, Kita-Start, one switch for all
  three) – only there, never as a pattern for other games (`VoiceSwitch.test.ts`). Recordings are made only when the user asks (see Language).
  What still waits for its recording is listed on `/management/` (🎙️ Stimmen, a folded line in the Claude Cloud status at the top), read from the games' own data by
  `src/content/voiceLines.ts`: a game that says something new adds where it comes from there, never a call of the
  browser's voice (`voiceLines.test.ts` fails when anything but `src/lib/voice.ts` takes `speak` from the speech module,
  and on a game with the fallback that is not on its list). Lines that wait for their recording and are said by nothing
  yet stay in the game as plain data (the Belohnungstafel's `lines.ts`), so the list keeps them – never delete a
  translated line because nothing says it at the moment.
  A game gets its recordings by listing its lines in every language in `src/content/recordedLines.ts` (`bun run voice
  make --only <name>` records what is missing into its `stimme/`, `--dry` first) and playing them with
  `recordedVoice(files)` from `src/lib/voice.ts` (a `./stimme/**/*.mp3?glob` import), as Zähne putzen, Kleine
  Abenteuer and the good-night sentence do; the management list then leaves its recorded lines out. Music hushes
  while a recording plays (`talking()`). The dev server keeps the file list of a `?glob` from its start: after
  recording (or adding any files to a globbed folder) restart it before checking, or the new files seem missing.
  The home page's options for all games are „🎵 Musik“, one tap on its own button, never a menu, „Junge / Mädchen“,
  play time (⏳), the language (🌐) and „Offline spielen“ (in and on the grown-ups' drawer under the shelf, see the
  picture book below).
- **A figure that stands for the child follows „Junge / Mädchen“** (stickers of a fox girl and a bear boy under „Wer spielt?“ in the grown-ups' drawer (see the picture book below), each with a little ♀ / ♂ beside
  it so it is plain which is which, one tap on either chooses it – user decision, October 2026; `useFigure()` from `src/lib/common.ts`, boy by default): the child of Kleine Abenteuer (`useHero()`),
  the face in Zähne putzen's mirror and story. The girl differs only in hair (pigtails, lashes where only the eyes show)
  and clothes' colours, never in size or poses. Animals (Tapsi, the Gefühle animals), the people in the pictures and the
  Bewegungsabenteuer's dark dancer (no hair, it stands for anyone) stay as they are; no game adds a choice of its own for
  it. A new drawing of the child goes on `CHILD_DRAWINGS` in `src/figure.test.ts`, which also checks that nothing calls
  the child a „braver Junge“ or the like. With „Mädchen“ the menus get the girl's colours (`:root[data-figure="girl"]` in
  `base.css`: a lilac sky going pink): a new shared colour of the menus gets its girl's value there too.
  The menus' pictures of a game that draws the child (its cards, its line in the table of contents, its trophies'
  medallions) show the chosen child too: `bun run previews` pictures such a game a second time with „Mädchen“ into
  `vorschau-maedchen/` beside `vorschau/` (`Menu.girl`, `GIRL_LINES` in `tools/previews.ts`), and the menus lay them
  over the boy's with `useFigurePictures` (`src/lib/figurePictures.ts`); a new menu or game drawing the child adds its
  folder there. A book's spine picture cut from a game that draws the child where the child shows (none since Zähne putzen's face gave way to its mouth, 1 December 2026) gets the girl's
  version beside it as `bilder/spine-<id>-maedchen.webp`, which the spine and the cover flying out of the shelf show
  for „Mädchen“ (`useSpine` in `Bookshelf.tsx`, `SPINES_SHOWING_THE_CHILD` in `content.test.ts`; user request, 29
  November 2026). Only what is cut from the games' own svg follows the figure: a picture painted by Gemini (covers,
  painted spines, the stories' pictures, Mitmachen's fox and bear child) is never made a second time for it, which
  would cost a picture each (user decision, November 2026).
- The picture is as big as the screen allows, on a phone on its side (844×390) and a tablet (1024×768)
  as well as a computer (what a game puts at the picture's edge adds `var(--frame, 0px)`: the book's paper margin lies
  over the picture's edges and hid half of Bewegungsabenteuer's route): let it fill the screen behind headings and controls and zoom what matters into
  the room left between them, instead of a fixed box with empty space round it – and where a picture's shape still leaves room beside it, that
  room continues the picture's own world, never a plain band of colour (Lebendige Bilder mirrors its background there,
  user feedback, November 2026). Buttons go where the picture's shape
  leaves room anyway (beside a 4:3 picture on a wide screen, never a row of their own under it), and what a picture's row
  doesn't need goes to the next picture (Gefühle's small scene over the cards; user feedback, November 2026, asked twice). Look at both sizes in the preview.
- Tap areas are bigger than they look: everything a child can tap carries `data-tap`, and a tap up to
  30 px next to it still counts (`src/lib/tapTargets.ts`, installed by `GameShell`). Where grown areas
  overlap, the right answer wins (`data-tap="goal"`), then one not tapped yet (not `"done"`), then the
  nearest – use `tapState({ goal, done })`. Targets react on `onPointerDown` (only that is sent on), and a finger never drags what it can pick: a press on it picks it at once, only a mouse may drag it there (`mayDrag`; user feedback, November 2026 – a child's finger moves a little while tapping, and the tap became a drag that picked nothing; `touchPicks.test.ts`);
  overlays inside a game get `data-tap-root`, drawing/dragging surfaces `data-tap-keep`.
  While playing, `usePlayGuards` blocks every swipe (A-13) except one finger starting inside a part that really
  scrolls (`overflow: auto` with more to show, `scrollsUnder` in `src/lib/scrollable.ts`): a long page or a tall panel
  in a game is such a part, with `overscroll-behavior: contain`, never a touch handler of its own (user feedback, 10
  December 2026: „Zum Ausdrucken“ could not be scrolled on a phone; `scrollable.test.ts`).
- The fullscreen button is always there to get back into fullscreen, which a phone leaves whenever another app was
  opened in between: in every menu right up in the page's top right corner (`MenuHead`, `--note-top`/`--note-right` in
  `book.css`, the menu's other notes beside it on its left; user request, 1 December 2026: 16 px in from the corner it
  looked lost; on the home page a little sign nailed onto the shelf's top right corner,
  `.shelf-fullscreen`) and while playing in the far top
  right, with ⚙️ right beside it on its left (beside ✕ it hung on its own up there, user feedback, November 2026). A game shows it
  only while out of fullscreen, on every device, to get back in – never to leave it, so a child's tap can't end it and a
  game in fullscreen shows nothing of it (user feedback, October 2026); leaving is the menus' button. Starting or leaving a game in fullscreen must not make the browser
  show its „how to leave fullscreen“ note again: no new fullscreen request when already in it, and the keyboard lock
  (which re-shows the note on lock and unlock) only on computers (`enterKidMode`, `fullscreen.test.ts`). ✕ and the fullscreen button
  lie over every game's picture, also dark ones (night, space), findable on both: the ✕ is the page's corner and the
  fullscreen button and ⚙️ are paper notes clipped on (see below); a game never restyles them. Impressum,
  Datenschutz and the management page, which are no book's pages, go back by the same ✕ corner (`MenuTop`, its target
  only as tooltip and read out). A menu's title goes into `MenuHead`, which puts the fullscreen button
  on the right and the way back in the top left. **Every way back and every way out of a game is one and the same ✕
  corner** (user requests, 29 November 2026: „jedes zurück … gleiche Größe, gleiche Position, gleiches Aussehen“): the
  page's corner turned up with a ✕ on it, drawn by `PageCornerArt` (no props, one drawing) inside an element of class
  `page-corner`, which alone gives it its box – flush in the screen's very top left corner, `var(--corner)` square,
  growing by the safe area instead of stepping in by it, so a camera cut-out or a rounded corner never cuts it (`:root
  .page-corner` in `book.css`) – in every menu, every game, the end of a level, the trophy room and the error page alike.
  Never a ribbon (Lesebändchen), a shelf label, a round arrow, a cover's corner or a second way back beside it, and no
  rule sizes or moves it for one page (`MenuTop.test.ts`). It goes exactly one step back – one page in a book, out of a
  game to the screen before it, and from a book's first page back onto the shelf, where no page turns but the book
  closes and goes back into its gap (user request, 29 November 2026: a ribbon closing the book from deeper menus beside
  the corner was a second way back and was taken out again); `goBack` steps back in the history. A tap lifts that very
  page at its corner and turns it back over the spine to the right: what is touched is what moves, like a real book (user
  feedback, October 2026). A book's table of contents on a phone or tablet (shorter side below `TABLET_SCREEN`) gives
  its lines the whole page, from right under its top margin to its foot and out to its sides, the corner and the
  fullscreen note lying over the first row's corners, so the games' pictures come out as big as they can (user request,
  26 November 2026). A line wastes no room round its picture there either: thin paper round it and its name in one line,
  all names shrunk alike (`fitNames`). Only what is drawn of the corner is tapped, never the empty rest of its square,
  and nothing else goes into that corner (no sun, no window: the menus' backdrop has neither since 29 November 2026).
  While playing, the ✕ is tapped or held (see leaving a game) – held, the corner lifts further instead of a ring
  filling – alone in that corner; a game's ⚙️ (`PlayOptions`) moves to the top right for it, beside the fullscreen button, and a game's own buttons and signs in the top
  left keep below it with `top: calc(… + var(--corner-clear, 0px))` (Schatten finden's picture choice lay under the ✕,
  user feedback, October 2026; `css.test.ts` checks).
- The home page is a bookshelf, one picture book per category (D-20, user decision, October 2026; `Bookshelf`): one first picks a book, and only inside it, on its first page, its table of contents,
  do its games stand – never levels on the shelf page itself. A new category is a new book. The one exception is a
  category whose games stand apart (`Category.apart`, „Alltagshelfer“: Timer, Abstillen, Schnullerfee, Zähne putzen, Töpfchen,
  Belohnungstafel & Zeitplan – user decision, October 2026; the Timer the very first book, top left, November 2026; Zähne putzen and Töpfchen right beside it, then the stories
  from Abstillen on, user request, 8 December 2026): each of its games is a book of its own, standing spine out side by side, a small picture from its game
  at the top of a paper label along the spine and its name below it (`SpineBook`, so a child finds it at a glance,
  user feedback, October 2026) – a picture or a cut of one, never an emoji, which looked poorer (`bilder/spine-<id>.webp`,
  user feedback, November 2026; `content.test.ts` checks) – opening its game directly – taken out, its cover shows that very spine picture and nothing else, no title, line or second picture (user feedback, November 2026; `BookFaces`) – so that picture shows a whole thing (a whole figure, a whole head with hair and ears), never a close crop of a face's parts, and is at least 480 px square: enlarged on the flying cover, Zähne putzen's 160 px crop of eyes, nose and grin looked like a half-drawn page whose rest was still loading (user feedback, 25 November 2026; `content.test.ts` checks the size) – and shows the figure just as the game first shows it: the cover flies big right before the game's first picture, and its laughing end with the eyes shut in two arcs, where the game opens with big brown eyes, looked as if the eyes were not drawn yet (user feedback, 28 November 2026). Since 1 December 2026 (user request) the pictures are the ones the YouTube outro's board shows, or a moment of the story a parent knows the book by: the Timer's red disc at a quarter round, the baby with the bottle in its mouth, a piece of the pacifier tree, the Kita's open front door, Tapsi in the bath with foam on the head and the washcloth, the cot of the bed story's second page, Zähne putzen's mouth brushed from the side (`bun run previews --pinnwand --shots` pictures the game's window at 2048 px to cut the square from) –; they lean a little to the left together, on their bottom
  left corners (`--lean`), so the names running down their spines are read without bending the
  head as far (user feedback, November 2026) – taken out, a book straightens as it lifts; the category has no page, and its games' way back is the
  shelf. The name on a spine is short – one plain word where the language has one („Schnuller“, „Töpfchen“, „Schlafen“ for „Schlaf gut“; `Game.spine`, in every app language, `content.test.ts`), so it is read at a glance and set bigger (user request, 1 December 2026); the full title stays the book's name everywhere else and is read out. It stands in one line, never broken – smaller where it is long (`--len`, by its script's letter width, `--per-letter`), checked in every
  language at 844×390 (user feedback, November 2026). A game with parts of its own address (`Game.volumes`) stands as
  that many books tied together with a red ribbon and a bow, each opening its part and found by the way back (`BookBundle`).
  Tied, they are one block: pressed close and standing upright – never leaning, which looked unnatural for tied books –
  and one ribbon runs round all of them with its bow in their middle – never a band on each book, which looked like
  three small ribbons (user feedback, November 2026). The Belohnungstafel's three parts („Zeitplan“, „Belohnungstafel“,
  „Wie lange warten?“) no longer stand as such books but as **one ring-bound calendar** (`Game.calendar`,
  `ShelfCalendar`, user request, 26 November 2026), first on the board at its far left, right under the app's name,
  the everyday helpers' books right of it (`inShelfOrder`; user request, 29 November 2026: at the right wall the
  shelf's eye-catcher stood where the eye comes last), as wide as the three books were (`CALENDAR_SPINES`) and grown by
  the room it may still take (`endsFor`'s `grow`, `--grow`), yet no wider than its height allows (`--wide`,
  `CALENDAR_WIDE`, user request, 27 November 2026: grown to the wall it was too wide) – what the board has left goes to
  books spine out at its right end. It stands on the board as a desk calendar does, a tent: its pages lean back from
  the board's front onto a cardboard stand a little bigger than them, the two meeting in the rings like an upside-down
  V, turned clearly with its left side forwards (`--turn` about 32°, brought forward by `--forward` so its right edge
  stays out of the back wall), so from the board's left end it faces right into the room – never out towards the wall
  (`--tilt`, `--turn`, `--ridge`; user requests, 26 and 27 November 2026: it should look 3D and stand). Its stand
  behind touches the left wall while its front page stays clear of the post – never cut off by it: how far the turned
  stand swings out depends on each screen's perspective, so `ShelfCalendar` measures the room before the wall in the
  page (`--wall-room`, `WALL_TOUCH`), never a fixed margin – within the compartment's depth (`--d`) and with its foot
  on the board, and it stands as tall as the name's sign above it allows, its rings just clear below it (`--calendar-h`,
  measured there too; user request, 1 December 2026: kept clear of „mehr …“, which hung under the sign then, it stood too
  low), so look at it at 844×390, 1024×768, 1280×720 and 1920×1080 after changing them. Its page is never plain white:
  a deep blue band under the rings, of the afternoon's sky, with the name „Zeitplan & Belohnungstafel“ set as the picture
  books' titles are – the same letters and weight, on two balanced lines, never a small line of its own style – in cream
  and as big as the band's width allows (user requests, 1 and 7 December 2026: light letters on red were hard to read,
  black ones on red looked odd and the red clashed with the bands below – never red again; `.shelf-calendar-title`) – and
  a cream gear with a golden hub beside it (`CALENDAR_TITLE`, `CalendarGear`), then a sunny and a sky-blue band filling the page with only a
  thin margin of white – one over the other, or side by side where the page grew wide (`.shelf-calendar-day`) – each
  with two of the Tagesplan's pictures side by side, as big as the page allows (`CALENDAR_PARTS`,
  `bilder/kalender-*.webp`, cut from `src/games/rewards/bilder/`), at the middle of each picture's foot a small golden
  star in a round field, half on the picture and half below it (`CalendarStar`), and „Morning“ and „Afternoon“ small on
  a tag in the middle between the two stars, on their line – never big over the pictures, nor a row of their own under
  the stars, which took the pictures' room (user requests, 27 November 2026) – no reward, no names of the pictures (same request: small pictures on white paper looked boring) – one tap takes it out
  and opens the Zeitplan straight in its editor (`calendarHref`, router state `OPEN_EDITOR`), where a quick row reaches
  the other two (`src/games/rewards/CLAUDE.md`); every part's way back puts the calendar back. The single books stand thick enough to hit with a finger on a
  phone (`DAILY_SPINE`, widened again in November 2026 when they were still hard to hit), and lean a little differently, as books do.
  Their row is as wide as its board allows, so they grow in height instead: taller than the picture books, as high as
  their compartment lets them be taken out (`DAILY_TALL`), and the picture on each spine takes nearly its whole width,
  since that picture is what a child knows the book by (user feedback, November 2026: books and pictures too small to
  recognise; `shelfLayout.test.ts`). The Alltagshelfer are what parents
  need most, so they stand first, top left (first in `CATEGORIES`), and the ring calendar is the eye-catcher of the shelf:
  glowing brightest – still, nothing idles. Every book stands on its board like
  its neighbours, never in a box or pulled out further than they: a slipcase round the two, pulled out and tipped, looked
  as if it floated (user feedback, November 2026). What can be taken is
  plainly unlike what only fills the shelf (user feedback, November 2026): books to take are bright, with paper labels
  or covers, standing at the front and glowing; books only filling it are dull and dim, never a paper label or a glow,
  and answer a tap by rocking with a soft knock (`nudge`), so a child sees the tap was felt. The group is marked as one by a wooden sign with its
  name hanging big from a brass rail along the board's edge under all of its books, the rail's ends turned up round the
  first and the last (`GroupSign`; a label from four drafts – bookend, sign, paper band – user decision, November 2026,
  made of wood so it looks mounted; the small sign alone was hardly seen, nor that it named every book on the board, so
  it grew and got the rail, user feedback, November 2026). The top board holds two such groups (user request, 8 December
  2026): „Alltagshelfer“ under the calendar, the Timer, Zähne and Töpfchen, and „Vorlesegeschichten“
  (`READ_ALOUD_STORIES`) under the stories told in chapters (`Game.series`: Abstillen to Schlafen and the everyday
  stories), which stand as one series in one cloth, a little apart from the routines (`SERIES_GAP`) –
  no bookends and no mark of its own on each label (user request, 8 December 2026: Tapsi's head on top looked like the
  girl's sticker, the wooden bookends with a moon looked odd) –; each rail is measured in the page from its first book to
  its last (`useGroupRails`). Each group has its own colour, rail and sign alike (`GroupSign group`, `data-group` in
  `bookshelf-books.css`): the helpers sunny yellow, the stories plum, the learning games leaf green – the rail of
  coloured metal, the sign painted over its grain – never three alike brown signs on brass, which looked like one group
  and hardly showed on the board (user request, 8 December 2026; `groupSigns.test.ts`); a new group gets a colour of its
  own. **Every book wears the colour of its group's sign** (`GROUP_CLOTH`; user request, 17 December 2026: a colour per
  book made the shelf a jumble, with nothing for the eye to hold on to): the helpers' spines and the calendar's stand
  yellow, the stories and their pile plum, the learning games' covers green, the paper labels tinted with it – never a
  cloth of a single book's own again, which the picture on it tells apart well enough. The series ends in „All Stories“
  („More Stories“ until 21 December 2026), the everyday stories searched for less, as a pile of books lying flat, one per
  sort of its stories, each in the stories' plum with the sort's short name across its spine on a paper label in one
  line (`SORT_SPINES`, in every app language), and „All Stories“ in cream on a wooden sign painted in
  the stories' plum, hanging on two cords from brass nails over the pile and reaching a little out over its right side,
  a fan of three books painted over the name so it reads as „all of them“ (`Game.stack`, `ShelfStack`, `StoryTag`; user
  choice of six drafts, 8 December 2026 – a crate holding the one book came first; the sign a user choice of four drafts,
  22 December 2026 – a sunny yellow tag before it matched none of the stories' plum). It is the one thing on the
  shelf allowed to move by itself (user decisions, 21 and 22 December 2026, so grown-ups find all the stories): once the
  shelf lies still (`afterPageMotion`) a ladybug walks about on the sign now and then, slowly, turning on the spot
  before it sets off, to a few random places all over it, and rests a few seconds – its body always wholly on the
  sign, never over its edge, where the „Menu“ sign above covered it, and resting only off the name and the fan, so it
  crosses the words but never sits on them long (user feedback, 22 December 2026; `src/lib/ladybugWalk.ts`,
  `ladybugWalk.test.ts`). It is a small layer of its own moved by transform alone (the Web Animations API), waddling only
  while it walks; for less motion it only sits. A tap sets the sign swinging on its cords and the ladybug flies off,
  then the book flies (`SIGN_SWING_MS`) – a light running round a tag's edge came first and went (`ShelfStack.test.ts`):
  a tap on a book takes that book off the pile (it flies from lying, `data-lying`, `lying` in
  `bookTravel.ts`) and opens the stories' menu gliding down to its sort once the page lies still (`openSort`) – the
  cards keep their order –, a tap on the tag takes the pile's top book and opens the stories' own menu at its top – the
  very menu a pile book opens, holding every read-aloud story: first „Big steps“, a card for each other book of the
  series (Abstillen, Fläschchen, Schnuller, Kita, Haare, Schlafen; their spine pictures, each turning the page to its
  book, whose ✕ comes back to these cards), then every sort and story in their groups (user request, 21 December 2026:
  „alle Vorlesegeschichten“; `everyday.test.ts`) – never the shelf's menu (`RoomSearch`), whose map it opened until 21 December 2026
  (user request: „man soll das normale Menü der Stories sehen, nicht das Such-Menü“; `ShelfStack.test.ts`) –, and the way
  back puts the book last taken back on the pile. They are books to take, so bright and glowing, never the filler piles' `.shelf-lying`, which only rock. A new story told in chapters joins the series (`series: true`) and stands with it; a new
  routine stands left of it. And the picture books standing together on one board just so
  by „Lernspiele“ on the board under them (`labelOf`), its rail only under the picture books – a toy standing among
  them (Tippzauber's poster) is no learning game and stays outside it (`groupWidth`, user feedback, 25 November 2026), taped at the far left of the back panel, its tape clear of the wall and its paper below the sign hanging from the board above (`POSTER_LEFT`, `POSTER_UNDER_SIGN`, user request, 17 December 2026); such a sign hangs only a little below its board, never over a
  book on the board below (measure it at 844×390, where it comes closest). No words are carved into the back panel any more (user request, 29 November 2026: „Für Groß & Klein“ and its sentence took the books' room, on every screen): the shelf says nothing in words but the name on its sign and the groups' signs, and the way to the texts for grown-ups is the small wooden „i“ block at the shelf's bottom left (see below; `content.test.ts` fails on any `shelf-carving` left). Every picture book's cover shows a picture painted for its
  book (`src/components/bilder/cover-<category>.webp`, made with `/bild-erzeugen`, user decision, October 2026), never
  emojis: a new category gets one with it (`content.test.ts` checks).
- No menu level more than needed: a book with one game opens that game directly (`categoryHref`, checked
  in `content.test.ts`); and variants of one way to play (which words, how long, whole word or first letter) are
  choices in the always visible row above the cards (`level`), not cards or a menu of their own – or, in a game that
  plays at once, options while playing behind ⚙️ held in the top right corner (`PlayOptions`, Buchstaben & Zahlen; always held, whatever ✕ needs; only where
  the options choose what a game's own strip of controls shows, the held ⚙️ sits on that strip, `PlayOptions inline`, as Zähne putzen's phases),
  never a tap a child could make by chance. But ways to play that are each a game of their own – something else to do,
  not the same game easier or with other words – are games of their own in the book's table of contents, never one
  game's choice behind ⚙️ (Frei tippen, Zählen and Wörter tippen were one game's „Spielart“ and „Nur Zahlen“, and were
  split again, user feedback, November 2026).
  Games of a book that belong together may stand as one line of its table of contents whose start screen holds a card per game (Gefühle's „Du wählst“, user request, 8 December 2026): each stays a game of its own in `CATEGORIES`, marked `under: "<the line's address>"` (no line of its own, its way back leads to that start screen, `hubOf`), and its card carries `GameMode.href` – never a game's modes copied into another game. A card with `href` opens its game with a `BackVisit` to the cards (`GameShell`'s `pick`), so its ✕ comes back to them, the screen seen before, and is never a level of the cards' own address (Everyday Stories' series books).
  Where a game's cards are only kinds or steps of one way to play (Was gehört zum Tier?'s Füttern, Wer wohnt wo? and
  Wer schaut da raus?), they become one flowing game instead: the kinds take turns in a fixed order, easiest first, and
  the game finds the difficulty itself by how the child plays (`nextLevel`, like Socken-Paare and Schatten finden), so
  its card plays at once with no start screen. Grown-ups may still pick the kinds or fix the difficulty, behind ⚙️
  while playing (`PlayOptions`), never on cards or a start screen (user feedback, November 2026) – or, where that is
  the only option, as a small note of words right in the top right corner, no ⚙️ to hold and no panel (`CornerChoices`:
  Was gehört zum Tier?'s „Was drankommt“ and Erkennen's pictures, user decision, November 2026) – one shared note,
  never a picker of a game's own. Picking kinds or
  categories (what comes up) is always „Gemischt“ – all of them – or exactly one, one `Choice`, never a mix of some
  switched on and off one by one (user feedback, November 2026: Was gehört zum Tier? and Was gehört zusammen? had a
  toggle per kind; Schatten finden's picture choice already worked so).
  Where a game's cards come in sorts (`GameMode.kind`: lift stories, walks), the sort is named once above its group of
  cards on a shared area (`GameShell`, `flowGroups` in `useFitGrid`), never as a tag on every card. The cards run on
  left to right, row by row, from sort to sort: a sort starts right where the one before it ends, in the same row, its
  area one piece per row it touches – never a rectangle of whole rows of its own, which left half a row empty beside
  a short sort (user feedback, 1 December 2026, from Kleine Abenteuer: „Laufen“ goes on beside „Aufzug“). A last sort
  marked `GameMode.aside` stands apart instead, as one column at the menu's right edge, its cards one under the other,
  the others running on left of it (the Timer's ways of taking turns, user request, 3 December 2026); and what a
  grown-up must know about a card before tapping it (the Tidy-Up Song's „5 minutes“) lies on its picture as
  `GameMode.tag`, a small paper slip in the bottom left corner, clear of the „zuletzt“ marker. Each sort's
  area has a colour of its own, edged by a line of a darker shade of it that also colours its name (`--group-bg`,
  `--group-ink`, `--group-line` in `start-screen.css`), the sorts' hues far apart – a sky blue beside a sea green looked
  alike (user feedback, 10 December 2026; `css.test.ts`);
  a sort's pieces in rows one under the other are one area, bridged over the gap where they share columns (`joins`),
  never pieces with a strip of page between them, while two sorts' areas always keep such a strip (the pad less than
  half the gap; picture cards in sorts stand a little further apart for it, `GROUPED_PICTURE_GAP`; user request, 1
  December 2026).
- Headings carry no emoji (user feedback, October 2026): a menu's title is plain words („Lebendige Welten“, never
  „🌳 Lebendige Welten“; `MenuHead` takes a string), and so is every heading inside a page – the emoji stays on the
  card or the book, not over it (`MenuTop.test.ts` checks).
- A menu's cards, lines and books always stand in the same order (user feedback, November 2026): nothing moves to the
  front because it was played last – „zuletzt“ only marks the card where it stands (Gefühle once put the group played
  last first; `GameShell.test.ts` checks).
- **Menus show pictures from the games, not emojis** (user request, November 2026): every card of a start screen, every
  line of a book's table of contents and every picture's card of Lebendige Bilder shows a 3 : 2 cut of its game as it
  plays (`CardPicture`, `PREVIEW_SIZE`), a small still webp in the game's `vorschau/` folder (`GameShell previews`; the
  books' lines in `src/components/vorschau/<book id>.webp`) made by `bun run previews` in headless Chrome – never the
  game's own svg drawn into the menu, which would have a phone draw every game at once. On a table of contents' line
  the picture is framed like a photo pasted in, a big rounded rectangle as tall as the line, or as wide as it where the
  line is tall (see the table of contents below) – never over the name, never a small round cut (user feedback,
  November 2026, three times: round cuts showed too little, then pictures filling the card lay over the words, then one
  column of flat lines left them far too small). **A card with a picture looks alike in every menu and at every size**
  (`pictureCard`): the card *is* the picture, taped onto the page with no paper frame round it, and the name lies in one
  line on a band of paper across the picture's foot, readable over any picture (user request, 28 November 2026, from
  Kettenreaktion's and the Timer's menus: the frame took room the picture should have – this replaced the name under the
  picture of 25 November, which itself had replaced names in paper boxes on the pictures and names beside small
  pictures) – never a frame of the card's paper round the picture again, never a name broken into lines; the Timer's
  cards, which are the picture without a name (`GameMode.art`), fill their card alike. A card that is a face of its own (name, picture,
  a line: „Du wählst“, `GameShell fill`) keeps that face's shape and shows its picture whole – never a card stretched to
  its cell with the picture cut to it, which made cards huge and pictures a zoomed-in strip (user feedback, 8 December 2026). A start screen of a few cards each made as a face (name, picture, a line for grown-ups: Mutmach-Sätze, „Du wählst“) passes `GameShell fill`: the cards share the whole room down to the page's foot, every cell taken – never a card format of their own, small with empty room or an empty cell round them (user feedback, 8 December 2026: „nicht im Druckformat“, „von oben nach unten ohne leere Stellen“; `FILL_CARDS`). Such cards stand closer than other
  cards (`PICTURE_GAP`), their start screen keeps a small top margin and a smaller title, takes the page's whole width
  on every screen, a computer's too, with the families behind the cards as on a tablet (user feedback, 29 November
  2026: on a computer Gefühle's cards kept to the middle beside the families, 297 px pictures where 357 fit), and the
  grid leaves cells empty only for clearly bigger pictures (`EMPTY_CELLS_GAIN`). A preview's cut keeps what matters clear of its bottom sixth, where the name lies.
  `useFitGrid(…, PICTURE_CARDS)` picks the grid
  with the biggest pictures and shrinks all names of a menu alike until the longest fits (`fitNames`, a table of contents' names too: a long name
  never pushes its line off the page); where all cards
  at once would leave pictures too small to make out (`MIN_PICTURE`: 200 px wide, 140 on a phone – at 120 and 84
  Kleine Abenteuer's twenty pictures could not be recognised, user feedback, 1 December 2026: better to scroll), the
  menu scrolls instead, in one column fewer than would keep them that big, so they come out bigger (user request, 1
  December 2026, from Lebendige Bilder: five in a row on a phone were too small; `bestPictureFit`, `fitGrid.test.ts`).
  On a phone such a menu of pictures keeps no room for the corner and the fullscreen note above its cards: they begin
  right under the page's top margin (or the head's row of choices), the corner and the notes may lie a little over the
  first row's corners, and the side margins are thin (user request, 1 December 2026). On a phone or tablet (shorter
  side below `TABLET_SCREEN`) the cards take all the room down to the page's bottom margin, over the families, never capped at a height, and a
  table of contents measures where its lines begin (`--toc-top`, `BookContents`) rather than guessing it from the
  corner, with a name strip of one line: no room given away (user request, November 2026; only a big screen keeps
  `MAX_PICTURE_ROW`). A cut shows what the game is about, close enough to be recognised and whole: the figure and the thing
  it is about (an animal with the right food and at least one wrong one), the letter, picture and word together, the
  number with all its things, several sock pairs on the line, a dancer mid-move (`WHOLE`, `ALONE`, `PLAYS` – a moment
  played into the game first, never only its empty start). A new game, level, scene or card runs it
  (`bun run previews <folder or address>`) and its picture is looked at before committing (`--shots` keeps the whole
  window beside it): where the start shows only sky, a dark room or an empty page waiting for a key, give it a cut, a
  later moment or a key there (`CUTS`, `WAITS`, `PLAYS`), as Kettenreaktion's big worlds and the keyboard games needed;
  what a game lays over its picture (key letters, a count, a backpack, sentences, its buttons) goes into
  `HIDE_OVERLAYS`, or the cut finds it as the busiest part; a new menu adds its folder to `MENUS` (`previews.test.ts`).
  A cut never cuts off what the round is about (user feedback, 28 November 2026: the animals' heads and Erkennen's fire
  were cut off): a picture whose round is drawn at random gets a fixed seed (`SEEDS`), so a run makes the same round
  every time, and is looked at whole (`WHOLE`) where a cut would lose its top. A play that jumps inside a game uses keys
  or the game's own handle, never a tap on its controls, which may be hidden by then: the tap lands on the picture.
  The emoji stays only where no picture is yet (a card „bald“).
- Nothing to read between a menu's title and its cards, on any screen: no line under the title, no „Was spielen
  wir?“, no tagline under the home logo (all removed, October 2026) – the cards say enough. Only the „level“ row of
  choices may sit there.
- Menus show as many cards as possible without scrolling, on phones too (shorter side < 600 px – the same limit
  in `useFitGrid` and in the styles' `(max-width: 599.98px), (max-height: 599.98px)`): there a menu shows no title
  either (only read out; the home logo stays), a start screen with many cards puts its `level` row into the head beside
  the corner (`levelInHead`, like Lebendige Bilder's menu) – or, where the row is a few big choices that would take a
  whole row from the cards, folds it into a paper note in the top right beside the fullscreen note, naming the choice
  made, whose tap slides a sheet in from the right edge (`levelFold`, `LevelMenu`; on phones and touch tablets, while a
  computer has it beside the title; Gefühle's „Geschichten“, user request, 29 November 2026) –, and the
  cards get smaller and flat (emoji beside the title; too narrow for that, emoji above a small title without ▶) – but a
  card with a picture never goes flat (see „Menus show pictures from the games“). „Einstellungen“ (where a game still has them) is a
  small sign without words (⚙️; the name as tooltip and read out) – a paper
  note clipped beside the fullscreen note, see the picture book below – so it takes no row of its own; a panel opens right under the top row. A
  menu has no „Über das Spiel“ (user decision, October 2026: „wir brauchen keine Infos im Menü“). When a menu fits on one screen, the free room goes around its cards (or „Los geht’s!“, `data-spread`) –
  never everything bunched in the middle; `useFitGrid` leaves that room out when it sizes the cards. What only grown-ups need below the cards (the words
  for search engines) waits below the first screen (`data-below-fold`), never fixed over it – except on the bookshelf, the
  home page, which never scrolls (user feedback, October 2026): there it opens from the small wooden „i“ block standing under the shelf at its
  left (`RoomNotes`), and Impressum and Datenschutz stand small in the room's bottom right corner (`.room-legal`). About
  the app and feedback are one object (user request, 8 December 2026: a „✉️ Feedback“ slip lay beside the block on its
  own – never a feedback thing of its own again): a sealed letter leans against the block, the two as big as the room
  under the shelf allows (up to 64 px wide; at the drawer's size they were too small, same day) (an envelope, never a speech
  bubble, which looked like a chat), and what it opens ends with a few words from us asking for feedback before the mail
  button (`FeedbackNote`; never the bare address, whose tap went straight to writing a mail, user request, November
  2026; `content.test.ts`). On a phone the home
  page's option menus cover the whole screen, with name and ✕ on top and a „Weiter unten gibt es mehr“ bar
  while there is more to scroll to. Buttons and cards in a menu never touch or overlap (but a phone's picture cards
  under the corner and the notes, see „Menus show pictures from the games“), also not with a tilted card's
  corner or a button's shadow: keep clear room between the menu's head (its rows of buttons) and the cards
  (`.home > .menu-head` margin in `menus.css`) and between buttons in a row.
  Check menus at 844×390 and 390×844 as well as tablet and computer.
- Works with touch and keyboard. `src/lib/device.ts` hides keyboard hints on touch
  devices and on-screen keys on computers. A button that acts as the finger lands (`onPointerDown`) also takes
  `onClick={noPointerClick(…)}` (`src/lib/press.ts`): Enter, Space and a screen reader send no pointer, so „Nochmal“
  and „Weiter“ did nothing on a keyboard (code review, November 2026).
- What comes a moment later (a sound, a line, a level's end) is set through `later` of `useTimers`
  (`src/lib/timers.ts`), never a bare `setTimeout`: a bare one still fired after ✕, and a level's end tune and trophy
  came in the menu (code review, November 2026; `timers.test.ts`).
- A game is left with one tap on its ✕, or by holding Esc (`GameShell`): holding ✕ for a moment was the only way once
  and got in the grown-ups' way (user decision, November 2026), so it is a choice now, „Spiel verlassen“ in the
  grown-ups' drawer on the home page (`leave` in `src/lib/common.ts`, `LeaveOptions`), for parents whose child taps ✕ by chance. Esc is
  always held, since children press it while typing. There is no other way out, also not at the end of a level (see
  `GameEnd`). Never add another. Nothing beside ✕ says what it does, not when a game starts nor while it is pressed or under a mouse: a
  „Zurück zum Menü“ there was more than grown-ups needed (user feedback, November 2026; `css.test.ts`); its name is
  only read out.
- **Back is always the screen seen before** (user feedback, November 2026): ✕, Esc and a menu's way back lead
  to the menu the child came from, never to a menu it didn't pass on its way in. And they step back in the browser's
  history rather than adding a page to it, or the phone's own back button afterwards opened the game just left again,
  or the same menu twice, so that it seemed not to work: a way back goes through `goBack` (`src/lib/goBack.ts`) or
  `useTurnPage(to, "back")`, never a plain `<Link>` or `navigate(to)`. Where a game shows one thing of several big (a feeling picked from
  its cards), the corner becomes a round arrow back to them (`useInnerBack` from `GameShell`, one tap, Esc held too) – the
  child's way back to all of them, never a button of the game's own (user feedback from Gefühle, November 2026). A way back is never dropped while something
  moves (a book still coming out, a page turning): it goes at once, without the animation if need be.
- **Every level has its own address, and every page, scene or round its `?seite=`** (user request, November 2026: a
  link names the very level and page, and Umami shows how far children get before leaving). A game with cards takes
  the level as the last part of its route (`abenteuer/:level?` in `App.tsx`, `content.test.ts` checks), and `GameShell`
  keeps address and level in step: a card tapped adds the level to the history (the phone's back button goes back to
  the cards), ✕ steps back, an address with an unknown level goes to the cards, and a game that goes on to the next
  level itself („Weiter“ without a new card) names it with `useLevelOnScreen(id)` (`src/lib/levelAddress.ts`). A game
  that goes through pages, scenes or rounds calls `useStepAddress(step)` (`src/lib/stepAddress.ts`) with the one on
  screen – a page's number from 1, a scene's id –, and starts on a link's step where it can (`stepInAddress`,
  `stepIndexInAddress`; `ChapterBook` does both for every story told in chapters). The step only replaces the address in
  place, so it adds nothing to the history, draws nothing again and costs no page view (Umami leaves out what follows
  „?“); the time-on-page event „seite“ sends the last step and how many were shown. Never one event per step: that
  would use up Umami's monthly allowance. `stepAddress.test.ts` checks that every game with scenes, rounds or an end
  shows them, apart from the few listed there with their reason.
- Play time (`src/lib/playtime.ts`, ⏳ on the home page) limits minutes or games per day for all games. When it is over the game
  says good night, and `PlaytimeLock` (mounted in `index.tsx`) covers every menu, so a child stays there until a grown-up
  holds ⏳ for three seconds. Anything a child could tap never gives more time or resets it: that lives only behind the lock
  or in the grown-ups' menus. A new way to start a game calls `countGame()` (GameShell and GameEnd do). What it counts
  each second stays in memory, is saved every ten seconds and when the page hides, and reaches its listeners only when
  what they show changes – never a write and a redraw of every listener each second (`playtime.test.ts`). A tool for the day
  rather than a game (the Timer, like the Belohnungstafel) counts no play time and still opens when it is over:
  `GameShell tool` and its address in `PlaytimeLock`.
- Every end of a level or story shows the shared `GameEnd` (`src/components/GameEnd.tsx`): „Nochmal“ and „Weiter“
  (the next level in the game's order, after the last the first, so there is always one). It has no „Menü“ button
  (user feedback, November 2026): the way back is the ✕ corner in the top left, as everywhere, which leads to the
  game's own start screen or the page before it (the shelf too) and takes one tap while the end is shown even where ✕
  is held while playing (`useEndShown`, GameShell). Zähne putzen and Aufs Töpfchen, done once played, pass `once`: no
  „Nochmal“ there and nothing in its place – the ✕ is their way back too (user request, 29 November 2026: their „Menü“
  slip was a second way back; `GameEnd.test.ts` keeps `once` to those two). The buttons are drawn, never words nor an emoji, since children don't read (🔁, ▶ and the
  level's emoji looked bad, user feedback, November 2026; words were the next try, user request, 22 November 2026, for
  every game; `GameEnd.test.ts`): „Nochmal“ is the drawn round arrow (`ControlIcon`) on a small paper slip, and „Weiter“,
  what most want next, the next level's picture taped onto the page (`next.picture`, its menu card's cut from
  `vorschau/`, or `next.art`, the same drawing where the menu draws its cards live, as the Timer's `TimerCardArt`, or a
  still drawing of what comes, as the Counting Tower's next goal, `GoalCard`) – **every game with a next level passes
  one** (user request, 23 November 2026, first for the Timer: „Weiter“ shows what comes next in every game;
  `GameEnd.test.ts` fails on a `next` without either) – with the drawn arrow pointing on (`ControlIcon kind="next"`)
  in a round of the world's colour inside the picture, so it reads as „on to this one“, and that arrow alone on a big
  painted label only while a picture is missing. Over the picture's foot „Weiter“ stands
  at the far right, „Nochmal“ just left of it and the trophy in the bottom left, the room between them free for the
  picture – never the buttons in the middle of it (user request, November 2026; `GameEnd.test.ts`). So a start screen has no „all in turn“ card (`GameMode` has no such kind):
  the picked level plays first and „Weiter“ goes on from there. A game with only one level or story leaves „Weiter“ out (`next` is optional):
  two buttons doing the same thing confuse. A game that flows on from round to round by itself (Socken-Paare: the next
  wash comes on its own) has no end to show it at; it counts each round as a game itself (`gameEnded`, `countGame`). No game draws its own end buttons: one that places them in its own layout (Gefühle's
  cards' room, Zähne putzen's week chart) passes `inline` (user feedback, November 2026; `GameEnd.test.ts`). Where the end picture is the point (Aufs Töpfchen's party), `corners` puts them small
  in the bottom right corner instead, and only where that game's rules say so.
    Nothing stands beside the buttons but the level's trophy (see trophies above): a fox or bear family cheering there
  (D-12) was decoration and was taken out (user feedback, November 2026). `Mascot` is the app's one drawn fox and bear standing (grown-up or child, standing, waving,
  cheering, clapping or pointing): a game whose fox or bear does its thing takes it rather than drawing its own.

## Architecture

```
src/App.tsx              routes; every game page is lazy-loaded (its own JS and CSS chunk)
src/pages/<X>Page.tsx    thin wrapper: useTitle + <XGame/>
src/games/<game>/        one folder per game, see its CLAUDE.md
  <X>Game.tsx            start screen: <GameShell> with modes, level, settings
  <X>Play.tsx            the game itself, mounted only while playing
  settings.ts            settings type, defaults, storage key "tinytaps.<game>.v1"
  content.ts             texts (English first since November 2026, German in the older games) and pictures
  <game>.css             styles and animations, classes prefixed by the game
src/components/          shared UI: GameShell, GameEnd (Nochmal/Weiter), SettingControls, …
src/content/             home menu (games.ts), language packs (one file per language), ideas
src/lib/                 speech, sfx (synthesized + recorded sounds), storage, device, PWA
```

- Start screen: a game opened in the moment (Aufs Töpfchen: the child has to go now), or one with nothing to choose
  before playing (Socken-Paare finds its difficulty itself, Frei tippen changes everything behind ⚙️ while
  playing), skips it with `startMode` and plays at once. A game without cards or a `level` row to pick from never has a
  start screen with only „Los geht’s!“: it plays at once, and the options it keeps go behind ⚙️ while playing
  (`PlayOptions`; Zähne putzen had such a screen, user feedback, November 2026; `GameShell.test.ts` checks). A game that
  plays at once goes back with ✕ and Esc to the page before it, the book's table of contents (or the shelf),
  never to a start screen the child didn't see on the way in – neither one with only „Los geht’s!“ nor one with cards
  whose choice is made while playing (user feedback, October and November 2026; `GameShell` does it by itself). A game whose menu is
  the page before it (a picture of Lebendige Bilder, its mode chosen in the row on `/bilder/`) has no start screen at all:
  `leaveTo` sends ✕ and Esc back to that page. A game a routine opens for one of its steps (the Tagesplan's
  🪥 card, `{ returnTo }` in the router state, `src/lib/routine.ts`) plays at once too, outside play time, and ✕
  goes back to the routine.
  **Aim for no settings and no description**, so start screens stay clear: a game should explain itself by playing
  (a glow, the pointing hand, a reaction to every tap), and what a switch would choose is decided once, the way that
  plays best, instead of being left to grown-ups. `GameShell` has no `info` („ℹ️ Über das Spiel“, removed from every
  game, user decision, October 2026): never bring a description back to a start screen. `settings` („⚙️ Einstellungen“)
  is optional and its button shows only when a game passes it; Kettenreaktion has none. Never add it to a game that has
  none, and when touching a game that still has it, prefer removing it (keep the default behaviour, delete the code for
  the other). Where it is still kept, it holds only options and the notes that explain them, compact enough to be seen
  whole without scrolling: one short row per option, and a long list of single things (books, games) shows only once a
  grown-up picks „Auswählen“ instead of „Alle“ (user feedback on „Ohne Internet spielen“, November 2026). A game adds no own switch for what the home page already sets for all games
  (Musik, Sprache), nor a switch for sounds or voice, nor a choice for what the game can tell by itself (morning or evening by the clock).
  A song that is the game itself (the Zahnputzlied sings the steps) plays even with Musik off and sings in the app language.
- Settings: `useGameSettings(KEY, DEFAULTS)` – saved in localStorage, merged into the
  defaults (so new fields need no migration); a game with nothing to set has no `settings.ts`. Bump the key's `.vN` only when old values would break.
  What a game saves besides its settings (a week's stars, a day's mood) is read and written with `readStored` /
  `writeStored` of `src/lib/storage.ts`, never `localStorage` by hand, and dates that several games share (the day's
  key, its week, morning or evening) come from `src/lib/days.ts`, never from another game's folder (`days.test.ts`).
- Sounds must be heard through a phone's speaker, which plays nothing under about 400 Hz: a synthesized sound is
  never only bass (a sine falling from 150 Hz) but has its body in the middle too, overtones and an attack (the drums
  of Die Schatzinsel were 20 dB under a bird's chirp on a phone and nobody heard them, user feedback, November 2026;
  `playDrum`). Judge a sound's loudness through a 500 Hz high-pass, not by its full-range level.
  A synthesized hit sounds struck, like the thing itself (user feedback, December 2026: Die Schatzinsel's drums "sound
  nothing like drums"): it starts at once, bends its pitch only in its first moment and rings with the thing's own
  overtones – a drum skin's uneven modes (`SKIN_MODES`, `struck` in `src/lib/sfx/`) – never a tone gliding over its whole
  length or a buzzing sawtooth, which sounded like a laser.
- Sounds: `src/lib/sfx/` synthesizes everything (Web Audio), one file per topic (animals, vehicles, music, home; helpers in `core.ts`), all imported from `@/lib/sfx`; `playRecorded(name, fallback)`
  plays `src/lib/sounds/<name>.mp3` when there is one (CC0, source in its README). A new file replaces the sound at every
  `playRecorded(name, …)` in every game, so grep the name first and pick a new one unless all of them should change.
- Voice recordings load as they are needed, never a whole game's at once (user request, November 2026: with a voice
  in seven languages a game's lines were up to 7 MB a language): a game holds each round or scene until its lines are
  there (`useVoiceReady` in `src/lib/voiceReady.ts`, or `voice.ready(lines)`), and meanwhile fetches the next round's
  (`next`, `voice.load`) – one round ahead, never more. While a round waits, `SoundLoading` (mounted in `index.tsx`,
  fed by `waitingFor` in `src/lib/soundWait.ts`) shows the paw track on a slip of paper after a moment, so the line
  comes with its picture, not late; nothing waits longer than `SOUND_WAIT_MS`, then the game goes on silent. Fetched
  files stay as bytes and are decoded when said; decoded voice is kept only for `KEEP_SECONDS` (a decoded buffer is
  about ten times its MP3, which old phones can't hold). `loadAll` is only for a voice of a few dozen lines
  (`voice.test.ts` checks), and a voice switched off (`VoiceSwitch`) loads nothing. The list of a game's recordings
  loads by language too: a voice imports its folder as `./stimme/**/*.mp3?glob-by-language` (one small chunk per
  language, the app's and English fetched when the voice is first asked; a plain `?glob` put all seven languages'
  names into the game's chunk, 352 of 372 KB in Buchstaben & Zahlen), so `voice.has` and `isReady` say no until that
  list is there – a game that decides by `has` what to show waits for `voice.prepare(language)` first (Gefühle does).
- Music: one background song plays behind the menus and every game from the first tap or key of the visit
  (`src/components/BackgroundMusic.tsx`, mounted once in `index.tsx`, so it runs on without a break from the
  menus into a game and back; `src/lib/backgroundMusic.ts`), on by default, "🎵 Musik" on the home page turns it off
  for all games and then no song is downloaded. A game with its own music (or a microphone)
  calls `useNoBackgroundMusic()` while it needs quiet, and the song goes on where it stopped afterwards;
  song files are named `musik-*.mp3`, see `/musik-erzeugen`. Voice plays loudest, sounds only a little
  quieter (`EFFECTS_GAIN`), and the shared background song about 6 dB under the voice (`BACKGROUND_GAIN`; user request,
  25 November 2026: at the voice's loudness it distracted and words were hard to follow – while 12 dB under, early in
  November, was too quiet on a phone at full volume), while a song that is the game itself (the Zahnputzlied, the
  potty's waiting song) stays as loud as the voice: a song's volume is `songGain(<its measured LUFS>)`, the background
  song's times `BACKGROUND_GAIN`, and everything
  goes through the one limiter `speaker()` (`src/lib/loudness.ts`, `src/lib/sfx/core.ts`; `loudness.test.ts`). A game that runs along its own song (its steps follow it)
  starts loading it on its start screen and waits for it before the part that follows the song, showing how far it is
  when it is late – never switch a song in or decode it mid-play, that makes the picture stutter on phones. The shared options (`useCommonSettings`) are one
  store for the app, so a switch reaches everything already playing.
- A value shared by the whole app that components follow (the language, the shared options, the trophies) is a
  `createStore` from `src/lib/store.ts`, read in components with `useStore` – never another hand-written set of
  listeners with its own `useSyncExternalStore`; only a store that must leave some changes untold (play time's count
  each second) keeps its own.
- Phones and tablets are played sideways: `ScreenHint` (mounted in `index.tsx`) covers menus and games with
  "Bitte quer halten" while the device stands upright – under it one short sentence on what the site offers and why
  sideways (user request, November 2026: a grown-up coming from a search sees this first) – (its „Trotzdem hochkant“, a small plain slip above the turning phone, never beside the big
  buttons, so a child's hand goes elsewhere – user feedback, November 2026 – lets a grown-up play upright for the rest of the visit), and asks once per visit for fullscreen, which on Android
  also locks landscape (`src/lib/fullscreen.ts`). Computers see neither.
- Updates: a page opened online always comes from the network, so it runs the newest build; the service worker answers
  it from its cache only offline, on an error status or after 3 s without an answer (`src/sw.js`, `sw.test.ts`). Never
  answer pages from the cache first: phones then kept the old build through several reloads, until the new worker had
  downloaded every file in the background (user feedback, November 2026). „From the network“ means past the browser's
  own cache too: GitHub Pages lets it keep a page for 10 minutes, so the worker asks an ordinary visit's page with
  `cache: "no-cache"` (a 304 when unchanged), and a broken page GitHub served for a few minutes otherwise stayed on
  returning visitors' screens. **A visitor never has to reload by hand** (user request, 21 December 2026: „i do not
  want to tell users to hard reload“): every built page starts with `startHealer` (`tools/pageStart.ts`), which, when
  one of the site's own start scripts, preloads or stylesheets fails before the page has loaded, fetches the page past
  every cache and starts it again – at most once a minute, so a file that stays missing never loops
  (`pageStart.test.tsx`, `sw.test.ts`). A new way a start can fail is healed there, never answered with a note asking
  the visitor to reload.
  An installed app that stays open looks for a new version every hour and when it comes back, and restarts with it
  only between games, while it is in the background on a menu: menu pages call `useUpdateBetweenGames()`
  (`src/lib/pwa.ts`) – a new menu page does too, a game never. Never restart or reload on a tap: restarting when a
  menu card was tapped made the next menu take seconds to show.
- Offline: the service worker keeps what a visit uses – at install only the start (`shellFiles` in `tools/build.ts`:
  index.html, its scripts and styles and the pictures they name), then every file of the site once a page fetched it,
  so a game played once plays offline – and more only for an installed app or when grown-ups ask for it under „Ohne
  Internet spielen“ in the grown-ups' drawer under the shelf (`RoomDrawer`, `OfflineOptions`,
  `src/lib/pwa.ts`): then the books chosen there (default: all)
  in the app language only, with its voices and the background song unless switched off there (English recordings too
  where they stand in for missing ones; a game's own song, like the Zahnputzlied, always comes with its book), never
  every language and never a language chosen there – switching 🌐 swaps the kept voices. The build lists each file with its book and language
  (`writeOfflineManifest` in `tools/build.ts`, filling `__OFFLINE__` in `sw.js`; the rules in `src/lib/offlineParts.ts`),
  so a new kind of file named by language must be known there, and the worker deletes what is no longer chosen. A new
  build takes over the files named by their content from the old cache instead of downloading them again – moved, never
  copied, so an offline copy is never kept twice (120 MB took 240 until the build after next, code review, November
  2026); the earlier cache keeps only what the new build dropped, for a page of it still open, and goes at the next
  build, or at once when no window is open (`sw.test.ts`). Never
  download every file for every visitor again: it was 42 MB on each first visit and after each build, while few play
  offline (November 2026; `sw.test.ts`). The start kept at install holds no `vorschau/` previews and takes files named
  by their content from the browser's cache rather than fetching them twice; the build fails when the start passes 90
  files or 1.6 MB (listing its files, biggest first), and when `out/` passes 800 MB (GitHub Pages allows 1 GB).
  `bun run verify` doesn't build, the deploy does: a change that adds to the start (a book or picture on the shelf, code
  the home page loads) or many files runs `bun run build` before its merge into `main`. The limit of 70 files stopped
  every deploy for a day and a half while verify passed and nobody saw it (8–9 December 2026: „new changes aren't on
  my phone“). When the user says the site doesn't show new work, look at the deploy first (`gh run list --limit 5`,
  `gh run view <id> --log-failed`; where `gh` can't see the repo, the user reads the Actions tab). When www and
  `radiesle.github.io/thetinytaps/` both answer „Site not found · GitHub Pages“, no build is at fault: GitHub Pages is
  off for the repository, and `deploy-pages` fails with 404 „Ensure GitHub Pages has been enabled“ after build and R2
  upload passed (21 December 2026). Only the user can fix it, under Settings → Pages (source „GitHub Actions“, custom
  domain `www.littlestepstogrow.com`, HTTPS enforced; a private repository needs a plan that allows Pages), then
  re-runs the failed deploy – nothing in the code changes. Never „Deploy from a branch“ (no folder holds the built
  site, `out/` is not in git), nor a suggested workflow like „Static HTML“: for a few minutes the branch source
  published the repository's development `index.html`, whose `/src/index.tsx` gave browsers a 404 and a blank page
  until their copy (`max-age=600`) ran out or they reloaded hard. `sw.js` never lists every file (it was
  246 KB, fetched after each deploy and parsed at every start of the worker): what lies under `static/` is named by its
  content, and a list of all files (`static/built.<hash>.txt`, the offline manifest) is fetched only when it is needed.
  What is fetched ahead (other pages' code, the song) waits when the visitor
  saves data (`savesData()` in `src/lib/pwa.ts`).
- **A new MP3 never goes into git** (A-68, user decision, 16 December 2026: git keeps every take for good, and they had
  made the repository 760 MB of GitHub's advised 1 GB): after making, cutting and checking recordings, sounds or a song,
  run `bun run media push` before the commit (`tools/pushMedia.ts`). It uploads each to R2, reads it back, keeps a second
  copy, writes its line into the folder's `media.txt` (name, content hash, bytes, format; `tools/mediaList.ts`) and
  deletes the file; the commit holds the lists. **No line reaches main without its file on R2** (user request, 21
  December 2026): `bun run verify` asks the media host for every MP3 a media.txt names that origin/main lacks
  (`tools/mediaCheck.ts`, its step „media“) and fails on one missing, `bun run ship` does so strictly before it pushes –
  the deploy's own check of the bucket came only after the push, and the site stayed old. Offline verify only warns;
  then run `bun run media check` before merging into main. A missing file is uploaded with `bun run media push` where
  it lies or `bun run media repair` from the second copy – never by deleting its line, which leaves the game silent. `mediaList.test.ts` fails on an MP3 new to git or still waiting: never
  raise its number. The MP3s from before stay in git, whose history is never rewritten. Code, scripts and tests looking
  for an MP3 never ask the disk alone (`existsSync`, `readdirSync`, a `Glob`), which misses the listed ones, but
  `mp3Exists`, `mp3sIn`, `mp3Bytes`, `mp3FormatOf`, `listedBelow`, or `localMp3` (`tools/mediaStore.ts`) where the sound
  itself is needed. A file on the disk wins over its line, so a take made anew plays before it is pushed. Every build
  names a listed MP3 by its address on the media host, also one without the R2 settings, and the deploy stops when the
  bucket lacks one. The second copy is the backup of what can't be bought again alike: `media-store/` in the main
  checkout (not in git, shared by the worktrees), filled by the Mac's dev server as it starts – never delete it, nor
  anything in the bucket. Pushing needs the four R2 settings in the environment (README); `voice make` and `bun run
  paid` refuse to spend anything without them.
- **The MP3s live on Cloudflare R2, not on GitHub Pages** (A-66, user decision, 9 December 2026: they were 600 of the
  build's 738 MB): every `.mp3` the code imports (the games' `stimme/`, the songs `musik-*.mp3`, `src/lib/sounds/`) is
  served from `https://media.littlestepstogrow.com` (bucket `littlestepstogrow-media`, its CORS allowing the site's two
  hosts and `http://localhost:3200`), while code, pages and pictures stay on Pages (`tools/media.ts`). The deploy passes
  the R2 settings (variables `R2_ACCOUNT_ID`, `R2_BUCKET`, secrets `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`); with
  them `appPlugin` gives each MP3 its address there, named by its content (`mediaName`), before Bun hashes the chunk –
  never by rewriting built chunks, whose names would then not change and a visitor kept a chunk pointing at files gone
  from Pages –, the build fails when an MP3 still lands in `out/`, and uploads what the bucket lacks through presigned
  PUTs with `Cache-Control: immutable` before `out/` is published, then checks one file's headers and CORS on the host
  (warnings in the deploy's log). It never deletes from the bucket: an older build's page or an offline copy may still
  ask for a file. Without the settings (every local build, a fork) the repository's own MP3s are in `out/`; half of
  them fails the build. `bun run build --dry` builds as with R2 and uploads nothing, linking the files into
  `media-out/` (`MEDIA_ORIGIN=http://localhost:3200/media bun run build --dry`, then `ln -s ../media-out out/media`,
  serves them from the preview's own port: the browser pane refuses a service worker's requests to another local port,
  9 December 2026). The worker treats the media host's `static/` as its own (`MEDIA`, `ours` in `src/sw.js`): kept once
  played, in the offline copy (whose paths there are full addresses), taken over from build to build, always fetched
  with `mode: "cors"`, never opaque; the site's own MP3s of a build before it are not carried on (`sw.test.ts`,
  `mediaHost.test.ts`). The Datenschutzerklärung names Cloudflare R2 (`tracking.test.ts`). `MAX_SITE_MB` counts only
  `out/`, so a deploy without the settings is the one that reaches it again.
- **Only what the visitor picks is loaded** (user request, 22 November 2026): a page's code, a level's code and a
  picture load when the visitor shows they want it, never ahead for everyone. A card, book or line starts loading its
  page as the finger lands or a mouse comes over it (`loadOnIntent`, `src/lib/preloadPages.ts`; each lazy page registers
  its addresses in `App.tsx`, checked in `preloadPages.test.ts`), and the tap waits up to `CODE_WAIT_MS` for it before
  the page turns (`pageCodeSoon` in `useTurnPage`, `codeSoon`), so the page turns to the game drawn, not to the loading
  paper. Menus once loaded every card's page while they waited – the shelf about 320 KB gzip of everyday helpers, the
  pictures' menu all 23 pictures, about 580 KB – and start screens a level in idle moments: never again
  (`loading.test.tsx`). The next level may be fetched where it is the likely next step (an end's „Weiter“), and pictures
  that stand below the screen or in something folded load lazily (`loading="lazy"`, the Belohnungstafel's
  `LazyPictures`: 45 chips in a folded „Weitere Einstellungen“ were 2 MB on every first visit). A game made of many big parts (pictures, levels drawn in code) loads each
  part's code only when it is played, through an `import()` per part – wrapped in `lazyPart` (`src/lib/lazyPart.ts`),
  read as `use(part.load())` (it marks its promise fulfilled, so `use()` draws a part fetched ahead at once), with the start screen passing `GameShell prepare`, so a level fetched
  ahead is drawn before the page turns to it: `use()` alone showed the loading paper first and drew the level in the
  turn's middle, a 450 ms frame on an old phone (`bun run perf`, November 2026; `lazyPart.test.ts`) – and keeps what its menu needs before that (id,
  emoji, title) in a small catalog: Lebendige Bilder's 23 pictures in one chunk were 1.6 MB that its menu and every
  picture downloaded and ran first (perf analysis, November 2026; `src/games/scenes/catalog.ts`).
  Nothing ever loads in the dark (user feedback, November 2026: Zähne putzen opened straight from its address stood dark
  for seconds on a phone, showing only the small words for search engines on the table): a built page shows its title
  on a sheet of paper with a paw track coming and going (`.boot` in `base.css`, `BOOT_WAIT` in `tools/pageStart.ts`),
  its words for search engines below it, and the app's `Suspense` shows the same paper and paws while a page's code still
  loads (`PageLoading`), never nothing. Likewise a sheet or part a tap opens by loading its code shows that paper at once (never `Suspense
  fallback={null}`), and where a tap may bring nothing at all, it reloads the page at an address that opens it again: the
  shelf's „Menu“ (and „More Stories“, which opened it then) did nothing on a PC on the live site and could not be found again (21 December 2026),
  so a press let go there starts a watch (`armMenu` in `SiteSearch.tsx`) that the sheet ends as it shows, and failing
  that, or its code failing to load, the page loads anew with the menu open – at most once a minute
  (`SiteSearch.test.ts`). **A file that failed to load is never asked for again and again by itself** (user request, 21
  December 2026, after the live site answered 429 to a game's chunks): a loader that forgets a failure so a later ask
  may try again remembers it with `failureMemory()` (`src/lib/retryLater.ts`) and tries again only after
  `RETRY_AFTER_MS` – a reminder line said every 7 s fetched its missing recording each time, a hover a failed page's
  code; until then it hands out the same failure (`retryLater.test.ts`). Retries a loader makes by itself are counted
  and few (`loadOnceMore`: one). A built page fetches its own page's code, and on an English page the English
  texts, together with the start's (`modulepreload`, `pagePreloads` in `tools/build.ts`), not one after the other: a
  new lazy page is a `page(…)` line in `App.tsx` with its addresses, and `pageStart.test.tsx` checks every page for
  search engines finds its code. A part loaded by its own `import()` that a built page opens with (a picture's scene)
  gets its modulepreload too (`sceneModules` in `tools/pageStart.ts`). A page's code is only ever loaded through
  `lazyPage` (`src/lib/lazyPage.ts`), which tries a failed download once more, under `PageErrorBoundary`, which shows
  a paper page with the way back and „Again“ instead of an empty screen (code review, November 2026). „Again“ after
  a page or part failed to load reloads the page at its address, never asks for the code again in place: after a deploy
  an old build's chunk is gone and the browser keeps a failed `import()` failed, so the tap did nothing and the child
  was stuck (user feedback, December 2026; `PageErrorBoundary.test.tsx`). Ahead of a tap only the service worker's start
  (`shellFiles`) and the background song are fetched, after the page has loaded (`afterLoad`), the song only while music
  is on and the visitor doesn't save data.
- **The app looks like a picture book a grown-up and a child read together** (A-20, area D on `/management/`,
  `src/lib/look.ts`). **It is the only look** (user decision, November 2026): the old toy-block look (cards on a sky,
  buttons on top, its switch `?buch=aus` and its stored choice) was removed, since keeping it only kept code no one
  sees – never bring back a second look or a switch between looks, and write new styles as the book's plain rules, with
  no `data-look` or other branch (`look.test.ts`). Like this: the home page is a room with a bookshelf (`Bookshelf`, D-20, user
  decision, October 2026), the app's name „Little Steps to Grow“ in its title, each category a picture book standing on it with its cover out;
  a category's page looks like its book's table of contents (`BookContents`, user feedback, October 2026): one line per
  game – its framed picture, its name, dots leading to its page number (the first game on page 1,
  `gamePage`, user feedback, October 2026; on a phone only picture and name, the name centred and never broken inside a
  word – the dots and number squeezed beside a short name looked odd there, user feedback, November 2026) – each line a soft wash of
  its world's colour and all of it the tap, never cards. The lines stand side by side in columns and share the page's
  room (`contentsGrid`: up to three in a row, more in two rows, two columns upright), never one long column of flat
  lines, so the pictures are big (user request, November 2026) – and on a wide computer screen the lines take its whole
  width but a margin on each side (`--toc-w`, never 900 px in the middle of a wide page: user feedback, 29 November 2026,
  Gefühle's pictures grew from 272 to 441 px wide at 1920×1080); a tall line has its picture above the name, a flat one
  beside it, whichever leaves the picture bigger, and the name never cut off (two or three lines beside it, look at
  844×390 with six games); every
  menu is a paper page, and the game's picture lies inside the page's paper margin (`.book-frame`). The page seen is
  always the book's **left** page: its outer edge on the left with the board and the table round it, the spine on the
  right with the facing page in its shadow beyond it (`--page-left`, `--page-right`; `look.test.ts`). Most of it is CSS
  in `src/styles/book.css` and `bookshelf.css` (its books in `bookshelf-books.css`, the way into a book in `book-travel.css`), whose rules begin with `:root` to win over the shared base styles; games
  don't style for it.
  It should look real, not flat (user feedback, October 2026): the shelf is drawn in 3D (boards seen from the eye's
  height, walls going back, books as boxes with spines and page edges, other books standing with their spines out to
  fill it, some lying in stacks), still until tapped, and planned by `planShelf` (`shelfLayout.ts`) to fill the room on
  every screen. Every compartment holds something to tap – never a board only of filler books (users found it odd that
  nothing up there could be tapped): on wider screens the everyday helpers stand up top under the name's sign, for the
  grown-ups, and the picture books side by side on the board below, where a child's eye finds them together, with warm
  light on the back panel behind what can be taken and the books only filling the shelf in its shadow (`BooksLight`,
  user decision, November 2026); each stands with clear room round it so it is seen whole and a finger finds one book, never its neighbour (`BOOK_GAP`, `shelfLayout.test.ts`) – on a computer without a touch screen half as much (`MOUSE_BOOK_GAP`, `ShelfOptions.mouse`), so the picture books, bound there by their board's width, come out bigger (user request, 8 December 2026).
  On each board the books stand together in the middle with just `BOOK_GAP` between them, and books spine out fill the
  ends up to them – never spread over a wide board with big empty room between them (on a big monitor they looked lost,
  user feedback, November 2026; `.shelf-row`, `endsFor`).
  The picture books are as big as the shelf allows (`TAKE_OUT`, little room above them, user feedback, October 2026) –
  each board's books as big as its own width and height allow (`ShelfCell.bh`, set as the compartment's `--bh`), never
  all as small as the full board of the everyday helpers makes its books (on a tablet the picture books below were
  half the size they could be, user feedback, November 2026) – always in their shape (`BOOK_ASPECT`), never taller to
  fill room above them: grown taller on a computer they looked odd (user feedback, 29 November 2026) – and
  show that they are there to be taken: they stand at the board's front edge, before the books spine out, their tops
  tipped forwards as a hand takes a book out, with a warm glow round the cover; a mouse over one tips it further out.
  A tap on a book takes it out (`takeOutBook`, `bookTravel.ts`): the room dims softly round it as it lifts, so the
  book picked plainly stands out (`.bt-hush`, one layer of plain colour under the book – a gradient's raster cost a
  stutter – whose opacity alone moves, played backwards on the way back; user request, 21 December 2026; `bookTravel.test.ts`) – it comes off its board, into the middle, its cover swings open
  to the left, and its left page, the next menu printed on it, comes close until it is the screen – **no page turns on
  the way into a book**. Back to the shelf (`useTurnPage("/")` → `putBookBack`) is the same backwards: the book closes
  and goes back into its own gap (`shelfBookOf`, `bookTravel.test.ts`). The screen is copied onto the book's page both ways (`seenCopy`), and the
  copy gets ids of its own (`ownIds`, its `url(#…)` and `href` following them): with the page's ids each stood twice in
  the document, and Zähne putzen's face, clipped by one of them, vanished but for its eyes and mouth (user feedback,
  November 2026, reported twice; `bookTravel.test.ts`). A picture as big as the screen is cut to its frame by CSS
  (`clip-path: inset(…)`), not by an svg `<clipPath>` found by its id. The copy keeps the screen's size in px from the
  moment it is made (`copyScreen`), never `100vw`/`100vh`: laid out in a box of another size its svgs grow with the box
  while the HTML layers on them keep their px, and on a phone (`100vh` without the browser's bar, fullscreen starting
  mid-flight) Zähne putzen's eyes lay beside the face until the real page came (user feedback, November 2026, reported
  several times; `bookTravel.test.ts`). To see such a thing, change the window's size while the book flies, not only
  its first frame. Every face of the flying book that must
  hide while turned away is hidden by an opacity step at the moment it stands edge on (`face`, `halfwayAt`), never by
  `backface-visibility` or depth alone: WebKit (Safari) honours neither inside the turning cover, and the left page's
  print lay over the cover, mirrored and dark, all the way out of the shelf (November 2026). Check a change to the flight
  in WebKit too (Playwright's WebKit, its animations paused at fixed times), not only in Chrome. The grown-ups' options on the shelf's page take
  no room from the books (user request, 8 December 2026: the right column of narrow compartments – hourglass, stickers
  under „Wer spielt?“, globe, loudspeaker, `SIDE_COLUMN` – took a fifth of the width the books needed): every compartment
  holds books from post to post, and the options lie in a wooden drawer hanging from the shelf's underside at its right,
  between its legs (`RoomDrawer` in `RoomOptions.tsx`, `.shelf-under.right`). Its front holds brass plates alike: in
  its middle „Für Erwachsene“, whose tap opens the grown-ups' menu – play time, „Spiel verlassen“, „Wer
  spielt?“ with the two stickers, installing the app and „Ohne Internet spielen“ – (a plate like the others, never a
  card holder with a golden pull bar under it, which looked as if something lay hidden beneath, user feedback, 8
  December 2026), and two beside it for
  what is changed most and must stay one tap: the language (🌐 and its name) on the left and the music's note on the
  right (one tap, struck through while off), and last, at the far right once a trophy is won, the trophy room's cup
  (`TrophyPlate`, see trophies). Never buttons loose around the room, and never back into compartments
  of their own. What hangs under the shelf grows with its legs but at most 48 px (`--under`), so on an upright screen
  it stays beside the „i“ block. The texts that stood below
  the shelf – what the app is (the page's words for search engines, `SeoWords`) and „Ein paar Worte von uns“
  (`ParentsNote`) – open together from a small wooden block with an „i“ painted on a cream disc, standing on the floor
  under the shelf at its left, a letter leaning against it for feedback (`.shelf-under.left`; user request, 8 December 2026: on the
  lowest board it stood lost among the books – before that a link „mehr …“ under the name's sign and a little „i“ book
  among the books, which grown-ups didn't find); their text stays in the page unseen while
  closed (`MenuButton keep`) so search engines read it (`RoomNotes`). On an upright screen the picture books stand two side by side on
  each board below the helpers' board, never one book on each board (user feedback, November 2026; `uprightBoards`). Browsers show how to leave fullscreen over the
  middle of the screen's bottom (or top) edge for a while, again whenever fullscreen starts: so nothing to tap lies
  there (user feedback, November 2026). On a wide screen the shelf starts right at the screen's top – the fullscreen button is no longer a note above it but a
  little sign nailed onto its top right corner, so the room above went to the shelf (user request, November 2026), and
  the plan lets the name's sign hang deeper where the foxes on its o would leave the screen (`Sign.rise`) – and
  stands on four legs at its corners, two in front and two behind them, never one in the middle (`--legs`, user
  feedback, November 2026), short ones on a phone, where the books need the room (`MIN_LEGS`, user request, 29 November 2026), leaving the bottom's middle to the floor, and the app's name is a painted sign hanging
  in front of the shelf at its very top left, in one line, starting at the far left over the left post (`signAt`, `SIGN_INSET`, `SIGN_TOP` in `shelfLayout.ts`; standing on the floor at the bottom left it was taken out, user feedback, November 2026) – low, never as tall as two or three lines, and it may cover the tops of the first helpers' books under it: the plan keeps no room on the board for it, so every px goes to the books (user request, 29 November 2026: the sign over carved words, then in three lines, looked odd and took their room; `shelfLayout.test.ts`). The foxes on its o stay on the screen (`Sign.rise`), and the plan takes the sign's measured width and height (`SIGN_EMS`, `SIGN_BOARD`), never a wide guess. Nothing hangs under it any more (`content.test.ts`). The menu (`RoomSearch`, `SiteSearch.tsx`; user requests, 8 December 2026: first a search, „insbesondere für die Stories“, then „Menü“ with „praktisch den Nutzen eines alternativen Menüs“) is the grown-ups' second way to everything besides the shelf: a little paper sign in a wooden frame, like the fullscreen sign, with a drawn magnifier and „Menu“ (`MENU_LABEL`, never „Search“ again nor a made-up „Menüsuche“; the glass, not three lines, since the word already says „menu“ and the glass adds that things can be found; user decision, 8 December 2026), hanging on one nail from the board above the top right corner of the everyday helpers' compartment, over the crate of more stories (`searchSignAt`, `.shelf-search-sign`; user request, 8 December 2026: first a slip under the name's sign, then „oben rechts ins Regal … wie ein Schild angeheftet“), never a field on the shelf; a tap lays a sheet over the whole screen (`SearchSheet.tsx`, loaded only then) with the ✕ corner, the name „Menu“ and a search field beside it, and the results as pictures with their names. It opens as a menu, not as a search: the overview leads, and the field takes the keys at once only on a computer – on a phone or tablet the keyboard waits for a tap on the field, since it would cover the menu (`touchOnly`). Before a word is typed it shows everything there is as a map (`siteMap`, user request, 8 December 2026: „wie eine Sitemap in Hierarchie“): a heading for each group of the shelf – the everyday helpers and the read-aloud stories apart, as their signs, then each picture book linking to its table of contents –, its games with big pictures, and under each game its levels, stories and parts to start at once, as picture cards as big as a start screen's (the picture taped on, its name on a paper band across its foot, on up to three lines rather than cut off; at least 300 px wide, 230 on a phone, the game's own picture 280 and 190 – user request, 21 December 2026, asked twice: still too small; `SiteSearch.test.ts`), or as name slips where none has a picture of its own (never the game's picture again and again, never an empty frame) – every level, story and part has one (user request, 22 December 2026): a game whose menu draws its cards live gets them cut from that menu by `bun run previews` (`ART_MENUS`, the Timer), the planner's parts show their charts as a first visit makes them (`PLANNERS`, into `src/components/vorschau/`), and a story without a menu cut its cover page; each part also shows its size as its own menu does („14 pictures · about 4 min“, „31 pages“, „50 s“) – read from each chapter book's `book.ts` and the games' small catalogs by `partFacts.ts`, loaded only as the menu opens: a new chapter book, or a game whose cards tell a size, gets its line there (`partFacts.test.ts`) – grouped as the game's own menu groups them, each sort an area of its own colour with its name on a white pill, as on the start screens (`partSorts.ts`: a game whose menu shows its cards in sorts gets its line there, read from its small catalog; user request, 21 December 2026: „Vorschaubilder und Text größer … ähnlich wie in den jeweiligen Menüs, also auch die Kategorien“, small pictures beside the game were hard to see); `siteSearch.test.ts` checks that every page and level stands there exactly once. It searches only what is already written – the pages' search texts (`seo.<lang>.ts`, through `seoWords`) and the levels' names (`trophyNames.ts`) – in the app language, by word starts and the first letters of longer words (`src/lib/siteSearch.ts`), and lists only what a visitor may open (no `noindex`, nothing unfinished). A tap on a result opens that page or level with `BackVisit` to `/?suche=<words>`, so its ✕ comes back to the search with the same results, the screen seen before; a new kind of page shows a picture there through `pagePicture` (`trophyPictures.ts`), and a new game with levels gets its namer in `trophyNames.ts` (`siteSearch.test.ts` fails on a result without a picture or name, and on an example under the empty field that finds nothing). The everyday helpers stand apart from each other, with clear room between their spines (`DAILY_GAP`; user request, 29 November 2026: pressed together they looked crowded), and the books spine out fill only the board's right end (`data-leads`). On an upright screen the sign hangs above the shelf, never touching it. A new option goes into the drawer's menu, never a thing of its own in the shelf; the
  menus open outside the shelf's 3D (`MenuButton` portals them), since a transform would hold them in. The wall's picture (`bilder/buch-cover.webp`,
  only where there is room beside the shelf) shows one family of each mascot: a fox parent with a fox child and a bear parent
  with a bear child, one of the children a boy and one a girl – never a third grown-up or a child too many (user
  feedback, October 2026).
  Inside a book every change of page turns a page: a new menu link uses `useTurnPage(to, direction)`, a game starting or
  ending (or any other change of screen) goes through `turnPageWith(direction, update)` – forward the next page comes
  over from the right onto this one, back this one lifts at its outer edge, where the
  way back's corner is, and turns over to the right. Between two pages of one book further apart (a game's page back to
  the table of contents, or on to a later game) as many pages turn as lie between them (`pagesBetween`), **in one turn**,
  as a bundle taken at once: blank sheets fan out under the turning page (`.turn-sheet`), never one turn per page (user
  feedback, October 2026). The turning page is the app (`#root`, `view-transition-name: turn-page`, only while it turns),
  so the table lies still and the sheets can lie between it and the page beneath. A page takes its time to turn, as a grown-up turns it for a child (`TURN_SECONDS`, at least 1.5 s, its sound landing
  with it – `look.test.ts`): its corner lifts first, the page bends and catches the light, then darkens as it turns away,
  and its shadow slides across the page beneath with its edge; never a quick flick, never a stiff board. A lifted page
  must not swell past the screen (keep the eye far: `perspective(320vw)`), and its keyframes run `linear` – an easing
  restarts at every keyframe, so the page would stop and start.
  What a turn takes as its pictures stays small, or a phone short of graphics memory drops tiles and parts of the page
  stay white while it turns (user feedback, December 2026: Kleine Abenteuer's trail turning back to the menu, on
  Android): the game left is taken flat – its layers let go (`data-leaving` in `book.css`) and its endless animations
  ended (`stopLoops` in `look.ts`, only on a turn out of the game, `turnPageWith(…, { leaving: true })`: a cancelled CSS
  animation never restarts on its element, so a turn inside the game would leave what stays on screen still for good)
  for that one frame – and a menu's turning page only as tall as the screen (its words
  for search engines below cut off while the page is at its top). Never give a turning page a layer of its own or more
  height. Such a fault shows only with little graphics memory: headless Chrome at 3× pixels with
  `--force-gpu-mem-available-mb=112` (or 96), the turn's animations paused mid-turn and compared with a run at 1024.
  The fox and the bear family stand at the bottom of every menu's page (`BookFamilies`, in `Sky`), the foxes in the left
  corner and the bears in the right, at their full size (never shrunk), and below 1400 × 640 – on a start screen of
  picture cards on every screen – the page keeps no room
  free for them: the cards take all the room down to the page's bottom margin and may lie over them (user decision, 25
  November 2026: the pictures' size comes first – a reserved strip under the cards took a quarter of a phone's height;
  `MenuTop.test.ts`). The world's things that stood there (blocks, toys) are left out; wider pages have them on the
  margins beside the cards. Never in
  the top row beside the title, where they were too small and in the way (user feedback, October 2026); the cards move
  up into the room the top row leaves. On a phone the clouds are left out too. A new kind of button gets its paper look in `book.css` with the others, never shiny plastic; a card is a picture taped onto the page without a ▶ on it (the whole card is tapped, so it is lower than its row), and the level row's choices are slips of paper lying askew, the chosen one yellow and taped down like a card (user feedback, October 2026). The fullscreen button and ⚙️ are
  small notes of plain paper with a paperclip over the edge they hang from – the page's top edge in a menu's top right
  corner, the picture's top edge while playing (user decision, October 2026: quieter than buttons or taped tabs, and
  findable on dark pictures). While playing, ⚙️'s note looks exactly like the fullscreen note beside it – the same size, paper and clip, its gear
  drawn in the same ink line as the fullscreen sign (`.play-options-icon`), never an emoji and never a bigger note of its
  own (user feedback, November 2026) – the symbol alone, never „Einstellungen“ or „halten“ written on it, on any device
  (its name is only read out) – and as play starts it lights up softly twice,
  then stands still – never a glow that keeps going or comes back while playing (user feedback, November 2026: the small
  grey gear wasn't seen; `look.test.ts`). A game with many
  ways to play behind it says so as play starts with `PlayOptions intro`: the gear comes in bigger, lit, and shrinks
  onto its note within two seconds, once – never a note of words under it, which covered the child's picture (user
  feedback, December 2026: „Hier lässt sich viel einstellen“ was taken out; `PlayOptions.test.ts`). What is on – ⚙️ while its options are open or held, and the chosen choice inside the
  grown-ups' options (`.settings`) – is marked by a highlighter stroke drawn across it as it comes on
  (`book-highlight`), never by yellow paper and tape like the level row's chosen slip (user feedback, October 2026;
  `look.test.ts`); a choice's stroke lies on its words' own span (`.choice-label`, `Choice` puts it there, a choice row
  of its own must too) and covers all of them, on every line they wrap onto – a stroke across the button's middle left
  words unmarked (user feedback, November 2026); „zuletzt“ and „bald“ on a card are page markers of coloured film stuck on
  over its top edge; and the emoji of cards and the table of contents look printed into the paper (softer colours, the
  paper's grain over them, `book.css`). While playing, the ✕ is the page's corner, lying flush in the screen's very corner with no gap to either edge, also
  on a phone with a camera cut-out or rounded corners: it never steps in by the safe area (that left a strip of the
  picture beside it), it grows by it instead (`--play-corner`, user feedback, November 2026; `MenuTop.test.ts`). Pictures of the fox and the bear family reading with their
  children at the bottom of the menu's page (`BookFamilies`) show that the book is read together: never over a card or button. Nothing idles (but the ladybug on the sign „All Stories“): the sky's clouds stand still in the book, and it has no sun (user request, 29 November 2026).
  Fox and bear, the app's mascots, are never a lone animal but a grown-up with a child – Mama, Papa, Oma or Opa Fuchs
  or Bär with its child (user feedback, October 2026): the book is about grown-up and child experiencing it together,
  with the child at the centre. Wherever they turn up (a menu, a game, an idea in `d-book.ts` or `mascotStatus.ts`), the
    child does the thing (taps, brushes, blows, peeks out) and the grown-up is beside it, helping; inside a game the
  grown-up comes only where it does something there too, never only to watch or cheer (see the mascots above), and a fox
  or bear in a role (the baker, the doctor) or a child doing the game's thing stands alone. The wall's picture keeps its two families (above).
- Each home category has a world of its own (`src/components/Worlds.tsx`): its page and its games' start screens show
  it behind the cards (`Sky` finds it from the address), its cards come in its family of colours (`data-world`), and its
  book's cover on the shelf shows a piece of it. A new category draws its world (`content.test.ts` checks).
  Behind the cards a world stays plain: only its ground – the meadow's hills, the room's floor and rug, the table – and
  nothing standing on it. The barn, fence and trees on the meadow (user feedback, November 2026), and the toy chest and
  teddy, sofa and lamp, toys and blocks of the other worlds (user feedback, 21 December 2026, from „Everyday Stories“)
  were clutter behind the menu and were taken out (`Worlds.test.ts`); never bring back a drawn thing there.
  Every card has a `blurb`: one short line for grown-ups, shown only on tablets and computers with room for it – never
  on a picture book's cover, which shows its title and picture alone (user request, 17 December 2026; there the line is
  only the tooltip), nor under a name in a book's table of contents, where it stood cut off with „…“ and said nothing
  the picture didn't (user request, 21 December 2026: „Verstecke, Futter…“ in Zuordnen; `BookContents.test.ts`).
- A game still being built is marked `unfinished: true` in `CATEGORIES` (user decision, November 2026): it stands
  neither on the shelf nor in its book, its page carries `noindex` and stays out of the sitemap (its texts wait in
  the `seo.<lang>.ts` files), and it is reached only from „🚧 In Arbeit“ on `/management/`, where its ✕ leads back.
  **No menu shows anything marked „in Bearbeitung“** (user decision, 8 December 2026: „sie sollen spielbar sein für
  jeden“): no game, story, level or card stands in a book, start screen or shelf with such a label, greyed out or
  playable only on localhost – what a menu shows plays for everyone. The labelled state (`unfinished: "labelled"`,
  `GameMode.unfinished`, `canTestUnfinished`) was taken out again; a part still waiting for pictures is left out of the
  built site instead (see „Players never see a picture that isn't made yet“), a whole game is `unfinished: true`
  (`content.test.ts` fails on the label coming back). Its
  rows in the tables (languages, mascots, voice) stay. Removing the mark publishes it; never hide a game by deleting its
  entry or route. `content.test.ts` checks it. A volume of a game still being built (a second story told as a book of its own
  beside the first) is marked on its line in `volumes` (`Volume.unfinished`, with its blurb for the management
  page): no book on the shelf (`shelfVolumes`, a single book left stands alone), `noindex`, reached from „🚧 In Arbeit“.
- A new game needs: folder, page, route in `App.tsx`, entry in `CATEGORIES`
  (`src/content/games.ts`, with its `blurb`), a row in `src/content/ideas/languageStatus.ts`, its address in `SEO_PATHS` (`src/content/seo.ts`) and its texts in every `seo.<lang>.ts` – use `/neues-spiel`.
- The app is called „Little Steps to Grow“ and lives at www.littlestepstogrow.com, its one and only domain (user decision,
  27 November 2026: no other domain redirects there any more – toddlerfox.com, booksforboth.com and funforboth.com, its
  names and addresses from October to November 2026, were let go, and their redirect zones deleted; never add a second
  domain or redirect back without the user asking; before them it was „The Tiny Taps“, whose `tinytaps.` storage keys
  stay so nothing saved is lost). The address is `siteUrl` in `tools/build.ts`, the DNS
  `tools/littlestepstogrow.com.zone` (README).
  The custom domain in the repo's Pages settings (`gh api repos/raDiesle/thetinytaps/pages -q .cname`) must be the
  host of `siteUrl` (`www.littlestepstogrow.com`, user decision, 8 November 2026: www is the usual form; GitHub sends
  the bare host on to it by itself): in November 2026 Pages served the bare host while `siteUrl` said www, so every
  canonical link, hreflang and sitemap address went through a redirect and Umami, told to count on www only, counted no
  visitor. A 404 „There isn't a GitHub Pages site here“ after a change of domain is GitHub's cache of „/“
  from before the change. Check it with `curl -sI` (`age`, `x-cache: HIT`) and against GitHub directly
  (`--resolve <host>:443:185.199.108.153`) before you suspect the build or the DNS. A new deploy clears that cache only
  for the custom domain's host, not for the other name (November 2026: the bare host came back after a deploy, www stayed 404).
  The name is `SITE_NAME` in `seo.ts` and the same in every language; title, cover, manifest and `index.html` say it
  (`content.test.ts` checks). Its name and addresses never say „toddler“ or „baby“ (user decision, October 2026: offering screen games expressly for small
  children is delicate) – the age may stand in page texts, where parents search for it, never in a name.
  The title shows who grows (user feedback, October 2026, kept with the new name): the o of „Grow“ is a picture of Papa
  Fox sitting on the letter with his child on his lap, reading it a story, and a big and a small paw track run under the
  name up to them (`Logo`). The name stands in one line, the small „to“ in the accent's italics (`LOGO_WORDS`; user request, 29 November 2026: in two and three lines it looked odd and stood too tall – on the shelf it may cover the first books' tops instead, see the shelf above). The sign is snug round the name, its paw tracks touching its frame, and low, so the top books get the room (`SIGN_SIZE`, `SIGN_MAX`; the board's size in `SIGN_EMS` and `SIGN_BOARD` follows what it measures in the page). The o itself is the title's real letter; the picture holds only the foxes (Gemini drew them on
  Georgia's bold o, which was then cut out) and lies over it so that Papa really sits on the letter – never floating above
  it (user feedback, October 2026, twice: look at the seat magnified, his thighs must lie on the letter's top stroke). The foxes are twice the letter's height. The
  sign is big enough for them to be seen (`--sign`; `SIGN_SIZE` in `Bookshelf.tsx` in front of a wide shelf): at the
  sign's earlier size the foxes were a few pixels and nobody saw them (user feedback, October 2026).
- Search engines: every game, category and scene has its address in `SEO_PATHS` (`src/content/seo.ts`) and a title,
  description and text in every language of the app in `seo.<lang>.ts`, German's in `seo.de.ts` like the others'
  (`SEO_LANGUAGES` = `APP_LANGUAGES`: the pages are part
  of being found, A-22 – English since October, the other five since November 2026, user request). A new entry or a
  changed meaning gets its lines in all seven in the same commit, like every text: a page missing a language would
  leave a hole in the hreflang set. The texts themselves never go into the start's code: `seo.<lang>.ts` is loaded as
  the language's part „seo“ after the page (`texts-<lang>-seo.ts`, see Language) and read by the build and tests through `tools/seoPages.ts` – kept in
  `seo.ts`, the German texts of every page were 200 KB of the service worker's start and pushed it over its 1.6 MB
  (December 2026; `texts.test.ts` fails when a `seo.<lang>.ts` is imported elsewhere). **Every new feature updates the search texts in the same commit, unasked** (user
  decision, 22 November 2026): not only the page's text but its `title` and `description` too – they become the
  page's `<title>`, meta description and the Open Graph tags – where the feature is something parents would search
  for or would want to know from a search result (a new mode, story, picture, kind of round, option), in all seven
  languages, and the book's and the home page's entries where they sum up what is there (`content.test.ts` checks every
  language has every page, lengths – Chinese half, Hindi more, since Google cuts by width – and no Latin letters in
  Russian, Chinese, Hindi and Arabic but the site's name). The build writes an own `index.html` per entry and
  language – English at the plain address `/zaehne/` (`ROOT_LANGUAGE` in `seo.ts`; German had it until 4 December
  2026, user decision), the others at `/de/zaehne/`, `/zh/zaehne/` …, joined by hreflang, and every old English
  address under `/en/` sends on to its plain one (`OLD_ENGLISH_PREFIX`; never let those go: search results, bookmarks
  and the published videos' descriptions and codes lead there) (GitHub
  Pages would answer with 404.html and status 404, which Google skips), plus `sitemap.xml`; the app keeps title
  and head in step (`useTitle`, `SeoHead`). Under `/de/`, `/ru/` … the router runs below the prefix (`routerBase()`,
  `src/lib/pageAddress.ts`), so links stay in that language's pages and routes need no change; players still get their
  browser's language. **Every page and every level has its own share picture** (`og:image`, 1200 × 630, what a link
  shared in WhatsApp shows; V-10, December 2026), and each page's words below the first screen show two or three of
  them: a new page, scene, story or level gets a recipe in `tools/shareSources.ts` (a picture the app has, whole; or its
  game pictured at a good moment – never a new Gemini picture), `bun run share <name>` (the tools that picture or measure the built site –
  share, previews, perf, video – build it with `--dry` themselves and serve its MP3s on their own port, `siteUrl` in
  `tools/chrome.ts`: a plain local build holds the MP3s and stops at `MAX_SITE_MB`), a look at it (the whole
  subject, nothing of the game's controls), and what it shows in all seven `src/content/share/<lang>.ts`, told from the
  picture itself, never guessed from its name, and each
  line compared with its picture once more before it is translated (December 2026: about forty of the first 293 told of
  things not in the picture – a lost ball, a stethoscope, a lamp – and six translations had copied them). A story still waiting for its paintings borrows its game's
  (`WAITING_PAGES` in `sharePictures.ts`). They lie in `out/share/`, written after the bundle was walked, so neither the
  worker's start nor an offline copy holds one, and the page loads them only near the screen (`SeoPictures`;
  `sharePictures.test.ts`). After a game's looks change much, make its picture anew.
  A level's address (`/abenteuer/schatzinsel/`) gets the game's built page too, with the game's canonical link and out of the sitemap, and `seoFor` gives it the game's entry – GitHub Pages answered a shared level link with 404 before: a new game with levels, or a new level, is listed in `LEVEL_IDS` (`src/content/levelPages.ts`, ids only, since the build must not load a game; `levelPages.test.ts` checks it against the games). A title leaves „ | Little Steps to Grow“ out where both would be cut off in a search result (`fullTitle`, 60 letters wide; the home page keeps it), and every page but the home pages carries its way from the home page as a BreadcrumbList (`tools/structuredData.ts`). Each page's text tells in sentences of its own what is on that page (a scene: what is in its picture and what happens there), never only a template shared with its siblings – the scene pages had one template's 45 words each and stood among Google's pages „gecrawlt – zurzeit nicht indexiert“ (November 2026; `content.test.ts`). Texts say only what the page really does, and keep saying it: a change that adds, removes or
  renames something a page offers (a picture, a mode, a kind of round, a game moving to another book) updates that page's
  text in every language in the same commit, and its book's and the home page's where they name it, also for something new in every game (the trophies) or a new picture in a game (the Timer's Tennis), which both stayed missing from the texts for days (November 2026) – they had fallen
  behind a month of work (a slider long gone, a game moved elsewhere, the Alltagshelfer missing from the home page; user
  feedback, November 2026; `content.test.ts` checks that a book's text names each of its games). No text names an age the app is for („ab 2“,
  „2- bis 3-Jährige“, „Ages 2+“; „Kleinkinder“, „toddlers“ are fine): each family decides when its child starts with
  screens, which „Ein paar Worte von uns“ on the home page (`ParentsNote`) tells: the real world first, then a screen together,
  later a learning game alone, plain watching least – Little Steps to Grow meant as that first step together (user
  decision, October 2026; `content.test.ts` checks). Google reads the page after the app ran, in an
  English browser: so search engines play in the language of the address (`isCrawler` in `src/lib/locale.ts`) –
  a crawler that runs pages and isn't on its list gets added there. The app replaces the built page's text when
  it starts, so every menu ends its `<main>` with `<SeoText />`, which shows that text below the first screen on a
  panel of its own (the home page behind the wooden „i“ block under the shelf instead); a new menu page does the same. A game that
  plays at once keeps them unseen while playing (`<div hidden><SeoWords /></div>` in `GameShell`), and nothing covers a
  page for a crawler (`ScreenHint` steps aside for `isCrawler`): Google reads every page as an upright phone after the
  app ran, and such pages had left it a picture and „Bitte quer halten“ with no words (Search Console, November 2026:
  34 pages „gecrawlt – zurzeit nicht indexiert“; `GameShell.test.ts`). A page with an entry that moves to another
  address keeps its old one as a line in `MOVED_PATHS` (`seo.ts`) next to its `<Navigate>` in `App.tsx`: the build writes
  a page there in every language that sends on at once with a canonical link, which Google takes as a redirect – without
  it GitHub Pages answers 404 and the page's place in Google is lost (`content.test.ts`). Pages that must stay out of results get a
  `noindex` tag (`NO_INDEX_PATHS`), never a `Disallow` in robots.txt, which hides the tag from Google. No
  `<meta name="keywords">` (ignored by Google, a spam hint for Bing; `metaKeywords.test.ts`): the searched words go into title, description and text, and never another product's name, hidden or as our own (a competitor's name in metatags infringes its sign, BGH „Impuls“; study `tinyfingers-marke`). Heavy downloads (service worker copy,
  songs) start only after the page has loaded (`afterLoad` in `src/lib/pwa.ts`).
- Visits are counted only by Cloudflare Web Analytics (the build adds it with the repository variable
  `CF_BEACON_TOKEN`) and how the app is used by Umami Cloud (`src/lib/analytics.ts`: pages by itself, plus a few events –
  time on each page with the last step of a story or game shown there, a level's end with „Nochmal“ or „Weiter“, play time running out, options for all games, installs;
  its website id in `tools/build.ts`, counting only on the site's own hosts – with and without www, `countedHosts`, since
  Umami drops every visit on a host not listed and counted no one while Pages served the bare host and `siteUrl` said
  www, November 2026), both
  without cookies or a consent banner: never add Google Analytics (not even in its consent mode, which still sends to
  Google and shows almost nothing without consent) or another tracker that sets cookies, needs consent or records
  sessions (user decisions, October and November 2026; `tracking.test.ts` checks). New things to measure go through
  `track()` with a name added to its `EventName`, and send only coarse facts (page, duration, language, which option),
  never what a child typed or chose; never one event per tap or per slider step – keep Umami's free 100 000 events a
  month in mind (every page shown counts too) – and name each new kind in the Datenschutzerklärung.
- Impressum and Datenschutz (`/impressum/`, `/datenschutz/`, `src/pages/LegalPage.tsx`, linked small in the bookshelf room's
  bottom right corner, followed by when the running build was made, `buildDate`, so the user sees whether the newest
  build is deployed – user request, 21 December 2026; who runs the site in `src/content/legal.ts`) stay true: a change that sends,
  stores or reads something new (a service, a tracker, camera, microphone, location) updates the Datenschutzerklärung
  and its `PRIVACY_UPDATED` in the same commit (`tracking.test.ts` checks the main ones). Both stay out of search results.
- A new Lebendige-Bilder picture: `/neue-szene`. A new Kleine-Abenteuer level: `/neues-abenteuer`. A generated picture: `/bild-erzeugen`
  – always as cheap as it can be (user decision, November 2026): every picture asked for goes into the queue
  (`src/content/pictureQueue.ts`, shown on `/management/` under „Offene Bilder“, folded in the Claude Cloud status at the top) and `bun run image queue` makes only
  what is already as cheap as it gets; a picture whose shared sheet isn't full waits for later sessions, unless
  the user, asked in the session with the number of pictures short of their sheet, says to make it now. Never a
  picture generated alone where a sheet can hold it – unless the user says to make it faster (user decision, 12
  November 2026): small ones go four to a 1K sheet, big ones four to a 2K sheet, both of Nano Banana 3 (every picture's
  model since 21 December 2026, user decision: it keeps what must stay the same), which the queue picks itself (idea A-33). Music from Suno: `/musik-erzeugen`; the Zähneputzen-Lied in a new language: `/zahnputzlied`.

## Checking your work

1. `bun run verify`. The tests (`*.test.ts` next to the code) check data that is easy to
   get wrong by hand: scene items (ids, tap sizes, chains, keys, plural grammar), roads,
   the home menu against the routes, ideas, language packs, the movement
   library, the Gefühle pictures, unique `@keyframes` names.
   When you add data with rules like these, add a check.
   The deploy on `main` runs `bun run verify` on GitHub's runner, about twice as slow as this Mac, and `bun test`
   fails a test after 5 s there (November 2026: the deploy stopped on two collision tests that passed here in 3.5 s).
   So a test taking over a second here (one playing a whole story frame by frame) is a `heavyTest`
   (`src/heavyTest.ts`): it runs here before every commit with a timeout of its own and is skipped on CI, where it
   would only check again what was checked before the commit (user decision; `workflow.test.ts` checks the story
   tests). Performance measurements (`bun run perf`) never run on CI either: a shared runner's speed says nothing.
2. Look at it in the browser preview: the change itself, the console, and the rules above.
   Sound is muted there, so "I hear no music" can't be checked by ear: wrap
   `AudioBufferSourceNode.prototype.start` in the console and log `this.buffer.duration` and the offset
   (the length tells which song started, and when). Say that you checked it this way, not by ear.
   While the Browser pane is hidden its pages run as background pages with throttled timers: a built page
   (`preview-pages`) then waited for ever where a game holds a round for its voice, and looked broken (November 2026).
   What a built page really shows, `bun run perf --no-build --shots <scenario>` tells with a screenshot from headless
   Chrome – and not while the Mac is busy (a virus scan had its Chrome time out).
   Look only at the localhost servers of `.claude/launch.json`, never at this Mac's network address or another host to
   see how the real site behaves (the user declines it, November 2026): what depends on the host gets a unit test instead.
   Development helpers: `__machine.seek(s)` (Kettenreaktion), `__adventure.seek(s)`
   (Bewegungsabenteuer), `/kettenreaktion/<id>/` (every level of a game with cards has its own address), `?level=<n>` on `/socken/`.
