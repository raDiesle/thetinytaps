import type { EverydayStory } from "./stories";

// „Sunscreen Dots“ (21 December 2026, user feedback: the sun cream at the end of „Little Claws“ is a story of its own):
// the sun is out and Tapsi wants into the garden at once, but the sunscreen is cold and sticky. Mama doesn't insist; she
// holds out the tube, and Tapsi dabs the dots on nose and cheeks alone while Mama rubs them in. Sun hat on and out, in
// the hottest hour they play in the tree's shade, and when it is time for more, Tapsi makes the dots without help. Let
// the child put the cream on itself; shade, a hat and cream again every two hours (its parents' page). A short story.
// Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Three of its pages were
// the last section of „Little Claws“ and keep their pictures and recordings; the living room is „Abstillen“'s, the
// garden the one behind it (`pictures.ts`).
//
// Made long on 21 December 2026 (user request: every read-aloud story of about thirty pages), keeping every page it had
// and its one trouble, sunscreen and the sun. The next day at the playground the slide is too hot in the midday sun, and
// Tapsi remembers the tree: when the sun is hottest, look for shade. On holiday by the sea it goes well at first – the
// big umbrella, dots on the ears too –, then after the water, hot, sandy and tired, Tapsi won't have more and cries;
// Mama names it, Papa wraps Tapsi in a towel in the shade, and calm again Tapsi makes the dots. Back at the Kita, Bruno
// hides from the cold cream as Tapsi once did, and Tapsi shows him the dots – the step of Tapsi's own, practised from the
// first morning, passed on.

