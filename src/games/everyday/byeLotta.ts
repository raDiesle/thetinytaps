import type { EverydayStory } from "./stories";

// „Bye-Bye, Lotta!“ (idea U-19, 8 December 2026): the sequel to Kita-Start's „Tapsi Goes to Lotta's“
// (src/games/childminder): Tapsi has been going to Lotta the childminder and now moves on to the Kita. Tapsi is sad and
// may be; the goodbye is made on purpose – a picture painted for Lotta, a photo from her, a long hug and „come and visit
// me“. At the Kita (the one of „Kita-Start“, with Mia and Bruno) the photo hangs by Tapsi's hook, Tapsi looks at it when
// missing Lotta, and on Saturday Tapsi visits her – and sees the picture on her wall. Lotta, Emil and Lotta's play room
// and hall are the ones of „Tapsi Goes to Lotta's“ (`pictures.ts`), the Kita's hall and play room those of „Kita-Start“.
// Written English first (root CLAUDE.md), translated into every app language.
//
// Made long on 21 December 2026 (user request: everyday stories of about thirty pages where there is that much to
// tell), keeping every page it had. The last weeks at Lotta's do the favourite things once more, and the photo the
// goodbye gives is taken there, in the sandbox; Tapsi promises Emil to come and visit. The first night the photo stands
// by Tapsi's bed („Good night, Lotta“) – the step of Tapsi's own, looking at the photo when missing someone, practised
// early. The Kita is louder than Lotta's, and settling in is only named (Mama stays the first days), since Kita-Start
// tells it. Then one hard morning: Tapsi doesn't want to go, cries, clings to Mama, and at the star hook looks at the
// photo, „Hello, Lotta“, breathing in and out; Bruno quietly brings a train. After it Tapsi finds a place of Tapsi's
// own (a picture on the Kita's wall too, the photo shown proudly to Ella), and the visit ends with a laughing goodbye.

