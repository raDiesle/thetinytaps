import { useTitle } from "@/lib/title";
import { IslandVideo } from "@/video/schatzinsel/IslandVideo";

/** Hidden page for grown-ups, reached from /management/: the long „Die Schatzinsel“ as a video, to watch and to make. */
export function IslandVideoPage() {
  useTitle("Schatzinsel – Video");
  return <IslandVideo />;
}
