import type { EverydayStory } from "./stories";

// „One More Slide“ (idea U-30, 8 December 2026): leaving the playground is hard for a toddler who lives in the now.
// Papa Bear says ahead what comes („two more slides“), names the feeling when Bruno stamps his foot, and lets Bruno count
// the last slides himself and say goodbye to the slide – a small ritual for the end. On the way home Bruno carries the
// bucket and chooses how to walk (hop or creep like a fox), and at home the book Papa named is waiting. Unlike „When
// Anger Comes“ (U-07) it shows how to get ahead of the anger. Written English first (root CLAUDE.md), translated into
// every app language (`<language>.ts`). The playground of U-11 and U-12, the way home, the bear family's living room.

/** „One More Slide“: from „soon we go home“ over counting the last two slides to the book at home. */
export const HOME_TIME: EverydayStory = {
  id: "nachhause",
  emoji: "🛝",
  sort: "alltag",
  cover: "tschuess",
  chapters: [
    {
      id: "spielen",
      title: "At the playground",
      pages: [
        {
          id: "rutschen",
          text: "Bruno slides down the red slide again and again. Whee!",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "Bruno whizzes down the small red slide with his arms up, laughing happily; Papa stands near the foot of the slide and smiles; Bruno's sand bucket stands in the grass beside the slide.",
        },
        {
          id: "bald",
          text: "Papa says: “Soon we go home. Two more slides, then it's time.”",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "Papa crouches at the foot of the red slide at Bruno's height and holds up two fingers, speaking calmly and kindly; Bruno, standing at the slide's ladder, looks at the two fingers.",
        },
      ],
    },
    {
      id: "nein",
      title: "I don't want to go!",
      pages: [
        {
          id: "nein",
          text: "Bruno stamps his foot. “No! I want to stay!”",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stands by the red slide with his fists down, stamping one foot, his face cross and a little teary; Papa crouches in front of him, calm and patient.",
        },
        {
          id: "benennen",
          text: "Papa kneels down: “You love the slide. It's hard to stop.”",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "Papa kneels in the grass by the red slide and puts a gentle paw on Bruno's shoulder, looking at him warmly; Bruno's face softens, he sniffs and looks back at the slide.",
        },
      ],
    },
    {
      id: "zaehlen",
      title: "Counting the last slides",
      pages: [
        {
          id: "eins",
          text: "Bruno climbs up and slides down. “One!” he counts himself.",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "Bruno slides down the red slide holding up one finger and calling out, grinning; Papa stands beside the slide and counts along with one finger up.",
        },
        {
          id: "zwei",
          text: "And once more. “Two! That was the last one.”",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture: "Bruno lands at the foot of the red slide holding up two fingers, a little proud and a little wistful; Papa nods to him with a smile.",
        },
        {
          id: "tschuess",
          text: "Bruno waves to the slide: “Bye-bye, slide! See you soon!”",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stands in front of the red slide and waves goodbye to it with his whole arm, smiling; Papa holds out his paw for Bruno and waves to the slide too.",
        },
      ],
    },
    {
      id: "heimweg",
      title: "On the way home",
      pages: [
        {
          id: "eimer",
          text: "Bruno gets to carry the bucket. Hop like a bunny or creep like a fox?",
          place: "heimweg",
          cast: ["bruno", "papa"],
          picture:
            "Bruno walks along the path carrying his sand bucket proudly in one paw, looking up at Papa and thinking; Papa walks beside him and shows a little bunny hop with his paws at his head like ears.",
        },
        {
          id: "schleichen",
          text: "Bruno creeps home like a fox, very quietly. Papa creeps too!",
          place: "heimweg",
          cast: ["bruno", "papa"],
          picture:
            "Bruno creeps along the path on tiptoe like a sneaking fox, the sand bucket in one paw and a finger at his mouth, giggling; big Papa creeps behind him on tiptoe too, with a funny face.",
        },
        {
          id: "buch",
          text: "At home the picture book is waiting. Papa reads, and Bruno snuggles in.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa sits on the light-brown sofa reading the green picture book aloud; Bruno snuggles up close to him, looking at the pages and smiling contentedly; the sand bucket stands on the rug.",
        },
      ],
    },
  ],
};
