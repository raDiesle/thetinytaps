import type { IdeaArea } from "./types";

/** P: encouraging sentences for the child to print, for the book „Gefühle“ (idea round, 7 December 2026, high priority; research „mutmach-saetze“). */
export const encouragingWordsIdeas: IdeaArea = {
  prefix: "P",
  emoji: "💛",
  title: "Mutmach-Sätze zum Ausdrucken",
  intro:
    "Kurze Sätze, die ein Kind stärken („Schön, dass du da bist.“, „Weinen ist okay. Ich bin bei dir.“), zum Ausdrucken und Aufhängen, jeder mit einem gemalten Bild der Fuchs- oder Bärenfamilie. Vom Nutzer als hohe Priorität gewünscht (7. Dezember 2026). Die Sätze und ihre Regeln stehen in der Recherche „mutmach-saetze“: bedingungslos geliebt sein, Gefühle dürfen sein, Mühe und Probieren, Fehler gehören dazu, der eigene Körper, Hilfe holen, wir gehören zusammen – nie Vergleich („der Beste“), nie Lob einer festen Eigenschaft („so schlau“, „stark“, „hübsch“), nie „brav“ oder bedingte Liebe. Jeder Satz ist schlicht, kurz und von uns, keiner aus einem Lied, Buch, Film oder Programm; „Du bist gut, so wie du bist“ steht als Satz, nie als Titel. Für Zwei- und Dreijährige spricht der Große („Ich hab dich lieb“), Ich-Sätze zum Nachsprechen erst ab vier (P-04). Übersetzt wird je Sprache in einer Form, die sich nicht nach Junge oder Mädchen ändert (Ich-, Wir- oder unpersönliche Sätze, keine Vergangenheit). Im Bild handelt das Kind, der Große ist daneben.",
  ideas: [
    {
      id: "P-01",
      emoji: "🖼️",
      title: "Das Mutmach-Poster",
      text: "Ein Poster mit den zehn Sätzen der Recherche (⭐), jeder mit einem kleinen gemalten Bild: Mama Bär hält das weinende Bärenkind („Weinen ist okay. Ich bin bei dir.“), Papa Fuchs und Fuchskind bauen den umgefallenen Turm neu („Fehler sind okay. Wir lernen dabei.“), Fuchskind hält am Beckenrand Papas Hand und taucht einen Zeh ein („Mut darf klein sein.“), Bärenkind sagt beim Kitzeln „Stopp!“, und Oma Bär hört auf („Dein Körper gehört dir.“). Oben auf Wunsch der Name des Kindes („Für Mila“), nur im Browser eingesetzt, nichts wird gesendet. A4 und A3, in jeder App-Sprache. Gedruckt mit dem Druck-Assistenten der Belohnungstafel (eine neue Art neben den Tafeln, auch als Fotoabzug) oder auf einer eigenen Seite im Buch „Gefühle“ – das entscheidet der Nutzer. In der App selbst zeigt ein Tipp auf einen Satz sein Bild groß, und Tapsis Stimme liest ihn (Aufnahme erst auf Wunsch). Bilder kommen in die Bilder-Warteschlange (zehn kleine, Lite-Bogen). Vor dem Veröffentlichen prüft der Nutzer den Titel im Markenregister (P-06); der Titel ist ein eigener, nie „Du bist gut, so wie du bist“ oder „Ich bin genug“.",
      why: "Eltern suchen Mutmach-Sprüche und Affirmationen für Kinder, und fast alles im Handel lobt Eigenschaften („Ich bin schlau“, „Ich bin stark“), was die Forschung kritisch sieht. Ein Poster, das sich auf die Forschung stützt, kostenlos, mit Fuchs und Bär und in sieben Sprachen, hängt im Kinderzimmer – und erinnert vor allem die Großen daran, was sie sagen wollen.",
      effort: "M",
      high: true,
    },
    {
      id: "P-02",
      emoji: "🃏",
      title: "Mutmach-Karten zum Ausschneiden und das Mutmach-Glas",
      text: "Alle Sätze der Recherche (rund 36) als Karten, acht auf einem A4-Bogen zum Ausschneiden, vorn Bild und Satz, hinten eine Zeile für Eltern, wann der Satz passt („Wenn etwas nicht klappt“, „Beim Abschied an der Kita“). Nach Themen gefärbt (geliebt, Gefühle, probieren, Fehler, Mut, Körper, Hilfe, wir). Dazu ein Etikett für ein „Mutmach-Glas“: jeden Morgen zieht das Kind eine Karte, und der Große liest sie vor. Die Bilder als eigene Bogen in der Warteschlange.",
      why: "Karten lassen sich wählen, mitnehmen (in die Kita-Tasche) und immer wieder neu ziehen; die Zeile für Eltern macht aus einem Spruch eine Hilfe im richtigen Moment – Papilio betont, dass Zuspruch konkret und ehrlich sein muss.",
      effort: "M",
      high: true,
    },
    {
      id: "P-03",
      emoji: "🌙",
      title: "Ein Mutmach-Satz zur guten Nacht",
      text: "Am Ende des Abends im Tagesplan (oder bei „Schlafen“) zeigt die App einen der Sätze mit seinem Bild, und Tapsis Stimme sagt ihn leise: „Schön, dass du da bist. Gute Nacht.“ Jeden Abend ein anderer, in fester Reihenfolge, ohne Zählen und ohne Sterne. Eltern können ihn auch selbst sagen (Stimme aus wie in den Kapitelbüchern). Aufnahmen erst, wenn der Nutzer sie bestellt.",
      why: "Feste Rituale stärken Selbstvertrauen (Zero to Three), und der Abend ist der ruhigste Moment dafür. So kommen die Sätze auch zu Familien, die nichts ausdrucken.",
      effort: "S",
      high: true,
    },
    {
      id: "P-04",
      emoji: "🗣️",
      title: "Ich-Sätze zum Nachsprechen für Größere",
      text: "Eine zweite Reihe für Kinder ab etwa vier, die sich selbst Mut zusprechen: nur konkrete Sätze, die zu ihrer Erfahrung passen – „Ich darf Hilfe holen.“, „Ich probiere es nochmal.“, „Ich darf wütend sein, hauen nicht.“, „Mein Körper gehört mir.“ (als Satz, nie als Überschrift), „Ich darf Nein sagen.“ Nie pauschal („Ich bin toll“, „Ich bin schlau“). Als Karten wie P-02 oder als zweite Seite des Posters.",
      why: "Lautes Selbstgespräch wird zwischen drei und fünf zu einem Werkzeug, sich selbst zu lenken; pauschale Ich-Sätze können aber das Gegenteil bewirken (Wood 2009), konkrete nicht.",
      effort: "S",
      high: true,
    },
    {
      id: "P-05",
      emoji: "📝",
      title: "Warum diese Sätze – eine Seite für Eltern und für Suchmaschinen",
      text: "Zu Poster und Karten eine kurze Seite in unseren eigenen Worten, wie Eltern einander erzählen: warum hier „Probieren ist toll“ steht und nicht „Du bist so schlau“, warum Gefühle erlaubt sind und nur das Hauen nicht, warum der Satz vom Großen kommt. Mit den Quellen der Recherche. Sie ist zugleich die Suchseite in allen sieben Sprachen (Titel, Beschreibung, Text), ohne einen fremden Buchtitel oder Markennamen.",
      why: "Eltern suchen nach Sprüchen und Affirmationen für Kinder; eine Seite, die erklärt, welche Sätze wirklich stärken, unterscheidet uns von den Karten im Handel und bringt Familien zur App.",
      effort: "S",
      high: true,
    },
    {
      id: "P-06",
      emoji: "⚖️",
      title: "Titel und Sätze vor dem Veröffentlichen prüfen (von Hand, außerhalb dieses Macs)",
      text: "Die Markenregister (DPMA, EUIPO, USPTO) ließen sich von diesem Mac aus nicht öffnen. Vor dem Veröffentlichen von P-01 und P-02 prüft der Nutzer selbst von einem anderen Rechner aus den Titel des Posters (etwa „Kleine Schritte – Mutmach-Sätze“) und die englischen Sätze im Register für Papierwaren und Spielzeug (Klassen 16 und 28) und sucht jeden Satz einmal in Anführungszeichen: steht oben ein Buch, Lied oder Programm, wird er umformuliert.",
      why: "Ein kurzer Alltagssatz ist fast nie urheberrechtlich geschützt, aber ein Satz kann Titel eines Buchs oder eine eingetragene Marke sein („You are enough“ ist es in den USA, auch für Poster). Die Prüfung kostet wenige Minuten und schließt das aus.",
      effort: "S",
      high: true,
    },
  ],
};
