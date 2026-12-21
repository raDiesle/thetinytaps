import type { EverydayStory } from "./stories";

// „One More Slide“ (idea U-30, 8 December 2026): leaving the playground is hard for a toddler who lives in the now.
// Papa Bear says ahead what comes („two more slides“), names the feeling when Bruno stamps his foot, and lets Bruno count
// the last slides himself and say goodbye to the slide – a small ritual for the end. On the way home Bruno carries the
// bucket and chooses how to walk (hop or creep like a fox), and at home the book Papa named is waiting. Unlike „When
// Anger Comes“ (U-07) it shows how to get ahead of the anger. Written English first (root CLAUDE.md), translated into
// every app language (`<language>.ts`). The playground of U-11 and U-12, the way home, the bear family's living room.
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had. The
// one trouble stays leaving something fun; it comes back on other days and places. At the Kita's pick-up Mama Bear says
// ahead („three more buckets“), and Bruno counts and says goodbye himself – the step of his own, practised on the
// playground. Then a day with no time to count: rain, Bruno cries all the way home, Papa names it and still goes. At home,
// dry and calm, Bruno misses his goodbye and waves to the slide from the window – the ritual comes back when it counts.
// At last Bruno helps Tapsi leave the slide, counting together like him.

/** „One More Slide“: from „soon we go home“ over counting the last two slides, a pick-up and a rainy day to helping Tapsi. */
export const HOME_TIME: EverydayStory = {
  id: "nachhause",
  emoji: "🛝",
  sort: "alltag",
  cover: "tschuess",
  long: true,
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
    {
      id: "kita",
      title: "Pick-up at the Kita",
      pages: [
        {
          id: "abholen",
          text: "On Monday Mama comes to pick Bruno up from the Kita. Bruno and Tapsi are building a sandcastle.",
          place: "kita_garten",
          cast: ["bruno", "mama_baer", "tapsi", "mia"],
          picture:
            "Bruno and Tapsi kneel in the sandpit and pat a small sandcastle with their paws, busy and happy, Bruno's sand bucket beside them; Mama Bear has just come through the door in the yellow back wall and waves to Bruno; Mia stands by the slide.",
        },
        {
          id: "drei",
          text: "Mama kneels down: “Soon we go home. Three more buckets of sand, then it's time.”",
          place: "kita_garten",
          cast: ["bruno", "mama_baer", "tapsi", "mia"],
          picture:
            "Mama Bear kneels at the sandpit's edge at Bruno's height and holds up three fingers, speaking calmly and kindly; Bruno, in the sandpit beside the small sandcastle, looks at the three fingers; Tapsi digs on; Mia stands by the slide.",
        },
        {
          id: "burg",
          text: "Bruno pouts: “But the castle isn't finished!” Mama says: “You want to keep building. I know.”",
          place: "kita_garten",
          cast: ["bruno", "mama_baer", "tapsi", "mia"],
          picture:
            "Bruno sits in the sandpit beside the small sandcastle with his arms crossed and a pouting face; Mama Bear, kneeling at the sandpit's edge, lays a gentle paw on his back and looks at him warmly; Tapsi watches; Mia stands by the slide.",
        },
        {
          id: "fuellen",
          text: "Bruno fills his bucket and counts by himself: “One… two… three! That was the last one.”",
          place: "kita_garten",
          cast: ["bruno", "mama_baer", "tapsi", "mia"],
          picture:
            "Bruno tips a full bucket of sand onto the small sandcastle and holds up three fingers of his other paw, calling out, proud and a little wistful; Tapsi helps pat the sand; Mama Bear kneels at the edge and counts along; Mia stands by the slide.",
        },
        {
          id: "kitatschuess",
          text: "Bruno waves: “Bye-bye, Tapsi! Bye-bye, castle! See you tomorrow!”",
          place: "kita_garten",
          cast: ["bruno", "mama_baer", "tapsi", "mia"],
          picture:
            "Bruno holds Mama Bear's paw and waves back with the other on their way to the door in the yellow back wall, carrying his sand bucket, smiling; Tapsi waves from the sandpit beside the small sandcastle; Mia waves too.",
        },
      ],
    },
    {
      id: "regen",
      title: "Rain!",
      pages: [
        {
          id: "wolken",
          text: "Another day at the playground, dark clouds come. Plop, plop – big raindrops fall!",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "Dark grey clouds over the playground and the first big raindrops falling; Bruno stands at the top of the small red slide and looks up at the sky in surprise; Papa at the foot of the slide holds out a paw to feel the drops.",
        },
        {
          id: "sofort",
          text: "Papa says: “Rain! We have to go home right now.” There's no time for two more slides.",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "Rain falls from dark grey clouds; Papa has lifted Bruno down from the red slide and crouches in front of him, pointing towards the path home with a serious, kind face; Bruno looks back at the slide; Bruno's sand bucket stands in the wet grass.",
        },
        {
          id: "wut",
          text: "Bruno cries and shouts: “No! One more slide! I want to stay!”",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "In the rain Bruno stands by the red slide with his fists down and his mouth wide open, crying and shouting, his face wet with tears and rain; Papa crouches in front of him, calm and patient.",
        },
        {
          id: "trotzdem",
          text: "Papa kneels down: “You're angry. You wanted to slide more. We still have to go.”",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "In the rain Papa kneels in the wet grass and holds Bruno gently by both shoulders, looking at him warmly and seriously; Bruno still cries, but looks at Papa; Bruno's sand bucket stands beside them.",
        },
        {
          id: "sitzen",
          text: "Bruno sits down on the wet grass. So Papa picks him up, bucket and all.",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "In the rain Papa lifts crying Bruno up into his arms, holding him close against his chest; Bruno clutches his sand bucket; the red slide stands wet and empty behind them.",
        },
      ],
    },
    {
      id: "fenster",
      title: "A wave from the window",
      pages: [
        {
          id: "tragen",
          text: "Bruno cries all the way home. Papa carries him close and walks on calmly.",
          place: "heimweg",
          cast: ["bruno", "papa"],
          picture:
            "Rain falls on the gravel path home under a grey sky; Papa walks calmly towards the house, carrying Bruno close in his arms; Bruno cries into Papa's shoulder, holding his sand bucket.",
        },
        {
          id: "handtuch",
          text: "At home Papa wraps Bruno in his orange towel and holds him. Bruno sniffs and sniffs.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Grey rainy light in the window. Papa sits on the light-brown sofa with Bruno on his lap, wrapped in his orange towel, and holds him close; Bruno sniffs, his eyes still red, but calmer; the sand bucket stands on the rug.",
        },
        {
          id: "vergessen",
          text: "Then Bruno whispers: “I didn't say bye-bye to the slide.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Grey rainy light in the window. Bruno, still wrapped in his orange towel on Papa's lap on the light-brown sofa, looks up at Papa with a sad little face and whispers; Papa listens closely.",
        },
        {
          id: "fensterwinken",
          text: "So Bruno waves from the window: “Bye-bye, slide! See you tomorrow!”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno, his orange towel round his shoulders, stands at the window and waves out at the rain with his whole arm, smiling again; Papa kneels beside him and waves too.",
        },
      ],
    },
    {
      id: "tapsi",
      title: "Bruno helps Tapsi",
      pages: [
        {
          id: "zusammen",
          text: "On Saturday Bruno and Tapsi go down the slide, one after the other. Whee!",
          place: "spielplatz",
          cast: ["bruno", "papa", "tapsi", "mama"],
          picture:
            "Sunny day. Tapsi whizzes down the small red slide with arms up, laughing, and Bruno waits at the top of the ladder for his turn, laughing too; Papa Bear and Tapsi's mama stand near the foot of the slide and smile.",
        },
        {
          id: "tapsinein",
          text: "Tapsi's mama says: “Two more slides, Tapsi.” Tapsi frowns: “No! I want to stay!”",
          place: "spielplatz",
          cast: ["bruno", "papa", "tapsi", "mama"],
          picture:
            "Sunny day. Tapsi's mama crouches at the foot of the red slide and holds up two fingers; Tapsi stands in front of her with arms crossed and a cross face; Bruno stands beside Tapsi and looks at Tapsi; Papa Bear stands behind them.",
        },
        {
          id: "helfen",
          text: "Bruno takes Tapsi's paw: “We'll count together. I know how!”",
          place: "spielplatz",
          cast: ["bruno", "papa", "tapsi", "mama"],
          picture:
            "Sunny day. Bruno holds Tapsi's paw and holds up one finger of his other paw, explaining eagerly; Tapsi looks at him, the cross face softening; Tapsi's mama and Papa Bear look at each other and smile.",
        },
        {
          id: "zaehlen",
          text: "“One!” – “Two!” Then they wave together: “Bye-bye, slide! See you soon!”",
          place: "spielplatz",
          cast: ["bruno", "papa", "tapsi", "mama"],
          picture:
            "Sunny day. Bruno and Tapsi stand side by side in front of the red slide, paw in paw, and wave goodbye to it with their free arms, smiling; Tapsi's mama and Papa Bear wave to the slide too.",
        },
        {
          id: "heim",
          text: "Bruno and Tapsi creep home like two foxes. The grown-ups creep behind them.",
          place: "heimweg",
          cast: ["bruno", "papa", "tapsi", "mama"],
          picture:
            "Sunny late afternoon on the gravel path home: Bruno and Tapsi creep along on tiptoe side by side, each with a finger at the mouth, giggling; Papa Bear and Tapsi's mama creep behind them on tiptoe with funny faces.",
        },
        {
          id: "stolz",
          text: "At home Bruno proudly tells Mama: “I helped Tapsi say bye-bye!”",
          place: "zuhause",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "Evening light in the window. Bruno stands on the round green rug and tells Mama Bear something with his chest puffed out, proud; Mama Bear kneels in front of him and listens with a big smile; Papa sits on the light-brown sofa and smiles.",
        },
      ],
    },
  ],
};
