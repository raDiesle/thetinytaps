# The House That Couldn't Sleep (flap story)

Route `/das-haus-schlaeft/` (a line of the book „Sleep Tight“, among its good-night stories) · idea Q-04 · written
22 December 2026, its pictures waiting in the queue.

Everyone in the fox family is tired but the house: the stairs creak, the tap drips, the fridge hums, the shutter claps.
Papa goes up to bed first, and Tapsi and Mama put the house to bed, room by room – the shutter shut, the tap turned
tight, the fridge's door clicked shut, the cupboard door shut, a sock laid on the creaking stair like a blanket, the
whistling bathroom window shut, the landing's big light out and last Tapsi's own curtain drawn. Each thing makes its
noise once more, softly, and is still, and „Shh, little house. Good night.“ comes back. In bed they listen: nothing
creaks any more, the whole house breathes out, and only Papa is heard, snoring softly next door.
- `sleepyHouse.ts`: the story sheet, the pages with their parts, light and darkness (`SLEEPY_HOUSE_STORY`, four parts),
  `REFRAIN` and the stations (`SLEEPY_HOUSE_STATIONS`).
- `sleepyHousePictures.ts`: the prompts of the 21 pages and the 7 cut-out parts for the picture queue
  (`SLEEPY_HOUSE_PICTURE_QUEUE`); a made one goes on `MADE`.
- `story.ts`: voice, pictures, translations and the parents' page; `standIns.tsx`: plain drawings on the dev server
  until the pictures are made – both go once the queue is empty.
- `parents.ts`, `names.ts`, `<lang>.ts`: the parents' words and sources, the title and line, the translations.

The rules of every flap story stand in `src/games/lastlight/CLAUDE.md` and `src/components/FLAP-STORIES.md`.

## Rules of this story

- **The house's noises are friendly.** No ghost, no face on a thing, no eyes in the dark, nothing that bangs suddenly;
  each noise goes softer, then still. The one fact behind the fantasy – a house creaks as it cools in the evening – is
  told only to the parents, from a page that was read (`SLEEPY_HOUSE_SOURCES`).
- A grown-up is in every picture with Tapsi; Mama stays close at the end. „Good night“, never „go to sleep“, and no
  promise that the child falls asleep (`sleepyHouse.test.ts`, `checkFlapStory`).
- Tapsi has no gender in any language: Hindi lets the thing be the subject („टैप्सी के हाथ से वह बंद हो जाता है“),
  Russian keeps the present and never «он», Spanish has no adjective about Tapsi.
- Pictures: the family's rooms come from the other books (living room from Abstillen, kitchen from Abstillen, bathroom
  from „Hair Washing“, Tapsi's room from „Tapsi's Big Bed“), each told it is evening or night now, with its lamps on and
  its other people and things left out. Every page is painted without its part and with the hole it covers plainly
  empty (half a window, a fridge without its upper door, a cupboard without its door, a bare stair, a window frame
  without its pane, a window without its curtain); the landing's lamp is painted unlit, since the app lights it. Once
  made, look at each page at 844×390 with its part in both places and move the boxes in `sleepyHouse.ts` to fit.
