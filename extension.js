import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";

import { NotificationCenterSession } from "./app/notificationCenterSession.js";
export default class QuickSettingsNotificationsExtension extends Extension {
  session = null;
  enable() {
    this.session = new NotificationCenterSession(this.getSettings());
    this.session.start();
  }
  disable() {
    this.session?.stop();
    this.session = null;
  }
}
