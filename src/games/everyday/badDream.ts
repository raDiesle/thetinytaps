import type { EverydayStory } from "./stories";

// „A Bad Dream“ (idea U-32, 8 December 2026): in the middle of the night Bruno wakes up crying – something big was
// behind him in his dream. Papa Bear comes at once, switches on the night light and holds him („That was a dream. I'm
// here. You're in your bed.“); Bruno may tell as much as he wants, they breathe together, he turns his pillow to the side
// of the good dreams, Teddy lies down with him and Papa hums the bedtime song. In the morning Bruno draws the big thing
// and gives it a funny hat. Comfort, calm, don't question; talk or draw by day. Next to „Who Lives in the Shadow?“
// (U-06), which is about falling asleep, this one is about waking from a dream. Written English first (root
// CLAUDE.md), translated into every app language. Bruno's room from „We're Moving“ at night, the bears' kitchen.
//
// Made long on 21 December 2026 (user request: every read-aloud story some thirty pages), keeping all ten pages from
// before as they were: a bad dream can come back. The drawing goes up on the kitchen cupboard; the next evening Bruno
// doesn't want to go to bed, and Mama Bear says honestly that a bad dream can come again and that she comes when he
// calls; they make a plan (night light, Teddy, the good side of the pillow). A few nights later the dream does come
// back, the hardest moment („I never want to sleep again!“), and Mama does what Papa did – holds him, says the same
// words, breathes with him – while Bruno turns the pillow himself. By day Bruno plays it through: Teddy has a bad dream
// and Bruno comforts him with Papa's words. At last Bruno wakes from a dream and knows what helps, and Papa only needs
// to sit with him a little. Nobody asks what the dream was about unless Bruno tells; nobody is called brave.

