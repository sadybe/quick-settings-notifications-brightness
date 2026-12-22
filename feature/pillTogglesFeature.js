import { FeatureId } from "../domain/feature/featureId.js";
import { UndoableFeature } from "../domain/feature/undoableFeature.js";
import { SettingsKey } from "../infra/gnome/settingsKeys.js";
import { requireQuickSettings } from "../infra/gnome/shellInternals.js";
import { GridItemTracker, readColumnSpan } from "./grid/gridItemTracker.js";
import { detach, findToggleBodies } from "./toggles/toggleParts.js";
const PILL_GRID_CLASS = "qsn-pill-grid";

export class PillTogglesFeature extends UndoableFeature {
  settings;
  id = FeatureId.PILL_TOGGLES;
  constructor(settings) {
    super();
    this.settings = settings;
  }
  apply() {
    if (this.settings.get_boolean(SettingsKey.ROUND_TOGGLES)) return;
    const quickSettings = requireQuickSettings();
    const { grid } = quickSettings;
    grid.add_style_class_name(PILL_GRID_CLASS);
    this.undo.push(() => grid.remove_style_class_name(PILL_GRID_CLASS));
    new GridItemTracker(quickSettings, (item, undo) =>
      removeSubtitle(quickSettings, item, undo),
    ).track(this.undo);
  }
}
const removeSubtitle = (quickSettings, item, undo) => {
  if (readColumnSpan(quickSettings, item) >= quickSettings.layout.nColumns) return;
  findToggleBodies(item).forEach((body) => detach(body._subtitle, undo));
};
