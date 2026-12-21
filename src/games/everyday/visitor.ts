import type { EverydayStory } from "./stories";

// „Uncle Bear Comes to Visit“ (idea U-36, 8 December 2026): Uncle Bear, with a big beard and a deep voice, comes to visit,
// and Bruno hides behind Papa. Papa says Bruno may just look first, and nobody asks for a kiss or a hug. Uncle sits on
// the floor and builds a tower without looking at Bruno, Bruno comes closer, hands him a block, they build together,
// and at the end Bruno chooses how to say goodbye – wave, high five or hug: he waves. Being shy of strangers is healthy;
// give time, never push a child to hug or kiss, let it choose its greeting (where body safety begins). Scene C-25 and
// game J-15 show the same in short. Written English first (root CLAUDE.md), translated into every app language. The
// bear family's living room.
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had. At
// dinner the evening before, Papa tells Bruno Uncle Bear is coming, and Mama names the step of Bruno's own – saying
// hello his way, a wave, a high five or a hug –, which he tries out with his parents. Weeks later Uncle Bear comes
// again and rushes in for a big hug, much too fast: Bruno freezes, runs behind Papa and cries, and Uncle stops,
// kneels and says sorry. Papa names the scare, Uncle holds up a still paw, and Bruno chooses a high five; later he
// brings Uncle a book. On Sunday at the bakery Bruno hides behind Uncle, who tells the baker Bruno likes to look first;
// on the way home Bruno rides on Uncle's shoulders, and this time he chooses a hug – next time he chooses again.

