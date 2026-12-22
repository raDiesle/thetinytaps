import type { EverydayStory } from "./stories";

// „Everyone Is Different“ (idea U-24, 8 December 2026): in Tapsi's Kita group – the Kita of „Kita-Start“, with Mia and
// Bruno – everyone is different: Ben is very tall and Bruno very small, Mo wears glasses, Ella rides in a wheelchair,
// Ben speaks two languages, and Tapsi is the only fox, with a bushy tail. The children may ask each other about it, both
// ways round, so nobody is shown off as „the other one“. In the garden every one of them is needed: Mo spots the ball in
// the tree, Ben reaches it, Bruno crawls into the tunnel for it, and Ella is the train's engine. No lesson, no „don't
// laugh“ – the story only shows how good it is together. Written English first (root CLAUDE.md), translated into every
// app language. The Kita's play room and its garden, drawn from „Kita-Start“'s pictures.
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had. The
// one trouble stays being different in a group. Asking is the step of the children's own: practised early (more
// questions, both ways round), it comes back when it counts. Ben is quiet because nobody knows his words from home,
// until the group learns his hello. Then the hard part: the group plays bears, and Tapsi, the only fox, sits alone by
// the window – until Ella comes and asks, and says it is sometimes hard for her too. Tapsi shows the fox jump, and
// everyone jumps, Ella on her wheels. In the garden Tapsi asks Ella in turn why she only watches the sandpit, and they
// build where Ella can reach. At the end Tapsi draws the whole group, each one different, and the old circle closes it.

