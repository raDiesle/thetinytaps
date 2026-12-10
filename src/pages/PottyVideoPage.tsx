import { PottyVideo } from "@/games/potty/PottyVideo";
import { useTitle } from "@/lib/title";
import { isRender } from "@/video/frames";
import { ToepfchenVideo } from "@/video/toepfchen/ToepfchenVideo";

/**
 * Hidden page for grown-ups, reached from /management/: Aufs Töpfchen played for a video recording – or, with the
 * tool's `?render` (`bun run video toepfchen`), the whole story rendered frame by frame with intro and pin board.
 */
export function PottyVideoPage() {
  useTitle("Aufs Töpfchen fürs Video");
  return isRender() ? <ToepfchenVideo /> : <PottyVideo />;
}
