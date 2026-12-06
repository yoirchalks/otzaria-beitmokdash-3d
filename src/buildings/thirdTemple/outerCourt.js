import * as THREE from "three";
import { createColumn } from "../../architecture/column.js";
import { createMasonry } from "../../architecture/masonry.js";
import { STOREYS, nameRoom, ordinalF, part } from "../../layout/placement.js";
import { blockOf, facing } from "./boxes.js";
import { LEVELS, THIRD as T } from "./dimensions.js";
import { opinions } from "../../opinions.js";
import {
  GATE_HEIGHTS,
  OUTER_GATES,
  WALLS,
  createGate,
  gateWallVoids,
} from "./gates.js";

const C = T.outerCourt;
const B = T.balcony;
const K = T.kitchen;
const floor = LEVELS.outer;
// The balcony stands at the gates' height, and the wall rises past its
// chambers.
const levels = (height) => {
  const balconyY = floor + height;
  const chambersY = balconyY + B.slab;

  return { balconyY, chambersY, wallTop: chambersY + B.chamberHeight + 1 };
};

// 40:17-18; Rashi: broken off at the gates, and at the corner courts (R.
// Shemaya, in TYT 13). Thirty chambers in all; how many to a side is
// reconstruction.
const gap = T.gate.ulamHalf + T.gate.ulamWall;
const corner = C.half - K.width;
const SIDE_NAMES = {
  east: "במזרח",
  west: "במערב",
  north: "בצפון",
  south: "בדרום",
};
const BALCONIES = [
  { side: "east", wall: C.east, from: gap, to: corner, count: 4 },
  { side: "east", wall: C.east, from: -corner, to: -gap, count: 4 },
  ...["north", "south"].flatMap((side) => [
    { side, wall: C.half, from: gap, to: C.east - K.length, count: 4 },
    { side, wall: C.half, from: C.west + K.length, to: -gap, count: 4 },
  ]),
  { side: "west", wall: -C.west, from: -corner, to: corner, count: 6 },
];

function createBalcony(
  parent,
  materials,
  { side, wall, from, to, count },
  height,
) {
  const { balconyY, chambersY } = levels(height);
  const { box, point } = facing(side, wall);
  const length = (to - from) / count;
  const inside = -B.chamberDepth;
  const voids = [];

  for (let i = 0; i < count; i++) {
    const a0 = from + i * length;
    const middle = a0 + length / 2;

    // Counted along the whole side, from the south or the west.
    const n = i + (from > 0 ? count : 0);

    nameRoom(
      parent,
      box(inside, 0, chambersY, chambersY + B.chamberHeight, a0, a0 + length),
      "thirdBalconyChambers",
      `הלשכה ה${ordinalF(n)} שעל הרצפה, ${SIDE_NAMES[side]}`,
    );

    voids.push(
      box(inside + 1, -1, chambersY, chambersY + 7.5, a0 + 1, a0 + length - 1),
      box(
        inside,
        inside + 1,
        chambersY,
        chambersY + 5,
        middle - 1.5,
        middle + 1.5,
      ),
    );
  }

  createMasonry(
    parent,
    [
      box(-B.depth, 0, balconyY, chambersY, from, to),
      box(inside, 0, chambersY, chambersY + B.chamberHeight, from, to),
      // A rail along the edge.
      box(-B.depth, 0.4 - B.depth, chambersY, chambersY + 1.7, from, to),
    ],
    voids,
    materials.marble,
  );

  const columns = Math.round((to - from) / 18);

  for (let i = 0; i <= columns; i++) {
    const a = from + 2 + ((to - from - 4) * i) / columns;
    const [x, z] = point(1.8 - B.depth, a);

    createColumn(parent, materials.columnMarble, {
      x,
      y: floor,
      z,
      height,
      radius: 1.1,
      segments: 20,
    });
  }
}

// Malbim 40:17-18: a stone pavement raised above the court, along its wall
// in the east, north and south, six amot wide, from the gates' shoulders;
// on it ten chambers to a side, five either side of the gate, four amot
// deep and three storeys high (Malbim 42:6). Reconstruction: shown on this
// plan, between the gates and the kitchens; the pavement's and storeys'
// height, and the chambers' doors.
const LOW = { depth: 6, rise: 1, chamberDepth: 4, storey: 5, count: 5 };

function createLowBalcony(parent, materials, { side, wall, from, to }) {
  const { box } = facing(side, wall);
  const length = (to - from) / LOW.count;
  const y0 = floor + LOW.rise;
  const inside = -LOW.chamberDepth;
  const top = y0 + 3 * LOW.storey;
  const voids = [];
  const [after, before] =
    side === "east" ? ["מצפון", "מדרום"] : ["ממזרח", "ממערב"];

  for (let i = 0; i < LOW.count; i++) {
    const a0 = from + i * length;
    const middle = a0 + length / 2;
    // Counted from the gate outward.
    const n = from > 0 ? i : LOW.count - 1 - i;

    STOREYS.forEach((storey, s) => {
      const y = y0 + s * LOW.storey;

      nameRoom(
        parent,
        box(inside, 0, y, y + LOW.storey, a0, a0 + length),
        "thirdBalconyChambers",
        `הלשכה ה${ordinalF(n)} ${from > 0 ? after : before} לשער, ${SIDE_NAMES[side]}, ${storey}`,
      );
      voids.push(
        box(
          inside + 0.8,
          -0.8,
          y,
          y + LOW.storey - 0.8,
          a0 + 0.8,
          a0 + length - 0.8,
        ),
        box(inside, inside + 0.8, y, y + 3.5, middle - 1, middle + 1),
      );
    });
  }

  createMasonry(
    parent,
    [
      box(-LOW.depth, 0, floor, y0, from, to),
      box(inside, 0, y0, top, from, to),
    ],
    voids,
    materials.marble,
  );
}

