import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";
import { CHULDAH } from "./chuldah/dimensions.js";
import { TADI_EXIT } from "../azarah/tunnel.js";

// Split a rectangle into boxes around rectangular holes, band by band
// along Z. Rectangles are [minX, maxX, minZ, maxZ].
function rectanglesAround(bounds, holes) {
  const [minX, maxX, minZ, maxZ] = bounds;
  const edges = [
    ...new Set([minZ, maxZ, ...holes.flatMap((hole) => [hole[2], hole[3]])]),
  ].sort((a, b) => a - b);
  const pieces = [];

  for (let i = 0; i < edges.length - 1; i++) {
    const [z0, z1] = [edges[i], edges[i + 1]];
    const middle = (z0 + z1) / 2;
    const gaps = holes
      .filter((hole) => hole[2] < middle && middle < hole[3])
      .map((hole) => [hole[0], hole[1]])
      .sort((a, b) => a[0] - b[0]);

    let start = minX;

    for (const [from, to] of [...gaps, [maxX, maxX]]) {
      if (from > start) pieces.push([start, from, z0, z1]);
      start = Math.max(start, to);
    }
  }

  return pieces;
}

// The paving of the mount, open above the Chuldah passages' stairs and the
// way up from the tunnel by Tadi (closed again where it is not shown).
export function createTempleMountPlatform(scene, materials) {
  const { templeMountSize, templeMountFloorThickness } = TEMPLE_DIMENSIONS;
  const half = templeMountSize / 2;

  const pieces = rectanglesAround(
    [-half, half, -half, half],
    [...CHULDAH.pavingHoles, TADI_EXIT],
  );

  for (const [x0, x1, z0, z1] of pieces) {
    createBlock(
      scene,
      x1 - x0,
      templeMountFloorThickness,
      z1 - z0,
      (x0 + x1) / 2,
      -templeMountFloorThickness / 2,
      (z0 + z1) / 2,
      materials.paving,
    );
  }
}
