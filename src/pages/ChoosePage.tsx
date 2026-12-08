import { ChooseGame } from "@/games/choose/ChooseGame";
import { CHOOSE_TITLE } from "@/games/choose/names";
import { useT } from "@/lib/language";
import { useTitle } from "@/lib/title";

export function ChoosePage() {
  useTitle(useT()(CHOOSE_TITLE));
  return <ChooseGame />;
}
