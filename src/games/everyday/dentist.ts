import type { EverydayStory } from "./stories";

// „Tapsi at the Dentist“ (idea H-107, 16 December 2026): the second long story of some thirty pages (user feedback, 16
// December 2026), told step by step so that nothing at the real visit is new. At home Papa tells Tapsi what the dentist
// does and they play it through with the plush bunny and with Mama (Better Health Channel, AAPD) – there Tapsi learns the
// sign for „stop“, a paw in the air, which the real dentist keeps to as well. The dentist waits while Tapsi hides, rides
// the bunny up and down first, looks at Papa's teeth, then Tapsi sits on Papa's lap. The mouth stays shut at first, and
// that is fine; the step of Tapsi's own is opening it, wide as the crocodile in the waiting room. Nothing hurts and
// nothing is said about hurting, no drill is seen, nobody calls Tapsi brave or promises a treat for it; the new
// toothbrush comes for everyone. Honest: the mirror is cold, the varnish sticky. The dentist is a bear as every person in
// a role here, not the vixen the idea had in mind: the foxes are the family. Written English first (root CLAUDE.md),
// translated into every app language (`<language>.ts`).

/** „Tapsi at the Dentist“: from counting teeth in the bathroom, past playing it and the riding chair, to the crocodile's yawn. */
export const DENTIST: EverydayStory = {
  id: "zahnarzt",
  emoji: "🦷",
  sort: "arzt",
  cover: "krokodilmund",
  long: true,
  chapters: [
    {
      id: "zaehne",
      title: "So many teeth",
      pages: [
        {
          id: "putzen",
          text: "Every evening Papa brushes Tapsi's teeth. Brush, brush, at the top and at the bottom.",
          place: "bad",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening. Papa sits on the low wooden step in front of the bathtub with Tapsi in pyjamas standing between his knees, leaning back against him; he brushes Tapsi's teeth with a small red toothbrush; Tapsi holds the mouth open, a little white foam on the lips, calm and happy.",
        },
        {
          id: "zaehlen",
          text: "Tapsi opens wide. “So many teeth!” says Papa and counts: “One, two, three, four …”",
          place: "bad",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi in pyjamas stands on the round blue bath mat with the mouth wide open, showing a row of small white milk teeth; Papa kneels in front, bends down to look in and counts with one raised finger, smiling.",
        },
        {
          id: "erzaehlen",
          text: "“Tomorrow we're going to the dentist,” says Papa. “She looks after teeth. Yours and mine too.”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa sits in the big mustard-yellow armchair with Tapsi on his lap and tells something calmly, one finger pointing at his own teeth; Tapsi looks at his mouth with curiosity.",
        },
        {
          id: "fragen",
          text: "“What does she do there?” – “She looks into your mouth with a tiny mirror and counts your teeth.”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa sits in the big mustard-yellow armchair and holds a small teaspoon like a little mirror in front of his own open mouth to show how it is done; Tapsi stands in front of him on the rug and watches with big eyes, one paw on the own cheek.",
        },
      ],
    },
    {
      id: "spielen",
      title: "Playing dentist",
      pages: [
        {
          id: "hase",
          text: "Tapsi plays dentist. Bunny lies on the sofa. “Open wide, please, Bunny!”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "The plush bunny lies on its back on the green sofa, its head on a small pillow; Tapsi stands in front of the sofa, bends over it and holds a small teaspoon as a mirror, gentle and full of care; Papa sits on the rug beside the sofa and watches, smiling.",
        },
        {
          id: "lampe",
          text: "Tapsi shines the flashlight on Bunny. “Bunny! You haven't got any teeth at all!” Papa laughs.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "The plush bunny lies on its back on the green sofa; Tapsi shines a small yellow flashlight on its face and looks at Papa in surprise, laughing; Papa sits on the rug beside the sofa and laughs out loud, holding his tummy.",
        },
        {
          id: "pfoteheben",
          text: "“And if Bunny needs a break?” asks Papa. “Then Bunny lifts a paw, and I stop at once,” says Tapsi.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa kneels beside the green sofa and lifts one paw of the plush bunny, which lies there, straight up in the air; Tapsi stands in front of it and has stopped at once, both own paws held up and empty, with a proud, knowing smile.",
        },
        {
          id: "mama",
          text: "Now it's Mama's turn. She opens wide, and Tapsi counts: “One, two, five, ten!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama sits on the green sofa, leans back and holds her mouth wide open, showing white teeth, her eyes laughing; Tapsi kneels on the sofa beside her, looks in from close up and counts with one raised finger, very busy.",
        },
        {
          id: "abend",
          text: "In bed Tapsi's tummy feels a bit funny. “I'll be with you the whole time,” says Papa.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening, the small lamp is lit. Tapsi in pyjamas lies in the wooden bed under the blue blanket, hugging the plush bunny, one paw on the tummy, and looks up a little unsure; Papa sits on the edge of the bed and holds Tapsi's other paw, calm and loving.",
        },
      ],
    },
    {
      id: "warten",
      title: "In the waiting room",
      pages: [
        {
          id: "ankommen",
          text: "It smells of peppermint at the dentist's. And look: there sits a big wooden crocodile!",
          place: "zahnarzt_warten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa and Tapsi come in through the open door on the left, paw in paw; Tapsi carries the plush bunny under one arm, sniffs the air and points at the big green wooden toy crocodile on the rug, amazed.",
        },
        {
          id: "krokodil",
          text: "The crocodile's mouth is wide open. Tapsi counts its teeth, and Bunny looks right inside.",
          place: "zahnarzt_warten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi kneels on the rug in front of the big green wooden toy crocodile and touches one of its wooden teeth with a finger, counting; the plush bunny sits right in front of its open mouth; Papa sits on a chair behind them and watches, smiling.",
        },
        {
          id: "hallo",
          text: "A door opens. “Hello, Tapsi! Hello, Bunny!” says the dentist. “I'm happy you're here.”",
          place: "zahnarzt_warten",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "The dentist stands in the open door at the back on the right and waves with a warm smile; Tapsi, still on the rug beside the big green wooden toy crocodile, looks up at her and hugs the plush bunny; Papa gets up from his chair.",
        },
        {
          id: "verstecken",
          text: "Tapsi hides behind Papa's leg. The dentist crouches down and waits. Nobody is in a hurry.",
          place: "zahnarzt_warten",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Papa stands in the middle of the room; Tapsi hides behind his leg with the plush bunny in one arm, only half the face peeking out; the dentist crouches a few steps away, small and friendly, her paws resting on her knees, and waits patiently.",
        },
      ],
    },
    {
      id: "stuhl",
      title: "The chair that goes up and down",
      pages: [
        {
          id: "stuhl",
          text: "In the next room stands a very big chair. “It can go up and down,” says the dentist.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "The dentist stands beside the big empty dentist's chair and pats its seat invitingly; Tapsi stands in front of it, holding Papa's paw with one paw and the plush bunny with the other, and looks at the chair with big curious eyes.",
        },
        {
          id: "hasefaehrt",
          text: "Bunny goes first. Whirr, up! Whirr, down! Tapsi may press the button.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "The plush bunny sits alone on the big dentist's chair, which is raised high up; Tapsi stands beside the chair and presses a round button on its side with one finger, laughing up at the bunny; the dentist stands next to Tapsi and nods; Papa watches from behind, smiling.",
        },
        {
          id: "papazuerst",
          text: "Then Papa opens wide. The dentist looks at all his teeth, and Tapsi looks too.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Papa lies back in the big dentist's chair with his mouth wide open, quite relaxed; the dentist sits beside him on a stool and looks into his mouth with the tiny mouth mirror; Tapsi stands on tiptoe on the other side of the chair, the plush bunny under one arm, and looks in too.",
        },
        {
          id: "schoss",
          text: "Now it's Tapsi's turn. “Can I sit on Papa's lap?” – “Of course,” says the dentist.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Papa sits in the big dentist's chair and Tapsi sits on his lap, leaning back against his chest, the plush bunny in Tapsi's arms, both Papa's arms round Tapsi; the dentist sits beside them on a stool and smiles at Tapsi.",
        },
        {
          id: "fahren",
          text: "Whirr! Tapsi, Papa and Bunny ride up together. It tickles in the tummy.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "The big dentist's chair is raised high up with Papa in it and Tapsi on his lap, the plush bunny in Tapsi's arms; Tapsi laughs with both feet in the air; the dentist stands beside the chair, looks up at them and laughs along.",
        },
      ],
    },
    {
      id: "mund",
      title: "Open wide!",
      pages: [
        {
          id: "spiegel",
          text: "The dentist shows Tapsi her tiny mirror. Tapsi may touch it. It's a bit cold.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Tapsi sits on Papa's lap in the big dentist's chair, the plush bunny beside them, holds the tiny mouth mirror in one paw and looks at it closely from all sides, curious; the dentist sits on a stool in front of them and explains it.",
        },
        {
          id: "maske",
          text: "She puts on gloves and a mask. “I'm still smiling underneath,” she says. You can see it in her eyes.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "The dentist, sitting on her stool, now wears light-blue gloves and a light-blue face mask over nose and mouth, her eyes plainly smiling above it, and waves; Tapsi sits on Papa's lap in the big dentist's chair with the plush bunny, looks at her searchingly and begins to smile.",
        },
        {
          id: "zu",
          text: "But now Tapsi's mouth stays shut. Tightly shut. “That's fine,” says the dentist. “We have time.”",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Tapsi sits on Papa's lap in the big dentist's chair, the lips pressed tightly together and the cheeks puffed out, hugging the plush bunny; the dentist, in light-blue gloves, her mask pulled down under her chin, leans back on her stool with her paws in her lap, calm and friendly; Papa holds Tapsi gently and waits.",
        },
        {
          id: "krokodilmund",
          text: "Tapsi thinks of the crocodile. And then … aaaah! The mouth opens wide, really wide.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Close up: Tapsi sits on Papa's lap in the big dentist's chair and opens the mouth as wide as a crocodile, showing all the small white milk teeth, the eyes bright and full of mischief, the plush bunny in one arm; Papa looks over Tapsi's shoulder, delighted.",
        },
        {
          id: "eins",
          text: "The little mirror goes from tooth to tooth. “One, two, three, four …” counts the dentist.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Tapsi lies back against Papa on the big dentist's chair with the mouth wide open, calm; the dentist, in light-blue gloves and mask, bends over from her stool and looks at Tapsi's teeth with the tiny mouth mirror; the soft round lamp above shines on them.",
        },
        {
          id: "pause",
          text: "Tapsi lifts a paw. Stop! The dentist stops at once. Tapsi swallows and takes a deep breath.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Tapsi sits on Papa's lap in the big dentist's chair with one paw stretched straight up in the air and the mouth closed, sure and proud; the dentist, in light-blue gloves and mask, has leaned back at once and holds both her paws up, away from Tapsi, nodding; Papa nods too.",
        },
        {
          id: "weiter",
          text: "“Shall we go on?” Tapsi nods. Aaaah! “… eighteen, nineteen, twenty! All there!”",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Tapsi lies back against Papa on the big dentist's chair, the mouth wide open again, the eyes laughing; the dentist, in light-blue gloves and mask, holds the tiny mouth mirror in one paw and raises the other paw in joy over the last tooth; Papa beams.",
        },
      ],
    },
    {
      id: "fertig",
      title: "All done",
      pages: [
        {
          id: "lack",
          text: "With a tiny brush she paints something on the teeth. It makes them strong. It feels a bit sticky.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Tapsi sits on Papa's lap in the big dentist's chair with the teeth bared in a wide grin; the dentist, in light-blue gloves and mask, dabs something clear on a front tooth with a tiny soft brush; Tapsi looks down at the brush, curious, with a funny face.",
        },
        {
          id: "buerste",
          text: "All done! There's a box of toothbrushes. Tapsi picks one out: a yellow one.",
          place: "zahnarzt_zimmer",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Tapsi stands on the floor beside the big dentist's chair and proudly holds up a yellow toothbrush; the dentist, without mask and gloves, crouches in front and holds a small open box with a few toothbrushes in other colours; Papa stands behind Tapsi with the plush bunny in his paw.",
        },
        {
          id: "winken",
          text: "“See you next time, Tapsi!” Tapsi waves, and Bunny waves too. Bye-bye, crocodile!",
          place: "zahnarzt_warten",
          cast: ["tapsi", "papa_fuchs", "zahnaerztin"],
          picture:
            "Papa and Tapsi stand at the open door on the left, ready to go; Tapsi waves with the yellow toothbrush in one paw and lifts the plush bunny's paw with the other; the dentist stands beside the big green wooden toy crocodile and waves back.",
        },
        {
          id: "selbst",
          text: "In the evening Tapsi brushes first, and then Papa. The new toothbrush goes brush, brush.",
          place: "bad",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening. Tapsi in pyjamas stands on the round blue bath mat and brushes the own teeth with the yellow toothbrush, a little white foam round the mouth, very busy and happy; Papa sits on the low wooden step beside Tapsi and waits for his turn, smiling.",
        },
        {
          id: "gaehnen",
          text: "“Open wide like a crocodile, Bunny!” whispers Tapsi in bed. Aaaah … And out comes a great big yawn.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Night, the small lamp glows softly. Tapsi in pyjamas lies in the wooden bed under the blue blanket, the plush bunny in one arm, and yawns with the mouth wide open like a crocodile and the eyes closed; Papa tucks the blanket in and has to yawn too.",
        },
      ],
    },
  ],
};
