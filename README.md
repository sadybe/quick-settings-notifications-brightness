# Quick Settings Notifications + Brightness

A GNOME Shell extension based on [Quick Settings Notifications](https://github.com/mateusseiboth/quick-settings-notifications) by [mateusseiboth](https://github.com/mateusseiboth), with an added **DDC/CI monitor brightness slider** in Quick Settings.

The extension keeps all the features of the original extension and adds a brightness slider below the volume slider, which can be enabled or disabled from the extension preferences.

## Features

- Notifications moved from the calendar into Quick Settings, grouped by app.
- Quick toggles (round or pill style), notification banner position, separate notification panel, and top bar style options from Quick Settings Notifications.
- **DDC/CI monitor brightness slider** in Quick Settings, directly below the volume slider, using the same GNOME slider style and the `display-brightness-symbolic` icon.
- Reads and sets monitor brightness through `ddcutil`, and refreshes the slider value from the monitor when Quick Settings opens (so changes made with monitor buttons or the DDC Brightness Controller extension are reflected).
- Can be turned on or off in the extension preferences (**Monitor Brightness → Show brightness slider in Quick Settings**).
- Optional **Link displays** setting to adjust all detected DDC/CI displays together.
- When multiple DDC/CI displays are detected, the menu button next to the slider opens per-display brightness sliders.

## Requirements

- GNOME Shell 50 or 51.
- `ddcutil` installed and DDC/CI working on the monitor:

```bash
ddcutil detect
ddcutil getvcp 10
```

## Preferences

```bash
gnome-extensions prefs quick-settings-notifications-brightness@sadybe.github.io
```

- `ddc-brightness-slider` — show or hide the DDC/CI brightness slider (default: on).
- `ddc-link-displays` — adjust all DDC/CI displays together (default: on).

The other preferences (banner position, round quick toggles, separate notification panel and top bar style) are inherited from Quick Settings Notifications.

## Installation

### From extensions.gnome.org

The extension is submitted to [extensions.gnome.org](https://extensions.gnome.org/extension/12481/quick-settings-notifications-brightness/). Once it has passed review, it can be installed with one click from its page.

### Manual installation

```bash
EXT=~/.local/share/gnome-shell/extensions/quick-settings-notifications-brightness@sadybe.github.io
mkdir -p "$EXT"
cp -a . "$EXT/"
glib-compile-schemas "$EXT/schemas"
```

Then log out and back in (required on Wayland) and enable the extension:

```bash
gnome-extensions enable quick-settings-notifications-brightness@sadybe.github.io
```

## Building the bundle

```bash
gnome-extensions pack \
  --schema=schemas/org.gnome.shell.extensions.quick-settings-notifications-brightness.gschema.xml \
  --extra-source=app --extra-source=domain --extra-source=feature \
  --extra-source=infra --extra-source=service --extra-source=locale \
  --out-dir=dist --force .
```

The bundle is written to `dist/quick-settings-notifications-brightness@sadybe.github.io.shell-extension.zip`.

## Credits and License

Based on [Quick Settings Notifications](https://github.com/mateusseiboth/quick-settings-notifications) by mateusseiboth. The DDC/CI brightness control code is adapted from the DDC Brightness Controller extension.

This project is licensed under the GNU General Public License v2.0. See [LICENSE](LICENSE) for details.
