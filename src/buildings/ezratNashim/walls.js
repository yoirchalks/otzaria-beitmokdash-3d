import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

export function createEzratWalls(scene, materials) {
  const { courtyardSize, wallHeight, wallThickness, gateWidth } =
    TEMPLE_DIMENSIONS;
  const half = courtyardSize / 2;
  const segment = (courtyardSize - gateWidth) / 2;

  createBlock(
    scene,
    courtyardSize + 4,
    wallHeight,
    wallThickness,
    0,
    wallHeight / 2,
    half + 1,
    materials.stone,
  );
  createBlock(
    scene,
    courtyardSize + 4,
    wallHeight,
    wallThickness,
    0,
    wallHeight / 2,
    -half - 1,
    materials.stone,
  );

  // East wall: split around the gate at the top of the hel stairs.
  for (const side of [1, -1]) {
    createBlock(
      scene,
      wallThickness,
      wallHeight,
      segment,
      half + 1,
      wallHeight / 2,
      side * (gateWidth / 2 + segment / 2),
      materials.stone,
    );
  }

  createBlock(
    scene,
    wallThickness,
    wallHeight,
    segment,
    -half - 1,
    wallHeight / 2,
    gateWidth / 2 + segment / 2,
    materials.stone,
  );
  createBlock(
    scene,
    wallThickness,
    wallHeight,
    segment,
    -half - 1,
    wallHeight / 2,
    -gateWidth / 2 - segment / 2,
    materials.stone,
  );
}
