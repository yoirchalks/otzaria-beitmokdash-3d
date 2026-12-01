import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";
import { GATE, gatesOnSide } from "./gates/dimensions.js";

// Split the span [from, to] around the gates on one side, returning the
// solid wall segments.
function wallSegments(side, from, to) {
  const gaps = gatesOnSide(side)
    .map((gate) => {
      const half = (gate.tower ? GATE.towerWidth : gate.width) / 2;

      return [gate.at - half, gate.at + half];
    })
    .sort((a, b) => a[0] - b[0]);

  const segments = [];
  let start = from;

  for (const [gapStart, gapEnd] of gaps) {
    if (gapStart > start) segments.push([start, gapStart]);
    start = Math.max(start, gapEnd);
  }

  if (to > start) segments.push([start, to]);

  return segments;
}

export function createTempleMountWalls(scene, materials) {
  const { templeMountSize, templeMountWallHeight, templeMountWallThickness } =
    TEMPLE_DIMENSIONS;

  const half = templeMountSize / 2;
  const t = templeMountWallThickness;
  const h = templeMountWallHeight;
  const offset = half + t / 2;

  // North and south walls include the corners.
  for (const [side, z] of [
    ["north", offset],
    ["south", -offset],
  ]) {
    for (const [from, to] of wallSegments(side, -half - t, half + t)) {
      createBlock(
        scene,
        to - from,
        h,
        t,
        (from + to) / 2,
        h / 2,
        z,
        materials.stone,
      );
    }
  }

  // East and west walls run between them. The east wall is lower.
  for (const [side, x, height] of [
    ["east", offset, GATE.eastWallHeight],
    ["west", -offset, h],
  ]) {
    for (const [from, to] of wallSegments(side, -half, half)) {
      createBlock(
        scene,
        t,
        height,
        to - from,
        x,
        height / 2,
        (from + to) / 2,
        materials.stone,
      );
    }
  }
}
