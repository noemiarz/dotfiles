# Kanata

Keyboard-driven mouse layer for macOS using [Kanata](https://github.com/jtroo/kanata) (macOS equivalent to `linux/mouseless`).

## Keybindings

Hold **Tab** (>300ms) to activate the mouse layer; tap **Tab** normally for Tab.

| Key (while holding `Tab`) | Action |
| :--- | :--- |
| `i` / `k` / `j` / `l` | Move up / down / left / right |
| `q` / `w` / `e` | Left / right / middle click |
| `p` / `;` | Scroll down / up (flipped for macOS Natural Scrolling) |
| `Left Option` (`lalt`) | 4× cursor speed (`400%`) |
| `Space` (`spc`) | 0.3× precision speed (`30%`) |
| `r` | Live-reload config (`lrld`) |

**Hyperkey:** **Caps Lock** is mapped directly to `Ctrl + Opt + Cmd + Shift` (`⌃⌥⌘⇧`), replacing the standalone Hyperkey app (which can't see Caps Lock while Kanata grabs the keyboard). To also send `Esc` or `Caps Lock` on a quick tap, swap `hyper` to `(tap-hold-press 200 200 esc (multi lctl lalt lmet lsft))`.

Emergency exit: **LCtrl + Space + Esc** (physical keys before remapping).

### Top-row macOS media & system keys

Because Kanata outputs through the Karabiner virtual keyboard, macOS sees `F1`–`F12` as standard function keys by default (for example, `F11` triggers Show Desktop instead of Volume Down). The `base` layer maps them back to macOS media/system keys, and holding **`Fn`** activates `fn-layer` to send regular `F1`–`F12`:

- `F1` / `F2` → Brightness down / up (`brdn` / `brup`)
- `F3` / `F4` / `F5` / `F6` → Mission Control / Spotlight / Dictation / Do Not Disturb (`mctl` / `sls` / `dtn` / `dnd`)
- `F7` / `F8` / `F9` → Previous / Play-Pause / Next (`prev` / `pp` / `next`)
- `F10` / `F11` / `F12` → Mute / Volume down / Volume up (`mute` / `vold` / `volu`)
- `Fn + F1`–`F12` → Standard `F1`–`F12`

## Setup

### 1. Install Kanata

```bash
brew install kanata
```

### 2. Install & activate Karabiner-DriverKit-VirtualHIDDevice

Kanata requires the Karabiner virtual HID driver on macOS.

1. Download and install the `.pkg` from [Karabiner-DriverKit-VirtualHIDDevice Releases](https://github.com/pqrs-org/Karabiner-DriverKit-VirtualHIDDevice/releases).
   - **Version note:** Kanata **v1.13.0+** requires **v8.0.0+** (protocol 7). Older driver versions such as `v6.2.0` (protocol 5) will fail to connect with `connect_failed asio.system:2`.
2. Activate the driver extension:
   ```bash
   sudo /Applications/.Karabiner-VirtualHIDDevice-Manager.app/Contents/MacOS/Karabiner-VirtualHIDDevice-Manager forceActivate
   ```
3. Enable `org.pqrs.Karabiner-DriverKit-VirtualHIDDevice` under **System Settings → General → Login Items & Extensions → Driver Extensions**.
4. Verify it shows `[activated enabled]`:
   ```bash
   systemextensionsctl list
   ```

### 3. Install the config

```bash
mkdir -p ~/.config/kanata
cp kanata.kbd ~/.config/kanata/kanata.kbd
```

### 4. Grant macOS permissions

Find the resolved binary path (not the Homebrew symlink):

```bash
realpath "$(which kanata)"
```

In **System Settings → Privacy & Security**, click **`+`**, press **Cmd + Shift + G**, paste that path (e.g. `/opt/homebrew/Cellar/kanata/1.13.0/bin/kanata`), and enable it in **both**:

- **Input Monitoring**
- **Accessibility** — or on macOS 27.3+, **System & App Protection Override** (*Umgehen von Schutzfunktionen für System und Apps*) with full override enabled.

*(When testing manually in a terminal, make sure your terminal app is also enabled in both lists and restarted with `Cmd + Q`.)*

### 5. Auto-start on boot (LaunchDaemons)

```bash
sudo mkdir -p /Library/Logs/Kanata
sudo cp launchdaemons/org.pqrs.Karabiner-VirtualHIDDevice-Daemon.plist /Library/LaunchDaemons/
sed "s|YOUR_USERNAME|$USER|g" launchdaemons/dev.kanata.kanata.plist | sudo tee /Library/LaunchDaemons/dev.kanata.kanata.plist > /dev/null
sudo chown root:wheel /Library/LaunchDaemons/org.pqrs.Karabiner-VirtualHIDDevice-Daemon.plist /Library/LaunchDaemons/dev.kanata.kanata.plist
sudo chmod 644 /Library/LaunchDaemons/org.pqrs.Karabiner-VirtualHIDDevice-Daemon.plist /Library/LaunchDaemons/dev.kanata.kanata.plist
sudo launchctl bootstrap system /Library/LaunchDaemons/org.pqrs.Karabiner-VirtualHIDDevice-Daemon.plist
sudo launchctl bootstrap system /Library/LaunchDaemons/dev.kanata.kanata.plist
```

*(Note: on Intel Macs, replace `/opt/homebrew/bin/kanata` with `/usr/local/bin/kanata` in `dev.kanata.kanata.plist`.)*

## Managing & Troubleshooting

Verify both daemons and logs:

```bash
sudo launchctl list | grep -iE 'kanata|karabiner'
cat /Library/Logs/Kanata/kanata.out.log /Library/Logs/Kanata/kanata.err.log
```

Live-reload after editing `~/.config/kanata/kanata.kbd`: hold **Tab** and press **r**.

Restart Kanata daemon:

```bash
sudo launchctl kickstart -k system/dev.kanata.kanata
```

Stop/unload both daemons:

```bash
sudo launchctl bootout system /Library/LaunchDaemons/dev.kanata.kanata.plist
sudo launchctl bootout system /Library/LaunchDaemons/org.pqrs.Karabiner-VirtualHIDDevice-Daemon.plist
```

### Tuning & upgrades

- **Scroll speed:** macOS uses much smaller scroll distances than Windows/Linux (`120`). Keep the distance value in `mw-u` / `mw-d` around `1`–`5` (lower = slower per tick), or increase the `50` ms interval for a slower repeat rate.
- **Scroll direction:** If you disable macOS Natural Scrolling, swap `@mw-d` and `@mw-u` in `deflayer mouse`.
- **External keyboard hotplug:** If an external keyboard plugged in after boot/sleep isn't remapped, try `Tab + r` or restart the daemon with `sudo launchctl kickstart -k system/dev.kanata.kanata`.
- **After `brew upgrade kanata`:** Remove the stale `kanata` entry from **Input Monitoring** and **Accessibility / System & App Protection Override**, re-add the new `realpath "$(which kanata)"` path, and restart the daemon with `kickstart -k`.
