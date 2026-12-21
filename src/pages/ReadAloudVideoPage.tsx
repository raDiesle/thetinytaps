import { useTitle } from "@/lib/title";
import { FAIRY_BOOK, KITA_BOOK } from "@/video/vorlesen/books";
import { ReadAloudVideo } from "@/video/vorlesen/ReadAloudVideo";

/** Hidden page for grown-ups, reached from /management/: „Tapsi und die Schnullerfee“ read aloud as a video, to watch and to make. */
export function FairyStoryVideoPage() {
  useTitle("Schnullerfee – Vorlese-Video");
  return <ReadAloudVideo book={FAIRY_BOOK} />;
}

/** Hidden page for grown-ups, reached from /management/: „Tapsi geht in die Kita“ read aloud as a video, to watch and to make. */
export function KitaStoryVideoPage() {
  useTitle("Kita-Start – Vorlese-Video");
  return <ReadAloudVideo book={KITA_BOOK} />;
}
