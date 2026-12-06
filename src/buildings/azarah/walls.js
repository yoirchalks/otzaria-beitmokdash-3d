import { createBlock } from "../../buildingBlocks.js";
import { HOURS } from "../../dailySchedule.js";
import { createDoubleDoors } from "../doors.js";
import { AZARAH as A } from "./dimensions.js";
import { opinions } from "../../opinions.js";

// A wall running east-west at `z`, from `fromX` to `toX`, with openings.
// Each is `{ x, sill, width, height }`: its centre, the floor level its
// threshold is raised to, and its size (a gate's by default). An opening
// as tall as the wall leaves no lintel.
function createGatedWall(scene, material, z, fromX, toX, gates) {
  const t = A.wallThickness;
  const h = A.wallHeight;

  const sorted = [...gates].sort((a, b) => a.x - b.x);

  let start = fromX;

  for (const gate of sorted) {
    const { x: gateX, sill } = gate;
    const width = gate.width ?? A.gateWidth;
    const height = gate.height ?? A.gateHeight;
    const halfGate = width / 2;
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
      createBlock(scene, width, sill, t, gateX, sill / 2, z, material);
    }

    // Wall above the opening.
    const top = sill + height;
    const lintel = h - top;

    if (lintel > 0) {
      createBlock(
        scene,
        width,
        lintel,
        t,
        gateX,
        top + lintel / 2,
        z,
        material,
      );
    }

    start = gateX + halfGate;
  }

  createBlock(scene, toX - start, h, t, (start + toX) / 2, h / 2, z, material);
}

// Middot 2:3: every gate had doors, and all but Nikanor's were changed to
// gold. Reconstruction: they open into the Azarah.
function createGateDoors(scene, materials, side, gates) {
  const sign = side === "north" ? 1 : -1;
  const thickness = 0.4;

  for (const gate of gates) {
    // Beit HaMoked has its own (see chambers.js).
    if (A.chambers.some((c) => c.overGate === gate.name)) continue;

    createDoubleDoors(scene, materials.gold, {
      x: A.east - gate.fromEast,
      y: A.floorLevelAt(gate.fromEast),
      z: sign * (A.depth / 2 + thickness / 2),
      width: A.gateWidth,
      height: A.gateHeight,
      thickness,
      inward: [0, -sign],
      hours: HOURS.azarahGates,
    });
  }
}

export function createAzarahWalls(scene, materials) {
  const t = A.wallThickness;
  const h = A.wallHeight;

  // North and south walls run the full length, including the western
  // corners, up to the Ezrat Nashim's western wall.
  const fromX = A.west - t;
  const toX = A.east;

  // The north and south walls, with the openings of the chambers of each
  // reading of Middot 5:3-4.
  opinions(scene, "chamberOrder", (group, order) => {
    const chambers = A.chambersByOrder[order];

    // Gates, unless a building stands across them (Beit HaMoked), and the
    // doors through the wall inside the chambers that straddle it.
    const openings = (side, gates) => [
      ...gates
        .filter((gate) => !chambers.some((c) => c.overGate === gate.name))
        .map((gate) => ({
          x: A.east - gate.fromEast,
          sill: A.floorLevelAt(gate.fromEast),
        })),
      ...chambers
        .filter((c) => c.side === side && c.wallOpening)
        .map((c) => ({
          x: A.east - (c.from + c.to) / 2,
          sill: A.floorLevelAt((c.from + c.to) / 2),
          ...c.wallOpening,
        })),
    ];

    createGatedWall(
      group,
      materials.stone,
      A.depth / 2 + t / 2,
      fromX,
      toX,
      openings("north", A.northGates),
    );

    createGatedWall(
      group,
      materials.stone,
      -A.depth / 2 - t / 2,
      fromX,
      toX,
      openings("south", A.southGates),
    );
  });

  createGateDoors(scene, materials, "north", A.northGates);
  createGateDoors(scene, materials, "south", A.southGates);

  // West wall, behind the Heichal; no gates.
  createBlock(scene, t, h, A.depth, A.west - t / 2, h / 2, 0, materials.stone);
}
