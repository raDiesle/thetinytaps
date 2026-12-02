# The YouTube channel's „Kanalanpassung“

Everything YouTube Studio's Customisation asks for (user request, 2 December 2026). The texts are in
`channelTexts.ts` (checked against YouTube's limits by `channelTexts.test.ts`); the pictures are drawn in HTML from the
app's own pictures and rendered by headless Chrome, so they are made again the same way after a change.

| File                | Where in YouTube Studio                                                                                | Size                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `profilbild.png`    | Anpassung → Branding → Bild                                                                            | 800 × 800, shown round: Papa Fox and his child on the o of „Grow“, as in the title  |
| `banner.png`        | Anpassung → Branding → Bannerbild                                                                      | 2560 × 1440; a phone shows only the middle 1546 × 423, where name and address stand |
| `wasserzeichen.png` | Anpassung → Branding → Video-Wasserzeichen                                                             | 150 × 150, round on a clear background                                              |
| `channelTexts.ts`   | Anpassung → Basisinfo (name, handle, description, links, contact) and Einstellungen → Kanal (keywords) |                                                                                     |

Render again after changing an HTML file (from the repository's root; `?safe` on the banner outlines the phone's part):

```bash
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; K="$PWD/src/video/kanal"
"$C" --headless=new --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=1 --virtual-time-budget=2000 --window-size=800,800 --screenshot="$K/profilbild.png" "file://$K/profilbild.html"
"$C" --headless=new --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=1 --virtual-time-budget=2000 --window-size=2560,1440 --screenshot="$K/banner.png" "file://$K/banner.html"
"$C" --headless=new --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=1 --virtual-time-budget=1000 --default-background-color=00000000 --window-size=150,150 --screenshot="$K/wasserzeichen.png" "file://$K/wasserzeichen.html"
```

Rules:
- Look at the profile picture cut round at 98, 40 and 36 px (the sizes YouTube shows it at, also on its dark theme):
  the foxes must still be told at a glance, and nothing that matters may lie outside the circle.
- The banner's words are only the site's name and address, the same in every language; what a phone cuts off (the
  families, the sun) is decoration.
- Only the app's own pictures (`src/components/bilder/`), like every video.
