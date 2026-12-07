import { GameShell, type GameMode } from "@/components/GameShell";
import { PROD } from "@/lib/buildInfo";
import { useGameSettings } from "@/lib/common";
import { useT } from "@/lib/language";
import { PRINTABLES_TITLE } from "./names";
import { sheetComplete } from "./pages";
import { PrintablesPlay } from "./PrintablesPlay";
import { DEFAULT_PRINTABLES_SETTINGS, PRINTABLES_SETTINGS_KEY } from "./settings";
import { KINDS, SHEETS } from "./sheets";
import previews from "./vorschau/*.webp?glob";
import { useWords } from "./words";
import "./printables.css";

/** The sheets players see: in the built site only those whose pictures are all made, in the dev server every one. */
const PLAYED = PROD ? SHEETS.filter(sheetComplete) : SHEETS;

/**
 * „Zum Ausdrucken“ (ideas P-02 to P-17): one card per sheet – encouraging cards, I-sentences, the parents' page, the
 * feelings poster and wheel, faces to colour, calming cards, comforting, making up, taking turns, the Kita day –
 * grouped by sort. A card opens its sheet on the screen; printing lies behind ⚙️, held, so a child's tap never opens the
 * print dialog.
 */
export function PrintablesGame() {
  const t = useT();
  const w = useWords();
  const [settings, update] = useGameSettings(PRINTABLES_SETTINGS_KEY, DEFAULT_PRINTABLES_SETTINGS);
  const modes: GameMode[] = PLAYED.map((sheet) => ({ id: sheet.id, emoji: sheet.emoji, title: w(sheet.title), kind: w(KINDS[sheet.kind]) }));
  const sheet = PLAYED.find((s) => s.id === settings.sheet) ?? PLAYED[0];
  return (
    <GameShell previews={previews} title={t(PRINTABLES_TITLE)} modes={modes} mode={sheet?.id} onMode={(id) => update({ sheet: id })}>
      {sheet && <PrintablesPlay key={sheet.id} sheet={sheet} settings={settings} update={update} />}
    </GameShell>
  );
}
