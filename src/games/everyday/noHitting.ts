import type { EverydayStory } from "./stories";

// „Stop, Not Hit“ (idea U-11, 8 December 2026): at the playground Bruno grabs Tapsi's toy digger, Tapsi hits him on
// the arm and Bruno cries. Papa Fox comes and calmly holds Tapsi's paw – „You were angry. Hitting hurts.“ – never hits
// back, scolds or shames, and asks for no forced „sorry“. Tapsi sees Bruno cry and helps make it better (blows on his
// arm, brings Papa's cool water bottle), then learns words instead of a paw: hold it out and say loudly „Stop! Mine!“,
// and uses them when Bruno reaches for the digger again. In the end they dig together. Hitting is common at this age
// because the words are missing (U-11). Written English first (root CLAUDE.md), translated into every app language
// (`<language>.ts`). Bruno and Mama Bear are the ones of „Sleep Tight“, Papa the fox of the chapter books (`pictures.ts`).
//
// Made long on 21 December 2026 (user request: every everyday story some thirty pages), keeping all eleven pages from
// before as they were. The one trouble stays the hitting paw, widened to another day and place: at home Tapsi and Papa
// practise the flat paw and the loud „Stop! Mine!“ with the plush bunny, taking turns; at the daycare Ben takes the red
// block off Tapsi's tower and the paw is faster than the words – it hits again, Ben cries, Mia holds the paw calmly and
// helps make it better, and Tapsi says how hard it was (the hard part, no shaming); the next time Tapsi holds the paw
// flat and says „Stop!“, Ben stops, and they build together; at home Tapsi tells Papa about it.

