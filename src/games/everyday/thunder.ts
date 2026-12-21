import type { EverydayStory } from "./stories";

// „Boom Goes the Sky“ (idea U-14, 8 December 2026): a thunderstorm comes while Tapsi plays in the living room, and the
// first boom is a fright. Mama takes it seriously and says it simply and truly: „It's loud, but we are safe inside.“
// Tapsi holds both ears shut, they count together between flash and boom and find the storm moving away, build a cave
// of the sofa blanket between armchair and sofa, and when the thunder grows quiet a rainbow stands over the garden.
// Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Every page is in
// Tapsi's living room from „Abstillen“ (`pictures.ts`), its window showing the storm in the garden. The New Year's
// version with fireworks is an idea of its own (U-29).
//
// Made long on 21 December 2026 (user request: every read-aloud story some thirty pages), keeping all ten pages from
// before as they were: the same trouble, thunder, over several days and places. After the rainbow Tapsi stamps in the
// wet garden; the next day Tapsi asks honestly whether the storm comes back („Some day. Storms come and go.“), they
// play storm to practise holding the ears, pack a storm basket, and Tapsi tells the bunny Mama's words. Then the
// hardest moment: a storm wakes Tapsi at night, alone in the dark, and Mama and Papa Fox come at once; held, with the
// ears shut, the basket's flashlight and counting quietly, Tapsi falls asleep while it rains. At last, at Bruno's home,
// a storm frightens Bruno, and Tapsi passes on what helps: the paw, Mama's words, the ears, counting, a blanket cave.

