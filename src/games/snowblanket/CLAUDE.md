# The Snow Tucks Everyone In („Der Schnee deckt alle zu“, idea Q-09)

A good-night flap story (`src/components/FLAP-STORIES.md`, read it first; its pictures made and published on 22 December 2026) in the book „Sleep Tight“, at
`/schnee-deckt-zu/`: on the evening of the first snow, Tapsi and Grandma Fox peek under the snow in Grandma's garden
with a flashlight. Its story sheet stands at the top of `snowBlanket.ts`; the pictures' prompts in
`snowBlanketPictures.ts`, everything the book needs to read it in `story.ts`, its parents' page in `parents.ts`, one
`<language>.ts` per app language.

## Rules of this story

- **Nobody is woken.** Every sleeper's thing goes covered – uncovered – covered (`steps` 3, `again` 1, the cover
  `moved: [1]`), so a second tap always tucks them in again and the flaps moving by themselves stop on the covered step.
  The flashlight points down at the snow, never at a sleeper; we only look and listen (the bees' hive is never opened
  or knocked on). `snowBlanket.test.ts` checks the steps.
- **Every sleeper sleeps as it really does in winter**, and a new one comes only with its source, here and on the
  parents' page: hedgehog in a nest of dry leaves under the hedge · tulip bulb in the cold earth, which it needs to bloom ·
  frog resting on the bottom of the pond under the ice (on the mud, not dug in) · ladybugs huddled together behind bark ·
  hazel dormouse in a round woven nest on the ground, tail round the face · bumblebee queen by herself in a little hole
  in the soil. Honeybees don't hibernate: they hum and keep each other warm, the one family awake (no refrain).
- The refrain „Shh. Sleep tight until spring.“ ends exactly the six sleepers' pages (`SNOW_BLANKET_STATIONS`), the same
  words in every language.
- Grandma is Grandma / Oma / 奶奶 / दादी (respect plural) / la abuela / الجدّة / бабушка. Tapsi is no boy and no girl:
  Arabic turns the sentence where a verb would show it (`يغلب النعاسُ تابسي`), Hindi uses को-constructions.
- English avoids „alone“ (banned by `checkFlapStory`; „all by herself“ for the queen) and „it“ for an animal.
- Pictures: every prompt says the time of day (evening snow, dusk, night); the two flashlight pages paint it switched
  off (its light is CSS); a sleeper's page shows only the empty hollow, the sleeper and its cover are cut-outs.
- The guest room is one room on every page: the bed with its head at the left, the lamp left of it, the small window
  with pink curtains in the middle, the door at the right with the yellow boots, and on the bed one plain blue blanket
  with a light-blue hem – never a patchwork quilt (22 December 2026: the first „warm“ had a quilt, its redraw another
  room). A page drawn again after the room's later pages exist takes the room from one of them as a second reference
  (`ROOM_FROM` in `snowBlanketPictures.ts`).

## Sources (read December 2026)

- Hedgehog: British Hedgehog Preservation Society, „Hedgehog Hibernation“ –
  https://www.britishhedgehogs.org.uk/leaflets/L2-Hedgehog-Hibernation.pdf ; Woodland Trust –
  https://woodlandtrust.org.uk/blog/2020/09/when-hedgehogs-hibernate/
- Tulip bulb and cold: Purdue University – https://www.purdue.edu/hla/sites/yardandgarden/potted-tulips-sprouting-but-no-blooms/ ;
  University of Minnesota Extension – https://extension.umn.edu/planting-and-growing-guides/growing-bulbs-indoors
- Frog: Freshwater Habitats Trust – https://freshwaterhabitats.org.uk/?p=1760 ; Scientific American –
  https://www.scientificamerican.com/article/how-do-frogs-survive-wint/
- Ladybugs: Countryfile – https://www.countryfile.com/news/britains-ladybirds-are-hiding-in-gardens-for-winter-heres-where-to-find-them
- Hazel dormouse: PTES – https://ptes.org/how-and-why-hazel-dormice-hibernate/ ; Woodland Trust –
  https://woodlandtrust.org.uk/trees-woods-and-wildlife/animals/mammals/hazel-dormouse/
- Bumblebee queen: Bumblebee Conservation Trust – https://www.bumblebeeconservation.org/lifecycle/
- Honeybees' winter cluster: University of Georgia – https://fieldreport.caes.uga.edu/where-do-bees-go-in-the-winter/
- Snow as a blanket: National Wildlife Federation – https://nwf.org/Magazines/National-Wildlife/2015/DecJan/Animals/Hidden-World-of-Snow
- Screens before bed: HealthyChildren.org (AAP), kindergesundheit-info.de, Zero to Three (see `parents.ts`).
