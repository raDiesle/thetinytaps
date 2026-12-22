import type { SleepyHouseTranslation } from "./parents";

const R = "Shhh, casita. Buenas noches.";

/** „The House That Couldn't Sleep“ in Spanish, loaded with the Spanish texts; nothing about Tapsi that shows a gender. */
export const SLEEPY_HOUSE_ES: SleepyHouseTranslation = {
  chapters: { abend: "Todos tienen sueño", unten: "Abajo", oben: "Arriba", still: "Todo en calma" },
  pages: {
    haus: "Es una tarde de otoño con viento. La casita bajo los árboles tiene todas las luces encendidas.",
    gaehnen: "Dentro, Papá bosteza, Mamá bosteza y Tapsi bosteza también. Todos tienen sueño.",
    wach: "Solo la casa sigue bien despierta. ¡Cric, plic, mmm, plac!",
    los: "Papá se va a la cama primero. Mamá toma la patita de Tapsi: «Vamos a acostar también la casa».",
    laden: `¡Plac, plac! La contraventana se mece con el viento. Tapsi la cierra suavecito: plac. ${R}`,
    kueche: "Pasito a pasito, a la cocina. Aquí algo hace plic, ploc.",
    hahn: `Plic, ploc, hace el grifo. Tapsi lo cierra bien fuerte. Una última gotita. ${R}`,
    kuehlschrank: `Mmmm, zumba la nevera. Su puerta está entreabierta. ¡Clic! ${R}`,
    leise: "Ahora la cocina está en silencio. Mamá apaga la luz y salen de puntillas.",
    schrank: `En el pasillo, la puerta del armario se abre, iiic. Tapsi la cierra con cuidado. ${R}`,
    treppe: `¡Un escalón cruje, cric! Tapsi le pone un calcetín encima, como una mantita. ${R}`,
    fluestern: "Arriba hay poca luz y se está calentito. Tapsi y Mamá ahora susurran.",
    bad: `Uuuh, silba la ventana del baño. Mamá sube a Tapsi en brazos, y Tapsi la cierra. ${R}`,
    flur: "En el pasillo de arriba, Mamá apaga la luz grande. Solo brilla la lucecita de noche.",
    zimmer: "Por último, el cuarto de Tapsi. La luna se asoma por la ventana.",
    vorhang: `Tapsi corre la cortina, fiuuu, muy despacito. ${R}`,
    bett: "Tapsi se acurruca en la cama. Mamá sube la manta y se queda cerca.",
    lauschen: "Mamá y Tapsi escuchan. Ni un cric, ni un plic, ni un mmm, ni un plac.",
    ausatmen: "Entonces toda la casa suelta el aire, lento y hondo: haaah.",
    schnarchen: "Solo se oye a Papá, que ronca bajito en el cuarto de al lado. Rrr… pff.",
    ende: "Buenas noches, casita. Buenas noches, Tapsi. Mamá está aquí.",
  },
  parents: [
    "Es un cuento para calmarse juntos. Deje que su peque cierre cada contraventana, puerta y ventana tantas veces como quiera. Nadie en la casa tiene que dormirse enseguida, y el cuento tampoco promete que su peque lo haga.",
    "Un buen momento es temprano por la tarde, antes de lavarse los dientes, no en la cama. Los pediatras aconsejan apagar todas las pantallas al menos una hora antes de dormir. Después de la última página, guarde la pantalla y recorran juntos su casa dando las buenas noches al grifo, a la nevera y a la escalera.",
    "Lea un poco más bajito en cada página y haga cada ruido más suave que el anterior. «Shhh, casita. Buenas noches.» vuelve una y otra vez: pronto su peque lo dirá con usted, incluso sin el libro.",
    "A los niños pequeños les encanta el mismo cuento muchas noches seguidas. Las mismas pocas cosas en el mismo orden cada noche les dicen sin palabras que el día se acaba.",
    "Una casa de verdad hace ruidos por la noche: al enfriarse por la tarde, la madera y otros materiales se encogen un poco y crujen o chasquean, y el grifo, la nevera y el viento ponen los suyos. Escucharlos como ruidos amables de un hogar que se prepara para la noche puede hacer que la oscuridad parezca un poco más acogedora.",
  ],
};
