import { createBlock } from "../../../buildingBlocks.js";
import { part } from "../../../layout/placement.js";
import { POSITIONS } from "../../../layout/positions.js";
import { PRECINCT_BOUNDS as P } from "../../../layout/precinctBounds.js";
import { CHULDAH } from "../chuldah/dimensions.js";
import { desk } from "../../props/furniture.js";
import { place } from "../../props/shapes.js";
import { hall } from "./building.js";

// Sanhedrin 11:2: three courts sat in the Temple: one at the entrance to
// the Temple Mount, one at the entrance to the Azarah, and one in the
// Lishkat HaGazit. The first two were courts of twenty-three. Sanhedrin
// 4:3: the Sanhedrin sat like half a round threshing floor, so that all
// could see one another. Places and sizes are reconstruction.
const COURTS = [
  {
    // Between the two Chuldah passages, where pilgrims come up.
    id: "beitDinHarHabayit",
    x: 0,
    z: CHULDAH.exitZ + 14,
  },
  {
    // Outside the soreg's eastern opening, on the way in to the Ezrat
    // Nashim.
    id: "beitDinAzarah",
    x: P.east + 40,
    z: POSITIONS.ezratNashim.z + 26,
  },
];

const WIDTH = 24;
const DEPTH = 16;
const HEIGHT = 9;
const JUDGES = 23;

function createCourt(scene, materials, { x, z }) {
  hall(scene, materials, { x, z, width: WIDTH, depth: DEPTH, height: HEIGHT });

  // Seats for the twenty-three in a half circle, open to the south.
  const radius = 8;

  for (let i = 0; i < JUDGES; i++) {
    const angle = Math.PI * (i / (JUDGES - 1));
    const sx = x + Math.cos(angle) * radius;
    const sz = z - 2 + Math.sin(angle) * radius * 0.7;

    createBlock(scene, 0.8, 0.9, 0.8, sx, 0.4 + 0.45, sz, materials.wood);
  }

  // Sanhedrin 4:3: two scribes stood before them.
  for (const dx of [-3, 3]) {
    place(scene, desk, [x + dx, 0.4, z - 3], Math.PI, { height: 1.9 });
  }
}

export function createCourts(scene, materials) {
  for (const court of COURTS) {
    createCourt(part(scene, court.id), materials, court);
  }
}
