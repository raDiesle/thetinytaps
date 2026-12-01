import { GameCard } from "@/components/GameCard";
import { MenuHead } from "@/components/MenuTop";
import { Choice } from "@/components/SettingControls";
import { Sky } from "@/components/Sky";
import { categoryHref, categoryOf } from "@/content/games";
import { SCENE_ENTRIES, scenePath, sceneTitle, UPCOMING_SCENES } from "@/games/scenes/catalog";
import { carryOverScenesSettings, DEFAULT_SCENES_SETTINGS, SCENE_MODES, SCENES_SETTINGS_KEY, type SceneMode } from "@/games/scenes/settings";
import { useGameSettings } from "@/lib/common";
import { PICTURE_CARDS, useFitGrid } from "@/lib/fitGrid";
import { useAppLanguage, useT } from "@/lib/language";
import { useOneLine } from "@/lib/oneLine";
import { useUpdateBetweenGames } from "@/lib/pwa";
import { useTitle } from "@/lib/title";
import { SeoText } from "@/components/SeoText";
import previews from "../games/scenes/vorschau/*.webp?glob";

const CATEGORY = categoryOf("/bilder/");

carryOverScenesSettings();

/**
 * A way to play's label, its emoji and its words apart: where the row is too narrow (`useOneLine`), the ways not chosen
 * show only their emoji, their words still read out.
 */
function ModeLabel({ text }: { text: string }) {
  const space = text.indexOf(" ");
  if (space < 0) return text;
  return (
    <>
      <span className="one-line-icon">{text.slice(0, space)}</span>
      <span className="one-line-words">{text.slice(space)}</span>
    </>
  );
}

export function ScenesMenu() {
  const language = useAppLanguage();
  const t = useT();
  const title = t({
    de: "Lebendige Bilder",
    ru: "Живые картинки",
    en: "Living Pictures",
    zh: "会动的图画",
    hi: "जीवित तस्वीरें",
    es: "Dibujos vivos",
    ar: "صور حية",
  });
  useTitle(title);
  useUpdateBetweenGames();
  const [settings, update] = useGameSettings(SCENES_SETTINGS_KEY, DEFAULT_SCENES_SETTINGS);
  const grid = useFitGrid(SCENE_ENTRIES.length + UPCOMING_SCENES.length, undefined, PICTURE_CARDS);
  const modes = useOneLine<HTMLDivElement>();
  return (
    <main className="home">
      <Sky />
      <MenuHead
        to={CATEGORY ? categoryHref(CATEGORY) : "/"}
        back={
          CATEGORY
            ? t(CATEGORY.title)
            : t({ de: "Alle Spiele", ru: "Все игры", en: "All games", zh: "所有游戏", hi: "सारे खेल", es: "Todos los juegos", ar: "كل الألعاب" })
        }
        title={title}
      >
        {/* How the picture is played, always in sight above the pictures (on a phone in the top row, so they all still
            fit), always in one line – shrunk to fit, never wrapped: a tap on a picture plays it so at once. */}
        <div ref={modes} className="mode-level one-line">
          <Choice<SceneMode>
            label={t({
              de: "Spielart wählen",
              ru: "Выбрать игру",
              en: "Choose a way to play",
              zh: "选择玩法",
              hi: "खेलने का तरीका चुनें",
              es: "Elegir modo de juego",
              ar: "اختيار طريقة اللعب",
            })}
            value={settings.mode}
            onChange={(mode) => update({ mode })}
            options={SCENE_MODES.map(({ value, label }) => ({ value, label: <ModeLabel text={t(label)} /> }))}
          />
        </div>
      </MenuHead>
      <ul ref={grid.ref} className={`game-list ${grid.className}`} style={grid.style}>
        {SCENE_ENTRIES.map((s) => (
          <li key={s.id}>
            <GameCard href={scenePath(s.id)} id={s.id} emoji={s.emoji} picture={previews[`${s.id}.webp`]} title={sceneTitle(s.id, language.id)} />
          </li>
        ))}
        {UPCOMING_SCENES.map((s) => (
          <li key={s.title}>
            <GameCard emoji={s.emoji} title={s.title} />
          </li>
        ))}
      </ul>
      <SeoText />
    </main>
  );
}
