import { FeatureId } from "../domain/feature/featureId.js";
import { UndoableFeature } from "../domain/feature/undoableFeature.js";
import {
  GridPlacement,
  ROUND_TOGGLE_COLUMNS,
  resolveGridPlacement,
} from "../domain/grid/columnSpan.js";
import { SettingsKey } from "../infra/gnome/settingsKeys.js";
import { requireQuickSettings } from "../infra/gnome/shellInternals.js";
import { GridItemTracker, readColumnSpan } from "./grid/gridItemTracker.js";
import { isQuickToggle, TOGGLE_RESTYLERS } from "./roundToggles/toggleRestylers.js";

export class RoundTogglesFeature extends UndoableFeature {
  settings;
  id = FeatureId.ROUND_TOGGLES;
  constructor(settings) {
    super();
    this.settings = settings;
  }
  apply() {
    if (!this.settings.get_boolean(SettingsKey.ROUND_TOGGLES)) return;
    const quickSettings = requireQuickSettings();
    const { grid, layout } = quickSettings;
    const originalColumns = layout.nColumns;
    this.undo.apply(
      () => {
        layout.nColumns = ROUND_TOGGLE_COLUMNS;
        return originalColumns;
      },
      (previous) => (layout.nColumns = previous),
    );
    grid.add_style_class_name("qsn-round-grid");
    this.undo.push(() => grid.remove_style_class_name("qsn-round-grid"));
    new GridItemTracker(quickSettings, (item, undo) =>
      convertItem(quickSettings, item, originalColumns, undo),
    ).track(this.undo);
  }
}
const convertItem = (quickSettings, item, originalColumns, undo) => {
  const { grid, layout } = quickSettings;
  const placement = resolveGridPlacement({
    isToggle: isQuickToggle(item),
    span: readColumnSpan(quickSettings, item),
    from: originalColumns,
    to: ROUND_TOGGLE_COLUMNS,
  });
  undo.apply(
    () => {
      const previous = readColumnSpan(quickSettings, item);
      layout.child_set_property(grid, item, "column-span", placement.span);
      return previous;
    },
    (previous) => layout.child_set_property(grid, item, "column-span", previous),
  );
  if (placement.kind !== GridPlacement.ROUND_TOGGLE) return;
  TOGGLE_RESTYLERS.find((restyler) => restyler.matches(item))?.apply(item, undo);
};
