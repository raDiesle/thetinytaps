import type { EverydayStory } from "./stories";

// „Papa Goes Away“ (idea U-18, 8 December 2026): Papa Bear has to go away for work. Bruno puts a little pebble into
// his suitcase, so Papa thinks of him; Papa counts the time in sleeps, three moons drawn on a sheet on the wall, and
// says goodbye at the door – never leaving in secret. Bruno is sad, and Mama Bear says so („You miss Papa. Me too.“).
// Every morning Bruno crosses out a moon, in the evening Papa calls and holds up the pebble, and after the last moon
// Papa is back and gives the pebble back. Count time in sleeps, keep the rituals, never sneak away. Written English
// first (root CLAUDE.md), translated into every app language (`<language>.ts`). Every page is in the bear family's
// living room (`pictures.ts`).

/** „Papa Goes Away“: from the pebble in the suitcase, past three moons to cross out, to Papa back at the door. */
export const PAPA_AWAY: EverydayStory = {
  id: "verreisen",
  emoji: "🧳",
  sort: "abschied",
  cover: "traurig",
  chapters: [
    {
      id: "packen",
      title: "Papa packs his suitcase",
      pages: [
        {
          id: "packen",
          text: "Papa packs his suitcase. He has to go away for work.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear kneels on the rug beside an open suitcase and folds a shirt into it; Bruno stands beside the suitcase and looks into it, curious and a little worried.",
        },
        {
          id: "kiesel",
          text: "Bruno puts his little pebble in the suitcase. “So you think of me.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno carefully lays his small pebble on top of the folded shirts in the open suitcase; Papa Bear kneels beside him and watches, touched and smiling warmly.",
        },
        {
          id: "monde",
          text: "“I'll be back after three sleeps,” says Papa. They draw three moons on a sheet.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear and Bruno stand at the wall beside the window and tape up the moon sheet with three yellow moons; Bruno points at the moons, Papa Bear holds the sheet's corner.",
        },
      ],
    },
    {
      id: "tschuess",
      title: "Saying goodbye",
      pages: [
        {
          id: "tschuess",
          text: "At the door Papa hugs Bruno tight. “Bye, Bruno. Three sleeps, then I'm back.”",
          place: "zuhause",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "At the living room's open door Papa Bear, his suitcase beside him, kneels and hugs Bruno tight; Mama Bear stands close behind Bruno with a paw on his shoulder.",
        },
        {
          id: "traurig",
          text: "Bruno is sad. Mama holds him close: “You miss Papa. I miss him too.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on Mama Bear's lap on the sofa, his face sad, a tear on his cheek, his teddy pressed against him; Mama Bear holds him close and looks at him with warm understanding.",
        },
      ],
    },
    {
      id: "schlafen",
      title: "Counting sleeps",
      pages: [
        {
          id: "streichen",
          text: "In the morning Bruno crosses out the first moon. One sleep done!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning light; Bruno stands on a little stool at the wall and crosses out the first of the three moons on the moon sheet with a thick red crayon, proud; Mama Bear stands beside him in the living room and smiles.",
        },
        {
          id: "anruf",
          text: "In the evening Papa calls. On the screen he holds up the little pebble!",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Evening lamp light; Bruno and Mama Bear sit on the sofa and look at a tablet Mama Bear holds; on its screen Papa Bear is seen small, smiling and holding up the pebble; Bruno laughs and waves at the screen.",
        },
        {
          id: "letzter",
          text: "Two moons are crossed out. Today Bruno crosses out the last one!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning light; Bruno on the little stool crosses out the third moon on the moon sheet with the red crayon, the other two already crossed out; he looks over his shoulder at Mama Bear, beaming with excitement.",
        },
      ],
    },
    {
      id: "zurueck",
      title: "Papa is back",
      pages: [
        {
          id: "zurueck",
          text: "The door opens – Papa is back! Bruno runs and jumps into his arms.",
          place: "zuhause",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "At the living room's open door Papa Bear, his suitcase beside him, catches Bruno, who jumps into his arms with pure joy; Mama Bear stands behind them, laughing happily.",
        },
        {
          id: "kiesel_zurueck",
          text: "Papa gives back the pebble. “I thought of you every day.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear sits on the sofa with Bruno on his lap and puts the pebble into Bruno's open paw; Bruno looks at the pebble and then up at Papa Bear, happy and snuggled up.",
        },
      ],
    },
  ],
};
