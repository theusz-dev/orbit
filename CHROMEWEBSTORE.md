# Chrome Web Store Listing — Orbit — Custom New Tab Startpage

> Last Updated: 2026-12-18

## Store Listing

**Extension Name** [REQUIRED]
Orbit — Custom New Tab Startpage

**Short Description** [REQUIRED]
Customize your New Tab with 17 themes, Ctrl+K command palette, search bangs, daily agenda, Pomodoro, and ambient sound.

**Detailed Description** [REQUIRED]
Replace your browser's default New Tab with a fast, private, and handcrafted workspace that puts your favorite sites, search engines, and daily focus tools one tab away.

Key features:
- 17 handcrafted themes and 17 matching card layouts with live side-by-side preview (Minimal Light, Premium Dark, Space, Cyberpunk, Detroit, Sumi-e, Herbarium, Horizon, Renaissance, and more)
- Custom wallpaper support with adjustable visibility, dim overlay, and blur
- Smart search bar that filters your shortcuts live, supports instant search bangs (!yt, !gh, !w, !p, !gpt, !cl), custom search engines, and 1-click AI launch
- Command palette (Ctrl+K / Cmd+K) to launch sites, add tasks with timed reminders, jot quick notes, start timers, run math calculations, convert currencies, and switch themes without lifting your hands from the keyboard
- Workspaces, categories, subcategories, drag-and-drop sorting, single-key site shortcuts, and 1-click "Open all" for category routines
- Built-in focus toolkit: daily agenda with automatic midnight rollover, persistent Pomodoro timer (25/5, 50/10, 15/3), quick notes, synthesized ambient sounds (rain, fireplace, waves, focus noise), weather forecast, and weekly summary
- Multi-source news feed (TabNews, Hacker News, Reddit, or any RSS/Atom feed) — or turn it off for a minimal page
- Optional AI chat modal compatible with DeepSeek, OpenRouter, Groq, OpenAI, Gemini, or local Ollama
- Available in English and Portuguese (Brazil)

How to use it:
1. Open a new tab after installing to pick your visual theme and starter sites — or import your existing bookmarks in one click
2. Press / to search, Tab to cycle search engines, or Ctrl+K (Cmd+K on Mac) to open the command palette
3. Use the bottom-right dock for your daily agenda, quick notes, Pomodoro timer, ambient audio, and weekly activity overview
4. Open Settings anytime to customize widgets, add custom search engines, or sync settings across devices

Privacy first:
Orbit runs 100% locally in your browser with no user accounts, no remote backend, and zero analytics or tracking inside the extension. Your bookmarks permission is optional and requested only if you choose to import your browser bookmarks.

Feedback and source code:
Orbit is open source under the MIT license. Report bugs or suggest features on GitHub.

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Replaces the New Tab page with a customizable local-first startpage for managing site shortcuts, web searches, and daily focus tools.

**Primary Language** [REQUIRED]
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `extension/icons/icon-128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 or 640×400 | ⬜ Capture from live build | `public/preview.png` (update to 1280×800) |
| Screenshot 2 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Capture themes drawer | — |
| Screenshot 3 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Capture Ctrl+K palette | — |
| Small Promo Tile [RECOMMENDED] | 440×280 | ⬜ Not created | — |
| Marquee Promo Tile | 1400×560 | ⬜ Not created | — |

### Screenshot Notes
- Screenshot 1: Premium Dark theme with clock, weather, search bar, and organized sites
- Screenshot 2: Live theme & card layout preview drawer showcasing Sumi-e or Herbarium
- Screenshot 3: Command palette (Ctrl+K) with currency/math/task preview open over the startpage

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Stores and optionally syncs the user's startpage configuration (site shortcuts, categories, workspaces, theme, and widget preferences) across their signed-in browser devices. API keys are never synced. |
| `bookmarks` | optional_permissions | Requested only when the user explicitly clicks "Import directly from browser" during onboarding or in Settings > Import sites, to read existing bookmark folders and import them as Orbit categories and site cards. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

The extension does not collect, sell, or transmit user data to developer servers. Analytics scripts are completely stripped from the extension build. External network requests are initiated directly from the user's browser solely to fulfill user-enabled features:
- Weather lookup (Open-Meteo) when the user sets a city
- News feed (TabNews, Hacker News, Reddit, or user-configured RSS) when the news widget is enabled
- Currency conversion (AwesomeAPI) only when the user types a currency query in the command palette
- Site favicons (Google Favicon service) for displaying shortcut icons
- Optional AI chat requests sent directly to the provider endpoint configured by the user

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
`https://orbit-portal.netlify.app/privacy` (or link to `PRIVACY.md` in the GitHub repository once published)

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
Theus Dev

**Contact Email** [REQUIRED]
*(fill in before Chrome Web Store submission)*

**Support URL / Email** [RECOMMENDED]
`https://github.com/` *(repository issues URL)*

**Homepage URL** [RECOMMENDED]
`https://orbit-portal.netlify.app/`

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.1.0 | 2026-12-18 | Initial Manifest V3 extension release with 17 themes, Ctrl+K palette, search bangs, bookmark import, browser sync, EN/PT-BR i18n, and multi-source news. | Draft |

## Review Notes

### Known Issues / Limitations
- Ensure the uploaded ZIP is built from `dist-extension/` (`npm run build:extension`) so `.git/`, `node_modules/`, `CHROMEWEBSTORE.md`, and analytics scripts are excluded.
- `bookmarks` is declared in `optional_permissions` so users are not prompted at install time; it is only requested on click.