/** „Uncle Bear Comes to Visit“: from the news at dinner over hiding, a tower and a hug much too fast to a high five and a hug of his own choosing. */
export const VISITOR: EverydayStory = {
  id: "besuch",
  emoji: "🧔",
  sort: "angst",
  cover: "klotz",
  long: true,
  chapters: [
    {
      id: "bald",
      title: "Uncle Bear is coming",
      pages: [
        {
          id: "erzaehlen",
          text: "At dinner Papa says: “Tomorrow Uncle Bear comes to visit. He's my brother.”",
          place: "kueche",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "At the kitchen table at dinner Papa Bear tells Bruno the news with a happy face; Bruno sits on his wooden child's chair and listens with his spoon in his paw; Mama Bear sits at the table's other end and smiles. The kitchen is lit by a clear white ceiling lamp, no orange or golden glow, and all three bears keep the deep dark chocolate-brown fur they have in the reference picture – Mama Bear exactly as dark as Papa Bear –, never warm, golden or caramel brown.",
        },
        {
          id: "kennen",
          text: "“Do I know him?” asks Bruno. “You were very little last time,” says Mama.",
          place: "kueche",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "Bruno looks up from his plate with a puzzled, thoughtful face; Mama Bear holds her paw low above the floor to show how little he was then; Papa Bear smiles beside Bruno.",
        },
        {
          id: "aussuchen",
          text: "Mama says: “You can say hello your way: a wave, a high five or a hug.”",
          place: "kueche",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "Mama Bear leans towards Bruno and counts on her fingers as she speaks, kind and calm; Bruno listens closely on his chair; Papa Bear nods beside him.",
        },
        {
          id: "ueben",
          text: "Bruno tries them out: he waves to Mama and gives Papa a high five.",
          place: "kueche",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "Bruno, kneeling up on his chair, gives Papa Bear a high five with a big grin while waving to Mama Bear with his other paw; both parents laugh.",
        },
      ],
    },
    {
      id: "besuch",
      title: "A visitor",
      pages: [
        {
          id: "kommt",
          text: "Ding-dong! Uncle Bear comes to visit. He has a big beard and a deep voice.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear has just come into the living room and greets Papa with a big friendly wave, laughing; Bruno stands beside Papa and stares up at Uncle Bear's big beard with wide eyes.",
        },
        {
          id: "verstecken",
          text: "Bruno hides behind Papa. He doesn't know Uncle very well yet.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Bruno hides behind Papa's legs and peeks out shyly at Uncle Bear; Papa rests a calm paw on Bruno's head; Uncle Bear stays where he is by the sofa and smiles gently.",
        },
      ],
    },
    {
      id: "schauen",
      title: "Just looking first",
      pages: [
        {
          id: "schauen",
          text: "Papa says: “You can just look first.” Nobody has to hug.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Papa crouches beside Bruno and speaks to him softly, an arm round him; Bruno stays close to Papa and looks over at Uncle Bear, who sits down on the sofa, relaxed.",
        },
        {
          id: "turm",
          text: "Uncle sits on the floor and quietly builds a tower of blocks.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear sits on the green rug and calmly stacks blocks into a small tower, not looking at Bruno; Bruno watches from beside Papa, who sits on the sofa.",
        },
        {
          id: "naeher",
          text: "Bruno watches. Then he comes a little closer.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Bruno has taken a few steps towards the rug and stands at its edge, watching the tower of blocks with interest; Uncle Bear keeps building quietly; Papa watches from the sofa and smiles.",
        },
      ],
    },
    {
      id: "zusammen",
      title: "Building together",
      pages: [
        {
          id: "klotz",
          text: "Bruno holds out a block. Uncle smiles: “Thank you! Up it goes.”",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Bruno, standing on the rug, holds out a red block to Uncle Bear with an outstretched arm; Uncle Bear, sitting on the rug, takes it with a warm smile; Papa watches from the sofa.",
        },
        {
          id: "hoch",
          text: "They build the tower higher and higher. Crash! Both laugh.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture: "The tower of blocks tumbles over on the rug; Bruno and Uncle Bear, sitting side by side, laugh out loud together; Papa laughs on the sofa.",
        },
      ],
    },
    {
      id: "tschuess",
      title: "Saying goodbye your way",
      pages: [
        {
          id: "waehlen",
          text: "Time to go. Uncle asks: “Wave, high five or a hug – you choose!”",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear, in the doorway of the living room, crouches down to Bruno's height and asks him kindly, holding up an open paw; Bruno stands in front of him and thinks; Papa stands behind Bruno.",
        },
        {
          id: "winken",
          text: "Bruno waves. “Bye, Uncle Bear!” Uncle waves back.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture: "Bruno waves happily to Uncle Bear, standing beside Papa; Uncle Bear, in the doorway of the living room, waves back with a big smile.",
        },
        {
          id: "abend",
          text: "In the evening Bruno says: “Next time maybe a high five.” Papa smiles: “You choose.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits on the light-brown sofa close to Papa Bear and tells him something, holding up his open paw as if for a high five; Papa Bear smiles and listens; the room is calm in the late-afternoon light.",
        },
      ],
    },
    {
      id: "zuschnell",
      title: "Too fast",
      pages: [
        {
          id: "wieder",
          text: "A few weeks later Uncle Bear comes again. “There's Bruno! Come here, a big hug!”",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear has just come into the living room, laughing loudly, and spreads his arms wide towards Bruno; Bruno stands on the green rug and looks up, startled; Papa Bear stands by the sofa.",
        },
        {
          id: "schnell",
          text: "Uncle comes over with open arms, much too fast. Bruno freezes.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear strides quickly across the rug towards Bruno with his arms wide open; Bruno stands stiff as a statue, his eyes wide and his ears flat; Papa Bear looks over from beside the sofa.",
        },
        {
          id: "weinen",
          text: "Bruno runs behind Papa and cries. His heart is beating fast.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Bruno clings to Papa Bear's legs from behind and cries, his face pressed against Papa; Papa Bear lays a calm paw on his back; Uncle Bear stands a few steps away on the rug, surprised.",
        },
        {
          id: "stopp",
          text: "Uncle stops and kneels down. “Oh, that was too fast. I'm sorry, Bruno.”",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear has stopped and kneels on the rug at a distance, his paws on his knees, with a sorry, gentle face; Bruno peeks out from behind Papa Bear's legs, his cheeks wet.",
        },
        {
          id: "erschreckt",
          text: "Papa says: “You got a scare. You still choose how to say hello.”",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Papa Bear crouches beside Bruno, an arm round him, and speaks softly; Bruno leans against Papa and listens, calmer now; Uncle Bear still kneels on the rug at a distance and waits.",
        },
      ],
    },
    {
      id: "abklatschen",
      title: "A high five",
      pages: [
        {
          id: "pfote",
          text: "Uncle holds up his paw, very still. “A high five, maybe? Or a wave?”",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear, still kneeling on the rug, holds up one open paw, very still and patient; Bruno stands beside Papa Bear and looks at the paw, thinking.",
        },
        {
          id: "atmen",
          text: "Bruno takes a deep breath. Then he walks over, one step, two steps.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Bruno walks slowly across the green rug towards Uncle Bear, taking a deep breath, brave and careful; Uncle Bear kneels and keeps his paw up; Papa Bear watches from behind.",
        },
        {
          id: "klatsch",
          text: "Clap! Bruno gives Uncle a high five. “What a high five!” Uncle laughs.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture: "Bruno slaps his paw against Uncle Bear's open paw in a high five; both of them laugh; Papa Bear claps his paws beside the sofa.",
        },
        {
          id: "vorlesen",
          text: "Later Bruno brings Uncle his book. “Will you read it to me?”",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear sits on the light-brown sofa with Bruno snuggled beside him and reads him a book with a red cover; Papa Bear sits in the other corner of the same sofa and smiles. There is only this one sofa in the room, at its place in the first reference picture.",
        },
      ],
    },
    {
      id: "unterwegs",
      title: "Out with Uncle Bear",
      pages: [
        {
          id: "baeckerei",
          text: "On Sunday Uncle and Bruno go to the bakery. The baker asks: “And who are you?”",
          place: "baeckerei",
          cast: ["bruno", "onkel", "baecker"],
          picture:
            "Bruno and Uncle Bear stand at the bakery counter; the baker leans over the counter and smiles at Bruno, asking him something; Bruno looks up at the baker, unsure.",
        },
        {
          id: "hinter",
          text: "Bruno hides behind Uncle's legs. Uncle says: “He likes to look first.”",
          place: "baeckerei",
          cast: ["bruno", "onkel", "baecker"],
          picture:
            "Bruno hides behind Uncle Bear's legs and peeks out at the baker; Uncle Bear rests a paw on Bruno's head and talks calmly to the baker, who nods kindly behind the counter.",
        },
        {
          id: "klein",
          text: "Bruno looks for a while. Then he waves to the baker, just a little.",
          place: "baeckerei",
          cast: ["bruno", "onkel", "baecker"],
          picture: "Bruno, still close to Uncle Bear's legs, gives the baker a small shy wave; the baker waves back with a big smile behind the counter.",
        },
        {
          id: "schultern",
          text: "On the way home Bruno asks: “Can I ride on your shoulders?”",
          place: "heimweg",
          cast: ["bruno", "onkel"],
          picture: "On the gravel path home Bruno looks up at Uncle Bear and holds up both arms, asking; Uncle Bear smiles down at him, pleased.",
        },
        {
          id: "hochoben",
          text: "Up he goes! From up there Bruno can see all the way home.",
          place: "heimweg",
          cast: ["bruno", "onkel"],
          picture:
            "Bruno rides on Uncle Bear's shoulders along the gravel path, holding on to his head and laughing; the bear family's house stands at the end of the path ahead.",
        },
        {
          id: "umarmen",
          text: "When Uncle leaves, Bruno chooses: a big hug. “Bye, Uncle Bear!”",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "In the doorway of the living room Bruno hugs Uncle Bear, who kneels down and hugs him back gently, smiling with his eyes closed; Papa Bear stands behind Bruno and smiles.",
        },
        {
          id: "naechstes",
          text: "Next time Bruno can choose again: a wave, a high five or a hug.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture: "Bruno stands at the living-room window beside Papa Bear and waves out of it, happy; Papa Bear has a paw on his shoulder.",
        },
      ],
    },
  ],
};
