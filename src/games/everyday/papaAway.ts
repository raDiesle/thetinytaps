import type { EverydayStory } from "./stories";

// „Papa Goes Away“ (idea U-18, 8 December 2026): Papa Bear has to go away for work. Bruno puts a little pebble into
// his suitcase, so Papa thinks of him; Papa counts the time in sleeps, three moons drawn on a sheet on the wall, and
// says goodbye at the door – never leaving in secret. Bruno is sad, and Mama Bear says so („You miss Papa. Me too.“).
// Every morning Bruno crosses out a moon, in the evening Papa calls and holds up the pebble, and after the last moon
// Papa is back and gives the pebble back. Count time in sleeps, keep the rituals, never sneak away.
// Made long on 21 December 2026 (user request: some thirty pages where a story has that much to tell), keeping every
// page it had: Bruno finds the pebble on a walk with Papa before the news, and Papa tells it days ahead, at supper,
// where Bruno may say „No!“. At bedtime Papa gives him the step of his own besides the moons: saying good night to the
// moon, which Papa sees from far away too – practised with Papa, done alone on the first evening without him, and the
// thing that helps a little on the hard day, when missing turns into anger and then tears and Mama names it. On the
// first evening Mama does bedtime her own way (Bruno shows her Papa's growl), the drawing made at the Kita goes to Papa
// over the call, and the day after he is back Bruno tells him about the angry day and Papa reads with his own growl.
// Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). The old pages are all
// in the bear family's living room (`pictures.ts`), the new ones also on the way home, in the kitchen, in Bruno's room
// and at the Kita of „Kita-Start“.

