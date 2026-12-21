import type { EverydayStory } from "./stories";

// „When Anger Comes“ (idea U-07, 7 December 2026): Bruno's tower falls and he is so angry that he stamps and shouts.
// Mama Bear sits down beside him and only names it („You're angry.“) – a tantrum is being overwhelmed, not disobeying.
// The limit stays: when he wants to throw a block she holds his paw and offers something allowed instead, stamping on a
// cushion. They blow the anger away, he grows quieter, they cuddle, and then they build the tower again together. A
// whole story from the start of the anger to all better, unlike the short scenes of „Alltagssituationen“. Written
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Bruno and Mama Bear are the ones
// of „Sleep Tight“, in the same clothes, in the bears' living room (`pictures.ts`).
//
// Made long on 21 December 2026 (user request: every everyday story some thirty pages), keeping all ten pages from
// before as they were. The one trouble stays the big anger, widened across days and places: right after the tower they
// practise the trick (stamp and blow); at dinner a broken banana brings the anger back and Bruno remembers to blow
// himself, while the banana stays broken (no reward, the limit holds); on the way home comes the hardest one – Bruno
// throws himself down on the path, can neither blow nor stamp, and Mama only stays close and waits until it ebbs; days
// later the tower falls again and Bruno names it himself („I'm angry!“), stamps on the cushion and blows on his own;
// and in the evening Papa Bear gets cross at a spilt milk jug, and Bruno hands him the trick. Nobody is called good or
// naughty; anger comes and goes, and someone stays.

