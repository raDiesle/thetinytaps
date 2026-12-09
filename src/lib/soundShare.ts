import { useEffect } from "react";
import { setGameSoundShare } from "@/lib/sfx";

/**
 * Plays the effects at `share` of their loudness while the calling game is mounted (voice and songs keep theirs), and
 * at their own again once it is left.
 */
export function useSoundShare(share: number) {
  useEffect(() => {
    setGameSoundShare(share);
    return () => setGameSoundShare(1);
  }, [share]);
}
