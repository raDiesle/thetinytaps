import { useTitle } from "@/lib/title";
import { EncourageSongVideo } from "@/video/mutmachlied/EncourageSongVideo";

/** Hidden page for grown-ups, reached from /management/: the Mutmach-Lied's sing-along video in the shelf's language, to watch and to make. */
export function EncourageSongVideoPage() {
  useTitle("Mutmach-Lied – Video");
  return <EncourageSongVideo />;
}
