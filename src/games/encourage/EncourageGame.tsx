import { GameShell } from "@/components/GameShell";
import { PlayOptions } from "@/components/PlayOptions";
import { Choice, SettingsGroup } from "@/components/SettingControls";
import { useGameSettings } from "@/lib/common";
import { useT } from "@/lib/language";
import { EncouragePlay } from "./EncouragePlay";
import { ENCOURAGE_TITLE } from "./names";
import { DEFAULT_ENCOURAGE_SETTINGS, ENCOURAGE_SETTINGS_KEY, type Paper } from "./settings";
import "./encourage.css";

/**
 * „Mutmach-Sätze“ (P-01): nothing to choose before it, so the book opens the poster at once and ✕ goes back to the
 * book. What only grown-ups need – the child's name, the paper, printing – lies behind ⚙️, held, so a child's tap
 * never opens the print dialog.
 */
export function EncourageGame() {
  const t = useT();
  const [settings, update] = useGameSettings(ENCOURAGE_SETTINGS_KEY, DEFAULT_ENCOURAGE_SETTINGS);
  return (
    <GameShell title={t(ENCOURAGE_TITLE)} startMode="play">
      <EncouragePlay settings={settings} />
      <PlayOptions
        intro={t({
          en: "Print the poster here, with your child's name",
          de: "Hier drucken Sie das Poster, mit dem Namen Ihres Kindes",
          zh: "在这里打印海报，可以写上孩子的名字",
          hi: "यहाँ पोस्टर छापें, अपने बच्चे के नाम के साथ",
          es: "Aquí puede imprimir el póster, con el nombre de su peque",
          ar: "اطبعوا الملصق من هنا، مع اسم طفلكم",
          ru: "Здесь можно распечатать плакат с именем ребёнка",
        })}
      >
        <SettingsGroup
          title={t({
            en: "Print the poster",
            de: "Poster drucken",
            zh: "打印海报",
            hi: "पोस्टर छापें",
            es: "Imprimir el póster",
            ar: "طباعة الملصق",
            ru: "Печать плаката",
          })}
        >
          <label className="mut-name">
            <span>
              {t({
                en: "Your child's name on top (stays on this device)",
                de: "Name des Kindes oben (bleibt auf diesem Gerät)",
                zh: "顶部写上孩子的名字（只保存在本设备上）",
                hi: "ऊपर बच्चे का नाम (इसी डिवाइस पर रहता है)",
                es: "Nombre de su peque arriba (se queda en este dispositivo)",
                ar: "اسم الطفل في الأعلى (يبقى على هذا الجهاز)",
                ru: "Имя ребёнка сверху (остаётся на этом устройстве)",
              })}
            </span>
            <input type="text" value={settings.name} maxLength={30} autoComplete="off" onChange={(e) => update({ name: e.target.value })} />
          </label>
          <Choice<Paper>
            label={t({ en: "Paper", de: "Papier", zh: "纸张", hi: "काग़ज़", es: "Papel", ar: "الورق", ru: "Бумага" })}
            value={settings.paper}
            options={[
              { value: "A4", label: "A4" },
              { value: "A3", label: "A3" },
            ]}
            onChange={(paper) => update({ paper })}
          />
          <button type="button" className="mut-print-button" onClick={() => window.print()}>
            {t({ en: "Print", de: "Drucken", zh: "打印", hi: "छापें", es: "Imprimir", ar: "اطبع", ru: "Печать" })}
          </button>
          <p className="mut-print-note">
            {t({
              en: "One sheet, upright, in colour. If the printer asks: actual size (100 %), margins “None”.",
              de: "Ein Blatt, hochkant, in Farbe. Fragt der Drucker: tatsächliche Größe (100 %), Ränder „Keine“.",
              zh: "一张纸，竖向，彩色。如果打印机询问：选“实际大小（100%）”，边距选“无”。",
              hi: "एक पन्ना, खड़ा, रंगीन। प्रिंटर पूछे तो: असली आकार (100 %), मार्जिन “कोई नहीं”।",
              es: "Una hoja, en vertical, en color. Si la impresora pregunta: tamaño real (100 %), márgenes “Ninguno”.",
              ar: "ورقة واحدة، عمودية، بالألوان. إذا سألت الطابعة: الحجم الفعلي (100 %)، والهوامش «بلا».",
              ru: "Один лист, вертикально, в цвете. Если принтер спросит: реальный размер (100 %), поля «Нет».",
            })}
          </p>
        </SettingsGroup>
      </PlayOptions>
    </GameShell>
  );
}
