import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { part } from "../../layout/placement.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

// Shekalim 6:1, 6:5: thirteen chests shaped like shofars (narrow above,
// wide below) stood in the Mikdash for money given for the offerings.
// Placed here along the north wall of the Ezrat Nashim, between the
// corner chambers; their place and size are reconstruction.
const COUNT = 13;
const SPACING = 3.6;

export function createShofarot(scene, materials) {
  const group = part(scene, "shofarot");
  const z = TEMPLE_DIMENSIONS.courtyardSize / 2 - 2;
  const horn = new THREE.CylinderGeometry(0.12, 0.5, 1.4, 16, 1, true);
  const copper = materials.copper.clone();

  copper.side = THREE.DoubleSide;

  for (let i = 0; i < COUNT; i++) {
    const x = (i - (COUNT - 1) / 2) * SPACING;

    createBlock(group, 1.2, 0.6, 1.2, x, 0.3, z, materials.wood);

    const shofar = new THREE.Mesh(horn, copper);

    shofar.position.set(x, 0.6 + 0.7, z);
    shofar.castShadow = true;
    shofar.receiveShadow = true;
    group.add(shofar);
  }
}
