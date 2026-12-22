import Adw from "gi://Adw";
import Gio from "gi://Gio";
import Gtk from "gi://Gtk";
import {
  ExtensionPreferences,
  gettext as _,
} from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";

import { BannerPosition } from "./domain/banner/bannerPosition.js";
import { TopBarStyle } from "./domain/panel/topBarStyle.js";
import { SettingsKey } from "./infra/gnome/settingsKeys.js";
const BANNER_POSITION_ROW = {
  key: SettingsKey.BANNER_POSITION,
  title: () => _("Notification banner position"),
  options: [
    { value: BannerPosition.TOP_LEFT, label: () => _("Top left") },
    { value: BannerPosition.TOP_CENTER, label: () => _("Top center") },
    { value: BannerPosition.TOP_RIGHT, label: () => _("Top right") },
  ],
};
const TOP_BAR_STYLE_ROW = {
  key: SettingsKey.TOP_BAR_STYLE,
  title: () => _("Top bar"),
  options: [
    { value: TopBarStyle.DEFAULT, label: () => _("Default") },
    { value: TopBarStyle.TRANSPARENT, label: () => _("Transparent") },
    { value: TopBarStyle.TRANSPARENT_ZONES, label: () => _("Transparent with badges") },
  ],
};
const ROUND_TOGGLES_ROW = {
  key: SettingsKey.ROUND_TOGGLES,
  title: () => _("Round quick toggles"),
};
const SEPARATE_NOTIFICATION_PANEL_ROW = {
  key: SettingsKey.SEPARATE_NOTIFICATION_PANEL,
  title: () => _("Notifications in a separate panel"),
};
const DDC_BRIGHTNESS_ROW = {
  key: SettingsKey.DDC_BRIGHTNESS_SLIDER,
  title: () => _("Show brightness slider in Quick Settings"),
  subtitle: () => _("Adds a monitor brightness (DDC/CI) slider below the volume slider"),
};
const DDC_LINK_DISPLAYS_ROW = {
  key: SettingsKey.DDC_LINK_DISPLAYS,
  title: () => _("Link displays"),
  subtitle: () => _("Adjust all DDC/CI displays together with the brightness slider"),
};
export default class QuickSettingsNotificationsPreferences extends ExtensionPreferences {
  async fillPreferencesWindow(window) {
    const settings = this.getSettings();
    const page = new Adw.PreferencesPage();
    const group = new Adw.PreferencesGroup({ title: _("Appearance") });
    group.add(this.buildChoiceRow(settings, BANNER_POSITION_ROW));
    group.add(this.buildSwitchRow(settings, ROUND_TOGGLES_ROW));
    group.add(this.buildSwitchRow(settings, SEPARATE_NOTIFICATION_PANEL_ROW));
    group.add(this.buildChoiceRow(settings, TOP_BAR_STYLE_ROW));
    page.add(group);

    const brightnessGroup = new Adw.PreferencesGroup({
      title: _("Monitor Brightness"),
      description: _("Controls external monitor brightness through DDC/CI using ddcutil."),
    });
    brightnessGroup.add(this.buildSwitchRow(settings, DDC_BRIGHTNESS_ROW));
    brightnessGroup.add(this.buildSwitchRow(settings, DDC_LINK_DISPLAYS_ROW));
    page.add(brightnessGroup);

    window.add(page);
  }
  buildChoiceRow(settings, { key, title, options }) {
    const row = new Adw.ComboRow({
      title: title(),
      model: Gtk.StringList.new(options.map((option) => option.label())),
    });
    const current = options.findIndex((option) => option.value === settings.get_string(key));
    row.set_selected(Math.max(current, 0));
    row.connect("notify::selected", () => {
      const option = options[row.get_selected()];
      if (option) settings.set_string(key, option.value);
    });
    return row;
  }
  buildSwitchRow(settings, { key, title, subtitle }) {
    const row = new Adw.SwitchRow({ title: title() });
    if (subtitle) row.set_subtitle(subtitle());
    settings.bind(key, row, "active", Gio.SettingsBindFlags.DEFAULT);
    return row;
  }
}
