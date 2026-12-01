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