/** „Everyone Is Different“: the group's differences, questions both ways round, the only fox who feels alone, a game that needs everyone. */
export const DIFFERENT: EverydayStory = {
  id: "verschieden",
  emoji: "🌈",
  sort: "alltag",
  cover: "zug",
  long: true,
  chapters: [
    {
      id: "gruppe",
      title: "Everyone is different",
      pages: [
        {
          id: "gruppe",
          text: "In Tapsi's Kita group, everyone is different.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Morning circle on the round play rug: Tapsi, Bruno, Ben, Mo and Ella in her wheelchair at the rug's edge sit in a circle with Mia, everyone smiling and looking at each other.",
        },
        {
          id: "gross",
          text: "Ben is very tall, and Bruno is very small.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Ben and Bruno stand side by side by the toy shelf and laugh: Ben's head is far above Bruno's, Bruno stretches up on tiptoe; Tapsi, Mo and Ella watch and laugh too, Mia sits at the table.",
        },
        {
          id: "brille",
          text: "Mo wears glasses. Ella rides in a wheelchair – really fast!",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Ella rolls quickly across the room in her wheelchair, laughing, and Mo runs beside her pushing his round glasses up his nose; Tapsi, Bruno and Ben build with blocks on the rug, Mia watches.",
        },
        {
          id: "sprachen",
          text: "Ben speaks two languages: one at home and one here at the Kita.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "At the low round table Ben shows the others a picture book and talks with his paws, proud; Tapsi, Bruno, Mo and Ella in her wheelchair listen with interest; Mia sits beside them.",
        },
      ],
    },
    {
      id: "fragen",
      title: "Asking is fine",
      pages: [
        {
          id: "schwanz",
          text: "Ella asks: “Tapsi, why is your tail so bushy?” – “Foxes have tails like that!”",
          place: "kita_raum",
          cast: ["tapsi", "ella"],
          picture: "Ella in her wheelchair points curiously at Tapsi's big bushy tail; Tapsi turns round to show it off and laughs.",
        },
        {
          id: "raeder",
          text: "Tapsi asks: “Why do you have wheels?” – “My legs can't walk. My wheels take me everywhere!”",
          place: "kita_raum",
          cast: ["tapsi", "ella"],
          picture: "Tapsi looks curiously at the big wheels of Ella's wheelchair; Ella answers cheerfully and spins once on the spot to show how it goes.",
        },
        {
          id: "brillefrage",
          text: "Bruno asks Mo: “Why do you wear glasses?” – “With my glasses I see everything clearly!”",
          place: "kita_raum",
          cast: ["bruno", "mo"],
          picture: "By the low toy shelf Bruno looks up curiously at Mo's round red glasses; Mo points at his glasses and smiles proudly, explaining.",
        },
        {
          id: "klein",
          text: "Ben asks Bruno: “Why are you so small?” – “I'm still growing. And I'm really fast!”",
          place: "kita_raum",
          cast: ["bruno", "ben"],
          picture:
            "On the play rug tall Ben bends down to small Bruno and asks something kindly; Bruno grins up at him and is already setting off at a run to show how fast he is.",
        },
      ],
    },
    {
      id: "woerter",
      title: "Ben's words",
      pages: [
        {
          id: "leise",
          text: "In the morning circle Ben is very quiet. Nobody here knows his words from home.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Morning circle on the round play rug, seen closer, everyone facing us: tall Ben sits in the middle of the picture, the biggest figure, his head bowed, eyes looking down at his paws in his lap, mouth a small closed unsure line and ears a little down – he does not smile and says nothing; round him the others are smaller and chat with open mouths and lively paws: Tapsi with Bruno beside her at the left, Mo and Ella in her wheelchair at the right talking with Mia. There is only one Bruno, the one beside Tapsi, and nobody sits on the rug with the back to us.",
        },
        {
          id: "hallo",
          text: "Mia asks: “Ben, how do you say hello at home?” Ben whispers his word.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "In the circle on the play rug Mia leans towards tall Ben and asks him kindly; Ben looks up and whispers, a small smile starting; Tapsi, Bruno, Mo and Ella lean in to listen.",
        },
        {
          id: "nachsagen",
          text: "Everyone tries to say Ben's word. Ella says it the loudest – and Ben laughs.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "In the circle on the play rug Ella in her wheelchair calls out with her mouth wide open, the others try a word too with funny faces; tall Ben laughs out loud; Mia smiles.",
        },
        {
          id: "kitawort",
          text: "Now Ben's hello is a Kita word too. Every morning the whole group says it.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Morning in the play room: the whole group waves hello to each other in the circle on the play rug, tall Ben waving the biggest with a proud smile; Mia waves too.",
        },
      ],
    },
    {
      id: "garten",
      title: "We need everyone",
      pages: [
        {
          id: "ball",
          text: "Outside the ball is gone. Mo looks hard: “There – up in the tree!”",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Mo points up at the big tree, where a big red play ball is stuck between the lowest branches, just a little above the children's heads; Tapsi, Bruno, Ben and Ella look up; Mia stands near the sandpit.",
        },
        {
          id: "hoch",
          text: "Ben is tall. He stretches up high – and gets it down!",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Ben stands on tiptoe under the tree and reaches the big red play ball in the lowest branches with both paws; Tapsi, Bruno, Mo and Ella cheer below him; Mia smiles.",
        },
        {
          id: "tunnel",
          text: "Then the ball rolls into the tunnel. Bruno is small – he crawls in and fetches it!",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Bruno crawls out of the end of the crawl tunnel on the lawn holding the big red play ball up proudly; Tapsi, Ben, Mo and Ella wait at the tunnel's end and clap; Mia watches.",
        },
        {
          id: "zug",
          text: "Now they play train. Ella is the engine, and everyone holds on behind her!",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Ella rolls ahead across the lawn in her wheelchair as the engine, laughing; behind her Tapsi, Bruno, Mo and Ben walk in a line, each holding the one in front, like a train; Mia laughs and waves.",
        },
      ],
    },
    {
      id: "fuchs",
      title: "The only fox",
      pages: [
        {
          id: "baeren",
          text: "One morning the group plays bears. Everyone growls: “Grrr! We're bears!”",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "On the play rug Bruno, Ben, Mo and Ella in her wheelchair play bears, paws raised like claws and mouths open to growl, laughing; Mia growls along; Tapsi stands at the edge of the rug and watches.",
        },
        {
          id: "nicht",
          text: "Tapsi stops. “I'm not a bear. I'm the only fox here.”",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Tapsi stands still at the edge of the play rug and looks down at the own orange fur and bushy tail, unsure; behind Tapsi the bear children go on growling and laughing; Mia plays with them.",
        },
        {
          id: "allein",
          text: "Tapsi sits by the window, all alone. Being different feels hard today.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Tapsi sits alone on the floor by the big low window, knees pulled up and tail wrapped round, sad; at the back the other children play on the play rug with Mia and don't see it yet.",
        },
        {
          id: "ellakommt",
          text: "Ella sees Tapsi. She rolls over and asks: “Tapsi, what's wrong?”",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Ella in her wheelchair rolls up to Tapsi by the big low window and leans forward, asking kindly; Tapsi, sitting on the floor, looks up at her; the others play on the play rug at the back with Mia.",
        },
      ],
    },
    {
      id: "sprung",
      title: "The fox jump",
      pages: [
        {
          id: "sagen",
          text: "Tapsi says: “Everyone here is a bear. Only I'm a fox.” Ella says: “And only I have wheels.”",
          place: "kita_raum",
          cast: ["tapsi", "ella"],
          picture:
            "By the big low window Tapsi, sitting on the floor, talks quietly; Ella beside Tapsi in her wheelchair pats her big blue wheel and smiles a little.",
        },
        {
          id: "auch",
          text: "Ella says: “Sometimes that's hard for me too.” Then she asks: “How does a fox jump?”",
          place: "kita_raum",
          cast: ["tapsi", "ella"],
          picture:
            "By the big low window Ella in her wheelchair holds Tapsi's paw and talks softly, then asks with curious eyes; Tapsi listens, the sad face turning into a small smile, ears coming up again.",
        },
        {
          id: "springen",
          text: "Tapsi crouches down low and then pounces high – a real fox jump!",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "In the middle of the play rug Tapsi leaps high into the air with the front paws stretched forward and the bushy tail flying, like a fox pouncing; the bear children and Mia watch with open mouths.",
        },
        {
          id: "alle",
          text: "Now everyone does the fox jump. Ella pounces forward on her wheels – whoosh!",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "On the play rug Bruno, Ben and Mo jump high with their paws stretched forward like foxes, Ella in her wheelchair shoots forward with her arms out; Tapsi jumps with them, laughing; Mia claps.",
        },
      ],
    },
    {
      id: "sand",
      title: "Sand for Ella",
      pages: [
        {
          id: "sandkasten",
          text: "Another day in the garden, everyone digs in the sandbox. Ella only watches.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Tapsi, Bruno, Ben and Mo dig in the sandpit with the sand toys; Ella in her wheelchair stays a little away on the lawn and watches, quiet; Mia stands by the slide.",
        },
        {
          id: "ellafrage",
          text: "Tapsi goes to her and asks: “Ella, what's wrong?” – “I can't get into the sand.”",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "On the lawn Tapsi stands beside Ella's wheelchair and looks up at her, asking kindly; Ella shrugs a little sadly and points at the sandpit, where the others dig; Mia stands by the slide.",
        },
        {
          id: "rand",
          text: "Tapsi has an idea: “Then we'll dig here at the edge, right by your wheels!”",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Tapsi kneels at the sandpit's low wooden edge and waves Ella over (the sandpit stays exactly where it is in the first reference picture, and the ball is nowhere to be seen, never in the tree); Ella rolls her wheelchair right up to the edge; Bruno, Ben and Mo look up from digging; Mia smiles by the slide.",
        },
        {
          id: "burg",
          text: "Together they build a big sandcastle – with a tower by Ella's wheels.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "A big sandcastle stands at the sandpit's low wooden edge; Ella in her wheelchair pats its top tower, proud; Tapsi, Bruno, Ben and Mo kneel round it and cheer; Mia claps by the slide.",
        },
      ],
    },
    {
      id: "zusammen",
      title: "All together",
      pages: [
        {
          id: "malen",
          text: "Back inside, Tapsi draws the whole group: tall, small, glasses, wheels and a tail.",
          place: "kita_raum",
          cast: ["tapsi", "mia"],
          picture:
            "At the low round table Tapsi draws with crayons on a big sheet of paper, the group drawing showing six little figures side by side, one tall, one small, one with glasses, one with wheels and a fox; Mia sits beside Tapsi and looks.",
        },
        {
          id: "wand",
          text: "Mia hangs the group drawing on the wall. Everyone finds themselves in it.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Mia pins the group drawing to the wall – a big child's crayon drawing of six small figures holding paws: a tall bear, a small brown bear, a white bear, a fox, a little girl in a wheelchair and a grown-up; tall Ben, Bruno, Mo, Ella in her wheelchair and Tapsi stand in front of it, pointing at the little figures and laughing.",
        },
        {
          id: "kreis",
          text: "At the end they all sit in a circle and sing – each one different, all together.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia", "ben", "ella", "mo"],
          picture:
            "Everyone sits in a circle on the play rug and sings with mouths wide open, Ella in her wheelchair in the circle too; Mia claps along; all are happy.",
        },
      ],
    },
  ],
};
