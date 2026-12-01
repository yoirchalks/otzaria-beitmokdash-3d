import { createColumn } from "../../architecture/column.js";
import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";
import { STOA } from "./royalStoa/dimensions.js";

// Single porticoes along the north, east and west walls. The south side
// is taken by the Royal Stoa, so the east and west porticoes stop at it.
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

  const addRow = (from, to, place) => {
    const length = to - from;
    const middle = (from + to) / 2;
    const count = Math.floor(length / porticoColumnSpacing);
    const spacing = length / count;

    place.roof(length, middle);

    for (let index = 0; index <= count; index++) {
      place.column(from + index * spacing);
    }
  };

  // North portico, between the east and west ones.
  addRow(-columnLine, columnLine, {
    roof: (length, middle) =>
      createBlock(
        scene,
        length,
        porticoRoofThickness,
        porticoDepth,
        middle,
        roofY,
        center,
        materials.carvedStone,
      ),
    column: (x) =>
      createColumn(scene, materials.carvedStone, {
        x,
        y: 0,
        z: columnLine,
        height: porticoColumnHeight,
        radius: porticoColumnRadius,
      }),
  });

  // East and west porticoes, from the Royal Stoa to the north portico.
  const stoaNorth = STOA.southZ + STOA.depth;

  for (const direction of [-1, 1]) {
    addRow(stoaNorth, columnLine, {
      roof: (length, middle) =>
        createBlock(
          scene,
          porticoDepth,
          porticoRoofThickness,
          length,
          direction * center,
          roofY,
          middle,
          materials.carvedStone,
        ),
      column: (z) =>
        createColumn(scene, materials.carvedStone, {
          x: direction * columnLine,
          y: 0,
          z,
          height: porticoColumnHeight,
          radius: porticoColumnRadius,
        }),
    });
  }
}
