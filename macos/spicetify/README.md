# Rei Ayanami — Spicetify Theme

A Bloom / Fluent-inspired Spotify theme using the **Rei Ayanami** clinical slate & ice-blue palette and **Iosevka Nerd Font**.

Inspired by [nimsandu/spicetify-bloom](https://github.com/nimsandu/spicetify-bloom), modernized for **Spotify 1.3.14+** and **Spicetify 2.46.7+** on macOS with zero external CDN dependencies and locale-safe selectors.

## Features

- **Floating Fluent panels** (`12px` radius, `8px` gutters, crisp `1px` contour borders)
- **Acrylic Now Playing bar** with frosted blur, inline SVG film-grain texture, and Bloom's concentric progress-bar slider thumb
- **Fluent card hover lift** with deceleration easing and Rei Ice contour glow
- **Active sidebar accent pill** (`3px` vertical Rei Ice bar)
- **Self-contained `theme.js`** (no unpkg / cdnjs scripts):
  - Animated blurred album-art lyrics backdrop with radial sine-out crossfade (`requestAnimationFrame`)
  - Subtle lyric line reveal & RTL/LTR direction detection
  - Blurred category card backdrops on `/search`
- **Inline Rei Ice equalizer** replacing Spotify's green playing icon
- **Complete Encore token overrides** so no Spotify or Bloom green leaks through
- **macOS traffic-light & locale safe** (no hardcoded English `aria-label` rules)

## Color Schemes

| Scheme | Description |
| :--- | :--- |
| `dark` *(default)* | Clinical Rei Ayanami dark slate (`#0c1118` / `#17202c`) with Rei Ice (`#8bc4d9`) |
| `light` | Hospital daylight palette (`#eef3f7` / `#d5e0e8`) with deep Rei Ice (`#1f6279`) |
| `glass` | Translucent frosted glass panels over the hosted animated Rei WebP backdrop |

## Installation (macOS)

1. Copy the theme into your Spicetify `Themes` folder:

   ```bash
   mkdir -p ~/.config/spicetify/Themes/ReiAyanami
   cp macos/spicetify/{color.ini,user.css,theme.js} ~/.config/spicetify/Themes/ReiAyanami/
   ```

2. Apply the theme (default `dark` scheme):

   ```bash
   spicetify config current_theme ReiAyanami color_scheme dark
   spicetify config inject_css 1 replace_colors 1 inject_theme_js 1 overwrite_assets 0
   spicetify apply
   ```

## Switching Schemes

```bash
# Animated Rei background + frosted glass
spicetify config color_scheme glass && spicetify apply

# Light mode
spicetify config color_scheme light && spicetify apply

# Back to default dark
spicetify config color_scheme dark && spicetify apply
```

## Notes

- Requires **Iosevka Nerd Font** installed locally (falls back gracefully to `Iosevka`, `-apple-system`, `sans-serif`).
- The `glass` scheme streams the animated WebP from `https://raw.githubusercontent.com/noemiarz/dotfiles/refs/heads/main/macos/discord/background/rei.webp`.
