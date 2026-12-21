import type { EverydayStory } from "./stories";

// „The Big Dog“ (idea U-31, 8 December 2026): in the park a big dog comes, and Tapsi hides behind Mama. Mama picks Tapsi
// up and takes the fear seriously („It's okay to be scared“), they watch from far away, and when the dog's owner asks,
// Tapsi may say no – and does. Another day the same owner comes with her little calm dog, and Tapsi asks by itself („May
// I stroke him?“), holds out a paw to sniff and strokes his back: never pushed to stroke, distance allowed, the rules for
// later (ask first, let the dog sniff, not at the face). The scenes C-08 and C-65 show a moment, this story the way.
// Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). A park of its own.
//
// Made long on 21 December 2026 (about thirty pages): at home Papa plays the dog, and Tapsi practices saying no and
// the rules (ask, a still paw, the back). Then the big dog runs up too fast, Tapsi shouts stop and Mama steps in; another
// day Tapsi chooses the bench and watches from far away, before the little dog. At bedtime Tapsi shows the bunny the
// rules. Tapsi's living room and bedroom are those of the chapter books (`wohnzimmer`, `kinderzimmer`).

/** „The Big Dog“: from hiding behind Mama over saying no, practicing at home and a dog too fast, to asking and stroking a little dog. */
export const BIG_DOG: EverydayStory = {
  id: "hund",
  emoji: "🐕",
  sort: "angst",
  cover: "streicheln",
  long: true,
  chapters: [
    {
      id: "hund",
      title: "A big dog",
      pages: [
        {
          id: "park",
          text: "Tapsi and Mama walk in the park. Look, a big dog is coming!",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Tapsi and Mama walk hand in hand along the path in the middle; further along the path, coming towards them, the dog's owner walks with the big dog trotting happily beside her; Tapsi looks at the big dog with wide eyes.",
        },
        {
          id: "verstecken",
          text: "Quick! Tapsi hides behind Mama's legs.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Tapsi hides behind Mama's legs, peeking out with a scared face and holding on to her trousers; Mama stands still and calm; a little way off the big dog sits beside its owner on the path.",
        },
      ],
    },
    {
      id: "angst",
      title: "It's okay to be scared",
      pages: [
        {
          id: "arm",
          text: "Mama picks Tapsi up: “He is big. It's okay to be scared.”",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Mama holds Tapsi safely on her hip and looks at Tapsi kindly, speaking softly; Tapsi clings to her and calms down a little; far away on the meadow the owner stands with the big dog.",
        },
        {
          id: "zuschauen",
          text: "From far away they watch the dog fetch a stick. Run, jump, fetch!",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Mama with Tapsi on her hip stands by the wooden bench in the front and watches; far away on the meadow the big dog leaps after a stick its owner has thrown; Tapsi watches curiously now, not scared any more.",
        },
      ],
    },
    {
      id: "nein",
      title: "Saying no",
      pages: [
        {
          id: "fragen",
          text: "The dog's owner asks: “Do you want to say hello?” Tapsi says: “No.”",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "The owner stands a few steps away from Mama, holding the big dog by its collar so it sits, and asks kindly; Tapsi, on Mama's hip, shakes the head firmly; Mama smiles at the owner.",
        },
        {
          id: "okay",
          text: "“That's fine,” she says. She walks on, and Tapsi waves from far away.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "The owner walks away along the path with the big dog trotting beside her, turning to wave back with a friendly smile; Tapsi, on Mama's hip, waves after them from far away.",
        },
      ],
    },
    {
      id: "spielen",
      title: "Playing dog at home",
      pages: [
        {
          id: "erzaehlen",
          text: "At home Tapsi tells Papa: “A big dog came. I said no.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "In the living room, Tapsi stands on the round rug and tells Papa about the park with wide arms showing how big the dog was; Papa kneels in front of Tapsi and listens; Mama sits on the green sofa and smiles.",
        },
        {
          id: "spiel",
          text: "Papa plays a dog on all fours. “Woof!” Tapsi shouts: “No!” – and Papa stops at once.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "In the living room, Papa crawls on all fours on the round rug, playing a dog, and has stopped still; Tapsi stands in front of him with one paw held up, palm out, saying no; Mama on the green sofa laughs.",
        },
        {
          id: "ueben",
          text: "“May I stroke you?” Tapsi asks. Papa nods, and Tapsi holds out a paw, very still.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "In the living room, Papa kneels on all fours on the round rug, still playing a dog, and sniffs at Tapsi's paw; Tapsi crouches and holds one paw out low and still in front of Papa's nose, concentrating; Mama watches from the green sofa.",
        },
        {
          id: "ruecken",
          text: "Tapsi strokes Papa's back, not his face. “Dogs like it on the back,” says Mama.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "In the living room, Papa kneels on all fours on the round rug, still playing a dog, eyes half closed with pleasure; Tapsi strokes his back gently; Mama leans forward from the green sofa and explains with a smile.",
        },
      ],
    },
    {
      id: "zuschnell",
      title: "Too fast",
      pages: [
        {
          id: "rennen",
          text: "Days later in the park, the big dog comes bounding over the meadow. Fast, so fast!",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Tapsi and Mama walk hand in hand on the path in the front; across the meadow the big dog comes bounding towards them, fast, its ears flying; far behind it the owner runs after it, calling; Tapsi stops in fright.",
        },
        {
          id: "nah",
          text: "Suddenly he is right in front of Tapsi, so big, his tongue hanging out.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "On the path the big dog stands right in front of Tapsi, friendly but much too close, sniffing, its tongue hanging out; Tapsi stands frozen with scared wide eyes; Mama beside Tapsi reaches out; the owner is still running towards them from far away.",
        },
        {
          id: "stopp",
          text: "Tapsi shouts: “No! Stop!” Mama steps in front of Tapsi at once.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "On the path Tapsi shouts with both paws held up, scared; Mama has stepped between Tapsi and the big dog, holding one arm out calmly, Tapsi behind her; the big dog stops; the owner comes running up behind it.",
        },
        {
          id: "zurueck",
          text: "The lady calls the dog back. “Sorry! That was too fast.”",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "On the path the owner holds the big dog by its red collar a few steps away and says sorry with a worried, friendly face; Mama nods to her; Tapsi holds on tight to Mama's legs.",
        },
        {
          id: "zittern",
          text: "Tapsi shakes all over and cries. Mama sits down on the bench and holds Tapsi close.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Mama sits on the wooden bench in the front with Tapsi on her lap, holding Tapsi close in both arms; Tapsi cries into her sweater, trembling; far away on the path the owner walks off with the big dog beside her.",
        },
        {
          id: "atmen",
          text: "“You shouted stop, and I came,” says Mama. Slowly, Tapsi breathes in and out.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Mama sits on the wooden bench in the front with Tapsi on her lap and speaks softly, one paw on Tapsi's back; Tapsi breathes slowly, eyes still wet, calmer now; far away at the back of the meadow the owner and the big dog walk by the pond.",
        },
      ],
    },
    {
      id: "abstand",
      title: "From far away",
      pages: [
        {
          id: "weit",
          text: "Another day Tapsi sees the big dog far away on the meadow – and stops.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Tapsi and Mama walk hand in hand on the path in the front; far away at the back of the meadow the owner plays with the big dog; Tapsi has stopped and looks over, unsure.",
        },
        {
          id: "frage",
          text: "Mama asks: “Shall we go closer, stay here, or go another way? You decide.”",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Mama crouches beside Tapsi on the path in the front, at Tapsi's height, and asks kindly; Tapsi thinks, looking over at the big dog far away at the back of the meadow with its owner.",
        },
        {
          id: "bank",
          text: "“Stay. Here on the bench,” says Tapsi, and climbs up beside Mama.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Tapsi climbs onto the wooden bench in the front beside Mama, all alone, and points at the seat; Mama sits beside Tapsi; far away at the back of the meadow the owner and the big dog.",
        },
        {
          id: "schauen",
          text: "From the bench Tapsi watches the dog run, jump and fetch the stick.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Tapsi and Mama sit side by side on the wooden bench in the front; far away at the back of the meadow the big dog leaps after a stick its owner has thrown; Tapsi watches, curious and calm.",
        },
        {
          id: "winken",
          text: "The lady keeps her dog beside her and waves. Tapsi waves back, all alone.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Tapsi sits on the wooden bench in the front and waves with one paw, smiling a little; Mama beside Tapsi smiles; far away at the back of the meadow the owner holds the big dog by its collar beside her and waves back.",
        },
      ],
    },
    {
      id: "klein",
      title: "A little dog",
      pages: [
        {
          id: "klein",
          text: "Another day the lady comes with her little dog. It sits very still.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "kleiner_hund"],
          picture:
            "On the path the owner stands with the little dog sitting calmly at her feet; Tapsi stands beside Mama, holding her hand, and looks at the little dog, curious and only a little shy.",
        },
        {
          id: "darf",
          text: "Tapsi asks all alone: “May I stroke him?” – “Yes, gently.”",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "kleiner_hund"],
          picture:
            "Tapsi takes one step towards the owner and asks her, looking up; the owner crouches down beside the little dog and nods with a warm smile; Mama stands right behind Tapsi.",
        },
        {
          id: "schnuppern",
          text: "First Tapsi holds out a paw, very still. The little dog sniffs it.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "kleiner_hund"],
          picture:
            "Tapsi crouches and holds out one paw low and still; the little dog sniffs it gently with its nose; the owner holds the little dog's collar; Mama crouches beside Tapsi.",
        },
        {
          id: "streicheln",
          text: "Then Tapsi strokes his back, softly. His fur is warm!",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "kleiner_hund"],
          picture:
            "Tapsi gently strokes the little dog's back, beaming; the little dog sits calmly with its eyes half closed, enjoying it; the owner and Mama crouch on either side and smile.",
        },
      ],
    },
    {
      id: "abend",
      title: "At bedtime",
      pages: [
        {
          id: "zeigen",
          text: "At bedtime Tapsi shows the bunny: “First ask. Then a paw. Then the back.”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "In Tapsi's bedroom, Tapsi sits in bed in pyjamas holding the plush bunny on the blanket, holding out one paw to its nose to show how; Papa sits on the edge of the bed and watches with a smile.",
        },
        {
          id: "grosser",
          text: "“And the big dog?” asks Papa. Tapsi thinks: “Maybe one day. From the bench first.”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "In Tapsi's bedroom, Tapsi sits in bed in pyjamas hugging the plush bunny and thinks, looking up; Papa sits on the edge of the bed and listens kindly.",
        },
        {
          id: "schlafen",
          text: "Tapsi strokes the bunny's back, softly, softly – and falls asleep.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "In Tapsi's bedroom in the evening, Tapsi lies in bed under the blue blanket in pyjamas, eyes closing, one paw on the plush bunny's back; Papa tucks the blanket in and turns to go, smiling; the small lamp on the night table glows warm.",
        },
      ],
    },
  ],
};
