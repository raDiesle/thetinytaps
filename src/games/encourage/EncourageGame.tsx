import { useState } from "react";
import { type GameMode, GameShell } from "@/components/GameShell";
import { useGameSettings } from "@/lib/common";
import { useT } from "@/lib/language";
import { MODE_POSTER, MODE_POSTER_NOTE, MODE_SONG, MODE_SONG_NOTE } from "./content";
import { EncouragePlay } from "./EncouragePlay";
import { PosterCard, SongCard } from "./modeCards";
import { ENCOURAGE_TITLE } from "./names";
import { PosterView } from "./PosterView";
import { DEFAULT_ENCOURAGE_SETTINGS, ENCOURAGE_SETTINGS_KEY } from "./settings";
import "./encourage.css";

/** The two ways to open it (user request, 8 December 2026), each a level with its own address (`/mutmach-saetze/lied/`). */
type EncourageMode = "lied" | "poster";

/**
 * „Mutmach-Sätze“ (P-01): a start screen of two cards made like the wizard's, „Lied“ and „Poster“ (user request,
 * 8 December 2026). „Lied“ sings the Mutmach-Lied at once, the pictures turning with it (`EncouragePlay`); „Poster“
 * shows the sheet as it prints, with the name, the paper and the print button over it (`PosterView`) – no ⚙️ to hold.
 */
export function EncourageGame() {
  const t = useT();
  const [settings, update] = useGameSettings(ENCOURAGE_SETTINGS_KEY, DEFAULT_ENCOURAGE_SETTINGS);
  const [mode, setMode] = useState<EncourageMode>("lied");
  const modes: GameMode[] = [
    { id: "lied", emoji: "🎵", title: t(MODE_SONG), note: t(MODE_SONG_NOTE), art: <SongCard title={t(MODE_SONG)} note={t(MODE_SONG_NOTE)} /> },
    { id: "poster", emoji: "🖨️", title: t(MODE_POSTER), note: t(MODE_POSTER_NOTE), art: <PosterCard title={t(MODE_POSTER)} note={t(MODE_POSTER_NOTE)} /> },
  ];
  return (
    <GameShell title={t(ENCOURAGE_TITLE)} modes={modes} fill mode={mode} onMode={(id) => setMode(id as EncourageMode)}>
      {mode === "poster" ? <PosterView settings={settings} update={update} /> : <EncouragePlay settings={settings} />}
    </GameShell>
  );
}
