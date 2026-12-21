import type { EverydayStory } from "./stories";

// „Ouch, My Knee!“ (idea U-33, 8 December 2026): Tapsi runs too fast in the park, trips and scrapes a knee – a little
// blood, a fright, tears. Papa Fox comforts first („You fell. That hurts.“) and just holds Tapsi until the crying gets
// quieter; at home he says beforehand that the water will sting for a moment, Tapsi picks the star patch and gives the
// bunny a sticker star too, and a few days later they peel the patch off together, slowly, counting. Comfort first, then
// care; say honestly what stings. What a parent must know about a fall on the head belongs on the parents' page (U-25),
// written from a health body read first – never in the story or its search text. Written English first (root
// CLAUDE.md), translated into every app language. The park, Tapsi's living room and room, the garden.
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had and
// its one trouble, the fall and the fright it leaves. Papa carries Tapsi home and counts with Tapsi while he dabs the
// knee once more – Tapsi's own step, „One, two, three!“. The next morning Tapsi tells Bruno at the Kita what happened and
// stays by the sandpit; in the afternoon, on the same path in the park, Tapsi won't run, Papa says the fright out loud,
// and they walk slowly until Tapsi dares three steps by the bench. After the crust, Tapsi trips on the lawn once more –
// no scrape, only a fright, and Tapsi says so. At last Bruno falls at the Kita, and Tapsi kneels beside him, says what
// Papa said, holds his paw and counts with him while Mia puts on his patch. The Kita's garden is the one of „First Day
// at Kita“, with Bruno and Mia.