/** „Papa Goes Away“: from the pebble found and the news at supper, past three moons and a hard day, to the moon with Papa home. */
export const PAPA_AWAY: EverydayStory = {
  id: "verreisen",
  emoji: "🧳",
  sort: "abschied",
  cover: "traurig",
  long: true,
  chapters: [
    {
      id: "neuigkeit",
      title: "Papa has news",
      pages: [
        {
          id: "schatz",
          text: "On a walk with Papa, Bruno finds a little gray pebble with a white stripe. “My treasure!”",
          place: "heimweg",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear and Bruno walk home along the path; Bruno has just picked up a small pebble from the gravel and holds it up high in his paw, delighted; Papa Bear bends down beside him to look at it, smiling.",
        },
        {
          id: "neuigkeit",
          text: "At supper Papa says: “Soon I have to go away for work, for a few days.”",
          place: "kueche",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "Supper; Bruno sits on his child's chair, Mama Bear beside him, and Papa Bear sits on a third chair at the table's other end, each with a bowl; Papa Bear leans towards Bruno and tells him something gently; Bruno looks up from his bowl, surprised; Mama Bear listens.",
        },
        {
          id: "nein",
          text: "Bruno puts down his spoon. “No! You stay here!” He doesn't want Papa to go away.",
          place: "kueche",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "At the kitchen table Bruno has put his spoon down and crosses his arms, his face upset and sad; Papa Bear leans towards him with a warm, understanding look; Mama Bear puts a paw on the table near Bruno.",
        },
        {
          id: "mond",
          text: "At bedtime Papa points at the moon. “When I'm away, I'll look at it and say good night to you.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Evening, a small lamp glowing warmly, Bruno's bed against the wall; through the big window a round full moon shines in the dark-blue sky; Papa Bear kneels beside Bruno in pyjamas at the window and points up at the moon; Bruno looks up at it, thoughtful.",
        },
        {
          id: "ueben",
          text: "Bruno tries it out: “Good night, Moon. Good night, Papa.” Papa whispers: “Good night, Bruno.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Evening; Bruno in pyjamas stands at the window and waves at the round moon outside, whispering; Papa Bear kneels beside him with his arm round him, whispering too, both smiling softly.",
        },
      ],
    },
    {
      id: "packen",
      title: "Papa packs his suitcase",
      pages: [
        {
          id: "packen",
          text: "Papa packs his suitcase. He has to go away for work.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear kneels on the rug beside an open suitcase and folds a shirt into it; Bruno stands beside the suitcase and looks into it, curious and a little worried.",
        },
        {
          id: "mitnehmen",
          text: "Bruno climbs into the suitcase. “Take me with you!” Papa hugs him. “I wish I could.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits curled up inside the open suitcase on the rug among the folded shirts and looks up hopefully; Papa Bear kneels beside the suitcase and wraps his arms round him, smiling a little sadly.",
        },
        {
          id: "kiesel",
          text: "Bruno puts his little pebble in the suitcase. “So you think of me.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno carefully lays his small pebble on top of the folded shirts in the open suitcase; Papa Bear kneels beside him and watches, touched and smiling warmly.",
        },
        {
          id: "monde",
          text: "“I'll be back after three sleeps,” says Papa. They draw three moons on a sheet.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear and Bruno stand at the wall beside the window and tape up the moon sheet with three yellow moons; Bruno points at the moons, Papa Bear holds the sheet's corner.",
        },
      ],
    },
    {
      id: "tschuess",
      title: "Saying goodbye",
      pages: [
        {
          id: "tschuess",
          text: "At the door Papa hugs Bruno tight. “Bye, Bruno. Three sleeps, then I'm back.”",
          place: "zuhause",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "At the living room's open door Papa Bear, his suitcase beside him, kneels and hugs Bruno tight; Mama Bear stands close behind Bruno with a paw on his shoulder.",
        },
        {
          id: "winken",
          text: "Bruno and Mama wave at the window. Papa waves back, again and again, until he turns the corner.",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Bruno kneels on the sofa at the living room's window, Mama Bear standing beside him with an arm round him; both wave; outside, seen small through the window, Papa Bear walks away along the path with his suitcase, turning round and waving back.",
        },
        {
          id: "traurig",
          text: "Bruno is sad. Mama holds him close: “You miss Papa. I miss him too.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on Mama Bear's lap on the sofa, his face sad, a tear on his cheek, his teddy pressed against him; Mama Bear holds him close and looks at him with warm understanding.",
        },
      ],
    },
    {
      id: "erster_abend",
      title: "The first evening without Papa",
      pages: [
        {
          id: "leer",
          text: "At supper Papa's chair is empty. Bruno sets his teddy on it. “So it's not so empty.”",
          place: "kueche",
          cast: ["bruno", "mama_baer"],
          picture:
            "Supper; Bruno and Mama Bear sit at the kitchen table, each with a bowl; the third chair at the table's other end, Papa Bear's place on other days, stands empty but for Bruno's teddy sitting on it; Bruno looks at it a little sadly, Mama Bear smiles at him gently.",
        },
        {
          id: "vorlesen",
          text: "Mama reads the green book. “Papa growls deeper!” says Bruno. So Mama growls deep: Grrr!",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening lamp light; Bruno in pyjamas sits in Bruno's bed snuggled against Mama Bear, who sits beside him reading the green picture book and makes a deep growling face; Bruno laughs.",
        },
        {
          id: "mond_abend",
          text: "Then Bruno waves at the moon: “Good night, Papa.” And soon he is fast asleep.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Night; Bruno in pyjamas lies in Bruno's bed under the blanket, his eyes nearly shut, one paw lifted in a small wave towards the round moon in the window; Mama Bear sits on the edge of the bed and strokes his head.",
        },
      ],
    },
    {
      id: "schlafen",
      title: "Counting sleeps",
      pages: [
        {
          id: "streichen",
          text: "In the morning Bruno crosses out the first moon. One sleep done!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning light; Bruno stands on a little stool at the wall and crosses out the first of the three moons on the moon sheet with a thick red crayon, proud; Mama Bear stands beside him in the living room and smiles.",
        },
        {
          id: "malen",
          text: "At the Kita Bruno draws a picture for Papa: Papa, Bruno and a big yellow moon.",
          place: "kita_raum",
          cast: ["bruno", "tapsi"],
          picture:
            "Bruno sits at the low round table and draws with wax crayons on a sheet of white paper: a big brown bear, a small brown bear and a big yellow moon in simple child's lines; Tapsi sits beside him and looks at the drawing with interest.",
        },
        {
          id: "anruf",
          text: "In the evening Papa calls. On the screen he holds up the little pebble!",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Evening lamp light; Bruno and Mama Bear sit on the sofa and look at a tablet Mama Bear holds; on its screen Papa Bear is seen small, smiling and holding up the pebble; Bruno laughs and waves at the screen.",
        },
        {
          id: "zeigen",
          text: "Bruno holds his drawing up to the screen. Papa laughs: “That's us! And there's our moon!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Evening lamp light, the window dark; Mama Bear sits on the sofa beside Bruno, exactly as on the page before, holding the tablet turned towards Bruno; Bruno kneels on the sofa next to her and holds his crayon drawing (a big brown bear, a small brown bear and a big round yellow moon) right up in front of the tablet's screen; on the screen Papa Bear is seen small, laughing; Mama Bear smiles.",
        },
      ],
    },
    {
      id: "schwer",
      title: "A really hard day",
      pages: [
        {
          id: "zweiter",
          text: "The next morning Bruno crosses out the second moon. One more? That's still so long!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning light; Bruno on the little stool at the wall crosses out the second moon on the moon sheet with the red crayon, the first already crossed out; he sighs, his shoulders low; Mama Bear stands beside him.",
        },
        {
          id: "turm",
          text: "Nothing works today. Bruno's tower falls over. “Papa knows how!” But Papa isn't here.",
          place: "zuhause",
          cast: ["bruno"],
          picture:
            "Bruno sits on the green rug beside a tower of wooden blocks that has just fallen over, the blocks scattered round him; he looks towards the open door, his face unhappy and cross.",
        },
        {
          id: "wut",
          text: "“I want Papa now!” Bruno shouts, and he throws his teddy across the room. He is so angry.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands on the green rug among scattered blocks, his fists clenched and his mouth wide open in an angry shout; his teddy flies through the air across the room; Mama Bear stands in the doorway, calm.",
        },
        {
          id: "weinen",
          text: "Mama sits down beside him. “You're angry because you miss Papa so much.” Then the tears come.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on the green rug beside Bruno and holds him; Bruno cries into her cardigan, tears on his cheeks; Mama Bear's face is warm and calm; the teddy lies on the rug nearby.",
        },
        {
          id: "mond_hilft",
          text: "In the evening they look for the moon together. “Good night, Papa,” Bruno whispers. It helps a little.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening; Bruno in pyjamas stands at the window, Mama Bear kneeling beside him with her arm round him; together they look up at the round moon in the dark-blue sky; Bruno whispers, calmer now, his eyes still a little red.",
        },
        {
          id: "letzter",
          text: "Two moons are crossed out. Today Bruno crosses out the last one!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning light; Bruno on the little stool crosses out the third moon on the moon sheet with the red crayon, the other two already crossed out; he looks over his shoulder at Mama Bear, beaming with excitement.",
        },
      ],
    },
    {
      id: "zurueck",
      title: "Papa is back",
      pages: [
        {
          id: "warten",
          text: "All afternoon Bruno waits at the window. Is that Papa? Not yet … not yet …",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Afternoon light; Bruno kneels on the sofa at the living room's window, his nose almost against the glass, looking out at the empty path, eager and impatient; Mama Bear sits beside him and smiles.",
        },
        {
          id: "zurueck",
          text: "The door opens – Papa is back! Bruno runs and jumps into his arms.",
          place: "zuhause",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "At the living room's open door Papa Bear, his suitcase beside him, catches Bruno, who jumps into his arms with pure joy; Mama Bear stands behind them, laughing happily.",
        },
        {
          id: "kiesel_zurueck",
          text: "Papa gives back the pebble. “I thought of you every day.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear sits on the sofa with Bruno on his lap and puts the pebble into Bruno's open paw; Bruno looks at the pebble and then up at Papa Bear, happy and snuggled up.",
        },
      ],
    },
    {
      id: "wieder_da",
      title: "Together again",
      pages: [
        {
          id: "erzaehlen",
          text: "Bruno tells Papa everything, even about the angry day. “I missed you so much too,” says Papa.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear sits on the sofa with Bruno beside him; Bruno tells him something with big, serious gestures, his pebble in one paw; Papa Bear listens closely, his arm round Bruno, his face warm.",
        },
        {
          id: "brummen",
          text: "At bedtime Papa reads the green book again, with his deep bear voice: Grrr! Bruno giggles.",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Evening lamp light; Bruno in pyjamas sits in Bruno's bed snuggled against Papa Bear, who sits beside him reading the green picture book and makes a deep growling face; Bruno giggles; the pebble lies on the windowsill.",
        },
        {
          id: "gute_nacht",
          text: "Bruno waves at the moon. “Good night, Moon. Today Papa is right here.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "Night; Bruno in pyjamas lies in Bruno's bed, sleepy and smiling, waving at the round moon in the window; Papa Bear sits on the edge of the bed beside him and Mama Bear stands behind Papa Bear, both smiling; the pebble lies on the windowsill under the moon.",
        },
      ],
    },
  ],
};
