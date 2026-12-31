# ReiAyanamiPet — Equicord & Vencord Plugin

An interactive pixel-art chibi **Rei Ayanami** oneko companion plugin for **Equicord** and **Vencord**.

## Features
- **Living desktop pet**: Roams around Discord, follows your cursor, rests, and reacts as you interact — with plenty of hidden interactions and reactions to discover.
- **Speech bubbles & radial menu**: Click, drag, right-click, or click-and-hold Rei directly inside Discord.
- **Live settings** in Discord's plugin settings panel:
  - Toggle **Speech Bubbles**, **Follow Cursor**, and **Overstimulation**
  - Adjust **Size** (`0.75×`–`1.5×`) and **Walking Speed** (`0.5×`–`1.5×`)
  - Custom **Sprite Base URL** (defaults to the sprites hosted in `noemiarz/dotfiles`)
- **Smooth & self-contained**: Zero `backdrop-filter`, cleanly scoped CSS, and full teardown when disabled.

## Installation (Equicord or Vencord)
> Userplugins require building Equicord/Vencord from source (one-time setup).

1. Copy the `reiAyanamiPet/` folder into your checkout's userplugins directory:
   - **Equicord:** `src/userplugins/reiAyanamiPet/`
   - **Vencord:** `src/userplugins/reiAyanamiPet/`
2. Rebuild and inject:
   ```bash
   pnpm build
   pnpm inject
   ```
   *(If you use Vesktop / Equibop, point it to your built dist folder or run `pnpm buildWeb` as appropriate for your client.)*
3. Restart Discord, open **Settings → Plugins**, and enable **`ReiAyanamiPet`**.
