export const NotificationPlacement = {
  QUICK_SETTINGS: "quick-settings",
  SEPARATE_PANEL: "separate-panel",
};
export const resolveSeparatePanelOffset = ({ quickSettingsHeight, gap, scale }) =>
  quickSettingsHeight + gap * scale;
export const resolveNotificationPlacement = ({ isSeparatePanel }) =>
  isSeparatePanel ? NotificationPlacement.SEPARATE_PANEL : NotificationPlacement.QUICK_SETTINGS;