/** „Stop, Not Hit“: from a toy digger taken, past a hit and making it better, to saying „Stop!“ – practised at home and found again at the daycare. */
export const NO_HITTING: EverydayStory = {
  id: "hauen",
  emoji: "✋",
  sort: "wut",
  cover: "wegnehmen",
  long: true,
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
    {
      id: "ueben",
      title: "Practicing at home",
      pages: [
        {
          id: "ueben",
          text: "At home Papa says: “Let's practice. When someone takes your toy, your paw stays flat.”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "In the living room Tapsi and Papa sit facing each other on the round rug; Papa holds up one paw flat, showing how, and smiles; Tapsi looks at Papa's flat paw with interest; Tapsi's plush bunny sits on the rug between them.",
        },
        {
          id: "stopp_hase",
          text: "Papa takes the plush bunny. Tapsi holds out a flat paw and says: “Stop! Mine!”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "On the round rug Papa holds Tapsi's plush bunny in his paws as if taking it, playfully; Tapsi kneels in front of him, holds one paw out flat towards him and says it with a firm face, practising.",
        },
        {
          id: "tauschen",
          text: "Now Tapsi takes the bunny, and Papa says: “Stop! Mine!” They laugh.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "On the round rug Tapsi holds the plush bunny and grins; Papa holds out one paw flat towards Tapsi in play, pretending to be firm; both are laughing.",
        },
        {
          id: "laut",
          text: "“Louder!” says Papa. Tapsi says it very loudly: “STOP! MINE!”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi stands on the round rug, holding one paw out flat, and calls out loudly with the mouth wide open and a proud face; Papa sits on the rug, covering his ears with his paws in play and laughing; the plush bunny lies on the rug.",
        },
        {
          id: "hase_lernt",
          text: "Even the bunny practices: its soft paw stays flat. “Stop! Mine!” squeaks Tapsi for it.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi sits on the round rug and holds up the plush bunny, lifting one of its soft paws flat, and speaks for it in a funny squeaky voice; Papa sits beside Tapsi and laughs.",
        },
      ],
    },
    {
      id: "schnell",
      title: "Too fast",
      pages: [
        {
          id: "turm",
          text: "At the daycare Tapsi builds a tall tower. Ben comes and takes the red block from the top.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "In the daycare play room Tapsi kneels on the round play rug beside a tower of colourful wooden blocks; tall Ben stands beside the tower and lifts the red block off its top; Mia sits on a small chair nearby and looks over.",
        },
        {
          id: "zu_schnell",
          text: "Tapsi gets so angry! Before Tapsi can think, Tapsi's paw hits Ben on the arm.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "On the play rug Tapsi, furious with ears flat, has just hit tall Ben on the arm with a paw; Ben holds the red block and pulls back in surprise; Mia gets up from her small chair, calm.",
        },
        {
          id: "au",
          text: "Ben cries: “Ow!” Tapsi gets a scare and feels very sad.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "Tall Ben stands on the play rug crying and rubbing his arm, the red block in his other paw; Tapsi sits on the rug looking at him with big frightened eyes and a sad face; Mia comes over to them.",
        },
        {
          id: "mia",
          text: "Mia kneels down and holds Tapsi's paw. “You were angry. I won't let you hit.”",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "Mia kneels on the play rug and gently holds Tapsi's paw in her paw, calm and kind; Tapsi looks at her, sad; tall Ben stands beside them, still sniffing, rubbing his arm.",
        },
        {
          id: "pusten_ben",
          text: "Tapsi looks at Ben's arm. Then Tapsi blows on it, softly: Fooo.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "Tapsi kneels on the play rug and blows softly on tall Ben's arm, which Ben holds out; Ben has stopped crying and watches; Mia kneels beside them with a gentle smile.",
        },
        {
          id: "schwer",
          text: "“My paw was too fast,” says Tapsi. Mia nods. “That's hard. We'll keep practicing.”",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "Tapsi sits on the play rug and looks down at one paw, thinking hard; Mia kneels beside Tapsi and nods kindly; tall Ben sits on the rug a little apart and builds with the red block again.",
        },
      ],
    },
    {
      id: "flach",
      title: "A flat paw",
      pages: [
        {
          id: "wieder",
          text: "The next day Tapsi builds again. And again Ben reaches for the red block.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "On the play rug Tapsi puts the red block on top of a new tower of colourful wooden blocks; tall Ben comes and reaches for the red block with an outstretched paw; Mia sits on a small chair nearby and watches.",
        },
        {
          id: "stopp",
          text: "Tapsi feels the anger. But this time the paw stays flat: “Stop! Mine!”",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "Tapsi stands on the play rug in front of the tower and holds one paw out flat towards tall Ben, saying it loudly and firmly, standing tall; Ben's paw has stopped in the air halfway to the red block, which still sits on top of the tower, untouched; Mia on her small chair looks up.",
        },
        {
          id: "haelt",
          text: "Ben stops. His paw stays in the air. He looks at Tapsi.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "Tall Ben has stopped with his paw in the air halfway to the red block on top of the tower and looks at Tapsi, listening; Tapsi still holds a flat paw up towards him; Mia on her small chair watches calmly.",
        },
        {
          id: "teilen",
          text: "Then Tapsi gives Ben a blue block. “You can build too!”",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "On the play rug Tapsi holds out a blue block to tall Ben with a friendly face; Ben takes it with a smile; the tower of colourful wooden blocks stands between them, the red block on its top; Mia smiles from her small chair.",
        },
        {
          id: "zusammen_turm",
          text: "Together they build the tallest tower in the room, with the red block on top.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "Tapsi and tall Ben kneel side by side on the play rug and build a very tall tower of colourful wooden blocks together, the red block on its very top, both laughing; Mia sits on her small chair and watches happily.",
        },
        {
          id: "mia_lob",
          text: "Mia smiles. “Your paw said Stop, and your voice said it too.”",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "Mia kneels on the play rug beside Tapsi and smiles warmly; Tapsi beams with pride; tall Ben sits beside the tall block tower and smiles too.",
        },
        {
          id: "erzaehlen",
          text: "At home Tapsi tells Papa: “My paw wanted to hit. But my voice said: Stop!” Papa hugs Tapsi.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "In the living room Papa sits on the green sofa and hugs Tapsi, who stands close to him, beaming and telling him all about it with a flat paw held up; Tapsi's plush bunny sits on the sofa beside them.",
        },
      ],
    },
  ],
};
