import Clutter from "gi://Clutter";
import St from "gi://St";

import { insertKeepingVisibility } from "../domain/actor/insertKeepingVisibility.js";
import { FeatureId } from "../domain/feature/featureId.js";
import { UndoableFeature } from "../domain/feature/undoableFeature.js";
import { resolveNotificationPlacement } from "../domain/notification/notificationPlacement.js";
import { SettingsKey } from "../infra/gnome/settingsKeys.js";
import {
  requireDateMenu,
  requireQuickSettings,
  ShellShapeError,
} from "../infra/gnome/shellInternals.js";
import { GROUP_COLLAPSERS } from "./notificationList/groupCollapsers.js";
import { SECTION_HOSTS } from "./notificationList/sectionHosts.js";

export class NotificationListFeature extends UndoableFeature {
  settings;
  id = FeatureId.NOTIFICATION_LIST;
  constructor(settings) {
    super();
    this.settings = settings;
  }
  apply() {
    const { _messageList: messageList } = requireDateMenu();
    const quickSettings = requireQuickSettings();
    const { menu } = quickSettings;
    const section = new St.BoxLayout({
      style_class: "qsn-notifications",
      orientation: Clutter.Orientation.VERTICAL,
      x_expand: true,
    });
    const placement = resolveNotificationPlacement({
      isSeparatePanel: this.settings.get_boolean(SettingsKey.SEPARATE_NOTIFICATION_PANEL),
    });
    const host = SECTION_HOSTS[placement].attach(section, quickSettings, this.undo);
    this.moveIntoSection(messageList, section);
    this.removeCalendarSpacing(messageList);
    this.hideWhenEmpty(messageList, host);
    this.alignClearButtonRight(messageList);
    this.collapseGroupsOnOutsideClick(messageList, menu.actor);
  }
  moveIntoSection(messageList, section) {
    const calendarArea = messageList.get_parent();
    if (!calendarArea) throw new Error("A lista de notificações não está no calendário.");
    const index = calendarArea.get_children().indexOf(messageList);
    calendarArea.remove_child(messageList);
    insertKeepingVisibility(section, messageList);
    this.undo.push(() => {
      section.remove_child(messageList);
      insertKeepingVisibility(calendarArea, messageList, index);
    });
  }
  removeCalendarSpacing(messageList) {
    this.setInlineStyle(messageList, "margin: 0; padding: 0; border-width: 0;");
    this.setInlineStyle(messageList._messageView, "margin: 0;");
    const controls = messageList._clearButton.get_parent();
    if (controls instanceof St.Widget) this.setInlineStyle(controls, "padding: 6px 0 0 0;");
  }
  setInlineStyle(widget, style) {
    this.undo.apply(
      () => {
        const previous = widget.get_style();
        widget.set_style(style);
        return previous;
      },
      (previous) => widget.set_style(previous),
    );
  }
  hideWhenEmpty(messageList, host) {
    const view = messageList._messageView;
    const sync = () => (host.visible = !view.empty);
    const id = view.connect("notify::empty", sync);
    sync();
    this.undo.push(() => view.disconnect(id));
  }
  alignClearButtonRight(messageList) {
    const button = messageList._clearButton;
    this.undo.apply(
      () => {
        const previous = button.x_align;
        button.x_align = Clutter.ActorAlign.END;
        return previous;
      },
      (previous) => (button.x_align = previous),
    );
  }
  collapseGroupsOnOutsideClick(messageList, menuActor) {
    const isAttached = GROUP_COLLAPSERS.some((collapser) =>
      collapser.attachIfSupported(messageList, menuActor, this.undo),
    );
    if (!isAttached) throw new ShellShapeError("CalendarMessageList collapse");
  }
}
