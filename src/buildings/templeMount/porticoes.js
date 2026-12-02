import { createColumn } from "../../architecture/column.js";
import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";
import { STOA } from "./royalStoa/dimensions.js";

// Pesachim 13b: the Temple Mount had a double stoa, a stoa within a stoa.
// Double porticoes along the north, east and west walls: two aisles in the
// same depth, divided by a middle row of columns under the roof. The south
// side is taken by the Royal Stoa, so the east and west porticoes stop at
// it.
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
  // Mid-depth: the roof's center line and the row between the aisles.
  const center = half - porticoDepth / 2;
  const columnLine = half - porticoDepth;
  const roofY = porticoRoofHeight - porticoRoofThickness / 2;

  // The side rows leave out the column at the corner, which the north row
  // already has.
  const addColumns = (from, to, place, { toCorner = true } = {}) => {
    const length = to - from;
    const count = Math.floor(length / porticoColumnSpacing);
    const spacing = length / count;
    const last = toCorner ? count : count - 1;

    for (let index = 0; index <= last; index++) {
      place(from + index * spacing);
    }
  };

  const addRow = (from, to, place, options) => {
    place.roof(to - from, (from + to) / 2);
    addColumns(from, to, (at) => place.column(at, columnLine), options);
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
    column: (x, line) =>
      createColumn(scene, materials.carvedStone, {
        x,
        y: 0,
        z: line,
        height: porticoColumnHeight,
        radius: porticoColumnRadius,
      }),
  });

  // East and west porticoes, from the Royal Stoa to the north portico.
  const stoaNorth = STOA.southZ + STOA.depth;

  for (const direction of [-1, 1]) {
    addRow(
      stoaNorth,
      columnLine,
      {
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
        column: (z, line) =>
          createColumn(scene, materials.carvedStone, {
            x: direction * line,
            y: 0,
            z,
            height: porticoColumnHeight,
            radius: porticoColumnRadius,
          }),
      },
      { toCorner: false },
    );
  }

  // The middle rows, meeting at the corners.
  const middleColumn = (x, z) =>
    createColumn(scene, materials.carvedStone, {
      x,
      y: 0,
      z,
      height: porticoColumnHeight,
      radius: porticoColumnRadius,
    });

  addColumns(-center, center, (x) => middleColumn(x, center));

  for (const direction of [-1, 1]) {
    addColumns(stoaNorth, center, (z) => middleColumn(direction * center, z), {
      toCorner: false,
    });
  }
}
