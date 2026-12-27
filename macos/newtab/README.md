# Rei Ayanami — New Tab Extension

A minimal, Momentum-inspired Manifest V3 New Tab extension for **Helium** / **Chrome** / **Chromium** styled with the Rei Ayanami dark slate & ice-blue palette.

No tasks, no focus timer, no main goal prompt — just the clock, greeting, shortcuts, live weather, and a random Evangelion quote.

## Features
- **Zero-flash dark first paint** with synchronous `localStorage` hydration (mirrored to `chrome.storage.local`).
- **4 bundled local wallpapers** (instant 0ms load, switchable from bottom-left Settings):
  - `Animated` (`backgrounds/rei.webp`)
  - `Static` (`backgrounds/rei.png`)
  - `Static Dark` (`backgrounds/rei-dark.png`)
  - `Portrait` (`backgrounds/rei-portrait.png`)
  - Plus **Custom Image URL**, **Dimming** slider, and **Blur** slider.
- **Clock & Greeting**: 24h/12h toggle (double-click the clock or use Settings), optional seconds, `Iosevka Nerd Font` / sans-serif switch, and click-to-edit display name.
- **Shortcuts below the clock**: Add, edit, remove, and reset shortcuts; real `<a>` links (supports middle-click and `Cmd+Click`), with DuckDuckGo / Chromium `_favicon` / monogram fallbacks.
- **Live Weather**: Keyless Open-Meteo API with 30-minute local cache and customizable city + `°C`/`°F`.
- **Random Evangelion Quotes**: 32 Neon Genesis Evangelion quotes; hover to reveal the speaker and click the quote (or `↻`) to roll another.
- **Oneko Rei Ayanami Pet**: 8-directional chibi Rei pixel-art pet that wanders around, follows your cursor, sits down, curls up to sleep with floating `z`/`Z` bubbles, swaps between randomized lifted/dangling sprites when dragged, and speaks in context-aware **speech bubbles** (greetings, petting, dragging — including `"I am not a doll."`, sitting, sleeping, waking, and quiet musings) — click to pet (`♥`), drag to move, or toggle **Rei Pet (Oneko)** / **Pet Speech Bubbles** in Settings. Uses `requestAnimationFrame` only while moving or dragging (`0%` CPU while resting).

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
├── README.md
├── icons/
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
├── sprites/
│   ├── idle/                  (8 directions)
│   ├── walking/               (8 directions)
│   ├── sitting_down/          (8 directions)
│   ├── sleeping/              (8 directions)
│   ├── getting_dragged_up/    (8 directions)
│   └── lifted_and_held_up_f/  (8 directions)
└── backgrounds/
    ├── rei.webp
    ├── rei.png
    ├── rei-dark.png
    └── rei-portrait.png
```
