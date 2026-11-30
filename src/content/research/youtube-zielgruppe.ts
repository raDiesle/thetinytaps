import type { Research } from "./types";

export const youtubeZielgruppe: Research = {
  id: "youtube-zielgruppe",
  area: "youtube",
  date: "2026-11-30",
  emoji: "🎯",
  title: "YouTube: „Speziell für Kinder“ oder nicht – und wie erreichen die Videos mehr Familien?",
  question:
    "Sollen die Videos als „Speziell für Kinder“ (made for kids) markiert werden oder nicht, was bringt mehr Reichweite, und dürfen Videos für Kinder für die Seite werben und ihre Adresse zeigen? (Y-03, Y-05, Y-11, Y-20)",
  method:
    "Am 30. November 2026 YouTubes Hilfeseiten (was bei „speziell für Kinder“ wegfällt, wie man die Zielgruppe bestimmt, Qualitätsprinzipien für Kinderinhalte) und den Blog der FTC zum Vergleich mit Disney (September 2025) selbst gelesen, dazu Websuchen zu klickbaren Links und zu Nr. 28 des Anhangs zum UWG (nur aus Zusammenfassungen der IHK Frankfurt und von Kanzleien, der Gesetzestext selbst nicht). Ob Links in der Beschreibung eines Kindervideos klickbar sind, sagt keine Seite von YouTube; Blogs behaupten, sie seien es nicht – das bleibt offen, bis es im eigenen Kanal ausprobiert ist. Keine Rechtsberatung. Baut auf „youtube-rechte“ auf.",
  findings: [
    "Eine Wahl ist es nicht: Wer Kinder unter 13 als Zuschauer meint – auch nur als eine von mehreren Zielgruppen („mixed audience“) –, muss „speziell für Kinder“ setzen. Mitmach-Lieder, Vorlese-Geschichten mit Tapsi, Timer und Töpfchen-Warte-Videos sind das ganz klar (gezeichnete Figur, Kinderlied, Ansprache des Kindes). YouTube sagt ausdrücklich, man solle sich nicht auf seine Erkennung verlassen.",
    "Falsch zu markieren ist das größere Risiko: Die FTC hat Disney 2025 zehn Millionen Dollar zahlen lassen, weil Kindervideos über die Kanal-Voreinstellung als „nicht für Kinder“ liefen, und warnt Kanäle aller Größen ausdrücklich vor Strafen. YouTube setzt falsch markierte Videos zudem selbst um – dann ist auch die erhoffte Reichweite weg.",
    "„Speziell für Kinder“ schaltet ab: Kommentare, Glocke/Benachrichtigungen, Infokarten und Abspann-Links, Wasserzeichen, „In Playlist speichern“ und „Später ansehen“, Miniplayer, Autoplay auf der Startseite und personalisierte Werbung. Suche und Empfehlungen werden nicht abgeschaltet.",
    "Reichweite: YouTube schreibt, Kindervideos würden eher neben anderen Kindervideos empfohlen, und hochwertige würden in den Empfehlungen „hochgestuft“ – nach seinen Qualitätsprinzipien (lehrreich, Mitmachen, Fantasie, ruhig, echte Lebensfragen). Gefunden wird ein Kindervideo also vor allem über die Suche der Eltern und über „Nächstes Video“ neben ähnlichen Videos – Titel nach dem, was Eltern suchen („youtube-suchen“), ist der größte Hebel, nicht die Markierung.",
    "Was nach unten zieht, nennt YouTube „minderwertig“: stark werbend (vor allem Produkte, Marken, Logos), irreführend lehrreich, reißerische Titel und Vorschaubilder, schwer zu folgen. Wer so eingestuft wird, verliert Empfehlungen; für YouTube Kids kommt er gar nicht infrage.",
    "Elternvideos sind „nicht für Kinder“: YouTubes eigenes Beispiel für ein allgemeines Publikum ist ein Familien-Vlog, der anderen Eltern etwas erzählt. Ein Video, das Eltern zeigt, wie Aufs Töpfchen beim Töpfchentraining hilft oder wie man die Schnullerfee vorbereitet, darf also normal laufen – mit Kommentaren, Abspann-Links zur Seite und zu den Kindervideos, Infokarten und Glocke. Es darf sich aber nicht zugleich ans Kind wenden (kein Tapsi, der das Kind anspricht), sonst wird es „mixed audience“ und damit wieder ein Kindervideo.",
    "Ein Kanal darf beides mischen: die Kanal-Einstellung gilt nur als Voreinstellung für alle Videos, jedes Video lässt sich einzeln setzen. Die Kanal-Einstellung daher auf „für jedes Video festlegen“ stellen, nie auf „nicht für Kinder“ für alles (Disneys Fehler) – `forKids` in `src/video/youtubeTexts.ts` sagt je Video, was zu wählen ist.",
    "Werbung für die eigene Seite ist erlaubt, wenn sie sich an die Eltern richtet: Keine Seite von YouTube verbietet, im Kindervideo die eigene Adresse zu zeigen; verboten ist nach Nr. 28 des Anhangs zum UWG die unmittelbare Aufforderung an Kinder, ein Angebot zu kaufen oder in Anspruch zu nehmen (auch Dienstleistungen), oder die Eltern dazu zu bringen. Die Adresse ruhig im Bild und in der Beschreibung zu zeigen („Kostenlos“, für Eltern) ist etwas anderes als „Kinder, sagt Mama, sie soll …“ – so etwas sagt kein Video, auch Tapsi nicht.",
    "Der Abspann (Y-05) passt schon dazu: In der „Pinnwand“ stehen Adresse und „Kostenlos“ im Bild, ohne Ansprache des Kindes, und nichts dort hängt an Links, die ein Kindervideo abschaltet. Da offen ist, ob die Beschreibung im Kindervideo klickbar ist, muss die Adresse im Bild lesbar bleiben.",
    "Die Seite selbst hilft: kostenlos, keine Werbung, keine Anmeldung, nichts, was Daten von Kindern sammelt (Umami und Cloudflare ohne Cookies). Ein Kindervideo darf also zu ihr führen, ohne dass dort ein COPPA- oder DSGVO-Problem wartet – das sollte so bleiben.",
  ],
  topics: [],
  games: [],
  excluded: [
    {
      title: "Kindervideos als „nicht für Kinder“ markieren, um Kommentare, Links und Empfehlungen zu behalten",
      why: "Verstößt gegen COPPA und YouTubes Regeln (Strafen wie bei Disney, YouTube setzt es selbst um); Reichweite holen die Elternvideos und die Titel.",
    },
    {
      title: "Kinder im Video auffordern, auf die Seite zu gehen oder die Eltern zu fragen",
      why: "Unmittelbare Aufforderung an Kinder (Nr. 28 Anhang UWG) und „stark werbend“ nach YouTubes Qualitätsprinzipien; die Adresse richtet sich an die Eltern.",
    },
  ],
  ideas: ["Y-03", "Y-05", "Y-11", "Y-18", "Y-20", "Y-29"],
  sources: [
    { label: "YouTube: Was bei „speziell für Kinder“ wegfällt", url: "https://support.google.com/youtube/answer/9632097" },
    { label: "YouTube: Bestimmen, ob Inhalte speziell für Kinder sind", url: "https://support.google.com/youtube/answer/9528076" },
    { label: "YouTube: Zielgruppe für Kanal oder Video festlegen", url: "https://support.google.com/youtube/answer/9527654" },
    { label: "YouTube: Qualitätsprinzipien für Kinder- und Familieninhalte", url: "https://support.google.com/youtube/answer/10774223" },
    {
      label: "FTC: Lehren aus dem Vergleich mit Disney (September 2025)",
      url: "https://www.ftc.gov/business-guidance/blog/2025/09/protecting-children-watching-youtube-videos-lessons-learned-ftcs-settlement-disney",
    },
    {
      label: "IHK Frankfurt: Kinderwerbung (Nr. 28 Anhang UWG)",
      url: "https://www.frankfurt-main.ihk.de/recht/uebersicht-alle-rechtsthemen/wettbewerbsrecht/unlauterer-wettbewerb/aggressive-geschaeftliche-handlung/kinderwerbung-5196450",
    },
    { label: "IT-Recht-Kanzlei: Werbung gegenüber Kindern", url: "https://www.it-recht-kanzlei.de/werbung-kinder.html" },
    { label: "Blog (nicht amtlich): Links in Kindervideos nicht klickbar", url: "https://onesol.io/blog/youtube-links-not-clickable" },
  ],
};
