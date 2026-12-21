import type { EverydayStory } from "./stories";

// „We're Flying!“ (idea U-15, 8 December 2026): the fox family flies on holiday. Tapsi packs a backpack of its own, the
// big airport is held through Papa's paw, backpack and bunny ride through the little tunnel of the security check and
// come out again, in the plane the belt goes click, the ears pop at take-off and drinking and yawning help. Clouds out
// of the window, a new bed with the same goodnight song, and then the sea. Telling the steps beforehand, drinking at
// take-off and keeping the evening ritual are what the parents take from it. Written English first (root CLAUDE.md),
// translated into every app language (`<language>.ts`). Packing is in Tapsi's room from the Schnullerfee; the airport,
// the plane, the holiday room and the beach are places of their own (`pictures.ts`).
//
// Made long on 21 December 2026 (user request: everyday stories of about thirty pages where there is that much to tell),
// keeping every page it had: the evening before, Tapsi and Papa play the security tunnel with the sofa blanket – will
// Bunny come out again? – and Tapsi practises the drink and the lion's yawn for the ears. At the airport the waiting is
// long until Tapsi thinks of the book and the snack packed for it. The flight is long and hard, Tapsi cries and sleeps,
// and at landing, when the ears really hurt a little, Tapsi helps itself with the beaker and the yawn practised at home.
// On holiday Tapsi misses home one evening and counts the sleeps left; on the way home the ears are done without help,
// and the shell from the sea lies on the windowsill by Tapsi's own bed. Each section is a small story of its own.

