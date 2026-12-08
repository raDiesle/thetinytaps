import { Link } from "react-router";
import { UNFINISHED } from "@/content/games";
import { pick } from "@/lib/language";

/**
 * The games still being built (`Game.unfinished`): in no search result and on no shelf, so linked here.
 */
export function Unfinished() {
  if (UNFINISHED.length === 0) return null;
  return (
    <section id="in-arbeit" className="ideas-panel">
      <h2>🚧 In Arbeit: Spiele, die noch nicht fertig sind</h2>
      <p className="ideas-hint">
        Nur von hier erreichbar, bis sie fertig sind; ✕ führt hierher zurück. Fertig: <code>unfinished</code> in games.ts entfernen.
      </p>
      <ul className="ideas-next-list">
        {UNFINISHED.map((game) => (
          <li key={game.href}>
            <Link to={game.href}>
              {game.emoji} {pick(game.title, "de")}
            </Link>
            <span className="ideas-hint">{pick(game.blurb, "de")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
