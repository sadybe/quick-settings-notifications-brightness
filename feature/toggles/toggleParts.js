import { insertKeepingVisibility } from "../../domain/actor/insertKeepingVisibility.js";
import { hasMenuToggleInternals, hasToggleInternals } from "../../infra/gnome/shellInternals.js";
export const detach = (child, undo) => {
  const parent = child.get_parent();
  if (!parent) return;
  const index = parent.get_children().indexOf(child);
  parent.remove_child(child);
  undo.push(() => insertKeepingVisibility(parent, child, index));
};
export const findToggleBody = (menuToggle) =>
  menuToggle._box.get_children().find(hasToggleInternals);
export const findToggleBodies = (actor) => {
  if (hasToggleInternals(actor)) return [actor];
  if (!hasMenuToggleInternals(actor)) return [];
  const body = findToggleBody(actor);
  return body ? [body] : [];
};
