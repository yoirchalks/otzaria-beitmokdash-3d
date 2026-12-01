import { createBlock } from "../../buildingBlocks.js";
import { AZARAH as A } from "./dimensions.js";

export function createAzarahFloor(scene, materials) {
  const width = A.east - A.west;

  createBlock(
    scene,
    width,
    A.floorThickness,
    A.depth,
    (A.west + A.east) / 2,
    -A.floorThickness / 2,
    0,
    materials.paving,
  );
}
