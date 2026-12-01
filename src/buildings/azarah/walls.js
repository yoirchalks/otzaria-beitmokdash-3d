import { createBlock } from "../../buildingBlocks.js";
import { AZARAH as A } from "./dimensions.js";

// A wall running east-west at `z`, from `fromX` to `toX`, with gate
// openings. Each gate is `{ x, sill }`: its centre, and the floor level
// its threshold is raised to.
function createGatedWall(scene, material, z, fromX, toX, gates) {
  const t = A.wallThickness;
  const h = A.wallHeight;
  const halfGate = A.gateWidth / 2;

  const sorted = [...gates].sort((a, b) => a.x - b.x);

  let start = fromX;

  for (const { x: gateX, sill } of sorted) {
    const end = gateX - halfGate;

    createBlock(
      scene,
      end - start,
      h,
      t,
      (start + end) / 2,
      h / 2,
      z,
      material,
    );

    // Threshold, level with the court floor inside.
    if (sill > 0) {
      createBlock(scene, A.gateWidth, sill, t, gateX, sill / 2, z, material);
    }

    // Wall above the opening.
    const top = sill + A.gateHeight;
    const lintel = h - top;

    createBlock(
      scene,
      A.gateWidth,
      lintel,
      t,
      gateX,
      top + lintel / 2,
      z,
      material,
    );

    start = gateX + halfGate;
  }

  createBlock(scene, toX - start, h, t, (start + toX) / 2, h / 2, z, material);
}

export function createAzarahWalls(scene, materials) {
  const t = A.wallThickness;
  const h = A.wallHeight;

  // North and south walls run the full length, including the western
  // corners, up to the Ezrat Nashim's western wall.
  const fromX = A.west - t;
  const toX = A.east;

  const gateX = (gates) =>
    gates.map((gate) => ({
      x: A.east - gate.fromEast,
      sill: A.floorLevelAt(gate.fromEast),
    }));

  createGatedWall(
    scene,
    materials.stone,
    A.depth / 2 + t / 2,
    fromX,
    toX,
    gateX(A.northGates),
  );

  createGatedWall(
    scene,
    materials.stone,
    -A.depth / 2 - t / 2,
    fromX,
    toX,
    gateX(A.southGates),
  );

  // West wall, behind the Heichal; no gates.
  createBlock(scene, t, h, A.depth, A.west - t / 2, h / 2, 0, materials.stone);
}
