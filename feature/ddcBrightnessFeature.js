import { FeatureId } from "../domain/feature/featureId.js";
import { UndoableFeature } from "../domain/feature/undoableFeature.js";
import { SettingsKey } from "../infra/gnome/settingsKeys.js";
import { requireQuickSettings } from "../infra/gnome/shellInternals.js";
import { DDCBrightnessController } from "./ddcBrightness/brightnessController.js";
import { DDCBrightnessSliderItem } from "./ddcBrightness/brightnessSliderItem.js";

const findVolumeItem = (button, { grid, layout }) => {
  const output = button._volumeOutput?.quickSettingsItems?.[0];
  if (output && output.get_parent() === grid) return output;
  return (
    grid.get_children().find((item) => {
      if (item === layout._overlay) return false;
      return Array.isArray(item._icons) && item._icons.includes("audio-volume-muted-symbolic");
    }) ?? null
  );
};

const insertAfter = (menu, grid, item, sibling, colSpan) => {
  const children = grid.get_children();
  const index = children.indexOf(sibling);
  const next = index >= 0 ? (children[index + 1] ?? null) : null;
  if (next) menu.insertItemBefore(item, next, colSpan);
  else menu.addItem(item, colSpan);
};

export class DDCBrightnessFeature extends UndoableFeature {
  settings;
  id = FeatureId.DDC_BRIGHTNESS;

  constructor(settings) {
    super();
    this.settings = settings;
  }

  apply() {
    if (!this.settings.get_boolean(SettingsKey.DDC_BRIGHTNESS_SLIDER)) return;

    const quickSettings = requireQuickSettings();
    const { button, menu, grid, layout } = quickSettings;
    const controller = new DDCBrightnessController(this.settings);
    const item = new DDCBrightnessSliderItem({ controller });

    this.insertBelowVolume(quickSettings, item);

    const openId = menu.connect("open-state-changed", (_menu, isOpen) => {
      if (isOpen) controller.readAll();
    });

    this.undo.push(() => {
      menu.disconnect(openId);
      controller.cleanup();
      item.menu?.destroy();
      item.destroy();
    });

    controller.detect();
  }

  insertBelowVolume({ button, menu, grid, layout }, item) {
    const colSpan = layout.nColumns;
    const volume = findVolumeItem(button, { grid, layout });
    if (volume) {
      insertAfter(menu, grid, item, volume, colSpan);
      return;
    }

    // The volume slider may not have been added to the grid yet during login.
    // Add the item now and move it below the volume slider as soon as it appears.
    menu.addItem(item, colSpan);
    let childAddedId = 0;
    const moveBelowVolume = () => {
      const currentVolume = findVolumeItem(button, { grid, layout });
      if (!currentVolume || item.get_parent() !== grid) return;
      const index = grid.get_children().indexOf(currentVolume);
      if (index >= 0) grid.set_child_at_index(item, index + 1);
      if (childAddedId) {
        grid.disconnect(childAddedId);
        childAddedId = 0;
      }
    };
    childAddedId = grid.connect("child-added", moveBelowVolume);
    this.undo.push(() => {
      if (childAddedId) grid.disconnect(childAddedId);
    });
  }
}
