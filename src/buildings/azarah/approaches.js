import { createBlock } from "../../buildingBlocks.js";
import { part } from "../../layout/placement.js";
import { AZARAH as A } from "./dimensions.js";
import { opinions } from "../../opinions.js";

// Stairs down from the side gates to the mount (see AZARAH.approaches).
export function createAzarahApproaches(scene, materials) {
  opinions(scene, "azarahGates", (group, count) =>
    layApproaches(part(group, "gateApproaches"), materials, A.gatesBy[count]),
  );
}

function layApproaches(group, materials, gates) {
  const ground = -A.foundationHeight;

  for (const a of A.approachesFor(gates)) {
    const sign = a.side === "north" ? 1 : -1;
    const x = A.east - a.fromEast;
    const sill = A.floorLevelAt(a.fromEast);
    const count = Math.round((sill - ground) / A.approachRise) - 1;
    const u0 = A.depth / 2 + A.wallThickness + a.start;

    for (let i = 0; i < count; i++) {
      const top = sill - (i + 1) * A.approachRise;
      const u = u0 + (i + 0.5) * A.approachTread;

      createBlock(
        group,
        a.width,
        top - ground,
        A.approachTread,
        x,
        (top + ground) / 2,
        sign * u,
        materials.carvedStone,
      );
    }
  }

  // Westward from Abba Yossi's two western gates.
  const sill = A.floorLevelAt(A.width);
  const count = Math.round((sill - ground) / A.approachRise) - 1;

  for (const gate of gates.west) {
    for (let i = 0; i < count; i++) {
      const top = sill - (i + 1) * A.approachRise;
      const x = A.west - A.wallThickness - (i + 0.5) * A.approachTread;

      createBlock(
        group,
        A.approachTread,
        top - ground,
        A.gateWidth,
        x,
        (top + ground) / 2,
        gate.z,
        materials.carvedStone,
      );
    }
  }
}
