import { STOREYS, ordinal } from "../../layout/placement.js";
import { HEICHAL as H } from "./dimensions.js";

// Where the 38 cells stand, and every room and opening hollowed out of the
// masonry around the Heichal, as boxes [x0, x1, y0, y1, z0, z1].
//
// Middot 4:3: fifteen in the north and fifteen in the south, five over five
// over five, and eight in the west, three over three and two over them.
// Each row is laid out by `u`, along the row, and `v`, outward from the
// axis. The cells' lengths, partitions, stairs and windows are
// reconstruction.
const PARTITION = 2;
const OUTER = H.cellsOuter;
const DOOR = { v0: OUTER - 4.7, v1: OUTER - 2.7, height: 4 };

// Stairs to the cell above, along the outer wall.
export const STAIR = { width: 1.6, tread: 0.5, rise: 1 };

// How far below the floor above the opening over a stair begins.
const HEADROOM = 5;

const alongX = (sign) => (u0, u1, y0, y1, v0, v1) =>
  sign > 0 ? [u0, u1, y0, y1, v0, v1] : [u0, u1, y0, y1, -v1, -v0];

// The west row's outer face is as far from the Kodesh HaKodashim as the
// side rows' is from the Heichal.
const westShift = H.kodeshWest + H.interiorWidth / 2;
const alongZ = (u0, u1, y0, y1, v0, v1) => [
  westShift - v1,
  westShift - v0,
  y0,
  y1,
  u0,
  u1,
];

// Side cells, from west to east; the last one, beside the Ulam, is longer.
const SIDE_WEST = H.towerWest + PARTITION;
const SIDE_LENGTH = 10;
const sideCells = Array.from({ length: 5 }, (_, i) => {
  const u0 = SIDE_WEST + i * (SIDE_LENGTH + PARTITION);

  return [u0, i === 4 ? H.heichalEast : u0 + SIDE_LENGTH];
});

function westCells(count) {
  const length = (OUTER * 2 - PARTITION * (count - 1)) / count;

  return Array.from({ length: count }, (_, i) => {
    const u0 = -OUTER + i * (length + PARTITION);

    return [u0, u0 + length];
  });
}

const ROWS = [
  { side: "בצפון", box: alongX(1), storeys: [sideCells, sideCells, sideCells] },
  { side: "בדרום", box: alongX(-1), storeys: [sideCells, sideCells, sideCells] },
  {
    side: "במערב",
    box: alongZ,
    storeys: [westCells(3), westCells(3), westCells(2)],
    // Clear of the partition between the two cells above.
    stairAtEnd: true,
  },
];

export const CELL_VOIDS = [];
// Each cell's box and name, counted from the west, or in the west row from the
// south.
export const CELL_ROOMS = [];
export const STAIR_STEPS = [];

function addStair(box, u0, storey) {
  const floor = H.cellFloors[storey];
  const top = H.cellFloors[storey + 1];
  const steps = Math.ceil((top - floor) / STAIR.rise - 0.2) - 1;
  const v0 = OUTER - STAIR.width;
  // The lower stair climbs toward the start of the cell and the middle one
  // away from it, so that they do not meet on the middle floor.
  const up = storey === 0 ? -1 : 1;
  const foot = storey === 0 ? u0 + 0.8 + steps * STAIR.tread : u0 + 3.6;
  const hatch = [];

  for (let i = 0; i < steps; i++) {
    const a = foot + up * i * STAIR.tread;
    const b = a + up * STAIR.tread;
    const height = top - (steps - i) * STAIR.rise;

    STAIR_STEPS.push(
      box(Math.min(a, b), Math.max(a, b), floor, height, v0, OUTER),
    );

    if (top - height <= HEADROOM) hatch.push(a, b);
  }

  CELL_VOIDS.push(
    box(
      Math.min(...hatch),
      Math.max(...hatch),
      H.cellCeilings[storey],
      top,
      v0,
      OUTER,
    ),
  );
}

for (const { side, box, storeys, stairAtEnd } of ROWS) {
  storeys.forEach((cells, storey) => {
    const floor = H.cellFloors[storey];
    const ceiling = H.cellCeilings[storey];
    const inner = OUTER - H.cellWidths[storey];

    cells.forEach(([u0, u1], i) => {
      const cell = box(u0, u1, floor, ceiling, inner, OUTER);

      CELL_VOIDS.push(cell);
      CELL_ROOMS.push([
        cell,
        `התא ה${ordinal(i)} ${side}, בדיוטה ${STOREYS[storey]}`,
      ]);

      if (storey < 2) addStair(box, stairAtEnd ? u1 - SIDE_LENGTH : u0, storey);

      // Tiferet Yisrael: the cells' windows were in their outer wall.
      if (storey > 0) {
        CELL_VOIDS.push(
          box(u0 + 1.5, u0 + 2.5, ceiling - 3, ceiling - 1, OUTER, OUTER + 5),
        );
      }

      // To the next cell in the row.
      if (i > 0) {
        const previous = cells[i - 1][1];

        CELL_VOIDS.push(
          box(previous, u0, floor, floor + DOOR.height, DOOR.v0, DOOR.v1),
        );
      }
    });
  });
}

// Around the western corners, between the side rows and the west row.
for (const side of [alongX(1), alongX(-1)]) {
  H.cellFloors.forEach((floor, storey) => {
    const westInner = westShift - (OUTER - H.cellWidths[storey]);

    CELL_VOIDS.push(
      side(
        westInner,
        SIDE_WEST,
        floor,
        floor + DOOR.height,
        DOOR.v0,
        DOOR.v1,
      ),
    );
  });
}

// Middot 4:3: the north-east cell had five openings: to the cell beside it,
// to the one above, to the mesibah, to the wicket and to the Heichal.
// Tiferet Yisrael: this is the middle storey, level with the Heichal.
export const HEICHAL_WICKET = { x0: 22, x1: 24, height: 5 };
export const MESIBAH_DOOR = { x0: 25, x1: 27 };
const LOWER_MESIBAH_DOOR = { x0: 22.5, x1: 24.5 };
export const WICKET = { ...DOOR, height: 5, recess: 0.5 };

const W = HEICHAL_WICKET;
const M = MESIBAH_DOOR;
const L = LOWER_MESIBAH_DOOR;

CELL_VOIDS.push(
  [W.x0, W.x1, 0, W.height, H.interiorWidth / 2, OUTER - H.cellWidths[1]],
  [H.heichalEast, H.ulamWest, 0, WICKET.height, WICKET.v0, WICKET.v1],
  // The mesibah starts on the ground, 6 below; the lowest cell opens to it.
  [M.x0, M.x1, 0, DOOR.height, OUTER, H.cellWallOuter],
  [
    L.x0,
    L.x1,
    H.cellFloors[0],
    H.cellFloors[0] + DOOR.height,
    OUTER,
    H.cellWallOuter,
  ],
  // Middot 4:2: the southern wicket was never opened: a shallow recess.
  [
    H.ulamWest - WICKET.recess,
    H.ulamWest,
    0,
    WICKET.height,
    -WICKET.v1,
    -WICKET.v0,
  ],
);
