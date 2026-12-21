import type { EverydayStory } from "./stories";

// „Just Watching First“ (idea U-41, 8 December 2026): the playground is full and loud, and Bruno stays at the edge with
// Grandma Bear. Grandma doesn't push („Let's just watch for a while.“); Bruno watches from her lap, then digs in the
// sandpit next to Tapsi, each on their own, until Tapsi pushes the digger over – and soon they bake sand cakes together.
// Little children play side by side first, only later together; watching is a beginning, not a problem, and a child is
// never called „shy“ in front of others (Grandma Bear instead of the idea's Grandpa: she is drawn already). Written
// English first (root CLAUDE.md), translated into every app language. The playground and the way home.
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had.
// At home before the first visit Bruno says the playground is so loud, and Grandma names the step of his own: watch
// first, her lap is his watching spot. The next day Tapsi isn't there, Ole and Ida race past shouting, and Bruno cries
// that he wants to go home; Grandma names it and gives him her lap. From there he watches again, until Ida digs a hole
// and he digs beside her, then together. Another day Emil (Lotta's child of „Bye-Bye, Lotta!“) comes, new and holding
// Lotta's paw at the edge – Bruno knows the feeling, digs near him quietly and pushes his bucket over, and on the way
// home tells Grandma his way: first watching, then digging, then playing.

