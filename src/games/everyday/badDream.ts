import type { EverydayStory } from "./stories";

// „A Bad Dream“ (idea U-32, 8 December 2026): in the middle of the night Bruno wakes up crying – something big was
// behind him in his dream. Papa Bear comes at once, switches on the night light and holds him („That was a dream. I'm
// here. You're in your bed.“); Bruno may tell as much as he wants, they breathe together, he turns his pillow to the side
// of the good dreams, Teddy lies down with him and Papa hums the bedtime song. In the morning Bruno draws the big thing
// and gives it a funny hat. Comfort, calm, don't question; talk or draw by day. Next to „Who Lives in the Shadow?“
// (U-06), which is about falling asleep, this one is about waking from a dream. Written English first (root
// CLAUDE.md), translated into every app language. Bruno's room from „We're Moving“ at night, the bears' kitchen.

/** „A Bad Dream“: from waking up crying over comfort and the good side of the pillow to the dream's thing in a funny hat. */
export const BAD_DREAM: EverydayStory = {
  id: "traum",
  emoji: "🌙",
  sort: "angst",
  cover: "halten",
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
      ],
    },
  ],
};