/** „Bye-Bye, Lotta!“: from the news of the Kita over the last weeks and day at Lotta's to the Kita, a hard morning and a visit. */
export const BYE_LOTTA: EverydayStory = {
  id: "lotta",
  emoji: "👋",
  sort: "abschied",
  cover: "tschuess",
  long: true,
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
          id: "wer",
          text: "At home Tapsi asks: “Who will be at the Kita?” Papa says: “Mia. And Bruno goes there too!”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening, warm lamp light and a dark-blue sky in the window. Papa sits in the big mustard-yellow armchair with Tapsi on his lap; Tapsi looks up at him with a questioning, a little hopeful face; Papa smiles and tells Tapsi the good news, one finger raised.",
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
      id: "wochen",
      title: "The last weeks at Lotta's",
      pages: [
        {
          id: "lieblings",
          text: "A few more weeks at Lotta's. Lotta says: “Let's do all your favorite things once more!”",
          place: "lotta_spielzimmer",
          cast: ["tapsi", "lotta", "emil"],
          picture:
            "Lotta sits on the play rug with her arms spread wide and a big cheerful smile, as if announcing something wonderful; Tapsi and Emil sit in front of her and look up at her, excited and curious.",
        },
        {
          id: "gleise",
          text: "Tapsi and Emil build the longest train track ever, all the way around the sofa.",
          place: "lotta_spielzimmer",
          cast: ["tapsi", "emil"],
          picture:
            "A very long wooden toy train track winds over the play rug and all the way round the blue sofa; Tapsi and Emil crawl along it, each pushing a small wooden train, laughing together.",
        },
        {
          id: "sandkasten",
          text: "In the sandbox Lotta holds up her phone. “Everybody laugh!” Click – a photo of all three of them.",
          place: "spielplatz",
          cast: ["tapsi", "lotta", "emil"],
          picture:
            "Lotta kneels in the sandpit between Tapsi and Emil and holds her phone out at arm's length, its back to us, to take a photo of the three of them; all three laugh into it, cheek to cheek, with sandy paws.",
        },
        {
          id: "emil",
          text: "Emil is sad: “Tapsi is going away.” Tapsi gives Emil a long hug: “I'll come and visit!”",
          place: "lotta_spielzimmer",
          cast: ["tapsi", "emil", "lotta"],
          picture:
            "On the blue sofa Emil sits with a sad face and a hanging head; Tapsi has climbed up beside Emil and hugs Emil tight with both arms; Lotta kneels in front of the sofa and watches the two of them tenderly.",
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
        {
          id: "gutenacht",
          text: "At home the photo stands by Tapsi's bed. “Good night, Lotta,” whispers Tapsi.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening, warm lamp light and a dark-blue sky in the window. Tapsi in pyjamas lies in bed under the blue blanket, turned to the night table, and looks at the small framed photo standing there beside the lamp, whispering to it; Mama sits on the edge of the bed with a gentle paw on the blanket.",
        },
      ],
    },
    {
      id: "kita",
      title: "At the Kita",
      pages: [
        {
          id: "erste",
          text: "On the first days Mama stays at the Kita too. Tapsi brings along the photo of Lotta.",
          place: "kita_flur",
          cast: ["tapsi", "mama"],
          picture:
            "By the row of hooks Tapsi has taken the small framed photo out of the small red backpack and holds it up to show Mama, a little shy and hopeful; Mama in her red coat kneels beside Tapsi and smiles; the hook below the yellow star sign is still empty.",
        },
        {
          id: "haken",
          text: "At the Kita Tapsi's photo of Lotta hangs right beside the hook with the yellow star.",
          place: "kita_flur",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi stands on tiptoe at the hook below the yellow star sign and points at the small framed photo now hanging on the wall right beside it; Mama in her red coat sits on the bench and smiles.",
        },
        {
          id: "laut",
          text: "So many children! At Lotta's it was quieter. Tapsi stays close to Mama and watches.",
          place: "kita_garten",
          cast: ["tapsi", "mama", "mia", "ben", "ella", "mo"],
          picture:
            "On the lawn Ben runs past laughing loudly, Mo slides down the slide with a happy shout, Ella rolls along in her wheelchair waving; Mia stands among them; in the front Tapsi presses close against Mama's legs and watches it all with big eyes, Mama in her red coat with a calm paw on Tapsi's back.",
        },
        {
          id: "bruno",
          text: "Bruno waves: “Do you want to build with me?” Soon there's a tower on the rug.",
          place: "kita_raum",
          cast: ["tapsi", "mia", "bruno"],
          picture:
            "On the play rug Bruno and Tapsi build a tall tower of wooden blocks together, both plainly seen: Bruno kneels on one side of the tower and waves at Tapsi with one paw, happily putting one more block on top with the other; Tapsi kneels on the other side, laughing; Mia sits on the rug beside them and helps hold it.",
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
      id: "schwer",
      title: "A hard morning",
      pages: [
        {
          id: "nein",
          text: "One morning Tapsi doesn't want to go. “I want to go to Lotta's! Not to the Kita!”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Pale morning light in the window. Tapsi in pyjamas sits on the round rug with arms crossed and cries angrily, the face all crumpled; Mama kneels in front of Tapsi with Tapsi's light-blue clothes over her arm and looks at Tapsi with care. Only the lamp stands on the night table.",
        },
        {
          id: "weinen",
          text: "Mama holds Tapsi tight. “You miss Lotta. That's really hard.” Tapsi cries and cries.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Pale morning light in the window. Mama sits on the round rug and holds Tapsi in pyjamas close in her lap with both arms; Tapsi cries into Mama's yellow sweater; Mama's cheek rests on Tapsi's head, her eyes soft and understanding. Only the lamp stands on the night table.",
        },
        {
          id: "bein",
          text: "At the Kita Tapsi holds on tight to Mama's leg. Mia kneels down and waits. Nobody hurries.",
          place: "kita_flur",
          cast: ["tapsi", "mama", "mia"],
          picture:
            "By the row of hooks Tapsi clings to Mama's leg with both arms, the face pressed against her, crying; Mama in her red coat stands still and lays a paw on Tapsi's head; Mia kneels a little way off with a kind, calm face and waits.",
        },
        {
          id: "hallo",
          text: "Then Tapsi looks at the photo by the star hook. “Hello, Lotta.” Breathe in, breathe out.",
          place: "kita_flur",
          cast: ["tapsi", "mama", "mia"],
          picture:
            "The small framed photo hangs on the wall exactly where it hangs in the reference picture of the hall with the photo, right beside the hook below the yellow star sign, at Tapsi's head height – the same photo, never a bunny or any other picture in the frame; Tapsi is seen from the side, standing right in front of it, the back half to the viewer, face turned up to the photo, nose pointing at it, eyes plainly on it – Tapsi does not look at the viewer –, chest lifted in a deep breath, tears on the cheeks but calmer now, the free paw pointing at the photo; Mama in her red coat crouches behind Tapsi holding Tapsi's other paw; Mia kneels a little to the side.",
        },
        {
          id: "lok",
          text: "Mama has said bye-bye. Tapsi still cries a little. Then Bruno comes and holds out a train.",
          place: "kita_raum",
          cast: ["tapsi", "mia", "bruno"],
          picture:
            "On the play rug Tapsi sits on Mia's lap with a few tears on the cheeks; Bruno sits down close beside them and quietly holds out a small wooden toy train to Tapsi, with a shy, friendly face; Tapsi looks at it.",
        },
        {
          id: "abend",
          text: "In the evening Tapsi tells Mama and Papa: “I missed Lotta. Then I played trains with Bruno.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Evening, warm lamp light and a dark-blue sky in the window. Tapsi sits between Mama and Papa on the green sofa, snuggled against Mama, and tells them something, tired but content; Mama and Papa listen warmly.",
        },
      ],
    },
    {
      id: "daheim",
      title: "At home at the Kita",
      pages: [
        {
          id: "morgen",
          text: "Now Tapsi knows the mornings: jacket on the star hook, slippers on, and “Hello, Lotta!”",
          place: "kita_flur",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi, already in slippers, hangs a small light-blue jacket on the hook below the yellow star sign and waves up at the small framed photo beside it with a happy face; Mama in her red coat stands by the green front door and smiles.",
        },
        {
          id: "bild",
          text: "Tapsi paints a picture for the Kita: Tapsi, Bruno and a tall tower. Mia hangs it on the wall.",
          place: "kita_raum",
          cast: ["tapsi", "mia"],
          picture:
            "Mia pins a new sheet of paper to the wall among the other children's pictures – a simple, colourful toddler's picture in thick strokes of a little orange fox and a small dark-brown bear beside a tall tower; Tapsi stands beside her and points at it proudly.",
        },
        {
          id: "ella",
          text: "Ella asks: “Who's that?” – “That's Lotta! She looked after me before the Kita,” says Tapsi.",
          place: "kita_flur",
          cast: ["tapsi", "ella"],
          picture:
            "Ella in her wheelchair has rolled up beside Tapsi at the row of hooks and points curiously at the small framed photo on the wall beside the hook below the yellow star sign; Tapsi points at it too and tells her about it, proud and smiling.",
        },
        {
          id: "kitakind",
          text: "“I'm a Kita child now!” says Tapsi and runs out to Bruno in the garden.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Tapsi runs happily across the lawn towards the sandpit, where Bruno sits waving with a small toy spade and laughs; Mia sits on the sandpit's edge and smiles.",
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
        {
          id: "spielen",
          text: "Tapsi tells Lotta all about the Kita. Then Tapsi and Emil play trains, just like before.",
          place: "lotta_spielzimmer",
          cast: ["tapsi", "emil", "lotta", "papa_fuchs"],
          picture:
            "On the play rug Tapsi and Emil push the wooden train along its track; Tapsi looks up and tells Lotta something eagerly, one paw spread wide; Lotta sits on the rug beside them and listens with a warm smile; Papa sits on the blue sofa below Tapsi's child's painting pinned on the wall and smiles.",
        },
        {
          id: "winken",
          text: "At the door Tapsi waves and laughs: “Bye-bye, Lotta! Bye-bye, Emil! See you soon!”",
          place: "lotta_flur",
          cast: ["tapsi", "papa_fuchs", "lotta", "emil"],
          picture:
            "At the open front door of Lotta's hall Tapsi holds Papa's paw and waves back with the other, laughing; Lotta and Emil stand in the hallway and wave back, smiling; Papa smiles too.",
        },
        {
          id: "herz",
          text: "In bed Tapsi smiles. Tapsi's heart is big: Lotta and Emil fit in it, and Mia and Bruno too.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening, warm lamp light and a dark-blue sky in the window. Tapsi in pyjamas lies in bed under the blue blanket with a paw on the chest and smiles sleepily; Papa sits on the edge of the bed and smiles back. Only the lamp stands on the night table.",
        },
      ],
    },
  ],
};