/** „When Anger Comes“: from a falling tower, past stamping and blowing, a broken banana and a big anger on the way home, to Bruno blowing his anger away himself. */
export const ANGER: EverydayStory = {
  id: "wut",
  emoji: "🌋",
  sort: "wut",
  cover: "stampfen",
  long: true,
  chapters: [
    {
      id: "turm",
      title: "The tower falls",
      pages: [
        {
          id: "bauen",
          text: "Bruno builds a tall tower, block on block. Higher and higher!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno kneels on the rug and carefully puts one more wooden block on top of a tall wobbly tower of colourful blocks, tongue out in concentration; Mama Bear sits on the sofa behind him with a book and watches with a smile.",
        },
        {
          id: "kaputt",
          text: "Crash! The tower falls down. Bruno is so angry!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "The tower of colourful wooden blocks tumbles down and the blocks scatter over the rug; Bruno sits among them with clenched fists and a furious face, mouth wide open; Mama Bear on the sofa looks up from her book.",
        },
      ],
    },
    {
      id: "wut",
      title: "Big anger",
      pages: [
        {
          id: "stampfen",
          text: "Bruno stamps his feet and shouts: “No! No! No!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands among the scattered blocks, stamping one foot hard, fists clenched, shouting with his whole body, very angry; Mama Bear has put her book down and gets up from the sofa, calm.",
        },
        {
          id: "daneben",
          text: "Mama sits down beside him on the floor. She only says: “You're angry.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on the rug close beside Bruno, calm, her paws in her lap, looking at him kindly; Bruno stands among the scattered blocks, still angry, arms crossed, face red.",
        },
        {
          id: "werfen",
          text: "Bruno wants to throw a block. Mama holds his paw: “No throwing. You can stamp.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno holds a wooden block raised in one paw as if to throw it; Mama Bear, sitting beside him, gently holds his raised wrist, calm and firm, and with her other paw points at a big soft cushion on the rug.",
        },
        {
          id: "kissen",
          text: "Bruno stamps on the big cushion. Stamp, stamp, stamp!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stamps with both feet on a big soft round cushion on the rug, letting out the anger, fists clenched; Mama Bear kneels beside the cushion, there for him, calm.",
        },
      ],
    },
    {
      id: "leiser",
      title: "Getting calm",
      pages: [
        {
          id: "pusten",
          text: "Mama blows out slowly, and Bruno blows too. Fooo. The anger blows away.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno and Mama Bear sit face to face on the rug and both blow out a long slow breath with round lips, Bruno's fists opening, his face less angry now.",
        },
        {
          id: "ruhig",
          text: "Bit by bit Bruno gets quieter. His paws feel soft again.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on the rug, calm now, looking at his open soft paws, a little tired, the last of the anger gone from his face; Mama Bear sits beside him and lays a paw on his back.",
        },
      ],
    },
    {
      id: "gut",
      title: "All better",
      pages: [
        {
          id: "kuscheln",
          text: "Bruno climbs onto Mama's lap. They cuddle for a long time.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits curled up on Mama Bear's lap on the rug and hugs her, eyes closed; Mama Bear holds him in both arms, cheek on his head, the scattered blocks around them.",
        },
        {
          id: "neu",
          text: "Then they build the tower again together. “The tower fell. Now we build a new one.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno and Mama Bear kneel side by side on the rug and build a new tower of colourful wooden blocks together, Bruno placing a block on top with a happy smile, Mama Bear steadying the tower.",
        },
        {
          id: "ueben",
          text: "Mama says: “When the anger comes again, you can stamp and blow.” Bruno tries it: Fooo!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno and Mama Bear sit side by side on the rug beside the new tower of colourful wooden blocks; Bruno puffs out his cheeks and blows a long breath with round lips, practising, his eyes twinkling; Mama Bear blows along with him and smiles.",
        },
      ],
    },
    {
      id: "banane",
      title: "The broken banana",
      pages: [
        {
          id: "will",
          text: "At dinner Bruno wants a banana. But Mama has already peeled it for him!",
          place: "kueche",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on the wooden child's chair at the kitchen table and stares at a banana lying on his plate already peeled – only the bare pale-cream fruit, no yellow skin on it at all –, his face starting to frown; Mama Bear sits on the grown-up's chair beside him, still holding the empty yellow banana peel in her paw.",
        },
        {
          id: "bricht",
          text: "And then it breaks in two. “No! A whole banana!” The anger comes back, hot and big.",
          place: "kueche",
          cast: ["bruno", "mama_baer"],
          picture:
            "At the kitchen table Bruno holds up the two halves of the broken banana, one in each paw, his mouth wide open in an angry shout, ears back, cheeks red; Mama Bear on the chair beside him turns to him, calm.",
        },
        {
          id: "schreien",
          text: "Bruno pushes his plate away and shouts. Mama says: “You're angry. You wanted to peel it yourself.”",
          place: "kueche",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno on his child's chair pushes his plate with the two banana halves away across the table with both paws, shouting, fists clenched; Mama Bear sits close beside him and looks at him kindly, one paw resting on the table near his.",
        },
        {
          id: "erinnern",
          text: "Then Bruno remembers the trick. He puffs out his cheeks and blows: Fooo. And again: Fooo.",
          place: "kueche",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on his child's chair at the kitchen table with his cheeks puffed out and blows a long breath with round lips, his paws opening, the anger leaving his face; on his plate still lie the two halves of the broken banana, apart, peeled pale cream; Mama Bear beside him watches with a soft smile and blows quietly along.",
        },
        {
          id: "haelften",
          text: "The banana stays broken. Bruno eats one half, and Mama eats the other. Tomorrow he'll peel it himself.",
          place: "kueche",
          cast: ["bruno", "mama_baer"],
          picture:
            "At the kitchen table Bruno, calm again, eats one half of the banana; Mama Bear on the chair beside him eats the other half, and the two of them smile at each other.",
        },
      ],
    },
    {
      id: "weg",
      title: "A big anger on the way",
      pages: [
        {
          id: "vorlaufen",
          text: "On the way home Bruno wants to run ahead all by himself. “Stay with me, please,” says Mama.",
          place: "heimweg",
          cast: ["bruno", "mama_baer"],
          picture:
            "On the gravel path home Bruno pulls his paw out of Mama Bear's paw and leans forward to run ahead alone, pointing down the path to the house; Mama Bear stands beside him and holds out her open paw to him, calm and firm.",
        },
        {
          id: "hinwerfen",
          text: "Bruno throws himself down on the path. He kicks and screams. This anger is very, very big.",
          place: "heimweg",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno lies on his tummy on the gravel path, kicking his legs and screaming with his mouth wide open, fists beating the ground; Mama Bear stands a step away and looks down at him, calm, not angry.",
        },
        {
          id: "hier",
          text: "Mama kneels down close to him. “You're angry. I'm right here.” And she waits.",
          place: "heimweg",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear kneels on the gravel path close beside Bruno, her paws in her lap, calm and patient, looking at him kindly; Bruno still lies on the path, crying hard with his face hidden in his arms.",
        },
        {
          id: "nicht_pusten",
          text: "Bruno can't blow now, and he can't stamp. He only cries and cries. Mama stays with him.",
          place: "heimweg",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits curled up on the gravel path, crying with tears running down his cheeks, too upset to do anything; Mama Bear kneels right beside him, quiet and close, one paw resting lightly near him, waiting; the path and the hedges are quiet in the late-afternoon light.",
        },
        {
          id: "leise_pusten",
          text: "After a long time Mama blows softly: Fooo. Bruno listens. Then he blows too: Fooo.",
          place: "heimweg",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear, kneeling on the gravel path, blows out a soft slow breath with round lips; Bruno, still sitting on the path with wet cheeks, looks up at her and blows a breath too, his crying stopping.",
        },
        {
          id: "aufstehen",
          text: "Bruno gets up and stamps on the path: stamp, stamp! Then he holds out his paw to Mama.",
          place: "heimweg",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands on the gravel path and stamps one foot, the last of the anger, then holds out his paw towards Mama Bear; Mama Bear, getting up from her knees, reaches for his paw with a warm smile.",
        },
        {
          id: "heim",
          text: "“That was a big anger,” says Mama. “And now it's gone.” Paw in paw, they walk home.",
          place: "heimweg",
          cast: ["bruno", "mama_baer"],
          picture:
            "Seen from behind, Bruno and Mama Bear walk slowly along the gravel path towards the bear family's house, paw in paw, Bruno leaning tiredly against Mama's side, both calm, in warm late-afternoon light.",
        },
      ],
    },
    {
      id: "wieder",
      title: "The tower falls again",
      pages: [
        {
          id: "faellt",
          text: "Days later Bruno's tower falls down again. Crash! He feels the anger coming, hot in his tummy.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "The tower of colourful wooden blocks tumbles down onto the rug; Bruno kneels beside it with his paws pressed to his tummy and a frowning, angry face; Mama Bear sits on the sofa behind him with a book and looks up.",
        },
        {
          id: "sagen",
          text: "Bruno clenches his paws and says it himself: “I'm angry!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands among the scattered blocks with clenched fists and calls out loudly, angry but standing tall; Mama Bear on the sofa lowers her book and listens, calm.",
        },
        {
          id: "selbst",
          text: "He runs to the big cushion and stamps: stamp, stamp! Then he blows: Fooo.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stamps with both feet on the big soft round cushion on the rug and blows out a long breath with round lips at the same time, all by himself; Mama Bear stays on the sofa and watches with a soft smile.",
        },
        {
          id: "allein",
          text: "Mama smiles. “You were angry, and you stamped and blew. All by yourself.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno, calm again, sits on the big cushion and looks over to Mama Bear; Mama Bear has come down from the sofa and kneels beside him on the rug, smiling warmly at him; the blocks lie scattered on the rug.",
        },
        {
          id: "weiter",
          text: "Then Bruno builds the tower again, block by block. “It fell. Now I build a new one.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno kneels on the rug and builds a new tower of colourful wooden blocks on his own, putting one block on top with a content smile; Mama Bear kneels beside him and watches.",
        },
      ],
    },
    {
      id: "papa",
      title: "Papa is angry too",
      pages: [
        {
          id: "milch",
          text: "In the evening Papa's milk jug tips over. Everything is wet! “Oh no!” Papa grumbles.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "At the kitchen table a small white milk jug has tipped over and spilt milk runs across the table; Papa Bear, standing at the table, holds up his paws with a cross, grumbling face; Bruno sits on his child's chair and looks at Papa with big eyes.",
        },
        {
          id: "auch",
          text: "Bruno takes Papa's paw. “You're angry, Papa. Blow!” And Papa blows: Fooo.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno, standing on his child's chair, holds Papa Bear's paw in both of his and shows him how to blow, cheeks puffed; Papa Bear bends down to him and blows out a long breath with round lips, his cross face softening; the tipped milk jug lies on the table.",
        },
        {
          id: "vorbei",
          text: "Papa laughs and wipes the table. “Thank you, Bruno. The anger has blown away.”",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear laughs and wipes the kitchen table dry with a cloth, the milk jug standing upright again; Bruno on his child's chair laughs with him, proud.",
        },
      ],
    },
  ],
};
