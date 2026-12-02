import * as THREE from "three";
import { createBlock } from "../../../buildingBlocks.js";
import { part } from "../../../layout/placement.js";

// Cisterns cut in the rock under the mount, shown by their well-heads.
// Archaeology records dozens; these places are reconstruction.
const WELLS = [
  [-40, -110],
  [45, -120],
  [-150, -120],
  [150, -100],
  [175, 60],
  [-160, 190],
  [60, 195],
];

export function createCisterns(scene, materials) {
  const group = part(scene, "cisterns");
  const curb = new THREE.CylinderGeometry(1.4, 1.5, 1, 20, 1, true);
  const rim = new THREE.TorusGeometry(1.45, 0.15, 6, 20);
  const water = new THREE.CircleGeometry(1.35, 20);
  const dark = new THREE.MeshStandardMaterial({
    color: 0x1b2328,
    roughness: 0.2,
  });
  // The curb is open at the top; show its inside face too.
  const stone = materials.carvedStone.clone();
  stone.side = THREE.DoubleSide;

  for (const [x, z] of WELLS) {
    const wall = new THREE.Mesh(curb, stone);
    wall.position.set(x, 0.5, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);

    const top = new THREE.Mesh(rim, materials.carvedStone);
    top.rotation.x = Math.PI / 2;
    top.position.set(x, 1, z);
    group.add(top);

    const surface = new THREE.Mesh(water, dark);
    surface.rotation.x = -Math.PI / 2;
    surface.position.set(x, 0.3, z);
    surface.userData.noWalk = true;
    group.add(surface);

    // A beam on two posts for the rope.
    for (const side of [-1, 1]) {
      createBlock(group, 0.25, 3, 0.25, x + side * 1.8, 1.5, z, materials.wood);
    }

    createBlock(group, 4, 0.25, 0.25, x, 3, z, materials.wood);
  }
}
