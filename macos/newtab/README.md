# Rei Ayanami — New Tab Extension

A minimal, Momentum-inspired Manifest V3 New Tab extension for **Helium** / **Chrome** / **Chromium** styled with the Rei Ayanami dark slate & ice-blue palette.

## Features
- **Wallpapers & Appearance**: Bundled animated and static Rei Ayanami wallpapers, plus custom image URL, dimming, and blur controls.
- **Clock & Greeting**: 24h/12h clock, optional seconds, font switcher, and editable greeting.
- **Shortcuts**: Quick-access links below the clock with drag-and-drop reordering and sorting.
- **Weather & Quotes**: Live local weather and rotating Evangelion quotes.
- **Optional Widgets & Edit Mode**: All widgets are off by default — toggle **Edit Mode** (`✎ Edit`) to enable, hide, and freely position extra dashboard widgets.
- **Rei Ayanami Pet**: An optional pixel-art chibi Rei companion on your new tab, with plenty of interactions to discover on your own.

## Installation (Helium / Chrome / Chromium)
1. Open `chrome://extensions` (or `helium://extensions`).
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select this `rei-ayanami-newtab` folder.
4. Open a new tab (`Cmd+T`).

> Note: Chromium does not allow combining a browser `"theme"` and `"chrome_url_overrides"` in a single manifest, so load this extension alongside the Rei Ayanami browser theme.

## Structure
```text
rei-ayanami-newtab/
├── manifest.json
├── newtab.html
├── newtab.css
├── newtab.js
├── pet.js
├── widgets.js
├── README.md
├── icons/
├── sprites/
└── backgrounds/
```
