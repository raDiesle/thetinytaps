import { useTitle } from "@/lib/title";
import { TeethSongVideo } from "@/video/zaehne/TeethSongVideo";

/** Hidden page for grown-ups, reached from /management/: the Brush Your Teeth Song video, drawn frame by frame for `bun run video zaehne`. */
export function TeethVideoPage() {
  useTitle("Zahnputzlied fürs Video");
  return <TeethSongVideo />;
}
