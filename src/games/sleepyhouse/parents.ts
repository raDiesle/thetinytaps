import type { StoryTranslation } from "@/components/ChapterBook";
import type { ParentsSource } from "@/components/ParentsPage";

// The parents' page after „The House That Couldn't Sleep“: when and how to look at a bedtime story on a screen, as
// after „The Last Light in the Forest“. It never promises that a child falls asleep from it, says plainly that the last
// hour before sleep is better without a screen, and tells the one fact the story rests on – a house really creaks as it
// cools down in the evening – from a page that was read.

/** A translation of the story, with the words for its parents in the same order as `SLEEPY_HOUSE_PARENTS`. */
export interface SleepyHouseTranslation extends StoryTranslation {
  parents: string[];
}

/** What its parents read, English first; each point rests on a source below or says what the story itself does. */
export const SLEEPY_HOUSE_PARENTS = [
  "This is a story for winding down together. Let your child shut each shutter, door and window as often as they like. Nobody in the house has to sleep right away, and the story doesn't promise that your child will, either.",
  "A good time for it is early in the evening, before you brush teeth – not in bed. Pediatricians advise turning off every screen at least an hour before sleep. After the last page, put the screen away and go round your own home together, saying good night to the tap, the fridge and the stairs.",
  "Read a little more quietly from page to page, and make each noise softer than the last. “Shh, little house. Good night.” comes back again and again: soon your child will say it with you, even without the book.",
  "Young children love the same story many evenings in a row. The same few things in the same order every evening tell them without words that the day is ending.",
  "A house really does make noises at night: as it cools down in the evening, its wood and other materials shrink a little and creak or pop, and the tap, the fridge and the wind add their own. Hearing them as friendly sounds of a home getting ready for the night can make the dark feel a little cosier.",
];

/** The pages the advice and the fact come from, each read before it was written (December 2026). */
export const SLEEPY_HOUSE_SOURCES: ParentsSource[] = [
  {
    name: "HealthyChildren.org (AAP) – Healthy Sleep Habits",
    url: "https://www.healthychildren.org/English/healthy-living/sleep/Pages/healthy-sleep-habits-how-many-hours-does-your-child-need.aspx",
  },
  { name: "kindergesundheit-info.de – Einschlaftipps", url: "https://www.kindergesundheit-info.de/themen/schlafen/1-6-jahre/einschlaftipps/" },
  { name: "Zero to Three – Sleep Challenges", url: "https://www.zerotothree.org/resource/sleep-challenges-why-it-happens-what-to-do/" },
  { name: "Sciencing – Why does a house creak at night?", url: "https://www.sciencing.com/1900247/why-does-house-creak-night" },
];
