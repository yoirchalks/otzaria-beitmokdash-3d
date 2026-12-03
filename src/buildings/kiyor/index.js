import * as THREE from "three";
import { KIYOR as K } from "./dimensions.js";
import { createMukheni } from "./mukheni.js";
import { part } from "../../layout/placement.js";

// The basin on its pedestal, also used for the Mishkan's Kiyor.
export function createBasin(scene, materials, spigotCount = K.spigotCount) {
  const material = materials.copper;

  const add = (geometry, mat, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, mat);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    return mesh;
  };

  // Pedestal, flaring out at the foot.
  add(
    new THREE.CylinderGeometry(
      K.pedestalRadius * 0.6,
      K.pedestalRadius,
      K.pedestalHeight,
      32,
    ),
    material,
    0,
    K.pedestalHeight / 2,
    0,
  );

  // Basin: a lathed bowl, open at the top.
  const r = K.basinRadius;
  const d = K.basinDepth;
  const w = K.basinWall;
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(r * 0.55, 0),
    new THREE.Vector2(r, d * 0.55),
    new THREE.Vector2(r, d),
    new THREE.Vector2(r - w, d),
    new THREE.Vector2(r - w, d * 0.6),
    new THREE.Vector2(r * 0.55 - w, w),
    new THREE.Vector2(0, w),
  ];
  const basinY = K.pedestalHeight;

  add(new THREE.LatheGeometry(profile, 48), material, 0, basinY, 0);

  // Water surface.
  const water = add(
    new THREE.CircleGeometry(r - w, 48),
    new THREE.MeshStandardMaterial({
      color: 0x4f7f95,
      roughness: 0.1,
      metalness: 0.1,
    }),
    0,
    basinY + d * 0.85,
    0,
  );

  water.rotation.x = -Math.PI / 2;
  water.castShadow = false;

  // Spigots around the lower part of the basin.
  const spigotGeometry = new THREE.CylinderGeometry(
    K.spigotRadius,
    K.spigotRadius,
    K.spigotLength,
    12,
  );
  const spigotY = basinY + d * 0.35;
  const spigotRadius = r * 0.8 + K.spigotLength / 2;

  for (let i = 0; i < spigotCount; i++) {
    const angle = (i / spigotCount) * Math.PI * 2;
    const spigot = add(
      spigotGeometry,
      material,
      Math.cos(angle) * spigotRadius,
      spigotY,
      Math.sin(angle) * spigotRadius,
    );

    // Point outward and slightly down.
    spigot.rotation.set(0, -angle, Math.PI / 2 + 0.3);
  }
}

// The Kiyor (laver), between the Ulam and the Mizbeach, drawn toward the
// south (Middot 3:6), with its mukheni. Their form is a reconstruction.
export function createKiyor(scene, materials) {
  createBasin(scene, materials);
  createMukheni(part(scene, "mukheni"), materials);
}