/** „A Bad Dream“: from waking up crying over comfort and the good side of the pillow to the dream's thing in a funny hat. */
export const BAD_DREAM: EverydayStory = {
  id: "traum",
  emoji: "🌙",
  sort: "angst",
  cover: "halten",
  long: true,
  chapters: [
    {
      id: "aufwachen",
      title: "Waking up at night",
      pages: [
        {
          id: "nacht",
          text: "In the middle of the night Bruno wakes up and cries. Something big was behind him!",
          place: "neues_zimmer",
          cast: ["bruno"],
          picture:
            "Night, the room lit only by pale moonlight through the window; his small wooden bed with a blanket of blue and white checks stands against the wall, a small night table with an unlit night light beside it, a low shelf with a few toys; Bruno in pyjamas sits up in his bed, crying with big tears, clutching the blanket; the room is calm and empty, nothing scary anywhere.",
        },
        {
          id: "licht",
          text: "Papa comes at once and switches on the little night light.",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Night; Papa has just come in through the door and switches on the night light on the small night table, his face caring; Bruno in pyjamas sits in his bed with tears on his cheeks, looking at Papa; the warm light spreads softly.",
        },
      ],
    },
    {
      id: "traum",
      title: "It was a dream",
      pages: [
        {
          id: "halten",
          text: "Papa holds Bruno tight. “That was a dream. I'm here. You're in your bed.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Night, the night light glowing softly; Papa sits on the edge of his bed and holds Bruno in pyjamas close in his arms; Bruno presses his face against Papa, still teary but safe.",
        },
        {
          id: "erzaehlen",
          text: "Bruno tells him about the big thing. Papa listens. “That was scary.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Night, the night light glowing softly; Bruno in pyjamas sits on Papa's lap on the edge of his bed and spreads his arms wide to show how big it was; Papa listens with a serious, kind face.",
        },
        {
          id: "atmen",
          text: "They breathe together, slowly in and out, until Bruno's tears stop.",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Night, the night light glowing softly; Bruno in pyjamas and Papa sit side by side on his bed, both with a paw on their tummy and their eyes half closed, breathing slowly; Bruno's face is calm now.",
        },
      ],
    },
    {
      id: "schlafen",
      title: "Back to sleep",
      pages: [
        {
          id: "kissen",
          text: "Bruno turns his pillow over. “The good dreams are on this side!”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Night, the night light glowing softly; Bruno in pyjamas kneels in his bed and turns his white pillow over with both paws, a small proud smile; Papa sits on the edge of the bed and smiles.",
        },
        {
          id: "teddy",
          text: "Teddy lies down beside him, and the night light stays on.",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Night, the night light glowing softly; Bruno in pyjamas lies in his bed under the blanket with the teddy tucked in beside him; Papa pulls the blanket up to Bruno's chin.",
        },
        {
          id: "summen",
          text: "Papa hums the bedtime song, and Bruno falls asleep again.",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Night, the night light glowing softly; Bruno in pyjamas sleeps peacefully in his bed, hugging the teddy; Papa sits on the edge of the bed, humming with closed eyes, a paw resting on the blanket.",
        },
      ],
    },
    {
      id: "morgen",
      title: "In the morning",
      pages: [
        {
          id: "malen",
          text: "In the morning Bruno draws the big thing from his dream.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bright morning light; Bruno in pyjamas sits at the kitchen table and draws with a grey crayon on the dream drawing; Papa sits beside him with a cup of tea and watches with interest.",
        },
        {
          id: "hut",
          text: "Then he gives it a funny hat. Bruno laughs: “Now it's a silly thing!”",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bright morning light; Bruno in pyjamas holds up the dream drawing proudly and laughs, a red crayon in his other paw – the blob on it now wears a tall red party hat with a bobble and has a wide smile; Papa laughs with him.",
        },
        {
          id: "aufhaengen",
          text: "Papa hangs the drawing on the kitchen cupboard. Now the silly thing lives there!",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bright morning light; Papa tapes the dream drawing onto the door of a green kitchen cupboard, the blob on it wearing its tall red party hat with a bobble and a wide smile; Bruno in pyjamas stands beside him on tiptoe, pointing at it and grinning.",
        },
        {
          id: "mama",
          text: "Mama comes in. “My dream thing has a hat now!” says Bruno proudly.",
          place: "kueche",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "Bright morning light; Mama has just come into the kitchen and smiles; Bruno in pyjamas points proudly at the dream drawing taped on the green cupboard door, the blob on it wearing a tall red party hat; Papa sits at the kitchen table with a cup of tea and smiles.",
        },
      ],
    },
    {
      id: "abend",
      title: "The next evening",
      pages: [
        {
          id: "angst",
          text: "That evening Bruno doesn't want to go to bed. “What if the big thing comes back?”",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening, the big light on; Bruno in pyjamas stands in the middle of his room hugging the teddy and shaking his head, worried; Mama kneels in front of him at his height and listens, her face kind; Bruno's bed stands against the wall.",
        },
        {
          id: "ehrlich",
          text: "Mama sits on his bed. “A bad dream can come again. Then you call, and I come.”",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening; Mama sits on the edge of Bruno's bed and holds both of Bruno's paws, looking at him honestly and warmly; Bruno in pyjamas stands in front of her with the teddy under one arm, listening.",
        },
        {
          id: "plan",
          text: "They make a plan: the night light on, Teddy close, and the pillow on the good side.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening; Mama switches on the night light on the small night table; Bruno in pyjamas sits in Bruno's bed and holds up the teddy, counting the plan on his other paw; the night light glowing softly on the small night table.",
        },
        {
          id: "selbst",
          text: "Bruno turns his pillow over all by himself: “Good dreams, this side up!”",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening, the night light glowing softly; Bruno in pyjamas kneels in Bruno's bed and turns his white pillow over with both paws, concentrating and proud; Mama sits at the foot of the bed and smiles.",
        },
        {
          id: "wunsch",
          text: "“What would you like to dream about?” “The sea,” whispers Bruno, and falls asleep.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening, the night light glowing softly; Bruno in pyjamas lies in Bruno's bed with the teddy tucked in beside him, eyes closing, a little smile; Mama sits on the edge of the bed and strokes his head softly.",
        },
      ],
    },
    {
      id: "wieder",
      title: "The dream comes back",
      pages: [
        {
          id: "wieder",
          text: "A few nights later Bruno wakes up crying. The big thing was in his dream again!",
          place: "neues_zimmer",
          cast: ["bruno"],
          picture:
            "Night, pale moonlight through the window and the night light glowing softly; Bruno in pyjamas sits up in Bruno's bed crying hard with big tears, clutching the teddy; the room is calm and empty, nothing scary anywhere.",
        },
        {
          id: "kommt",
          text: "Mama comes at once. Bruno sobs: “I never want to sleep again!”",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Night, the night light glowing softly; Mama has just hurried in through the door and reaches out her arms; Bruno in pyjamas sits in Bruno's bed sobbing, tears on his cheeks.",
        },
        {
          id: "fest",
          text: "Mama holds him tight. “That was a dream. I'm here. You're in your bed.”",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Night, the night light glowing softly; Mama sits on the edge of Bruno's bed and holds Bruno in pyjamas close in her arms; Bruno presses his face against her, still crying but held.",
        },
        {
          id: "ruhig",
          text: "Bruno breathes in and out with Mama, slowly, again and again, until he is calm.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Night, the night light glowing softly; Bruno in pyjamas and Mama sit side by side on Bruno's bed, both with a paw on their tummy and their eyes half closed, breathing slowly; Bruno's face is calmer, the last tear drying.",
        },
        {
          id: "umdrehen",
          text: "Then Bruno turns his pillow over. “Good dreams now, please,” he whispers.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Night, the night light glowing softly; Bruno in pyjamas turns his white pillow over with both paws, his eyes still a little wet, a tiny brave smile; Mama sits beside him and watches warmly.",
        },
        {
          id: "bleiben",
          text: "Mama stays beside him until Bruno is fast asleep.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Night, the night light glowing softly; Bruno in pyjamas sleeps in Bruno's bed, hugging the teddy; Mama sits on the edge of the bed, one paw resting on the blanket, watching over him quietly.",
        },
      ],
    },
    {
      id: "teddy_traum",
      title: "Teddy's bad dream",
      pages: [
        {
          id: "spielen",
          text: "The next day Bruno plays that Teddy has had a bad dream and is crying.",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Daylight through the window; Bruno sits on the floor of his room and holds the teddy up in front of him, pretending it is crying, his own face full of care; Papa sits on the floor nearby and watches with interest.",
        },
        {
          id: "troesten",
          text: "Bruno holds Teddy tight. “That was a dream. I'm here. You're in your bed.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Daylight; Bruno sits on Bruno's bed and hugs the teddy close against his chest, eyes closed, comforting it; Papa sits at the foot of the bed, smiling warmly.",
        },
        {
          id: "atmen_teddy",
          text: "“Now we breathe, Teddy: in … and out.” Bruno shows him how.",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Daylight; Bruno sits on Bruno's bed with the teddy on his lap and one paw on his own tummy, breathing in with puffed cheeks to show the teddy; Papa beside him breathes along, amused and warm.",
        },
        {
          id: "zudecken",
          text: "Bruno tucks Teddy in under his blanket: “Now sleep with good dreams.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Daylight; Bruno tucks the teddy in under the blanket of Bruno's bed so only its head peeks out on the white pillow, and pats it gently; Papa stands beside the bed and smiles.",
        },
      ],
    },
    {
      id: "weiss",
      title: "Bruno knows what helps",
      pages: [
        {
          id: "herz",
          text: "One night Bruno wakes up from a dream. His heart is beating fast.",
          place: "neues_zimmer",
          cast: ["bruno"],
          picture:
            "Night, pale moonlight and the night light glowing softly; Bruno in pyjamas sits up in Bruno's bed with wide eyes, a paw on his chest, startled but not crying; the room is calm and empty, nothing scary anywhere.",
        },
        {
          id: "allein",
          text: "Bruno breathes in and out, turns his pillow over and cuddles Teddy close.",
          place: "neues_zimmer",
          cast: ["bruno"],
          picture:
            "Night, the night light glowing softly; Bruno in pyjamas sits in Bruno's bed with a paw on his tummy, breathing slowly with his eyes half closed, his turned white pillow behind him and the teddy hugged in his other arm; nobody else is in the room.",
        },
        {
          id: "papa_kurz",
          text: "“Papa?” Papa comes and sits with him a little. Soon Bruno is asleep again.",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Night, the night light glowing softly; Bruno in pyjamas lies in Bruno's bed with the teddy, his eyes already closing; Papa sits on the edge of the bed in the soft light, a paw resting on the blanket, calm.",
        },
        {
          id: "erzaehlt",
          text: "In the morning Bruno tells Papa: “I had a dream. And I knew what helps!”",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bright morning light; Bruno in pyjamas sits at the kitchen table and tells Papa something with a proud, happy face, both paws spread; Papa sits beside him with a cup of tea and listens, beaming; the dream drawing with the red party hat hangs on the green cupboard door behind them.",
        },
      ],
    },
  ],
};
