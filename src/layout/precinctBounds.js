import { LAYOUT_DIMENSIONS as D } from "./dimensions.js";
import { POSITIONS as P } from "./positions.js";
import { TEMPLE_DIMENSIONS as T } from "./templeDimensions.js";

const wallThickness = T.wallThickness;
const helWidth = 10;

export const PRECINCT_BOUNDS = {
  west: P.azarah.x - D.azarah.width / 2 - wallThickness,

  east: P.ezratNashim.x + D.ezratNashim.width / 2 + wallThickness,

  north: P.azarah.z + D.azarah.depth / 2 + wallThickness,

  south: P.azarah.z - D.azarah.depth / 2 - wallThickness,
};

export const SOREG_BOUNDS = {
  west: PRECINCT_BOUNDS.west - helWidth,
  east: PRECINCT_BOUNDS.east + helWidth,
  north: PRECINCT_BOUNDS.north + helWidth,
  south: PRECINCT_BOUNDS.south - helWidth,
};
