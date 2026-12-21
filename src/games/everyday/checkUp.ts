import type { EverydayStory } from "./stories";

// „Tapsi at the Children's Doctor“ (idea H-13, 21 December 2026): the third long story of some thirty pages (user
// request, 21 December 2026: new everyday stories of about thirty pages), the routine check-up a toddler has at two or
// three (the U7 and U7a in Germany), told step by step so that nothing at the real one is new: weighed and measured in
// vest and pants, the cold stethoscope, ears and mouth, the little hammer, a few play tasks. No needle and no
// vaccination in it – „The Little Prick“ tells that. At home Papa plays it through with the toy doctor's kit, and Tapsi
// finds the step of its own: „Bunny first!“ – the plush bunny is examined first, then Tapsi. In the middle it is really
// too much: at the ear light Tapsi turns away and cries, the doctor puts the light down and waits, and on Mama's lap
// Tapsi asks for Bunny first, as at home. The lion's „Aaah!“ practised at home opens the mouth. Honest: the room is a
// bit cool, the stethoscope cold, the ear light feels funny; nothing is said about hurting, and nobody calls Tapsi brave
// or promises a treat for it – the lion sticker comes at the end for every child. The doctor is the bear woman in a white
// coat of the other doctor's stories. Written English first (root CLAUDE.md), translated into every app language.

