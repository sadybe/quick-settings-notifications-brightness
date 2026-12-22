import Meta from "gi://Meta";

import { runAll } from "../../domain/undo/runAll.js";
import { UndoStack } from "../../domain/undo/undoStack.js";

export class GridItemTracker {
  quickSettings;
  convert;
  itemUndos = new Map();
  constructor(quickSettings, convert) {
    this.quickSettings = quickSettings;
    this.convert = convert;
  }
  track(undo) {
    undo.push(() => this.undoAllItems());
    this.quickSettings.grid.get_children().forEach((item) => this.convertItem(item));
    this.watchNewItems(undo);
  }
  watchNewItems(undo) {
    const { grid } = this.quickSettings;
    const laters = global.compositor.get_laters();
    const pending = new Set();
    const childAddedId = grid.connect("child-added", (_grid, item) => {
      const laterId = laters.add(Meta.LaterType.BEFORE_REDRAW, () => {
        pending.delete(laterId);
        this.convertItem(item);
        return false;
      });
      pending.add(laterId);
    });
    undo.push(() => {
      grid.disconnect(childAddedId);
      pending.forEach((laterId) => laters.remove(laterId));
    });
  }
  convertItem(item) {
    const { grid, layout } = this.quickSettings;
    if (item === layout._overlay || this.itemUndos.has(item) || item.get_parent() !== grid) return;
    const undo = new UndoStack();
    this.itemUndos.set(item, undo);
    const destroyId = item.connect("destroy", () => this.itemUndos.delete(item));
    undo.push(() => item.disconnect(destroyId));
    this.convert(item, undo);
  }
  undoAllItems() {
    const stacks = [...this.itemUndos.values()];
    this.itemUndos.clear();
    runAll(
      stacks.map((stack) => () => stack.run()),
      "Falha ao restaurar toggles.",
    );
  }
}
export const readColumnSpan = ({ grid, layout }, item) =>
  layout.get_child_meta(grid, item).column_span;
