import { TEMPLE_DIMENSIONS } from "../../../layout/templeDimensions.js";

export const STOA = {
  length: TEMPLE_DIMENSIONS.templeMountSize,

  sideAisleWidth: 20,
  centralAisleWidth: 30,

  columnHeight: 18,
  columnRadius: 1.5,
  columnsPerRow: 40,

  sideCeilingHeight: 33,
  centralCeilingHeight: 66,

  roofThickness: 0.8,
  centralRoofRise: 7,
  sideRoofRise: 4,

  southZ: -TEMPLE_DIMENSIONS.templeMountSize / 2,
};

STOA.depth = STOA.sideAisleWidth * 2 + STOA.centralAisleWidth;

STOA.rowPositions = [
  STOA.southZ,
  STOA.southZ + STOA.sideAisleWidth,
  STOA.southZ + STOA.sideAisleWidth + STOA.centralAisleWidth,
  STOA.southZ + STOA.depth,
];