/** „Tapsi at the Children's Doctor“: from trousers grown too short, past the waiting room and the ear light, to Bunny's check-up in bed. */
export const CHECK_UP: EverydayStory = {
  id: "kinderarzt",
  emoji: "🩺",
  sort: "arzt",
  cover: "aaah",
  long: true,
  chapters: [
    {
      id: "wachsen",
      title: "Grown so big",
      pages: [
        {
          id: "hose",
          text: "Tapsi's trousers are too short. “Look how much you've grown!” laughs Mama.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi stands on the round rug and looks down in surprise at the light-blue trousers, which end high above the ankles, much too short; Mama kneels in front of Tapsi, holds one trouser leg between two fingers and laughs warmly.",
        },
        {
          id: "morgen",
          text: "“Tomorrow we're going to the children's doctor,” says Mama. “She looks at how you're growing.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama sits in the big mustard-yellow armchair with Tapsi on her lap and tells something calmly, one paw held flat high above Tapsi's head as if measuring; Tapsi looks up at the paw with curiosity.",
        },
        {
          id: "fragen",
          text: "“What does she do?” – “She listens to your heart and looks into your ears and your mouth.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama sits in the big mustard-yellow armchair and gently touches Tapsi's ear with one finger; Tapsi stands in front of her, hugging the plush bunny, and listens with big eyes, a little unsure.",
        },
      ],
    },
    {
      id: "spielen",
      title: "Playing doctor",
      pages: [
        {
          id: "koffer",
          text: "Papa opens the toy doctor's kit. Inside are a stethoscope, a little light and a little hammer.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa and Tapsi sit on the round rug; between them lies the open toy doctor's kit, and Tapsi lifts out the toy stethoscope with both paws, eyes shining; Papa points at the toy ear light and the toy hammer still lying in the kit.",
        },
        {
          id: "herz",
          text: "Tapsi listens to Papa's heart. Boom, boom, boom! “Papa, your heart is drumming!”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa sits on the round rug, leaning back on his paws; Tapsi kneels in front of him, wears the toy stethoscope in the ears and holds its round end to Papa's chest, listening with big, delighted eyes; Papa smiles.",
        },
        {
          id: "hasezuerst",
          text: "Then it's Tapsi's turn. But Tapsi says: “Bunny first!” So Papa listens to Bunny first.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa kneels on the round rug and holds the round end of the toy stethoscope to the tummy of the plush bunny, very seriously; Tapsi holds the plush bunny out towards him with both paws and watches, proud of the idea.",
        },
        {
          id: "ohr",
          text: "Papa shines the little light into Tapsi's ear. It tickles. Tapsi giggles.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi sits on the round rug with the head tilted to one side, the plush bunny in the lap, and giggles; Papa kneels beside Tapsi and gently holds the toy ear light near Tapsi's ear, smiling.",
        },
        {
          id: "loewe",
          text: "“And now open wide, like a lion: Aaah!” Tapsi roars, and Papa falls over laughing.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi stands on the round rug with the mouth wide open like a roaring lion, both paws raised like claws, full of fun; Papa has tipped over backwards on the rug, laughing, his legs in the air.",
        },
      ],
    },
    {
      id: "warten",
      title: "In the waiting room",
      pages: [
        {
          id: "fische",
          text: "At the doctor's there is a big tank of fish. Tapsi's nose touches the glass.",
          place: "wartezimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi stands in front of the round fish tank on the low cabinet, the plush bunny under one arm, the nose pressed to the glass, watching the orange fish with wonder; Mama stands right behind Tapsi and smiles.",
        },
        {
          id: "lang",
          text: "Waiting takes a long time. Tapsi wriggles and sighs. “When is it our turn?”",
          place: "wartezimmer",
          cast: ["tapsi", "mama"],
          picture:
            "The waiting room exactly as on the page before, the round fish tank on its low cabinet in the front left; behind it Mama sits on one of the row of light-wooden chairs; Tapsi hangs over the chair beside her upside down, legs in the air, head almost on the floor, sighing and bored, the plush bunny on the seat; Mama looks at Tapsi with a patient smile.",
        },
        {
          id: "zaehlen",
          text: "Mama and Tapsi count the fish together. “One, two, three … six orange fish!”",
          place: "wartezimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama kneels in front of the round fish tank with Tapsi standing close beside her, the plush bunny in Tapsi's arm; unlike the page before, the round tank now holds exactly six small orange fish, smaller than before so all fit, four in an upper row and two in a lower row, well apart, each whole and plainly seen – six, no more and no fewer; both point at them and count, Tapsi with the fingers of one paw spread out, laughing.",
        },
        {
          id: "aufrufen",
          text: "A door opens. “Tapsi, please!” calls the doctor with a smile. Tapsi holds Mama's paw tight.",
          place: "wartezimmer",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "The doctor stands in an open door at the back and waves with a warm smile; Tapsi stands in the middle of the waiting room, holds Mama's paw tightly with one paw and the plush bunny with the other, and looks at the doctor a little shyly; Mama smiles at the doctor.",
        },
      ],
    },
    {
      id: "messen",
      title: "How big, how heavy?",
      pages: [
        {
          id: "ausziehen",
          text: "In the doctor's room Tapsi takes off T-shirt and trousers. Brr, it's a little cool.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants stands on the floor and hugs both arms round the own body with a little shiver, the plush bunny pressed under one arm; Mama kneels beside Tapsi and folds the light-blue T-shirt and trousers onto the chair; the doctor stands by her desk and smiles kindly.",
        },
        {
          id: "waage",
          text: "Tapsi stands on the scales and holds very still. Beep! The doctor writes it down.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants stands very still on the flat floor scales, arms stiff at the sides, concentrating, looking down at own feet; the doctor bends forward to look at the scales and holds a pen and a small card; Mama stands beside them holding the plush bunny.",
        },
        {
          id: "giraffe",
          text: "Then Tapsi stands tall against the giraffe on the wall. “Up to its neck!” says the doctor.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants stands right at the back wall, behind the floor scales, the back pressed flat against the tall painted giraffe between its legs, stretching up on tiptoe and laughing, the top of Tapsi's head reaching just where the giraffe's long neck begins; the doctor holds a flat wooden ruler level on Tapsi's head, its end touching the giraffe's neck; Mama watches, holding the plush bunny, and laughs too.",
        },
      ],
    },
    {
      id: "hoeren",
      title: "Listening to the heart",
      pages: [
        {
          id: "stethoskop",
          text: "The doctor shows Tapsi her stethoscope. Tapsi may hold it. The round end is cold.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants sits on the edge of the examination couch and holds the round end of the doctor's stethoscope in one paw, touching it with a finger and making a face at how cold it is; the doctor crouches in front of Tapsi, still wearing the stethoscope's ear pieces round her neck, and smiles; Mama stands beside the couch.",
        },
        {
          id: "hasehoeren",
          text: "“Bunny first?” asks Tapsi. The doctor nods and listens to Bunny's tummy.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "The plush bunny sits on the examination couch beside Tapsi in vest and pants; the doctor holds the round end of her stethoscope to the bunny's tummy and listens with a serious, kind face; Tapsi watches closely with a small proud smile; Mama stands beside the couch.",
        },
        {
          id: "atmen",
          text: "Now Tapsi. “Breathe in deeply, and out again,” says the doctor. Tapsi breathes like a big balloon.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants sits on the examination couch, the cheeks puffed out and the chest big with a deep breath; the doctor holds the round end of her stethoscope gently to Tapsi's back and listens; Mama stands beside them holding the plush bunny.",
        },
        {
          id: "eigenesherz",
          text: "Then Tapsi may listen too. Boom, boom, boom! That's Tapsi's very own heart.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants sits on the examination couch wearing the doctor's stethoscope in the ears, holding its round end to the own chest, eyes wide with amazement; the doctor sits back on her stool beside the couch with both empty paws resting on her knees, nothing round her neck, only the open collar of her white coat (unlike the reference picture, where she wears it): there is only the one stethoscope, going from Tapsi's ears down to its round end, which Tapsi holds to the own chest with both paws; Mama beams.",
        },
      ],
    },
    {
      id: "ohren",
      title: "Ears and mouth",
      pages: [
        {
          id: "lampe",
          text: "Then the doctor takes a little light for the ears. Tapsi turns away. “No!”",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "The room exactly as on the pages before: the couch along the left wall, the painted giraffe in the middle of the back wall, the desk under the window on the right; Tapsi in vest and pants sits on the examination couch and turns away, both paws over the ears, the eyes squeezed shut; the doctor sits on a stool in front of the couch holding the small grey ear light; Mama stands beside the couch and reaches out a paw to Tapsi.",
        },
        {
          id: "weinen",
          text: "Tapsi cries and hides in Mama's arms. Right now everything is too much.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Mama stands beside the examination couch and holds Tapsi in vest and pants close in her arms; Tapsi cries with the face hidden against her shoulder; the doctor sits back on her stool a little way off, her paws in her lap, looking kind and calm.",
        },
        {
          id: "pause",
          text: "“That's all right,” says the doctor. “We'll take a little break.” She puts the light down and waits.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "The doctor puts the small grey ear light down on her desk and turns back with empty paws and a gentle smile; Mama sits on the chair beside the examination couch with Tapsi in vest and pants on her lap, stroking Tapsi's back; Tapsi has stopped crying, sniffs and peeks at the doctor.",
        },
        {
          id: "schoss",
          text: "On Mama's lap Tapsi holds Bunny out. “Bunny first,” whispers Tapsi.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants sits on Mama's lap on the chair, leaning back against her, and holds the plush bunny out towards the doctor with both paws; the doctor sits on her stool in front of them, the small grey ear light in her paw again, and nods with a warm smile; Mama has both arms round Tapsi.",
        },
        {
          id: "haseohr",
          text: "The doctor looks into Bunny's ear: all fine! Then into Tapsi's ears. It feels funny, and then it's done.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants sits on Mama's lap, the head leaning against Mama's chest, holding the plush bunny; the doctor gently holds the small grey ear light at Tapsi's ear and looks in; Tapsi holds still with a funny, scrunched-up face; Mama holds Tapsi close.",
        },
        {
          id: "aaah",
          text: "“And now like a lion?” Aaah! Tapsi opens wide, and the doctor looks right inside.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Close up: Tapsi in vest and pants sits on Mama's lap and opens the mouth wide like a roaring lion, paws raised like claws, the eyes bright and full of fun, the plush bunny in Mama's paw; the doctor shines the small grey ear light into Tapsi's mouth and laughs; Mama laughs over Tapsi's shoulder.",
        },
      ],
    },
    {
      id: "hammer",
      title: "Tap, jump!",
      pages: [
        {
          id: "knie",
          text: "Tap! The little rubber hammer taps Tapsi's knee, and the leg kicks up all by itself!",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants sits on the edge of the examination couch with the legs hanging down; the doctor gently taps just below one knee with the small reflex hammer, and that leg kicks up by itself; Tapsi stares at it with the mouth open in surprise; Mama, holding the plush bunny, laughs.",
        },
        {
          id: "nochmal",
          text: "“Again!” laughs Tapsi. Tap, kick! Tap, kick! Even the doctor has to laugh.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants sits on the edge of the examination couch, laughing out loud with the head thrown back, one leg kicking up; the doctor holds the small reflex hammer and laughs too; Mama, holding the plush bunny, claps her paws.",
        },
        {
          id: "turm",
          text: "Then Tapsi builds a tower at the little table. One, two, three, four blocks – it stands!",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi in vest and pants kneels on a small chair at the low children's table and carefully puts a fourth wooden block on a little tower of blocks, the tongue poking out in concentration; the doctor sits on a small chair across the table and watches with interest; Mama stands behind Tapsi.",
        },
      ],
    },
    {
      id: "fertig",
      title: "All done",
      pages: [
        {
          id: "aufkleber",
          text: "All done! Tapsi gets dressed again, and the doctor has a sticker with a lion on it.",
          place: "vorsorge",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Tapsi, dressed again in the light-blue T-shirt and trousers, stands in front of the doctor and holds out a paw; the doctor crouches and sticks a round lion sticker on the back of Tapsi's paw; Tapsi looks at it, pleased; Mama stands behind Tapsi holding the plush bunny.",
        },
        {
          id: "tschuess",
          text: "“Bye-bye, Tapsi! Bye-bye, Bunny!” On the way out Tapsi waves to the fish too.",
          place: "wartezimmer",
          cast: ["tapsi", "mama", "aerztin"],
          picture:
            "Mama and Tapsi walk paw in paw past the round fish tank towards the door; Tapsi, with the round lion sticker on one paw and the plush bunny under the arm, waves to the orange fish; the doctor stands in the open door at the back and waves goodbye.",
        },
        {
          id: "doktor",
          text: "At home Tapsi is the doctor. Papa has to say “Aaah”, and Bunny is measured against the door.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs", "mama"],
          picture:
            "Papa sits on the round rug with his mouth wide open, saying aah; Tapsi kneels in front of him wearing the toy stethoscope and shines the toy ear light into his mouth, very serious and busy; Mama sits on the green sofa holding the plush bunny up tall like a patient waiting, laughing.",
        },
        {
          id: "abend",
          text: "In bed Tapsi listens to Bunny's tummy once more. “All fine,” whispers Tapsi, and yawns.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening, the small lamp is lit. Tapsi in pyjamas lies in the wooden bed under the blue blanket and holds the round end of the toy stethoscope to the tummy of the plush bunny, yawning, eyes half closed; Mama sits on the edge of the bed and smiles lovingly.",
        },
      ],
    },
  ],
};
