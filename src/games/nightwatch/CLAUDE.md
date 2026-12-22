# Who Is Awake at Night? (flap story)

Route `/wer-ist-wach/` (level `wer-ist-wach` of the book „Sleep Tight“) · idea Q-05 · written 22 December 2026, its
pictures still in the queue (`NIGHT_WATCH_PICTURE_QUEUE`).

The app's second good-night flap story, built as `src/components/FLAP-STORIES.md` says; every rule of
`src/games/lastlight/CLAUDE.md` („Rules of every flap story“) holds here too. Bruno (Tapsi's bear friend from
„Kita-Start“, a boy) asks at his window in a little harbor town: „Is everyone asleep now?“ Mama Bear points at the bright
windows. Behind each flap someone is awake and looks after the night – the baker (her dough rests overnight), the night
bus's driver, the nurse tucking a little one in at the children's hospital, the lighthouse bringing a captain home – and
the garbage truck resting behind its gate till morning. The refrain „Someone is awake. All is well.“ ends each station.
Then Mama Bear puts out the lamp (the paper jumps dark), and the last flap is Bruno's own door: Papa Bear sits outside in
the hall and reads. The last three pages have nothing to tap.

- `nightWatch.ts`: the pages (`NIGHT_WATCH_STORY`, three parts shown as one story) with their flaps, lights and darkness.
- `nightWatchPictures.ts`: the prompts of the 19 pages and the 6 cut-out parts; a made one goes on `MADE`, and `AFTER`
  says what to do once they come (crop the two door parts, move the boxes onto the painting, publish).
- `story.ts`: voice, pictures, translations, parents' page and dev stand-ins (`standIns.tsx`, deleted once the pictures
  are made). `parents.ts`, `names.ts`, `<lang>.ts` as in „The Last Light in the Forest“.

## Rules of this story

- **It comforts, it never sends to bed**: nobody tells Bruno to sleep, no „must“, no clock. Everyone awake looks after
  others and is friendly; nothing is an emergency – no siren, fire, police, illness or pain (the nurse only tucks a
  child in, checked in `nightWatch.test.ts`). A grown-up is close on every page of Bruno's own night.
- Workers are foxes and bears in their roles, each clothed and named once per picture (`WHO`); bears keep a tiny round tail.
- The refrain is the same on each station in every language (checked); a page that only breathes never ends with it.
- What it tells of the night's work is true and looked up: bakers start in the night or let dough rest overnight
  (deutsche-handwerks-zeitung.de/backstube-ohne-nachtarbeit-geht-das-94356), and lighthouses still shine all night,
  most of them automated today, so the story shows no keeper (nps.gov/articles/lighthouse-keepers.htm).
