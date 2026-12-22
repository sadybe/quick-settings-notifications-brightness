import { FeatureId } from "../domain/feature/featureId.js";
import { UndoableFeature } from "../domain/feature/undoableFeature.js";
import { resolveTopBarLook } from "../domain/panel/topBarStyle.js";
import { SettingsKey } from "../infra/gnome/settingsKeys.js";
import { requireTopBar } from "../infra/gnome/shellInternals.js";
const TRANSPARENT_CLASS = "qsn-transparent-top-bar";
const ZONE_CLASS = "qsn-top-bar-zone";
const addStyleClass = (actor, className, undo) => {
  actor.add_style_class_name(className);
  undo.push(() => actor.remove_style_class_name(className));
};
const clearBackground = {
  isWanted: (look) => look.isTransparent,
  apply: ({ panel }, undo) => addStyleClass(panel, TRANSPARENT_CLASS, undo),
};
const badgeZones = {
  isWanted: (look) => look.hasZoneBadges,
  apply: ({ zones }, undo) => zones.forEach((zone) => addStyleClass(zone, ZONE_CLASS, undo)),
};
const TOP_BAR_CHANGES = [clearBackground, badgeZones];

export class TopBarStyleFeature extends UndoableFeature {
  settings;
  id = FeatureId.TOP_BAR_STYLE;
  constructor(settings) {
    super();
    this.settings = settings;
  }
  apply() {
    const look = resolveTopBarLook(this.settings.get_string(SettingsKey.TOP_BAR_STYLE));
    const changes = TOP_BAR_CHANGES.filter((change) => change.isWanted(look));
    if (changes.length === 0) return;
    const topBar = requireTopBar();
    changes.forEach((change) => change.apply(topBar, this.undo));
  }
}
