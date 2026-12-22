import { UndoStack } from "../undo/undoStack.js";

export class UndoableFeature {
  undo = new UndoStack();
  enable() {
    try {
      this.apply();
    } catch (error) {
      this.undo.run();
      throw error;
    }
  }
  disable() {
    this.undo.run();
  }
}
