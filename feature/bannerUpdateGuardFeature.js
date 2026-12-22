import { State } from "resource:///org/gnome/shell/ui/messageTray.js";

import { FeatureId } from "../domain/feature/featureId.js";
import { UndoableFeature } from "../domain/feature/undoableFeature.js";
import { guardMethod } from "../domain/patch/guardMethod.js";
import { requireMessageTray } from "../infra/gnome/shellInternals.js";
const isBannerVisible = (tray) => tray._notificationState !== State.HIDING;

export class BannerUpdateGuardFeature extends UndoableFeature {
  id = FeatureId.BANNER_UPDATE_GUARD;
  apply() {
    const tray = requireMessageTray();
    this.undo.apply(
      () => guardMethod(tray, "_updateShowingNotification", isBannerVisible),
      (restore) => restore(),
    );
  }
}
