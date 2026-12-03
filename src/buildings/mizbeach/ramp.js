import * as THREE from "three";
import { MIZBEACH } from "./dimensions.js";

// The kevesh: a smooth ramp on the south, rising to the top of the
// Mizbeach.
export function createRamp(scene, materials, M = MIZBEACH) {
  const material = materials.whitewash;

  // Profile: distance south from the top end, against height. The top
  // end stops just short of the altar.
  const profile = new THREE.Shape([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(M.rampLength - M.rampGap, 0),
    new THREE.Vector2(0, M.topHeight),
  ]);

  const geometry = new THREE.ExtrudeGeometry(profile, {
    depth: M.rampWidth,
    bevelEnabled: false,
  });

  // Extruded along +Z; turn so the profile runs south and the width
  // runs east-west.
  geometry.rotateY(Math.PI / 2);
  geometry.translate(-M.rampWidth / 2, 0, -M.half + M.rampOverlap - M.rampGap);

  // ExtrudeGeometry UVs are in amot; scale them to the texture tile.
  const uv = geometry.attributes.uv;

  for (let i = 0; i < uv.count; i++) {
    uv.setXY(
      i,
      uv.getX(i) / material.userData.tileWidth,
      uv.getY(i) / material.userData.tileHeight,
    );
  }

  const ramp = new THREE.Mesh(geometry, material);

  ramp.castShadow = true;
  ramp.receiveShadow = true;
  scene.add(ramp);
}
