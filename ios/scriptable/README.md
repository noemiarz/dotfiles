# Rei Ayanami — iOS Scriptable Widgets

A 4-widget **Rei Ayanami / EVA-00** suite for iOS Home Screen and Lock Screen via the free **[Scriptable](https://apps.apple.com/app/scriptable/id1405459188)** app, styled in the same dark slate & ice-blue palette (`#0c1118` / `#141c27`, `#8bc4d9`, `#d96373`, `#dce6ee`).

## Included Widgets

| Script | Supported Sizes | Notes |
| --- | --- | --- |
| **`Rei - Year & Day Progress.js`** | Small, Medium, Large, Lock Screen (`Inline`, `Circular`, `Rectangular`) | DST-safe year & today remaining HUD with crisp `DrawContext` bars/ring. Optional **Parameter**: `year` or `day` (focuses small widget on one metric). |
| **`Rei - EVA-00 Dashboard.js`** | Small, Medium, Large | Keyless Open-Meteo weather (30-min cache + offline fallback), battery status (`UMBILICAL` when charging, `INTERNAL` on battery), and rotating Evangelion quote. Optional **Parameter**: `City\|C` or `City\|F` (e.g. `Tokyo\|C`, `New York\|F`). Default: `Frankfurt am Main\|C`. |
| **`Rei - Calendar.js`** | Small, Medium, Large | Monday-first monthly calendar rendered on a pixel-aligned `DrawContext` canvas with highlighted today pill, day-of-year counter, and year bar. |
| **`Rei - Evangelion Quote.js`** | Small, Medium, Large, Lock Screen (`Inline`, `Rectangular`) | Minimal `NERV // ARCHIVE` widget rotating through all 32 Neon Genesis Evangelion quotes with speaker attribution. |

## Setup on iPhone / iPad
1. Install **Scriptable** from the App Store (free).
2. Copy or AirDrop all 4 `.js` files into **`iCloud Drive/Scriptable/`** (or create 4 new scripts inside the Scriptable app and paste each file's contents).
3. **Home Screen:** Long-press an empty spot → tap **`+`** (or **Edit → Add Widget**) → search **Scriptable** → pick a size → tap the widget to edit → select the script (and optional **Parameter**).
4. **Lock Screen:** Long-press your Lock Screen → **Customize → Lock Screen** → tap the widget area → **Scriptable** → choose `Rei - Year & Day Progress` or `Rei - Evangelion Quote`.

## Customization
- To change the default city or temperature unit permanently, edit the `CONFIG` block at the top of `Rei - EVA-00 Dashboard.js` — or override it per widget using the **Parameter** field (e.g. `Berlin|C` or `Seattle|F`).
- Tap any widget preview directly inside the Scriptable app to test its Medium layout immediately.
