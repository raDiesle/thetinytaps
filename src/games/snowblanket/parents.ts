import type { StoryTranslation } from "@/components/ChapterBook";
import type { ParentsSource } from "@/components/ParentsPage";

// The parents' page after „The Snow Tucks Everyone In“ (idea Q-09): when and how to look at a bedtime story on a
// screen, and that the sleepers in it really sleep so. It never promises that a child falls asleep from it, and it says
// plainly that the last hour before sleep is better without a screen – as the sources below say.

/** A translation of the story, with the words for its parents in the same order as `SNOW_BLANKET_PARENTS`. */
export interface SnowBlanketTranslation extends StoryTranslation {
  parents: string[];
}

/** What its parents read, English first; each point rests on a source below or says what the story itself does. */
export const SNOW_BLANKET_PARENTS = [
  "This is a story for winding down together. Let your child slide the snow away and tuck everyone in again as often as they like. Nobody under the snow is woken, and the story doesn't promise that your child will fall asleep, either.",
  "A good time for it is early in the evening, before you brush teeth – not in bed. Pediatricians advise turning off every screen at least an hour before sleep. After the last page, put the screen away and go on with a paper book, a song, or just your voice in the dark.",
  "Read a little more quietly from page to page. “Shh. Sleep tight until spring” comes back again and again: soon your child will whisper it with you. Young children love the same story many evenings in a row, and the same few things in the same order tell them the day is ending.",
  "Everyone in the garden really does spend the winter this way: the hedgehog in a nest of dry leaves under the hedge, the tulip bulb in the cold earth, which it needs to bloom, the frog on the bottom of the pond, ladybugs together under bark, the dormouse in a round nest with its tail round its face, and the bumblebee queen in a little hole in the soil. Honeybees stay awake and keep each other warm. And snow does work like a blanket: under it, the ground stays warmer than the air.",
  "In a real garden, we only look, as Grandma does in the book: leave leaf piles, log piles and the pond alone in winter, and never dig up a sleeper. Being woken in winter costs them strength they need until spring.",
];

/** The pages the advice and the sleepers come from, each read before it was written (December 2026). */
export const SNOW_BLANKET_SOURCES: ParentsSource[] = [
  {
    name: "HealthyChildren.org (AAP) – Healthy Sleep Habits",
    url: "https://www.healthychildren.org/English/healthy-living/sleep/Pages/healthy-sleep-habits-how-many-hours-does-your-child-need.aspx",
  },
  { name: "kindergesundheit-info.de – Einschlaftipps", url: "https://www.kindergesundheit-info.de/themen/schlafen/1-6-jahre/einschlaftipps/" },
  { name: "Zero to Three – Sleep Challenges", url: "https://www.zerotothree.org/resource/sleep-challenges-why-it-happens-what-to-do/" },
  { name: "British Hedgehog Preservation Society – Hedgehog Hibernation", url: "https://www.britishhedgehogs.org.uk/leaflets/L2-Hedgehog-Hibernation.pdf" },
  {
    name: "Purdue University – Potted tulips sprouting but no blooms",
    url: "https://www.purdue.edu/hla/sites/yardandgarden/potted-tulips-sprouting-but-no-blooms/",
  },
  { name: "Freshwater Habitats Trust – Common frog", url: "https://freshwaterhabitats.org.uk/?p=1760" },
  {
    name: "Countryfile – Britain's ladybirds are hiding in gardens for winter",
    url: "https://www.countryfile.com/news/britains-ladybirds-are-hiding-in-gardens-for-winter-heres-where-to-find-them",
  },
  { name: "PTES – How and why hazel dormice hibernate", url: "https://ptes.org/how-and-why-hazel-dormice-hibernate/" },
  { name: "Bumblebee Conservation Trust – Bumblebee lifecycle", url: "https://www.bumblebeeconservation.org/lifecycle/" },
  { name: "University of Georgia – Where do bees go in the winter?", url: "https://fieldreport.caes.uga.edu/where-do-bees-go-in-the-winter/" },
  {
    name: "National Wildlife Federation – The Hidden World of Snow",
    url: "https://nwf.org/Magazines/National-Wildlife/2015/DecJan/Animals/Hidden-World-of-Snow",
  },
];
