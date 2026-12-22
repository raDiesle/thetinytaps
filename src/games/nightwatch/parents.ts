import type { StoryTranslation } from "@/components/ChapterBook";
import type { ParentsSource } from "@/components/ParentsPage";

// The parents' page after „Who Is Awake at Night?“: when to look at a bedtime story on a screen, and what the story
// gives a child who wonders who is out there at night. It never promises that a child falls asleep from it and says
// plainly that the last hour before sleep is better without a screen, as the sources of „The Last Light in the Forest“
// do. What it tells of the night's work rests on the two pages below, read before it was written (December 2026).

/** A translation of the story, with the words for its parents in the same order as `NIGHT_WATCH_PARENTS`. */
export interface NightWatchTranslation extends StoryTranslation {
  parents: string[];
}

/** What its parents read, English first; each point rests on a source below or says what the story itself does. */
export const NIGHT_WATCH_PARENTS = [
  "This is a story for winding down together. Let your child open and shut the flaps as often as they like. Nobody in the town tells Bruno to sleep, and the story doesn't promise that your child will, either.",
  "A good time for it is early in the evening, before you brush teeth – not in bed. Pediatricians advise turning off every screen at least an hour before sleep. After the last page, put the screen away and go on with a song or just your voice.",
  "Many small children wonder what happens while they sleep, and some find the dark big and empty. Knowing that friendly people look after the night – and that a grown-up is close by – can be a comfort. Talk about who your child knows: a baker, a bus driver, a nurse.",
  "“Someone is awake. All is well” comes back again and again. Soon your child may say it with you, even without the book, looking out of the window at the lights of your own street.",
  "The night's work is real: many bakers start in the middle of the night, and some let the dough rest overnight and bake in the morning. Lighthouses still shine all night, though today most of them work by themselves.",
];

/** The pages the advice and the night's work come from, each read before it was written (December 2026). */
export const NIGHT_WATCH_SOURCES: ParentsSource[] = [
  {
    name: "HealthyChildren.org (AAP) – Healthy Sleep Habits",
    url: "https://www.healthychildren.org/English/healthy-living/sleep/Pages/healthy-sleep-habits-how-many-hours-does-your-child-need.aspx",
  },
  { name: "kindergesundheit-info.de – Einschlaftipps", url: "https://www.kindergesundheit-info.de/themen/schlafen/1-6-jahre/einschlaftipps/" },
  { name: "Zero to Three – Sleep Challenges", url: "https://www.zerotothree.org/resource/sleep-challenges-why-it-happens-what-to-do/" },
  {
    name: "Deutsche Handwerks Zeitung – Backstube ohne Nachtarbeit",
    url: "https://www.deutsche-handwerks-zeitung.de/backstube-ohne-nachtarbeit-geht-das-94356/",
  },
  { name: "National Park Service – Lighthouse Keepers", url: "https://www.nps.gov/articles/lighthouse-keepers.htm" },
];