/** „We're Flying!“: from packing a backpack and playing airport, past the long flight and the sea, back to Tapsi's own bed. */
export const FLYING: EverydayStory = {
  id: "fliegen",
  emoji: "✈️",
  sort: "unterwegs",
  cover: "wolken",
  long: true,
  chapters: [
    {
      id: "packen",
      title: "Packing",
      pages: [
        {
          id: "packen",
          text: "We're flying on holiday! Tapsi packs a backpack: the bunny, a book and a snack.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi kneels on the round rug and proudly puts the plush bunny into a small open backpack, a little book and a snack box already inside; Mama kneels beside Tapsi with a big suitcase open on the floor, smiling.",
        },
        {
          id: "ball",
          text: "Tapsi wants to bring the blue beach ball too. But the backpack is full! The ball goes into the big suitcase.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi kneels on the round rug and holds up a blue beach ball beside the small backpack, which is full to the top and won't close; Mama kneels by the big suitcase, holds its lid open and points inside it, smiling; Tapsi looks from the backpack to the suitcase, thinking.",
        },
      ],
    },
    {
      id: "spielen",
      title: "Playing airport",
      pages: [
        {
          id: "decke",
          text: "The evening before, Papa and Tapsi play airport. Papa makes a little tunnel from the sofa blanket.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening, the lamp is lit. Papa kneels on the round rug and holds the light-green blanket from the sofa up in a low arch like a little tunnel along the rug; Tapsi kneels at one end with the plush bunny in both paws, excited and curious.",
        },
        {
          id: "rein",
          text: "Bunny slides into the tunnel. “Will Bunny come out again?” asks Tapsi, a little worried.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening. Papa kneels on the round rug and holds up the light-green blanket like a little tunnel; Tapsi pushes the plush bunny into one end of it, only its floppy ears still showing, and looks up at Papa, a little worried.",
        },
        {
          id: "raus",
          text: "Tapsi waits at the other end. Wiggle, wiggle – there's Bunny! Tapsi laughs.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening. Papa kneels on the round rug and gently wiggles the light-green blanket held up like a little tunnel; Tapsi kneels at its other end, where the plush bunny's head is just peeking out, and laughs with relief, both paws reaching for it.",
        },
        {
          id: "loewe",
          text: "“And if your ears go pop in the plane?” asks Mama. “I drink and yawn!” Tapsi yawns like a lion.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening. Mama sits on the green sofa holding the small green drinking beaker; Tapsi stands on the rug in front of her and gives an enormous yawn like a lion, the mouth wide open and both paws raised like a lion's, playful; Mama laughs.",
        },
      ],
    },
    {
      id: "flughafen",
      title: "At the airport",
      pages: [
        {
          id: "gross",
          text: "The airport is very big and loud. Tapsi holds Papa's paw tight.",
          place: "flughafen",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "The fox family walks into the big airport hall: Tapsi holds Papa's paw tight and looks up at the huge hall with big eyes, a bit unsure, wearing the small backpack; Papa pulls a big suitcase and smiles down at Tapsi; Mama walks beside them.",
        },
        {
          id: "tunnel",
          text: "The backpack and the bunny ride into a little tunnel. Tapsi waits at the other end.",
          place: "flughafen",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At the security check the small backpack with the plush bunny peeking out rides on the low conveyor belt into the grey box tunnel with soft flaps; Tapsi stands at the far end of the belt and waits, watching curiously; Papa stands beside Tapsi.",
        },
        {
          id: "wieder",
          text: "There they are again! Tapsi hugs the bunny tight.",
          place: "flughafen",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "The small backpack has come out of the grey box tunnel at the end of the conveyor belt; Tapsi hugs the plush bunny with a big relieved smile; Papa lifts the backpack off the belt and smiles.",
        },
      ],
    },
    {
      id: "warten",
      title: "Waiting for the plane",
      pages: [
        {
          id: "fenster",
          text: "Through the big window Tapsi sees a white plane. “Is that our plane?” – “Yes!” says Papa.",
          place: "flughafen",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Seen from behind and a little from the side, Tapsi stands right at the big glass wall at the back of the hall, both paws and the nose pressed against the glass, the small backpack on the back, looking out at the white plane standing outside, amazed (the glass wall is the hall's own back wall, no glass pane stands inside the hall); Papa stands beside Tapsi and points at the plane; Mama stands just behind them, smiling.",
        },
        {
          id: "warten",
          text: "But first they have to wait. And wait. Tapsi wriggles on the seat. Waiting is so hard!",
          place: "flughafen",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "The fox family sits on the row of seats on the right; Tapsi lies half upside down on a seat with the legs in the air and wriggles, bored and fed up; Mama and Papa sit on either side of Tapsi, patient, Papa smiling a little; the small backpack stands on the floor.",
        },
        {
          id: "idee",
          text: "Then Tapsi has an idea: the book and the snack from the backpack! Now waiting is cozy.",
          place: "flughafen",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "On the row of seats on the right Tapsi sits close against Mama, the small backpack open on Tapsi's lap and a little book open between them; Tapsi nibbles a cracker, happy and cosy; Papa sits on Tapsi's other side and looks at the book too.",
        },
        {
          id: "einsteigen",
          text: "“Now we can get on the plane!” Tapsi puts on the backpack and takes Papa's paw.",
          place: "flughafen",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Seen from behind: Tapsi, the small backpack on the back, holds Papa's paw and walks away from the viewer towards the open glass door in the big glass wall at the back, Tapsi's face turned up to Papa, proud and happy; through the open door the white plane waits outside; Mama walks beside them.",
        },
      ],
    },
    {
      id: "flugzeug",
      title: "In the plane",
      pages: [
        {
          id: "gurt",
          text: "In the plane, Tapsi sits by the window. Click! The belt is closed.",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi sits in the window seat of the plane and closes the lap belt with a click, proud; Mama sits in the middle seat beside Tapsi and watches; Papa sits in the aisle seat, putting the small backpack under the seat.",
        },
        {
          id: "start",
          text: "Whoosh! The plane flies up into the sky. Tapsi's ears feel funny. Pop!",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Through the oval window the ground tilts away below as the plane climbs; Tapsi in the window seat touches both ears with a puzzled face; Mama beside Tapsi smiles reassuringly; Papa leans over to look.",
        },
        {
          id: "trinken",
          text: "Mama gives Tapsi a drink. Gulp, gulp, a big yawn – and the ears feel better.",
          place: "flugzeug",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in the window seat drinks through a straw from a small green children's drinking beaker held in both paws, eyes heavy as if about to yawn; Mama beside Tapsi smiles and strokes Tapsi's ear.",
        },
        {
          id: "wolken",
          text: "Out of the window, Tapsi sees clouds, like soft white pillows.",
          place: "flugzeug",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi presses both paws and nose against the oval window, amazed and happy, looking out at a sea of soft white clouds under a blue sky in the sunshine; Mama leans close beside Tapsi and looks out too.",
        },
      ],
    },
    {
      id: "lange",
      title: "A long flight",
      pages: [
        {
          id: "lang",
          text: "The plane flies on and on. Tapsi has seen enough clouds and wants to get out now.",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi sits in the window seat with the chin propped on both paws on the folded-down little table, bored and restless, turned away from the clouds outside the oval window; Mama in the middle seat looks at Tapsi kindly; Papa in the aisle seat stretches his legs.",
        },
        {
          id: "weinen",
          text: "“I want to get out!” Tapsi cries. Mama holds Tapsi close. “Sitting for so long is really hard.”",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi in the window seat cries with a few tears, tired and cross; Mama in the middle seat has her arms round Tapsi and holds Tapsi close, calm and loving; Papa in the aisle seat leans over and strokes Tapsi's back.",
        },
        {
          id: "schlafen",
          text: "Mama hums the goodnight song. Tapsi snuggles up with Bunny and falls asleep.",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi sleeps curled up on Mama's lap in the middle seat, hugging the plush bunny, eyes closed, peaceful; Mama hums softly with her eyes half closed and strokes Tapsi's head; Papa in the aisle seat smiles; outside the oval window the sky above the clouds turns soft pink.",
        },
        {
          id: "landen",
          text: "Tapsi wakes up. The plane flies down, and Tapsi's ears press and hurt a little.",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi sits up in the window seat, just awake, both paws pressed to the ears, the face a little pained; through the oval window houses and fields come closer below as the plane flies down; Mama in the middle seat leans to Tapsi, caring; Papa looks over.",
        },
        {
          id: "selbst",
          text: "Tapsi knows what helps: a drink from the beaker, gulp, gulp, and a big lion's yawn.",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi in the window seat holds the small green drinking beaker in both paws and drinks through the straw, sure and proud; Mama in the middle seat watches and smiles without helping; Papa in the aisle seat gives a thumbs up.",
        },
        {
          id: "rumms",
          text: "Bump, bump! The wheels are on the ground. “We're here!” says Papa.",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Through the oval window the runway rushes by close below as the plane rolls on the ground; Tapsi in the window seat, the belt closed, bounces a little and laughs; Mama in the middle seat laughs too; Papa in the aisle seat throws both arms up happily.",
        },
      ],
    },
    {
      id: "urlaub",
      title: "On holiday",
      pages: [
        {
          id: "bett",
          text: "The holiday bed is new. But the bunny is here, and Mama sings the same goodnight song.",
          place: "ferienzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas lies in an unfamiliar bed in the holiday room, hugging the plush bunny, eyes getting sleepy; Mama sits on the edge of the bed and sings softly; evening light through the window.",
        },
        {
          id: "meer",
          text: "In the morning they go to the sea. Splash! Tapsi laughs in the little waves.",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi, trousers rolled up, stands in the shallow little waves at the edge of the sea and laughs, splashing; Mama and Papa stand on the wet sand right behind Tapsi, hand in hand, smiling in the morning sun.",
        },
        {
          id: "strandball",
          text: "Every day they play by the sea. The blue beach ball from the suitcase flies high!",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "On the sunny beach Tapsi throws the big blue beach ball high into the air and laughs; Papa stands on the sand with both arms up, ready to catch it; Mama sits on the sand a little behind them and watches, smiling.",
        },
        {
          id: "heimweh",
          text: "One evening Tapsi is sad. “I miss my bed at home,” Tapsi says quietly.",
          place: "ferienzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the edge of the white bed in the holiday room, holding the plush bunny, looking down, sad and quiet; Mama sits down beside Tapsi and listens, one paw on Tapsi's back.",
        },
        {
          id: "schlaefe",
          text: "“It's okay to miss home,” says Mama. “Three more sleeps, then we fly back.” Tapsi counts: one, two, three.",
          place: "ferienzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on Mama's lap on the white bed, holds up three fingers of one paw and counts, a small smile coming back; Mama holds Tapsi in both arms and counts along; the plush bunny sits in Tapsi's lap.",
        },
      ],
    },
    {
      id: "heimflug",
      title: "Flying home",
      pages: [
        {
          id: "muschel",
          text: "On the last morning Tapsi finds a little white shell. “Bye-bye, sea! The shell comes home with me.”",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "On the last sunny morning Tapsi stands at the edge of the little waves, holds up a small white seashell in one paw and waves to the sea with the other, a little sad and a little happy; Mama and Papa stand behind Tapsi on the sand, hand in hand.",
        },
        {
          id: "ohren",
          text: "Flying home, Tapsi's ears go pop again. Gulp, gulp, a big yawn – Tapsi knows how now!",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Through the oval window the ground tilts away below as the plane climbs; Tapsi in the window seat gives a huge yawn like a lion, the mouth wide open, the small green drinking beaker in one paw; Mama in the middle seat and Papa in the aisle seat look at each other and smile.",
        },
        {
          id: "zuhause",
          text: "Home again, in Tapsi's own bed! The little shell sits on the windowsill. Goodnight, Bunny!",
          place: "kinderzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Night, the small lamp glows softly. Tapsi in pyjamas lies in the own wooden bed under the blue blanket, hugging the plush bunny, eyes nearly closed, smiling; the small white seashell lies on the wide white windowsill; Mama and Papa sit on the edge of the bed and say goodnight.",
        },
      ],
    },
  ],
};
