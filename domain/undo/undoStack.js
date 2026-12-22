import { runAll } from "./runAll.js";

export class UndoStack {
  undos = [];
  push(undo) {
    this.undos.push(undo);
  }
  apply(change, undo) {
    const previous = change();
    this.push(() => undo(previous));
  }
  run() {
    const pending = this.undos.reverse();
    this.undos = [];
    runAll(pending, "Falha ao desfazer alterações.");
  }
}
