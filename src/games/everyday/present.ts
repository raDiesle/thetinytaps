import type { EverydayStory } from "./stories";

// „The Present Is for Lina“ (idea U-39, 8 December 2026): Tapsi helps wrap Lina's birthday present, a little red ball
// Tapsi would love to keep. At Lina's door giving is hard; Mama names it („You'd like the ball yourself. That's hard.“),
// and Tapsi gives it anyway – and sees Lina's joy. Every child gets cake, Tapsi goes home with a little party bag, and
// at home Tapsi remembers Lina's face. Giving is hard for toddlers, since „mine“ is only just growing: the feeling is
// named, the child helps wrap, and the other's joy is shown instead of praise. Lina is a little bear girl of Tapsi's age.
// Written English first (root CLAUDE.md), translated into every app language. Tapsi's living room, Lina's door, her party.
//
// Made long on 21 December 2026 (user request: every read-aloud story of about thirty pages), keeping every page it had
// and its one theme, giving away something one would love to keep. The next morning Tapsi still wishes for the red ball,
// and Mama lets the wish be; at the playground Lina rolls that very ball to Tapsi, and they play with it together. Then
// the harder gift: for Bruno's birthday Tapsi draws a rocket and would rather keep it. At Bruno's party Tapsi runs off
// with it and cries; Papa names it and waits, nobody hurries, and Tapsi, remembering Lina's face, gives it after all –
// Bruno hangs it on his wall. At the end Tapsi picks a flower for Mama, by Tapsi's own idea: giving has become Tapsi's.