/** „Sunscreen Dots“: from „No, it's cold!“ over the dots, the shade, a hot slide and a hard day by the sea to showing Bruno. */
export const SUN_CREAM: EverydayStory = {
  id: "sonnencreme",
  emoji: "🧴",
  sort: "alltag",
  cover: "punkte",
  long: true,
  chapters: [
    {
      id: "sonne",
      title: "The sun is out",
      pages: [
        {
          id: "sonne",
          text: "The sun is shining! Tapsi wants to go out into the garden right away.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Bright morning sun through the window; Tapsi stands at the window on tiptoe, pointing out at the sunny green garden, eager to go out; Mama kneels on the rug behind Tapsi with the sun-cream tube in her paw, smiling.",
        },
        {
          id: "kalt",
          text: "Mama opens the sunscreen. “No! It's cold and sticky!” Tapsi turns away.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Bright morning sun through the window; Tapsi stands on the rug, turned half away with arms crossed and a scrunched-up face; Mama kneels on the rug holding the open sun-cream tube, calm and patient, not reaching for Tapsi.",
        },
      ],
    },
    {
      id: "punkte",
      title: "Sunscreen dots",
      pages: [
        {
          id: "selbst",
          text: "Mama holds out the tube. “Do you want to make the dots yourself?”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Bright morning sun through the window; Mama kneels on the rug and holds out the sun-cream tube towards Tapsi with a friendly smile; Tapsi looks back over the shoulder, curious now, starting to turn around and reach for it.",
        },
        {
          id: "punkte",
          text: "Tapsi dabs sunscreen dots on nose and cheeks. Dot, dot, dot!",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Bright morning sun through the window; Tapsi stands on the rug and dabs white sun-cream dots on the nose and both cheeks with one finger, very pleased; Mama kneels in front of Tapsi holding the sun-cream tube and laughs.",
        },
        {
          id: "verreiben",
          text: "Mama rubs them in. Tapsi giggles: “That tickles!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama kneels on the rug and gently rubs in the sun cream on Tapsi's cheeks with her fingertips; Tapsi scrunches up the face and giggles; the sun-cream tube lies on the rug beside them.",
        },
      ],
    },
    {
      id: "draussen",
      title: "Hat and shade",
      pages: [
        {
          id: "raus",
          text: "Sun hat on – and out into the garden!",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in the yellow sun hat runs happily out across the green grass into the sunshine, arms wide; Mama steps out of the open garden door of the house behind, smiling.",
        },
        {
          id: "schatten",
          text: "When the sun is hottest, Tapsi and Mama play in the shade of the tree.",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "The shade is the biggest thing in the picture: seen closer, the same round tree as on the page before stands just left of the middle, its trunk right beside the small picnic rug and its crown spreading over it; under the crown a big dark round pool of shade on the grass, the whole rug inside it, and Tapsi in the yellow sun hat and Mama sit on it fully in the shade and roll a big soft red ball to each other, laughing, their fur and clothes drawn in cooler, darker shade colours; only outside the shade do the lawn and the house wall shine bright in the sun.",
        },
        {
          id: "nochmal",
          text: "Later it's time for more sunscreen. Tapsi makes the dots without any help!",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "Everyone where they were on the page before, the whole picnic rug inside the round tree's big dark shadow, sunny grass only beyond its edge: Tapsi in the yellow sun hat dabs white sun-cream dots on the nose with one finger all on Tapsi's own, proud and smiling; Mama sits beside Tapsi on the small picnic rug holding the sun-cream tube, ready to rub them in.",
        },
      ],
    },
    {
      id: "rutsche",
      title: "Too hot for the slide",
      pages: [
        {
          id: "papa",
          text: "The next day Papa takes Tapsi to the playground. First Tapsi makes the dots alone.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Bright morning sun through the window; Tapsi stands on the rug and dabs white sun-cream dots on the nose and cheeks with one finger all on Tapsi's own, concentrating; Papa kneels in front of Tapsi holding the sun-cream tube and the yellow sun hat, smiling.",
        },
        {
          id: "hoch",
          text: "At the playground the sun is high. Tapsi runs straight to the red slide.",
          place: "spielplatz",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Bright midday sun high in a clear sky, short shadows; Tapsi in the yellow sun hat runs eagerly across the grass towards the small red slide; Papa walks behind Tapsi with a small bag over his shoulder.",
        },
        {
          id: "heiss",
          text: "Ouch, the slide is hot! Papa feels it too: “Too hot in the midday sun.”",
          place: "spielplatz",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Bright midday sun; Tapsi in the yellow sun hat stands at the foot of the small red slide and pulls one paw back from its shiny surface with a surprised face; Papa crouches beside Tapsi and touches the slide with his fingertips, nodding seriously.",
        },
        {
          id: "baum",
          text: "“When the sun is hottest, we look for shade.” Tapsi remembers: “Like under our tree!”",
          place: "spielplatz",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa crouches beside Tapsi in the yellow sun hat near the red slide and points to the wooden bench at the back, which stands in the cool dark shade of a big round tree; Tapsi points there too, remembering, with a bright smile; everything else lies in bright midday sun.",
        },
        {
          id: "bank",
          text: "On the bench in the shade, Tapsi and Papa share apple slices and drink water.",
          place: "spielplatz",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Seen close up, the bench big in the middle of the picture: Tapsi in the yellow sun hat and Papa sit side by side on the wooden bench under the big round tree, its trunk right beside the bench and its leafy crown over them, so the whole bench and both of them lie in the tree's dark, cool shade, dappled with leaf shadows; Tapsi drinks from Papa's water bottle, Papa holds a small plate of apple slices on his knee; the grass and the red slide shine bright in the sun beyond the shade.",
        },
        {
          id: "abends",
          text: "Late in the afternoon the sun is low, and the slide is cool again. Whee!",
          place: "spielplatz",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Warm late-afternoon light with long soft shadows; Tapsi in the yellow sun hat whizzes down the small red slide with arms up, laughing; Papa stands at its foot, ready to catch Tapsi, smiling.",
        },
      ],
    },
    {
      id: "meer",
      title: "A day at the sea",
      pages: [
        {
          id: "urlaub",
          text: "On vacation Tapsi, Mama and Papa go to the beach. The sun is shining!",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Bright sunny morning; Tapsi in the yellow sun hat walks onto the pale sand between Mama and Papa, holding both their paws and looking at the sea with big happy eyes; Papa carries a folded beach umbrella with wide blue and white stripes under one arm, Mama a bag.",
        },
        {
          id: "schirm",
          text: "Papa puts up a big umbrella. “Shade for everyone!”",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Papa pushes the pole of a big beach umbrella with wide blue and white stripes into the sand, and its round shadow falls on a big plain white beach towel; Tapsi in the yellow sun hat and Mama sit on the towel in the shade and look up at the umbrella, smiling.",
        },
        {
          id: "ohren",
          text: "Tapsi makes the dots alone: nose, cheeks – and on the ears too!",
          place: "strand",
          cast: ["tapsi", "mama"],
          picture:
            "A close-up of Tapsi from the chest up, framed tight like a photo, so the beach behind is only a blur of sand and blue sea under the striped umbrella's shade: Tapsi in the yellow sun hat raises one finger with a blob of white sun cream on its tip and touches it to the tip of one ear, which sticks out from under the hat's brim – finger and ear the biggest thing in the picture; three plain white sun-cream dots already shine on Tapsi's nose and on both cheeks; Tapsi's eyes look up towards the ear, very proud; at the picture's right edge only Mama's knee and her two paws are seen, resting in her own lap round the closed sun-cream tube; no grown-up paw is near Tapsi's head.",
        },
        {
          id: "wellen",
          text: "Then Tapsi splashes in the little waves with Papa. Splash!",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi in the yellow sun hat, trousers rolled up, stands where the little waves roll onto the wet sand and kicks up splashes, laughing; Papa stands beside Tapsi in the foam, holding Tapsi's paw; further back on the sand the striped beach umbrella, Mama sitting in its shade and waving.",
        },
        {
          id: "graben",
          text: "Under the umbrella Tapsi and Mama dig a big hole in the sand.",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "In the round shade of the striped beach umbrella Tapsi in the yellow sun hat and Mama kneel on the sand and dig a big hole together with their paws, sand flying; Papa sits on the white beach towel beside them and watches, smiling.",
        },
      ],
    },
    {
      id: "muede",
      title: "Sandy and tired",
      pages: [
        {
          id: "nein",
          text: "After the water it's time for more sunscreen. “No! No more!”",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi in the yellow sun hat, fur wet and sandy, stands on the sand beside the striped beach umbrella, stamping one foot and pushing away the sun-cream tube that Mama holds out; Mama kneels on the white beach towel in the shade, calm; Papa stands behind with a big soft towel over his arm.",
        },
        {
          id: "weinen",
          text: "Tapsi is hot, sandy and tired. Tapsi cries and kicks the sand.",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi in the yellow sun hat stands on the sand right beside the umbrella's shade, crying loudly with eyes squeezed shut and kicking at the sand; Mama kneels close by on the white beach towel with open arms, not grabbing; Papa crouches a little behind, calm, the big soft towel over his arm.",
        },
        {
          id: "schwer",
          text: "Mama sits down close: “You're tired, and everything is sandy. That's hard.”",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Mama sits on the white beach towel in the umbrella's round shade, close to Tapsi, and lays a gentle paw on Tapsi's back, looking at Tapsi kindly; Tapsi in the yellow sun hat stands beside her, still teary but looking at her now; Papa sits a little behind with the big soft towel.",
        },
        {
          id: "handtuch",
          text: "Papa wraps Tapsi in a soft towel. In the shade they listen to the waves.",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "In the round shade of the striped beach umbrella Papa sits on the white beach towel with Tapsi on his lap, Tapsi wrapped up to the chin in a big soft light-green towel, the yellow sun hat and the calm face peeking out, eyes half closed, listening; Mama sits close beside them; the little waves roll in beyond.",
        },
        {
          id: "wieder",
          text: "Then Tapsi brushes off the sand, takes the tube and makes the dots. Dot, dot, dot.",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Still in the umbrella's round shade, Tapsi in the yellow sun hat sits on Papa's lap with the light-green towel round the shoulders, holds the one sun-cream tube in one paw and dabs white sun-cream dots on the nose with a finger of the other, calm now, with a small smile; Mama kneels in front of them with empty paws, not touching Tapsi, and watches. There is only this one tube.",
        },
        {
          id: "besser",
          text: "Mama rubs them in very gently. Tapsi leans back against Papa: “Better now.”",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Mama gently rubs in the sun cream on Tapsi's cheeks with her fingertips; Tapsi in the yellow sun hat leans back against Papa's chest on his lap, relaxed, the light-green towel round the shoulders; all three sit in the round shade of the striped beach umbrella.",
        },
      ],
    },
    {
      id: "bruno",
      title: "Dots for Bruno",
      pages: [
        {
          id: "kita",
          text: "Back at daycare after the vacation, Mia gets the sunscreen out before garden time.",
          place: "kita_flur",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "In the cloakroom Mia kneels on the floor beside the long low bench with the sun-cream tube in her paw; Tapsi and Bruno stand in front of her, Tapsi holding the yellow sun hat, Bruno a small blue cap.",
        },
        {
          id: "kann",
          text: "Tapsi holds out a paw: “I can make the dots myself!”",
          place: "kita_flur",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Tapsi proudly holds out a paw towards the sun-cream tube in Mia's paw; Mia kneels by the long low bench and smiles, pleased; Bruno in his small blue cap stands a little behind Tapsi and frowns at the tube.",
        },
        {
          id: "versteckt",
          text: "But Bruno hides behind the bench. “No! It's cold!”",
          place: "kita_flur",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Bruno crouches behind the long low wooden bench, only his head in the small blue cap peeking over it, arms crossed and a scrunched-up face; Tapsi, white sun-cream dots on the nose and cheeks, turns and looks at him; Mia kneels by the bench holding the tube, patient.",
        },
        {
          id: "zeigen",
          text: "Tapsi shows him: “Look! Dot, dot, dot – and then it tickles!”",
          place: "kita_flur",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Tapsi kneels on the long low bench facing Bruno and dabs one more white sun-cream dot on Tapsi's own nose with one finger, showing him how, laughing; Bruno in his small blue cap peeks over the bench, curious now; Mia watches, smiling.",
        },
        {
          id: "probiert",
          text: "Bruno tries one dot on his nose – and grins.",
          place: "kita_flur",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Bruno in his small blue cap stands beside the long low bench and dabs one white sun-cream dot on his own nose with one finger, from the tube Mia holds out, and grins; Tapsi claps beside him; Mia kneels and smiles.",
        },
        {
          id: "garten",
          text: "Hats on! Tapsi and Bruno dig in the sandbox, in the big tree's shade.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "A closer view of the sandpit in the daycare garden: the big tree's dark-green leafy crown fills the whole top third of the picture right above the sandpit, and below it the whole sandpit, Tapsi in the yellow sun hat and Bruno in his small blue cap lie in its deep cool blue-green shadow, the sand there darker, dappled with a few small round spots of light; only a strip of grass along the picture's bottom edge and the lawn far behind shine bright yellow-green in the sun, so it is plain that the two play in the shade; they dig happily with sand toys; Mia sits on the grass beside the sandpit, in the shade too, never on its edge, and smiles.",
        },
      ],
    },
  ],
};
