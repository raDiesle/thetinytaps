import { EncourageGame } from "@/games/encourage/EncourageGame";
import { ENCOURAGE_TITLE } from "@/games/encourage/names";
import { useT } from "@/lib/language";
import { useTitle } from "@/lib/title";

export function EncouragePage() {
  useTitle(useT()(ENCOURAGE_TITLE));
  return <EncourageGame />;
}
