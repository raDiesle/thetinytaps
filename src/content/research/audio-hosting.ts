import type { Research } from "./types";

export const audioHosting: Research = {
  id: "audio-hosting",
  area: "technik",
  date: "2026-12-09",
  emoji: "📦",
  title: "Wo sollen die Stimmen und Songs liegen – weiter auf GitHub Pages oder anderswo?",
  question:
    "Der Deploy stand vom 8. bis 9. Dezember 2026 still (die Startdateien des Service Workers waren über ihrer Grenze), und dabei fiel auf: Der Build ist 738 MB groß, die eigene Grenze liegt bei 800 MB, GitHub Pages erlaubt 1 GB. Was macht ihn so groß, lässt sich das ohne hörbaren Verlust verkleinern, und wo liegen solche Dateien üblicherweise?",
  method:
    "Am 9. Dezember 2026 den Build (`out/`) nach Dateiart und Sprache ausgezählt und je einige Dateien mit `ffprobe` gemessen (Bitrate, Kanäle, Abtastrate); die Größe des Git-Repositorys mit `git count-objects`. Gelesen: Cloudflares Preisseite für R2 (developers.cloudflare.com/r2/pricing, Stand 8. Dezember 2026), die Seite zu öffentlichen R2-Buckets und GitHubs Grenzen für Pages. Nicht gelesen und darum offen: ob Abrufe über eine eigene Domain, die Cloudflares Cache beantwortet, als R2-Abruf zählen (die Preisseite sagt es nicht), wie CORS auf einem R2-Bucket eingestellt wird (die Seite zu öffentlichen Buckets nennt es nicht) und ob R2 zum Einschalten ein Zahlungsmittel verlangt. Videos sind nicht im Build: sie entstehen in `video-out/`, das weder ins Repository noch auf die Seite kommt.",
  findings: [
    "Der Build hat 38 690 Dateien und 738 MB, davon rund 600 MB MP3: etwa 33 600 Stimmaufnahmen (rund 450 MB, 60–67 MB je Sprache) und 34 Songs (150 MB). Bilder sind 83 MB, die Seiten für Suchmaschinen 33 MB.",
    "Die Stimmen sind schon klein: MP3 mit 32 kbit/s, mono, 22 kHz – Sprachqualität am unteren Rand. Noch kleiner wäre es hörbar (allgemeine Erfahrung, hier nicht ausprobiert); groß sind sie nur durch ihre Menge (jede Zeile in sieben Sprachen).",
    "Die Songs sind MP3 mit 128 kbit/s in Stereo (einer mit 64 kbit/s mono), im Mittel 4,4 MB und rund 5 Minuten. Als MP3 mit 96 kbit/s hört man es nach allgemeiner Erfahrung über Kopfhörer (Becken und Höhen klingen verwaschen), über einen Handylautsprecher kaum; AAC (.m4a) klingt mit rund 96 kbit/s etwa wie MP3 mit 128 und spielt in Safari, Chrome und Firefox (beides hier nicht im Hörvergleich geprüft, das ist A-67) – das spart aber nur rund ein Viertel, 35–40 MB.",
    "Das Git-Repository ist 693 MB groß; GitHub empfiehlt höchstens 1 GB. Jede Aufnahme, auch eine neu gemachte, bleibt für immer in seiner Geschichte – kleiner wird es nur durch ein Umschreiben der Geschichte, das hier nie geschieht.",
    "GitHub Pages: eine Seite höchstens 1 GB, Datenmenge weich 100 GB im Monat, ein Deploy höchstens 10 Minuten. Eine Offline-Kopie lädt die Stimmen einer Sprache (60–67 MB) und ihre Songs; schon rund tausend solche Kopien im Monat erreichen die 100 GB.",
    "Üblich ist: Code und Seiten auf dem statischen Host, große Mediendateien in einem Objektspeicher hinter einem CDN. Cloudflare R2 passt hier am besten: kein Geld für Datenverkehr („no charges for egress“), kostenlos im Monat 10 GB Speicher, 1 Million Schreib- und 10 Millionen Leseabrufe; darüber 0,015 $ je GB und Monat (für Verträge ab 1. Januar 2027 0,0185 $), 4,50 $ je Million Schreib- und 0,36 $ je Million Leseabrufe. Unsere 0,6 GB Audio liegen weit unter dem kostenlosen Speicher; 10 Millionen Leseabrufe sind rund 2 000 Offline-Kopien im Monat, jede weitere kostet etwa 0,2 Cent.",
    "R2 braucht für eine eigene Domain (etwa media.littlestepstogrow.com) die Domain als Zone im selben Cloudflare-Konto – die DNS liegt schon bei Cloudflare (tools/littlestepstogrow.com.zone). Die Adresse r2.dev ist gedrosselt und nur zum Ausprobieren.",
    "Verworfen: Git LFS (GitHub Pages liefert LFS-Dateien nicht aus, kostenlos nur 1 GB) und die ganze Seite auf Cloudflare Pages (höchstens 20 000 Dateien je Deploy, wir haben 38 690).",
    "Empfehlung: die Stimmen lassen, wie sie sind; die Songs höchstens nach AAC mit 96–112 kbit/s, nach einem Hörvergleich (A-67); bevor der Build 800 MB erreicht, die MP3-Dateien beim Deploy nach R2 auslagern und Code und Seiten auf GitHub Pages lassen (A-66); später neue Aufnahmen nur noch dort ablegen, damit das Repository nicht weiter wächst (A-68).",
    "Nachtrag vom 16. Dezember 2026, auf die Frage, ob auch alle Bilder nach R2 sollen: nein. Die MP3s kommen seit A-66 von R2 (37 666 Dateien, der letzte fertige Deploy fand alle schon im Bucket), die Bilder liegen im Repository und werden von GitHub Pages ausgeliefert: 2 926 Dateien, 95 MB. Ohne die MP3s ist die Seite weit unter der Grenze von 800 MB, die Bilder brauchen dort also keinen Platz frei zu machen. Auf R2 hinge jedes Bild an einem zweiten Host (eine Verbindung mehr beim Start, CORS und Service Worker auch für Bilder), ohne dass jemand etwas gewinnt. Eng wird nur das Repository selbst: rund 760 MB auf GitHub (empfohlen höchstens 1 GB), davon in der Geschichte 644 MB MP3 und rund 113 MB Bilder – A-66 hat es nicht kleiner gemacht, da die MP3s weiter auch darin liegen. Der Hebel dafür ist A-68, nicht die Bilder. Neu ansehen, wenn die Seite ohne MP3s auf 500 MB zugeht.",
    "Nachtrag vom selben Tag: A-68 ist gebaut. Eine neue MP3 kommt nicht mehr ins Repository, sondern mit `bun run media push` nach R2, im Repository steht ihre Zeile in einer `media.txt`. Damit R2 nicht der einzige Ort ist, liegt eine Zweitkopie auf dem Mac (`media-store/`). Was schon im Repository liegt, bleibt dort.",
  ],
  topics: [],
  games: [],
  excluded: [
    { title: "Git LFS für die Aufnahmen", why: "GitHub Pages liefert LFS-Dateien nicht aus, und kostenlos sind nur 1 GB Speicher und Datenmenge." },
    { title: "Die ganze Seite auf Cloudflare Pages", why: "Höchstens 20 000 Dateien je Deploy; der Build hat 38 690." },
    { title: "Stimmen kleiner kodieren", why: "32 kbit/s mono ist schon die untere Grenze für Sprache; darunter hört man es." },
  ],
  ideas: ["A-66", "A-67", "A-68", "A-69", "A-75"],
  sources: [
    { label: "Cloudflare R2: Preise", url: "https://developers.cloudflare.com/r2/pricing/" },
    { label: "Cloudflare R2: öffentliche Buckets", url: "https://developers.cloudflare.com/r2/buckets/public-buckets/" },
    { label: "GitHub Pages: Grenzen", url: "https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits" },
  ],
};