/** „The Present Is for Lina“: from the hard moment at Lina's door over a rocket drawn for Bruno to a flower for Mama. */
export const PRESENT: EverydayStory = {
  id: "geschenk",
  emoji: "🎁",
  sort: "alltag",
  cover: "freut",
  long: true,
  chapters: [
    {
      id: "geschenk",
      title: "A present for Lina",
      pages: [
        {
          id: "ball",
          text: "Tomorrow is Lina's birthday. Her present is a little red ball – Tapsi likes it a lot.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi sits on the rug and holds the small shiny red ball up close with both paws, gazing at it longingly; Mama sits beside Tapsi with a roll of wrapping paper.",
        },
        {
          id: "einpacken",
          text: "Tapsi helps wrap it: paper around it and a ribbon on top.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "On the rug Tapsi and Mama wrap the red ball together: Tapsi presses the yellow wrapping paper down with both paws while Mama ties a blue ribbon; the present is nearly done.",
        },
      ],
    },
    {
      id: "tuer",
      title: "At the door",
      pages: [
        {
          id: "tuer",
          text: "Tapsi carries the present to Lina's door – and stops. Tapsi holds it tight.",
          place: "linas_tuer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi stands on the doormat in front of Lina's blue front door and clutches the wrapped present to the chest with both arms, looking down, unsure; Mama stands beside Tapsi.",
        },
        {
          id: "schwer",
          text: "Mama kneels down: “You'd like the ball yourself. That's hard.”",
          place: "linas_tuer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama kneels down to Tapsi in front of the blue door and lays a gentle paw on Tapsi's back, looking at Tapsi kindly; Tapsi still holds the present tight, with a sad, torn face.",
        },
        {
          id: "geben",
          text: "Lina opens the door. Tapsi takes a deep breath – and gives her the present.",
          place: "linas_tuer",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "The blue door stands open; Lina in her paper crown stands in it with her mama behind her; Tapsi holds out the wrapped present to Lina with both arms; Mama stands behind Tapsi and smiles.",
        },
      ],
    },
    {
      id: "freude",
      title: "Lina's joy",
      pages: [
        {
          id: "auspacken",
          text: "Lina tears off the paper. A red ball!",
          place: "geburtstag",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "Lina sits on the rug and tears the yellow wrapping paper off the present, the red ball peeking out; Tapsi kneels beside her and watches closely; the two mamas watch from the sofa.",
        },
        {
          id: "freut",
          text: "Lina hugs the ball and beams. Tapsi sees her happy face – and smiles too.",
          place: "geburtstag",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "Lina hugs the red ball to her chest and beams with joy; Tapsi looks at her face and starts to smile too, warm and proud; the two mamas smile at each other on the sofa.",
        },
        {
          id: "kuchen",
          text: "Then there's cake. Every child gets a piece – Tapsi too.",
          place: "geburtstag",
          cast: ["tapsi", "mama", "lina", "linas_mama", "bruno"],
          picture:
            "Lina, Tapsi and Bruno sit at the low party table, each with a slice of the birthday cake on a little plate, munching happily; Lina's mama hands out the last slice, Mama sits beside them.",
        },
      ],
    },
    {
      id: "heim",
      title: "On the way home",
      pages: [
        {
          id: "tuete",
          text: "At goodbye time Lina gives every child a little bag. One for Tapsi!",
          place: "linas_tuer",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "At the open blue door Lina hands Tapsi a small party bag with a smile; Tapsi takes it with both paws, delighted; Mama holds Tapsi's jacket, Lina's mama waves.",
        },
        {
          id: "seifenblasen",
          text: "At home Tapsi blows bubbles from the bag. “Lina was so happy!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "On the rug Tapsi blows soap bubbles from a little wand, the open party bag beside Tapsi; Mama sits close and smiles; shimmering bubbles float through the room.",
        },
      ],
    },
    {
      id: "ball",
      title: "Lina's red ball",
      pages: [
        {
          id: "denken",
          text: "The next morning Tapsi thinks of the red ball. “I'd like one too.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Morning light through the window; Tapsi sits in the big mustard-yellow armchair with chin on paws, dreamy and a little wistful; Mama sits on the green sofa across from Tapsi and looks over kindly.",
        },
        {
          id: "erinnern",
          text: "Mama hugs Tapsi: “You still like that ball. Do you remember Lina's face?” Tapsi smiles.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama sits in the big mustard-yellow armchair with Tapsi on her lap and hugs Tapsi, both paws of Tapsi empty – the ball was given away and is nowhere in the picture; Tapsi looks up at her and starts to smile, remembering; morning light through the window.",
        },
        {
          id: "spielplatz",
          text: "In the afternoon at the playground, there is Lina – with the red ball!",
          place: "spielplatz",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "Tapsi and Mama walk along the path into the playground; Tapsi points ahead with a happy face at Lina, who stands on the grass by the sandpit holding the red ball, still wearing her birthday crown; Lina's mama sits on the wooden bench at the back.",
        },
        {
          id: "rollen",
          text: "Lina rolls the ball to Tapsi. “Play with me?”",
          place: "spielplatz",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "Lina, in her birthday crown, crouches on the grass by the sandpit and rolls the red ball towards Tapsi with a big smile; Tapsi crouches a few steps away with open paws, ready to catch it; the two mamas sit side by side on the wooden bench at the back.",
        },
        {
          id: "hin",
          text: "Back and forth rolls the ball, and Tapsi and Lina laugh.",
          place: "spielplatz",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "Tapsi and Lina sit on the grass facing each other with their legs apart and roll the red ball between them, both laughing; the two mamas chat and smile on the wooden bench at the back.",
        },
      ],
    },
    {
      id: "rakete",
      title: "A rocket for Bruno",
      pages: [
        {
          id: "bald",
          text: "Soon it's Bruno's birthday. Papa says: “Bruno loves rockets.”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa sits on the green sofa with Tapsi beside him and shows with one paw how a rocket flies up into the air; Tapsi watches with big, excited eyes; a sheet of white paper and a box of crayons lie ready on the round rug.",
        },
        {
          id: "malen",
          text: "Tapsi draws a big red rocket with yellow flames.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi lies on the round rug on the tummy and draws on a big sheet of white paper with a thick crayon, a big red rocket with yellow flames and a few blue stars on it in a toddler's simple lines; Papa kneels beside Tapsi and watches, delighted.",
        },
        {
          id: "behalten",
          text: "Tapsi hugs the rocket drawing. “It's so nice. I want to keep it.”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi stands on the round rug and hugs the big rocket drawing to the chest, a big red rocket with yellow flames showing on the paper, with a torn, longing face; Papa kneels beside Tapsi and looks at Tapsi gently.",
        },
        {
          id: "band",
          text: "Papa helps roll it up and tie a blue ribbon around it. Tapsi holds it tight.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa kneels on the round rug and ties a blue ribbon round the rocket drawing, now rolled up into a white paper roll; Tapsi holds the other end of the roll tight with both paws, watching closely.",
        },
      ],
    },
    {
      id: "feier",
      title: "At Bruno's party",
      pages: [
        {
          id: "hinten",
          text: "At Bruno's party, Tapsi hides the rolled-up rocket behind the back.",
          place: "zuhause",
          cast: ["tapsi", "papa_fuchs", "bruno", "mama_baer"],
          picture:
            "The bears' living room with a few round balloons in the corner; Tapsi stands on the green rug and hides the paper roll with the blue ribbon behind the back, looking unsure; Papa stands beside Tapsi; Bruno, beaming, comes running towards them; Mama Bear stands by the sofa at the back.",
        },
        {
          id: "fuermich",
          text: "Bruno asks: “Is that for me?” “No! It's mine!” Tapsi runs to the corner and cries.",
          place: "zuhause",
          cast: ["tapsi", "papa_fuchs", "bruno", "mama_baer"],
          picture:
            "Tapsi crouches in the corner by the low shelf, clutching the paper roll with the blue ribbon and crying; Bruno stands in the middle of the green rug and looks over, puzzled; Papa walks calmly towards Tapsi; Mama Bear stands by the sofa at the back, a few round balloons in the corner.",
        },
        {
          id: "hart",
          text: "Papa sits down beside Tapsi: “You made it, and you love it. That's really hard.”",
          place: "zuhause",
          cast: ["tapsi", "papa_fuchs", "bruno", "mama_baer"],
          picture:
            "Papa sits on the floor in the corner by the low shelf beside Tapsi and lays a gentle paw on Tapsi's back, looking at Tapsi kindly; Tapsi holds the paper roll and sniffs; further back Mama Bear has knelt down beside Bruno on the green rug and talks with him quietly.",
        },
        {
          id: "zeit",
          text: "Tapsi cries a little longer. Papa waits. Nobody is in a hurry.",
          place: "zuhause",
          cast: ["tapsi", "papa_fuchs", "bruno", "mama_baer"],
          picture:
            "Tapsi leans against Papa in the corner by the low shelf, crying more quietly now, the paper roll in Tapsi's lap; Papa sits calmly with an arm round Tapsi; in the background Bruno and Mama Bear sit on the green rug and play with a few colourful wooden blocks, a few round balloons in the corner.",
        },
        {
          id: "atmen",
          text: "Then Tapsi thinks of Lina's happy face – and takes a deep breath.",
          place: "zuhause",
          cast: ["tapsi", "papa_fuchs", "bruno", "mama_baer"],
          picture:
            "Tapsi sits beside Papa in the corner by the low shelf, eyes closed, chest wide with a deep breath, the paper roll in both paws, face calm now; Papa looks at Tapsi warmly; in the background Bruno and Mama Bear sit on the green rug.",
        },
        {
          id: "ueberreichen",
          text: "Tapsi gives Bruno the rocket. Bruno unrolls it: “A rocket! Wow!”",
          place: "zuhause",
          cast: ["tapsi", "papa_fuchs", "bruno", "mama_baer"],
          picture:
            "On the green rug Bruno holds the unrolled rocket drawing wide open with both paws, a big red rocket with yellow flames on it, his mouth open in amazement; Tapsi stands in front of him and watches his face; Papa and Mama Bear stand behind them and smile.",
        },
        {
          id: "wand",
          text: "Bruno hangs the rocket on his wall, and Tapsi beams.",
          place: "zuhause",
          cast: ["tapsi", "papa_fuchs", "bruno", "mama_baer"],
          picture:
            "Bruno stands on tiptoe and presses the rocket drawing, a big red rocket with yellow flames, onto the wall above the low shelf while Mama Bear helps with a piece of tape; Tapsi stands beside him and beams with pride; Papa smiles; a few round balloons in the corner.",
        },
      ],
    },
    {
      id: "blume",
      title: "A flower for Mama",
      pages: [
        {
          id: "pfluecken",
          text: "One morning in the garden Tapsi picks a yellow flower – all by Tapsi's own idea.",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi kneels by the flower bed and carefully picks one yellow flower, with a happy, secret smile; Mama stands far back in the open garden door and has not seen it yet.",
        },
        {
          id: "fuerdich",
          text: "Tapsi runs to Mama and holds it out. “For you, Mama!”",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi runs across the lawn towards Mama, who stands in the open garden door, and holds out the one yellow flower to her with a big smile; Mama looks down, surprised.",
        },
        {
          id: "warm",
          text: "Mama's face lights up, and Tapsi's heart feels big and warm.",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "Mama kneels in the open garden door, holding the yellow flower, her face full of joy, and hugs Tapsi with her other arm; Tapsi beams, eyes shining.",
        },
      ],
    },
  ],
};
