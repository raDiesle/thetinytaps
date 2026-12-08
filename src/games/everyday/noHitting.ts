import type { EverydayStory } from "./stories";

// „Stop, Not Hit“ (idea U-11, 8 December 2026): at the playground Bruno grabs Tapsi's toy digger, Tapsi hits him on
// the arm and Bruno cries. Papa Fox comes and calmly holds Tapsi's paw – „You were angry. Hitting hurts.“ – never hits
// back, scolds or shames, and asks for no forced „sorry“. Tapsi sees Bruno cry and helps make it better (blows on his
// arm, brings Papa's cool water bottle), then learns words instead of a paw: hold it out and say loudly „Stop! Mine!“,
// and uses them when Bruno reaches for the digger again. In the end they dig together. Hitting is common at this age
// because the words are missing (U-11). Written English first (root CLAUDE.md), translated into every app language
// (`<language>.ts`). Bruno and Mama Bear are the ones of „Sleep Tight“, Papa the fox of the chapter books (`pictures.ts`).

/** „Stop, Not Hit“: from a toy digger taken, past a hit and making it better, to saying „Stop!“ and digging together. */
export const NO_HITTING: EverydayStory = {
  id: "hauen",
  emoji: "✋",
  sort: "wut",
  cover: "wegnehmen",
  chapters: [
    {
      id: "spielplatz",
      title: "In the sandpit",
      pages: [
        {
          id: "sandkasten",
          text: "Tapsi plays in the sandpit with the yellow digger. Scoop, scoop!",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "In the sandpit Tapsi kneels and happily scoops sand with the toy digger; Bruno sits a little apart in the sand and fills his red sand bucket with his paws, watching the toy digger with longing eyes; Papa and Mama Bear sit side by side on the wooden bench at the back, chatting and watching with a smile.",
        },
        {
          id: "wegnehmen",
          text: "Suddenly Bruno grabs the digger and takes it. Tapsi gets so angry!",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "In the sandpit Bruno holds the toy digger tight against his tummy with both paws, turning away with it; Tapsi kneels in the sand with empty paws, face scrunched up and furious, ears flat, mouth wide open, fists clenched; Bruno's red sand bucket stands beside them; Papa and Mama Bear on the wooden bench at the back look up.",
        },
      ],
    },
    {
      id: "hauen",
      title: "Hitting hurts",
      pages: [
        {
          id: "haut",
          text: "Tapsi hits Bruno on the arm. Bruno cries: “Ow!”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "In the sandpit Tapsi, still angry, pulls a paw back right after hitting Bruno's arm; Bruno cries with his mouth open and a tear on his cheek, holding his arm, the toy digger dropped in the sand between them; Papa and Mama Bear get up from the wooden bench at the back.",
        },
        {
          id: "halten",
          text: "Papa comes and calmly holds Tapsi's paw. “You were angry. Hitting hurts.”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "Papa kneels on the low wooden edge of the sandpit at Tapsi's height and gently holds Tapsi's paw in his, calm and kind, looking into Tapsi's eyes; Tapsi stands in the sand, still upset, breathing hard; Bruno sits crying in the sand behind them, holding his arm, the toy digger lying beside him; Mama Bear hurries over from the wooden bench.",
        },
        {
          id: "traurig",
          text: "Bruno cries, and his mama holds him. Tapsi looks at Bruno and feels sad too.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "Mama Bear kneels in the sandpit and holds crying Bruno in her arms, stroking his arm; Tapsi stands close beside Papa, who kneels on the low wooden edge of the sandpit with one paw on Tapsi's back; Tapsi looks at crying Bruno with a sad, worried face, the anger gone; the toy digger lies in the sand.",
        },
      ],
    },
    {
      id: "trost",
      title: "Making it better",
      pages: [
        {
          id: "pusten",
          text: "Tapsi goes to Bruno and blows on his arm, very gently. Fooo.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "Bruno sits on Mama Bear's lap in the sandpit, still sniffing, and holds out his arm; Tapsi bends over it and blows on it very gently with round lips, careful and caring; Bruno watches Tapsi with wet eyes, a little surprised; Papa kneels on the low wooden edge of the sandpit behind Tapsi and smiles softly.",
        },
        {
          id: "kuehl",
          text: "Tapsi brings Papa's cool water bottle and holds it on Bruno's arm. “Better?” Bruno nods.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "In the sandpit Tapsi gently holds Papa's water bottle against Bruno's arm with both paws and looks at him, asking; Bruno sits on Mama Bear's lap, the tears gone, and nods with a small smile; Papa kneels on the low wooden edge of the sandpit and watches, warm and calm.",
        },
      ],
    },
    {
      id: "stopp",
      title: "Saying Stop",
      pages: [
        {
          id: "zeigen",
          text: "Papa shows Tapsi: “When you're angry, hold out your paw and say loudly: Stop! Mine!”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "Papa kneels on the low wooden edge of the sandpit and holds one paw out flat in front of him like a stop sign, showing it; Tapsi stands facing him and copies it, holding out a paw flat, concentrating; in the sandpit behind them Bruno sits with Mama Bear and watches curiously; the toy digger lies in the sand beside Tapsi.",
        },
        {
          id: "meins",
          text: "Bruno reaches for the digger again. Tapsi holds out a paw: “Stop! Mine!” Bruno stops.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "In the sandpit Tapsi holds the toy digger close with one paw and holds the other paw out flat towards Bruno, saying it loudly and firmly, standing tall; Bruno has stopped with his paw in the air halfway to the toy digger and looks at Tapsi, listening; Papa on the low wooden edge of the sandpit and Mama Bear on the wooden bench at the back watch calmly.",
        },
      ],
    },
    {
      id: "zusammen",
      title: "Digging together",
      pages: [
        {
          id: "graben",
          text: "Tapsi has an idea: the digger scoops sand into Bruno's bucket. They build a sand hill together!",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "In the sandpit Tapsi scoops sand with the toy digger and tips it into Bruno's red sand bucket, which Bruno holds out with a big smile; between them a little sand hill grows; both laugh together; Papa and Mama Bear sit side by side on the wooden bench at the back and watch happily.",
        },
        {
          id: "stolz",
          text: "Papa smiles. “You said Stop. And now you're digging together.”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "papa_fuchs", "mama_baer"],
          picture:
            "Papa sits on the low wooden edge of the sandpit beside the two and smiles warmly at Tapsi; Tapsi and Bruno kneel side by side at their sand hill, the toy digger on top of it and the red sand bucket beside it, Tapsi beaming and proud; Mama Bear sits on the wooden bench at the back and smiles.",
        },
      ],
    },
  ],
};
