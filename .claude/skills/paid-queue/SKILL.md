---
name: paid-queue
description: Run the open paid queue of Little Steps to Grow in a Claude cloud session – the approved ElevenLabs recordings (src/content/voiceQueue.ts) and sound effects to find in ElevenLabs' sound library (src/content/soundQueue.ts) and the Gemini pictures cheap now (src/content/pictureQueue.ts) – make them, check and cut them, finish each entry's `after`, take them out of the queues, verify, merge into main and push. Use in a Claude cloud session when the user says "/paid-queue", "run the queue", "Paid-Queue ausführen", "mach die offenen Aufnahmen und Bilder", or /management/ shows „Offen für Claude Cloud“. Never on the user's Mac (Zscaler blocks both services).
---

# Run the paid queue in Claude Cloud

The user's Mac sits behind Zscaler, which blocks ElevenLabs and Gemini, so sessions there only write approved work into
the queues, with the game's code already wired up and what is left to do in each entry's `after`; a Claude cloud session
(outside the filter, the keys `ELEVENLABS_API_KEY`, `ELEVENLABS_API_KEY_2` and `GEMINI_API_KEY` and the four R2 settings
`R2_ACCOUNT_ID`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` in its environment)
makes it and finishes the task – the only way (root `CLAUDE.md`, „Working here“): `bun run paid` as a bare script on
another computer is deprecated (user decision, 21 November 2026), since nobody there looks at what came. The first box
on `/management/` (`CloudQueueStatus`) says whether anything is open. It was meant to run every evening by itself as a
scheduled task, but scheduled tasks are off for the organization (21 November 2026): until an admin turns them on
(Organization settings → Capabilities), the user starts it by saying `/paid-queue` in a cloud session. Once they are
on, a scheduled task that starts a fresh cloud session each evening with „Run /paid-queue“ makes it automatic.

Being asked to run the queue is the user's approval to spend what the queues list – nothing beyond it, apart from
retries of a picture or sound that came out wrong (step 4).

1. Latest main: `git fetch origin main && git merge --no-edit origin/main` on the session's branch (or start the branch
   from `origin/main`), then `bun install`. Read the `CLAUDE.md` of every game a queued thing belongs to.
2. `bun run paid --dry`. „nothing to make“ → stop and say nothing is open: no commit, no push. Pictures that only wait
   for partners on their sheet are not open; never make them early unless the user says so. When some wait whose
   feature can only be finished with them (an `after` that needs every part), ask before step 3 (AskUserQuestion, with
   what forcing costs). Made now, they go in the same run: `bun run image queue --make --force <id,…>` sends the cheap
   sheets too, so it replaces `bun run paid`'s picture part – never run it beside or after a `bun run paid` that already
   sent them (30 November 2026: both sent the six cheap sheets, paid twice, the second overwriting the first).
3. Check the three keys and the four R2 settings are set (only that they are set – never print them; `bun run paid`
   refuses recordings and sounds without R2, since they never go into git: then tell the user which are missing), then `bun run paid` (in the background;
   it records, then makes the pictures). Before the first credit it writes a test file to R2 and stops when R2 refuses,
   and after each job it runs `bun run media push` itself, so every take paid for is on R2 within the run (user request,
   21 December 2026: a session that ended with its MP3s only in the container lost them, and the next session would pay
   for them again). **As soon as the pictures are saved, commit them with their queue changes and push the branch**
   (`git push -u origin <branch>`), before looking at them – redo and fix in later commits. A redone picture (`redo`) is
   noted in `src/content/picturesRedrawn.json` as it is saved (`tools/pictureMade.ts`), so no later run draws it again;
   take it off `redo` (or onto the story's `MADE`) and its line out of that file in the same commit
   (`pictureQueue.test.ts` fails otherwise). The voice script refuses unlicensed models and free accounts
   (`requireLicense`): never work round that. Sound effects (`soundQueue.ts`, listed by the run) are
   never generated with ElevenLabs (user decision, 21 December 2026): find each in ElevenLabs' free sound library
   (elevenlabs.io/sound-effects) by its `search`, download it signed in to a paid account, and cut and save it as
   `src/lib/sounds/README.md` („From ElevenLabs' sound library“) says, with its row and library page in the README's
   table. Where no sound there fits, leave it queued and say so – never generate it instead.
4. Look at everything made as `/bild-erzeugen` says (steps 3–5 there: what was asked, clean cut-outs, no text, judge as
   the user does, not stricter – and a story's picture beside its sentence, the entry's `use`, and the picture before it:
   does it show what the sentence says, in the same place?): every sheet in `.image-raw/` and every saved file; a recording or sound by its length
   and loudness (and `whisper-cli` for a line's words where it is at hand). For recordings without Whisper, compare each
   take's seconds per character with its language's median (lines from `RECORDED_GAMES`, `recordingName` for the file):
   a take far longer than its text has extra speech after it (`silencedetect` shows the pause before it). Never record
   such a take again: the voice script sends a fixed seed, so the same take comes back (November 2026, a Chinese line
   with a second of echo, twice alike) – cut it after its line as `src/games/adventure/CLAUDE.md` says for shortened
   lines (22,050 Hz mono, 32 kbit/s). A plainly broken picture or sound is made again with a
   better prompt, at most about three tries; what is still wrong keeps its queue entry, its file left out – say so.
   **The first batch of Nano Banana 3** (every picture's model since 21 December 2026, user decision; until
   `ENGINES` in `src/content/pictureQueuePlan.ts` says „measured“): if Gemini refuses `thinkingLevel: "minimal"` for
   it, take the lowest level it accepts, in `ENGINES` and `DEFAULT_THINKING` in `scripts/gemini-image.mjs`; check a 2K
   sheet's pixels against `PICTURE_2K` and fix them where they differ; and set each size's `price` in `ENGINES` to
   what the run printed, with the study `gemini-bildpreise` noting it.
5. Do each entry's `after` (the run prints them at its end): a crop, a line of code, `bun run previews <folder>`, a
   placeholder taken out, a `languageStatus.ts` row. Where the game shows the new thing, look at it as the root
   `CLAUDE.md` says (`bun run perf --no-build --shots <scenario>` for a built page when no browser is at hand).
6. `bun run media push` again for whatever was cut or redone after the run (a cut take fetched with `localMp3` is pushed
   under its new content's name): it takes the MP3s to R2 and leaves their lines in `media.txt` (root `CLAUDE.md`, Architecture). If the network refuses it, the environment's
   network access must allow `*.r2.cloudflarestorage.com` and `media.littlestepstogrow.com`: tell the user, and leave
   the jobs in their queues – never commit the MP3s instead.
   Then take every made job out of `VOICE_QUEUE`, every made sound out of `SOUND_QUEUE` and every made picture out of its
   queue (the script prints which), in the same commit as what is new (the `media.txt` lists, `bilder/`);
   keep the queue files' types and exported helpers.
7. `bun run format`, then `bun run verify` – it must end with `verify: OK`, never piped before the commit.
8. Commit (`Paid runs: <what was made, in plain words>`), then `bun run ship`: it merges into main, pushes it and
   deletes the session's branch (where pushing main is refused it says so: push the branch and tell the user to merge it).
9. Report: what was recorded, generated and built in, the cost, what was left out and why, and what was pushed.
   `bun run guard` must say everything is safe; where it shows its red box (a picture not pushed, a recording not on
   R2 – the Stop hook shows it at the end of every turn too), the report opens with that warning, big and plain,
   saying what would be lost and what the user must do – never a quiet line at the end.
