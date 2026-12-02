import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { part } from "../../layout/placement.js";
import { NIKANOR as N } from "./dimensions.js";

const darkness = new THREE.MeshBasicMaterial({ color: 0x0d0a07 });

// Middot 1:4: two chambers by the Nikanor gate, one on its right and one
// on its left: Lishkat Pinchas HaMalbish and Lishkat Osei Chavitin. Built
// here inside the Ezrat Yisrael against the wall, beyond the wickets.
// Side, size and placement are reconstruction.
const ROOMS = [
  { id: "lishkatPinchas", direction: 1 },
  { id: "lishkatChavitin", direction: -1 },
];
const ROOM = { from: 16, to: 28, depth: 6, height: 12, wall: 1, door: 3 };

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
// the instruments of song. Shown as a doorway in the retaining wall on
// each side of the steps; their number and size are reconstruction.
function createLeviteDoors(scene, materials) {
  const width = 3;
  const height = 5;
  const bottom = -N.drop;

  // Between the foot of the steps (radius 21.5) and the corner chambers
  // of the Ezrat Nashim (from 27.5).
  for (const z of [-24.5, 24.5]) {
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

    const opening = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      darkness,
    );

    opening.rotation.y = Math.PI / 2;
    opening.position.set(0.02, bottom + height / 2, z);
    scene.add(opening);
  }
}

export function createNikanorRooms(scene, materials) {
  for (const { id, direction } of ROOMS) {
    createRoom(part(scene, id), materials, direction);
  }

  createLeviteDoors(part(scene, "leviteChambers"), materials);
}
