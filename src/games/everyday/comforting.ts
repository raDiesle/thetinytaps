import type { EverydayStory } from "./stories";

// „Bruno Comforts“ (idea U-23, 8 December 2026): at the playground Tapsi falls off the bottom of the slide and cries.
// Bruno sees it, doesn't know at first what to do, and then does what he can: asks „Does it hurt?“, fetches his teddy,
// sits down beside Tapsi and, when Tapsi nods, strokes Tapsi's back. Papa Fox comes with a patch, and soon both laugh.
// In the evening Bruno tells Mama Bear, who is glad about what he did – praise for the deed, never „you're so good“
// (P-14). Empathy grows when grown-ups name the other's feeling and invite the child to act. Almost every story shows
// a child with its own feeling; here the child notices another's. Written English first (root CLAUDE.md), translated
// into every app language (`<language>.ts`). The playground of U-11 and U-12, then the bear family's living room.
//
// Made long on 21 December 2026 (user request: every read-aloud story of about thirty pages), keeping every page it had
// and its one theme, noticing that someone else is hurt or sad and helping. The next morning Mama Bear bumps her paw,
// and Bruno does at home what he learnt at the slide: he asks and blows on it. Then the hard part: at the playground
// big Ben falls off a swing, and when Bruno asks, he shouts „Go away!“ – helping doesn't always work at once, and Bruno is
// sad too. Papa Fox says Ben needs a moment, and they wait close by; when Ben looks over, Bruno holds out his teddy from
// a little way off, and Ben takes it. At the end it turns round: Bruno's tower falls on a rainy day, and Tapsi comforts
// him the way he once comforted Tapsi.

