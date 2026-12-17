import { GameShell } from "@/components/GameShell";
import { type Localized, useT } from "@/lib/language";
import { SocksPlay } from "./SocksPlay";
import "./socks.css";

/** The game's name, on its start screen and in the browser tab. */
export const SOCKS_TITLE: Localized = {
  de: "Socken-Paare",
  en: "Sock Pairs",
  zh: "袜子配对",
  hi: "मोज़ों की जोड़ियाँ",
  es: "Pares de calcetines",
  ar: "أزواج الجوارب",
  ru: "Пары носочков",
};

export function SocksGame() {
  const t = useT();

  return (
    <GameShell
      title={t(SOCKS_TITLE)}
      // Nothing to choose: the game finds the right difficulty by itself, so its card plays at once; ✕ and „Menü“
      // go back to the table of contents (GameShell), there is no start screen.
      startMode="play"
    >
      <SocksPlay />
    </GameShell>
  );
}
