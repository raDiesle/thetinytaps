import { useTitle } from "@/lib/title";
import { TidySongVideo } from "@/video/aufraeumlied/TidySongVideo";

/** Hidden page for grown-ups, reached from /management/: the five-minute Tidy-Up Song video in the shelf's language, to watch and to make. */
export function TidySongVideoPage() {
  useTitle("Aufräumlied – Video");
  return <TidySongVideo />;
}

/** Hidden page for grown-ups, reached from /management/: the ten-minute Tidy-Up Song video with the toy crane, in the shelf's language. */
export function TidySong10VideoPage() {
  useTitle("Aufräumlied 10 Minuten – Video");
  return <TidySongVideo minutes={10} />;
}
