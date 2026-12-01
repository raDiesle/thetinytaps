import { useTitle } from "@/lib/title";
import { TidySongVideo } from "@/video/aufraeumlied/TidySongVideo";

/** Hidden page for grown-ups, reached from /management/: the German five-minute Tidy-Up Song video, to watch and to make. */
export function TidySongVideoPage() {
  useTitle("Aufräumlied – Video");
  return <TidySongVideo />;
}
