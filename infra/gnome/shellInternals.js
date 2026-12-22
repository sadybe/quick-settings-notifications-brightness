import St from "gi://St";
import * as Main from "resource:///org/gnome/shell/ui/main.js";

export class ShellShapeError extends Error {
  constructor(part) {
    super(`GNOME Shell internals changed: ${part} not found.`);
    this.name = new.target.name;
  }
}
export const requireDateMenu = () => {
  const dateMenu = Main.panel.statusArea.dateMenu;
  if (!(dateMenu?._messageList instanceof St.Widget))
    throw new ShellShapeError("dateMenu._messageList");
  if (!(dateMenu._indicator instanceof St.Icon)) throw new ShellShapeError("dateMenu._indicator");
  return dateMenu;
};
export const requireQuickSettings = () => {
  const button = Main.panel.statusArea.quickSettings;
  if (!button) throw new ShellShapeError("panel.statusArea.quickSettings");
  const menu = button.menu;
  const grid = menu._grid;
  if (!(grid instanceof St.Widget)) throw new ShellShapeError("quickSettings.menu._grid");
  const layout = grid.layout_manager;
  if (typeof layout?.nColumns !== "number")
    throw new ShellShapeError("QuickSettingsLayout.nColumns");
  return { button, menu, grid, layout };
};
export const requireQuickSettingsPopup = (menu) => {
  const container = menu.actor;
  const boxPointer = menu._boxPointer;
  if (!(container instanceof St.Widget)) throw new ShellShapeError("quickSettings.menu.actor");
  if (!(boxPointer instanceof St.Widget) || boxPointer.get_parent() !== container)
    throw new ShellShapeError("quickSettings.menu._boxPointer");
  return { container, boxPointer };
};
export const requireTopBar = () => {
  const panel = Main.panel;
  if (!(panel instanceof St.Widget)) throw new ShellShapeError("Main.panel");
  const { _leftBox, _centerBox, _rightBox } = panel;
  const zones = [_leftBox, _centerBox, _rightBox];
  if (!zones.every((zone) => zone instanceof St.BoxLayout))
    throw new ShellShapeError("panel._leftBox, _centerBox, _rightBox");
  return { panel, zones };
};
export const hasToggleInternals = (actor) => {
  const candidate = actor;
  return (
    candidate._box instanceof St.BoxLayout &&
    candidate._icon instanceof St.Icon &&
    candidate._title instanceof St.Label &&
    candidate._subtitle instanceof St.Label
  );
};
export const hasMenuToggleInternals = (actor) => {
  const candidate = actor;
  return (
    candidate._box instanceof St.BoxLayout &&
    candidate._menuButton instanceof St.Button &&
    !!candidate.menu
  );
};
const SYSTEM_ITEM_CLASS = "quick-settings-system-item";
export const requireSystemItem = (grid) => {
  const item = grid
    .get_children()
    .find((child) => child instanceof St.Widget && child.has_style_class_name(SYSTEM_ITEM_CLASS));
  if (!(item?.child instanceof St.BoxLayout)) throw new ShellShapeError("SystemItem.child");
  if (!item._laptopSpacer || !item._desktopSpacer) throw new ShellShapeError("SystemItem spacers");
  return item;
};
export const requireMessageTray = () => {
  const tray = Main.messageTray;
  if (typeof tray._updateShowingNotification !== "function")
    throw new ShellShapeError("messageTray._updateShowingNotification");
  if (typeof tray._notificationState !== "number")
    throw new ShellShapeError("messageTray._notificationState");
  return tray;
};
export const hasEventCollapseInternals = (messageList) =>
  typeof messageList.maybeCollapseMessageGroupForEvent === "function";
export const hasCaptureContainerInternals = (messageList) =>
  typeof messageList.setCaptureContainer === "function";
