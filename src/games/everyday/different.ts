import type { EverydayStory } from "./stories";

// „Everyone Is Different“ (idea U-24, 8 December 2026): in Tapsi's Kita group – the Kita of „Kita-Start“, with Mia and
// Bruno – everyone is different: Ben is very tall and Bruno very small, Mo wears glasses, Ella rides in a wheelchair,
// Ben speaks two languages, and Tapsi is the only fox, with a bushy tail. The children may ask each other about it, both
// ways round, so nobody is shown off as „the other one“. In the garden every one of them is needed: Mo spots the ball in
// the tree, Ben reaches it, Bruno crawls into the tunnel for it, and Ella is the train's engine. No lesson, no „don't
// laugh“ – the story only shows how good it is together. Written English first (root CLAUDE.md), translated into every
// app language. The Kita's play room and its garden, drawn from „Kita-Start“'s pictures.

/** „Everyone Is Different“: the group's differences, two questions, a game that needs everyone, a circle. */
export const DIFFERENT: EverydayStory = {
  id: "verschieden",
  emoji: "🌈",
  sort: "alltag",
  cover: "zug",
  chapters: [
    {
      id: "gruppe",
      title: "Everyone is different",
      pages: [
        {
          id: "gruppe",
          text: "In Tapsi's Kita group, everyone is different.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Morning circle on the round play rug: Tapsi, Bruno, Ben, Mo and Ella in her wheelchair at the rug's edge sit in a circle with Mia, everyone smiling and looking at each other.",
        },
        {
          id: "gross",
          text: "Ben is very tall, and Bruno is very small.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Ben and Bruno stand side by side by the toy shelf and laugh: Ben's head is far above Bruno's, Bruno stretches up on tiptoe; Tapsi, Mo and Ella watch and laugh too, Mia sits at the table.",
        },
        {
          id: "brille",
          text: "Mo wears glasses. Ella rides in a wheelchair – really fast!",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Ella rolls quickly across the room in her wheelchair, laughing, and Mo runs beside her pushing his round glasses up his nose; Tapsi, Bruno and Ben build with blocks on the rug, Mia watches.",
        },
        {
          id: "sprachen",
          text: "Ben speaks two languages: one at home and one here at the Kita.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "At the low round table Ben shows the others a picture book and talks with his paws, proud; Tapsi, Bruno, Mo and Ella in her wheelchair listen with interest; Mia sits beside them.",
        },
      ],
    },
    {
      id: "fragen",
      title: "Asking is fine",
      pages: [
        {
          id: "schwanz",
          text: "Ella asks: “Tapsi, why is your tail so bushy?” – “Foxes have tails like that!”",
          place: "kita_raum",
          cast: ["tapsi", "ella"],
          picture: "Ella in her wheelchair points curiously at Tapsi's big bushy tail; Tapsi turns round to show it off and laughs.",
        },
        {
          id: "raeder",
          text: "Tapsi asks: “Why do you have wheels?” – “My legs can't walk. My wheels take me everywhere!”",
          place: "kita_raum",
          cast: ["tapsi", "ella"],
          picture: "Tapsi looks curiously at the big wheels of Ella's wheelchair; Ella answers cheerfully and spins once on the spot to show how it goes.",
        },
      ],
    },
    {
      id: "garten",
      title: "We need everyone",
      pages: [
        {
          id: "ball",
          text: "Outside the ball is gone. Mo looks hard: “There – up in the tree!”",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Mo points up at the big tree, where a big red play ball is stuck between the lowest branches, just a little above the children's heads; Tapsi, Bruno, Ben and Ella look up; Mia stands near the sandpit.",
        },
        {
          id: "hoch",
          text: "Ben is tall. He stretches up high – and gets it down!",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Ben stands on tiptoe under the tree and reaches the big red play ball in the lowest branches with both paws; Tapsi, Bruno, Mo and Ella cheer below him; Mia smiles.",
        },
        {
          id: "tunnel",
          text: "Then the ball rolls into the tunnel. Bruno is small – he crawls in and fetches it!",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Bruno crawls out of the end of the crawl tunnel on the lawn holding the big red play ball up proudly; Tapsi, Ben, Mo and Ella wait at the tunnel's end and clap; Mia watches.",
        },
        {
          id: "zug",
          text: "Now they play train. Ella is the engine, and everyone holds on behind her!",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Ella rolls ahead across the lawn in her wheelchair as the engine, laughing; behind her Tapsi, Bruno, Mo and Ben walk in a line, each holding the one in front, like a train; Mia laughs and waves.",
        },
      ],
    },
    {
      id: "zusammen",
      title: "All together",
      pages: [
        {
          id: "kreis",
          text: "At the end they all sit in a circle and sing – each one different, all together.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Everyone sits in a circle on the play rug and sings with mouths wide open, Ella in her wheelchair in the circle too; Mia claps along; all are happy.",
        },
      ],
    },
  ],
};
