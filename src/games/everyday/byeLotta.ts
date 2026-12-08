import type { EverydayStory } from "./stories";

// „Bye-Bye, Lotta!“ (idea U-19, 8 December 2026): the sequel to Kita-Start's „Tapsi Goes to Lotta's“
// (src/games/childminder): Tapsi has been going to Lotta the childminder and now moves on to the Kita. Tapsi is sad and
// may be; the goodbye is made on purpose – a picture painted for Lotta, a photo from her, a long hug and „come and visit
// me“. At the Kita (the one of „Kita-Start“, with Mia and Bruno) the photo hangs by Tapsi's hook, Tapsi looks at it when
// missing Lotta, and on Saturday Tapsi visits her – and sees the picture on her wall. Lotta, Emil and Lotta's play room
// and hall are the ones of „Tapsi Goes to Lotta's“ (`pictures.ts`), the Kita's hall and play room those of „Kita-Start“.
// Written English first (root CLAUDE.md), translated into every app language.

/** „Bye-Bye, Lotta!“: from the news of the Kita over the last day at Lotta's to the Kita and a visit. */
export const BYE_LOTTA: EverydayStory = {
  id: "lotta",
  emoji: "👋",
  sort: "abschied",
  cover: "tschuess",
  chapters: [
    {
      id: "bald",
      title: "Soon a Kita child",
      pages: [
        {
          id: "bald",
          text: "At pick-up Mama says: “Soon you'll go to the Kita, Tapsi. You'll be a Kita child!”",
          place: "lotta_spielzimmer",
          cast: ["tapsi", "mama", "lotta", "emil"],
          picture:
            "Mama kneels on the play rug beside Tapsi and tells Tapsi something gently; Tapsi listens with big eyes; Lotta sits on the blue sofa and smiles, Emil plays with the wooden train on the rug.",
        },
        {
          id: "traurig",
          text: "Tapsi is sad. “But I want to stay with Lotta!” Lotta says: “I'll miss you too.”",
          place: "lotta_spielzimmer",
          cast: ["tapsi", "mama", "lotta"],
          picture:
            "Tapsi stands on the play rug with a sad face, arms hanging; Lotta kneels down to Tapsi and lays a gentle paw on Tapsi's shoulder, looking warm and a little sad too; Mama stands close behind Tapsi.",
        },
        {
          id: "ansehen",
          text: "Tapsi and Mama look at the Kita. Mia shows Tapsi a hook with a yellow star.",
          place: "kita_flur",
          cast: ["tapsi", "mama", "mia"],
          picture:
            "In the Kita's hall Mia kneels by the row of hooks and points at the empty hook below the yellow star sign; Tapsi looks at it curiously, holding Mama's paw; Mama in her red coat stands beside Tapsi.",
        },
      ],
    },
    {
      id: "abschied",
      title: "The last day at Lotta's",
      pages: [
        {
          id: "malen",
          text: "On the last day Tapsi paints a picture for Lotta: Tapsi and Lotta in the sandpit.",
          place: "lotta_spielzimmer",
          cast: ["tapsi", "lotta", "emil"],
          picture:
            "Tapsi kneels at a low table on the play rug and paints with a thick brush on a big sheet of paper – a simple child's painting of a little orange fox and a big brown bear in a yellow sandpit; Emil paints beside Tapsi, Lotta sits close and watches with a soft smile.",
        },
        {
          id: "foto",
          text: "Lotta gives Tapsi a photo: Lotta, Emil and Tapsi, laughing together.",
          place: "lotta_spielzimmer",
          cast: ["tapsi", "lotta"],
          picture:
            "Lotta sits on the blue sofa and hands Tapsi a small framed photo; Tapsi holds the painting for Lotta under one arm and takes the photo with the other paw, looking at it with a small smile.",
        },
        {
          id: "tschuess",
          text: "They hug for a long time. “Bye-bye, Lotta!” – “Bye-bye, Tapsi! Come and visit me.”",
          place: "lotta_flur",
          cast: ["tapsi", "mama", "lotta", "emil"],
          picture:
            "In Lotta's hall Lotta kneels and hugs Tapsi tight, both with their eyes closed, warm and a little sad; Tapsi holds the small framed photo; Emil waves; Mama stands at the open front door and waits.",
        },
      ],
    },
    {
      id: "kita",
      title: "At the Kita",
      pages: [
        {
          id: "haken",
          text: "At the Kita Tapsi's photo of Lotta hangs right beside the hook with the yellow star.",
          place: "kita_flur",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi stands on tiptoe at the hook below the yellow star sign and points at the small framed photo now hanging on the wall right beside it; Mama in her red coat sits on the bench and smiles.",
        },
        {
          id: "bruno",
          text: "Bruno waves: “Do you want to build with me?” Soon there's a tower on the rug.",
          place: "kita_raum",
          cast: ["tapsi", "mia", "bruno"],
          picture:
            "On the play rug Bruno and Tapsi build a tall tower of wooden blocks together, Bruno happily putting one more on top; Mia sits on the rug beside them and helps hold it.",
        },
        {
          id: "vermissen",
          text: "Sometimes Tapsi misses Lotta. Then Tapsi looks at the photo, and Mia is close by.",
          place: "kita_flur",
          cast: ["tapsi", "mia"],
          picture:
            "Tapsi stands quietly by the hook below the yellow star sign and looks up at the small framed photo, a little wistful; Mia kneels beside Tapsi with an arm round Tapsi and looks at the photo too.",
        },
      ],
    },
    {
      id: "besuch",
      title: "Visiting Lotta",
      pages: [
        {
          id: "besuch",
          text: "On Saturday Tapsi and Papa visit Lotta. Tapsi's painting hangs on her wall!",
          place: "lotta_spielzimmer",
          cast: ["tapsi", "papa_fuchs", "lotta", "emil"],
          picture:
            "Tapsi points up delighted at the child's painting of the little fox and the big bear, now pinned on the wall above the blue sofa; Lotta laughs and holds Tapsi's other paw, Emil hops beside them, Papa stands at the doorway and smiles.",
        },
      ],
    },
  ],
};
