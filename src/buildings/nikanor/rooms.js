import { createBlock } from "../../buildingBlocks.js";
import { nameRoom, part } from "../../layout/placement.js";
import * as F from "../props/furniture.js";
import { instrumentStore, instrumentTable } from "../props/instruments.js";
import { place } from "../props/shapes.js";
import * as S from "../props/stores.js";
import { LEVITE_ROOM as L, NIKANOR as N } from "./dimensions.js";

// Middot 1:4: two chambers by the Nikanor gate, one on its right and one
// on its left: Lishkat Pinchas HaMalbish and Lishkat Osei Chavitin. Built
// here inside the Ezrat Yisrael against the wall, beyond the wickets.
// Side, size and placement are reconstruction.
const ROOMS = [
  { id: "lishkatPinchas", direction: 1, furnish: vestments },
  { id: "lishkatChavitin", direction: -1, furnish: griddleCakes },
];
const ROOM = { from: 16, to: 28, depth: 6, height: 12, wall: 1, door: 3 };

// Their frame: the middle of the room's back wall, +Z toward the door.
function vestments(g) {
  place(g, F.garments, [0, 0, 0.6], 0, { count: 3 });
  for (const x of [-3.7, 3.7]) place(g, F.foldedGarments, [x, 0, 0.5]);
  place(g, F.chest, [-4, 0, 3]);
  place(g, F.chest, [4, 0, 3]);
}

function griddleCakes(g) {
  place(g, S.griddle, [0, 0, 1.4]);
  place(g, F.table, [3.3, 0, 0.9], 0, { width: 2.6 });
  place(g, S.loaves, [3.3, 1.5, 0.9], 0, { columns: 4, rows: 2 });
  for (const x of [-4.2, -3]) place(g, S.sack, [x, 0, 0.8]);
  place(g, S.jars, [-3.6, 0, 2.6], 0, { columns: 2, rows: 1, height: 1.1 });
}

function createRoom(scene, materials, direction) {
  const { from, to, depth, height, wall, door } = ROOM;
  const stone = materials.stone;
  const x0 = -N.wallThickness - depth;
  const x1 = -N.wallThickness;
  const z0 = direction * from;
  const z1 = direction * to;
  const zMid = (z0 + z1) / 2;
  const length = to - from;

  // Ends, each inside the room's span.
  createBlock(
    scene,
    depth,
    height,
    wall,
    (x0 + x1) / 2,
    height / 2,
    z0 + (direction * wall) / 2,
    stone,
  );
  createBlock(
    scene,
    depth,
    height,
    wall,
    (x0 + x1) / 2,
    height / 2,
    z1 - (direction * wall) / 2,
    stone,
  );

  // West face, toward the Azarah, with a door.
  const side = (length - door) / 2;

  for (const s of [-1, 1]) {
    createBlock(
      scene,
      wall,
      height,
      side,
      x0 + wall / 2,
      height / 2,
      zMid + s * (door / 2 + side / 2),
      stone,
    );
  }

  createBlock(
    scene,
    wall,
    height - 7,
    door,
    x0 + wall / 2,
    7 + (height - 7) / 2,
    zMid,
    stone,
  );

  // Roof.
  createBlock(
    scene,
    depth,
    1,
    length,
    (x0 + x1) / 2,
    height + 0.5,
    zMid,
    stone,
  );
}

// Middot 2:6: chambers under the Ezrat Yisrael, opening to the Ezrat
// Nashim, where the Levites kept their harps, lyres, cymbals and all
// the instruments of song. Shown as a room behind a doorway in the retaining
// wall on each side of the steps; their number and size are reconstruction.
function createLeviteDoors(scene, materials) {
  const { doorWidth: width, doorHeight: height } = L;
  const bottom = -N.drop;

  for (const z of [-L.z, L.z]) {
    // Jambs and lintel standing proud of the wall face.
    for (const s of [-1, 1]) {
      createBlock(
        scene,
        0.3,
        height,
        0.5,
        0.15,
        bottom + height / 2,
        z + s * (width / 2 + 0.25),
        materials.carvedStone,
      );
    }

    createBlock(
      scene,
      0.3,
      0.6,
      width + 1,
      0.15,
      bottom + height + 0.3,
      z,
      materials.carvedStone,
    );

    createBlock(
      scene,
      L.depth,
      0.05,
      L.length,
      -N.wallThickness - L.depth / 2,
      bottom + 0.025,
      z,
      materials.paving,
    );

    nameRoom(
      scene,
      [
        -N.wallThickness - L.depth,
        -N.wallThickness,
        bottom,
        bottom + L.height,
        z - L.length / 2,
        z + L.length / 2,
      ],
      "leviteChambers",
      `לשכת כלי השיר ה${z > 0 ? "צפונית" : "דרומית"}`,
    );

    // Against the back wall, opposite the door.
    const back = -N.wallThickness - L.depth;

    place(
      scene,
      instrumentStore,
      [back + 0.6, bottom + 0.05, z],
      Math.PI / 2,
    );

    for (const s of [-1, 1]) {
      place(
        scene,
        instrumentTable,
        [back + 3.8, bottom + 0.05, z + s * 3.2],
        s > 0 ? Math.PI : 0,
      );
    }
  }
}

export function createNikanorRooms(scene, materials) {
  for (const { id, direction, furnish } of ROOMS) {
    const room = part(scene, id);
    const z = (direction * (ROOM.from + ROOM.to)) / 2;

    createRoom(room, materials, direction);
    place(room, furnish, [-N.wallThickness, 0, z], -Math.PI / 2);
  }

  createLeviteDoors(part(scene, "leviteChambers"), materials);
}
