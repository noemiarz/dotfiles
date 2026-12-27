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
- **Shortcuts below the clock**: Add, edit, remove, drag-and-drop reorder (with smooth animated swaps), sort (`A → Z`, `Z → A`, `By Site`), and reset shortcuts; real `<a>` links (supports middle-click and `Cmd+Click`), with DuckDuckGo / Chromium `_favicon` / monogram fallbacks.
- **Live Weather**: Keyless Open-Meteo API with 30-minute local cache and customizable city + `°C`/`°F`.
- **Random Evangelion Quotes**: 32 Neon Genesis Evangelion quotes; hover to reveal the speaker and click the quote (or `↻`) to roll another.
- **Edit Mode & Optional Widgets** *(all off by default)*: Click **`✎ Edit`** (bottom-right) or **Customize Optional Widgets…** in `⚙` Settings to toggle on, drag-position, or hide any of the 5 optional widgets (**Year Left**, **Pets Given**, **Calendar**, **Day Left**, and **Quick Memo**), quick-sort shortcuts, or reset layout. Press `Done` or `Escape` to lock everything in place.
- **Oneko Rei Ayanami Pet**: 8-directional chibi Rei pixel-art pet that wanders around, follows your cursor, sits down, curls up to sleep with floating `z`/`Z` bubbles, swaps between randomized lifted/dangling sprites when dragged, and speaks in context-aware **speech bubbles** (greetings, petting, dragging — including `"I am not a doll."`, sitting, sleeping, waking, and quiet musings). **Click** to pet (`♥`), **drag** to move, **click-and-hold** (or **right-click**) to open the **circular radial menu** (`Feed`, `Pet`, `Talk`, `Sleep`, `Sit`, `Follow`), and feed her from a **9-item pixel-art Food Wheel** (including **Fanta / LCL** with orange soda meme quotes and a Bacon Burger she refuses with `"I don't eat meat."`!). If you pet her too fast, she gets **overstimulated**, walks away to a quiet corner, curls up for a nap, and blocks petting until she wakes up. Toggle via **Rei Pet (Oneko)** / **Pet Speech Bubbles** in Settings. Uses `requestAnimationFrame` only while moving or dragging (`0%` CPU while resting).

## Optional Widgets & Edit Mode
All dashboard widgets are **optional and disabled by default** to keep the New Tab clean and minimal. Click **`✎ Edit`** (bottom-right) — or **Customize Optional Widgets…** inside `⚙` Settings — to enable, hide, or drag any widget freely around the viewport (positions persist across tabs via `localStorage` + `chrome.storage.local`):

- **Year Left** — days remaining until the end of the year (DST-safe), day counter, and progress bar.
- **Pets Given** — persistent counter of pets given to chibi Rei (synced live with petting Rei, showing a `Resting…` status badge while she is overstimulated) plus an EVA-00 sync rate bar.
- **Calendar** — compact Monday-first monthly calendar highlighting today, with month navigation and click-the-month to jump back to today.
- **Day Left** — hours and minutes left in today with progress bar.
- **Quick Memo** — auto-saving scratchpad note (`max 400` chars).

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
│   ├── lifted_and_held_up_f/  (8 directions)
│   └── foods/                 (9 pixel-art items)
└── backgrounds/
    ├── rei.webp
    ├── rei.png
    ├── rei-dark.png
    └── rei-portrait.png
```
