import Clutter from "gi://Clutter";
import * as Main from "resource:///org/gnome/shell/ui/main.js";

import { BannerAlignment, resolveBannerAlignment } from "../domain/banner/bannerPosition.js";
import { FeatureId } from "../domain/feature/featureId.js";
import { UndoableFeature } from "../domain/feature/undoableFeature.js";
import { SettingsKey } from "../infra/gnome/settingsKeys.js";
const CLUTTER_ALIGNMENT = {
  [BannerAlignment.START]: Clutter.ActorAlign.START,
  [BannerAlignment.CENTER]: Clutter.ActorAlign.CENTER,
  [BannerAlignment.END]: Clutter.ActorAlign.END,
};

export class BannerPositionFeature extends UndoableFeature {
  settings;
  id = FeatureId.BANNER_POSITION;
  constructor(settings) {
    super();
    this.settings = settings;
  }
  apply() {
    const alignment = resolveBannerAlignment(this.settings.get_string(SettingsKey.BANNER_POSITION));
    this.undo.apply(
      () => {
        const previous = Main.messageTray.bannerAlignment;
        Main.messageTray.bannerAlignment = CLUTTER_ALIGNMENT[alignment];
        return previous;
      },
      (previous) => (Main.messageTray.bannerAlignment = previous),
    );
  }
}
