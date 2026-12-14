import { useTitle } from "@/lib/title";
import { FairyStoryVideo } from "@/video/schnullerfee/FairyStoryVideo";

/** Hidden page for grown-ups, reached from /management/: „Tapsi und die Schnullerfee“ read aloud as a video, to watch and to make. */
export function FairyStoryVideoPage() {
  useTitle("Schnullerfee – Vorlese-Video");
  return <FairyStoryVideo />;
}
