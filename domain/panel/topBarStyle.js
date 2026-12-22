export const TopBarStyle = {
  DEFAULT: "default",
  TRANSPARENT: "transparent",
  TRANSPARENT_ZONES: "transparent-zones",
};
const DEFAULT_LOOK = { isTransparent: false, hasZoneBadges: false };
const LOOK_BY_STYLE = {
  [TopBarStyle.DEFAULT]: DEFAULT_LOOK,
  [TopBarStyle.TRANSPARENT]: { isTransparent: true, hasZoneBadges: false },
  [TopBarStyle.TRANSPARENT_ZONES]: { isTransparent: true, hasZoneBadges: true },
};
export const resolveTopBarLook = (style) => LOOK_BY_STYLE[style] ?? DEFAULT_LOOK;
