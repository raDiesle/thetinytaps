import type { EverydayStory } from "./stories";

// „Bruno Comforts“ (idea U-23, 8 December 2026): at the playground Tapsi falls off the bottom of the slide and cries.
// Bruno sees it, doesn't know at first what to do, and then does what he can: asks „Does it hurt?“, fetches his teddy,
// sits down beside Tapsi and, when Tapsi nods, strokes Tapsi's back. Papa Fox comes with a patch, and soon both laugh.
// In the evening Bruno tells Mama Bear, who is glad about what he did – praise for the deed, never „you're so good“
// (P-14). Empathy grows when grown-ups name the other's feeling and invite the child to act. Almost every story shows
// a child with its own feeling; here the child notices another's. Written English first (root CLAUDE.md), translated
// into every app language (`<language>.ts`). The playground of U-11 and U-12, then the bear family's living room.

/** „Bruno Comforts“: from Tapsi's fall at the slide, past „Does it hurt?“ and the teddy, to telling Mama at home. */
export const COMFORTING: EverydayStory = {
  id: "troesten",
  emoji: "🧸",
  sort: "alltag",
  cover: "streicheln",
  chapters: [
    {
      id: "hinfallen",
      title: "Tapsi falls",
      pages: [
        {
          id: "rutschen",
          text: "Bruno and Tapsi are at the playground. Whee – Tapsi slides down!",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs"],
          picture:
            "Tapsi whizzes down the small red slide with arms up, laughing; Bruno stands at the foot of the slide holding his teddy and cheering; Papa sits on the wooden bench at the back with a small bag beside him.",
        },
        {
          id: "aua",
          text: "Oh! Tapsi tumbles at the bottom, scrapes a knee and cries.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs"],
          picture:
            "Tapsi sits in the grass at the foot of the red slide, holding one knee with a small red scrape and crying; Bruno, holding his teddy, stands a few steps away and stares, surprised; Papa on the bench at the back is getting up.",
        },
      ],
    },
    {
      id: "tun",
      title: "What can I do?",
      pages: [
        {
          id: "schauen",
          text: "Bruno looks at Tapsi. What can he do?",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs"],
          picture:
            "Bruno stands still, holding his teddy, and looks at Tapsi crying in the grass, his face thoughtful and unsure, one paw at his mouth; Papa walks over from the bench at the back.",
        },
        {
          id: "fragen",
          text: "He goes over and asks: “Does it hurt?” Tapsi nods.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs"],
          picture:
            "Bruno crouches down beside Tapsi in the grass by the slide and looks at Tapsi kindly, asking; Tapsi, still teary, holds the knee and nods; Papa comes closer behind them.",
        },
        {
          id: "teddy",
          text: "Bruno holds out his teddy. “Here. Teddy helps.”",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs"],
          picture:
            "Bruno holds out his teddy to Tapsi with both paws; Tapsi, sitting in the grass by the slide with a teary face, takes it and hugs it; Papa crouches down beside them, smiling warmly.",
        },
      ],
    },
    {
      id: "troesten",
      title: "Comforting",
      pages: [
        {
          id: "streicheln",
          text: "Bruno sits down next to Tapsi and gently strokes Tapsi's back.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs"],
          picture:
            "Bruno sits close beside Tapsi in the grass and gently strokes Tapsi's back with one paw; Tapsi hugs Bruno's teddy and is starting to calm down; Papa kneels in front of them and watches, moved.",
        },
        {
          id: "pflaster",
          text: "Papa brings a patch with stars. Tapsi sniffs: “Better now.”",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs"],
          picture:
            "Papa kneels and gently sticks the star patch on Tapsi's knee; Tapsi, hugging Bruno's teddy, sniffs and starts to smile; Bruno sits beside Tapsi and watches closely.",
        },
        {
          id: "lachen",
          text: "Tapsi gives back the teddy. Soon both are laughing again.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs"],
          picture: "Tapsi, with the star patch on the knee, hands Bruno's teddy back to him, and both laugh together; Papa stands beside them and smiles.",
        },
      ],
    },
    {
      id: "erzaehlen",
      title: "Telling Mama",
      pages: [
        {
          id: "erzaehlen",
          text: "In the evening Bruno tells Mama: “Tapsi fell. I brought Teddy.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening lamp light; Bruno, holding his teddy, stands in front of Mama Bear on the rug and tells her eagerly, showing with his paws how Tapsi fell; Mama Bear kneels and listens closely.",
        },
        {
          id: "freuen",
          text: "Mama is glad: “You saw Tapsi was sad, and you helped.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture: "Mama Bear sits on the sofa and hugs Bruno, who snuggles up to her with his teddy, both smiling warmly; evening lamp light.",
        },
      ],
    },
  ],
};
