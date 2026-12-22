import type { NightWatchTranslation } from "./parents";

const R = "Alguien está despierto. Todo está bien.";

/** „Who Is Awake at Night?“ in Spanish, loaded with the Spanish texts (`texts-es-chapters.ts`). */
export const NIGHT_WATCH_ES: NightWatchTranslation = {
  chapters: { fenster: "En la ventana", stadt: "¿Quién está despierto?", daheim: "Buenas noches, Bruno" },
  pages: {
    abend: "Llega la noche al pueblito junto al mar. Bruno ya tiene puesta la pijama.",
    frage: "Bruno mira por la ventana. «¿Ya están todos dormidos?», pregunta.",
    zeigen: "«Todos no», dice mamá Osa. «Mira las ventanas encendidas. ¿Quién está despierto?»",
    baeckerei: `La panadera amasa una masa suave. Reposa toda la noche para los panecillos de la mañana. ${R}`,
    strasse: "Por la calle tranquila vienen dos luces redondas, despacio, muy despacio.",
    bus: `El autobús nocturno se detiene. El conductor lleva a todos a casa. ${R}`,
    weiter: "El autobús sigue su camino. Sus luces se hacen cada vez más pequeñas.",
    mond: "La luna está sobre los tejados. El pueblo está muy tranquilo.",
    krankenhaus: `En el hospital de niños, el enfermero arropa a una pequeñita. ${R}`,
    meer: "Allá lejos, junto al mar, una luz grande gira y gira.",
    leuchtturm: `El faro brilla toda la noche. El capitán lo ve y vuelve a casa. ${R}`,
    gaehnen: "Bruno bosteza un gran bostezo de oso. Mamá Osa le acaricia las orejas.",
    muell: "Detrás del portón grande, el camión de la basura también descansa. Mañana temprano sale otra vez.",
    schauen: "«Hay tantos despiertos», dice mamá Osa. «Cuidan de la noche. Tú puedes descansar».",
    lampe: "Bruno se acurruca en la cama. Mamá Osa apaga la lámpara.",
    tuer: `Al otro lado de la puerta, papá Oso está sentado en el pasillo y lee. ${R}`,
    dunkel: "Todo está oscuro, suave y calentito. Mamá Osa tararea una canción bajito.",
    draussen: "Afuera, en el pueblo, las lucecitas brillan suaves en la noche.",
    ende: "Buenas noches, Bruno. Mamá y papá están cerca. Todo está bien.",
  },
  parents: [
    "Este es un cuento para calmarse en compañía. Deje que su peque abra y cierre las solapas cuantas veces quiera. En el pueblo nadie le dice a Bruno que se duerma, y el cuento tampoco promete que su peque lo haga.",
    "Un buen momento es al principio de la noche, antes de cepillarse los dientes, no en la cama. Los pediatras aconsejan apagar todas las pantallas al menos una hora antes de dormir. Después de la última página, guarde el aparato y siga con una canción o simplemente con su voz.",
    "Muchos niños pequeños se preguntan qué pasa mientras duermen, y a algunos la oscuridad les parece grande y vacía. Saber que hay personas amables cuidando la noche, y que un adulto está cerca, puede consolar. Hable con su peque de quién conoce: una panadera, un conductor de autobús, un enfermero.",
    "«Alguien está despierto. Todo está bien» vuelve una y otra vez. Pronto su peque quizá lo diga con usted, también sin el libro, mirando por la ventana las luces de su propia calle.",
    "El trabajo de la noche es real: muchos panaderos empiezan en mitad de la noche, y algunos dejan reposar la masa toda la noche y hornean por la mañana. Los faros siguen brillando toda la noche, aunque hoy la mayoría funciona sola.",
  ],
};
