import * as THREE from "three";

export function createCamera(viewport) {
  const camera = new THREE.PerspectiveCamera(
    45,
    viewport.clientWidth / viewport.clientHeight,
    0.1,
    2000,
  );

  camera.position.set(420, 260, 420);
  return camera;
}

const NEAR = 0.1;

// In the overview the near plane moves out with the distance, so that far
// surfaces close to one another do not flicker.
export function fitNear(camera, controls) {
  const near = controls.enabled
    ? Math.max(NEAR, controls.getDistance() * 0.002)
    : NEAR;

  if (Math.abs(near - camera.near) < near * 0.1) return;

  camera.near = near;
  camera.updateProjectionMatrix();
}
