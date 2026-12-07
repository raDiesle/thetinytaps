import { EverydayGame } from "@/games/everyday/EverydayGame";
import { EVERYDAY_TITLE } from "@/games/everyday/names";
import { useT } from "@/lib/language";
import { useTitle } from "@/lib/title";

/** „Everyday Stories“ in the book „Feelings“: short read-aloud stories about everyday troubles. */
export function EverydayPage() {
  const t = useT();
  useTitle(t(EVERYDAY_TITLE));
  return <EverydayGame />;
}
