export const ROUND_TOGGLE_COLUMNS = 4;
export const GridPlacement = {
  ROUND_TOGGLE: "round-toggle",
  FULL_WIDTH: "full-width",
  SCALED: "scaled",
};
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
export const resolveGridPlacement = ({ isToggle, span, from, to }) => {
  if (span >= from) return { kind: GridPlacement.FULL_WIDTH, span: to };
  if (isToggle) return { kind: GridPlacement.ROUND_TOGGLE, span: 1 };
  return { kind: GridPlacement.SCALED, span: clamp(Math.round((span * to) / from), 1, to) };
};
