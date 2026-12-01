import * as THREE from "three";
import { NIKANOR as N } from "./dimensions.js";

// Fifteen semicircular steps (Middot 2:5) descending east from the gate
// to the Ezrat Nashim floor. Each step is a half-cylinder standing on
// the Ezrat Nashim floor, its flat face against the wall.
export function createNikanorSteps(scene, materials) {
  for (let i = 0; i < N.stepCount; i++) {
    // i = 0 is the bottom step.
    const height = (i + 1) * N.stepHeight;
    const radius = N.landingRadius + (N.stepCount - 1 - i) * N.stepDepth;

    const geometry = new THREE.CylinderGeometry(
      radius,
      radius,
      height,
      64,
      1,
      false,
      0,
      Math.PI,
    );

    const step = new THREE.Mesh(geometry, materials.carvedStone);

    step.position.set(0, -N.drop + height / 2, 0);
    step.castShadow = true;
    step.receiveShadow = true;

    scene.add(step);
  }
}
