import * as THREE from "three";
import { createMasonry } from "../../architecture/masonry.js";
import { part } from "../../layout/placement.js";
import { createAltar } from "../mizbeach/altar.js";
import { createRamp } from "../mizbeach/ramp.js";
import { createMaarachah } from "../mizbeach/surroundings.js";
import { blockOf, facing } from "../thirdTemple/boxes.js";
import {
  ALTAR,
  COURTS as C,
  LEVELS,
  PLATFORM as P,
  STEP,
} from "./dimensions.js";

const G = C.gate;

// A court's walls with a gate in each of `gates`: [side, place along the wall].
function createCourt(
  parent,
  materials,
  { east, west, half },
  below,
  floor,
  gates,
) {
  const w = C.wall;
  const wallTop = floor + C.courses * C.courseHeight;
  const runs = [
    [east, east + w, -half - w, half + w],
    [west - w, west, -half - w, half + w],
    [west, east, half, half + w],
    [west, east, -half - w, -half],
  ];
  const wall = (y0, y1) =>
    runs.map(([x0, x1, z0, z1]) => [x0, x1, y0, y1, z0, z1]);

  blockOf(parent, [west, east, below, floor, -half, half], materials.paving);

  const openings = [];
  const towers = [];

  for (const [side, along] of gates) {
    const { box } = facing(side, side === "east" ? east : half);
    const outer = G.half + G.pier;

    openings.push(
      box(-1, w + 1, floor, floor + G.height, along - G.half, along + G.half),
    );
    towers.push(
      box(-1, w + 1, below, floor + G.top, along - outer, along + outer),
    );

    // Up to the threshold from outside.
    for (let i = 0; i < (floor - below) / STEP; i++) {
      blockOf(
        parent,
        box(
          w + 1 + i * STEP,
          w + 1 + (i + 1) * STEP,
          below,
          floor - i * STEP,
          along - outer,
          along + outer,
        ),
        materials.carvedStone,
      );
    }

    // II Chronicles 4:9: doors overlaid with copper, shown open.
    for (const turn of [-1, 1]) {
      const edge = along + turn * G.half;

      blockOf(
        parent,
        box(
          -1 - G.half,
          -1,
          floor,
          floor + G.height,
          Math.min(edge, edge + turn * 0.4),
          Math.max(edge, edge + turn * 0.4),
        ),
        materials.copper,
      );
    }
  }

  createMasonry(
    parent,
    [...wall(below, wallTop), ...towers],
    openings,
    materials.stone,
  );
  createMasonry(
    parent,
    wall(wallTop, wallTop + C.cedarHeight),
    towers,
    materials.wood,
  );
}

function createGround(parent, materials) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(3000, 3000),
    materials.terrain,
  );

  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  parent.add(ground);
}

function createMizbeach(scene, materials) {
  const mizbeach = part(scene, "firstMizbeach");

  mizbeach.position.set(ALTAR.x, LEVELS.inner, ALTAR.z);
  createAltar(mizbeach, materials, ALTAR);
  createRamp(part(mizbeach, "firstKevesh"), materials, ALTAR);
  createMaarachah(mizbeach, ALTAR.topHeight);
}

export function createCourts(scene, materials) {
  const outer = part(scene, "firstOuterCourt");

  createGround(outer, materials);
  createCourt(outer, materials, C.outer, 0, LEVELS.outer, [
    ["east", 0],
    ["north", G.northX],
    ["south", G.northX],
  ]);
  createCourt(
    part(scene, "firstInnerCourt"),
    materials,
    C.inner,
    LEVELS.outer,
    LEVELS.inner,
    [
      ["east", 0],
      ["north", G.northX],
      ["south", G.northX],
    ],
  );
  createMizbeach(scene, materials);

  const side = P.side / 2;

  blockOf(
    part(scene, "firstPlatform"),
    [
      P.x - side,
      P.x + side,
      LEVELS.inner,
      LEVELS.inner + P.height,
      P.z - side,
      P.z + side,
    ],
    materials.copper,
  );
}
