import type { ParentsSource } from "@/components/ParentsPage";
import type { StoryTranslation } from "@/components/ChapterBook";

// The parents' page after „The Last Light in the Forest“ (idea Q-18): when and how to look at a bedtime story on a
// screen. It never promises that a child falls asleep from it, and it says plainly that the last hour before sleep is
// better without a screen – that is what the sources say (study „klappbuch-schlafgeschichten“).

/** A translation of the story, with the words for its parents in the same order as `LAST_LIGHT_PARENTS`. */
export interface LastLightTranslation extends StoryTranslation {
  parents: string[];
}

/** What its parents read, English first; each point rests on a source below or says what the story itself does. */
export const LAST_LIGHT_PARENTS = [
  "This is a story for winding down together. Let your child open and shut the flaps as often as they like, and put out the lights at their own pace. Nobody in the forest has to sleep right away, and the story doesn't promise that your child will, either.",
  "A good time for it is early in the evening, before you brush teeth – not in bed. Pediatricians advise turning off every screen at least an hour before sleep. After the last page, put the screen away and go on with a paper book, a song, or just your voice in the dark.",
  "Read a little more quietly from page to page, and yawn along with the animals. “Good night. See you tomorrow” comes back again and again: soon your child will say it with you, even without the book, to the teddy bear, the lamp and the moon.",
  "Young children love the same story many evenings in a row. The same few things in the same order every evening tell them without words that the day is ending.",
  "The animals really do sleep this way: a squirrel covers up with its tail, the outermost duck keeps one eye open, and long-tailed tits huddle in a row. Hedgehogs sleep during the day and get up in the evening – so somebody friendly is always awake at night.",
];

/** The pages the advice and the animals come from, each read before it was written (December 2026). */
export const LAST_LIGHT_SOURCES: ParentsSource[] = [
  {
    name: "HealthyChildren.org (AAP) – Healthy Sleep Habits",
    url: "https://www.healthychildren.org/English/healthy-living/sleep/Pages/healthy-sleep-habits-how-many-hours-does-your-child-need.aspx",
  },
  { name: "kindergesundheit-info.de – Einschlaftipps", url: "https://www.kindergesundheit-info.de/themen/schlafen/1-6-jahre/einschlaftipps/" },
  { name: "Zero to Three – Sleep Challenges", url: "https://www.zerotothree.org/resource/sleep-challenges-why-it-happens-what-to-do/" },
  {
    name: "NABU – Das Eichhörnchen im Porträt",
    url: "https://www.nabu.de/natur-und-artenwissen/saeugetiere/portraets-saeugetiere/das-eichhoernchen-im-portraet",
  },
  {
    name: "Alaska Science Forum – Bird brains stay alert while ducks sleep",
    url: "https://www.gi.alaska.edu/alaska-science-forum/bird-brains-stay-alert-while-ducks-sleep",
  },
  { name: "Hatchwell et al. 2009 – Communal roosts of long-tailed tits", url: "https://eprints.lancs.ac.uk/id/eprint/63241/" },
  { name: "ANL Bayern – Igel", url: "https://www.anl.bayern.de/projekte/tierelive/doc/003_igel_ges_ba.pdf" },
];