/** „Boom Goes the Sky“: from the first boom, past holding the ears and counting, to a blanket cave and a rainbow. */
export const THUNDER: EverydayStory = {
  id: "gewitter",
  emoji: "⛈️",
  sort: "angst",
  cover: "mama",
  long: true,
  chapters: [
    {
      id: "gewitter",
      title: "The storm comes",
      pages: [
        {
          id: "dunkel",
          text: "Tapsi is playing on the rug. Outside, the sky turns dark and grey.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi kneels on the round rug and plays with a small toy car; through the window at the back the sky over the garden is dark grey with heavy clouds and the trees bend in the wind; Mama sits on the green sofa reading. The room's lamp is on, warm.",
        },
        {
          id: "blitz",
          text: "Flash! A bright light at the window. Then: BOOM! Tapsi jumps with fright.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "A bright white flash of lightning lights up the dark garden behind the window; Tapsi on the rug jumps with fright, ears flat, eyes wide, the toy car dropped; Mama on the green sofa looks up.",
        },
        {
          id: "mama",
          text: "Tapsi runs to Mama. “It's very loud. But we are safe in here,” says Mama.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi has run to the green sofa and clings to Mama, frightened, face pressed against her; Mama holds Tapsi close in both arms and speaks calmly, her face warm and steady; rain streams down the window behind.",
        },
      ],
    },
    {
      id: "laut",
      title: "Loud, but safe",
      pages: [
        {
          id: "ohren",
          text: "Tapsi holds both ears shut. Mama holds Tapsi tight.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi sits on Mama's lap on the green sofa, pressing both paws over the ears, eyes squeezed shut; Mama wraps her arms around Tapsi and rests her cheek on Tapsi's head; rain on the window.",
        },
        {
          id: "erklaeren",
          text: "“Thunder is the noise lightning makes. It's loud, but it can't come in.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi sits on Mama's lap on the green sofa and peeks at the rainy window, paws lowered a little from the ears, listening; Mama points calmly at the window and explains, her face gentle.",
        },
      ],
    },
    {
      id: "zaehlen",
      title: "Counting the storm",
      pages: [
        {
          id: "zaehlen",
          text: "Flash! Tapsi and Mama count together: one, two, three, four … BOOM!",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "A flash of lightning far away over the garden in the window; Tapsi on Mama's lap holds up four fingers, counting with a concentrated face; Mama counts along on her own fingers.",
        },
        {
          id: "weiter",
          text: "Next time they count to seven. “The storm is moving away,” says Mama.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi on Mama's lap on the green sofa holds up both paws with seven fingers, proud and a little braver; Mama smiles; through the window the lightning is only a faint glow far away, the rain lighter.",
        },
      ],
    },
    {
      id: "hoehle",
      title: "A blanket cave",
      pages: [
        {
          id: "hoehle",
          text: "Tapsi and Mama build a cave: the big blanket goes from the armchair to the sofa.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama spreads the big blanket from the back of the mustard-yellow armchair across to the green sofa so it forms a roof over the rug; Tapsi helps tug one corner of the blanket, busy and eager.",
        },
        {
          id: "drinnen",
          text: "Inside the cave they cuddle with the bunny. The rain goes pitter-patter.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Under the blanket stretched from the armchair to the sofa, Tapsi and Mama lie cosily on the rug in the soft half-light of the cave, Tapsi hugging the plush bunny, calm and safe; drops on the window behind.",
        },
      ],
    },
    {
      id: "regenbogen",
      title: "The rainbow",
      pages: [
        {
          id: "regenbogen",
          text: "The thunder grows quiet, and then it stops. Tapsi peeks out: a rainbow!",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi crawls out from under the blanket between the armchair and the sofa and points at the window with delight, the plush bunny under one arm; outside the sun shines over the wet garden and a big rainbow arches in the sky; Mama peeks out of the blanket cave behind Tapsi and smiles.",
        },
        {
          id: "nass",
          text: "After the storm the garden smells of rain. Tapsi stamps in the wet grass: splash!",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "Fresh light after the rain, the grass shining wet and drops on the flowers; Tapsi stamps in the wet grass with both feet, laughing, little drops flying up; Mama stands by the open garden door and smiles; a faint rainbow fades in the blue sky.",
        },
      ],
    },
    {
      id: "bereit",
      title: "Ready for the next storm",
      pages: [
        {
          id: "frage",
          text: "The next day Tapsi asks: “Will the storm come back?” “Some day,” says Mama. “Storms come and go.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Calm daylight, the garden green and sunny through the window; Tapsi stands in front of the green sofa and looks up at Mama with a serious, asking face; Mama sits on the sofa, leaning towards Tapsi, and answers honestly and warmly.",
        },
        {
          id: "ueben",
          text: "They play storm: Mama claps – BOOM! Tapsi holds both ears shut and giggles.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Calm daylight; Mama kneels on the round rug and claps her paws together loudly, pretending to be thunder, with a playful face; Tapsi stands in front of her pressing both paws over the ears and giggling.",
        },
        {
          id: "korb",
          text: "Tapsi packs a storm basket: a flashlight, a picture book and the big blanket.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Calm daylight; Tapsi kneels on the round rug packing a small round wicker basket, concentrating and proud: a small yellow flashlight and a folded light-green blanket are already in it, and Tapsi puts in the picture book Mama hands over; Mama sits on the rug beside Tapsi.",
        },
        {
          id: "hase",
          text: "Tapsi tells the plush bunny: “It's loud, but we are safe in here.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Calm daylight; Tapsi sits in the mustard-yellow armchair holding the plush bunny up in front of the face and talking to it seriously and kindly, like a grown-up comforting a child; the small round wicker basket stands on the rug; Mama on the green sofa watches and smiles.",
        },
      ],
    },
    {
      id: "nacht",
      title: "A storm at night",
      pages: [
        {
          id: "weckt",
          text: "One night a storm wakes Tapsi. FLASH! The whole room is bright for a moment.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "Night; a bright white flash of lightning outside the big window lights up the whole bedroom for a moment; Tapsi in pyjamas sits up in bed with wide eyes, clutching the blue blanket; rain streams down the window; nobody else is in the room.",
        },
        {
          id: "boom",
          text: "BOOM! Tapsi sits up, shaking, and cries: “Mama! Papa!”",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "Night, the room dark again but for the small lamp on the night table, which Tapsi has switched on; Tapsi in pyjamas sits in bed, shaking, ears flat, calling out loudly with tears in the eyes; rain on the window; nobody else is in the room.",
        },
        {
          id: "kommen",
          text: "Mama and Papa come at once. “It's too loud!” sobs Tapsi.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Night, the small lamp on the night table glowing warm; Mama and Papa have just come through the door and hurry to the bed; Tapsi in pyjamas sits in bed sobbing and reaches out both arms to them; rain on the window.",
        },
        {
          id: "halten",
          text: "Papa holds Tapsi tight, and Tapsi holds both ears shut. “Loud, but safe. We're here.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Night, the small lamp glowing warm; Papa sits on the edge of the bed holding Tapsi in pyjamas close on his lap; Tapsi presses both paws over the ears, eyes squeezed shut; Mama sits beside them, one paw on Tapsi's back, speaking calmly; rain on the window.",
        },
        {
          id: "korb_nacht",
          text: "Mama brings the storm basket. Tapsi takes out the flashlight and switches it on.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Night, the small lamp glowing warm; Mama holds the small round wicker basket holding a small yellow flashlight, a picture book and a folded light-green blanket beside the bed; Tapsi in pyjamas on Papa's lap has taken out the small yellow flashlight and switches it on, a little round beam on the blanket; Papa smiles down at Tapsi.",
        },
        {
          id: "zaehlen_nacht",
          text: "FLASH! They count quietly together: one, two, three, four, five … boom. Softer now.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Night, the small lamp glowing warm; a faint flash of lightning far away outside the window; Tapsi in pyjamas sits between Mama and Papa on the bed, holding the yellow flashlight and counting with a calm, concentrated face; Mama and Papa count along quietly.",
        },
        {
          id: "schlafen",
          text: "Mama and Papa stay until Tapsi falls asleep. The rain goes pitter-patter.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Night, only the small lamp glowing softly; Tapsi in pyjamas sleeps peacefully in bed under the blue blanket, the yellow flashlight switched off beside the pillow; Mama and Papa sit quietly beside the bed; gentle rain on the window, no lightning.",
        },
      ],
    },
    {
      id: "bruno",
      title: "Tapsi helps Bruno",
      pages: [
        {
          id: "besuch",
          text: "One afternoon Tapsi plays at Bruno's house. Outside, the sky turns dark.",
          place: "zuhause",
          cast: ["tapsi", "bruno", "mama_baer"],
          picture:
            "Afternoon; Tapsi and Bruno kneel on the green rug building a tower of wooden blocks; through the window the sky has turned dark grey with heavy clouds and the trees bend in the wind; Mama Bear sits on the light-brown sofa reading.",
        },
        {
          id: "blitz_bruno",
          text: "FLASH! BOOM! Bruno jumps with fright and starts to cry.",
          place: "zuhause",
          cast: ["tapsi", "bruno", "mama_baer"],
          picture:
            "A bright white flash of lightning lights up the window; Bruno on the green rug jumps with fright and starts to cry, the block tower toppling; Tapsi beside him looks up, startled but steady; Mama Bear on the light-brown sofa looks up.",
        },
        {
          id: "pfote",
          text: "Tapsi takes Bruno's paw. “It's loud, but we are safe in here.”",
          place: "zuhause",
          cast: ["tapsi", "bruno", "mama_baer"],
          picture:
            "Rain streaming down the window; Tapsi kneels beside crying Bruno on the green rug and holds his paw in both paws, speaking to him kindly and seriously; Mama Bear has come over and kneels behind them, listening warmly.",
        },
        {
          id: "ohren_bruno",
          text: "“Hold your ears like this!” Tapsi shows him, and Bruno does it too.",
          place: "zuhause",
          cast: ["tapsi", "bruno", "mama_baer"],
          picture:
            "Rain on the window; Tapsi and Bruno sit facing each other on the green rug, both pressing their paws over their ears, Tapsi showing how and Bruno copying, his tears drying; Mama Bear sits close behind Bruno.",
        },
        {
          id: "zaehlen_bruno",
          text: "FLASH! They count together up to six … boom. “It's moving away!” says Tapsi.",
          place: "zuhause",
          cast: ["tapsi", "bruno", "mama_baer"],
          picture:
            "A faint flash of lightning far away in the window; Tapsi and Bruno sit side by side on the green rug counting on their fingers, Tapsi with a sure face and Bruno following eagerly; Mama Bear counts along and smiles.",
        },
        {
          id: "hoehle_bruno",
          text: "Bruno's mama brings a big blanket, and they build a cave by the sofa.",
          place: "zuhause",
          cast: ["tapsi", "bruno", "mama_baer"],
          picture:
            "Rain on the window; Mama Bear spreads a big soft yellow blanket from the back of the light-brown sofa across to the low shelf so it forms a roof over the green rug; Tapsi and Bruno help tug its corners, busy and happy.",
        },
        {
          id: "lieber",
          text: "The rain grows quiet. Bruno peeks out of the cave and smiles: “Loud, but safe!”",
          place: "zuhause",
          cast: ["tapsi", "bruno", "mama_baer"],
          picture:
            "The rain has almost stopped, a little sun through the window; Bruno peeks out from under the yellow blanket stretched from the sofa to the low shelf and smiles; Tapsi peeks out beside him, grinning; Mama Bear sits on the rug nearby and smiles.",
        },
      ],
    },
  ],
};
