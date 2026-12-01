import { createBlock } from "../../buildingBlocks.js";

import {
  PRECINCT_BOUNDS as P,
  SOREG_BOUNDS as S,
} from "../../layout/precinctBounds.js";

export function createHelPlatform(scene, materials) {
  const height = 0.05;

  const width = S.east - S.west;
  const depth = P.north - P.south;

  const centerX = (S.west + S.east) / 2;
  const centerZ = (P.south + P.north) / 2;

  // Northern and southern paved strips
  for (const side of [
    [P.north, S.north],
    [S.south, P.south],
  ]) {
    const [start, end] = side;

    createBlock(
      scene,
      width,
      height,
      end - start,
      centerX,
      height / 2,
      (start + end) / 2,
      materials.paving,
    );
  }

  // Eastern and western paved strips
  for (const side of [
    [P.east, S.east],
    [S.west, P.west],
  ]) {
    const [start, end] = side;

    createBlock(
      scene,
      end - start,
      height,
      depth,
      (start + end) / 2,
      height / 2,
      centerZ,
      materials.paving,
    );
  }
}
