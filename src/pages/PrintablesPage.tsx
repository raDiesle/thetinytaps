import { PrintablesGame } from "@/games/printables/PrintablesGame";
import { PRINTABLES_TITLE } from "@/games/printables/names";
import { useT } from "@/lib/language";
import { useTitle } from "@/lib/title";

export function PrintablesPage() {
  useTitle(useT()(PRINTABLES_TITLE));
  return <PrintablesGame />;
}
