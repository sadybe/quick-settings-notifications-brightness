import { FeatureId } from "../domain/feature/featureId.js";
import { BannerPositionFeature } from "../feature/bannerPositionFeature.js";
import { BannerUpdateGuardFeature } from "../feature/bannerUpdateGuardFeature.js";
import { DDCBrightnessFeature } from "../feature/ddcBrightnessFeature.js";
import { HeaderLayoutFeature } from "../feature/headerLayoutFeature.js";
import { MessagesIndicatorFeature } from "../feature/messagesIndicatorFeature.js";
import { MessageTrayShortcutFeature } from "../feature/messageTrayShortcutFeature.js";
import { NotificationListFeature } from "../feature/notificationListFeature.js";
import { PillTogglesFeature } from "../feature/pillTogglesFeature.js";
import { RoundTogglesFeature } from "../feature/roundTogglesFeature.js";
import { TopBarStyleFeature } from "../feature/topBarStyleFeature.js";
import { SettingsKey } from "../infra/gnome/settingsKeys.js";
import { FeatureSet } from "../service/featureSet.js";
export const createFeatures = (settings) => [
  new BannerPositionFeature(settings),
  new BannerUpdateGuardFeature(),
  new MessageTrayShortcutFeature(),
  new NotificationListFeature(settings),
  new MessagesIndicatorFeature(),
  new HeaderLayoutFeature(),
  new RoundTogglesFeature(settings),
  new PillTogglesFeature(settings),
  new TopBarStyleFeature(settings),
  new DDCBrightnessFeature(settings),
];
const FEATURES_BY_SETTING = {
  [SettingsKey.BANNER_POSITION]: [FeatureId.BANNER_POSITION],
  [SettingsKey.ROUND_TOGGLES]: [FeatureId.ROUND_TOGGLES, FeatureId.PILL_TOGGLES],
  [SettingsKey.SEPARATE_NOTIFICATION_PANEL]: [FeatureId.NOTIFICATION_LIST],
  [SettingsKey.TOP_BAR_STYLE]: [FeatureId.TOP_BAR_STYLE],
  [SettingsKey.DDC_BRIGHTNESS_SLIDER]: [FeatureId.DDC_BRIGHTNESS],
};
const logFeatureError = (id, phase, error) =>
  console.error(`[quick-settings-notifications-brightness] ${id} (${phase}):`, error);

export class NotificationCenterSession {
  settings;
  features;
  settingIds = [];
  constructor(settings) {
    this.settings = settings;
    this.features = new FeatureSet(createFeatures(settings), logFeatureError);
  }
  start() {
    this.features.enableAll();
    this.settingIds = Object.entries(FEATURES_BY_SETTING).map(([key, featureIds]) =>
      this.settings.connect(`changed::${key}`, () => this.features.restartAll(featureIds)),
    );
  }
  stop() {
    for (const id of this.settingIds) this.settings.disconnect(id);
    this.settingIds = [];
    this.features.disableAll();
  }
}
