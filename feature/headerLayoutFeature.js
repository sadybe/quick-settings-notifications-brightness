import AccountsService from "gi://AccountsService";
import Clutter from "gi://Clutter";
import GLib from "gi://GLib";
import Shell from "gi://Shell";
import St from "gi://St";
import * as Main from "resource:///org/gnome/shell/ui/main.js";
import * as UserWidget from "resource:///org/gnome/shell/ui/userWidget.js";

import { FeatureId } from "../domain/feature/featureId.js";
import { UndoableFeature } from "../domain/feature/undoableFeature.js";
import { requireQuickSettings, requireSystemItem } from "../infra/gnome/shellInternals.js";
const { Avatar } = UserWidget;
const AVATAR_SIZE = 32;
const USERS_PANEL = "gnome-users-panel.desktop";

export class HeaderLayoutFeature extends UndoableFeature {
  id = FeatureId.HEADER_LAYOUT;
  apply() {
    const systemItem = requireSystemItem(requireQuickSettings().grid);
    this.addAvatar(systemItem.child);
    this.moveButtonsRight(systemItem);
  }
  addAvatar(box) {
    const user = AccountsService.UserManager.get_default().get_user(GLib.get_user_name());
    const avatar = new Avatar(user, { iconSize: AVATAR_SIZE, styleClass: "qsn-avatar" });
    const button = new St.Button({
      style_class: "qsn-avatar-button",
      child: avatar,
      can_focus: true,
      y_align: Clutter.ActorAlign.CENTER,
      accessible_name: user.get_real_name() ?? GLib.get_user_name(),
    });
    button.connect("clicked", () => this.openUserSettings());
    const userIds = [
      user.connect("notify::is-loaded", () => avatar.update()),
      user.connect("changed", () => avatar.update()),
    ];
    avatar.update();
    box.insert_child_at_index(button, 0);
    this.undo.push(() => {
      userIds.forEach((id) => user.disconnect(id));
      button.destroy();
    });
  }
  moveButtonsRight({ child: box, _laptopSpacer, _desktopSpacer }) {
    const children = box.get_children();
    const originalIndex = children.indexOf(_desktopSpacer);
    const targetIndex = children.indexOf(_laptopSpacer) + 1;
    box.set_child_at_index(_desktopSpacer, targetIndex);
    this.undo.push(() => box.set_child_at_index(_desktopSpacer, originalIndex));
  }
  openUserSettings() {
    Main.panel.closeQuickSettings();
    Shell.AppSystem.get_default().lookup_app(USERS_PANEL)?.activate();
  }
}