/** „Bruno Comforts“: from Tapsi's fall at the slide over Mama's paw and Ben, who first wants to be alone, to Tapsi comforting Bruno. */
export const COMFORTING: EverydayStory = {
  id: "troesten",
  emoji: "🧸",
  sort: "alltag",
  cover: "streicheln",
  long: true,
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
    {
      id: "mama",
      title: "Mama bumps her paw",
      pages: [
        {
          id: "stossen",
          text: "The next morning Mama Bear bumps her paw on the shelf. “Ouch!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bright morning daylight; Mama Bear stands by the low shelf holding one paw with the other and pulling a pained face; Bruno sits on the green rug with a few colourful wooden blocks in front of him, his teddy beside him.",
        },
        {
          id: "aufhoeren",
          text: "Bruno stops playing and looks at Mama.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning daylight; Bruno sits still on the green rug, a wooden block forgotten in his paw, and looks up at Mama Bear with a worried face; Mama Bear stands by the low shelf, still holding her paw.",
        },
        {
          id: "wehtun",
          text: "He goes to her and asks: “Does it hurt?” “Yes, a little.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning daylight; Bruno stands right in front of Mama Bear by the low shelf and looks up at her, asking; Mama Bear bends down to him, holding out her sore paw, with a small brave smile.",
        },
        {
          id: "pusten",
          text: "Bruno blows on Mama's paw very gently.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning daylight; Mama Bear kneels on the green rug and holds out her paw; Bruno holds it carefully in both his paws and blows on it gently with puffed cheeks.",
        },
        {
          id: "danke",
          text: "“That helps. Thank you, Bruno.” Mama gives him a big hug.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture: "Morning daylight; Mama Bear kneels on the green rug and gives Bruno a big warm hug, both smiling, Bruno's eyes shining proudly.",
        },
      ],
    },
    {
      id: "ben",
      title: "Ben wants to be alone",
      pages: [
        {
          id: "schaukel",
          text: "Another day at the playground, Ben falls off the swing and cries loudly.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Ben sits in the grass in front of the wooden swing frame, one swing still swaying empty behind him, and cries loudly with his mouth wide open; Bruno, holding his teddy, and Tapsi stand by the sandpit and look over, startled; Papa sits on the wooden bench at the back.",
        },
        {
          id: "weiss",
          text: "Bruno knows what to do. He goes over and asks: “Does it hurt?”",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Bruno, holding his teddy, walks up to Ben, who sits crying in the grass in front of the swing frame, and leans towards him, asking kindly; Tapsi stays by the sandpit and watches; Papa on the bench at the back looks over.",
        },
        {
          id: "weg",
          text: "But Ben shouts: “Go away!” and turns his back to Bruno.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Ben, sitting in the grass in front of the swing frame, sits with his back to Bruno – we see Ben from behind, his face turned only a little to the side – and shouts over his shoulder with a cross, tear-wet face; Bruno, holding his teddy, has stopped a step away from him, startled; Tapsi watches from the sandpit.",
        },
        {
          id: "traurig",
          text: "Bruno wanted to help. Now he feels sad too.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Bruno stands a few steps away from Ben with drooping shoulders, holding his teddy close, his face sad; Ben sits with his back to him in the grass in front of the swing frame, his face hidden in his paws; Tapsi by the sandpit and Papa getting up from the bench at the back both look at Bruno.",
        },
        {
          id: "moment",
          text: "Papa Fox kneels beside him: “Ben needs a moment alone. We can wait close by.”",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Papa kneels beside Bruno in the grass, a gentle paw on Bruno's shoulder, and speaks to him softly; Bruno, holding his teddy, listens with a sad face; behind them Ben still sits with his back turned in front of the swing frame; Tapsi stands close to Papa.",
        },
        {
          id: "bank",
          text: "Bruno sits on the bench with Tapsi and holds his teddy tight.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Bruno sits on the wooden bench at the back, hugging his teddy tight, with Tapsi close beside him and Papa at the end of the bench; all three look over quietly at Ben, who sits in the grass in front of the swing frame, calmer now, wiping his eyes.",
        },
      ],
    },
    {
      id: "warten",
      title: "Waiting close by",
      pages: [
        {
          id: "schaut",
          text: "After a while Ben looks over. His eyes are still wet.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Ben sits in the grass in front of the swing frame and looks over his shoulder towards the bench, his eyes still wet, his face softer now; Bruno with his teddy, Tapsi and Papa sit on the wooden bench at the back and look back at him.",
        },
        {
          id: "anbieten",
          text: "Bruno goes a little closer and holds out his teddy: “Do you want Teddy?”",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Bruno stands a few steps from Ben, not too close, and holds out his teddy towards him with both paws, asking shyly; Ben sits in the grass in front of the swing frame and looks at the teddy; Tapsi and Papa watch from the bench at the back.",
        },
        {
          id: "nimmt",
          text: "Ben nods, takes the teddy and hugs it.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Ben sits in the grass in front of the swing frame and hugs Bruno's teddy to his chest with closed eyes and a small sniff; Bruno stands near him with empty paws and a soft, relieved face; Tapsi and Papa watch from the bench at the back.",
        },
        {
          id: "daneben",
          text: "Bruno sits down beside Ben, a little apart. They don't talk. They just sit.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Bruno and Ben sit side by side in the grass in front of the swing frame, a little space between them; Ben holds Bruno's teddy in his lap; both look quietly ahead; Tapsi and Papa sit on the wooden bench at the back and smile.",
        },
        {
          id: "zurueck",
          text: "Then Ben gives the teddy back. “Thanks.” And off he runs to the slide.",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa_fuchs", "ben"],
          picture:
            "Bruno, sitting in the grass in front of the swing frame, holds his teddy again and smiles; Ben, already up, runs off towards the small red slide, cheerful again; Tapsi comes running from the bench towards Bruno, and Papa smiles on the bench.",
        },
      ],
    },
    {
      id: "tapsi",
      title: "Tapsi comforts Bruno",
      pages: [
        {
          id: "turm",
          text: "On a rainy day Tapsi visits Bruno. Crash! Bruno's tall tower falls down, and he cries.",
          place: "zuhause",
          cast: ["bruno", "tapsi", "mama_baer"],
          picture:
            "Grey rainy daylight, raindrops on the window; on the green rug colourful wooden blocks lie scattered where a tall tower has just fallen; Bruno sits beside them and cries with his teddy beside him; Tapsi kneels on the rug across from him and looks at him; Mama Bear sits on the sofa at the back.",
        },
        {
          id: "fragt",
          text: "Tapsi asks: “Are you sad?” Bruno nods.",
          place: "zuhause",
          cast: ["bruno", "tapsi", "mama_baer"],
          picture:
            "Grey rainy daylight; Tapsi kneels close to Bruno on the green rug among the scattered wooden blocks and looks at him kindly, asking; Bruno nods with a teary face, holding his teddy; Mama Bear watches from the sofa at the back.",
        },
        {
          id: "pfote",
          text: "Tapsi sits close to him and holds his paw.",
          place: "zuhause",
          cast: ["bruno", "tapsi", "mama_baer"],
          picture:
            "Grey rainy daylight; Tapsi sits right next to Bruno on the green rug among the scattered wooden blocks and holds his paw; Bruno sniffs and leans a little against Tapsi, his teddy in his other arm; Mama Bear smiles on the sofa at the back.",
        },
        {
          id: "neu",
          text: "Bruno sniffs: “Tapsi helps.” And together they build a new tower.",
          place: "zuhause",
          cast: ["bruno", "tapsi", "mama_baer"],
          picture:
            "Grey rainy daylight; Bruno and Tapsi kneel side by side on the green rug and build a new tower of colourful wooden blocks together, both smiling, Bruno's teddy sitting beside them; Mama Bear watches from the sofa at the back.",
        },
      ],
    },
  ],
};
