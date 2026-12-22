import type { NightWatchTranslation } from "./parents";

const R = "Jemand ist wach. Alles ist gut.";

/** „Who Is Awake at Night?“ in German, loaded with the German texts (`texts-de-chapters.ts`): the story is written English first. */
export const NIGHT_WATCH_DE: NightWatchTranslation = {
  chapters: { fenster: "Am Fenster", stadt: "Wer ist wach?", daheim: "Gute Nacht, Bruno" },
  pages: {
    abend: "Der Abend kommt in die kleine Stadt am Meer. Bruno hat schon seinen Schlafanzug an.",
    frage: "Bruno schaut aus dem Fenster. „Schlafen jetzt alle?“, fragt er.",
    zeigen: "„Nicht alle“, sagt Mama Bär. „Schau mal, die hellen Fenster. Wer ist da wach?“",
    baeckerei: `Die Bäckerin knetet weichen Teig. Er ruht die ganze Nacht, für die Brötchen am Morgen. ${R}`,
    strasse: "Die stille Straße herunter kommen zwei runde Lichter, langsam, ganz langsam.",
    bus: `Der Nachtbus hält. Der Fahrer bringt alle nach Hause. ${R}`,
    weiter: "Der Bus fährt weiter. Seine Lichter werden kleiner und kleiner.",
    mond: "Der Mond steht über den Dächern. Die Stadt ist ganz still.",
    krankenhaus: `Im Kinderkrankenhaus deckt der Pfleger ein kleines Kind zu. ${R}`,
    meer: "Weit draußen am Meer dreht sich ein großes Licht, rundherum und rundherum.",
    leuchtturm: `Der Leuchtturm leuchtet die ganze Nacht. Der Kapitän sieht ihn und fährt nach Hause. ${R}`,
    gaehnen: "Bruno gähnt ganz groß, wie ein Bär eben gähnt. Mama Bär streichelt ihm die Ohren.",
    muell: "Hinter dem großen Tor ruht auch das Müllauto. Früh am Morgen fährt es wieder los.",
    schauen: "„So viele sind wach“, sagt Mama Bär. „Sie passen auf die Nacht auf. Du kannst dich ausruhen.“",
    lampe: "Bruno kuschelt sich ins Bett. Mama Bär macht die Lampe aus.",
    tuer: `Vor der Tür sitzt Papa Bär im Flur und liest. ${R}`,
    dunkel: "Es ist dunkel und weich und warm. Mama Bär summt ein leises Lied.",
    draussen: "Draußen in der Stadt leuchten die kleinen Lichter sanft in der Nacht.",
    ende: "Gute Nacht, Bruno. Mama und Papa sind ganz nah. Alles ist gut.",
  },
  parents: [
    "Dies ist eine Geschichte, um gemeinsam zur Ruhe zu kommen. Lassen Sie Ihr Kind die Klappen öffnen und schließen, so oft es mag. Niemand in der Stadt sagt Bruno, dass er schlafen soll, und auch die Geschichte verspricht nicht, dass Ihr Kind einschläft.",
    "Eine gute Zeit dafür ist früh am Abend, vor dem Zähneputzen – nicht im Bett. Kinderärzte raten, mindestens eine Stunde vor dem Schlafen jeden Bildschirm auszuschalten. Legen Sie das Gerät nach der letzten Seite weg und machen Sie mit einem Lied weiter oder einfach mit Ihrer Stimme.",
    "Viele kleine Kinder fragen sich, was passiert, während sie schlafen, und manchen ist die Dunkelheit groß und leer. Zu wissen, dass freundliche Menschen auf die Nacht aufpassen – und dass ein Erwachsener in der Nähe ist –, kann trösten. Sprechen Sie darüber, wen Ihr Kind kennt: eine Bäckerin, einen Busfahrer, einen Pfleger.",
    "„Jemand ist wach. Alles ist gut“ kommt immer wieder. Bald sagt Ihr Kind es vielleicht mit Ihnen, auch ohne das Buch, beim Blick aus dem Fenster auf die Lichter Ihrer eigenen Straße.",
    "Die Arbeit in der Nacht gibt es wirklich: Viele Bäcker fangen mitten in der Nacht an, und manche lassen den Teig über Nacht ruhen und backen am Morgen. Leuchttürme leuchten noch immer die ganze Nacht, auch wenn die meisten heute von selbst arbeiten.",
  ],
};
