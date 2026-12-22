import type { SleepyHouseTranslation } from "./parents";

const R = "Pst, kleines Haus. Gute Nacht.";

/** „The House That Couldn't Sleep“ in German, loaded with the German texts: the story is written English first. */
export const SLEEPY_HOUSE_DE: SleepyHouseTranslation = {
  chapters: { abend: "Alle sind müde", unten: "Unten", oben: "Oben", still: "Alles still" },
  pages: {
    haus: "Es ist ein windiger Herbstabend. Im kleinen Haus unter den Bäumen brennen alle Lichter.",
    gaehnen: "Drinnen gähnt Papa, Mama gähnt, und Tapsi gähnt auch. Alle sind müde.",
    wach: "Nur das Haus ist noch hellwach. Knarz, plitsch, summ, klapp!",
    los: "Papa geht schon ins Bett. Mama nimmt Tapsis Pfote: „Bringen wir auch das Haus ins Bett.“",
    laden: `Klapp, klapp! Der Laden schwingt im Wind. Tapsi macht ihn leise zu: klapp. ${R}`,
    kueche: "Tapp, tapp, tapp, in die Küche. Hier macht etwas plitsch, platsch.",
    hahn: `Plitsch, platsch, macht der Wasserhahn. Tapsi dreht ihn fest zu. Ein letztes kleines Plitsch. ${R}`,
    kuehlschrank: `Mmmm, summt der Kühlschrank. Seine Tür steht einen Spalt offen. Klick! ${R}`,
    leise: "Jetzt ist die Küche still. Mama macht das Licht aus, und beide schleichen hinaus.",
    schrank: `Im Flur geht die Schranktür auf, iiiek. Tapsi macht sie sanft zu. ${R}`,
    treppe: `Eine Stufe knarzt, knarz! Tapsi legt eine Socke darauf, wie eine kleine Decke. ${R}`,
    fluestern: "Oben ist es dämmrig und warm. Tapsi und Mama flüstern jetzt.",
    bad: `Huuu, pfeift das Badfenster. Mama hebt Tapsi hoch, und Tapsi macht es zu. ${R}`,
    flur: "Oben im Flur macht Mama das große Licht aus. Nur das kleine Nachtlicht leuchtet.",
    zimmer: "Zuletzt Tapsis eigenes Zimmer. Der Mond schaut zum Fenster herein.",
    vorhang: `Tapsi zieht den Vorhang zu, wusch, ganz leise. ${R}`,
    bett: "Tapsi kuschelt sich ins Bett. Mama zieht die Decke hoch und bleibt ganz nah.",
    lauschen: "Mama und Tapsi lauschen. Kein Knarz, kein Plitsch, kein Summ, kein Klapp.",
    ausatmen: "Dann atmet das ganze Haus aus, langsam und tief: haaah.",
    schnarchen: "Nur Papa hört man noch, er schnarcht leise nebenan. Rrr … pff.",
    ende: "Gute Nacht, kleines Haus. Gute Nacht, Tapsi. Mama ist ganz nah.",
  },
  parents: [
    "Diese Geschichte ist zum gemeinsamen Runterkommen. Lassen Sie Ihr Kind jeden Laden, jede Tür und jedes Fenster so oft schließen, wie es mag. Niemand im Haus muss sofort schlafen, und die Geschichte verspricht auch nicht, dass Ihr Kind es tut.",
    "Eine gute Zeit dafür ist früh am Abend, vor dem Zähneputzen – nicht im Bett. Kinderärzte raten, mindestens eine Stunde vor dem Schlafen alle Bildschirme auszuschalten. Legen Sie das Gerät nach der letzten Seite weg und gehen Sie zusammen durch Ihr eigenes Zuhause: Gute Nacht, Wasserhahn, Kühlschrank und Treppe.",
    "Lesen Sie von Seite zu Seite etwas leiser, und machen Sie jedes Geräusch sanfter als das vorige. „Pst, kleines Haus. Gute Nacht.“ kommt immer wieder: Bald sagt Ihr Kind es mit, auch ohne das Buch.",
    "Kleine Kinder lieben dieselbe Geschichte an vielen Abenden hintereinander. Dieselben wenigen Dinge in derselben Reihenfolge sagen ihnen jeden Abend ohne Worte, dass der Tag zu Ende geht.",
    "Ein Haus macht nachts wirklich Geräusche: Wenn es am Abend abkühlt, ziehen sich Holz und andere Baustoffe ein wenig zusammen und knarren oder knacken, und Wasserhahn, Kühlschrank und Wind tun das Ihre dazu. Wer sie als freundliche Geräusche eines Zuhauses hört, das sich für die Nacht bereit macht, findet die Dunkelheit vielleicht ein bisschen gemütlicher.",
  ],
};
