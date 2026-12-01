# tools/ 工具

## Daily tools 常用工具（日常維護會跑的 4 支）

| File 檔案 | What 內容 | Run 執行 |
|---|---|---|
| `build_assets.py` | Joins `src/css/` and `src/js/` (order: `src/*/ORDER.txt`) into `site/assets/css/custom.css` and `site/assets/js/custom.js`, and bumps their `?v=` in every page. 把 `src/` 組合成 `custom.css` / `custom.js` 並更新全站 `?v=`。 | `python tools/build_assets.py` (`--check` only checks) |
| `check_site.py` | **Run before every commit** (`AGENTS.md` 9b): light pages still light, every referenced file exists, no PNG, built CSS/JS up to date. 每次 commit 前必跑：白底頁維持白底、引用檔案存在、無 PNG、組合檔已最新。 | `python tools/check_site.py` |
| `protect_page.js` | Encrypts password-protected pages from `private/` into `site/<page>/protected.json` (password only via `JCD_PAGE_PASSWORD`, never in a file; `AGENTS.md`). 加密受密碼保護頁面。 | see `AGENTS.md` |
| `seo_apply.py`, `seo_verify.py` | Canonical / Open Graph / JSON-LD tags, `sitemap.xml`, `robots.txt`, `llms.txt` from `SITE_BASE` (`siteconfig.py`). 產生與驗證 SEO 標籤及 sitemap。 | `python tools/seo_apply.py` then `seo_verify.py` |

## Image & helper tools 圖片與輔助腳本（偶爾使用）

| File 檔案 | What 內容 | Run 執行 |
|---|---|---|
| `jpg_to_webp.py`, `png_to_web.py` | Make the site's WebP images (q86, top images q90, transparency kept) from `media-originals/`, named `<page>-<nn>-<w>x<h>.webp` (`AGENTS.md` rule 8). 從原始檔產生網站用 WebP。 | `python tools/jpg_to_webp.py …` |
| `make_blank_page.py` | Copies a product page layout with placeholder text into `private/` for a new password-protected page. 複製空白版型至 `private/`。 | see `AGENTS.md` |
| `clean_text.py` | Fixes alt text that is a file name, Wix labels left in Chinese, product-name spacing. Safe to re-run. 清理檔名式替代文字與 Wix 殘留字串。 | `python tools/clean_text.py` |
| `siteconfig.py` | `SITE_BASE` (public URL) and language switches, used by SEO and i18n scripts. 公開網址與語言設定。 | — |
| `i18n_apply.py`, `i18n/` | Builds unpublished zh-hant / zh-cn / ar versions into `i18n-archive/`. 產生未上線的多語版。 | see `i18n-archive/README.md` |
| `scrub_ai.py` | Removes AI-assistant traces from page source. **Local only** (git-ignored, `tools/scrub_*.py`). 移除頁面中的 AI 痕跡（只在本機，不上傳）。 | `python tools/scrub_ai.py --check` |
