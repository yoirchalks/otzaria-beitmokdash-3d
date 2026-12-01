import { createBlock } from "../../buildingBlocks.js";
import { AZARAH as A } from "./dimensions.js";

// Raises the Azarah from the Temple Mount surface to its floor level,
// under both the courtyard and its north, south and west walls.
export function createAzarahFoundation(scene, materials) {
  const west = A.west - A.wallThickness;
  const width = A.east - west;
  const depth = A.depth + A.wallThickness * 2;

  createBlock(
    scene,
    width,
    A.foundationHeight,
    depth,
    (west + A.east) / 2,
    -A.foundationHeight / 2,
    0,
    materials.concrete,
  );
}
