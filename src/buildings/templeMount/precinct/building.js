import * as THREE from "three";
import { createBlock } from "../../../buildingBlocks.js";

const darkness = new THREE.MeshBasicMaterial({ color: 0x0d0a07 });

// A dark opening on a wall face. `facing` is the outward direction: one of
// "north", "south", "east", "west".
export function opening(scene, x, y, z, width, height, facing) {
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    darkness,
  );
  const angle = {
    south: Math.PI,
    north: 0,
    east: Math.PI / 2,
    west: -Math.PI / 2,
  }[facing];

  plane.rotation.y = angle;
  plane.position.set(x, y + height / 2, z);
  scene.add(plane);
}

// A plain flat-roofed building, solid, with a door and a row of windows
// on its `facing` side. Centred at (x, z) on ground level y.
export function building(
  scene,
  materials,
  { x, y = 0, z, width, depth, height, facing },
) {
  createBlock(
    scene,
    width,
    height,
    depth,
    x,
    y + height / 2,
    z,
    materials.stone,
  );

  // Cornice.
  createBlock(
    scene,
    width + 0.8,
    0.6,
    depth + 0.8,
    x,
    y + height + 0.3,
    z,
    materials.carvedStone,
  );

  const along = facing === "north" || facing === "south";
  const sign = facing === "north" || facing === "east" ? 1 : -1;
  const face = (along ? depth : width) / 2 + 0.02;
  const span = along ? width : depth;
  const at = (offset) =>
    along ? [x + offset, z + sign * face] : [x + sign * face, z + offset];

  const [dx, dz] = at(0);
  opening(scene, dx, y, dz, 3, 6, facing);

  const windows = Math.max(0, Math.floor(span / 6) - 1);

  for (let i = 0; i < windows; i++) {
    const offset = -span / 2 + (span / (windows + 1)) * (i + 1);

    if (Math.abs(offset) < 3) continue;

    const [wx, wz] = at(offset);
    opening(scene, wx, y + height - 4, wz, 1.2, 2, facing);
  }
}

// An open hall: a roof on columns over a paved floor.
export function hall(
  scene,
  materials,
  { x, y = 0, z, width, depth, height, spacing = 4 },
) {
  createBlock(scene, width, 0.4, depth, x, y + 0.2, z, materials.paving);

  const columns = [];

  for (
    let cx = -width / 2 + 0.8;
    cx <= width / 2 - 0.8 + 1e-6;
    cx += (width - 1.6) / Math.round((width - 1.6) / spacing)
  ) {
    columns.push([cx, -depth / 2 + 0.8], [cx, depth / 2 - 0.8]);
  }

  for (
    let cz = -depth / 2 + 0.8 + spacing;
    cz < depth / 2 - 0.8 - 1;
    cz += spacing
  ) {
    columns.push([-width / 2 + 0.8, cz], [width / 2 - 0.8, cz]);
  }

  const geometry = new THREE.CylinderGeometry(0.4, 0.45, height, 12);

  for (const [cx, cz] of columns) {
    const column = new THREE.Mesh(geometry, materials.carvedStone);

    column.position.set(x + cx, y + 0.4 + height / 2, z + cz);
    column.castShadow = true;
    column.receiveShadow = true;
    scene.add(column);
  }

  createBlock(
    scene,
    width,
    1,
    depth,
    x,
    y + 0.4 + height + 0.5,
    z,
    materials.stone,
  );
}
