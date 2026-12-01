# preview/ 預覽與調整工具

| File / Folder 檔案或資料夾 | What 內容 |
|---|---|
| `devices.html` | **Three-device preview**: phone, iPad portrait, iPad landscape and computer monitor side by side, all showing the real site. Keep it open while working (`AGENTS.md`). **三平台預覽**：手機、iPad 直橫向與電腦並排顯示真實網站；工作時常駐開啟。 |
| `tools/` | **Joel's active tuning & reference tools** (`README.md` §3.5): `phone-layout.html` (phone layout & text alignment; keep open while working), `desktop-layout.html` (desktop & iPad layout, text widths & alignment), `photo-align.html` (card photo framing), `believe-align.html` (About photo framing), `scroll-fade.html` (scroll reveal), `slide-specimen.html` (16:9 Visual Identity & Design System slide deck preview). **Joel 的常用調整與參考工具**：手機排版、橫式（電腦／iPad）排版、照片取景、About 照片、捲動淡入、16:9 識別系統簡報範例。 |
| `studies/` | Historical design studies and mockups shown to Joel before building (reference only, not part of the live site). 開發過程中給 Joel 選擇的歷史設計提案（僅供參考，不上線）。 |

Open 開啟: start the "devices" server (`.claude/launch.json`, port 8766), then:
- Three-device preview 三平台預覽: `http://localhost:8766/preview/devices.html?d=all&p=/`
- Phone layout tool 手機排版工具: `http://localhost:8766/preview/tools/phone-layout.html?p=`
- Desktop layout tool 橫式排版工具: `http://localhost:8766/preview/tools/desktop-layout.html?p=`

URL parameters 網址參數 (`devices.html`): `p=/<page>/` page 頁面 · `d=phone|ipad|ipadl|desktop|all` device 裝置 · `s=laptop|fhd|qhd|uw|uhd` monitor 螢幕 · `m=` iPad model 型號 · `tw=` / `twp=` override iPad layout width 覆寫 iPad 排版寬.

The iPad widths come from `site/assets/js/jcd-config.js`, the same file the site uses. iPad 寬度讀網站同一份設定檔。
New studies go in `studies/` and link the site with `../../site/...`. 新提案放 `studies/`，用 `../../site/` 連結網站素材。
