import Clutter from "gi://Clutter";
import GObject from "gi://GObject";
import St from "gi://St";
import * as PopupMenu from "resource:///org/gnome/shell/ui/popupMenu.js";
import * as QuickSettings from "resource:///org/gnome/shell/ui/quickSettings.js";
import { Slider } from "resource:///org/gnome/shell/ui/slider.js";

const BRIGHTNESS_ICON = "display-brightness-symbolic";
const BRIGHTNESS_NAME = "Display brightness";

class BrightnessSliderMenu extends PopupMenu.PopupMenuSection {
  addSlider(display) {
    const label = display.name || `Display (bus ${display.bus})`;
    this.addMenuItem(new PopupMenu.PopupMenuItem(label, { reactive: false }));

    const slider = new Slider(0);
    slider.accessible_name = label;
    const sliderBin = new St.Bin({
      style_class: "slider-bin",
      child: slider,
      reactive: true,
      can_focus: true,
      x_expand: true,
      y_align: Clutter.ActorAlign.CENTER,
    });
    const sliderMenuItem = new PopupMenu.PopupBaseMenuItem({ reactive: false });
    sliderMenuItem.add_child(sliderBin);
    this.addMenuItem(sliderMenuItem);
    return slider;
  }
}

export const DDCBrightnessSliderItem = GObject.registerClass(
  class DDCBrightnessSliderItem extends QuickSettings.QuickSlider {
    _init({ controller, ...params }) {
      super._init({
        iconName: BRIGHTNESS_ICON,
        iconLabel: BRIGHTNESS_NAME,
        menuButtonAccessibleName: BRIGHTNESS_NAME,
        ...params,
      });

      this._controller = controller;
      this._displaySliders = new Map();
      this._displaysSignature = null;
      this._mainSyncing = false;
      this._mainUserPct = null;

      this.slider.accessible_name = BRIGHTNESS_NAME;
      this.menu.setHeader(BRIGHTNESS_ICON, BRIGHTNESS_NAME);
      this._monitorSection = new BrightnessSliderMenu();
      this.menu.addMenuItem(this._monitorSection);

      this.visible = false;
      this.slider.connect("notify::value", () => {
        if (this._mainSyncing || !this._controller || this._controller.disposed) return;
        const pct = Math.round(this.slider.value * 100);
        if (this._mainUserPct === pct) return;
        this._mainUserPct = pct;
        this._controller.setMainFromSlider(pct);
      });

      this._controller.onChanged = () => this.sync();
      this._controller.onDetectComplete = () => this.sync();
      this.sync();
    }

    sync() {
      const controller = this._controller;
      if (!controller || controller.disposed) return;

      const displays = controller.displays;
      const visible = controller.detectComplete && displays.length > 0;
      this.visible = visible;
      this.menuEnabled = displays.length > 1;
      if (!visible) return;

      const signature = displays.map((display) => `${display.bus}:${display.name}`).join("|");
      if (signature !== this._displaysSignature) {
        this._buildDisplaySliders(displays);
        this._displaysSignature = signature;
      }

      const mainPct = displays[0].currentValue;
      const mainIsFromUser = this._mainUserPct === mainPct;
      this._mainUserPct = null;
      if (!mainIsFromUser) this._setMainSlider(mainPct / 100);

      for (const display of displays) {
        const entry = this._displaySliders.get(display);
        if (!entry) continue;
        const pct = display.currentValue;
        const isFromUser = entry.userPct === pct;
        entry.userPct = null;
        if (isFromUser) continue;
        entry.syncing = true;
        entry.slider.value = pct / 100;
        entry.syncing = false;
      }
    }

    _setMainSlider(value) {
      this._mainSyncing = true;
      this.slider.value = value;
      this._mainSyncing = false;
    }

    _buildDisplaySliders(displays) {
      this._displaySliders.clear();
      this._monitorSection.removeAll();
      for (const display of displays) {
        const slider = this._monitorSection.addSlider(display);
        const entry = { slider, syncing: false, userPct: null };
        slider.connect("notify::value", () => {
          if (entry.syncing || !this._controller || this._controller.disposed) return;
          const pct = Math.round(slider.value * 100);
          if (entry.userPct === pct) return;
          entry.userPct = pct;
          this._controller.setDisplayFromSlider(display, pct);
        });
        this._displaySliders.set(display, entry);
      }
    }
  },
);
