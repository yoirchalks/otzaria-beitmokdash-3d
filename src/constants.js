// Every shared dimension and layout constant, from one import path. The
// modules below must not import this file: they import each other directly,
// so the barrel never loads itself in a cycle.

export { TEMPLE_DIMENSIONS } from "./layout/templeDimensions.js";
export { LAYOUT_DIMENSIONS } from "./layout/dimensions.js";
export { ELEVATIONS } from "./layout/elevations.js";
export { POSITIONS } from "./layout/positions.js";
export { PRECINCT_BOUNDS, SOREG_BOUNDS } from "./layout/precinctBounds.js";

export { AZARAH } from "./buildings/azarah/dimensions.js";
export { HEICHAL } from "./buildings/heichal/dimensions.js";
export {
  KEILIM as HEICHAL_KEILIM,
  TEFACH,
  ETZBA,
} from "./buildings/heichal/keilim/dimensions.js";
export { KIYOR } from "./buildings/kiyor/dimensions.js";
export {
  MIZBEACH,
  MIZBEACH_BY_AMAH,
  yesodLedges,
} from "./buildings/mizbeach/dimensions.js";
export { NIKANOR, LEVITE_ROOM } from "./buildings/nikanor/dimensions.js";
export { SOREG } from "./buildings/soreg/dimensions.js";
export {
  MOUNT_GATES,
  GATE,
  gatesOnSide,
  undergroundGates,
} from "./buildings/templeMount/gates/dimensions.js";
export { STOA } from "./buildings/templeMount/royalStoa/dimensions.js";
export { CHULDAH } from "./buildings/templeMount/chuldah/dimensions.js";

// The other eras reuse names (HOUSE, LEVELS, KEILIM, KIYOR...), so each comes
// as a namespace: FIRST_TEMPLE.HOUSE, THIRD_TEMPLE.LEVELS, MISHKAN_DIMENSIONS.MISHKAN.
export * as MISHKAN_DIMENSIONS from "./buildings/mishkan/dimensions.js";
export * as FIRST_TEMPLE from "./buildings/firstTemple/dimensions.js";
export * as THIRD_TEMPLE from "./buildings/thirdTemple/dimensions.js";
