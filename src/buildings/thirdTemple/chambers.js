import { createMasonry } from "../../architecture/masonry.js";
import { part } from "../../layout/placement.js";
import { onSide } from "./boxes.js";
import { LEVELS, THIRD as T } from "./dimensions.js";

const C = T.chambers;
const ROOMS = 5;
const floor = LEVELS.outer;

// A hundred amot of chambers along the outer court, three storeys high, the
// upper ones drawn in from the side of the court.
function createRow(parent, material, x0, side) {
  const solids = [];
  const voids = [];
  const pitch = C.length / ROOMS;

  for (let storey = 0; storey < 3; storey++) {
    const y = floor + storey * C.storeyHeight;
    const z1 = C.z1 - storey * C.setBack;

    solids.push([x0, x0 + C.length, y, y + C.storeyHeight, C.z0, z1]);

    for (let i = 0; i < ROOMS; i++) {
      const r0 = x0 + i * pitch;
      const middle = r0 + pitch / 2;
      const inside = [y, y + C.storeyHeight - 1];
      // The eastern rows begin against the inner court's wall.
      const south = x0 > 0 && i === 0 ? C.z0 + 3 : C.z0;

      voids.push([r0 + 2, r0 + pitch - 2, ...inside, C.z0 + 3, z1 - 3]);

      // Rashi 46:19: doors to the outer court and to the open space. Windows
      // above them are reconstruction.
      if (storey === 0) {
        voids.push([middle - 2, middle + 2, y, y + 7, south, z1]);
      } else {
        voids.push([middle - 1, middle + 1, y + 3, y + 6, south, z1]);
      }
    }
  }

  createMasonry(
    parent,
    solids.map((box) => onSide(side, box)),
    voids.map((box) => onSide(side, box)),
    material,
  );
}

export function createChambers(scene, materials) {
  const kohanim = part(scene, "thirdKohanimChambers");
  const east = part(scene, "thirdEastChambers");

  for (const side of [1, -1]) {
    createRow(kohanim, materials.rose, -T.innerHalf - C.length, side);
    createRow(east, materials.stone, T.eastChambersX, side);
  }
}
