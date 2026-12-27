# Rei Ayanami — Spicetify Theme

A Bloom / Fluent-inspired Spotify theme using the **Rei Ayanami** clinical slate & ice-blue palette and **Iosevka Nerd Font**.

Inspired by [nimsandu/spicetify-bloom](https://github.com/nimsandu/spicetify-bloom), modernized for **Spotify 1.3.14+** and **Spicetify 2.46.7+** on macOS with zero external CDN dependencies and locale-safe selectors.

## Features

- **Floating Fluent panels** (`12px` radius, `8px` gutters, crisp `1px` contour borders)
- **Single-pass GPU blur** for `glass`, `glass-dark`, `glass-static`, and `glass-static-dark` (one pre-blurred `body::before` layer + scoped frosted sticky chip bar, zero SVG noise overhead)
- **Borderless Bloom-style buttons** (bare white play/pause glyphs, clean un-squished history & top-bar icons, single Fluent search field)
- **Fluent card hover lift** with compositor-only transitions and crisp `8px` Home shortcut cards
- **Active sidebar accent pill** (`3px` vertical Rei Ice bar)
- **Self-contained `theme.js`** (no unpkg / cdnjs scripts):
  - Lightweight `256×256` blurred album-art lyrics backdrop with GPU `opacity` crossfade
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
| `glass` | Frosted glass panels over the animated `rei.webp` backdrop |
| `glass-dark` | Frosted glass panels over the animated `rei.webp` backdrop with a darker twilight vignette scrim |
| `glass-static` | Frosted glass panels over a static `1280×720` PNG frame of `rei.webp` (matches `glass` 1:1 with zero animation overhead) |
| `glass-static-dark` | Frosted glass panels over the darker twilight `1920×1080` beach Rei PNG |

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
# Animated Rei WebP backdrop + darker twilight vignette
spicetify config color_scheme glass-dark && spicetify apply

# Animated Rei WebP backdrop + frosted glass
spicetify config color_scheme glass && spicetify apply

# Static PNG matching `glass` 1:1 (zero animation overhead)
spicetify config color_scheme glass-static && spicetify apply

# Darker twilight static 1920×1080 beach Rei PNG
spicetify config color_scheme glass-static-dark && spicetify apply

# Light mode
spicetify config color_scheme light && spicetify apply

# Back to default dark
spicetify config color_scheme dark && spicetify apply
```

## Notes

- Requires **Iosevka Nerd Font** installed locally (falls back gracefully to `Iosevka`, `-apple-system`, `sans-serif`).
- `glass` and `glass-dark` stream `https://raw.githubusercontent.com/noemiarz/dotfiles/refs/heads/main/macos/discord/background/rei.webp`.
- `glass-static` uses `https://raw.githubusercontent.com/noemiarz/dotfiles/refs/heads/main/macos/spicetify/background/rei.png` (exact frame 1 of `rei.webp`).
- `glass-static-dark` uses `https://raw.githubusercontent.com/noemiarz/dotfiles/refs/heads/main/macos/helium/images/ntp_background_beach.png`.
