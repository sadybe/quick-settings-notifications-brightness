import Shell from "gi://Shell";
import * as Main from "resource:///org/gnome/shell/ui/main.js";

import { FeatureId } from "../domain/feature/featureId.js";
import { UndoableFeature } from "../domain/feature/undoableFeature.js";
const KEYBINDING = "toggle-message-tray";
const ACTION_MODES = Shell.ActionMode.NORMAL | Shell.ActionMode.OVERVIEW | Shell.ActionMode.POPUP;

export class MessageTrayShortcutFeature extends UndoableFeature {
  id = FeatureId.MESSAGE_TRAY_SHORTCUT;
  apply() {
    Main.wm.setCustomKeybindingHandler(KEYBINDING, ACTION_MODES, () =>
      Main.panel.toggleQuickSettings(),
    );
    this.undo.push(() =>
      Main.wm.setCustomKeybindingHandler(KEYBINDING, ACTION_MODES, () =>
        Main.panel.toggleCalendar(),
      ),
    );
  }
}
