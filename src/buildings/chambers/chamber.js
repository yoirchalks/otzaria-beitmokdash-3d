import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

export function createChamber(scene, materials, x, z) {
  const {
    chamberSize: size,
    chamberWallHeight: height,
    chamberWallThickness: thickness,
    chamberDoorWidth: doorWidth,
    chamberDoorHeight: doorHeight,
  } = TEMPLE_DIMENSIONS;
  const half = size / 2;

  createBlock(scene, size, 0.1, size, x, 0.05, z, materials.paving);

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      size,
      height,
      thickness,
      x,
      height / 2,
      z + direction * (half - thickness / 2),
      materials.stone,
    );
  }

  const outerDirection = Math.sign(x);
  createBlock(
    scene,
    thickness,
    height,
    size - 2 * thickness,
    x + outerDirection * (half - thickness / 2),
    height / 2,
    z,
    materials.stone,
  );

  const innerX = x - outerDirection * (half - thickness / 2);
  const segment = (size - 2 * thickness - doorWidth) / 2;

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      thickness,
      height,
      segment,
      innerX,
      height / 2,
      z + direction * (doorWidth / 2 + segment / 2),
      materials.stone,
    );
  }

  createBlock(
    scene,
    thickness,
    height - doorHeight,
    doorWidth,
    innerX,
    doorHeight + (height - doorHeight) / 2,
    z,
    materials.stone,
  );
}
