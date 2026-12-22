import type { EverydayStory } from "./stories";

// „Little Claws“ (idea U-17, 8 December 2026): after the bath Tapsi's claws are soft and long, and Tapsi doesn't want
// the scissors. Mama says they will go slowly; first the bunny has its turn (Mama only pretends), then Tapsi counts
// every claw that is snipped and rubs them smooth with the little file alone – one paw today, and the next evening
// Tapsi holds out the other one unasked. Cut after the bath, a nail or two a day is enough. Written
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`), in Tapsi's room from the
// Schnullerfee (`pictures.ts`). Its sun-cream pages were a story of their own from 21 December 2026 („Sunscreen Dots“,
// `sunCream.ts`; user feedback: one story, one trouble). Made long on 21 December 2026 (user request: every everyday
// story about thirty pages), all about claws: the toes with Papa in the bathroom, an evening the scissors go too close
// and Tapsi wants only the file, weeks later a scratch on Mama's arm that shows the claws are long again, and Tapsi
// pretending on Mama first before counting and filing alone. The new rooms (bathroom, living room) are the foxes' own,
// drawn from the chapter books like the bedroom; the eight old pages stay as they were.

/** „Little Claws“: from „No scissors!“, past the bunny's turn and counting, to the other paw the next evening. */
export const CLAWS: EverydayStory = {
  id: "krallen",
  emoji: "✂️",
  sort: "alltag",
  cover: "zaehlen",
  long: true,
  chapters: [
    {
      id: "lang",
      title: "Long claws",
      pages: [
        {
          id: "lang",
          text: "After the bath, Tapsi's claws are soft – and long. They catch on everything.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening: Tapsi in pyjamas sits on the bed and looks at the long little claws on one paw, which have caught on a thread of the blue blanket; Mama sits beside Tapsi with a small pair of round-tipped children's nail scissors and a nail file on her lap.",
        },
        {
          id: "nein",
          text: "Tapsi hides both paws. “No scissors!” Mama nods: “We'll go very slowly.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the bed and hides both paws behind the back, shaking the head; Mama sits beside Tapsi, calm and understanding, the little nail scissors resting on her open paw, not reaching for Tapsi.",
        },
      ],
    },
    {
      id: "hase",
      title: "The bunny goes first",
      pages: [
        {
          id: "hase",
          text: "First it's the bunny's turn. Snip, snip – Mama only pretends.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama holds the plush bunny's paw and pretends to snip with the little nail scissors, closed, never touching it; Tapsi in pyjamas sits beside her, leaning in and watching closely, starting to giggle.",
        },
        {
          id: "dran",
          text: "Now Tapsi holds out one paw. “Your turn, Mama.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on Mama's lap on the bed and holds out one paw towards her, a little unsure but ready, the plush bunny tucked under the other arm; Mama holds the little nail scissors and smiles warmly.",
        },
      ],
    },
    {
      id: "zaehlen",
      title: "Counting the claws",
      pages: [
        {
          id: "zaehlen",
          text: "Snip! “One!” Snip! “Two!” Tapsi counts every single claw.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on Mama's lap, one paw held gently in Mama's paw while she snips the tip of a claw with the little nail scissors; Tapsi watches closely and counts out loud, holding up two fingers of the other paw.",
        },
        {
          id: "feile",
          text: "Then Tapsi rubs them smooth with the little file. Shh, shh.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the bed and rubs the claws of one paw with a little nail file all alone, concentrating hard, tongue peeking out; Mama sits beside Tapsi and watches proudly.",
        },
      ],
    },
    {
      id: "andere",
      title: "One paw at a time",
      pages: [
        {
          id: "morgen",
          text: "One paw today, the other one tomorrow. Tapsi strokes the bunny: so soft!",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas lies in bed under the blue blanket and strokes the plush bunny's ears with a smooth paw, happy and sleepy; Mama tucks the blanket in, the nail scissors and file put away on the night table.",
        },
        {
          id: "andere",
          text: "The next evening, Tapsi holds out the other paw without being asked. Snip! “One!”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Next evening: Tapsi in pyjamas sits on Mama's lap on the bed and holds out the other paw all on Tapsi's own, smiling and confident, the plush bunny beside them; Mama snips the tip of a claw with the little nail scissors.",
        },
      ],
    },
    {
      id: "zehen",
      title: "Tickly toes",
      pages: [
        {
          id: "zehen",
          text: "On Saturday, after the bath, Tapsi looks at the toes. The claws there are long too.",
          place: "bad",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Saturday evening after the bath: Tapsi in pyjamas, the fur still a little damp, sits on the low wooden step in front of the tub and looks at the long little claws on the toes of one bare foot; Papa kneels on the round blue bath mat beside Tapsi, the little nail scissors and the nail file in his hand.",
        },
        {
          id: "kitzeln",
          text: "Papa touches one toe. Tapsi squeals and pulls the foot away. “That tickles!”",
          place: "bad",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa, kneeling on the round blue bath mat, gently touches one of Tapsi's toes; Tapsi in pyjamas, sitting on the low wooden step, squeals with laughter and pulls the foot up and away; Papa laughs too, the little nail scissors lying on the bath mat beside him, not in his hand.",
        },
        {
          id: "hasezeh",
          text: "So the bunny goes first again. Snip, snip at its foot – Papa only pretends.",
          place: "bad",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa, kneeling on the round blue bath mat, holds the plush bunny's foot and pretends to snip at it with the little nail scissors, closed, never touching it; Tapsi in pyjamas sits on the low wooden step beside him and giggles.",
        },
        {
          id: "stillhalten",
          text: "Then Tapsi puts one foot flat on Papa's knee and holds very still. Snip!",
          place: "bad",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi in pyjamas sits on the low wooden step and rests one bare foot flat on Papa's knee, holding very still, the plush bunny hugged tight; Papa, kneeling on the bath mat, carefully snips the tip of one toe claw with the little nail scissors.",
        },
        {
          id: "fuenf",
          text: "“One, two, three, four, five!” Five little toes, five short claws.",
          place: "bad",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi in pyjamas sits on the low wooden step and holds up one paw with all five fingers spread, counting out loud and beaming; Papa, kneeling on the bath mat, gently holds Tapsi's bare foot with its five short toe claws and smiles.",
        },
        {
          id: "fuss",
          text: "Tapsi wiggles all the toes. Nothing catches any more.",
          place: "bad",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi in pyjamas stands on the round blue bath mat and wiggles all the toes of both bare feet, looking down at them happily; Papa kneels beside Tapsi and puts the little nail scissors and the nail file on the low wooden shelf.",
        },
      ],
    },
    {
      id: "autsch",
      title: "Ouch!",
      pages: [
        {
          id: "autsch",
          text: "Another evening, Mama snips a little too close. “Ouch!” Tapsi pulls the paw back.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Another evening: Tapsi in pyjamas sits on Mama's lap on the bed and pulls one paw back to the chest, startled, the mouth open in an “ouch”; Mama has stopped at once and holds the little nail scissors away from Tapsi, worried and caring.",
        },
        {
          id: "weinen",
          text: "Tapsi cries. Mama puts the scissors down. “I'm sorry. That hurt.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas cries on Mama's lap on the bed, holding the hurt paw close; Mama hugs Tapsi with one arm and looks at Tapsi kindly, the little nail scissors put away on the night table.",
        },
        {
          id: "pusten",
          text: "Mama blows gently on the paw. Soon it feels better.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture: "Mama, sitting on the bed, holds Tapsi's paw up and blows on it gently; Tapsi in pyjamas sits on her lap, the tears drying, watching her.",
        },
        {
          id: "nie",
          text: "“No more snipping! Never ever!” Tapsi hides both paws under the blanket.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits in bed with the blue blanket pulled up to the chest and both paws pushed deep under it – no paw, finger or claw of Tapsi's shows anywhere – frowning firmly; Mama sits on the edge of the bed, calm and patient, nothing in her paws.",
        },
        {
          id: "nurfeile",
          text: "Mama nods. “Then just the file tonight.” Tapsi files alone. Shh, shh.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits in bed, the blue blanket over the legs, and rubs the claws of one paw with the little nail file all alone, calm again; Mama sits on the edge of the bed and watches, the little nail scissors lying on the night table.",
        },
        {
          id: "langsam",
          text: "Two evenings later, the bunny goes first. Then Tapsi holds out one paw: “But slowly!”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Another evening: Tapsi in pyjamas sits on Mama's lap on the bed and holds the plush bunny out to her first, the other paw already held out a little; Mama holds the little nail scissors and nods, smiling gently.",
        },
      ],
    },
    {
      id: "kratzen",
      title: "Long again",
      pages: [
        {
          id: "toben",
          text: "Weeks go by. One afternoon, Tapsi and Mama romp on the sofa.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture: "Afternoon: Tapsi and Mama romp on the green sofa, laughing, Mama leaning back into the cushions and Tapsi climbing onto her, playful.",
        },
        {
          id: "kratzer",
          text: "Oops! Tapsi's claw scratches Mama's arm. There's a thin red line.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "A close-up, framed tight like a photo taken from an arm's length away, so the room is only a blur of green sofa behind: across the middle of the picture lies Mama's forearm, her yellow sleeve pushed up to the elbow, and on the bare orange fur of the inside of the arm runs one long bright-red scratch line from wrist to elbow, as thick as a pencil line, the biggest and clearest thing in the picture; at the top right Mama's face looks down at it, a little surprised; at the left Tapsi's face and one front paw, the claws out, startled, the mouth open in an \"oops\"; Tapsi's paw has just slipped off the arm and is in the air beside it, not holding it.",
        },
        {
          id: "pustet",
          text: "Tapsi blows on Mama's arm, just as Mama did. “Better?” “Better.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "A close-up, framed tight like a photo taken from an arm's length away, so the room is only a blur of green sofa behind: across the middle of the picture lies Mama's forearm, her yellow sleeve pushed up to the elbow, with its one long bright-red scratch line on the bare orange fur; Tapsi's head bends right down over it from the left, so close that Tapsi's muzzle is a finger's width above the scratch, cheeks blown up big and round like two balloons, lips pushed into a small tight O, and three small curved puff lines float from the lips onto the scratch – the blowing is the biggest thing in the picture; at the top right Mama's face looks down and smiles warmly; Tapsi's paws rest on the sofa cushion, not on Mama's lap.",
        },
        {
          id: "schon",
          text: "Tapsi looks at both paws. “My claws are long again!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi sits on the green sofa and holds both paws up close, looking at the long little claws in surprise; Mama sits beside Tapsi and looks at them too.",
        },
        {
          id: "holen",
          text: "Mama fetches the little scissors. Tapsi fetches the little file.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture: "Mama comes back to the green sofa holding the little nail scissors; Tapsi walks beside her holding the little nail file, eager.",
        },
      ],
    },
    {
      id: "mama",
      title: "Mama first",
      pages: [
        {
          id: "mama",
          text: "“Mama first!” Tapsi holds Mama's paw and pretends with two fingers: snip, snip.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama sits on the green sofa with Tapsi on her lap; Tapsi holds Mama's paw and pretends to snip her claws with two fingers, grinning; Mama plays along and laughs, the little nail scissors and the nail file lying on the sofa cushion beside them.",
        },
        {
          id: "zaehlt",
          text: "Now Mama snips, and Tapsi counts: “One! Two! Three! Four! Five!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi sits on Mama's lap on the green sofa, one paw held gently in Mama's paw while she snips the tip of a claw with the little nail scissors; Tapsi counts out loud, holding up the fingers of the other paw.",
        },
        {
          id: "feilen",
          text: "Then Tapsi files them smooth, all alone, and strokes Mama's arm. So soft!",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi sits on the green sofa beside Mama and strokes her forearm softly with a smooth paw, the little nail file in the other paw; Mama, the scratch on her arm only a faint line now, smiles proudly.",
        },
        {
          id: "gutenacht",
          text: "At bedtime, Tapsi shows Papa both paws. “All short. I counted!”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening: Tapsi in pyjamas sits in bed under the blue blanket and holds up both paws to show the short, smooth claws, proud and happy; Papa sits on the edge of the bed and looks, delighted, the plush bunny beside the pillow.",
        },
      ],
    },
  ],
};
