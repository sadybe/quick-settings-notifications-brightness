import GObject from "gi://GObject";
import * as QuickSettings from "resource:///org/gnome/shell/ui/quickSettings.js";

import { insertKeepingVisibility } from "../domain/actor/insertKeepingVisibility.js";
import { FeatureId } from "../domain/feature/featureId.js";
import { UndoableFeature } from "../domain/feature/undoableFeature.js";
import { requireDateMenu, requireQuickSettings } from "../infra/gnome/shellInternals.js";
const BELL_ICON = "preferences-system-notifications-symbolic";

export class MessagesIndicatorFeature extends UndoableFeature {
  id = FeatureId.MESSAGES_INDICATOR;
  apply() {
    const { _indicator: indicator } = requireDateMenu();
    const { button } = requireQuickSettings();
    const clockBox = indicator.get_parent();
    if (!clockBox) throw new Error("O indicador de mensagens não está no relógio.");
    const holder = new QuickSettings.SystemIndicator();
    button.addExternalIndicator(holder);
    this.undo.push(() => holder.destroy());
    this.removeClockPad(clockBox, indicator);
    this.moveIndicator(clockBox, indicator, holder);
    this.restyleAsBell(indicator);
    const binding = indicator.bind_property(
      "visible",
      holder,
      "visible",
      GObject.BindingFlags.SYNC_CREATE,
    );
    this.undo.push(() => binding.unbind());
  }
  removeClockPad(clockBox, indicator) {
    const pad = clockBox.get_first_child();
    if (!pad || pad === indicator) return;
    clockBox.remove_child(pad);
    this.undo.push(() => insertKeepingVisibility(clockBox, pad, 0));
  }
  moveIndicator(clockBox, indicator, holder) {
    const index = clockBox.get_children().indexOf(indicator);
    clockBox.remove_child(indicator);
    insertKeepingVisibility(holder, indicator);
    this.undo.push(() => {
      holder.remove_child(indicator);
      insertKeepingVisibility(clockBox, indicator, index);
    });
  }
  restyleAsBell(indicator) {
    this.undo.apply(
      () => {
        const previous = indicator.icon_name;
        indicator.icon_name = BELL_ICON;
        return previous;
      },
      (previous) => (indicator.icon_name = previous),
    );
    indicator.add_style_class_name("system-status-icon");
    this.undo.push(() => indicator.remove_style_class_name("system-status-icon"));
  }
}
