export const BannerPosition = {
  TOP_LEFT: "top-left",
  TOP_CENTER: "top-center",
  TOP_RIGHT: "top-right",
};
export const BannerAlignment = {
  START: "start",
  CENTER: "center",
  END: "end",
};
const ALIGNMENT_BY_POSITION = {
  [BannerPosition.TOP_LEFT]: BannerAlignment.START,
  [BannerPosition.TOP_CENTER]: BannerAlignment.CENTER,
  [BannerPosition.TOP_RIGHT]: BannerAlignment.END,
};
export const resolveBannerAlignment = (position) =>
  ALIGNMENT_BY_POSITION[position] ?? BannerAlignment.END;
