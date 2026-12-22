# The Last Light in the Forest (flap story)

Route `/letztes-licht/` (level `letztes-licht` of the book „Sleep Tight“) · ideas Q-01 (the flap book) and Q-03 · research
„klappbuch-schlafgeschichten“ · built 16 December 2026, its pictures made and published 17 December 2026.

The app's first flap story and its first one for falling asleep. Tapsi and Papa walk home through the evening forest with
a lantern. Behind every door, leaf and petal somebody yawns (flap open) and their light goes out (flap shut), and the same
words return: „Good night. See you tomorrow.“ The forest, the sentences and the paper round the picture get quieter and
darker, until only Tapsi's own window is lit, and the child puts that out too. The last three pages have nothing to tap.

It stands in „Sleep Tight“ as a third line (`BedStoryGame.tsx`, `LAST_LIGHT`, dev tags `L<part>-<page>`). Its address is
its own and not below `/grosses-bett/` („big bed“): it has nothing to do with a bed being changed, and it may later also
stand in a flap stories' book of its own (Q-02, once there are three) without moving. `Game.also` in `games.ts` names it,
so trophies, play time and the way back find the book (`gameOfPath`).
- `lastLight.ts`: the pages (`LAST_LIGHT_STORY`, three parts shown as one story, `sections`) with their flaps, lights and
  darkness (`dusk`); `bedtime()` is the shape of most pages: shut, open and yawning, shut with the light out, asleep.
- `lastLightPictures.ts`: the prompts of the 25 pages and the 28 cut-out parts for the picture queue; a made one goes on `MADE`.
- `story.ts`: voice, pictures, translations and the parents' page for `BedStoryGame.tsx`. The stand-ins the dev server
  showed before the pictures were made went with them; a new flap story's go the same way (`FlapBook.standIn`).
- `parents.ts`: the words for parents after the last page and their sources. `names.ts`: title and line in the choice.
- `<lang>.ts`: the translations, parents' words included; loaded only with their language's texts (`texts-<lang>-chapters.ts`, the part „chapters“ loaded with the stories' pages).

## Rules of every flap story

How a new one is built, from its first idea to its registration: `src/components/FLAP-STORIES.md`.

- **The sentence comes first, the flap shows it.** What is under a flap is never more or other than the page's sentence
  says, so the story is understood without a tap. No words, hearts or sparkles come out of a flap.
- A tap moves a part, the next moves it back, as often as the child likes; a light once put out stays out. Only ▶ (and →)
  turns the page. A quick second tap while it still moves changes nothing (`useFlaps`).
- One or two things a page, each wholly inside the picture and away from its left and right bottom corners; pages without
  any in between, and none on the last pages (`lastLight.test.ts`).
- Every part is a small layer moved by `transform` and `opacity` alone; its paper edge and shadow are painted once. What
  changes behind a flap changes while the flap covers it (`covered`), never in front of the child.
- The paper's darkness (`dusk`) grows page by page and jumps over the middle, where neither dark nor light ink reads
  well (`DARKEST_BY_DAY`, `LIGHT_INK_FROM`, checked).
- What opens over the dark last page (the parents' page) is dark too, with light ink: a cream sheet would light up the
  bedtime room (`[data-night]` in `flapPicture.css`).
- A part's picture has its own name, never a page's id: both are looked up by the same stand-ins, and the page „decke“
  once showed the blanket part as its ground.
- New movements come only with a story that needs them (Q-32).

## Rules of this story

- **Every animal sleeps as it really does**, looked up before it was written. It is an evening early in June, when all
  of it fits. Only animals that sleep at night fall asleep. Left out because it would be wrong: a hedgehog, bat or fox
  going to sleep in the evening (they get up then – so the hedgehog wakes), and otters holding paws, which only sea
  otters do, not river otters in a forest. Not found confirmed and so not told: that a woodpecker sleeps clinging upright.
  - Squirrel under its tail: NABU, nabu.de/natur-und-artenwissen/saeugetiere/portraets-saeugetiere/das-eichhoernchen-im-portraet
  - Brimstone butterfly under a leaf, wings shut: floridamuseum.ufl.edu/discover-butterflies/faq, kentwildlifetrust.org.uk/node/3293
  - Bumblebee in a flower that closes: ucanr.edu/blog/bug-squad/article/nighty-night-mr-bumble-bee, discoverwildlife.com/flowers/do-plants-sleep
  - Fawn in the grass, its mother comes at dusk: pmc.ncbi.nlm.nih.gov/articles/PMC11590307
  - Snail shutting its shell in dry weather: anl.bayern.de/projekte/tierelive/doc/012_schnecken_ges_ba.pdf
  - Ducks, the outer one with an eye open: centerofthewest.org/2016/04/25/how-do-birds-sleep, gi.alaska.edu/alaska-science-forum/bird-brains-stay-alert-while-ducks-sleep
  - Hedgehog up in the evening: anl.bayern.de/projekte/tierelive/doc/003_igel_ges_ba.pdf
  - Long-tailed tits in a row, warm in the middle: eprints.lancs.ac.uk/id/eprint/63241
  - Woodpecker alone in its hole: waldwissen.net/de/lebensraum-wald/tiere-im-wald/voegel/schwarzspecht
- **No promise that a child falls asleep from it, and never a screen in bed**: the parents' words say to read it before
  brushing teeth and to put the screen away after it. „Good night“, never „go to sleep“.
- The refrain is the same on each animal's page in every language (checked). Tapsi has no gender (TRANSLATION-RULES.md).
- It ends quietly: the dark last page, the trophy as everywhere, nothing that rises or flashes.
- Pictures: the pages are painted without the parts and with the little lanterns unlit, since the app lays light, flap
  and animal on them. An animal's two pictures and everything of one page lie on the boxes in `lastLight.ts`: once they
  are made, look at each page at 844×390 with its flap shut, open and dark, and move the boxes to fit the painting.
  What making them taught (17 December 2026), for the next flap story:
  - Put a made id on `MADE` before the next run: the queue goes by `MADE`, not by the files, and a run before it paints
    the pictures already there again.
  - A page drawn from a reference keeps the reference's light: a room painted from a daytime room stayed daylight until
    its prompt said night, a lamp's glow and dark windows. Say the time of day in every page's prompt.
  - A part is painted in the shape of the hole it covers (a round knothole wants a round or tall oval bark lid, never
    a square), and the page shows that hole plainly where the part's box lies. A hole that is not square gets its part
    painted in a frame of its shape (`SHAPE` in the story's pictures file: 9:16 for a tall door or shutter, 4:3 or 3:2
    for a wide one), trimmed to its outline after: on 22 December 2026 four square parts (two shutters, a wardrobe
    door, a piece of bark) left half their tall or wide holes open and were drawn again. Its page never paints the part
    itself too (an open door leaf beside the doorway, a window wing swung out) nor a figure reaching into the hole,
    which the shut part would cover – two pages were drawn again for that.
  - Gemini's 2K sheets come back with a thin white frame round some panels despite „full bleed“: look at each edge and
    cut the frame off before the picture is kept. Nano Banana 3 also paints a wide scene alone (a house, a snowy garden)
    as a watercolour vignette on white, and every page drawn from it keeps the frame (22 December 2026: six pictures of
    „The House That Couldn't Sleep“ and „Snow Tucks Everyone In“): `bun run image` warns of a frame as it saves; cut it
    off keeping 4:3 before a page is drawn from it, and fit the flaps' boxes only after.
  - The dev server keeps the file list of its `?glob` from its start: restart it before looking at new pictures, or a
    page shows its stand-in as if its picture were missing.
