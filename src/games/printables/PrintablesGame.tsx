import { GameShell } from "@/components/GameShell";
import { useT } from "@/lib/language";
import { PRINTABLES_TITLE } from "./names";
import { PrintablesPlay } from "./PrintablesPlay";
import "./printables.css";

/**
 * „Sprüche & Karten“ (ideas P-02 to P-17): nothing to choose before it, so the book opens it at once and ✕ goes back
 * to the book – every sheet on one long page, shown as it is printed, each with its print button (`PrintablesPlay`).
 */
export function PrintablesGame() {
  const t = useT();
  return (
    <GameShell title={t(PRINTABLES_TITLE)} startMode="play">
      <PrintablesPlay />
    </GameShell>
  );
}
