import * as THREE from "three";
import { createMasonry } from "../../architecture/masonry.js";
import { nameRoom, part } from "../../layout/placement.js";
import { createBasin } from "../kiyor/index.js";
import { createAltar } from "../mizbeach/altar.js";
import { createRamp } from "../mizbeach/ramp.js";
import { createMaarachah } from "../mizbeach/surroundings.js";
import { instrumentStore, instrumentTable } from "../props/instruments.js";
import { place } from "../props/shapes.js";
import { altarTools } from "../props/stores.js";
import { blockOf, facing, onSide } from "./boxes.js";
import { LEVELS, THIRD as T, THIRD_ALTARS } from "./dimensions.js";
import { opinions } from "../../opinions.js";
import {
  GATE_HEIGHTS,
  INNER_GATES,
  WALLS,
  createGate,
  gateWallVoids,
} from "./gates.js";

const h = T.innerHalf;
const floor = LEVELS.inner;

// 40:30; Rashi: recesses in the wall, twenty-five long and five deep. TYT 21:
// on the three sides, one at either side of each gate. Reconstruction: their
// height and exact place.
const NICHES = ["east", "north", "south"].flatMap((side) => {
  const { box } = facing(side, h);

  return [
    box(0, 5, floor, floor + 20, 15, 40),
    box(0, 5, floor, floor + 20, -40, -15),
  ];
});

// Rashi 42:4: an amah wide, at the end of the wall, from the outer court to
// the open space beside the House.
const passages = (w) =>
  [1, -1].map((side) =>
    onSide(side, [-h, 1 - h, LEVELS.outer, LEVELS.outer + 10, h + 1, h + w]),
  );

function createWalls(scene, materials) {
  const court = part(scene, "thirdInnerCourt");

  blockOf(court, [-h, h, LEVELS.outer, floor, -h, h], materials.azarahPaving);

  // The wall, its foundations and its gates, by the opinions on the gates'
  // height and on the wall's thickness (see WALLS in gates.js).
  opinions(scene, "thirdWalls", (shown, option) => {
    const w = WALLS[option];
    const walls = (y0, y1) => [
      [h, h + w, y0, y1, -h - w, h + w],
      [-h, h, y0, y1, h, h + w],
      [-h, h, y0, y1, -h - w, -h],
    ];
    const PASSAGES = passages(w);

    createMasonry(
      part(shown, "thirdFoundations"),
      walls(LEVELS.outer, floor),
      PASSAGES,
      materials.sapphire,
    );

    opinions(shown, "thirdGateHeight", (group, heightOption) => {
      const height = GATE_HEIGHTS[heightOption];
      const gates = INNER_GATES.map((gate) => ({ ...gate, height, thick: w }));
      const wall = part(group, "thirdInnerWall");

      createMasonry(
        wall,
        walls(floor, floor + height + T.gate.roof),
        [...NICHES, ...PASSAGES, ...gates.flatMap(gateWallVoids)],
        materials.marble,
      );

      for (const box of NICHES) nameRoom(wall, box, "thirdInnerNiches");
      for (const box of PASSAGES) nameRoom(wall, box, "thirdPassage");

      for (const gate of gates) {
        createGate(part(group, gate.id), materials, gate);
      }
    });
  });
}

// A small room with a doorway.
function createRoom(scene, id, [x0, x1, z0, z1], door, materials) {
  const room = part(scene, id);
  const t = 1.2;

  createMasonry(
    room,
    [[x0, x1, floor, floor + 10, z0, z1]],
    [
      [x0 + t, x1 - t, floor, floor + 8.5, z0 + t, z1 - t],
      [door[0], door[1], floor, floor + 6, door[2], door[3]],
    ],
    materials.stone,
  );

  return room;
}

function createTable(parent, material, x, y, z, side, height) {
  blockOf(
    parent,
    [x - side / 2, x + side / 2, y, y + height, z - side / 2, z + side / 2],
    material,
  );
}

// 40:39-43; Rashi: four tables in the northern gate's ulam and four within the
// gate, for slaughtering; four of hewn stone in the chamber beside it.
function createSlaughterPlace(scene, materials) {
  const tables = part(scene, "thirdTables");
  const marble = new THREE.MeshStandardMaterial({
    color: 0xe9e4da,
    roughness: 0.4,
  });
  const { point } = facing("north", h);

  for (const out of [19, 23, 12.6, 15.4]) {
    for (const side of [-1, 1]) {
      const [x, z] = point(out, side * 5.4);

      createTable(tables, marble, x, floor, z, 1.5, 1.5);
    }
  }

  const room = createRoom(
    scene,
    "thirdRinsing",
    [6, 14.5, 38, h],
    [6, 7.2, 42, 45],
    materials,
  );

  for (const x of [9, 12]) {
    for (const z of [41, 47]) {
      createTable(room, marble, x, floor, z, 1.5, 1);
    }
  }

  // Rashi 40:43: iron hooks a handbreadth long.
  for (let z = 40.5; z < 48; z += 1) {
    for (const y of [3, 4.2, 5.4]) {
      blockOf(
        room,
        [13.3 - 1 / 6, 13.3, floor + y, floor + y + 0.06, z, z + 0.06],
        materials.iron,
      );
    }
  }
}

// TYT 26: the dukhan between Israel's seventeen amot and the kohanim's. Middot
// 2:6: a step of an amah and three of half an amah. Reconstruction: steps on
// both sides, and an opening on the axis.
function createDukhan(scene, materials) {
  const dukhan = part(scene, "thirdDukhan");
  const heights = [1, 1.5, 2, 2.5];

  for (const side of [-1, 1]) {
    heights.forEach((height, i) => {
      const below = heights[i - 1] ?? 0;
      const half = 2.5 - i * 0.5;

      blockOf(
        dukhan,
        onSide(side, [
          T.dukhanX - half,
          T.dukhanX + half,
          floor + below,
          floor + height,
          6,
          36,
        ]),
        materials.carvedStone,
      );
    });
  }
}

function createMizbeach(scene, materials) {
  opinions(scene, "thirdAltar", (group, option) => {
    const mizbeach = part(group, "thirdMizbeach");
    const M = THIRD_ALTARS[option];

    mizbeach.position.y = floor;
    createAltar(mizbeach, materials, M);
    createRamp(part(mizbeach, "thirdKevesh"), materials, M);
    createMaarachah(mizbeach, M);
  });
}

export function createInnerCourt(scene, materials) {
  createWalls(scene, materials);

  createSlaughterPlace(scene, materials);

  // 40:44-46: one by the northern gate, facing south, and one by the eastern
  // gate, facing north. Reconstruction: their size.
  const singers = createRoom(
    scene,
    "thirdSingers",
    [-14.5, -6, 38, h],
    [-12, -9, 38, 39.2],
    materials,
  );
  const guards = createRoom(
    scene,
    "thirdAltarGuards",
    [38, h, -14.5, -6],
    [42, 45, -7.2, -6],
    materials,
  );

  // Reconstruction: what they keep there.
  place(singers, instrumentStore, [-10.25, floor, 48.2], Math.PI);
  place(singers, instrumentTable, [-12.5, floor, 43.5], Math.PI / 2);
  place(guards, altarTools, [44, floor, -12.8]);

  createDukhan(scene, materials);
  createMizbeach(scene, materials);

  // Middot 3:6: between the Ulam and the altar, drawn to the south.
  const kiyor = part(scene, "thirdKiyor");

  kiyor.position.set(-30, floor, -19);
  createBasin(kiyor, materials);
}