// 46:21-24; Rashi: unroofed, with a course of stone jutting from the walls,
// holes in it for the pots and a hollow under it for the fire.
function createKitchens(scene, materials) {
  const kitchens = part(scene, "thirdKitchens");
  const pot = new THREE.CylinderGeometry(0.6, 0.45, 0.8, 16);

  for (const west of [true, false]) {
    for (const z of [-1, 1]) {
      const x0 = west ? C.west : C.east - K.length;
      const x1 = x0 + K.length;
      const z0 = z > 0 ? C.half - K.width : -C.half;
      const z1 = z0 + K.width;
      const top = floor + K.height;

      nameRoom(
        kitchens,
        [x0, x1, floor, top, z0, z1],
        "thirdKitchens",
        `החצר הקטורה ה${z > 0 ? "צפונית" : "דרומית"} ה${west ? "מערבית" : "מזרחית"}`,
      );

      const ledge = floor + 1.2;
      const door = (x0 + x1) / 2;
      // The wall towards the middle of the court has the door.
      const [d0, d1] = z > 0 ? [z0, z0 + 4] : [z1 - 4, z1];
      // The ledge along the court's own wall, with its pots and hearths.
      const side = z > 0 ? -1 : 1;
      const back = z > 0 ? z1 : z0;

      for (let x = x0 + 5; x < x1 - 4; x += 3) {
        const mesh = new THREE.Mesh(pot, materials.copper);
        const hearth = [back + side * 3.4, back + side * 3.55];

        mesh.position.set(x, ledge + 0.4, back + side * 2.75);
        mesh.castShadow = true;
        kitchens.add(mesh);
        blockOf(
          kitchens,
          [
            x - 0.5,
            x + 0.5,
            floor,
            floor + 0.8,
            Math.min(...hearth),
            Math.max(...hearth),
          ],
          materials.iron,
        );
      }

      createMasonry(
        kitchens,
        [[x0, x1, floor, top, z0, z1]],
        [
          [x0 + K.wall, x1 - K.wall, ledge, top, z0 + K.wall, z1 - K.wall],
          [x0 + 3.5, x1 - 3.5, floor, ledge, z0 + 3.5, z1 - 3.5],
          [door - 2, door + 2, floor, floor + 6, d0, d1],
        ],
        materials.stone,
      );
    }
  }
}

export function createOuterCourt(scene, materials) {
  const court = part(scene, "thirdOuterCourt");

  blockOf(
    court,
    [C.west, C.east, -1, floor, -C.half, C.half],
    materials.courtPaving,
  );

  // The wall's outline, by the opinions on its thickness.
  const around = (w) => ({
    outline: [C.west - w, C.east + w],
    depth: [-C.half - w, C.half + w],
  });

  // Yeshayahu 54:11: foundations of sapphire.
  opinions(scene, "thirdWalls", (shown, option) => {
    const { outline, depth } = around(WALLS[option]);

    createMasonry(
      part(shown, "thirdFoundations"),
      [[...outline, -1, floor, ...depth]],
      [[C.west, C.east, -1, floor, -C.half, C.half]],
      materials.sapphire,
    );
  });
  opinions(scene, "thirdGateHeight", (group, option) => {
    const height = GATE_HEIGHTS[option];
    const { wallTop } = levels(height);

    opinions(group, "thirdWalls", (shown, thickness) => {
      const thick = WALLS[thickness];
      const { outline, depth } = around(thick);
      const gates = OUTER_GATES.map((gate) => ({ ...gate, height, thick }));

      createMasonry(
        part(shown, "thirdOuterWall"),
        [[...outline, floor, wallTop, ...depth]],
        [
          [C.west, C.east, floor, wallTop, -C.half, C.half],
          ...gates.flatMap(gateWallVoids),
        ],
        materials.stone,
      );

      for (const gate of gates) {
        createGate(part(shown, gate.id), materials, gate);
      }
    });

    // The balcony and its chambers, by the opinions on them.
    opinions(group, "thirdBalcony", (shown, form) => {
      const balconies = part(shown, "thirdBalcony");

      for (const balcony of BALCONIES) {
        if (form === "rashi") {
          createBalcony(balconies, materials, balcony, height);
        } else if (balcony.side !== "west") {
          createLowBalcony(balconies, materials, balcony);
        }
      }
    });
  });

  createKitchens(scene, materials);
}
