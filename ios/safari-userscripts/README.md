# Rei Ayanami — iOS Safari Userscripts Theme Pack

All **134 web themes** from the Rei Ayanami Stylus pack compiled from Less into plain, Safari-compatible **UserStyles** (`.css`) for the free open-source **[Userscripts](https://apps.apple.com/app/userscripts/id1463298887)** extension on iOS, iPadOS, and macOS Safari — plus an optional companion script to tint the Safari toolbar `#10161f`.

## What's Included
- **`userscripts/*.css`** — Plain CSS UserStyles compiled from Less with `@-moz-document` blocks completely unwrapped and converted to Userscripts `@match` / `@include` headers.
  - Multi-target themes (like YouTube, GitHub, Google, Twitter/X, Instagram, Twitch, ChatGPT, Crowdin, 7TV, MDN, etc.) are split into dedicated files so rules never bleed onto unintended domains or paths.
  - Mobile iOS domains (`m.youtube.com`, `m.wikipedia.org`, `m.reddit.com`, `mobile.x.com`, `m.google.*`, `m.pinterest.*`, etc.) are included.
  - *Note:* `Stylus Rei Ayanami` is excluded because it only targets desktop browser extension pages (`moz-extension://` / `chrome-extension://`).
- **`userscripts/rei-ayanami-safari-bar.user.js`** *(optional)* — Lightweight userscript that sets `<meta name="theme-color" content="#10161f">` on any page where a Rei Ayanami theme is active, tinting the iOS Safari top/bottom bars to match. Disconnects automatically after `load` on unthemed pages so it adds zero ongoing overhead.
- **`build.ts`** — Reproducible Deno compiler that regenerates all `.css` files directly from the Stylus JSON export.

## Installation on iOS / iPadOS Safari
1. Install **Userscripts** from the App Store (free & open source).
2. Open **Settings → Apps → Safari → Extensions → Userscripts**:
   - Toggle **Allow Extension** **On**.
   - Set **All Websites** to **Allow**.
3. Open the **Userscripts** app and choose a save folder in **iCloud Drive** (for example, `iCloud Drive/Userscripts`).
4. Copy or AirDrop the files from `userscripts/` directly into that folder (**flat — no subfolders**):
   - Copy all `.css` files if you want the full pack, or only the sites you browse on your phone.
   - Optionally include `rei-ayanami-safari-bar.user.js` for the matching `#10161f` Safari toolbar tint.
5. **Important iOS tip:** In the **Files** app, make sure extensions are visible (`•••` → `View Options` → `Show All Extensions`) and confirm files still end in `.css` / `.js` (not `.txt`).
6. Open any themed site in Safari (e.g., Google, YouTube, Reddit, Wikipedia, GitHub, ChatGPT, Claude, X/Twitter). Tap the **Extensions** button in the Safari address bar → **Userscripts** to verify active styles or toggle individual themes on/off.

## Rebuilding
Requires [Deno](https://deno.com/). From this directory:

```bash
deno run --allow-read --allow-write --allow-env build.ts
```

You can also pass a custom path to a Stylus JSON export:

```bash
deno run --allow-read --allow-write --allow-env build.ts /path/to/rei-ayanami-stylus.json
```