/** „Just Watching First“: from a watching spot on Grandma's lap over a hard day without Tapsi to letting a new child watch first. */
export const JUST_WATCHING: EverydayStory = {
  id: "zuschauen",
  emoji: "👫",
  sort: "angst",
  cover: "buddeln",
  long: true,
  chapters: [
    {
      id: "los",
      title: "Off to the playground",
      pages: [
        {
          id: "fragen",
          text: "Grandma asks: “Shall we go to the playground today?” Bruno isn't sure.",
          place: "zuhause",
          cast: ["bruno", "oma"],
          picture:
            "Grandma Bear stands in the living room with her coat on and asks Bruno with a warm smile; Bruno sits on the green rug and looks up at her, unsure, his head tilted.",
        },
        {
          id: "gross",
          text: "“There are so many big children there,” says Bruno. “And it's so loud.”",
          place: "zuhause",
          cast: ["bruno", "oma"],
          picture:
            "Bruno, sitting on the green rug, holds his paws over his ears and makes a face as he tells Grandma Bear; Grandma Bear sits down on the sofa beside him and listens closely.",
        },
        {
          id: "platz",
          text: "Grandma says: “Then we watch first. My lap is your watching spot.”",
          place: "zuhause",
          cast: ["bruno", "oma"],
          picture: "Grandma Bear sits on the light-brown sofa and pats her lap invitingly; Bruno climbs onto it and leans against her, relieved.",
        },
        {
          id: "eimer",
          text: "Bruno packs his red bucket. “For later,” he says.",
          place: "zuhause",
          cast: ["bruno", "oma"],
          picture:
            "Bruno stands in the living room holding his small red bucket up to show Grandma Bear, a little smile on his face; Grandma Bear, by the door with her coat on, smiles back.",
        },
      ],
    },
    {
      id: "laut",
      title: "So many children",
      pages: [
        {
          id: "ankommen",
          text: "Bruno and Grandma come to the playground. It's full and loud!",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno and Grandma stand at the edge of the playground hand in paw; Ole whizzes down the red slide shouting and Ida swings high on a swing, laughing loudly; Bruno looks at them with big eyes.",
        },
        {
          id: "festhalten",
          text: "Bruno holds Grandma's paw tight and stays at the edge.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno presses against Grandma's legs at the edge of the grass and holds her paw tight with a shy, unsure face; Ole and Ida run past in the background chasing each other.",
        },
        {
          id: "schauen",
          text: "Grandma doesn't push. “Let's just watch for a while.”",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Grandma sits down on the wooden bench and lifts Bruno onto her lap with a calm, warm smile; in the background Ole climbs up the slide and Ida swings.",
        },
      ],
    },
    {
      id: "nebeneinander",
      title: "Side by side",
      pages: [
        {
          id: "zuschauen",
          text: "From Grandma's lap Bruno watches the big children slide and swing.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno sits on Grandma's lap on the bench and watches closely, his face curious now; Ole slides down the red slide and Ida swings; Grandma watches with him.",
        },
        {
          id: "sand",
          text: "Then Bruno goes to the sandpit. A little fox is digging there: Tapsi.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi", "papa_fuchs"],
          picture:
            "Bruno carries his bucket towards the sandpit and looks at Tapsi, who sits in the sand digging with the digger; Grandma and Papa sit on the bench at the back and watch.",
        },
        {
          id: "buddeln",
          text: "Bruno digs on his own, right next to Tapsi. Each one plays alone.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi", "papa_fuchs"],
          picture:
            "Bruno and Tapsi sit side by side in the sandpit, each busy alone: Bruno fills his bucket with his paws, Tapsi digs with the digger; Grandma and Papa sit on the bench at the back.",
        },
      ],
    },
    {
      id: "zusammen",
      title: "Playing together",
      pages: [
        {
          id: "bagger",
          text: "Tapsi pushes the digger over to Bruno. Bruno fills its scoop with sand.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi", "papa_fuchs"],
          picture:
            "In the sandpit Tapsi pushes the digger over to Bruno with a friendly look; Bruno scoops sand into its little scoop and smiles for the first time; Grandma and Papa watch from the bench.",
        },
        {
          id: "kuchen",
          text: "Soon they bake sand cakes together – one with the bucket, one with the digger.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi", "papa_fuchs"],
          picture:
            "Bruno and Tapsi kneel together in the sandpit and laugh; Bruno tips his bucket over to make a round sand cake, Tapsi brings more sand with the digger; three little sand cakes stand in a row; Grandma and Papa smile on the bench.",
        },
        {
          id: "heim",
          text: "On the way home Bruno says: “Tomorrow I'll play with Tapsi again!”",
          place: "heimweg",
          cast: ["bruno", "oma"],
          picture: "Bruno walks home beside Grandma on the path, swinging his bucket and chatting happily up at her; Grandma listens with a smile.",
        },
      ],
    },
    {
      id: "ohne",
      title: "Tapsi isn't there",
      pages: [
        {
          id: "morgen",
          text: "The next day Bruno looks for Tapsi. But Tapsi isn't there today.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno stands by the empty sandpit with his bucket and looks around for someone, disappointed; Grandma Bear stands beside him; Ole and Ida play on the slide in the background.",
        },
        {
          id: "fangen",
          text: "Ole and Ida play tag. They run and shout right past Bruno.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Ole and Ida race across the grass shouting and laughing, right past Bruno, who flinches and pulls his arms in; Grandma Bear stands close beside him.",
        },
        {
          id: "weinen",
          text: "Bruno cries: “I want to go home!” Without Tapsi everything feels too big.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno stands on the grass and cries loudly, his bucket dropped beside him; Grandma Bear bends down to him; Ole and Ida have stopped by the swing frame and look over.",
        },
        {
          id: "benennen",
          text: "Grandma kneels down. “You hoped Tapsi would be here. Now it's hard.”",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Grandma Bear kneels on the grass in front of Bruno and holds his paws, talking to him softly face to face; Bruno sniffs, tears on his cheeks; Ole and Ida play on the slide in the background.",
        },
        {
          id: "schoss",
          text: "Bruno climbs onto Grandma's lap on the bench and hides his face.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Grandma Bear sits on the wooden bench with Bruno on her lap; Bruno hides his face against her and she holds him close; Ole and Ida play in the background.",
        },
      ],
    },
    {
      id: "spot",
      title: "The watching spot",
      pages: [
        {
          id: "ruhig",
          text: "On Grandma's lap Bruno breathes slowly. Then he peeks out and watches again.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno sits calmer now on Grandma Bear's lap on the bench and peeks out at the playground, his cheeks dry; Grandma Bear strokes his back; Ole slides down the red slide and Ida stands by the sandpit.",
        },
        {
          id: "loch",
          text: "Ida stops running and digs a big hole in the sandpit.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Ida kneels in the sandpit and digs a big hole with her paws, sand flying; Bruno watches her from Grandma Bear's lap on the bench; Ole climbs the slide's ladder.",
        },
        {
          id: "daneben",
          text: "Bruno takes his bucket and digs too – right next to Ida.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno sits in the sandpit a little way from Ida and digs on his own, filling his bucket; Ida digs her hole; Grandma Bear watches from the bench; Ole is on the swing.",
        },
        {
          id: "tiefer",
          text: "Ida digs towards him. Soon there is one big hole for two.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno and Ida kneel inside the wooden sandpit, which is drawn big in the front of the picture, and dig its one big hole deeper together, the hole and its heap of sand wholly inside the sandpit's wooden edge, the grass round it untouched, both smiling; Grandma Bear smiles on the bench; Ole swings in the background.",
        },
      ],
    },
    {
      id: "neu",
      title: "A new child",
      pages: [
        {
          id: "emil",
          text: "Another day a small child comes with Lotta: Emil. Emil holds Lotta's paw tight.",
          place: "spielplatz",
          cast: ["bruno", "oma", "emil", "lotta"],
          picture:
            "At the edge of the playground Emil stands close to Lotta and holds her paw tight, looking at everything with big, unsure eyes; Bruno sits in the sandpit and looks over; Grandma Bear sits on the bench.",
        },
        {
          id: "kennen",
          text: "Bruno knows that feeling. “Emil is watching first,” he whispers to Grandma.",
          place: "spielplatz",
          cast: ["bruno", "oma", "emil", "lotta"],
          picture:
            "Bruno stands by the bench and whispers into Grandma Bear's ear, pointing over at Emil; Grandma Bear nods; Emil still stands at the edge holding Lotta's paw.",
        },
        {
          id: "leise",
          text: "Bruno digs quietly in the sandpit, not too close to Emil.",
          place: "spielplatz",
          cast: ["bruno", "oma", "emil", "lotta"],
          picture:
            "Bruno sits in the sandpit and digs quietly, his back half turned, keeping a little distance; Emil now sits on the sandpit's other side beside Lotta, who kneels on the grass; Grandma Bear watches from the bench.",
        },
        {
          id: "schieben",
          text: "Then Bruno pushes his red bucket a little towards Emil.",
          place: "spielplatz",
          cast: ["bruno", "oma", "emil", "lotta"],
          picture:
            "Bruno pushes his small red bucket across the sand towards Emil with a friendly look; Emil looks at the bucket, curious; Lotta kneels on the grass behind Emil; Grandma Bear watches from the bench.",
        },
        {
          id: "kuchen2",
          text: "Emil fills the bucket. Together they tip out a big sand cake.",
          place: "spielplatz",
          cast: ["bruno", "oma", "emil", "lotta"],
          picture:
            "Bruno and Emil kneel side by side in the sandpit and lift the bucket off a round sand cake together, both smiling; Lotta and Grandma Bear smile at each other from the bench.",
        },
      ],
    },
    {
      id: "weg",
      title: "First watching",
      pages: [
        {
          id: "so",
          text: "On the way home Grandma says: “You let Emil watch first. Just like you did.”",
          place: "heimweg",
          cast: ["bruno", "oma"],
          picture: "On the gravel path home Grandma Bear walks beside Bruno and smiles down at him as she speaks; Bruno swings his bucket and listens.",
        },
        {
          id: "erst",
          text: "Bruno nods. “First watching, then digging, then playing.”",
          place: "heimweg",
          cast: ["bruno", "oma"],
          picture: "Bruno counts on his fingers as he walks along the path, proud and cheerful; Grandma Bear holds his other paw and laughs.",
        },
        {
          id: "abend",
          text: "At home Bruno says: “Tomorrow we'll go again. I know my watching spot.”",
          place: "zuhause",
          cast: ["bruno", "oma"],
          picture:
            "Bruno sits on Grandma Bear's lap on the light-brown sofa and points at her lap with a happy grin; Grandma Bear hugs him; his red bucket stands on the green rug.",
        },
      ],
    },
  ],
};
