import { createBlock } from "../../buildingBlocks.js";
import { createSlope } from "../../architecture/slope.js";
import { HEICHAL as H } from "./dimensions.js";

// Reconstruction: the door's size and its place by the south-east corner
// (Tiferet Yisrael: near that corner).
const DOOR = { x0: 23, x1: 25.5, height: 6 };
// The bridge stands clear of the wall, so as not to cross the windows.
const BRIDGE = { width: 3, gap: 4, landing: 20, thickness: 1, rail: 0.4 };

const floor = H.aliyahFloor;
const half = H.interiorWidth / 2;

export const ALIYAH_VOIDS = [
  [H.kodeshWest, H.heichalEast, floor, floor + H.interiorHeight, -half, half],
  [DOOR.x0, DOOR.x1, floor, floor + DOOR.height, -H.towerHalf, -half],
];

// Middot 4:5: from the cells' roofs they walked along the south, facing
// east, to the door of the aliyah. Tiferet Yisrael: a second sloping bridge
// over the roofs of the southern cells.
function createBridge(group, materials) {
  const { width, gap, landing, thickness, rail } = BRIDGE;
  const wall = -H.towerHalf;
  const z1 = wall - gap;
  const z0 = z1 - width;
  const x0 = H.towerWest;
  const y0 = H.cellsRoof;
  const slope = (floor - y0) / (landing - x0);
  const ramp = { x0, y0, x1: landing, y1: floor };
  const stone = materials.carvedStone;

  createSlope(group, { ...ramp, z0, z1, thickness }, stone);

  createBlock(
    group,
    H.cellsEast - landing,
    thickness,
    width + gap,
    (landing + H.cellsEast) / 2,
    floor - thickness / 2,
    (z0 + wall) / 2,
    stone,
  );

  // Railings: along the open side, on the inner side of the ramp, and on the
  // landing's edge over the gap.
  createSlope(
    group,
    {
      x0,
      y0: y0 + H.cellsParapet,
      x1: landing,
      y1: floor + H.cellsParapet,
      z0: z1,
      z1: z1 + rail,
      thickness: H.cellsParapet + thickness,
    },
    stone,
  );

  createBlock(
    group,
    rail,
    H.cellsParapet,
    gap,
    landing + rail / 2,
    floor + H.cellsParapet / 2,
    (z1 + wall) / 2,
    stone,
  );

  createSlope(
    group,
    {
      x0,
      y0: y0 + H.cellsParapet,
      x1: landing,
      y1: floor + H.cellsParapet,
      z0: z0 - rail,
      z1: z0,
      thickness: H.cellsParapet + thickness,
    },
    stone,
  );

  createBlock(
    group,
    H.cellsEast - landing,
    H.cellsParapet + thickness,
    rail,
    (landing + H.cellsEast) / 2,
    floor + (H.cellsParapet - thickness) / 2,
    z0 - rail / 2,
    stone,
  );

  // Piers under the bridge.
  for (let x = x0 + 8; x < H.cellsEast; x += 8) {
    const top = Math.min(y0 + (x - x0) * slope, floor) - thickness / 2;

    createBlock(
      group,
      1.2,
      top - y0,
      width,
      x,
      (y0 + top) / 2,
      (z0 + z1) / 2,
      stone,
    );
  }
}

// Middot 4:5: inside, the two cedar poles by which they climbed to the roof,
// the pispesin marking off the Kodesh HaKodashim, and the lulin above it.
export function createAliyah(group, materials) {
  createBridge(group, materials);

  const wood = materials.wood;
  const top = H.interiorHeight;
  const poleX = H.heichalEast - 1.2;
  const poleZ = -half + 0.5;

  for (const dx of [-0.7, 0.7]) {
    createBlock(
      group,
      0.3,
      top,
      0.3,
      poleX + dx,
      floor + top / 2,
      poleZ,
      wood,
    );
  }

  for (let y = 1; y < top; y += 1) {
    createBlock(group, 1.4, 0.15, 0.15, poleX, floor + y, poleZ, wood);
  }

  // Tiferet Yisrael: ends of beams projecting from the north and south walls.
  const traksin = (H.heichalWest + H.kodeshEast) / 2;

  for (const side of [-1, 1]) {
    for (let y = 2; y < top; y += 4) {
      createBlock(
        group,
        H.traksin,
        1,
        1.5,
        traksin,
        floor + y,
        side * (half - 0.75),
        wood,
      );
    }
  }

  // Tiferet Yisrael: the lulin ran all around, close to the walls of the
  // Kodesh HaKodashim. Shown covered.
  const lid = 1;
  const inset = 1;
  const lids = [];

  for (let x = H.kodeshWest + inset; x < H.kodeshEast - inset; x += 3) {
    lids.push([x, -half + inset], [x, half - inset]);
  }

  for (let z = -half + inset + 3; z < half - inset - 1; z += 3) {
    lids.push([H.kodeshWest + inset, z]);
  }

  for (const [x, z] of lids) {
    createBlock(group, lid, 0.1, lid, x, floor + 0.05, z, wood);
  }
}