/** „Ouch, My Knee!“: from the fall in the park over comfort, washing and a patch to the crust days later. */
export const SCRAPED_KNEE: EverydayStory = {
  id: "knie",
  emoji: "🩹",
  sort: "arzt",
  cover: "halten",
  long: true,
  chapters: [
    {
      id: "fallen",
      title: "The fall",
      pages: [
        {
          id: "rennen",
          text: "Tapsi runs along the path in the park, faster and faster.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Tapsi runs along the gravel path with big happy strides, ears flying in the wind; Papa walks behind on the path, smiling.",
        },
        {
          id: "stolpern",
          text: "Oops! Tapsi trips and falls down on the path.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Tapsi has tripped and lands on hands and knees on the gravel path with a surprised face; a few steps behind, Papa starts to hurry over.",
        },
        {
          id: "weinen",
          text: "The knee is red and stings. A little bit of blood! Tapsi gets a fright and cries.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi sits on the gravel path holding one knee and cries with big tears; there is a small scrape on the knee; Papa is just crouching down beside Tapsi.",
        },
      ],
    },
    {
      id: "trost",
      title: "Comfort first",
      pages: [
        {
          id: "halten",
          text: "Papa kneels down. “You fell. That hurts.” He holds Tapsi close.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Papa kneels on the gravel path and holds Tapsi close in his arms; Tapsi cries against his shoulder; Papa's face is calm and loving.",
        },
        {
          id: "ruhig",
          text: "Papa just holds Tapsi until the crying gets quieter.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa sits on the wooden bench beside the path with Tapsi on his lap; Tapsi sniffs, the tears almost gone, leaning against Papa; Papa strokes Tapsi's back.",
        },
        {
          id: "tragen",
          text: "Papa carries Tapsi home on his back. The knee still stings a little.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa walks along the gravel path towards the park gate, carrying Tapsi piggyback; Tapsi holds on round his neck, cheek on his shoulder, a small scrape on one knee, the face tired but calmer.",
        },
      ],
    },
    {
      id: "pflaster",
      title: "Washing and a patch",
      pages: [
        {
          id: "waschen",
          text: "At home Papa says: “The water stings for a moment.” It does – and then it stops.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi sits on the green sofa with one leg stretched out; Papa kneels in front of the sofa and gently dabs the scrape on Tapsi's knee with a wet cloth from the bowl of water on the rug; Tapsi scrunches up the face for a moment.",
        },
        {
          id: "zaehlen",
          text: "Papa dabs once more, and Tapsi counts: “One, two, three!” Then it's done.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi sits on the green sofa with one leg stretched out and counts on the fingers of one paw, concentrating; Papa kneels in front of the sofa and dabs the scrape on the knee a last time with a wet cloth from the bowl of water on the rug.",
        },
        {
          id: "aussuchen",
          text: "Tapsi picks a patch from the tin – the one with yellow stars!",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Papa holds out the open patch tin; Tapsi on the green sofa reaches into it and picks out one star patch with a happy face.",
        },
        {
          id: "kleben",
          text: "Tapsi sticks it on the knee, and the bunny gets a sticker star too.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi on the green sofa presses the star patch onto the knee and smiles; the plush bunny sits beside Tapsi with a yellow sticker star on its knee; Papa kneels in front of the sofa and smiles.",
        },
      ],
    },
    {
      id: "kita",
      title: "Telling Bruno",
      pages: [
        {
          id: "zeigen",
          text: "The next morning at the Kita, Tapsi shows Bruno the star patch.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Morning in the Kita's garden. Tapsi stands on the lawn beside the sandpit and points proudly at the star patch on one knee; Bruno bends down and looks at it with big eyes; Mia sits on the sandpit's edge and watches kindly.",
        },
        {
          id: "erzaehlen",
          text: "“I fell in the park. It hurt, and there was blood. Papa held me.”",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Tapsi and Bruno sit side by side on the sandpit's wooden edge; Tapsi tells the story with both paws, showing how the fall went; Bruno listens closely; Mia sits a little further along the edge and listens too.",
        },
        {
          id: "bruno",
          text: "Bruno looks closely. “Does it still hurt?” – “Only a tiny bit,” says Tapsi.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Bruno crouches in front of Tapsi on the sandpit's edge and looks closely at the star patch on Tapsi's knee; Tapsi shows a tiny gap between two claws; Mia smiles from the other end of the sandpit.",
        },
        {
          id: "zuschauen",
          text: "Bruno runs across the grass. Today Tapsi stays by the sandbox and digs.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Bruno runs across the lawn towards the small slide, laughing; Tapsi sits in the sandpit with a small spade and digs, glancing after Bruno, the star patch on one knee; Mia sits on the sandpit's edge beside Tapsi.",
        },
      ],
    },
    {
      id: "angst",
      title: "Not so fast",
      pages: [
        {
          id: "wiederpark",
          text: "In the afternoon, Tapsi and Papa are back in the park, on the same path.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Afternoon in the park. Tapsi and Papa walk onto the gravel path side by side; Tapsi has the star patch on one knee and looks along the path; Papa walks beside Tapsi, relaxed.",
        },
        {
          id: "stehen",
          text: "Tapsi stops. “I don't want to run. I'll fall again.”",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi stands still on the gravel path with both feet together and looks down at the path, worried, the star patch on one knee; Papa has stopped a step ahead and turns round to Tapsi.",
        },
        {
          id: "verstehen",
          text: "Papa crouches down. “You fell here, and it hurt. That gave you a big scare.”",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa crouches on the gravel path in front of Tapsi at Tapsi's height, one paw on Tapsi's arm, and speaks gently; Tapsi listens and nods slowly, the star patch on one knee.",
        },
        {
          id: "gehen",
          text: "So they walk slowly, paw in paw. Tapsi watches the path very carefully.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi and Papa walk slowly along the gravel path paw in paw; Tapsi looks carefully at the path in front of the feet; Papa walks at Tapsi's pace and looks down at Tapsi warmly.",
        },
        {
          id: "drei",
          text: "By the bench, Tapsi runs three steps – one, two, three – and stops. Tapsi laughs.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Near the wooden bench Tapsi has just run three small steps ahead on the gravel path and stops, laughing, arms out; Papa follows a few steps behind and laughs too.",
        },
      ],
    },
    {
      id: "kruste",
      title: "A few days later",
      pages: [
        {
          id: "schauen",
          text: "A few days later there is a little crust under the patch. The knee is healing.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Morning light; Tapsi in pyjamas sits on the edge of the bed and peeks under the lifted edge of the star patch on the knee with a curious face; Papa sits beside Tapsi and looks too.",
        },
        {
          id: "abziehen",
          text: "Together they peel the patch off, slowly, and count: “One, two, three!”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Morning light; Tapsi in pyjamas and Papa sit on the edge of the bed and slowly peel the star patch off Tapsi's knee together, both counting; under it is only a small dry brown crust.",
        },
        {
          id: "wieder",
          text: "And then Tapsi runs again – a little slower round the corners.",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi runs across the lawn, laughing, carefully slowing down to go round the tree; Papa stands in the open garden door and watches, smiling.",
        },
      ],
    },
    {
      id: "plumps",
      title: "Plop!",
      pages: [
        {
          id: "plumps",
          text: "Another day, Tapsi trips on the lawn – plop! – and sits in the grass.",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi sits on the lawn with a surprised face, having just tripped and plopped down on the bottom in the soft grass; Papa comes out of the open garden door towards Tapsi.",
        },
        {
          id: "nichts",
          text: "Tapsi looks at both knees. No scrape. Just a scare.",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Tapsi sits on the lawn and looks closely at both knees, which are clean and whole; Papa crouches beside Tapsi and looks too, calm.",
        },
        {
          id: "sagen",
          text: "“I fell,” Tapsi tells Papa. “That gave me a scare.” Papa holds Tapsi for a moment.",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Papa kneels on the lawn and holds Tapsi in a short hug; Tapsi says something into his shoulder, already calm again.",
        },
      ],
    },
    {
      id: "troesten",
      title: "Tapsi comforts Bruno",
      pages: [
        {
          id: "faellt",
          text: "At the Kita, Bruno trips by the sandbox. “Ouch!” Bruno cries.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "In the Kita's garden Bruno sits on the lawn beside the sandpit, holding one knee and crying, a small scrape on his knee; Tapsi stands in the sandpit and looks over at him; Mia gets up from the sandpit's edge on the far side.",
        },
        {
          id: "knien",
          text: "Tapsi kneels down beside Bruno. “You fell. That hurts.”",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Tapsi kneels on the lawn beside Bruno and lays a paw on his arm, looking at him kindly and seriously; Bruno cries, holding his knee with the small scrape; Mia hurries over from the sandpit behind them.",
        },
        {
          id: "halten2",
          text: "Tapsi holds Bruno's paw until Mia comes, and stays close.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Tapsi sits close beside Bruno on the lawn and holds his paw; Bruno sniffs, calmer; Mia kneels down in front of them and looks at Bruno's knee with the small scrape.",
        },
        {
          id: "zaehlen2",
          text: "Mia puts a patch on Bruno's knee, and Tapsi counts with him: “One, two, three!”",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Mia kneels in front of Bruno and puts a small plain blue patch on his knee; Tapsi sits beside Bruno and counts on the fingers of one paw; Bruno counts along, the tears drying.",
        },
        {
          id: "rennen2",
          text: "Then the two of them run again – a little slower round the corners.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Tapsi and Bruno run across the lawn side by side, laughing, slowing down carefully to go round the big tree; Bruno has a small blue patch on his knee; Mia sits on the sandpit's edge and watches, smiling.",
        },
      ],
    },
  ],
};
