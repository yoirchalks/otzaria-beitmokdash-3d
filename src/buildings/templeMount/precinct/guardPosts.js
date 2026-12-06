import * as THREE from "three";
import { createBlock } from "../../../buildingBlocks.js";
import { part } from "../../../layout/placement.js";
import { POSITIONS } from "../../../layout/positions.js";
import { ELEVATIONS } from "../../../layout/elevations.js";
import { PRECINCT_BOUNDS as P } from "../../../layout/precinctBounds.js";
import { bench } from "../../props/furniture.js";
import { place } from "../../props/shapes.js";
import { torch } from "../../props/stores.js";
import { AZARAH } from "../../azarah/dimensions.js";
import { HEICHAL } from "../../heichal/dimensions.js";
import { MOUNT_GATES, GATE } from "../gates/dimensions.js";
import { CHULDAH } from "../chuldah/dimensions.js";
import { STOA } from "../royalStoa/dimensions.js";

// Middot 1:1: the Levites kept watch in twenty-one places: five at the
// five gates of the Temple Mount, four at its four corners inside, five at
// five gates of the Azarah, four at its four corners outside, one at the
// Lishkat HaKorban, one at the Lishkat HaParochet and one behind the
// Kaporet. The kohanim kept watch in Beit Avtinas, Beit HaNitzotz and Beit
// HaMoked (built with the Azarah chambers).
//
// Shown as small roofed posts. Their form and exact places are
// reconstruction; the Lishkat HaKorban and Lishkat HaParochet posts are
// not shown, as those chambers' places are unknown.

const POST = { size: 3, height: 4, pillar: 0.3 };

function createPost(scene, materials, x, y, z) {
  const { size, height, pillar } = POST;
  const half = size / 2 - pillar / 2;

  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) {
      createBlock(
        scene,
        pillar,
        height,
        pillar,
        x + dx * half,
        y + height / 2,
        z + dz * half,
        materials.carvedStone,
      );
    }
  }

  // Low wall on three sides and a bench.
  createBlock(scene, size, 1.2, 0.2, x, y + 0.6, z - half, materials.stone);
  createBlock(scene, 0.2, 1.2, size, x - half, y + 0.6, z, materials.stone);
  createBlock(scene, 0.2, 1.2, size, x + half, y + 0.6, z, materials.stone);

  place(scene, bench, [x, y, z - half + 0.5], 0, { width: 2 });
  // Middot 1:2: torches were carried on the rounds of the watch.
  place(scene, torch, [x + half - 0.3, y, z + half - 0.4]);

  // Pyramid roof.
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(size * 0.8, 1.4, 4),
    materials.roof,
  );

  roof.rotation.y = Math.PI / 4;
  roof.position.set(x, y + height + 0.7, z);
  roof.castShadow = true;
  roof.receiveShadow = true;
  scene.add(roof);
}

export function postPositions() {
  const inner = 250 - 5;
  const along = GATE.towerWidth / 2 + 3;
  const posts = [];

  // At the five gates of the mount, inside. The Chuldah gates are entered
  // underground; their posts stand where the passages come up.
  for (const gate of MOUNT_GATES) {
    if (gate.underground) {
      posts.push([gate.at + CHULDAH.width, 0, CHULDAH.exitZ + 3]);
      continue;
    }

    const at = gate.at + along;

    if (gate.side === "north") posts.push([at, 0, inner]);
    if (gate.side === "south") posts.push([at, 0, -inner]);
    if (gate.side === "east") posts.push([inner, 0, at]);
    if (gate.side === "west") posts.push([-inner, 0, at]);
  }

  // The mount's four corners, inside. The southern ones stand just north
  // of the Royal Stoa.
  const stoaNorth = STOA.southZ + STOA.depth;

  posts.push(
    [-inner, 0, inner],
    [inner, 0, inner],
    [-inner + 12, 0, stoaNorth + 4],
    [inner - 12, 0, stoaNorth + 4],
  );

  // Five Azarah gates: at the foot of the stairs of the side gates other
  // than Beit HaMoked's, where the kohanim kept watch.
  const azarahX = POSITIONS.azarah.x;
  const foot = AZARAH.depth / 2 + AZARAH.wallThickness + 17;

  for (const gate of AZARAH.approaches) {
    if (gate.start > 0) continue;

    const sign = gate.side === "north" ? 1 : -1;

    posts.push([
      azarahX + AZARAH.east - gate.fromEast + AZARAH.gateWidth / 2 + 3,
      0,
      POSITIONS.azarah.z + sign * foot,
    ]);
  }

  // The Azarah's four corners, outside (taken with the Ezrat Nashim, as
  // one walled precinct).
  const out = 5;

  posts.push(
    [P.west - out, 0, P.north + out],
    [P.east + out, 0, P.north + out],
    [P.west - out, 0, P.south - out],
    [P.east + out, 0, P.south - out],
  );

  // Behind the Kaporet: between the back of the Heichal and the Azarah's
  // west wall.
  posts.push([
    POSITIONS.heichal.x + HEICHAL.west - 5.5,
    ELEVATIONS.ezratKohanim,
    POSITIONS.heichal.z,
  ]);

  return posts;
}

export function createGuardPosts(scene, materials) {
  const group = part(scene, "leviteGuardPosts");

  for (const [x, y, z] of postPositions()) {
    createPost(group, materials, x, y, z);
  }
}
