import Clutter from "gi://Clutter";
import GObject from "gi://GObject";
import St from "gi://St";

import { insertKeepingVisibility } from "../../domain/actor/insertKeepingVisibility.js";
import { hasMenuToggleInternals, hasToggleInternals } from "../../infra/gnome/shellInternals.js";
import { detach, findToggleBody } from "../toggles/toggleParts.js";
const THEME_TOGGLE_CLASSES = ["quick-toggle", "button"];
const THEME_MENU_TOGGLE_CLASSES = ["quick-toggle-has-menu"];
const swapStyleClasses = (actor, remove, add, undo) => {
  const removed = remove.filter((name) => actor.has_style_class_name(name));
  removed.forEach((name) => actor.remove_style_class_name(name));
  actor.add_style_class_name(add);
  undo.push(() => {
    actor.remove_style_class_name(add);
    removed.forEach((name) => actor.add_style_class_name(name));
  });
};
const addStyleClass = (actor, name, undo) => {
  actor.add_style_class_name(name);
  undo.push(() => actor.remove_style_class_name(name));
};
const setProperty = (target, key, value, undo) =>
  undo.apply(
    () => {
      const previous = target[key];
      target[key] = value;
      return previous;
    },
    (previous) => (target[key] = previous),
  );
const restyleToggleBody = (toggle, undo) => {
  swapStyleClasses(toggle, THEME_TOGGLE_CLASSES, "qsn-round-toggle", undo);
  setProperty(toggle._box, "orientation", Clutter.Orientation.VERTICAL, undo);
  addStyleClass(toggle._box, "qsn-round-box", undo);
  addStyleClass(toggle._icon, "qsn-round-icon", undo);
  setProperty(toggle._icon, "x_align", Clutter.ActorAlign.CENTER, undo);
  setProperty(toggle._icon, "x_expand", false, undo);
  const titleBox = toggle._title.get_parent();
  if (titleBox) setProperty(titleBox, "x_align", Clutter.ActorAlign.CENTER, undo);
  addStyleClass(toggle._title, "qsn-round-title", undo);
  setProperty(toggle._title, "x_align", Clutter.ActorAlign.CENTER, undo);
  detach(toggle._subtitle, undo);
};
const replaceTitleWithMenuLabel = (menuToggle, body, undo) => {
  const title = body._title;
  const titleBox = title.get_parent();
  if (!titleBox) return;
  const arrow = new St.Icon({
    icon_name: "pan-down-symbolic",
    style_class: "qsn-round-arrow",
    y_align: Clutter.ActorAlign.CENTER,
  });
  const labelBox = new St.BoxLayout({ style_class: "qsn-round-label-box" });
  const labelButton = new St.Button({
    style_class: "qsn-round-label",
    child: labelBox,
    can_focus: true,
    x_align: Clutter.ActorAlign.CENTER,
    accessible_name: title.text,
  });
  setProperty(title, "x_expand", false, undo);
  titleBox.remove_child(title);
  insertKeepingVisibility(labelBox, title);
  labelBox.add_child(arrow);
  titleBox.insert_child_at_index(labelButton, 0);
  const binding = menuToggle.bind_property(
    "menu-enabled",
    arrow,
    "visible",
    GObject.BindingFlags.SYNC_CREATE,
  );
  labelButton.connect("clicked", () => {
    if (menuToggle.menuEnabled) menuToggle.menu.open();
  });
  undo.push(() => {
    binding.unbind();
    labelBox.remove_child(title);
    labelButton.destroy();
    insertKeepingVisibility(titleBox, title, 0);
  });
};
const plainToggleRestyler = {
  matches: (actor) => hasToggleInternals(actor),
  apply: (actor, undo) => restyleToggleBody(actor, undo),
};
const menuToggleRestyler = {
  matches: (actor) => hasMenuToggleInternals(actor) && !!findToggleBody(actor),
  apply: (actor, undo) => {
    const menuToggle = actor;
    const body = findToggleBody(menuToggle);
    swapStyleClasses(menuToggle, THEME_MENU_TOGGLE_CLASSES, "qsn-round-menu-toggle", undo);
    restyleToggleBody(body, undo);
    const separator = menuToggle._menuButton.get_previous_sibling();
    if (separator && separator !== body) detach(separator, undo);
    detach(menuToggle._menuButton, undo);
    replaceTitleWithMenuLabel(menuToggle, body, undo);
  },
};
export const TOGGLE_RESTYLERS = [menuToggleRestyler, plainToggleRestyler];
export const isQuickToggle = (actor) =>
  TOGGLE_RESTYLERS.some((restyler) => restyler.matches(actor));
