import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

export function createTempleMountWalls(scene, materials) {
  const { templeMountSize, templeMountWallHeight, templeMountWallThickness } =
    TEMPLE_DIMENSIONS;

  const half = templeMountSize / 2;
  const offset = half + templeMountWallThickness / 2;

  // North wall
  createBlock(
    scene,
    templeMountSize + templeMountWallThickness * 2,
    templeMountWallHeight,
    templeMountWallThickness,
    0,
    templeMountWallHeight / 2,
    offset,
    materials.stone,
  );

  // South wall
  createBlock(
    scene,
    templeMountSize + templeMountWallThickness * 2,
    templeMountWallHeight,
    templeMountWallThickness,
    0,
    templeMountWallHeight / 2,
    -offset,
    materials.stone,
  );

  // East wall
  createBlock(
    scene,
    templeMountWallThickness,
    templeMountWallHeight,
    templeMountSize,
    offset,
    templeMountWallHeight / 2,
    0,
    materials.stone,
  );

  // West wall
  createBlock(
    scene,
    templeMountWallThickness,
    templeMountWallHeight,
    templeMountSize,
    -offset,
    templeMountWallHeight / 2,
    0,
    materials.stone,
  );
}
