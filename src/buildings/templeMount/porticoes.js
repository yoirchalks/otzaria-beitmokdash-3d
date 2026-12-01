import { createColumn } from "../../architecture/column.js";
import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

export function createTempleMountPorticoes(scene, materials) {
  const {
    templeMountSize,
    porticoDepth,
    porticoRoofHeight,
    porticoRoofThickness,
    porticoColumnRadius,
    porticoColumnHeight,
    porticoColumnSpacing,
  } = TEMPLE_DIMENSIONS;

  const half = templeMountSize / 2;
  const center = half - porticoDepth / 2;
  const columnLine = half - porticoDepth;
  const roofY = porticoRoofHeight - porticoRoofThickness / 2;
  const roofLength = templeMountSize - porticoDepth * 2;
  const columnCount = Math.floor(roofLength / porticoColumnSpacing);
  const columnSpacing = roofLength / columnCount;

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      roofLength,
      porticoRoofThickness,
      porticoDepth,
      0,
      roofY,
      direction * center,
      materials.carvedStone,
    );
    createBlock(
      scene,
      porticoDepth,
      porticoRoofThickness,
      roofLength,
      direction * center,
      roofY,
      0,
      materials.carvedStone,
    );

    for (let index = 0; index <= columnCount; index++) {
      const position = -roofLength / 2 + index * columnSpacing;

      createColumn(scene, materials.carvedStone, {
        x: position,
        y: 0,
        z: direction * columnLine,
        height: porticoColumnHeight,
        radius: porticoColumnRadius,
      });
      createColumn(scene, materials.carvedStone, {
        x: direction * columnLine,
        y: 0,
        z: position,
        height: porticoColumnHeight,
        radius: porticoColumnRadius,
      });
    }
  }
}
