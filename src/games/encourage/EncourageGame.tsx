import { useParams } from "react-router";
import { GameShell } from "@/components/GameShell";
import { useGameSettings } from "@/lib/common";
import { useT } from "@/lib/language";
import { EncouragePlay } from "./EncouragePlay";
import { ENCOURAGE_TITLE } from "./names";
import { PosterView } from "./PosterView";
import { DEFAULT_ENCOURAGE_SETTINGS, ENCOURAGE_SETTINGS_KEY } from "./settings";
import "./encourage.css";

/**
 * „Mutmach-Sätze“ (P-01): no start screen and no line of its own in the book (user request, 8 December 2026) – the
 * cards „Als Lied“, „Zum Vorlesen“ and „Als Poster“ stand at the top of „Sprüche & Karten“ (`EncourageChoices`) and
 * open it at its level, and ✕ goes back there (`Game.under`). „lied“ sings the Mutmach-Lied at once, the pictures
 * turning with it, „vorlesen“ opens the first picture to read aloud (`EncouragePlay`, one switch between the two);
 * „poster“, and the bare address, show the sheet as it prints, with the paper and the print button
 * over it (`PosterView`).
 */
export function EncourageGame() {
  const t = useT();
  const { level } = useParams();
  const [settings, update] = useGameSettings(ENCOURAGE_SETTINGS_KEY, DEFAULT_ENCOURAGE_SETTINGS);
  return (
    <GameShell title={t(ENCOURAGE_TITLE)} startMode="play">
      {level === "lied" ? <EncouragePlay /> : level === "vorlesen" ? <EncouragePlay reading /> : <PosterView settings={settings} update={update} />}
    </GameShell>
  );
}
